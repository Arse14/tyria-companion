//! Tyria Companion dans le jeu (v0.90) — extension Nexus.
//!
//! Nexus charge cette bibliothèque dans Guild Wars 2. Elle lance le programme compagnon
//! (`TyriaCompanion/tyria-companion-ingame.exe`) qui fait tourner l'interface de l'appli dans un moteur Chromium
//! invisible, puis, à chaque image du jeu, dessine la dernière image de l'appli dans une fenêtre ImGui (celle
//! de Nexus, dessinée par le jeu lui-même : elle s'affiche donc dans tous les modes, plein écran compris).
//! La souris et le clavier sont renvoyés au compagnon quand la fenêtre de l'appli est survolée / active.
//!
//! Icône dans la barre d'accès rapide de Nexus et raccourci (ALT+SHIFT+Y par défaut, modifiable dans Nexus).
//!
//! v0.90.2 — un code de discussion copié dans l'appli (point de passage, objet, build…) est placé dans la barre
//! de discussion du jeu : l'extension rend la main au jeu, ouvre la discussion (Entrée) si elle ne l'est pas
//! déjà, puis tape le code. Rien n'est envoyé : c'est le joueur qui appuie sur Entrée.
//!
//! v0.92 — l'habillage (couleurs, arrondis) ne s'applique qu'à la fenêtre de l'appli : il est retiré dès la fenêtre
//! ouverte et le style d'ImGui (partagé avec Nexus et les autres extensions) est remis tel quel après le dessin.
//! Opacité réglable dans les Réglages de l'appli ; Échap dans l'appli ferme la fenêtre (l'appli ferme d'abord ses
//! propres fenêtres et panneaux ouverts).

use nexus::{
    AddonFlags, UpdateProvider,
    gui::{RenderType, register_render, render},
    imgui::{Condition, MouseButton, MouseCursor, StyleColor, StyleVar, TextureId, Ui, Window, WindowFlags},
    keybind::{keybind_handler, register_keybind_with_string},
    paths::get_addon_dir,
    quick_access::add_quick_access,
    texture::load_texture_from_file,
    wnd_proc::register_wnd_proc,
};
use std::path::PathBuf;
use std::process::Child;
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, AtomicIsize, Ordering};
use std::time::{Duration, Instant};
use tc_ipc::{Event, Shared, kind, modifiers};
use windows::Win32::Foundation::{HWND, LPARAM, WPARAM};
use windows::Win32::Graphics::Direct3D11::{
    D3D11_BIND_SHADER_RESOURCE, D3D11_CPU_ACCESS_WRITE, D3D11_MAP_WRITE_DISCARD, D3D11_MAPPED_SUBRESOURCE,
    D3D11_TEXTURE2D_DESC, D3D11_USAGE_DYNAMIC, ID3D11ShaderResourceView, ID3D11Texture2D,
};
use windows::Win32::Graphics::Dxgi::Common::{DXGI_FORMAT_B8G8R8A8_UNORM, DXGI_SAMPLE_DESC};
use windows::Win32::UI::WindowsAndMessaging::{
    WM_CHAR, WM_KEYDOWN, WM_KEYUP, WM_SYSCHAR, WM_SYSKEYDOWN, WM_SYSKEYUP,
};
use windows::core::Interface;

nexus::export! {
    name: "Tyria Companion",
    signature: -0x5443_4F4D, // signature négative = extension hors bibliothèque Raidcore
    load,
    unload,
    flags: AddonFlags::None,
    provider: UpdateProvider::None,
}

const ADDON_DIR: &str = "TyriaCompanion";
const HOST_EXE: &str = "tyria-companion-ingame.exe";
const WINDOW: &str = "Tyria Companion";
const KEYBIND: &str = "KB_TYRIA_COMPANION_TOGGLE";

static VISIBLE: AtomicBool = AtomicBool::new(false);
/// La fenêtre de l'appli a le focus clavier (les touches vont à l'appli, pas au jeu).
static FOCUSED: AtomicBool = AtomicBool::new(false);
static STATE: Mutex<Option<State>> = Mutex::new(None);
/// Fenêtre du jeu (vue par la procédure de fenêtre).
static GAME_HWND: AtomicIsize = AtomicIsize::new(0);

/// Code à placer dans la discussion du jeu.
struct ChatJob {
    text: String,
    stage: ChatStage,
    since: Instant,
}

#[derive(PartialEq)]
enum ChatStage {
    /// Le focus vient d'être rendu au jeu
    Release,
    /// Entrée envoyée : on attend que la barre de discussion soit ouverte
    Opening,
}

struct Frame {
    tex: ID3D11Texture2D,
    srv: ID3D11ShaderResourceView,
    w: u32,
    h: u32,
}

struct State {
    shm: Shared,
    shm_name: String,
    dir: PathBuf,
    host: Option<Child>,
    host_error: Option<String>,
    frame: Option<Frame>,
    last_seq: u32,
    hovered: bool,
    pressed: [bool; 3],
    last_mouse: (i32, i32),
    chat_seq: u32,
    chat: Option<ChatJob>,
    close_seq: u32,
    /// v0.92 — barre de titre de la page saisie : la fenêtre suit la souris tant que le bouton gauche est enfoncé
    drag_seq: u32,
    dragging: bool,
    /// v0.95.3 — moteur arrêté à cet instant (relance après un délai) et relances récentes
    died_at: Option<Instant>,
    restarts: Vec<Instant>,
}

fn load() {
    let dir = match get_addon_dir(ADDON_DIR) {
        Ok(d) => d,
        Err(e) => {
            log::error!("dossier de l'extension introuvable : {e}");
            return;
        }
    };
    let pid = std::process::id();
    let shm_name = format!("Local\\TyriaCompanionInGame_{pid}");
    let Some(shm) = Shared::create(&shm_name) else {
        log::error!("mémoire partagée impossible ({shm_name})");
        return;
    };
    let mut st = State {
        shm,
        shm_name,
        dir: dir.clone(),
        host: None,
        host_error: None,
        frame: None,
        last_seq: 0,
        hovered: false,
        pressed: [false; 3],
        last_mouse: (-1, -1),
        chat_seq: 0,
        chat: None,
        close_seq: 0,
        drag_seq: 0,
        dragging: false,
        died_at: None,
        restarts: Vec::new(),
    };
    st.chat_seq = st.shm.header().chat_seq.load(Ordering::Acquire);
    st.close_seq = st.shm.header().close_seq.load(Ordering::Acquire);
    st.drag_seq = st.shm.header().drag_seq.load(Ordering::Acquire);
    spawn_host(&mut st);
    *STATE.lock().unwrap() = Some(st);

    load_texture_from_file("TEX_TYRIA_COMPANION", dir.join("icon.png"), None);
    load_texture_from_file("TEX_TYRIA_COMPANION_HOVER", dir.join("icon_hover.png"), None);
    register_keybind_with_string(
        KEYBIND,
        keybind_handler!(|_id, is_release| {
            if !is_release {
                set_visible(!VISIBLE.load(Ordering::Relaxed));
            }
        }),
        "ALT+SHIFT+Y",
    )
    .revert_on_unload();
    add_quick_access(
        "QA_TYRIA_COMPANION",
        "TEX_TYRIA_COMPANION",
        "TEX_TYRIA_COMPANION_HOVER",
        KEYBIND,
        "Tyria Companion",
    )
    .revert_on_unload();
    register_render(RenderType::Render, render!(|ui| draw(ui))).revert_on_unload();
    register_wnd_proc(wnd_proc).revert_on_unload();
}

fn unload() {
    if let Some(mut st) = STATE.lock().unwrap().take() {
        st.shm.header().quit.store(1, Ordering::Release);
        if let Some(mut child) = st.host.take() {
            for _ in 0..40 {
                if matches!(child.try_wait(), Ok(Some(_))) {
                    break;
                }
                std::thread::sleep(std::time::Duration::from_millis(50));
            }
            let _ = child.kill();
        }
    }
}

fn spawn_host(st: &mut State) {
    let exe = st.dir.join(HOST_EXE);
    st.shm.header().quit.store(0, Ordering::Release);
    st.shm.header().host_state.store(0, Ordering::Release);
    match std::process::Command::new(&exe)
        .arg(format!("--tc-shm={}", st.shm_name))
        .arg(format!("--tc-parent={}", std::process::id()))
        .current_dir(&st.dir)
        .spawn()
    {
        Ok(c) => {
            st.host = Some(c);
            st.host_error = None;
        }
        Err(e) => st.host_error = Some(format!("{} : {e}", exe.display())),
    }
}

fn set_visible(on: bool) {
    VISIBLE.store(on, Ordering::Relaxed);
    if !on {
        FOCUSED.store(false, Ordering::Relaxed);
    }
    if let Some(st) = STATE.lock().unwrap().as_ref() {
        st.shm.header().visible.store(on as u32, Ordering::Release);
        if !on {
            st.shm.push(Event { kind: kind::FOCUS, a: 0, ..Default::default() });
        }
    }
}

/// Copie la dernière image de l'appli dans la texture affichée.
fn upload(st: &mut State) {
    let Some(device) = nexus::AddonApi::get().get_d3d11_device() else { return };
    let Ok(ctx) = (unsafe { device.GetImmediateContext() }) else { return };
    let last = st.last_seq;
    let frame = &mut st.frame;
    let got = st.shm.read_frame(last, |w, h, src| unsafe {
        if frame.as_ref().map(|f| (f.w, f.h)) != Some((w, h)) {
            *frame = None;
            let desc = D3D11_TEXTURE2D_DESC {
                Width: w,
                Height: h,
                MipLevels: 1,
                ArraySize: 1,
                Format: DXGI_FORMAT_B8G8R8A8_UNORM,
                SampleDesc: DXGI_SAMPLE_DESC { Count: 1, Quality: 0 },
                Usage: D3D11_USAGE_DYNAMIC,
                BindFlags: D3D11_BIND_SHADER_RESOURCE.0 as u32,
                CPUAccessFlags: D3D11_CPU_ACCESS_WRITE.0 as u32,
                MiscFlags: 0,
            };
            let mut tex = None;
            if device.CreateTexture2D(&desc, None, Some(&mut tex)).is_err() {
                return;
            }
            let Some(tex) = tex else { return };
            let mut srv = None;
            if device.CreateShaderResourceView(&tex, None, Some(&mut srv)).is_err() {
                return;
            }
            let Some(srv) = srv else { return };
            *frame = Some(Frame { tex, srv, w, h });
        }
        let Some(f) = frame.as_ref() else { return };
        let mut mapped = D3D11_MAPPED_SUBRESOURCE::default();
        if ctx.Map(&f.tex, 0, D3D11_MAP_WRITE_DISCARD, 0, Some(&mut mapped)).is_err() {
            return;
        }
        let row = (w * 4) as usize;
        for y in 0..h as usize {
            std::ptr::copy_nonoverlapping(src.add(y * row), (mapped.pData as *mut u8).add(y * mapped.RowPitch as usize), row);
        }
        ctx.Unmap(&f.tex, 0);
    });
    if let Some(seq) = got {
        st.last_seq = seq;
    }
}

fn mods(ui: &Ui) -> i32 {
    let io = ui.io();
    let mut m = 0;
    if io.key_shift {
        m |= modifiers::SHIFT;
    }
    if io.key_ctrl {
        m |= modifiers::CONTROL;
    }
    if io.key_alt {
        m |= modifiers::ALT;
    }
    if io.mouse_down[0] {
        m |= modifiers::LEFT_BUTTON;
    }
    if io.mouse_down[1] {
        m |= modifiers::RIGHT_BUTTON;
    }
    if io.mouse_down[2] {
        m |= modifiers::MIDDLE_BUTTON;
    }
    m
}

fn draw(ui: &Ui) {
    if !VISIBLE.load(Ordering::Relaxed) {
        return;
    }
    let mut guard = STATE.lock().unwrap();
    let Some(st) = guard.as_mut() else { return };
    upload(st);

    // Habillage de la fenêtre aux couleurs de l'appli (fond sombre, liseré et titre dorés), opacité choisie dans
    // les Réglages. v0.92 : le style d'ImGui est commun à Nexus et à toutes les extensions ; on le note avant, on
    // retire l'habillage dès la fenêtre ouverte (couleurs et arrondis ne servent qu'à son cadre), et on remet le
    // style tel quel à la fin, pour que rien ne déborde sur les fenêtres de Nexus.
    let saved = unsafe {
        let style = &*nexus::imgui::sys::igGetStyle();
        (style.Colors, style.WindowPadding, style.WindowRounding, style.WindowBorderSize, style.Alpha)
    };
    let alpha = st.shm.opacity();
    let gold = [0.898, 0.706, 0.353, 1.0];
    // v0.92 — contour « papier déchiré » dessiné par la page (section GW2) : ni titre, ni fond, ni liseré d'ImGui ;
    // autour de la feuille, on voit le jeu. La poignée de redimensionnement n'apparaît qu'au survol.
    let framed = st.shm.framed();
    let (bg, border, grip) = if framed {
        ([0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0], [0.898, 0.706, 0.353, 0.0])
    } else {
        ([0.055, 0.047, 0.035, 0.98 * alpha], [0.898, 0.706, 0.353, 0.45], [0.898, 0.706, 0.353, 0.25])
    };
    let skin = (
        [
            ui.push_style_color(StyleColor::WindowBg, bg),
            ui.push_style_color(StyleColor::TitleBg, [0.078, 0.067, 0.047, 0.96 * alpha.max(0.6)]),
            ui.push_style_color(StyleColor::TitleBgActive, [0.118, 0.094, 0.059, 0.98 * alpha.max(0.6)]),
            ui.push_style_color(StyleColor::TitleBgCollapsed, [0.078, 0.067, 0.047, 0.8]),
            ui.push_style_color(StyleColor::Border, border),
            ui.push_style_color(StyleColor::Text, gold),
            ui.push_style_color(StyleColor::ResizeGrip, grip),
            ui.push_style_color(StyleColor::ResizeGripHovered, [0.898, 0.706, 0.353, 0.6]),
            ui.push_style_color(StyleColor::ResizeGripActive, gold),
        ],
        [
            ui.push_style_var(StyleVar::WindowPadding([0.0, 0.0])),
            ui.push_style_var(StyleVar::WindowRounding(6.0)),
            ui.push_style_var(StyleVar::WindowBorderSize(if framed { 0.0 } else { 1.0 })),
        ],
    );
    let mut open = true;
    let mut focused = false;
    // v0.92 — la page a demandé à déplacer la fenêtre (sa barre de titre est saisie)
    let drag_seq = st.shm.header().drag_seq.load(Ordering::Acquire);
    if drag_seq != st.drag_seq {
        st.drag_seq = drag_seq;
        st.dragging = framed && ui.io().mouse_down[0];
    }
    if st.dragging && !ui.io().mouse_down[0] {
        st.dragging = false;
    }
    let mut flags = WindowFlags::NO_SCROLLBAR | WindowFlags::NO_SCROLL_WITH_MOUSE | WindowFlags::NO_COLLAPSE;
    if framed {
        flags |= WindowFlags::NO_TITLE_BAR | WindowFlags::NO_BACKGROUND;
    }
    Window::new(WINDOW)
        .size([480.0, 820.0], Condition::FirstUseEver)
        .position([120.0, 90.0], Condition::FirstUseEver)
        .size_constraints([340.0, 360.0], [tc_ipc::MAX_W as f32, tc_ipc::MAX_H as f32])
        .flags(flags)
        .opened(&mut open)
        .build(ui, || {
            // fenêtre ouverte avec son habillage : on le retire aussitôt (rien d'autre n'en hérite)
            drop(skin);
            if st.dragging {
                let d = ui.io().mouse_delta;
                if d[0] != 0.0 || d[1] != 0.0 {
                    let p = ui.window_pos();
                    unsafe { nexus::imgui::sys::igSetWindowPos_Vec2(nexus::imgui::sys::ImVec2 { x: p[0] + d[0], y: p[1] + d[1] }, 0) };
                }
            }
            focused = ui.is_window_focused();
            let avail = ui.content_region_avail();
            let (aw, ah) = (avail[0].max(1.0) as u32, avail[1].max(1.0) as u32);
            let h = st.shm.header();
            h.req_w.store(aw.min(tc_ipc::MAX_W), Ordering::Relaxed);
            h.req_h.store(ah.min(tc_ipc::MAX_H), Ordering::Relaxed);

            let origin = ui.cursor_screen_pos();
            // bouton invisible sur toute la zone : capte la souris sans déplacer la fenêtre
            ui.invisible_button("##tc-view", [aw as f32, ah as f32]);
            let hovered = ui.is_item_hovered();
            let active = ui.is_item_active();

            match &st.frame {
                Some(f) => {
                    let tex = TextureId::new(f.srv.as_raw() as usize);
                    ui.get_window_draw_list()
                        .add_image(tex, origin, [origin[0] + f.w as f32, origin[1] + f.h as f32])
                        .col([1.0, 1.0, 1.0, alpha])
                        .build();
                }
                None => {
                    let msg = match (&st.host_error, h.host_state.load(Ordering::Acquire)) {
                        (Some(e), _) => format!("Impossible de lancer le moteur de l'appli.\n{e}"),
                        (None, 2) => "Le moteur de l'appli n'a pas pu démarrer.".to_string(),
                        _ => "Chargement de Tyria Companion…".to_string(),
                    };
                    ui.get_window_draw_list().add_text([origin[0] + 16.0, origin[1] + 16.0], [0.898, 0.706, 0.353, 1.0], msg);
                }
            }

            // Souris → appli
            let io = ui.io();
            let mx = (io.mouse_pos[0] - origin[0]) as i32;
            let my = (io.mouse_pos[1] - origin[1]) as i32;
            let m = mods(ui);
            let capturing = hovered || active || st.pressed.iter().any(|p| *p);
            if capturing {
                if (mx, my) != st.last_mouse {
                    st.shm.push(Event { kind: kind::MOVE, x: mx, y: my, b: m, ..Default::default() });
                    st.last_mouse = (mx, my);
                }
                for (i, b) in [MouseButton::Left, MouseButton::Right, MouseButton::Middle].into_iter().enumerate() {
                    if hovered && ui.is_mouse_clicked(b) {
                        let clicks = if ui.is_mouse_double_clicked(b) { 2 } else { 1 };
                        if i == 0 {
                            st.shm.push(Event { kind: kind::FOCUS, a: 1, ..Default::default() });
                        }
                        st.shm.push(Event { kind: kind::DOWN, x: mx, y: my, a: i as i32, c: clicks, b: m, ..Default::default() });
                        st.pressed[i] = true;
                    }
                    if st.pressed[i] && ui.is_mouse_released(b) {
                        st.shm.push(Event { kind: kind::UP, x: mx, y: my, a: i as i32, c: 1, b: m, ..Default::default() });
                        st.pressed[i] = false;
                    }
                }
                if hovered && (io.mouse_wheel != 0.0 || io.mouse_wheel_h != 0.0) {
                    st.shm.push(Event {
                        kind: kind::WHEEL,
                        x: mx,
                        y: my,
                        a: (io.mouse_wheel_h * 120.0) as i32,
                        c: (io.mouse_wheel * 120.0) as i32,
                        b: m,
                        ..Default::default()
                    });
                }
                if hovered {
                    ui.set_mouse_cursor(Some(match h.cursor.load(Ordering::Relaxed) {
                        tc_ipc::cursor::HAND => MouseCursor::Hand,
                        tc_ipc::cursor::TEXT => MouseCursor::TextInput,
                        tc_ipc::cursor::RESIZE_EW => MouseCursor::ResizeEW,
                        tc_ipc::cursor::RESIZE_NS => MouseCursor::ResizeNS,
                        tc_ipc::cursor::MOVE => MouseCursor::ResizeAll,
                        tc_ipc::cursor::NOT_ALLOWED => MouseCursor::NotAllowed,
                        _ => MouseCursor::Arrow,
                    }));
                }
            } else if st.hovered {
                st.shm.push(Event { kind: kind::LEAVE, x: mx, y: my, b: m, ..Default::default() });
                st.last_mouse = (-1, -1);
            }
            st.hovered = hovered;
        });

    // Style d'ImGui remis tel qu'avant le dessin (garde-fou : Nexus et les autres extensions gardent le leur)
    {
        let style = unsafe { &mut *nexus::imgui::sys::igGetStyle() };
        (style.Colors, style.WindowPadding, style.WindowRounding, style.WindowBorderSize, style.Alpha) = saved;
    }

    // v0.92 — Échap dans l'appli (aucune fenêtre de l'appli ouverte) : on ferme
    let close_seq = st.shm.header().close_seq.load(Ordering::Acquire);
    if close_seq != st.close_seq {
        st.close_seq = close_seq;
        open = false;
    }

    // Moteur arrêté (plantage) : relance automatique, espacée (v0.95.3 : un moteur qui s'arrête aussitôt
    // était relancé à chaque image du jeu) et abandonnée après quelques essais rapprochés
    if let Some(child) = st.host.as_mut() {
        if matches!(child.try_wait(), Ok(Some(_))) {
            st.host = None;
            st.frame = None;
            st.last_seq = 0;
            st.died_at = Some(Instant::now());
        }
    }
    if st.host.is_none() && st.host_error.is_none() {
        if let Some(t) = st.died_at {
            if t.elapsed() >= Duration::from_secs(3) {
                st.died_at = None;
                st.restarts.retain(|r| r.elapsed() < Duration::from_secs(120));
                if st.restarts.len() >= 3 {
                    st.host_error = Some("Il s'est arrêté plusieurs fois : relancez le jeu.".to_string());
                } else {
                    st.restarts.push(Instant::now());
                    spawn_host(st);
                }
            }
        }
    }

    // Code de discussion demandé par l'appli : le clavier revient au jeu, puis on tape le code
    if let Some((seq, text)) = st.shm.take_chat(st.chat_seq) {
        st.chat_seq = seq;
        if !text.is_empty() {
            unsafe { nexus::imgui::sys::igSetWindowFocus_Str(std::ptr::null()) };
            focused = false;
            st.chat = Some(ChatJob { text, stage: ChatStage::Release, since: Instant::now() });
        }
    }
    if FOCUSED.swap(focused, Ordering::Relaxed) != focused {
        st.shm.push(Event { kind: kind::FOCUS, a: focused as i32, ..Default::default() });
    }
    if let Some(job) = st.chat.as_mut() {
        if !chat_step(job) {
            st.chat = None;
        }
    }
    drop(guard);
    if !open {
        set_visible(false);
    }
}

/// Clavier : tant que la fenêtre de l'appli est active, les touches lui sont envoyées et pas au jeu.
extern "C-unwind" fn wnd_proc(hwnd: HWND, msg: u32, wparam: WPARAM, lparam: LPARAM) -> u32 {
    GAME_HWND.store(hwnd.0 as isize, Ordering::Relaxed);
    if !(VISIBLE.load(Ordering::Relaxed) && FOCUSED.load(Ordering::Relaxed)) {
        return msg;
    }
    if !matches!(msg, WM_KEYDOWN | WM_KEYUP | WM_CHAR | WM_SYSKEYDOWN | WM_SYSKEYUP | WM_SYSCHAR) {
        return msg;
    }
    if let Ok(guard) = STATE.try_lock() {
        if let Some(st) = guard.as_ref() {
            st.shm.push(Event { kind: kind::KEY, a: msg as i32, b: key_mods(), p: wparam.0 as i64, q: lparam.0 as i64, ..Default::default() });
        }
    }
    0
}

/// Avance la saisie d'un code dans la discussion ; renvoie `false` quand c'est fini (ou abandonné).
fn chat_step(job: &mut ChatJob) -> bool {
    use nexus::data_link::{get_mumble_link, mumble::UiState};
    use windows::Win32::UI::WindowsAndMessaging::GetForegroundWindow;
    // jeu au premier plan uniquement (la saisie simulée va à la fenêtre active)
    let game = GAME_HWND.load(Ordering::Relaxed);
    if game == 0 || unsafe { GetForegroundWindow() }.0 as isize != game {
        return false;
    }
    let Some(link) = get_mumble_link() else { return false };
    let typing = link.read_context().ui_state.contains(UiState::TEXTBOX_HAS_FOCUS);
    match job.stage {
        // une image après avoir rendu le focus : la discussion est déjà ouverte, ou on l'ouvre avec Entrée
        ChatStage::Release => {
            if job.since.elapsed() < Duration::from_millis(50) {
                return true;
            }
            if typing {
                type_text(&job.text);
                return false;
            }
            send_keys(&[key(VK_RETURN_CODE, false), key(VK_RETURN_CODE, true)]);
            job.stage = ChatStage::Opening;
            job.since = Instant::now();
            true
        }
        // jamais d'Entrée de plus : si la discussion ne s'ouvre pas (touche changée…), on abandonne
        ChatStage::Opening => {
            if typing {
                type_text(&job.text);
                return false;
            }
            job.since.elapsed() < Duration::from_millis(800)
        }
    }
}

const VK_RETURN_CODE: u16 = 0x0D;

fn key(vk: u16, up: bool) -> windows::Win32::UI::Input::KeyboardAndMouse::INPUT {
    use windows::Win32::UI::Input::KeyboardAndMouse::*;
    INPUT {
        r#type: INPUT_KEYBOARD,
        Anonymous: INPUT_0 {
            ki: KEYBDINPUT {
                wVk: VIRTUAL_KEY(vk),
                wScan: if vk == VK_RETURN_CODE { 0x1C } else { 0 },
                dwFlags: if up { KEYEVENTF_KEYUP } else { KEYBD_EVENT_FLAGS(0) },
                time: 0,
                dwExtraInfo: 0,
            },
        },
    }
}

/// Tape `text` (caractères Unicode, sans touche Entrée).
fn type_text(text: &str) {
    use windows::Win32::UI::Input::KeyboardAndMouse::*;
    let mut inputs = Vec::new();
    for u in text.encode_utf16() {
        for up in [false, true] {
            inputs.push(INPUT {
                r#type: INPUT_KEYBOARD,
                Anonymous: INPUT_0 {
                    ki: KEYBDINPUT {
                        wVk: VIRTUAL_KEY(0),
                        wScan: u,
                        dwFlags: if up { KEYEVENTF_UNICODE | KEYEVENTF_KEYUP } else { KEYEVENTF_UNICODE },
                        time: 0,
                        dwExtraInfo: 0,
                    },
                },
            });
        }
    }
    send_keys(&inputs);
}

fn send_keys(inputs: &[windows::Win32::UI::Input::KeyboardAndMouse::INPUT]) {
    use windows::Win32::UI::Input::KeyboardAndMouse::{INPUT, SendInput};
    unsafe { SendInput(inputs, std::mem::size_of::<INPUT>() as i32) };
}

fn key_mods() -> i32 {
    use windows::Win32::UI::Input::KeyboardAndMouse::{GetKeyState, VK_CONTROL, VK_MENU, VK_SHIFT};
    let down = |vk: u16| unsafe { GetKeyState(vk as i32) } < 0;
    let mut m = 0;
    if down(VK_SHIFT.0) {
        m |= modifiers::SHIFT;
    }
    if down(VK_CONTROL.0) {
        m |= modifiers::CONTROL;
    }
    if down(VK_MENU.0) {
        m |= modifiers::ALT;
    }
    m
}
