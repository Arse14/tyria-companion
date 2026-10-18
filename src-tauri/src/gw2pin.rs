//! v0.87 — icône du mode en jeu posée dans la fenêtre de Guild Wars 2 (Windows uniquement).
//!
//! Une petite fenêtre « pin » (40 × 40, sans bordure, au premier plan) suit la zone de jeu de GW2 :
//! elle n'est visible que lorsque GW2 (ou l'appli) est la fenêtre active, et ne prend jamais le focus
//! en apparaissant. Un clic dessus prévient l'interface (« pin-click »), qui ouvre l'appli en mode en jeu
//! à l'intérieur de la fenêtre du jeu ; un glisser la déplace et la nouvelle position est retenue.
//! Le jeu doit être en plein écran fenêtré ou fenêtré (rien ne s'affiche par-dessus le plein écran exclusif).

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindowBuilder};
use windows_sys::Win32::Foundation::{HWND, POINT, RECT};
use windows_sys::Win32::Graphics::Gdi::ClientToScreen;
use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetAsyncKeyState, VK_LBUTTON};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    FindWindowW, GetClientRect, GetForegroundWindow, GetWindowLongPtrW, GetWindowRect, GetWindowThreadProcessId, IsIconic,
    SetWindowLongPtrW, SetWindowPos, ShowWindow, GWL_EXSTYLE, GWL_STYLE, HWND_TOPMOST, SWP_FRAMECHANGED, SWP_NOACTIVATE,
    SWP_NOMOVE, SWP_NOZORDER, SW_HIDE, SW_SHOWNOACTIVATE, WS_CAPTION, WS_EX_APPWINDOW, WS_EX_TOOLWINDOW, WS_MAXIMIZEBOX,
    WS_MINIMIZEBOX, WS_POPUP, WS_SYSMENU, WS_THICKFRAME,
};

/// Réglages de l'icône : active ou non, déplacement en cours, décalage (pixels logiques) depuis le coin
/// haut-gauche de la zone de jeu.
pub struct Pin {
    pub enabled: AtomicBool,
    pub dragging: AtomicBool,
    pub offset: Mutex<(f64, f64)>,
}

impl Default for Pin {
    fn default() -> Self {
        // à droite des icônes du menu du jeu (en haut à gauche), comme les modules de Blish HUD
        Pin { enabled: AtomicBool::new(false), dragging: AtomicBool::new(false), offset: Mutex::new((340.0, 4.0)) }
    }
}

// DX11 (actuel) puis DX9 (ancien client)
const CLASSES: [&str; 2] = ["ArenaNet_Gr_Window_Class", "ArenaNet_Dx_Window_Class"];

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

pub fn gw2_hwnd() -> HWND {
    for c in CLASSES {
        let w = wide(c);
        let h = unsafe { FindWindowW(w.as_ptr(), std::ptr::null()) };
        if !h.is_null() {
            return h;
        }
    }
    std::ptr::null_mut()
}

/// Zone de jeu de GW2 à l'écran (pixels physiques) : x, y, largeur, hauteur — ou None (pas lancé, réduit).
pub fn gw2_rect() -> Option<(i32, i32, i32, i32)> {
    let h = gw2_hwnd();
    if h.is_null() || unsafe { IsIconic(h) } != 0 {
        return None;
    }
    let mut r = RECT { left: 0, top: 0, right: 0, bottom: 0 };
    let mut p = POINT { x: 0, y: 0 };
    unsafe {
        if GetClientRect(h, &mut r) == 0 || ClientToScreen(h, &mut p) == 0 {
            return None;
        }
    }
    Some((p.x, p.y, r.right - r.left, r.bottom - r.top))
}

fn is_ours(h: HWND) -> bool {
    let mut pid = 0u32;
    unsafe { GetWindowThreadProcessId(h, &mut pid) };
    pid == std::process::id()
}

/// Crée la fenêtre de l'icône (cachée) et lance le suivi de la fenêtre du jeu.
pub fn start(app: &AppHandle) -> tauri::Result<()> {
    app.manage(Pin::default());
    WebviewWindowBuilder::new(app, "pin", WebviewUrl::App("pin.html".into()))
        .title("GW2 Tyria Companion")
        .inner_size(40.0, 40.0)
        .decorations(false)
        .transparent(true)
        .always_on_top(true)
        .skip_taskbar(true)
        .resizable(false)
        .focused(false)
        .shadow(false)
        .visible(false)
        .build()?;
    let app = app.clone();
    std::thread::spawn(move || follow(app));
    Ok(())
}

/// v0.95.1 — l'icône doit rester une simple pastille de 40 × 40. Une fenêtre Tauri « sans bordure » garde
/// les styles de barre de titre de Windows : chez certains joueurs, Windows dessinait alors réduire / agrandir
/// / fermer autour de l'icône, élargissait la fenêtre à sa taille minimale et Win+M pouvait la réduire en une
/// barrette impossible à déplacer. On retire ces styles (fenêtre « popup » d'outil, hors Alt+Tab) et on
/// remet la taille ; vérifié à chaque tour, au cas où Tauri les remettrait.
fn plain(ph: HWND, sf: f64) {
    const CHROME: isize = (WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX | WS_MAXIMIZEBOX | WS_THICKFRAME) as isize;
    let side = (40.0 * sf).round() as i32;
    unsafe {
        if IsIconic(ph) != 0 {
            ShowWindow(ph, SW_SHOWNOACTIVATE);
        }
        let style = GetWindowLongPtrW(ph, GWL_STYLE);
        let ex = GetWindowLongPtrW(ph, GWL_EXSTYLE);
        let new_ex = (ex | WS_EX_TOOLWINDOW as isize) & !(WS_EX_APPWINDOW as isize);
        let mut r = RECT { left: 0, top: 0, right: 0, bottom: 0 };
        GetWindowRect(ph, &mut r);
        let sized = r.right - r.left == side && r.bottom - r.top == side;
        if style & CHROME == 0 && ex == new_ex && sized {
            return;
        }
        SetWindowLongPtrW(ph, GWL_STYLE, (style & !CHROME) | WS_POPUP as isize);
        SetWindowLongPtrW(ph, GWL_EXSTYLE, new_ex);
        SetWindowPos(ph, std::ptr::null_mut(), 0, 0, side, side, SWP_NOMOVE | SWP_NOZORDER | SWP_NOACTIVATE | SWP_FRAMECHANGED);
    }
}

fn follow(app: AppHandle) {
    let mut shown = false;
    let mut last = (i32::MIN, i32::MIN);
    loop {
        std::thread::sleep(Duration::from_millis(250));
        let Some(pin) = app.get_webview_window("pin") else { continue };
        let Ok(h) = pin.hwnd() else { continue };
        let ph = h.0 as HWND;
        let st = app.state::<Pin>();
        let sf = pin.scale_factor().unwrap_or(1.0);
        let rect = gw2_rect();
        plain(ph, sf);
        if st.dragging.load(Ordering::SeqCst) {
            // fin du glisser : bouton gauche relâché → nouveau décalage, retenu par l'interface
            if (unsafe { GetAsyncKeyState(VK_LBUTTON as i32) } as u16) & 0x8000 == 0 {
                st.dragging.store(false, Ordering::SeqCst);
                if let (Some((x, y, _, _)), Ok(p)) = (rect, pin.outer_position()) {
                    let off = (((p.x - x) as f64 / sf).max(0.0), ((p.y - y) as f64 / sf).max(0.0));
                    *st.offset.lock().unwrap() = off;
                    let _ = app.emit_to("main", "pin-offset", off);
                }
                last = (i32::MIN, i32::MIN);
            }
            continue;
        }
        let fg = unsafe { GetForegroundWindow() };
        let gw2 = gw2_hwnd();
        let want = st.enabled.load(Ordering::SeqCst) && rect.is_some() && !fg.is_null() && (fg == gw2 || is_ours(fg));
        if let (true, Some((x, y, _, _))) = (want, rect) {
            let off = *st.offset.lock().unwrap();
            let pos = (x + (off.0 * sf) as i32, y + (off.1 * sf) as i32);
            if pos != last || !shown {
                let side = (40.0 * sf).round() as i32;
                unsafe { SetWindowPos(ph, HWND_TOPMOST, pos.0, pos.1, side, side, SWP_NOACTIVATE) };
                last = pos;
            }
            if !shown {
                unsafe { ShowWindow(ph, SW_SHOWNOACTIVATE) };
                shown = true;
            }
        } else if shown {
            unsafe { ShowWindow(ph, SW_HIDE) };
            shown = false;
        }
    }
}

/// Clic sur l'icône : l'interface décide (cacher l'appli si elle est déjà ouverte en jeu, sinon l'ouvrir
/// dans la zone de jeu).
pub fn click(app: &AppHandle) {
    let visible = app
        .get_webview_window("main")
        .map(|w| w.is_visible().unwrap_or(false) && !w.is_minimized().unwrap_or(false))
        .unwrap_or(false);
    let _ = app.emit_to("main", "pin-click", (visible, gw2_rect()));
}

/// Début d'un glisser de l'icône.
pub fn drag(app: &AppHandle) {
    if let Some(pin) = app.get_webview_window("pin") {
        app.state::<Pin>().dragging.store(true, Ordering::SeqCst);
        if pin.start_dragging().is_err() {
            app.state::<Pin>().dragging.store(false, Ordering::SeqCst);
        }
    }
}

pub fn config(app: &AppHandle, enabled: bool, x: f64, y: f64) {
    let st = app.state::<Pin>();
    st.enabled.store(enabled, Ordering::SeqCst);
    *st.offset.lock().unwrap() = (x.max(0.0), y.max(0.0));
}
