//! Mémoire partagée entre l'extension Nexus (dans le jeu) et le programme compagnon (moteur web).
//!
//! Disposition : un en-tête (tailles, compteurs, file d'événements souris / clavier) puis l'image BGRA de
//! l'appli. L'image est protégée par un « seqlock » : le compagnon passe `seq` à une valeur impaire pendant
//! l'écriture, puis paire ; l'extension ne garde une copie que si `seq` est pair et identique avant et après.
//! La file d'événements a un seul producteur (l'extension) et un seul consommateur (le compagnon).

use std::sync::atomic::{AtomicU32, Ordering, fence};

pub const MAGIC: u32 = 0x5443_4947; // « TCIG »
pub const VERSION: u32 = 4;
/// Taille maximale de l'image (pixels).
pub const MAX_W: u32 = 2560;
pub const MAX_H: u32 = 1600;
/// Nombre d'événements dans la file (puissance de deux).
pub const RING: u32 = 512;
/// Longueur maximale d'un texte à placer dans le chat du jeu (octets UTF-8).
pub const CHAT_MAX: usize = 256;

/// Types d'événements envoyés par l'extension.
pub mod kind {
    /// Souris déplacée : x, y (pixels de l'image), b = modificateurs
    pub const MOVE: u32 = 1;
    /// Souris sortie de l'appli
    pub const LEAVE: u32 = 2;
    /// Bouton enfoncé : x, y, a = bouton (0 gauche, 1 droit, 2 milieu), c = nombre de clics, b = modificateurs
    pub const DOWN: u32 = 3;
    /// Bouton relâché : comme DOWN
    pub const UP: u32 = 4;
    /// Molette : x, y, a = delta horizontal, c = delta vertical (120 = un cran), b = modificateurs
    pub const WHEEL: u32 = 5;
    /// Message clavier Windows : a = message (WM_KEYDOWN…), p = wParam, q = lParam, b = modificateurs
    pub const KEY: u32 = 6;
    /// Focus clavier : a = 1 pris, 0 perdu
    pub const FOCUS: u32 = 7;
    /// Recharger l'appli
    pub const RELOAD: u32 = 8;
}

/// Modificateurs (mêmes valeurs que cef_event_flags_t).
pub mod modifiers {
    pub const SHIFT: i32 = 1 << 1;
    pub const CONTROL: i32 = 1 << 2;
    pub const ALT: i32 = 1 << 3;
    pub const LEFT_BUTTON: i32 = 1 << 4;
    pub const MIDDLE_BUTTON: i32 = 1 << 5;
    pub const RIGHT_BUTTON: i32 = 1 << 6;
}

/// Curseur demandé par la page (pour l'extension).
pub mod cursor {
    pub const ARROW: u32 = 0;
    pub const HAND: u32 = 1;
    pub const TEXT: u32 = 2;
    pub const RESIZE_EW: u32 = 3;
    pub const RESIZE_NS: u32 = 4;
    pub const MOVE: u32 = 5;
    pub const NOT_ALLOWED: u32 = 6;
}

#[repr(C)]
#[derive(Clone, Copy, Default, Debug)]
pub struct Event {
    pub kind: u32,
    pub a: i32,
    pub b: i32,
    pub c: i32,
    pub x: i32,
    pub y: i32,
    pub p: i64,
    pub q: i64,
}

#[repr(C)]
pub struct Header {
    pub magic: AtomicU32,
    pub version: AtomicU32,
    /// Taille de la zone d'affichage demandée par l'extension
    pub req_w: AtomicU32,
    pub req_h: AtomicU32,
    /// Image écrite par le compagnon
    pub seq: AtomicU32,
    pub frame_w: AtomicU32,
    pub frame_h: AtomicU32,
    /// Appli affichée dans le jeu (sinon le compagnon ralentit)
    pub visible: AtomicU32,
    /// Demande d'arrêt du compagnon
    pub quit: AtomicU32,
    /// Curseur demandé par la page
    pub cursor: AtomicU32,
    /// Le compagnon a démarré (1) ou a échoué (2)
    pub host_state: AtomicU32,
    /// Compteur de vie du compagnon (augmente régulièrement)
    pub heartbeat: AtomicU32,
    /// File d'événements : `head` = prochain à écrire (extension), `tail` = prochain à lire (compagnon)
    pub head: AtomicU32,
    pub tail: AtomicU32,
    pub events: [Event; RING as usize],
    /// v0.90.2 — texte à placer dans le chat du jeu (compagnon → extension) : `chat_seq` augmente à chaque demande
    pub chat_seq: AtomicU32,
    pub chat_len: AtomicU32,
    pub chat: [u8; CHAT_MAX],
    /// v0.92 — opacité de la fenêtre dans le jeu, en % (compagnon → extension) ; 0 = pas encore réglée (100 %)
    pub opacity: AtomicU32,
    /// v0.92 — demande de fermeture de la fenêtre (Échap dans l'appli) : augmente à chaque demande
    pub close_seq: AtomicU32,
    /// v0.92 — la page dessine son contour « papier déchiré » et sa barre de titre (1) : l'extension retire le cadre
    /// d'ImGui et laisse voir le jeu autour de la feuille ; 0 = cadre d'ImGui (titre et liseré dorés)
    pub frame: AtomicU32,
    /// v0.92 — la barre de titre de la page est saisie : l'extension déplace la fenêtre tant que le bouton gauche
    /// reste enfoncé ; augmente à chaque demande
    pub drag_seq: AtomicU32,
}

pub const PIXELS_OFFSET: usize = (std::mem::size_of::<Header>() + 4095) & !4095;
pub const MAP_SIZE: usize = PIXELS_OFFSET + (MAX_W * MAX_H * 4) as usize;

/// Vue sur la mémoire partagée.
pub struct Shared {
    base: *mut u8,
    #[cfg(windows)]
    handle: windows_sys::Win32::Foundation::HANDLE,
}

unsafe impl Send for Shared {}
unsafe impl Sync for Shared {}

impl Shared {
    pub fn header(&self) -> &Header {
        unsafe { &*(self.base as *const Header) }
    }

    fn pixels(&self) -> *mut u8 {
        unsafe { self.base.add(PIXELS_OFFSET) }
    }

    // ------------------------------------------------------------ côté extension
    /// Ajoute un événement à la file (ignoré si elle est pleine).
    pub fn push(&self, ev: Event) {
        let h = self.header();
        let head = h.head.load(Ordering::Relaxed);
        let tail = h.tail.load(Ordering::Acquire);
        if head.wrapping_sub(tail) >= RING {
            return;
        }
        unsafe {
            let slot = (h.events.as_ptr() as *mut Event).add((head % RING) as usize);
            std::ptr::write_volatile(slot, ev);
        }
        h.head.store(head.wrapping_add(1), Ordering::Release);
    }

    /// Copie l'image si une nouvelle est disponible depuis `last_seq`.
    /// `dst(w, h, src, stride)` reçoit l'image ; renvoie le nouveau numéro si la copie est cohérente.
    pub fn read_frame(&self, last_seq: u32, dst: impl FnOnce(u32, u32, *const u8)) -> Option<u32> {
        let h = self.header();
        let s1 = h.seq.load(Ordering::Acquire);
        if s1 & 1 == 1 || s1 == last_seq || s1 == 0 {
            return None;
        }
        let (w, hh) = (h.frame_w.load(Ordering::Relaxed), h.frame_h.load(Ordering::Relaxed));
        if w == 0 || hh == 0 || w > MAX_W || hh > MAX_H {
            return None;
        }
        dst(w, hh, self.pixels());
        fence(Ordering::Acquire);
        let s2 = h.seq.load(Ordering::Acquire);
        (s1 == s2).then_some(s1)
    }

    /// v0.92 — opacité demandée (0,2 à 1,0).
    pub fn opacity(&self) -> f32 {
        match self.header().opacity.load(Ordering::Relaxed) {
            0 => 1.0,
            p => (p.clamp(20, 100) as f32) / 100.0,
        }
    }

    /// v0.92 — la page dessine son propre contour (pas de cadre ImGui).
    pub fn framed(&self) -> bool {
        self.header().frame.load(Ordering::Relaxed) == 1
    }

    /// Texte demandé pour le chat du jeu depuis `last_seq` (numéro, texte).
    pub fn take_chat(&self, last_seq: u32) -> Option<(u32, String)> {
        let h = self.header();
        let seq = h.chat_seq.load(Ordering::Acquire);
        if seq == last_seq {
            return None;
        }
        let len = (h.chat_len.load(Ordering::Relaxed) as usize).min(CHAT_MAX);
        let mut buf = vec![0u8; len];
        unsafe { std::ptr::copy_nonoverlapping(h.chat.as_ptr(), buf.as_mut_ptr(), len) };
        Some((seq, String::from_utf8_lossy(&buf).into_owned()))
    }

    // ------------------------------------------------------------ côté compagnon
    /// Demande à l'extension de placer `text` dans le chat du jeu (sans l'envoyer).
    pub fn send_chat(&self, text: &str) {
        let h = self.header();
        let mut end = text.len().min(CHAT_MAX);
        while !text.is_char_boundary(end) {
            end -= 1;
        }
        unsafe { std::ptr::copy_nonoverlapping(text.as_ptr(), h.chat.as_ptr() as *mut u8, end) };
        h.chat_len.store(end as u32, Ordering::Relaxed);
        h.chat_seq.fetch_add(1, Ordering::Release);
    }

    /// v0.92 — opacité de la fenêtre dans le jeu (20 à 100 %).
    pub fn set_opacity(&self, percent: u32) {
        self.header().opacity.store(percent.clamp(20, 100), Ordering::Relaxed);
    }

    /// v0.92 — demande à l'extension de fermer la fenêtre de l'appli (Échap).
    pub fn request_close(&self) {
        self.header().close_seq.fetch_add(1, Ordering::Release);
    }

    /// v0.92 — contour dessiné par la page (oui / non).
    pub fn set_frame(&self, on: bool) {
        self.header().frame.store(on as u32, Ordering::Relaxed);
    }

    /// v0.92 — la barre de titre de la page est saisie : l'extension déplace la fenêtre.
    pub fn request_drag(&self) {
        self.header().drag_seq.fetch_add(1, Ordering::Release);
    }

    /// Retire l'événement suivant de la file.
    pub fn pop(&self) -> Option<Event> {
        let h = self.header();
        let tail = h.tail.load(Ordering::Relaxed);
        let head = h.head.load(Ordering::Acquire);
        if tail == head {
            return None;
        }
        let ev = unsafe { std::ptr::read_volatile((h.events.as_ptr()).add((tail % RING) as usize)) };
        h.tail.store(tail.wrapping_add(1), Ordering::Release);
        Some(ev)
    }

    /// Publie une image BGRA `w` × `h` (lignes contiguës). `fill(dst)` écrit les pixels.
    pub fn write_frame(&self, w: u32, hh: u32, fill: impl FnOnce(&mut [u8])) {
        let w = w.min(MAX_W);
        let hh = hh.min(MAX_H);
        let h = self.header();
        let s = h.seq.load(Ordering::Relaxed);
        let s = if s & 1 == 1 { s + 1 } else { s };
        h.seq.store(s.wrapping_add(1), Ordering::Release);
        fence(Ordering::Release);
        h.frame_w.store(w, Ordering::Relaxed);
        h.frame_h.store(hh, Ordering::Relaxed);
        let dst = unsafe { std::slice::from_raw_parts_mut(self.pixels(), (w * hh * 4) as usize) };
        fill(dst);
        fence(Ordering::Release);
        // jamais 0 (= aucune image)
        let next = s.wrapping_add(2);
        h.seq.store(if next == 0 { 2 } else { next }, Ordering::Release);
    }
}

#[cfg(windows)]
mod win {
    use super::*;
    use windows_sys::Win32::Foundation::{CloseHandle, INVALID_HANDLE_VALUE};
    use windows_sys::Win32::System::Memory::{
        CreateFileMappingW, FILE_MAP_ALL_ACCESS, MapViewOfFile, MEMORY_MAPPED_VIEW_ADDRESS, OpenFileMappingW,
        PAGE_READWRITE, UnmapViewOfFile,
    };

    fn wide(s: &str) -> Vec<u16> {
        s.encode_utf16().chain(std::iter::once(0)).collect()
    }

    impl Shared {
        /// Crée la mémoire partagée (extension).
        pub fn create(name: &str) -> Option<Shared> {
            let n = wide(name);
            let size = MAP_SIZE as u64;
            let handle = unsafe {
                CreateFileMappingW(INVALID_HANDLE_VALUE, std::ptr::null(), PAGE_READWRITE, (size >> 32) as u32, size as u32, n.as_ptr())
            };
            if handle.is_null() {
                return None;
            }
            let s = Self::map(handle)?;
            let h = s.header();
            h.version.store(VERSION, Ordering::Relaxed);
            h.magic.store(MAGIC, Ordering::Release);
            Some(s)
        }

        /// Ouvre la mémoire partagée créée par l'extension (compagnon).
        pub fn open(name: &str) -> Option<Shared> {
            let n = wide(name);
            let handle = unsafe { OpenFileMappingW(FILE_MAP_ALL_ACCESS, 0, n.as_ptr()) };
            if handle.is_null() {
                return None;
            }
            let s = Self::map(handle)?;
            (s.header().magic.load(Ordering::Acquire) == MAGIC && s.header().version.load(Ordering::Relaxed) == VERSION).then_some(s)
        }

        fn map(handle: windows_sys::Win32::Foundation::HANDLE) -> Option<Shared> {
            let view = unsafe { MapViewOfFile(handle, FILE_MAP_ALL_ACCESS, 0, 0, MAP_SIZE) };
            if view.Value.is_null() {
                unsafe { CloseHandle(handle) };
                return None;
            }
            Some(Shared { base: view.Value as *mut u8, handle })
        }
    }

    impl Drop for Shared {
        fn drop(&mut self) {
            unsafe {
                UnmapViewOfFile(MEMORY_MAPPED_VIEW_ADDRESS { Value: self.base as *mut _ });
                CloseHandle(self.handle);
            }
        }
    }
}
