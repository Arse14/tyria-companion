//! Repérage de la fenêtre de Guild Wars 2 (Windows) : sert au compteur DPS (jeu lancé, dossier du jeu).
//! v0.87–0.95.1 : ce module posait aussi une icône de l'appli de bureau dans la fenêtre du jeu ; retirée en
//! v0.95.2, l'appli de bureau ne s'affiche plus dans le jeu (seule l'extension Nexus le fait).

use windows_sys::Win32::Foundation::{HWND, POINT, RECT};
use windows_sys::Win32::Graphics::Gdi::ClientToScreen;
use windows_sys::Win32::UI::WindowsAndMessaging::{FindWindowW, GetClientRect, IsIconic};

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
