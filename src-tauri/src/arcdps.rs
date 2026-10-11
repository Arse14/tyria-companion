//! v0.88 — compteur DPS : l'appli installe, met à jour et lance arcdps avec Guild Wars 2 (bureau).
//!
//! arcdps (deltaconnected.com) est le compteur de dégâts toléré par ArenaNet depuis des années : c'est une
//! bibliothèque que le jeu charge au démarrage (d3d11.dll posée à côté de Gw2-64.exe) et qui dessine
//! elle-même ses fenêtres dans le jeu. L'appli ne lit pas la mémoire du jeu et n'embarque pas arcdps :
//! elle télécharge la version officielle, vérifie son empreinte MD5 publiée sur le même site, la pose dans
//! le dossier du jeu (le jeu doit être fermé) puis lance GW2.
//!
//! Emplacement : d3d11.dll s'il est libre ou déjà arcdps, sinon dxgi.dll (nom alternatif prévu par arcdps).
//! Si Nexus (chargeur d'extensions Raidcore) occupe d3d11.dll, arcdps s'installe depuis la bibliothèque de
//! Nexus : l'appli ne touche à rien et se contente de lancer le jeu.
//! Dossier protégé (Program Files) : la copie est refaite avec l'accord de Windows (fenêtre UAC).

use serde::Serialize;
use std::path::{Path, PathBuf};
#[cfg(desktop)]
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_opener::OpenerExt;

const DLL_URL: &str = "https://www.deltaconnected.com/arcdps/x64/d3d11.dll";
const MD5_URL: &str = "https://www.deltaconnected.com/arcdps/x64/d3d11.dll.md5sum";
const EXE: &str = "Gw2-64.exe";
const SLOTS: [&str; 2] = ["d3d11.dll", "dxgi.dll"];
/// Version Steam : le jeu se lance par Steam (identifiant de l'application GW2).
const STEAM_RUN: &str = "steam://rungameid/1284210";
const IN_USE: &str = "le jeu utilise arcdps en ce moment : redémarre le jeu depuis l'appli pour le mettre à jour";

#[derive(Serialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct ArcStatus {
    /// Dossier du jeu examiné
    dir: String,
    /// Gw2-64.exe trouvé dans ce dossier
    game: bool,
    /// Fichier arcdps en place (« d3d11.dll », « dxgi.dll », ou « Nexus » si chargé par Nexus)
    installed: Option<String>,
    /// Empreinte MD5 du fichier arcdps en place
    md5: Option<String>,
    /// Nexus occupe d3d11.dll
    nexus: bool,
    /// Les deux emplacements sont pris par d'autres modules (ReShade…)
    blocked: bool,
    /// Le jeu est lancé (fichiers verrouillés)
    running: bool,
    /// Version Steam
    steam: bool,
    /// v0.90 : extension « Tyria Companion dans le jeu » installée (addons/TyriaCompanion.dll)
    ingame: bool,
}

enum Kind {
    Arc,
    Nexus,
    Other,
}

fn find(hay: &[u8], needle: &[u8]) -> bool {
    hay.windows(needle.len()).any(|w| w == needle)
}

fn kind_of(path: &Path) -> Option<Kind> {
    let bytes = std::fs::read(path).ok()?;
    Some(if find(&bytes, b"Raidcore") {
        Kind::Nexus
    } else if find(&bytes, b"arcdps") {
        Kind::Arc
    } else {
        Kind::Other
    })
}

fn md5_hex(bytes: &[u8]) -> String {
    format!("{:x}", md5::compute(bytes))
}

pub fn game_running() -> bool {
    #[cfg(windows)]
    {
        !crate::gw2pin::gw2_hwnd().is_null()
    }
    #[cfg(not(windows))]
    {
        false
    }
}

/// arcdps installé par Nexus (bibliothèque d'extensions) : un .dll « arcdps » dans addons/.
fn arc_in_nexus(dir: &Path) -> bool {
    let Ok(rd) = std::fs::read_dir(dir.join("addons")) else { return false };
    rd.flatten().any(|e| {
        let n = e.file_name().to_string_lossy().to_lowercase();
        n.contains("arcdps") && (n.ends_with(".dll") || e.path().is_dir())
    })
}

fn status_of(dir: &Path) -> ArcStatus {
    let mut s = ArcStatus {
        dir: dir.to_string_lossy().into_owned(),
        game: dir.join(EXE).is_file(),
        running: game_running(),
        steam: dir.to_string_lossy().to_lowercase().contains("steamapps"),
        ingame: dir.join("addons").join("TyriaCompanion.dll").is_file(),
        ..Default::default()
    };
    let mut free = false;
    for slot in SLOTS {
        let p = dir.join(slot);
        match kind_of(&p) {
            None => free = true,
            Some(Kind::Arc) => {
                if s.installed.is_none() {
                    s.md5 = std::fs::read(&p).ok().map(|b| md5_hex(&b));
                    s.installed = Some(slot.into());
                }
            }
            Some(Kind::Nexus) => s.nexus = true,
            Some(Kind::Other) => {}
        }
    }
    if s.installed.is_none() && s.nexus && arc_in_nexus(dir) {
        s.installed = Some("Nexus".into());
    }
    s.blocked = s.installed.is_none() && !s.nexus && !free;
    s
}

/// Dossiers d'installation habituels, puis le dossier du jeu en cours d'exécution.
fn detect() -> Option<PathBuf> {
    #[cfg(windows)]
    if let Some(p) = running_dir() {
        return Some(p);
    }
    let mut cands: Vec<PathBuf> = Vec::new();
    for drive in ["C", "D", "E", "F", "G"] {
        for sub in [
            r"Program Files\Guild Wars 2",
            r"Program Files (x86)\Guild Wars 2",
            r"Guild Wars 2",
            r"Games\Guild Wars 2",
            r"Jeux\Guild Wars 2",
            r"Program Files (x86)\Steam\steamapps\common\Guild Wars 2",
            r"SteamLibrary\steamapps\common\Guild Wars 2",
        ] {
            cands.push(PathBuf::from(format!(r"{drive}:\{sub}")));
        }
    }
    cands.into_iter().find(|d| d.join(EXE).is_file())
}

/// Dossier de Gw2-64.exe d'après la fenêtre du jeu ouverte.
#[cfg(windows)]
fn running_dir() -> Option<PathBuf> {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{OpenProcess, QueryFullProcessImageNameW, PROCESS_QUERY_LIMITED_INFORMATION};
    use windows_sys::Win32::UI::WindowsAndMessaging::GetWindowThreadProcessId;
    let h = crate::gw2pin::gw2_hwnd();
    if h.is_null() {
        return None;
    }
    let mut pid = 0u32;
    unsafe { GetWindowThreadProcessId(h, &mut pid) };
    let proc = unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid) };
    if proc.is_null() {
        return None;
    }
    let mut buf = [0u16; 1024];
    let mut len = buf.len() as u32;
    let ok = unsafe { QueryFullProcessImageNameW(proc, 0, buf.as_mut_ptr(), &mut len) };
    unsafe { CloseHandle(proc) };
    if ok == 0 {
        return None;
    }
    PathBuf::from(String::from_utf16_lossy(&buf[..len as usize])).parent().map(|p| p.to_path_buf())
}

fn dir_or_detect(dir: Option<String>) -> Option<PathBuf> {
    match dir.filter(|d| !d.trim().is_empty()) {
        Some(d) => Some(PathBuf::from(d.trim())),
        None => detect(),
    }
}

/// État d'arcdps dans le dossier donné (ou trouvé automatiquement).
#[tauri::command]
pub fn arc_status(dir: Option<String>) -> Option<ArcStatus> {
    dir_or_detect(dir).map(|d| status_of(&d))
}

/// Choisir le dossier du jeu à la main.
#[cfg(desktop)]
#[tauri::command]
pub async fn arc_pick_dir(app: tauri::AppHandle) -> Option<ArcStatus> {
    let picked = app.dialog().file().set_title("Dossier de Guild Wars 2 (celui qui contient Gw2-64.exe)").blocking_pick_folder()?;
    let p = picked.into_path().ok()?;
    Some(status_of(&p))
}

#[cfg(mobile)]
#[tauri::command]
pub async fn arc_pick_dir() -> Option<ArcStatus> {
    None
}

async fn get(url: &str) -> Result<Vec<u8>, String> {
    use tauri_plugin_http::reqwest;
    let client = reqwest::Client::builder()
        .user_agent("TyriaCompanion")
        .timeout(std::time::Duration::from_secs(60))
        .build()
        .map_err(|e| e.to_string())?;
    let res = client.get(url).send().await.map_err(|e| e.to_string())?;
    if !res.status().is_success() {
        return Err(format!("deltaconnected.com : HTTP {}", res.status().as_u16()));
    }
    Ok(res.bytes().await.map_err(|e| e.to_string())?.to_vec())
}

/// Empreinte de la dernière version publiée.
async fn remote_md5() -> Result<String, String> {
    let txt = String::from_utf8_lossy(&get(MD5_URL).await?).to_string();
    let h = txt.split_whitespace().next().unwrap_or("").to_lowercase();
    if h.len() != 32 || !h.chars().all(|c| c.is_ascii_hexdigit()) {
        return Err("empreinte arcdps illisible".into());
    }
    Ok(h)
}

#[tauri::command]
pub async fn arc_remote_md5() -> Result<String, String> {
    remote_md5().await
}

/// Installe ou met à jour arcdps. Renvoie le nouvel état.
#[tauri::command]
pub async fn arc_install(dir: String) -> Result<ArcStatus, String> {
    let dir = PathBuf::from(dir.trim());
    let st = status_of(&dir);
    if !st.game {
        return Err(format!("{EXE} introuvable dans ce dossier"));
    }
    // Jeu ouvert : une première installation est possible (le fichier n'existe pas encore, le jeu ne le
    // tient pas) et prend effet au prochain démarrage du jeu ; une mise à jour attend que le jeu soit fermé,
    // car le jeu garde ouvert l'arcdps qu'il a chargé.
    if st.running && st.installed.is_some() {
        return Err(IN_USE.into());
    }
    if st.installed.as_deref() == Some("Nexus") || (st.nexus && st.installed.is_none()) {
        return Err("Nexus est installé : ajoute arcdps depuis la bibliothèque d'extensions de Nexus, en jeu".into());
    }
    if st.blocked {
        return Err("d3d11.dll et dxgi.dll sont déjà pris par d'autres modules (ReShade…)".into());
    }
    let want = remote_md5().await?;
    if st.md5.as_deref() == Some(want.as_str()) {
        return Ok(st);
    }
    let bytes = get(DLL_URL).await?;
    if md5_hex(&bytes) != want {
        return Err("le fichier téléchargé ne correspond pas à l'empreinte publiée : installation annulée".into());
    }
    let slot = match &st.installed {
        Some(s) => s.clone(),
        None => SLOTS
            .into_iter()
            .find(|s| !dir.join(s).exists())
            .ok_or("aucun emplacement libre")?
            .to_string(),
    };
    write_file(&dir.join(&slot), &bytes)?;
    Ok(status_of(&dir))
}

fn write_file(dest: &Path, bytes: &[u8]) -> Result<(), String> {
    let tmp = dest.with_extension("dll.tc-new");
    let direct = std::fs::write(&tmp, bytes).and_then(|_| std::fs::rename(&tmp, dest));
    match direct {
        Ok(()) => Ok(()),
        Err(e) if e.kind() == std::io::ErrorKind::PermissionDenied => {
            let _ = std::fs::remove_file(&tmp);
            elevated_copy(bytes, dest)
        }
        Err(e) => {
            let _ = std::fs::remove_file(&tmp);
            Err(e.to_string())
        }
    }
}

/// Dossier protégé : copie via cmd.exe lancé en administrateur (Windows demande l'accord).
#[cfg(windows)]
fn elevated_copy(bytes: &[u8], dest: &Path) -> Result<(), String> {
    run_elevated(bytes, &format!("/c copy /y \"{{src}}\" \"{}\"", dest.display()), dest, true)
}
#[cfg(windows)]
fn elevated_delete(dest: &Path) -> Result<(), String> {
    run_elevated(&[], &format!("/c del /f \"{}\"", dest.display()), dest, false)
}

#[cfg(windows)]
fn run_elevated(bytes: &[u8], args: &str, dest: &Path, want_exists: bool) -> Result<(), String> {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::WaitForSingleObject;
    use windows_sys::Win32::UI::Shell::{ShellExecuteExW, SEE_MASK_NOCLOSEPROCESS, SHELLEXECUTEINFOW};
    let src = std::env::temp_dir().join("tyria-companion-arcdps.dll");
    if want_exists {
        std::fs::write(&src, bytes).map_err(|e| e.to_string())?;
    }
    let args = args.replace("{src}", &src.display().to_string());
    let w = |s: &str| s.encode_utf16().chain(std::iter::once(0)).collect::<Vec<u16>>();
    let (verb, file, params) = (w("runas"), w("cmd.exe"), w(&args));
    let mut info: SHELLEXECUTEINFOW = unsafe { std::mem::zeroed() };
    info.cbSize = std::mem::size_of::<SHELLEXECUTEINFOW>() as u32;
    info.fMask = SEE_MASK_NOCLOSEPROCESS;
    info.lpVerb = verb.as_ptr();
    info.lpFile = file.as_ptr();
    info.lpParameters = params.as_ptr();
    info.nShow = 0; // SW_HIDE
    let ok = unsafe { ShellExecuteExW(&mut info) };
    if ok == 0 || info.hProcess.is_null() {
        let _ = std::fs::remove_file(&src);
        return Err("autorisation Windows refusée : le dossier du jeu est protégé".into());
    }
    unsafe {
        WaitForSingleObject(info.hProcess, 60_000);
        CloseHandle(info.hProcess);
    }
    let _ = std::fs::remove_file(&src);
    if dest.exists() == want_exists {
        Ok(())
    } else {
        Err("la copie dans le dossier du jeu a échoué".into())
    }
}

#[cfg(not(windows))]
fn elevated_copy(_bytes: &[u8], _dest: &Path) -> Result<(), String> {
    Err("dossier protégé en écriture".into())
}
#[cfg(not(windows))]
fn elevated_delete(_dest: &Path) -> Result<(), String> {
    Err("dossier protégé en écriture".into())
}

/// Désinstalle arcdps (seulement le fichier reconnu comme arcdps).
#[tauri::command]
pub fn arc_remove(dir: String) -> Result<ArcStatus, String> {
    let dir = PathBuf::from(dir.trim());
    let st = status_of(&dir);
    if st.running {
        return Err("le jeu utilise arcdps en ce moment : ferme Guild Wars 2 avant de le retirer".into());
    }
    if let Some(slot) = st.installed.as_deref().filter(|s| SLOTS.contains(s)) {
        let p = dir.join(slot);
        match std::fs::remove_file(&p) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::PermissionDenied => elevated_delete(&p)?,
            Err(e) => return Err(e.to_string()),
        }
    }
    Ok(status_of(&dir))
}

/// Lance Guild Wars 2 (Steam : par Steam), avec les arguments de lancement choisis.
#[tauri::command]
pub fn arc_launch(app: tauri::AppHandle, dir: String, args: Option<String>) -> Result<(), String> {
    let dir = PathBuf::from(dir.trim());
    let st = status_of(&dir);
    if st.running {
        return Ok(());
    }
    if st.steam {
        return app.opener().open_url(STEAM_RUN, None::<&str>).map_err(|e| e.to_string());
    }
    if !st.game {
        return Err(format!("{EXE} introuvable dans ce dossier"));
    }
    let args: Vec<String> = args.unwrap_or_default().split_whitespace().map(String::from).collect();
    std::process::Command::new(dir.join(EXE))
        .args(args)
        .current_dir(&dir)
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

/// Redémarre le jeu (pour charger arcdps tout juste installé ou le mettre à jour) : demande au jeu de se
/// fermer comme avec la croix de sa fenêtre, attend sa fermeture, met arcdps à jour si demandé, puis relance.
#[tauri::command]
pub async fn arc_restart(app: tauri::AppHandle, dir: String, args: Option<String>, update: bool) -> Result<ArcStatus, String> {
    if game_running() {
        close_game()?;
        let gone = tauri::async_runtime::spawn_blocking(|| {
            for _ in 0..120 {
                if !game_running() {
                    // la fenêtre disparaît un peu avant que le jeu relâche ses fichiers
                    std::thread::sleep(std::time::Duration::from_secs(3));
                    return true;
                }
                std::thread::sleep(std::time::Duration::from_millis(500));
            }
            false
        })
        .await
        .map_err(|e| e.to_string())?;
        if !gone {
            return Err("Guild Wars 2 ne s'est pas fermé (une fenêtre de confirmation est peut-être ouverte)".into());
        }
    }
    let mut err = None;
    if update {
        if let Err(e) = arc_install(dir.clone()).await {
            err = Some(e);
        }
    }
    arc_launch(app, dir.clone(), args)?;
    match err {
        Some(e) => Err(format!("jeu relancé, mais arcdps n'a pas pu être mis à jour : {e}")),
        None => Ok(status_of(&PathBuf::from(dir.trim()))),
    }
}

#[cfg(windows)]
fn close_game() -> Result<(), String> {
    use windows_sys::Win32::UI::WindowsAndMessaging::{PostMessageW, WM_CLOSE};
    let h = crate::gw2pin::gw2_hwnd();
    if h.is_null() || unsafe { PostMessageW(h, WM_CLOSE, 0, 0) } == 0 {
        return Err("impossible de fermer Guild Wars 2".into());
    }
    Ok(())
}
#[cfg(not(windows))]
fn close_game() -> Result<(), String> {
    Err("bureau Windows uniquement".into())
}
