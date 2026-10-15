//! Partie native de GW2 Tyria Companion.
//!
//! Tout le fonctionnel (timers, carte, armurerie...) est dans l'interface web (dossier `src/`).
//! Ce fichier ne fournit que ce qu'un navigateur ne sait pas faire :
//!   - stocker la clé API chiffrée dans le coffre du système (Windows : Gestionnaire
//!     d'identifiants, chiffré par DPAPI) — CDCF § 5.5 ;
//!   - notifications système — TIM-08 ;
//!   - fenêtre toujours au premier plan, mode compact — AFF-01 / AFF-02 ;
//!   - raccourci clavier global (Alt+G par défaut) — AFF-03 ;
//!   - ouverture des guides (wiki, Bus Magique) dans le navigateur par défaut.
//!
//! v0.39 — version Android (Tauri mobile) : même interface ; la clé API est rangée dans le stockage
//! privé de l'application (inaccessible aux autres applications), les fonctions propres aux fenêtres
//! de bureau (premier plan, mode compact, raccourci global) ne font rien sur téléphone.

use tauri::Manager;
#[cfg(desktop)]
use tauri::{LogicalSize, Size};
#[cfg(desktop)]
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_opener::OpenerExt;

// ---------------------------------------------------------------- clé API
#[cfg(desktop)]
const KEYRING_SERVICE: &str = "tyria-companion";
#[cfg(desktop)]
const KEYRING_USER: &str = "gw2-api-key";
#[cfg(desktop)]
const DEFAULT_SHORTCUT: &str = "Alt+G";

#[cfg(desktop)]
fn entry() -> Result<keyring::Entry, String> {
    keyring::Entry::new(KEYRING_SERVICE, KEYRING_USER).map_err(|e| e.to_string())
}

#[cfg(desktop)]
#[tauri::command]
fn save_api_key(key: String) -> Result<(), String> {
    entry()?.set_password(&key).map_err(|e| e.to_string())
}

#[cfg(desktop)]
#[tauri::command]
fn load_api_key() -> Result<Option<String>, String> {
    match entry()?.get_password() {
        Ok(k) => Ok(Some(k)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

#[cfg(desktop)]
#[tauri::command]
fn delete_api_key() -> Result<(), String> {
    match entry()?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(e) => Err(e.to_string()),
    }
}

// Téléphone : fichier dans le dossier de données privé de l'application.
#[cfg(mobile)]
fn key_path(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("gw2-api-key"))
}

#[cfg(mobile)]
#[tauri::command]
fn save_api_key(app: tauri::AppHandle, key: String) -> Result<(), String> {
    std::fs::write(key_path(&app)?, key).map_err(|e| e.to_string())
}

#[cfg(mobile)]
#[tauri::command]
fn load_api_key(app: tauri::AppHandle) -> Result<Option<String>, String> {
    match std::fs::read_to_string(key_path(&app)?) {
        Ok(k) if !k.trim().is_empty() => Ok(Some(k.trim().to_string())),
        Ok(_) => Ok(None),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

#[cfg(mobile)]
#[tauri::command]
fn delete_api_key(app: tauri::AppHandle) -> Result<(), String> {
    match std::fs::remove_file(key_path(&app)?) {
        Ok(()) => Ok(()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(e) => Err(e.to_string()),
    }
}

#[tauri::command]
fn notify(app: tauri::AppHandle, title: String, body: String) -> Result<(), String> {
    app.notification()
        .builder()
        .title(title)
        .body(body)
        .show()
        .map_err(|e| e.to_string())
}

#[cfg(desktop)]
#[tauri::command]
fn set_always_on_top(window: tauri::WebviewWindow, on: bool) -> Result<(), String> {
    window.set_always_on_top(on).map_err(|e| e.to_string())
}

#[cfg(desktop)]
#[tauri::command]
fn set_compact(window: tauri::WebviewWindow, on: bool) -> Result<(), String> {
    let size = if on {
        LogicalSize::new(480.0, 620.0)
    } else {
        LogicalSize::new(1280.0, 800.0)
    };
    window.set_size(Size::Logical(size)).map_err(|e| e.to_string())
}

#[cfg(desktop)]
#[tauri::command]
fn set_shortcut(app: tauri::AppHandle, accelerator: String) -> Result<(), String> {
    let gs = app.global_shortcut();
    gs.unregister_all().map_err(|e| e.to_string())?;
    let acc = if accelerator.trim().is_empty() {
        DEFAULT_SHORTCUT.to_string()
    } else {
        accelerator
    };
    gs.register(acc.as_str()).map_err(|e| e.to_string())
}

// Téléphone : pas de fenêtres à gérer, pas de raccourci global.
#[cfg(mobile)]
#[tauri::command]
fn set_always_on_top(on: bool) -> Result<(), String> {
    let _ = on;
    Ok(())
}
#[cfg(mobile)]
#[tauri::command]
fn set_compact(on: bool) -> Result<(), String> {
    let _ = on;
    Ok(())
}
#[cfg(mobile)]
#[tauri::command]
fn set_shortcut(accelerator: String) -> Result<(), String> {
    let _ = accelerator;
    Ok(())
}

/// Ouvre un lien web (http/https uniquement) dans le navigateur par défaut.
#[tauri::command]
fn open_url(app: tauri::AppHandle, url: String) -> Result<(), String> {
    // v0.74 : mailto: autorisé pour le formulaire « Signaler une erreur » (contactbsgaming@gmail.com)
    if !(url.starts_with("https://") || url.starts_with("http://") || url.starts_with("mailto:")) {
        return Err("lien refusé".into());
    }
    app.opener()
        .open_url(url, None::<&str>)
        .map_err(|e| e.to_string())
}

/// Panthéon des Hauts Faits : interroge le calculateur officiel d'ArenaNet pour un personnage
/// Guild Wars 1 (le site n'autorise pas l'appel direct depuis l'interface : pas de CORS).
#[tauri::command]
async fn hom_lookup(name: String) -> Result<String, String> {
    use tauri_plugin_http::reqwest;
    let name = name.trim().to_string();
    if name.is_empty() || name.len() > 40 {
        return Err("nom invalide".into());
    }
    let mut url = reqwest::Url::parse("https://hom.guildwars2.com/character/").map_err(|e| e.to_string())?;
    url.path_segments_mut()
        .map_err(|_| "url".to_string())?
        .pop_if_empty()
        .push(&name);
    let res = reqwest::get(url).await.map_err(|e| e.to_string())?;
    res.text().await.map_err(|e| e.to_string())
}

/// Lecture de pages publiques sans CORS : veille Guild Wars 3 (site officiel, actualités, YouTube),
/// guides de métiers gw2crafts.net, builds méta SnowCrows, guides de succès (Bus Magique, wikis officiels).
/// Seuls ces hôtes sont autorisés ; les sites refusent les appels directs depuis l'interface (CORS).
#[tauri::command]
async fn fetch_text(url: String) -> Result<String, String> {
    use tauri_plugin_http::reqwest;
    const ALLOWED: [&str; 12] = ["wiki.guildwars.com", "www.guildwars3.com", "www.guildwars2.com", "www.youtube.com", "gw2crafts.net", "snowcrows.com", "api.steampowered.com", "en-forum.guildwars2.com", "www.lebusmagique.fr", "lebusmagique.fr", "wiki-fr.guildwars2.com", "wiki.guildwars2.com"];
    let u = reqwest::Url::parse(&url).map_err(|e| e.to_string())?;
    if u.scheme() != "https" || !ALLOWED.contains(&u.host_str().unwrap_or("")) {
        return Err("adresse non autorisée".into());
    }
    let client = reqwest::Client::builder()
        .user_agent("TyriaCompanion")
        .timeout(std::time::Duration::from_secs(20))
        .build()
        .map_err(|e| e.to_string())?;
    let res = client.get(u).send().await.map_err(|e| e.to_string())?;
    if !res.status().is_success() {
        return Err(format!("HTTP {}", res.status().as_u16()));
    }
    res.text().await.map_err(|e| e.to_string())
}

#[cfg(desktop)]
fn toggle_main_window(app: &tauri::AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let visible = w.is_visible().unwrap_or(false);
        let minimized = w.is_minimized().unwrap_or(false);
        if visible && !minimized {
            let _ = w.hide();
        } else {
            let _ = w.show();
            let _ = w.unminimize();
            let _ = w.set_focus();
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_http::init());
    #[cfg(desktop)]
    let builder = builder
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        toggle_main_window(app);
                    }
                })
                .build(),
        )
        .setup(|app| {
            // Le raccourci choisi par l'utilisateur est ré-appliqué par l'interface au démarrage.
            let _ = app.global_shortcut().register(DEFAULT_SHORTCUT);
            Ok(())
        });
    builder
        .invoke_handler(tauri::generate_handler![
            save_api_key,
            load_api_key,
            delete_api_key,
            notify,
            set_always_on_top,
            set_compact,
            set_shortcut,
            open_url,
            hom_lookup,
            fetch_text
        ])
        .run(tauri::generate_context!())
        .expect("erreur au lancement de GW2 Tyria Companion");
}
