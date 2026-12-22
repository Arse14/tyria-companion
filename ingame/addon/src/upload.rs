//! v0.97.2 — envoi des images de l'appli à la carte graphique sans retenir le jeu.
//!
//! Une image fait jusqu'à 16 Mo. La copier pendant le dessin du jeu, 60 fois par seconde, lui prendrait plusieurs
//! millisecondes à chaque fois. Ici, le fil du jeu ne fait qu'ouvrir un tampon de transfert et demander à la carte
//! graphique de le recopier dans la texture affichée ; la copie elle-même se fait dans un fil à part.

use std::sync::Arc;
use std::sync::mpsc::{Receiver, Sender, TryRecvError, channel};
use std::thread::JoinHandle;
use tc_ipc::Shared;
use windows::Win32::Graphics::Direct3D11::{
    D3D11_BIND_SHADER_RESOURCE, D3D11_CPU_ACCESS_WRITE, D3D11_MAP_FLAG_DO_NOT_WAIT, D3D11_MAP_WRITE, D3D11_MAPPED_SUBRESOURCE,
    D3D11_TEXTURE2D_DESC, D3D11_USAGE_DEFAULT, D3D11_USAGE_STAGING, ID3D11Device, ID3D11DeviceContext, ID3D11ShaderResourceView,
    ID3D11Texture2D,
};
use windows::Win32::Graphics::Dxgi::Common::{DXGI_FORMAT_B8G8R8A8_UNORM, DXGI_SAMPLE_DESC};

/// Texture affichée et ses deux tampons de transfert.
pub struct Frame {
    tex: ID3D11Texture2D,
    pub srv: ID3D11ShaderResourceView,
    staging: [ID3D11Texture2D; 2],
    next: usize,
    pub w: u32,
    pub h: u32,
}

impl Frame {
    fn new(device: &ID3D11Device, w: u32, h: u32) -> Option<Frame> {
        let desc = D3D11_TEXTURE2D_DESC {
            Width: w,
            Height: h,
            MipLevels: 1,
            ArraySize: 1,
            Format: DXGI_FORMAT_B8G8R8A8_UNORM,
            SampleDesc: DXGI_SAMPLE_DESC { Count: 1, Quality: 0 },
            Usage: D3D11_USAGE_DEFAULT,
            BindFlags: D3D11_BIND_SHADER_RESOURCE.0 as u32,
            CPUAccessFlags: 0,
            MiscFlags: 0,
        };
        let transfer = D3D11_TEXTURE2D_DESC { Usage: D3D11_USAGE_STAGING, BindFlags: 0, CPUAccessFlags: D3D11_CPU_ACCESS_WRITE.0 as u32, ..desc };
        let make = |d: &D3D11_TEXTURE2D_DESC| {
            let mut t = None;
            unsafe { device.CreateTexture2D(d, None, Some(&mut t)) }.ok().and(t)
        };
        let tex = make(&desc)?;
        let mut srv = None;
        unsafe { device.CreateShaderResourceView(&tex, None, Some(&mut srv)) }.ok()?;
        Some(Frame { srv: srv?, staging: [make(&transfer)?, make(&transfer)?], tex, next: 0, w, h })
    }
}

/// Copie à faire : vers le tampon ouvert `dst`, lignes de `pitch` octets.
struct Job {
    image: tc_ipc::Published,
    dst: *mut u8,
    pitch: usize,
}
// Les deux adresses restent valables jusqu'à la réponse du fil : la mémoire partagée est tenue par `Arc`, et le tampon
// n'est refermé qu'après cette réponse (voir `poll` et `Drop`).
unsafe impl Send for Job {}

struct Pending {
    /// taille différente de la texture affichée : nouvelle texture, montrée une fois remplie
    fresh: Option<Frame>,
    seq: u32,
}

pub struct Uploader {
    pub frame: Option<Frame>,
    pending: Option<Pending>,
    last_seq: u32,
    jobs: Option<Sender<Job>>,
    done: Receiver<bool>,
    thread: Option<JoinHandle<()>>,
}

impl Uploader {
    pub fn new(shm: Arc<Shared>) -> Uploader {
        let (jobs, rx) = channel::<Job>();
        let (tx, done) = channel();
        let thread = std::thread::Builder::new()
            .name("TyriaCompanion images".into())
            .spawn(move || {
                for j in rx {
                    let row = (j.image.w * 4) as usize;
                    for y in 0..j.image.h as usize {
                        unsafe { std::ptr::copy_nonoverlapping(j.image.pixels.add(y * row), j.dst.add(y * j.pitch), row) };
                    }
                    if tx.send(shm.still_valid(j.image.seq)).is_err() {
                        break;
                    }
                }
            })
            .ok();
        Uploader { frame: None, pending: None, last_seq: 0, jobs: Some(jobs), done, thread }
    }

    /// Moteur arrêté : plus d'image à montrer. (Une copie en cours se termine normalement, puis est ignorée.)
    pub fn clear(&mut self) {
        if self.pending.is_none() {
            self.frame = None;
        }
    }

    /// À appeler à chaque image du jeu, dans son fil de dessin.
    pub fn poll(&mut self, shm: &Shared, device: &ID3D11Device, ctx: &ID3D11DeviceContext) {
        if let Some(p) = self.pending.take() {
            let valid = match self.done.try_recv() {
                Ok(v) => v,
                Err(TryRecvError::Empty) => {
                    self.pending = Some(p); // copie en cours : on regarde à la prochaine image du jeu
                    return;
                }
                Err(TryRecvError::Disconnected) => false,
            };
            let resized = p.fresh.is_some();
            let Some(mut f) = p.fresh.or_else(|| self.frame.take()) else { return };
            unsafe { ctx.Unmap(&f.staging[f.next], 0) };
            if valid {
                unsafe { ctx.CopyResource(&f.tex, &f.staging[f.next]) };
                f.next ^= 1;
                self.last_seq = p.seq;
            }
            if valid || !resized {
                self.frame = Some(f);
            }
        }

        let Some(image) = shm.latest(self.last_seq) else { return };
        let same = self.frame.as_ref().is_some_and(|f| (f.w, f.h) == (image.w, image.h));
        let fresh = if same {
            None
        } else {
            match Frame::new(device, image.w, image.h) {
                Some(f) => Some(f),
                None => return,
            }
        };
        let Some(f) = fresh.as_ref().or(self.frame.as_ref()) else { return };
        let mut map = D3D11_MAPPED_SUBRESOURCE::default();
        // tampon encore lu par la carte graphique : on n'attend pas, on réessaie à la prochaine image du jeu
        if unsafe { ctx.Map(&f.staging[f.next], 0, D3D11_MAP_WRITE, D3D11_MAP_FLAG_DO_NOT_WAIT.0 as u32, Some(&mut map)) }.is_err() {
            return;
        }
        let job = Job { image, dst: map.pData as *mut u8, pitch: map.RowPitch as usize };
        if self.jobs.as_ref().is_some_and(|j| j.send(job).is_ok()) {
            self.pending = Some(Pending { fresh, seq: image.seq });
        } else {
            unsafe { ctx.Unmap(&f.staging[f.next], 0) };
        }
    }
}

impl Drop for Uploader {
    fn drop(&mut self) {
        // le fil finit sa copie avant que les tampons et la mémoire partagée ne disparaissent
        self.jobs = None;
        if let Some(t) = self.thread.take() {
            let _ = t.join();
        }
    }
}
