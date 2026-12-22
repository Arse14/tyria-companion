//! Mémoire partagée entre l'extension Nexus (dans le jeu) et le programme compagnon (moteur web).
//!
//! Disposition : un en-tête (tailles, compteurs, file d'événements souris / clavier) puis l'image BGRA de
//! l'appli, en trois exemplaires (v0.97.2) : le compagnon écrit toujours dans le plus ancien, puis augmente `seq` ;
//! l'extension lit le dernier publié. Personne n'attend l'autre, et une copie n'est ratée que si deux images
//! entières sont arrivées pendant la lecture (`seq` le dit).
//! La file d'événements a un seul producteur (l'extension) et un seul consommateur (le compagnon).

use std::sync::atomic::{AtomicU32, Ordering, fence};

pub const MAGIC: u32 = 0x5443_4947; // « TCIG »
pub const VERSION: u32 = 5;
/// Taille maximale de l'image (pixels).
pub const MAX_W: u32 = 2560;
pub const MAX_H: u32 = 1600;
/// Exemplaires de l'image.
pub const SLOTS: u32 = 3;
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
    /// Numéro de la dernière image publiée (0 = aucune) ; elle est dans l'exemplaire `seq % SLOTS`
    pub seq: AtomicU32,
    pub frame_w: [AtomicU32; SLOTS as usize],
    pub frame_h: [AtomicU32; SLOTS as usize],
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
    /// v0.97.2 — bord de papier du thème clair (1) ou sombre (0)
    pub frame_light: AtomicU32,
}

pub const PIXELS_OFFSET: usize = (std::mem::size_of::<Header>() + 4095) & !4095;
const SLOT_SIZE: usize = (MAX_W * MAX_H * 4) as usize;
pub const MAP_SIZE: usize = PIXELS_OFFSET + SLOT_SIZE * SLOTS as usize;

/// Image publiée : numéro, taille, pixels BGRA (lignes contiguës) dans la mémoire partagée.
#[derive(Clone, Copy)]
pub struct Published {
    pub seq: u32,
    pub w: u32,
    pub h: u32,
    pub pixels: *const u8,
}

/// Zone (x0, y0, x1, y1), bords droit et bas exclus.
pub type Area = (u32, u32, u32, u32);

fn union(a: Option<Area>, b: Area) -> Area {
    a.map_or(b, |a| (a.0.min(b.0), a.1.min(b.1), a.2.max(b.2), a.3.max(b.3)))
}

/// Côté compagnon : ce qui manque à chaque exemplaire pour être à jour.
#[derive(Default)]
pub struct Writer {
    size: [(u32, u32); SLOTS as usize],
    stale: [Option<Area>; SLOTS as usize],
}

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

    fn pixels(&self, slot: u32) -> *mut u8 {
        unsafe { self.base.add(PIXELS_OFFSET + SLOT_SIZE * slot as usize) }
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

    /// Dernière image publiée, si elle est plus récente que `last_seq`.
    pub fn latest(&self, last_seq: u32) -> Option<Published> {
        let h = self.header();
        let seq = h.seq.load(Ordering::Acquire);
        if seq == 0 || seq == last_seq {
            return None;
        }
        let i = (seq % SLOTS) as usize;
        let (w, hh) = (h.frame_w[i].load(Ordering::Relaxed), h.frame_h[i].load(Ordering::Relaxed));
        (w > 0 && hh > 0 && w <= MAX_W && hh <= MAX_H).then(|| Published { seq, w, h: hh, pixels: self.pixels(seq % SLOTS) })
    }

    /// L'image `seq` était-elle encore intacte ? À demander après l'avoir copiée.
    pub fn still_valid(&self, seq: u32) -> bool {
        fence(Ordering::Acquire);
        // son exemplaire est repris pendant l'écriture de seq + SLOTS, commencée après la publication de seq + SLOTS - 1
        self.header().seq.load(Ordering::Acquire).wrapping_sub(seq) < SLOTS - 1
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
    pub fn set_frame(&self, on: bool, light: bool) {
        self.header().frame_light.store(light as u32, Ordering::Relaxed);
        self.header().frame.store(on as u32, Ordering::Release);
    }

    /// v0.97.2 — thème clair (couleur du bord de papier).
    pub fn frame_light(&self) -> bool {
        self.header().frame_light.load(Ordering::Relaxed) == 1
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

    /// Publie une image BGRA `w` × `h` (lignes contiguës) dont seule la zone `dirty` a changé.
    /// `fill(dst, zone)` écrit au moins la zone donnée (plus grande que `dirty` si l'exemplaire était en retard).
    pub fn write_frame(&self, wr: &mut Writer, w: u32, hh: u32, dirty: Area, fill: impl FnOnce(&mut [u8], Area)) {
        if w == 0 || hh == 0 || w > MAX_W || hh > MAX_H {
            return;
        }
        let h = self.header();
        // le numéro 0 veut dire « aucune image » ; à 60 images/s il ne revient pas avant deux ans
        let next = h.seq.load(Ordering::Relaxed).wrapping_add(1).max(1);
        let slot = next % SLOTS;
        let i = slot as usize;
        let dirty = (dirty.0.min(w), dirty.1.min(hh), dirty.2.min(w), dirty.3.min(hh));
        for s in &mut wr.stale {
            *s = Some(union(*s, dirty));
        }
        let area = if wr.size[i] == (w, hh) { wr.stale[i].unwrap_or(dirty) } else { (0, 0, w, hh) };
        h.frame_w[i].store(w, Ordering::Relaxed);
        h.frame_h[i].store(hh, Ordering::Relaxed);
        fence(Ordering::Release);
        let dst = unsafe { std::slice::from_raw_parts_mut(self.pixels(slot), (w * hh * 4) as usize) };
        fill(dst, (area.0, area.1, area.2.min(w), area.3.min(hh)));
        wr.size[i] = (w, hh);
        wr.stale[i] = None;
        h.seq.store(next, Ordering::Release);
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

#[cfg(all(test, not(windows)))]
mod tests {
    use super::*;

    /// Chaque image publiée doit être identique à la page, même quand seules de petites zones sont recopiées.
    #[test]
    fn images_publiees_completes() {
        let mut mem = vec![0u64; MAP_SIZE / 8 + 1];
        let shm = Shared { base: mem.as_mut_ptr() as *mut u8 };
        let mut wr = Writer::default();
        let mut rnd = 12345u32;
        let mut next = |max: u32| {
            rnd = rnd.wrapping_mul(1664525).wrapping_add(1013904223);
            (rnd >> 8) % max
        };
        let (mut w, mut h) = (64, 48);
        let mut page = vec![0u8; (w * h * 4) as usize];
        let mut last = 0;
        for n in 0..400u32 {
            let resized = n % 90 == 89;
            if resized {
                (w, h) = (40 + next(60), 40 + next(60));
                page = vec![n as u8; (w * h * 4) as usize];
            }
            let (x, y) = (next(w), next(h));
            let area = if resized { (0, 0, w, h) } else { (x, y, x + 1 + next(w - x), y + 1 + next(h - y)) };
            for yy in area.1..area.3 {
                page[((yy * w + area.0) * 4) as usize..((yy * w + area.2) * 4) as usize].fill(next(255) as u8);
            }
            shm.write_frame(&mut wr, w, h, area, |dst, a| {
                for yy in a.1..a.3 {
                    let r = ((yy * w + a.0) * 4) as usize..((yy * w + a.2) * 4) as usize;
                    dst[r.clone()].copy_from_slice(&page[r]);
                }
            });
            let p = shm.latest(last).expect("nouvelle image");
            assert_eq!((p.w, p.h), (w, h));
            assert!(unsafe { std::slice::from_raw_parts(p.pixels, page.len()) } == &page[..], "image {n}");
            assert!(shm.still_valid(p.seq) && shm.latest(p.seq).is_none());
            last = p.seq;
        }
        assert!(shm.still_valid(last - 1) && !shm.still_valid(last - 2));
    }
}
