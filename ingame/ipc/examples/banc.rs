//! v0.97.2 — banc d'essai du moteur en jeu, sans le jeu : crée la mémoire partagée comme l'extension, lance le
//! compagnon, fait défiler la page sans arrêt et compte les images reçues par seconde.
//!   cargo run --release -p tc_ipc --example banc -- <tyria-companion-ingame.exe> [largeur] [hauteur] [image.bgra]
#[cfg(windows)]
fn main() {
    use std::sync::atomic::Ordering;
    use std::time::{Duration, Instant};
    use tc_ipc::{Event, Shared, kind};
    let a: Vec<String> = std::env::args().collect();
    let num = |i: usize, d: u32| a.get(i).and_then(|v| v.parse().ok()).unwrap_or(d);
    let (w, h) = (num(2, 2560), num(3, 1400));
    let pid = std::process::id();
    let name = format!("Local\\TyriaCompanionBanc_{pid}");
    let shm = Shared::create(&name).expect("mémoire partagée");
    let hd = shm.header();
    hd.req_w.store(w, Ordering::Relaxed);
    hd.req_h.store(h, Ordering::Relaxed);
    hd.visible.store(1, Ordering::Release);
    let mut child = std::process::Command::new(&a[1]).arg(format!("--tc-shm={name}")).arg(format!("--tc-parent={pid}")).spawn().expect("compagnon");
    std::thread::sleep(Duration::from_secs(15));
    let measure = |label: &str, scroll: bool| {
        let (t0, s0) = (Instant::now(), hd.seq.load(Ordering::Acquire));
        let mut n = 0;
        while t0.elapsed() < Duration::from_secs(6) {
            if scroll {
                shm.push(Event { kind: kind::WHEEL, x: w as i32 / 2, y: h as i32 / 2, c: if n / 60 % 2 == 0 { -40 } else { 40 }, ..Default::default() });
            }
            n += 1;
            std::thread::sleep(Duration::from_millis(16));
        }
        let ips = hd.seq.load(Ordering::Acquire).wrapping_sub(s0) as f64 / t0.elapsed().as_secs_f64();
        println!("{label} : {ips:.1} images/s en {w}x{h}");
    };
    measure("repos", false);
    measure("defilement", true);
    if let (Some(path), Some(p)) = (a.get(4), shm.latest(0)) {
        println!("image {}x{} contour {}", p.w, p.h, shm.framed());
        std::fs::write(path, unsafe { std::slice::from_raw_parts(p.pixels, (p.w * p.h * 4) as usize) }).expect("image");
    }
    hd.quit.store(1, Ordering::Release);
    std::thread::sleep(Duration::from_secs(2));
    let _ = child.kill();
}

#[cfg(not(windows))]
fn main() {}
