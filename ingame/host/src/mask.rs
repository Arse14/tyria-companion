//! v0.97.2 — contour « papier déchiré » appliqué par le compagnon plutôt que par la page.
//!
//! En CSS (`-webkit-mask-box-image` sur toute la feuille, css/frame.css), le moteur recalculait le masque sur toute
//! la fenêtre à chaque image : c'était la principale cause de lenteur en jeu dans la section Guild Wars 2. Ici, les
//! mêmes images 9 morceaux (assets/frame, coins de 192 px affichés à 96 px, bords répétés un nombre entier de fois)
//! donnent une fois pour toutes la liste des pixels du bord ; l'intérieur de la feuille n'est jamais touché.
//!
//! Couches, de haut en bas : la page découpée par `sheet`, le bord de papier `rim`, l'ombre noire `under`.
//! Les couleurs sont livrées non prémultipliées, comme l'extension les dessine.

use std::io::Cursor;

/// Côté des images, coin dans l'image, coin à l'écran.
const SRC: usize = 1280;
const SLICE: usize = 192;
const EDGE: usize = 96;

pub struct Images {
    sheet: Vec<u8>,
    rim: Vec<u8>,
    under: Vec<u8>,
}

fn alpha(png: &[u8]) -> Option<Vec<u8>> {
    let mut r = png::Decoder::new(Cursor::new(png)).read_info().ok()?;
    let mut buf = vec![0; r.output_buffer_size()?];
    let info = r.next_frame(&mut buf).ok()?;
    let ok = info.width as usize == SRC && info.height as usize == SRC && info.color_type == png::ColorType::Rgba && info.bit_depth == png::BitDepth::Eight;
    ok.then(|| buf.chunks_exact(4).map(|p| p[3]).collect())
}

impl Images {
    pub fn load() -> Option<Images> {
        Some(Images {
            sheet: alpha(include_bytes!("../../../src/assets/frame/tc-torn-sheet.png"))?,
            rim: alpha(include_bytes!("../../../src/assets/frame/tc-torn-rim.png"))?,
            under: alpha(include_bytes!("../../../src/assets/frame/tc-torn-under.png"))?,
        })
    }
}

/// Pixel du bord : part de la page et part du papier (sur 255) dans la couleur finale, et opacité.
struct Px {
    x: u16,
    page: u8,
    rim: u8,
    a: u8,
}

pub struct Mask {
    pub size: (u32, u32),
    pub light: bool,
    /// pixels du bord, rangés par ligne ; `rows[y]..rows[y + 1]` = ceux de la ligne y
    px: Vec<Px>,
    rows: Vec<u32>,
}

/// Pour chaque pixel d'un axe : intervalle correspondant dans l'image source.
fn axis(len: usize) -> Vec<(f32, f32)> {
    let k = SLICE as f32 / EDGE as f32;
    let mid = (SRC - 2 * SLICE) as f32;
    let inner = len.saturating_sub(2 * EDGE).max(1) as f32;
    let n = (inner / (mid / k)).round().max(1.0);
    let tile = inner / n;
    let s = mid / tile;
    (0..len)
        .map(|i| {
            if i < EDGE {
                (i as f32 * k, (i + 1) as f32 * k)
            } else if i >= len - EDGE {
                let j = (i + EDGE - len) as f32;
                ((SRC - SLICE) as f32 + j * k, (SRC - SLICE) as f32 + (j + 1.0) * k)
            } else {
                let p = ((i - EDGE) as f32) % tile;
                let a = SLICE as f32 + p * s;
                (a, (a + s).min((SRC - SLICE) as f32))
            }
        })
        .collect()
}

/// Moyenne de l'image sur un petit rectangle (0 à 1).
fn sample(img: &[u8], (x0, x1): (f32, f32), (y0, y1): (f32, f32)) -> f32 {
    let (mut sum, mut area) = (0.0, 0.0);
    for y in y0 as usize..(y1.ceil() as usize).min(SRC) {
        let hy = y1.min(y as f32 + 1.0) - y0.max(y as f32);
        for x in x0 as usize..(x1.ceil() as usize).min(SRC) {
            let w = hy * (x1.min(x as f32 + 1.0) - x0.max(x as f32));
            sum += w * img[y * SRC + x] as f32;
            area += w;
        }
    }
    if area > 0.0 { sum / area / 255.0 } else { 0.0 }
}

impl Mask {
    /// `None` si la fenêtre est trop petite pour les coins.
    pub fn new(img: &Images, w: u32, h: u32, light: bool) -> Option<Mask> {
        let (wu, hu) = (w as usize, h as usize);
        if wu <= 2 * EDGE || hu <= 2 * EDGE {
            return None;
        }
        let (ax, ay) = (axis(wu), axis(hu));
        let mut px = Vec::new();
        let mut rows = Vec::with_capacity(hu + 1);
        for y in 0..hu {
            rows.push(px.len() as u32);
            let border = y < EDGE || y >= hu - EDGE;
            let mut x = 0;
            while x < wu {
                if !border && x == EDGE {
                    x = wu - EDGE; // le centre de la feuille est toujours plein
                }
                let s = sample(&img.sheet, ax[x], ay[y]);
                if s < 0.998 {
                    let r = (1.0 - s) * sample(&img.rim, ax[x], ay[y]);
                    let u = (1.0 - s - r) * sample(&img.under, ax[x], ay[y]);
                    let a = s + r + u;
                    let part = |v: f32| if a > 0.0 { (v / a * 255.0).round() as u8 } else { 0 };
                    px.push(Px { x: x as u16, page: part(s), rim: part(r), a: (a * 255.0).round() as u8 });
                }
                x += 1;
            }
        }
        rows.push(px.len() as u32);
        Some(Mask { size: (w, h), light, px, rows })
    }

    /// Découpe la zone `rect` (x0, y0, x1, y1) de l'image BGRA `dst`, qui contient la page telle quelle.
    pub fn apply(&self, dst: &mut [u8], (x0, y0, x1, y1): (u32, u32, u32, u32)) {
        // --tc-rim de css/frame.css, en BGR
        let rim: [u32; 3] = if self.light { [0xcd, 0xe4, 0xef] } else { [0x3f, 0x35, 0x34] };
        let w = self.size.0 as usize;
        for y in y0 as usize..(y1.min(self.size.1)) as usize {
            for p in &self.px[self.rows[y] as usize..self.rows[y + 1] as usize] {
                if (p.x as u32) < x0 || p.x as u32 >= x1 {
                    continue;
                }
                let o = (y * w + p.x as usize) * 4;
                let Some(d) = dst.get_mut(o..o + 4) else { return };
                for c in 0..3 {
                    d[c] = ((d[c] as u32 * p.page as u32 + rim[c] * p.rim as u32 + 127) / 255).min(255) as u8;
                }
                d[3] = p.a;
            }
        }
    }
}
