//! Moteur de l'appli (programme compagnon + Chromium) téléchargé à la demande.
//!
//! La bibliothèque de Nexus n'installe qu'un seul fichier : cette DLL. Le moteur (≈ 300 Mo une fois décompressé)
//! est publié à côté, dans la même release GitHub, sous la forme d'un paquet
//! `TyriaCompanion-moteur-<version>.zip`. Au premier lancement, ou quand la DLL a été mise à jour par Nexus,
//! l'extension le signale et **attend l'accord du joueur** avant de le télécharger.
//!
//! Garde-fous :
//! - une seule adresse : la release de la même version sur `github.com/Arse14/tyria-companion` ;
//! - empreinte SHA-256 vérifiée avant toute décompression. Dans les versions compilées par GitHub Actions,
//!   l'empreinte attendue est inscrite dans la DLL à la compilation (`TC_RUNTIME_SHA256`) ; sinon elle est lue
//!   dans le fichier `.sha256` publié à côté du paquet ;
//! - décompression limitée au dossier de l'extension (les chemins qui en sortiraient sont refusés) ;
//! - `runtime-version.txt` n'est écrit qu'à la fin : un téléchargement interrompu est simplement repris.

use sha2::{Digest, Sha256};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex};

pub const VERSION: &str = env!("CARGO_PKG_VERSION");
const REPO: &str = "https://github.com/Arse14/tyria-companion";
const VERSION_FILE: &str = "runtime-version.txt";
const EXPECTED_SHA256: Option<&str> = option_env!("TC_RUNTIME_SHA256");

pub fn package_name() -> String {
    format!("TyriaCompanion-moteur-{VERSION}.zip")
}

fn package_url() -> String {
    format!("{REPO}/releases/download/v{VERSION}/{}", package_name())
}

/// Version du moteur présent dans le dossier de l'extension (`None` s'il n'y en a pas).
pub fn installed_version(dir: &Path) -> Option<String> {
    let v = std::fs::read_to_string(dir.join(VERSION_FILE)).ok()?;
    let v = v.trim().to_string();
    (!v.is_empty() && dir.join(crate::HOST_EXE).is_file()).then_some(v)
}

pub fn is_ready(dir: &Path) -> bool {
    installed_version(dir).as_deref() == Some(VERSION)
}

#[derive(Clone, PartialEq)]
pub enum Phase {
    /// En attente de l'accord du joueur
    Ask,
    Downloading,
    Checking,
    Extracting,
    Done,
    Failed(String),
}

pub struct Job {
    pub phase: Mutex<Phase>,
    pub done: AtomicU64,
    pub total: AtomicU64,
}

impl Job {
    pub fn new() -> Arc<Self> {
        Arc::new(Self { phase: Mutex::new(Phase::Ask), done: AtomicU64::new(0), total: AtomicU64::new(0) })
    }

    pub fn phase(&self) -> Phase {
        self.phase.lock().unwrap().clone()
    }

    fn set(&self, p: Phase) {
        *self.phase.lock().unwrap() = p;
    }

    /// Lance le téléchargement dans un fil à part (le jeu n'est jamais bloqué).
    pub fn start(self: &Arc<Self>, dir: PathBuf) {
        if matches!(self.phase(), Phase::Downloading | Phase::Checking | Phase::Extracting) {
            return;
        }
        self.done.store(0, Ordering::Relaxed);
        self.total.store(0, Ordering::Relaxed);
        self.set(Phase::Downloading);
        let job = self.clone();
        std::thread::spawn(move || {
            let result = install(&job, &dir);
            job.set(match result {
                Ok(()) => Phase::Done,
                Err(e) => {
                    log::error!("moteur : {e}");
                    Phase::Failed(e)
                }
            });
        });
    }
}

fn agent() -> Result<ureq::Agent, String> {
    let tls = native_tls::TlsConnector::new().map_err(|e| format!("HTTPS indisponible : {e}"))?;
    Ok(ureq::AgentBuilder::new()
        .tls_connector(Arc::new(tls))
        .user_agent(concat!("TyriaCompanion-Nexus/", env!("CARGO_PKG_VERSION")))
        .timeout_connect(std::time::Duration::from_secs(15))
        .timeout_read(std::time::Duration::from_secs(60))
        .build())
}

fn install(job: &Job, dir: &Path) -> Result<(), String> {
    std::fs::create_dir_all(dir).map_err(|e| format!("dossier {} : {e}", dir.display()))?;
    let agent = agent()?;
    let expected = match EXPECTED_SHA256 {
        Some(h) => h.trim().to_ascii_lowercase(),
        None => {
            let txt = agent
                .get(&format!("{}.sha256", package_url()))
                .call()
                .map_err(|e| format!("empreinte introuvable : {e}"))?
                .into_string()
                .map_err(|e| e.to_string())?;
            txt.split_whitespace().next().unwrap_or("").to_ascii_lowercase()
        }
    };
    if expected.len() != 64 || !expected.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err("empreinte du paquet invalide".into());
    }

    // 1. Téléchargement (dans le dossier de l'extension, effacé à la fin)
    let zip_path = dir.join("moteur-telechargement.zip");
    let resp = agent.get(&package_url()).call().map_err(|e| format!("téléchargement impossible : {e}"))?;
    if let Some(len) = resp.header("Content-Length").and_then(|v| v.parse::<u64>().ok()) {
        job.total.store(len, Ordering::Relaxed);
    }
    let mut hasher = Sha256::new();
    {
        let mut out = std::fs::File::create(&zip_path).map_err(|e| format!("{} : {e}", zip_path.display()))?;
        let mut body = resp.into_reader();
        let mut buf = vec![0u8; 256 * 1024];
        loop {
            let n = body.read(&mut buf).map_err(|e| format!("téléchargement interrompu : {e}"))?;
            if n == 0 {
                break;
            }
            hasher.update(&buf[..n]);
            out.write_all(&buf[..n]).map_err(|e| format!("écriture impossible : {e}"))?;
            job.done.fetch_add(n as u64, Ordering::Relaxed);
        }
    }

    // 2. Vérification de l'empreinte
    job.set(Phase::Checking);
    let got: String = hasher.finalize().iter().map(|b| format!("{b:02x}")).collect();
    if got != expected {
        let _ = std::fs::remove_file(&zip_path);
        return Err("le fichier téléchargé ne correspond pas à l'empreinte publiée : rien n'a été installé".into());
    }

    // 3. Décompression (l'ancienne interface est retirée pour ne pas garder de fichiers périmés)
    job.set(Phase::Extracting);
    let _ = std::fs::remove_file(dir.join(VERSION_FILE));
    let _ = std::fs::remove_dir_all(dir.join("web"));
    let file = std::fs::File::open(&zip_path).map_err(|e| e.to_string())?;
    let mut archive = zip::ZipArchive::new(file).map_err(|e| format!("paquet illisible : {e}"))?;
    for i in 0..archive.len() {
        let mut entry = archive.by_index(i).map_err(|e| e.to_string())?;
        let Some(rel) = entry.enclosed_name() else {
            return Err(format!("chemin refusé dans le paquet : {}", entry.name()));
        };
        let target = dir.join(rel);
        if entry.is_dir() {
            std::fs::create_dir_all(&target).map_err(|e| e.to_string())?;
            continue;
        }
        if let Some(parent) = target.parent() {
            std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
        }
        let mut out = std::fs::File::create(&target).map_err(|e| format!("{} : {e}", target.display()))?;
        std::io::copy(&mut entry, &mut out).map_err(|e| format!("{} : {e}", target.display()))?;
    }
    drop(archive);
    let _ = std::fs::remove_file(&zip_path);

    // 4. Fin : le moteur est prêt pour cette version
    std::fs::write(dir.join(VERSION_FILE), VERSION).map_err(|e| e.to_string())?;
    if !dir.join(crate::HOST_EXE).is_file() {
        return Err("le paquet ne contient pas le programme compagnon".into());
    }
    Ok(())
}
