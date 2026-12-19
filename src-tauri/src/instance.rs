//! v0.95.3 — une seule appli de bureau ouverte à la fois (Windows).
//! Relancer l'appli (installée ou portable) ramène la fenêtre déjà ouverte au lieu d'en ouvrir une seconde.
//! Les copies d'avant la 0.95.3 n'ont pas ce verrou : elles sont fermées au démarrage. Jusqu'à la 0.95.1, chacune
//! posait son icône dans la fenêtre de Guild Wars 2 et restait lancée, invisible, une fois sa fenêtre fermée.
//! Le programme de l'appli dans le jeu (tyria-companion-ingame.exe, lancé par Nexus) n'est jamais touché.

use windows_sys::Win32::Foundation::{CloseHandle, GetLastError, ERROR_ALREADY_EXISTS, INVALID_HANDLE_VALUE};
use windows_sys::Win32::System::Diagnostics::ToolHelp::{
    CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W, TH32CS_SNAPPROCESS,
};
use windows_sys::Win32::System::Threading::{CreateMutexW, OpenProcess, TerminateProcess, WaitForSingleObject, PROCESS_SYNCHRONIZE, PROCESS_TERMINATE};
use windows_sys::Win32::UI::WindowsAndMessaging::{FindWindowW, SetForegroundWindow, ShowWindow, SW_RESTORE, SW_SHOW};

const MUTEX: &str = "Local\\TyriaCompanionDesktop";
const TITLE: &str = "Tyria Companion";

fn wide(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

/// À appeler avant tout : `false` = l'appli est déjà ouverte (sa fenêtre a été ramenée), il faut quitter.
pub fn acquire() -> bool {
    let name = wide(MUTEX);
    // le verrou reste pris jusqu'à la fin du programme (jamais refermé)
    let mut h = unsafe { CreateMutexW(std::ptr::null(), 0, name.as_ptr()) };
    // v0.97 — relancée par une mise à jour : l'ancienne copie est en train de se fermer, on l'attend (5 s au plus)
    if crate::updater::relaunched() {
        for _ in 0..25 {
            if h.is_null() || unsafe { GetLastError() } != ERROR_ALREADY_EXISTS {
                break;
            }
            unsafe { CloseHandle(h) };
            std::thread::sleep(std::time::Duration::from_millis(200));
            h = unsafe { CreateMutexW(std::ptr::null(), 0, name.as_ptr()) };
        }
        close_older_copies();
        return true;
    }
    if !h.is_null() && unsafe { GetLastError() } == ERROR_ALREADY_EXISTS {
        let t = wide(TITLE);
        let w = unsafe { FindWindowW(std::ptr::null(), t.as_ptr()) };
        if !w.is_null() {
            unsafe {
                ShowWindow(w, SW_SHOW);
                ShowWindow(w, SW_RESTORE);
                SetForegroundWindow(w);
            }
        }
        return false;
    }
    close_older_copies();
    true
}

/// Exécutable de l'appli de bureau, quel que soit son nom (tyria-companion.exe, copie portable renommée…),
/// sauf le programme de l'appli dans le jeu et les installeurs.
fn is_desktop_exe(name: &str) -> bool {
    let n = name.to_lowercase();
    n.ends_with(".exe") && n.contains("tyria") && n.contains("companion") && !n.contains("ingame") && !n.contains("setup")
}

fn close_older_copies() {
    let me = std::process::id();
    let snap = unsafe { CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0) };
    if snap == INVALID_HANDLE_VALUE {
        return;
    }
    let mut e: PROCESSENTRY32W = unsafe { std::mem::zeroed() };
    e.dwSize = std::mem::size_of::<PROCESSENTRY32W>() as u32;
    let mut pids = Vec::new();
    let mut ok = unsafe { Process32FirstW(snap, &mut e) } != 0;
    while ok {
        let len = e.szExeFile.iter().position(|c| *c == 0).unwrap_or(e.szExeFile.len());
        if e.th32ProcessID != me && is_desktop_exe(&String::from_utf16_lossy(&e.szExeFile[..len])) {
            pids.push(e.th32ProcessID);
        }
        ok = unsafe { Process32NextW(snap, &mut e) } != 0;
    }
    unsafe { CloseHandle(snap) };
    for pid in pids {
        let h = unsafe { OpenProcess(PROCESS_TERMINATE | PROCESS_SYNCHRONIZE, 0, pid) };
        if !h.is_null() {
            unsafe {
                TerminateProcess(h, 0);
                WaitForSingleObject(h, 2000);
                CloseHandle(h);
            }
        }
    }
}
