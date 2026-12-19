//! v0.97 — mise à jour automatique de l'appli de bureau, depuis les releases GitHub du dépôt.
//!
//! Le fichier `latest.json` de la dernière release (écrit par .github/workflows/build-windows.yml) décrit
//! la version, ses notes et l'installeur signé (clé de signature des mises à jour, secret GitHub
//! TAURI_SIGNING_PRIVATE_KEY ; clé publique dans tauri.conf.json). Deux cas :
//!   - appli installée : le module officiel de Tauri télécharge l'installeur, vérifie sa signature,
//!     l'installe sans question (mode « passive », barre de progression) puis rouvre l'appli ;
//!   - version portable (exe seul, sans désinstalleur à côté) : le nouvel exe portable est téléchargé,
//!     sa signature vérifiée avec la même clé, puis il prend la place de l'ancien (renommé en .old,
//!     effacé au lancement suivant) et l'appli se relance.
//! L'appli en jeu (extension Nexus, dossier ingame/) n'est jamais touchée ici : Nexus s'en charge.

use serde::Serialize;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_updater::{Update, UpdaterExt};

/// Mise à jour trouvée par `app_update_check`, gardée pour `app_update_install`.
#[derive(Default)]
pub struct Pending(Mutex<Option<Update>>);

#[derive(Serialize)]
pub struct Info {
    version: String,
    notes: Option<String>,
    date: Option<String>,
    portable: bool,
}

#[derive(Serialize, Clone)]
struct Progress {
    done: u64,
    total: Option<u64>,
}

/// Vrai quand l'appli tourne depuis un exe portable (pas de désinstalleur NSIS à côté).
fn is_portable() -> bool {
    let Ok(exe) = std::env::current_exe() else { return false };
    let Some(dir) = exe.parent() else { return false };
    !dir.join("uninstall.exe").exists()
}

fn old_path(exe: &std::path::Path) -> PathBuf {
    exe.with_extension("exe.old")
}

const RELAUNCH_ARG: &str = "--apres-mise-a-jour";

/// Vrai quand l'appli vient d'être relancée par une mise à jour (voir instance.rs).
pub fn relaunched() -> bool {
    std::env::args().any(|a| a == RELAUNCH_ARG)
}

/// Relance l'exe (le nouveau, à la même place) puis quitte.
fn relaunch(app: &AppHandle) -> Result<(), String> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    // current_exe peut renvoyer le chemin renommé (.old) : on vise le nom d'origine
    let exe = if exe.extension().map(|e| e == "old").unwrap_or(false) { exe.with_extension("") } else { exe };
    std::process::Command::new(exe).arg(RELAUNCH_ARG).spawn().map_err(|e| e.to_string())?;
    app.exit(0);
    Ok(())
}

/// Au lancement : efface l'ancien exe portable laissé par une mise à jour.
pub fn cleanup() {
    if let Ok(exe) = std::env::current_exe() {
        let _ = std::fs::remove_file(old_path(&exe));
    }
}

#[tauri::command]
pub async fn app_update_check(app: AppHandle) -> Result<Option<Info>, String> {
    let update = app.updater().map_err(|e| e.to_string())?.check().await.map_err(|e| e.to_string())?;
    let info = update.as_ref().map(|u| Info {
        version: u.version.clone(),
        notes: u.body.clone(),
        date: u.date.map(|d| d.to_string()),
        portable: is_portable(),
    });
    *app.state::<Pending>().0.lock().unwrap() = update;
    Ok(info)
}

#[tauri::command]
pub async fn app_update_install(app: AppHandle) -> Result<(), String> {
    let update = app.state::<Pending>().0.lock().unwrap().take().ok_or("aucune mise à jour en attente")?;
    let emit = {
        let app = app.clone();
        let mut done = 0u64;
        move |chunk: usize, total: Option<u64>| {
            done += chunk as u64;
            let _ = app.emit("app-update-progress", Progress { done, total });
        }
    };
    if is_portable() {
        let bytes = update_portable_download(&app, &update, emit).await?;
        replace_portable(&bytes)?;
        return relaunch(&app);
    }
    update.download_and_install(emit, || {}).await.map_err(|e| e.to_string())?;
    // Windows : l'installeur (mode passive) ferme l'appli puis la rouvre lui-même ; ailleurs, on relance nous-mêmes
    relaunch(&app)
}

/// Télécharge l'exe portable décrit dans `latest.json` (champ « portable ») et vérifie sa signature.
async fn update_portable_download(
    app: &AppHandle,
    update: &Update,
    mut progress: impl FnMut(usize, Option<u64>),
) -> Result<Vec<u8>, String> {
    use tauri_plugin_http::reqwest;
    let p = &update.raw_json["portable"];
    let url = p["url"].as_str().ok_or("pas de version portable dans cette release")?;
    let sig = p["signature"].as_str().ok_or("version portable non signée")?;
    let u = reqwest::Url::parse(url).map_err(|e| e.to_string())?;
    if u.scheme() != "https" || u.host_str() != Some("github.com") {
        return Err("adresse de téléchargement non autorisée".into());
    }
    let client = reqwest::Client::builder().user_agent("TyriaCompanion").build().map_err(|e| e.to_string())?;
    let mut res = client.get(u).send().await.map_err(|e| e.to_string())?;
    if !res.status().is_success() {
        return Err(format!("HTTP {}", res.status().as_u16()));
    }
    let total = res.content_length();
    let mut bytes = Vec::with_capacity(total.unwrap_or(0) as usize);
    while let Some(chunk) = res.chunk().await.map_err(|e| e.to_string())? {
        progress(chunk.len(), total);
        bytes.extend_from_slice(&chunk);
    }
    let pubkey = app.config().plugins.0.get("updater").and_then(|u| u["pubkey"].as_str()).ok_or("clé publique absente")?;
    verify(&bytes, sig, pubkey)?;
    Ok(bytes)
}

/// Signature minisign (même format que les mises à jour Tauri : texte encodé en base64).
fn verify(data: &[u8], sig_b64: &str, pubkey_b64: &str) -> Result<(), String> {
    use base64::Engine;
    let b64 = base64::engine::general_purpose::STANDARD;
    let text = |s: &str| -> Result<String, String> {
        String::from_utf8(b64.decode(s.trim()).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
    };
    let pk = minisign_verify::PublicKey::decode(&text(pubkey_b64)?).map_err(|e| e.to_string())?;
    let sig = minisign_verify::Signature::decode(&text(sig_b64)?).map_err(|e| e.to_string())?;
    pk.verify(data, &sig, true).map_err(|_| "signature invalide : fichier refusé".to_string())
}

/// Windows laisse renommer un exe en cours d'exécution : l'ancien devient .old, le nouveau prend sa place.
fn replace_portable(bytes: &[u8]) -> Result<(), String> {
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let new = exe.with_extension("exe.new");
    std::fs::write(&new, bytes).map_err(|e| format!("écriture impossible à côté de l'appli : {e}"))?;
    let old = old_path(&exe);
    let _ = std::fs::remove_file(&old);
    std::fs::rename(&exe, &old).map_err(|e| e.to_string())?;
    if let Err(e) = std::fs::rename(&new, &exe) {
        let _ = std::fs::rename(&old, &exe);
        return Err(e.to_string());
    }
    Ok(())
}
