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
//! v0.97 — bibliothèque de Nexus : seule cette DLL est installée par Nexus, qui la met aussi à jour depuis les
//! releases GitHub. Le moteur (programme compagnon + Chromium) est téléchargé à part, avec l'accord du joueur
//! (voir `runtime.rs`). Plus aucune saisie simulée : un code de discussion copié dans l'appli va dans le
//! presse-papiers et le joueur le colle lui-même (Ctrl+V).
//!
//! v0.92 — l'habillage (couleurs, arrondis) ne s'applique qu'à la fenêtre de l'appli : il est retiré dès la fenêtre
//! ouverte et le style d'ImGui (partagé avec Nexus et les autres extensions) est remis tel quel après le dessin.
//! Opacité réglable dans les Réglages de l'appli ; Échap dans l'appli ferme la fenêtre (l'appli ferme d'abord ses
//! propres fenêtres et panneaux ouverts).

use nexus::{
    AddonFlags, UpdateProvider,
    alert::send_alert,
    gui::{RenderType, register_render, render},
    imgui::{Condition, MouseButton, MouseCursor, StyleColor, StyleVar, TextureId, Ui, Window, WindowFlags},
    keybind::{keybind_handler, register_keybind_with_string},
    paths::get_addon_dir,
    quick_access::add_quick_access,
    texture::load_texture_from_memory,
    wnd_proc::register_wnd_proc,
};
use std::path::PathBuf;
use std::process::Child;
use std::sync::{Arc, Mutex};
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

mod runtime;

nexus::export! {
    name: "Tyria Companion",
    // signature négative tant que l'extension n'a pas de numéro dans la bibliothèque Raidcore :
    // à remplacer par ce numéro une fois la fiche acceptée
    signature: -0x5443_4F4D,
    load,
    unload,
    flags: AddonFlags::None,
    // Nexus vérifie les releases GitHub (tag vX.Y.Z + fichier .dll) et propose la mise à jour au joueur
    provider: UpdateProvider::GitHub,
    update_link: "https://github.com/Arse14/tyria-companion",
}

const ADDON_DIR: &str = "TyriaCompanion";
pub(crate) const HOST_EXE: &str = "tyria-companion-ingame.exe";
const WINDOW: &str = "Tyria Companion";
const KEYBIND: &str = "KB_TYRIA_COMPANION_TOGGLE";

static VISIBLE: AtomicBool = AtomicBool::new(false);
/// La fenêtre de l'appli a le focus clavier (les touches vont à l'appli, pas au jeu).
static FOCUSED: AtomicBool = AtomicBool::new(false);
static STATE: Mutex<Option<State>> = Mutex::new(None);
/// Fenêtre du jeu (vue par la procédure de fenêtre).
static GAME_HWND: AtomicIsize = AtomicIsize::new(0);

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
    close_seq: u32,
    /// v0.92 — barre de titre de la page saisie : la fenêtre suit la souris tant que le bouton gauche est enfoncé
    drag_seq: u32,
    dragging: bool,
    /// v0.95.3 — moteur arrêté à cet instant (relance après un délai) et relances récentes
    died_at: Option<Instant>,
    restarts: Vec<Instant>,
    /// v0.97 — moteur absent ou d'une autre version : téléchargement proposé au joueur
    runtime: Option<Arc<runtime::Job>>,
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
        close_seq: 0,
        drag_seq: 0,
        dragging: false,
        died_at: None,
        restarts: Vec::new(),
        runtime: None,
    };
    st.close_seq = st.shm.header().close_seq.load(Ordering::Acquire);
    st.drag_seq = st.shm.header().drag_seq.load(Ordering::Acquire);
    let ready = runtime::is_ready(&dir);
    if ready {
        spawn_host(&mut st);
    } else {
        st.runtime = Some(runtime::Job::new());
    }
    *STATE.lock().unwrap() = Some(st);

    // icônes intégrées à la DLL : visibles avant même que le moteur soit téléchargé
    load_texture_from_memory("TEX_TYRIA_COMPANION", include_bytes!("../../assets/icon.png"), None);
    load_texture_from_memory("TEX_TYRIA_COMPANION_HOVER", include_bytes!("../../assets/icon_hover.png"), None);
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

    // Moteur à installer : la fenêtre s'ouvre une fois d'elle-même pour le proposer (rien n'est téléchargé sans clic)
    if !ready {
        send_alert(tr("Tyria Companion : moteur à installer (cliquez sur l'icône)", "Tyria Companion: engine to install (click the icon)"));
        set_visible(true);
    }
}

/// Langue de Windows : français ou anglais.
fn french() -> bool {
    use std::sync::OnceLock;
    static FR: OnceLock<bool> = OnceLock::new();
    *FR.get_or_init(|| {
        use windows::Win32::Globalization::GetUserDefaultUILanguage;
        (unsafe { GetUserDefaultUILanguage() } & 0x3FF) == 0x0C
    })
}

fn tr<'a>(fr: &'a str, en: &'a str) -> &'a str {
    if french() { fr } else { en }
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
    if st.runtime.is_some() {
        let open = draw_setup(ui, st);
        drop(guard);
        if !open {
            set_visible(false);
        }
        return;
    }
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

    if FOCUSED.swap(focused, Ordering::Relaxed) != focused {
        st.shm.push(Event { kind: kind::FOCUS, a: focused as i32, ..Default::default() });
    }
    drop(guard);
    if !open {
        set_visible(false);
    }
}

/// v0.97 — fenêtre « moteur à installer » : explique ce qui va être téléchargé et attend l'accord du joueur.
/// Renvoie `false` quand le joueur ferme la fenêtre.
fn draw_setup(ui: &Ui, st: &mut State) -> bool {
    let Some(job) = st.runtime.clone() else { return true };
    let phase = job.phase();
    if phase == runtime::Phase::Done {
        st.runtime = None;
        st.host_error = None;
        spawn_host(st);
        return true;
    }
    let gold = [0.898, 0.706, 0.353, 1.0];
    let text = [0.93, 0.89, 0.80, 1.0];
    let muted = [0.70, 0.65, 0.56, 1.0];
    let _c = [
        ui.push_style_color(StyleColor::WindowBg, [0.055, 0.047, 0.035, 0.97]),
        ui.push_style_color(StyleColor::TitleBg, [0.078, 0.067, 0.047, 0.96]),
        ui.push_style_color(StyleColor::TitleBgActive, [0.118, 0.094, 0.059, 0.98]),
        ui.push_style_color(StyleColor::Border, [0.898, 0.706, 0.353, 0.45]),
        ui.push_style_color(StyleColor::Text, text),
        ui.push_style_color(StyleColor::Button, [0.42, 0.31, 0.12, 1.0]),
        ui.push_style_color(StyleColor::ButtonHovered, [0.56, 0.42, 0.17, 1.0]),
        ui.push_style_color(StyleColor::ButtonActive, [0.66, 0.50, 0.21, 1.0]),
        ui.push_style_color(StyleColor::PlotHistogram, gold),
        ui.push_style_color(StyleColor::FrameBg, [0.16, 0.13, 0.09, 1.0]),
    ];
    let _v = [
        ui.push_style_var(StyleVar::WindowPadding([18.0, 14.0])),
        ui.push_style_var(StyleVar::WindowRounding(6.0)),
        ui.push_style_var(StyleVar::FrameRounding(4.0)),
        ui.push_style_var(StyleVar::ItemSpacing([8.0, 9.0])),
    ];
    let mut open = true;
    let mut later = false;
    let updating = runtime::installed_version(&st.dir).is_some();
    let dir = st.dir.clone();
    Window::new(tr("Tyria Companion — installation du moteur", "Tyria Companion — engine setup"))
        .size([520.0, 0.0], Condition::Always)
        .position([140.0, 110.0], Condition::FirstUseEver)
        .flags(WindowFlags::NO_COLLAPSE | WindowFlags::NO_RESIZE)
        .opened(&mut open)
        .build(ui, || {
            let w = ui.content_region_avail()[0];
            let wrap = ui.push_text_wrap_pos_with_pos(ui.cursor_pos()[0] + w);
            ui.text_colored(gold, if updating {
                tr("Tyria Companion a été mis à jour.", "Tyria Companion has been updated.")
            } else {
                tr("Bienvenue dans Tyria Companion !", "Welcome to Tyria Companion!")
            });
            ui.text(if updating {
                tr("Cette nouvelle version a besoin de la mise à jour de son moteur, le programme qui fait tourner l'appli dans le jeu.",
                   "This new version needs an update of its engine, the program that runs the app inside the game.")
            } else {
                tr("Pour s'afficher dans le jeu, l'appli a besoin de son moteur : un petit navigateur invisible (Chromium) qui fait tourner l'interface. Il n'est téléchargé qu'une fois.",
                   "To show inside the game, the app needs its engine: a small invisible browser (Chromium) that runs the interface. It is downloaded only once.")
            });
            let size = option_env!("TC_RUNTIME_SIZE").and_then(|v| v.parse::<u64>().ok());
            let size_txt = match size {
                Some(b) => format!("{:.0} Mo", b as f64 / 1_048_576.0),
                None => tr("environ 150 Mo", "about 150 MB").to_string(),
            };
            ui.text_colored(muted, format!("{} {size_txt}", tr("Téléchargement :", "Download:")));
            ui.text_colored(muted, tr("Source : release officielle du projet sur GitHub (Arse14/tyria-companion). Le fichier est vérifié (SHA-256) avant d'être installé dans addons\\TyriaCompanion.",
                "Source: the project's official GitHub release (Arse14/tyria-companion). The file is checked (SHA-256) before being installed in addons\\TyriaCompanion."));
            drop(wrap);
            ui.spacing();
            match &phase {
                runtime::Phase::Ask | runtime::Phase::Failed(_) => {
                    if let runtime::Phase::Failed(e) = &phase {
                        let wrap = ui.push_text_wrap_pos_with_pos(ui.cursor_pos()[0] + w);
                        ui.text_colored([0.95, 0.45, 0.35, 1.0], format!("{} {e}", tr("Échec :", "Failed:")));
                        drop(wrap);
                    }
                    let label = match (&phase, updating) {
                        (runtime::Phase::Failed(_), _) => tr("Réessayer", "Try again"),
                        (_, true) => tr("Mettre à jour le moteur", "Update the engine"),
                        _ => tr("Télécharger et installer", "Download and install"),
                    };
                    if ui.button_with_size(label, [w * 0.62, 32.0]) {
                        job.start(dir.clone());
                    }
                    ui.same_line();
                    if ui.button_with_size(tr("Plus tard", "Later"), [w * 0.38 - 8.0, 32.0]) {
                        later = true;
                    }
                }
                _ => {
                    let done = job.done.load(Ordering::Relaxed);
                    let total = job.total.load(Ordering::Relaxed);
                    let frac = if total > 0 { (done as f32 / total as f32).min(1.0) } else { 0.0 };
                    let label = match phase {
                        runtime::Phase::Checking => tr("Vérification…", "Checking…").to_string(),
                        runtime::Phase::Extracting => tr("Installation…", "Installing…").to_string(),
                        _ if total > 0 => format!("{:.0} / {:.0} Mo", done as f64 / 1_048_576.0, total as f64 / 1_048_576.0),
                        _ => format!("{:.0} Mo", done as f64 / 1_048_576.0),
                    };
                    nexus::imgui::ProgressBar::new(frac).size([w, 26.0]).overlay_text(label).build(ui);
                    ui.text_colored(muted, tr("Vous pouvez continuer à jouer pendant le téléchargement.", "You can keep playing during the download."));
                }
            }
        });
    open && !later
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
