//! Tyria Companion dans le jeu (v0.90) — programme compagnon de l'extension Nexus.
//!
//! Lancé par l'extension (`TyriaCompanion.dll`) avec `--tc-shm=<mémoire partagée>` et `--tc-parent=<pid du jeu>`.
//! Il fait tourner l'interface de l'appli (dossier `web/`, la même que l'application de bureau) dans un
//! moteur Chromium sans fenêtre (CEF, rendu hors écran), servie par un petit serveur local
//! (http://127.0.0.1:47321) pour que les modules JavaScript et le stockage local fonctionnent comme dans l'appli.
//! Chaque image rendue est copiée dans la mémoire partagée ; les événements souris / clavier envoyés par
//! l'extension sont rejoués dans le moteur. Le programme s'arrête avec le jeu ou à la demande de l'extension.
//! Le même exécutable sert aussi de sous-processus à CEF (rendu, GPU…).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod http;
mod mask;
mod server;

use cef::{args::Args, *};
use std::cell::RefCell;
use std::path::PathBuf;
use std::rc::Rc as StdRc;
use std::sync::Arc;
use std::sync::atomic::Ordering;
use std::time::Duration;
use tc_ipc::{Area, Shared, Writer, kind};

// ------------------------------------------------------------------ application CEF (options du moteur)
#[derive(Clone)]
struct TcApp;

wrap_app! {
    struct AppBuilder {
        app: TcApp,
    }

    impl App {
        fn on_before_command_line_processing(
            &self,
            _process_type: Option<&CefStringUtf16>,
            command_line: Option<&mut CommandLine>,
        ) {
            let Some(cl) = command_line else { return };
            // rendu logiciel : le moteur n'utilise pas la carte graphique du jeu
            for s in ["disable-gpu", "disable-gpu-compositing", "noerrdialogs", "hide-crash-restore-bubble", "disable-extensions"] {
                cl.append_switch(Some(&s.into()));
            }
            cl.append_switch_with_value(Some(&"force-device-scale-factor".into()), Some(&"1".into()));
            cl.append_switch_with_value(Some(&"autoplay-policy".into()), Some(&"no-user-gesture-required".into()));
            // v0.95.3 — moins de processus (chacun apparaissait avec l'icône de l'appli dans le Gestionnaire des
            // tâches) : calcul graphique, son et réseau dans le processus principal, un seul processus de page.
            cl.append_switch(Some(&"in-process-gpu".into()));
            cl.append_switch_with_value(Some(&"renderer-process-limit".into()), Some(&"1".into()));
            let merge = |name: &str, add: &str| {
                let key: CefString = name.into();
                let cur = CefString::from(&cl.switch_value(Some(&key))).to_string();
                let v = if cur.is_empty() { add.to_string() } else { format!("{cur},{add}") };
                cl.append_switch_with_value(Some(&key), Some(&v.as_str().into()));
            };
            merge("disable-features", "AudioServiceOutOfProcess,SpareRendererForSitePerProcess");
            merge("enable-features", "NetworkServiceInProcess");
        }
    }
}

// ------------------------------------------------------------------ rendu hors écran
struct View {
    /// taille actuelle de la zone (pixels)
    size: (u32, u32),
    /// dernière image de la page et de la liste déroulante ouverte (select)
    page: Vec<u8>,
    page_size: (u32, u32),
    popup: Option<(Rect, Vec<u8>, u32, u32)>,
    popup_rect: Option<Rect>,
    writer: Writer,
    /// v0.97.2 — contour « papier déchiré » (images, puis pixels du bord à la taille actuelle)
    mask_img: Option<mask::Images>,
    mask: Option<mask::Mask>,
    /// l'image publiée portait-elle le contour, et avec quel thème ?
    framed: (bool, bool),
}

/// Images par seconde demandées au moteur (60 est le maximum de CEF).
const FPS: i32 = 60;

#[derive(Clone)]
struct Paint {
    view: StdRc<RefCell<View>>,
    shm: Arc<Shared>,
}

impl Paint {
    /// Compose la page et la liste déroulante, puis publie l'image ; seule la zone `dirty` a changé.
    fn publish(&self, dirty: Area) {
        let mut guard = self.view.borrow_mut();
        let v = &mut *guard;
        let (w, h) = v.page_size;
        if w == 0 || h == 0 || v.page.len() < (w * h * 4) as usize {
            return;
        }
        let full = (0, 0, w, h);
        let framed = (self.shm.framed(), self.shm.frame_light());
        let mut dirty = dirty;
        if framed != v.framed {
            v.framed = framed;
            dirty = full;
        }
        if framed.0 {
            if v.mask.as_ref().map(|m| (m.size, m.light)) != Some(((w, h), framed.1)) {
                v.mask = v.mask_img.as_ref().and_then(|i| mask::Mask::new(i, w, h, framed.1));
                dirty = full;
            }
        } else {
            v.mask = None;
        }
        let (page, popup, mask) = (&v.page, &v.popup, &v.mask);
        self.shm.write_frame(&mut v.writer, w, h, dirty, |dst, area| {
            copy_area(dst, page, w, area);
            if let Some((r, buf, pw, ph)) = popup {
                for y in 0..*ph as i32 {
                    let ty = r.y + y;
                    if ty < area.1 as i32 || ty >= area.3 as i32 {
                        continue;
                    }
                    let x0 = r.x.max(area.0 as i32);
                    let x1 = (r.x + *pw as i32).min(area.2 as i32);
                    if x1 <= x0 {
                        continue;
                    }
                    let src = ((y as u32 * pw + (x0 - r.x) as u32) * 4) as usize;
                    let dsto = ((ty as u32 * w + x0 as u32) * 4) as usize;
                    let len = ((x1 - x0) * 4) as usize;
                    if src + len <= buf.len() && dsto + len <= dst.len() {
                        dst[dsto..dsto + len].copy_from_slice(&buf[src..src + len]);
                    }
                }
            }
            if let Some(m) = mask {
                m.apply(dst, area);
            }
        });
    }
}

/// Copie une zone d'une image BGRA de largeur `w` vers une autre de même taille.
fn copy_area(dst: &mut [u8], src: &[u8], w: u32, (x0, y0, x1, y1): Area) {
    if x1 <= x0 {
        return;
    }
    if x0 == 0 && x1 == w {
        let r = (y0 * w * 4) as usize..(y1 * w * 4) as usize;
        dst[r.clone()].copy_from_slice(&src[r]);
        return;
    }
    for y in y0..y1 {
        let r = ((y * w + x0) * 4) as usize..((y * w + x1) * 4) as usize;
        dst[r.clone()].copy_from_slice(&src[r]);
    }
}

/// Zone de l'image couverte par un rectangle du moteur.
fn area_of(r: &Rect, w: u32, h: u32) -> Area {
    let c = |v: i32, m: u32| (v.max(0) as u32).min(m);
    (c(r.x, w), c(r.y, h), c(r.x + r.width, w), c(r.y + r.height, h))
}

wrap_render_handler! {
    struct RenderHandlerBuilder {
        paint: Paint,
    }

    impl RenderHandler {
        fn view_rect(&self, _browser: Option<&mut Browser>, rect: Option<&mut Rect>) {
            if let Some(rect) = rect {
                let (w, h) = self.paint.view.borrow().size;
                rect.x = 0;
                rect.y = 0;
                rect.width = w.max(1) as _;
                rect.height = h.max(1) as _;
            }
        }

        fn screen_info(&self, _browser: Option<&mut Browser>, screen_info: Option<&mut ScreenInfo>) -> ::std::os::raw::c_int {
            if let Some(si) = screen_info {
                si.device_scale_factor = 1.0;
                return 1;
            }
            0
        }

        fn on_popup_show(&self, _browser: Option<&mut Browser>, show: ::std::os::raw::c_int) {
            if show == 0 {
                let full = {
                    let mut v = self.paint.view.borrow_mut();
                    v.popup = None;
                    v.popup_rect = None;
                    (0, 0, v.page_size.0, v.page_size.1)
                };
                self.paint.publish(full);
            }
        }

        fn on_popup_size(&self, _browser: Option<&mut Browser>, rect: Option<&Rect>) {
            if let Some(r) = rect {
                self.paint.view.borrow_mut().popup_rect = Some(r.clone());
            }
        }

        fn on_paint(
            &self,
            _browser: Option<&mut Browser>,
            type_: PaintElementType,
            dirty_rects: Option<&[Rect]>,
            buffer: *const u8,
            width: ::std::os::raw::c_int,
            height: ::std::os::raw::c_int,
        ) {
            if buffer.is_null() || width <= 0 || height <= 0 {
                return;
            }
            let (w, h) = (width as u32, height as u32);
            let src = unsafe { std::slice::from_raw_parts(buffer, (w * h * 4) as usize) };
            let dirty = {
                let mut v = self.paint.view.borrow_mut();
                if type_ == PaintElementType::POPUP {
                    let Some(r) = v.popup_rect.clone() else { return };
                    v.popup = Some((r, src.to_vec(), w, h));
                    (0, 0, v.page_size.0, v.page_size.1)
                } else if v.page_size != (w, h) {
                    v.page.clear();
                    v.page.extend_from_slice(src);
                    v.page_size = (w, h);
                    (0, 0, w, h)
                } else {
                    let area = dirty_rects
                        .unwrap_or_default()
                        .iter()
                        .map(|r| area_of(r, w, h))
                        .reduce(|a, b| (a.0.min(b.0), a.1.min(b.1), a.2.max(b.2), a.3.max(b.3)))
                        .unwrap_or((0, 0, w, h));
                    copy_area(&mut v.page, src, w, area);
                    area
                }
            };
            self.paint.publish(dirty);
        }
    }
}

// ------------------------------------------------------------------ curseur
#[derive(Clone)]
struct Cursor {
    shm: Arc<Shared>,
}

wrap_display_handler! {
    struct DisplayHandlerBuilder {
        cursor: Cursor,
    }

    impl DisplayHandler {
        fn on_cursor_change(
            &self,
            _browser: Option<&mut Browser>,
            _cursor: CursorHandle,
            type_: CursorType,
            _custom_cursor_info: Option<&CursorInfo>,
        ) -> ::std::os::raw::c_int {
            use tc_ipc::cursor as c;
            let v = if type_ == CursorType::HAND {
                c::HAND
            } else if type_ == CursorType::IBEAM {
                c::TEXT
            } else if type_ == CursorType::EASTWESTRESIZE || type_ == CursorType::COLUMNRESIZE {
                c::RESIZE_EW
            } else if type_ == CursorType::NORTHSOUTHRESIZE || type_ == CursorType::ROWRESIZE {
                c::RESIZE_NS
            } else if type_ == CursorType::MOVE {
                c::MOVE
            } else if type_ == CursorType::NOTALLOWED {
                c::NOT_ALLOWED
            } else {
                c::ARROW
            };
            self.cursor.shm.header().cursor.store(v, Ordering::Relaxed);
            1
        }
    }
}

// v0.92.1 — la fenêtre en jeu ne quitte jamais l'appli : un lien externe suivi « en place » (gw2treasures.com
// depuis un guide du Bus Magique, par exemple) remplaçait l'appli par le site, sans moyen de revenir. L'appli
// traite ces liens elle-même (fiche d'objet, adresse copiée) ; ici, filet de sécurité : toute navigation hors
// du serveur local est refusée, ainsi que les ouvertures dans un nouvel onglet.
/// Lecteurs vidéo autorisés dans un sous-cadre (vidéos d'Atis, bandes-annonces, guides).
const EMBED_PLAYERS: [&str; 4] = [
    "https://www.youtube-nocookie.com/embed/",
    "https://www.youtube.com/embed/",
    "https://player.vimeo.com/video/",
    "about:blank",
];

wrap_request_handler! {
    struct LocalOnlyBuilder {
        origin: String,
    }

    impl RequestHandler {
        fn on_before_browse(&self, _browser: Option<&mut Browser>, frame: Option<&mut Frame>, request: Option<&mut Request>, _user_gesture: ::std::os::raw::c_int, _is_redirect: ::std::os::raw::c_int) -> ::std::os::raw::c_int {
            let url = request.map(|r| CefString::from(&r.url()).to_string()).unwrap_or_default();
            // v0.97.1 — les lecteurs vidéo intégrés (iframes YouTube / Vimeo) sont des navigations de sous-cadre :
            // refusées jusqu'ici, ils restaient noirs. On les autorise, uniquement dans un sous-cadre (la page de
            // l'appli, elle, ne peut toujours pas être remplacée par un site extérieur).
            let sub_frame = frame.map(|f| f.is_main() == 0).unwrap_or(false);
            let player = sub_frame && EMBED_PLAYERS.iter().any(|p| url.starts_with(p));
            let ok = player || url.starts_with(&self.origin) || url.starts_with("about:") || url.starts_with("devtools:") || url.starts_with("chrome-error:");
            if !ok {
                eprintln!("navigation refusée : {url}");
            }
            (!ok) as ::std::os::raw::c_int
        }
        fn on_open_urlfrom_tab(&self, _browser: Option<&mut Browser>, _frame: Option<&mut Frame>, _target_url: Option<&CefString>, _target_disposition: WindowOpenDisposition, _user_gesture: ::std::os::raw::c_int) -> ::std::os::raw::c_int {
            1
        }
    }
}

wrap_client! {
    struct ClientBuilder {
        render_handler: RenderHandler,
        display_handler: DisplayHandler,
        request_handler: RequestHandler,
    }

    impl Client {
        fn render_handler(&self) -> Option<RenderHandler> {
            Some(self.render_handler.clone())
        }
        fn display_handler(&self) -> Option<DisplayHandler> {
            Some(self.display_handler.clone())
        }
        fn request_handler(&self) -> Option<RequestHandler> {
            Some(self.request_handler.clone())
        }
    }
}

// ------------------------------------------------------------------ événements de l'extension
fn mouse(ev: &tc_ipc::Event) -> MouseEvent {
    MouseEvent { x: ev.x, y: ev.y, modifiers: ev.b as u32 }
}

fn apply(host: &BrowserHost, ev: tc_ipc::Event) {
    const WM_KEYDOWN: i32 = 0x0100;
    const WM_KEYUP: i32 = 0x0101;
    const WM_CHAR: i32 = 0x0102;
    const WM_SYSKEYDOWN: i32 = 0x0104;
    const WM_SYSKEYUP: i32 = 0x0105;
    const WM_SYSCHAR: i32 = 0x0106;
    match ev.kind {
        kind::MOVE => host.send_mouse_move_event(Some(&mouse(&ev)), 0),
        kind::LEAVE => host.send_mouse_move_event(Some(&mouse(&ev)), 1),
        kind::DOWN | kind::UP => {
            let b = match ev.a {
                1 => MouseButtonType::RIGHT,
                2 => MouseButtonType::MIDDLE,
                _ => MouseButtonType::LEFT,
            };
            host.send_mouse_click_event(Some(&mouse(&ev)), b, (ev.kind == kind::UP) as _, ev.c.max(1));
        }
        kind::WHEEL => host.send_mouse_wheel_event(Some(&mouse(&ev)), ev.a, ev.c),
        kind::FOCUS => host.set_focus(ev.a),
        kind::KEY => {
            let msg = ev.a;
            let type_ = match msg {
                WM_KEYDOWN | WM_SYSKEYDOWN => KeyEventType::RAWKEYDOWN,
                WM_KEYUP | WM_SYSKEYUP => KeyEventType::KEYUP,
                WM_CHAR | WM_SYSCHAR => KeyEventType::CHAR,
                _ => return,
            };
            let ke = KeyEvent {
                size: std::mem::size_of::<sys::cef_key_event_t>(),
                type_,
                modifiers: ev.b as u32,
                windows_key_code: ev.p as i32,
                native_key_code: ev.q as i32,
                is_system_key: matches!(msg, WM_SYSKEYDOWN | WM_SYSKEYUP | WM_SYSCHAR) as _,
                character: ev.p as u16,
                unmodified_character: ev.p as u16,
                focus_on_editable_field: 0,
            };
            host.send_key_event(Some(&ke));
        }
        _ => {}
    }
}

// ------------------------------------------------------------------ utilitaires
fn arg(cmd: &CommandLine, name: &str) -> Option<String> {
    let s = CefString::from(name);
    (cmd.has_switch(Some(&s)) == 1).then(|| CefString::from(&cmd.switch_value(Some(&s))).to_string())
}

/// v0.97.2 — attente précise entre deux passages dans le moteur. `thread::sleep` dure jusqu'à 15,6 ms avec le minuteur
/// ordinaire de Windows : à lui seul, il empêchait de tenir 60 images par seconde.
struct Pause(windows_sys::Win32::Foundation::HANDLE);

impl Pause {
    fn new() -> Pause {
        use windows_sys::Win32::System::Threading::{CREATE_WAITABLE_TIMER_HIGH_RESOLUTION, CreateWaitableTimerExW, TIMER_ALL_ACCESS};
        // nul avant Windows 10 1803 : on retombe sur l'attente ordinaire
        Pause(unsafe { CreateWaitableTimerExW(std::ptr::null(), std::ptr::null(), CREATE_WAITABLE_TIMER_HIGH_RESOLUTION, TIMER_ALL_ACCESS) })
    }

    fn wait(&self, ms: u64) {
        use windows_sys::Win32::System::Threading::{SetWaitableTimer, WaitForSingleObject};
        let due = -(ms as i64 * 10_000); // relatif, en centaines de nanosecondes
        unsafe {
            if self.0.is_null() || SetWaitableTimer(self.0, &due, 0, None, std::ptr::null(), 0) == 0 {
                std::thread::sleep(Duration::from_millis(ms));
            } else {
                WaitForSingleObject(self.0, 1000);
            }
        }
    }
}

fn parent_alive(pid: u32) -> impl Fn() -> bool {
    use windows_sys::Win32::Foundation::WAIT_TIMEOUT;
    use windows_sys::Win32::System::Threading::{OpenProcess, PROCESS_SYNCHRONIZE, WaitForSingleObject};
    let h = unsafe { OpenProcess(PROCESS_SYNCHRONIZE, 0, pid) };
    let h = h as usize;
    move || h == 0 || unsafe { WaitForSingleObject(h as _, 0) } == WAIT_TIMEOUT
}

/// v0.95.3 — un seul moteur à la fois : un moteur resté d'une partie précédente (jeu planté, extension
/// déchargée sans le prévenir) est arrêté avant de démarrer, ses processus annexes s'arrêtent avec lui.
/// Le numéro du moteur en cours est noté dans `host.pid` (dossier des données de l'appli dans le jeu).
fn retire_previous(data: &std::path::Path) {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{
        OpenProcess, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_SYNCHRONIZE, PROCESS_TERMINATE,
        QueryFullProcessImageNameW, TerminateProcess, WaitForSingleObject,
    };
    let file = data.join("host.pid");
    let me = std::process::id();
    if let Some(pid) = std::fs::read_to_string(&file).ok().and_then(|s| s.trim().parse::<u32>().ok()).filter(|p| *p != me) {
        let h = unsafe { OpenProcess(PROCESS_TERMINATE | PROCESS_SYNCHRONIZE | PROCESS_QUERY_LIMITED_INFORMATION, 0, pid) };
        if !h.is_null() {
            // le numéro a pu être repris par un autre programme : on vérifie que c'est bien notre exécutable
            let mut buf = [0u16; 1024];
            let mut len = buf.len() as u32;
            let ours = unsafe { QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, buf.as_mut_ptr(), &mut len) } != 0
                && String::from_utf16_lossy(&buf[..len as usize]).to_lowercase().ends_with("tyria-companion-ingame.exe");
            if ours {
                unsafe {
                    TerminateProcess(h, 0);
                    WaitForSingleObject(h, 3000);
                }
            }
            unsafe { CloseHandle(h) };
        }
    }
    let _ = std::fs::write(&file, me.to_string());
}

fn exe_dir() -> PathBuf {
    std::env::current_exe().ok().and_then(|p| p.parent().map(|p| p.to_path_buf())).unwrap_or_default()
}

fn main() {
    let _ = api_hash(sys::CEF_API_VERSION_LAST, 0);
    let args = Args::new();
    let Some(cmd) = args.as_cmd_line() else { return };
    let is_browser = cmd.has_switch(Some(&CefString::from("type"))) != 1;
    let mut app = AppBuilder::new(TcApp);
    let ret = execute_process(Some(args.as_main_args()), Some(&mut app), std::ptr::null_mut());
    if !is_browser {
        std::process::exit(ret);
    }

    let (Some(shm_name), Some(parent)) = (arg(&cmd, "tc-shm"), arg(&cmd, "tc-parent").and_then(|p| p.parse::<u32>().ok())) else {
        // lancé à la main : rien à faire sans le jeu
        return;
    };
    let Some(shm) = Shared::open(&shm_name).map(Arc::new) else { return };
    let alive = parent_alive(parent);
    let dir = exe_dir();

    let data = std::env::var("LOCALAPPDATA").map(PathBuf::from).unwrap_or_else(|_| dir.clone()).join("TyriaCompanion").join("ingame");
    let _ = std::fs::create_dir_all(&data);
    retire_previous(&data);

    let Some(port) = server::start(dir.join("web"), shm.clone()) else {
        shm.header().host_state.store(2, Ordering::Release);
        return;
    };

    let settings = Settings {
        no_sandbox: 1,
        windowless_rendering_enabled: 1,
        external_message_pump: 1,
        root_cache_path: data.to_string_lossy().as_ref().into(),
        cache_path: data.join("cache").to_string_lossy().as_ref().into(),
        persist_session_cookies: 1,
        locale: "fr".into(),
        accept_language_list: "fr-FR,fr,en".into(),
        log_severity: LogSeverity::WARNING,
        log_file: data.join("cef.log").to_string_lossy().as_ref().into(),
        // v0.92 — fond transparent : autour du contour « papier déchiré », on voit le jeu
        background_color: 0x00000000,
        ..Default::default()
    };
    if initialize(Some(args.as_main_args()), Some(&settings), Some(&mut app), std::ptr::null_mut()) != 1 {
        shm.header().host_state.store(2, Ordering::Release);
        return;
    }

    let h = shm.header();
    let size = (h.req_w.load(Ordering::Relaxed).max(480), h.req_h.load(Ordering::Relaxed).max(800));
    let view = StdRc::new(RefCell::new(View { size, page: Vec::new(), page_size: (0, 0), popup: None, popup_rect: None, writer: Writer::default(), mask_img: mask::Images::load(), mask: None, framed: (false, false) }));
    let paint = Paint { view: view.clone(), shm: shm.clone() };
    let mut client = ClientBuilder::new(RenderHandlerBuilder::new(paint), DisplayHandlerBuilder::new(Cursor { shm: shm.clone() }), LocalOnlyBuilder::new(format!("http://127.0.0.1:{port}/")));
    let window_info = WindowInfo { windowless_rendering_enabled: 1, ..Default::default() };
    let browser_settings = BrowserSettings { windowless_frame_rate: FPS, background_color: 0x00000000, ..Default::default() };
    // `--tc-page=timers` : page ouverte au démarrage (banc d'essai, ipc/examples/banc.rs)
    let page = arg(&cmd, "tc-page").map(|p| format!("#/{p}")).unwrap_or_default();
    let url: CefString = format!("http://127.0.0.1:{port}/index.html{page}").as_str().into();
    let Some(browser) = browser_host_create_browser_sync(Some(&window_info), Some(&mut client), Some(&url), Some(&browser_settings), None, None) else {
        h.host_state.store(2, Ordering::Release);
        shutdown();
        return;
    };
    let Some(host) = browser.host() else {
        shutdown();
        return;
    };
    h.host_state.store(1, Ordering::Release);

    let mut visible = h.visible.load(Ordering::Relaxed) == 1;
    host.was_hidden((!visible) as _);
    let mut tick = 0u32;
    let pause = Pause::new();
    loop {
        do_message_loop_work();
        if h.quit.load(Ordering::Acquire) == 1 || (tick % 50 == 0 && !alive()) {
            break;
        }
        let req = (h.req_w.load(Ordering::Relaxed), h.req_h.load(Ordering::Relaxed));
        if req.0 >= 64 && req.1 >= 64 && req != view.borrow().size {
            view.borrow_mut().size = req;
            host.was_resized();
        }
        let vis = h.visible.load(Ordering::Relaxed) == 1;
        if vis != visible {
            visible = vis;
            host.was_hidden((!vis) as _);
            host.set_windowless_frame_rate(if vis { FPS } else { 1 });
        }
        while let Some(ev) = shm.pop() {
            if ev.kind == kind::RELOAD {
                browser.reload();
            } else {
                apply(&host, ev);
            }
        }
        h.heartbeat.fetch_add(1, Ordering::Relaxed);
        tick = tick.wrapping_add(1);
        pause.wait(if visible { 2 } else { 40 });
    }
    host.close_browser(1);
    for _ in 0..50 {
        do_message_loop_work();
        std::thread::sleep(Duration::from_millis(10));
    }
    drop(host);
    drop(browser);
    shutdown();
}
