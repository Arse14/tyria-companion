//! Partie native de Tyria Companion.
//!
//! Tout le fonctionnel (timers, carte, armurerie...) est dans l'interface web (dossier `src/`).
//! Ce fichier ne fournit que ce qu'un navigateur ne sait pas faire :
//!   - stocker la clé API chiffrée dans le coffre du système (Windows : Gestionnaire
//!     d'identifiants, chiffré par DPAPI) — CDCF § 5.5 ;
//!   - notifications système — TIM-08 ;
//!   - fenêtre toujours au premier plan, mode compact — AFF-01 / AFF-02 ;
//!   - raccourci clavier global (Alt+G par défaut) — AFF-03 ;
//!   - v0.86 « mode en jeu » : fenêtre sans bordure par-dessus Guild Wars 2, hors barre des tâches,
//!     souris traversante (les clics vont au jeu) basculée par un second raccourci (Alt+Shift+G) ;
//!   - v0.87 icône posée dans la fenêtre de GW2, retirée en v0.95.2 avec le mode en jeu du bureau et le
//!     raccourci global : seule l'extension Nexus s'affiche dans le jeu (gw2pin.rs ne repère plus que le jeu) ;
//!   - v0.88 compteur DPS : installe, met à jour et lance arcdps avec Guild Wars 2 (arcdps.rs) ;
//!   - ouverture des guides (wiki, Bus Magique) dans le navigateur par défaut.
//!
//! v0.39 — version Android (Tauri mobile) : même interface ; la clé API est rangée dans le stockage
//! privé de l'application (inaccessible aux autres applications), les fonctions propres aux fenêtres
//! de bureau (premier plan, mode compact, raccourci global) ne font rien sur téléphone.

use tauri::Manager;

mod arcdps;
#[cfg(desktop)]
mod memory;
// v0.97 — mise à jour automatique (releases GitHub)
#[cfg(desktop)]
mod updater;
#[cfg(desktop)]
use updater::{app_update_check, app_update_install};
#[cfg(windows)]
mod gw2pin;
#[cfg(windows)]
mod instance;
#[cfg(desktop)]
use tauri::{LogicalSize, Size};
#[cfg(desktop)]
use std::sync::Mutex;
#[cfg(desktop)]
use tauri::{Emitter, PhysicalPosition, PhysicalSize, Position};
#[cfg(desktop)]
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};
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
const DEFAULT_PASS_SHORTCUT: &str = "Alt+Shift+G";

/// Raccourcis globaux en cours : afficher / cacher la fenêtre, souris traversante (mode en jeu).
#[cfg(desktop)]
struct Shortcuts {
    main: Mutex<String>,
    pass: Mutex<String>,
}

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

// v0.92.1 — réglages partagés entre l'appli de bureau et la version en jeu (extension Nexus) : un fichier dans
// %LOCALAPPDATA%\TyriaCompanion\shared, lu au lancement et à chaque retour au premier plan, écrit à chaque réglage
// (le programme compagnon fait de même : ingame/host/src/server.rs). La clé API, elle, est déjà commune (coffre Windows).
#[cfg(desktop)]
fn shared_settings_path() -> Result<std::path::PathBuf, String> {
    let base = std::env::var("LOCALAPPDATA").map(std::path::PathBuf::from).map_err(|_| "LOCALAPPDATA introuvable".to_string())?;
    let dir = base.join("TyriaCompanion").join("shared");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("settings.json"))
}

#[cfg(desktop)]
#[tauri::command]
fn shared_settings_read() -> Result<Option<String>, String> {
    match std::fs::read_to_string(shared_settings_path()?) {
        Ok(s) => Ok(Some(s)),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

#[cfg(desktop)]
#[tauri::command]
fn shared_settings_write(json: String) -> Result<(), String> {
    let path = shared_settings_path()?;
    let tmp = path.with_extension("json.tmp");
    std::fs::write(&tmp, json).map_err(|e| e.to_string())?;
    std::fs::rename(&tmp, &path).map_err(|e| e.to_string())
}

#[cfg(mobile)]
#[tauri::command]
fn shared_settings_read() -> Result<Option<String>, String> {
    Ok(None)
}

#[cfg(mobile)]
#[tauri::command]
fn shared_settings_write(_json: String) -> Result<(), String> {
    Ok(())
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

/// Ré-enregistre les deux raccourcis globaux (afficher / cacher, souris traversante).
#[cfg(desktop)]
fn register_shortcuts(app: &tauri::AppHandle, main: &str, pass: &str) -> Result<(), String> {
    let gs = app.global_shortcut();
    gs.unregister_all().map_err(|e| e.to_string())?;
    gs.register(main).map_err(|e| e.to_string())?;
    if !pass.is_empty() && pass != main {
        gs.register(pass).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg(desktop)]
#[tauri::command]
fn set_shortcut(app: tauri::AppHandle, state: tauri::State<Shortcuts>, accelerator: String) -> Result<(), String> {
    let acc = if accelerator.trim().is_empty() {
        DEFAULT_SHORTCUT.to_string()
    } else {
        accelerator.trim().to_string()
    };
    acc.parse::<Shortcut>().map_err(|e| e.to_string())?;
    let pass = state.pass.lock().unwrap().clone();
    register_shortcuts(&app, &acc, &pass)?;
    *state.main.lock().unwrap() = acc;
    Ok(())
}

#[cfg(desktop)]
#[tauri::command]
fn set_pass_shortcut(app: tauri::AppHandle, state: tauri::State<Shortcuts>, accelerator: String) -> Result<(), String> {
    let acc = if accelerator.trim().is_empty() {
        DEFAULT_PASS_SHORTCUT.to_string()
    } else {
        accelerator.trim().to_string()
    };
    acc.parse::<Shortcut>().map_err(|e| e.to_string())?;
    let main = state.main.lock().unwrap().clone();
    register_shortcuts(&app, &main, &acc)?;
    *state.pass.lock().unwrap() = acc;
    Ok(())
}

// ---------------------------------------------------------------- mode en jeu (v0.86)
/// Position et taille actuelles de la fenêtre (pixels physiques) : [x, y, largeur, hauteur].
#[cfg(desktop)]
#[tauri::command]
fn get_geometry(window: tauri::WebviewWindow) -> Result<(i32, i32, u32, u32), String> {
    let p = window.outer_position().map_err(|e| e.to_string())?;
    let s = window.inner_size().map_err(|e| e.to_string())?;
    Ok((p.x, p.y, s.width, s.height))
}

/// v0.95.1 — la fenêtre doit toujours s'ouvrir dans un écran, quel que soit le PC : une position retenue sur
/// un autre écran, une autre résolution ou une autre mise à l'échelle la ramène dans l'écran le plus proche
/// (écran principal si elle n'est plus sur aucun), et une taille plus grande que l'écran est réduite.
#[cfg(desktop)]
fn keep_on_screen(window: &tauri::WebviewWindow) -> tauri::Result<()> {
    if window.is_maximized().unwrap_or(false) || window.is_minimized().unwrap_or(false) {
        return Ok(());
    }
    let pos = window.outer_position()?;
    let outer = window.outer_size()?;
    let inner = window.inner_size()?;
    let (cx, cy) = (pos.x + outer.width as i32 / 2, pos.y + outer.height as i32 / 2);
    let monitors = window.available_monitors()?;
    let found = monitors.iter().find(|m| {
        let (p, s) = (m.position(), m.size());
        cx >= p.x && cx < p.x + s.width as i32 && cy >= p.y && cy < p.y + s.height as i32
    });
    let lost = found.is_none();
    let Some(m) = found.cloned().or(window.primary_monitor()?).or(monitors.into_iter().next()) else { return Ok(()) };
    let (mp, ms, sf) = (*m.position(), *m.size(), m.scale_factor());
    // marge pour la barre des tâches
    let (max_w, max_h) = (ms.width, ms.height.saturating_sub((48.0 * sf) as u32));
    let (fw, fh) = (outer.width.saturating_sub(inner.width), outer.height.saturating_sub(inner.height));
    let (w, h) = (outer.width.min(max_w), outer.height.min(max_h));
    if (w, h) != (outer.width, outer.height) {
        window.set_size(Size::Physical(PhysicalSize::new(w.saturating_sub(fw).max(320), h.saturating_sub(fh).max(320))))?;
    }
    let (x, y) = if lost {
        (mp.x + (ms.width as i32 - w as i32) / 2, mp.y + (max_h as i32 - h as i32) / 2)
    } else {
        (pos.x.clamp(mp.x, mp.x + (ms.width - w) as i32), pos.y.clamp(mp.y, mp.y + (max_h - h) as i32))
    };
    if (x, y) != (pos.x, pos.y) {
        window.set_position(Position::Physical(PhysicalPosition::new(x, y)))?;
    }
    Ok(())
}

/// Passe la fenêtre en mode en jeu (sans bordure, au premier plan, hors barre des tâches) ou l'en sort.
/// `geom` : position et taille à reprendre ; sans elle, en jeu = colonne de 460 × 760 px (logiques)
/// contre le bord droit de l'écran.
#[cfg(desktop)]
#[tauri::command]
fn set_overlay(window: tauri::WebviewWindow, on: bool, on_top: bool, geom: Option<(i32, i32, u32, u32)>) -> Result<(), String> {
    let e = |e: tauri::Error| e.to_string();
    window.set_decorations(!on).map_err(e)?;
    window.set_skip_taskbar(on).map_err(e)?;
    window.set_always_on_top(on || on_top).map_err(e)?;
    if !on {
        window.set_ignore_cursor_events(false).map_err(e)?;
    }
    if let Some((x, y, w, h)) = geom {
        window.set_size(Size::Physical(PhysicalSize::new(w.max(320), h.max(320)))).map_err(e)?;
        window.set_position(Position::Physical(PhysicalPosition::new(x, y))).map_err(e)?;
    } else if on {
        if let Some(m) = window.current_monitor().map_err(e)? {
            let sf = m.scale_factor();
            let (w, h) = ((460.0 * sf) as u32, ((760.0 * sf) as u32).min(m.size().height.saturating_sub((80.0 * sf) as u32)));
            window.set_size(Size::Physical(PhysicalSize::new(w, h))).map_err(e)?;
            let x = m.position().x + m.size().width as i32 - w as i32 - (24.0 * sf) as i32;
            let y = m.position().y + (60.0 * sf) as i32;
            window.set_position(Position::Physical(PhysicalPosition::new(x, y))).map_err(e)?;
        }
    } else {
        window.set_size(Size::Logical(LogicalSize::new(1280.0, 800.0))).map_err(e)?;
        window.center().map_err(e)?;
    }
    let _ = keep_on_screen(&window);
    let _ = window.show();
    Ok(())
}

/// Souris traversante : les clics passent au jeu sous la fenêtre.
#[cfg(desktop)]
#[tauri::command]
fn set_click_through(window: tauri::WebviewWindow, on: bool) -> Result<(), String> {
    window.set_ignore_cursor_events(on).map_err(|e| e.to_string())
}

/// Cacher la fenêtre (bouton « — » de la barre du mode en jeu ; Alt+G la rappelle).
#[cfg(desktop)]
#[tauri::command]
fn hide_window(window: tauri::WebviewWindow) -> Result<(), String> {
    window.hide().map_err(|e| e.to_string())?;
    memory::set_low(&window, true);
    Ok(())
}

/// Déplacer la fenêtre sans bordure (barre du mode en jeu).
#[cfg(desktop)]
#[tauri::command]
fn start_drag(window: tauri::WebviewWindow) -> Result<(), String> {
    window.start_dragging().map_err(|e| e.to_string())
}
/// Poignée en bas à droite : nouvelle taille (pixels logiques), bornée.
#[cfg(desktop)]
#[tauri::command]
fn set_window_size(window: tauri::WebviewWindow, width: f64, height: f64) -> Result<(), String> {
    window
        .set_size(Size::Logical(LogicalSize::new(width.max(340.0), height.max(360.0))))
        .map_err(|e| e.to_string())
}

// ---------------------------------------------------------------- contour « papier déchiré » (v0.92)
/// Le contour est dessiné par la page : la fenêtre perd son cadre Windows et son ombre rectangulaire
/// (la fenêtre est transparente autour de la feuille). Sans contour, la fenêtre normale retrouve son cadre ;
/// en mode en jeu elle reste sans bordure.
#[cfg(desktop)]
#[tauri::command]
fn set_frame(window: tauri::WebviewWindow, on: bool, overlay: bool) -> Result<(), String> {
    let e = |e: tauri::Error| e.to_string();
    if on {
        window.set_decorations(false).map_err(e)?;
        window.set_shadow(false).map_err(e)?;
    } else {
        window.set_decorations(!overlay).map_err(e)?;
        window.set_shadow(true).map_err(e)?;
    }
    Ok(())
}

/// Boutons de la barre de titre de l'appli : réduire, agrandir / restaurer, fermer ; « state » : agrandie ou non.
#[cfg(desktop)]
#[tauri::command]
fn window_ctl(window: tauri::WebviewWindow, action: String) -> Result<serde_json::Value, String> {
    let e = |e: tauri::Error| e.to_string();
    match action.as_str() {
        "minimize" => window.minimize().map_err(e)?,
        "maximize" => {
            if window.is_maximized().map_err(e)? {
                window.unmaximize().map_err(e)?
            } else {
                window.maximize().map_err(e)?
            }
        }
        "close" => window.close().map_err(e)?,
        _ => {}
    }
    Ok(serde_json::json!({ "maximized": window.is_maximized().unwrap_or(false) }))
}

/// Poignées de la marge : redimensionner la fenêtre sans cadre.
#[cfg(desktop)]
#[tauri::command]
fn start_resize(window: tauri::Window, dir: String) -> Result<(), String> {
    use tauri_runtime::ResizeDirection as D;
    let d = match dir.as_str() {
        "North" => D::North,
        "South" => D::South,
        "West" => D::West,
        "East" => D::East,
        "NorthWest" => D::NorthWest,
        "NorthEast" => D::NorthEast,
        "SouthWest" => D::SouthWest,
        "SouthEast" => D::SouthEast,
        _ => return Ok(()),
    };
    window.start_resize_dragging(d).map_err(|e| e.to_string())
}

// ---------------------------------------------------------------- icône dans le jeu (v0.87, retirée en v0.95.2)
// L'appli de bureau ne s'affiche plus dans le jeu (seule l'extension Nexus le fait) : commandes gardées vides.
#[cfg(windows)]
#[tauri::command]
fn pin_click() {}
#[cfg(windows)]
#[tauri::command]
fn pin_drag() {}
#[cfg(windows)]
#[tauri::command]
fn set_pin_config(enabled: bool, x: f64, y: f64) {
    let _ = (enabled, x, y);
}
/// Zone de jeu de GW2 (pixels physiques), si le jeu est lancé.
#[cfg(windows)]
#[tauri::command]
fn gw2_rect() -> Option<(i32, i32, i32, i32)> {
    gw2pin::gw2_rect()
}
#[cfg(not(windows))]
#[tauri::command]
fn pin_click() {}
#[cfg(not(windows))]
#[tauri::command]
fn pin_drag() {}
#[cfg(not(windows))]
#[tauri::command]
fn set_pin_config(enabled: bool, x: f64, y: f64) {
    let _ = (enabled, x, y);
}
#[cfg(not(windows))]
#[tauri::command]
fn gw2_rect() -> Option<(i32, i32, i32, i32)> {
    None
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
#[cfg(mobile)]
#[tauri::command]
fn set_pass_shortcut(accelerator: String) -> Result<(), String> {
    let _ = accelerator;
    Ok(())
}
#[cfg(mobile)]
#[tauri::command]
fn get_geometry() -> Result<(i32, i32, u32, u32), String> {
    Err("bureau uniquement".into())
}
#[cfg(mobile)]
#[tauri::command]
fn set_overlay(on: bool, on_top: bool, geom: Option<(i32, i32, u32, u32)>) -> Result<(), String> {
    let _ = (on, on_top, geom);
    Ok(())
}
#[cfg(mobile)]
#[tauri::command]
fn set_click_through(on: bool) -> Result<(), String> {
    let _ = on;
    Ok(())
}
#[cfg(mobile)]
#[tauri::command]
fn hide_window() -> Result<(), String> {
    Ok(())
}
#[cfg(mobile)]
#[tauri::command]
fn start_drag() -> Result<(), String> {
    Ok(())
}
#[cfg(mobile)]
#[tauri::command]
fn set_window_size(width: f64, height: f64) -> Result<(), String> {
    let _ = (width, height);
    Ok(())
}
#[cfg(mobile)]
#[tauri::command]
fn set_frame(on: bool, overlay: bool) -> Result<(), String> {
    let _ = (on, overlay);
    Ok(())
}
#[cfg(mobile)]
#[tauri::command]
fn window_ctl(action: String) -> Result<serde_json::Value, String> {
    let _ = action;
    Ok(serde_json::Value::Null)
}
#[cfg(mobile)]
#[tauri::command]
fn start_resize(dir: String) -> Result<(), String> {
    let _ = dir;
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
    // v0.92 — veille GW3 élargie (src/js/gw3/data.js, SOURCES) : MassivelyOP, PC Gamer, Guild Wars 3 Blog, Reddit
    const ALLOWED: [&str; 17] = ["github.com", "wiki.guildwars.com", "www.guildwars3.com", "www.guildwars2.com", "www.youtube.com", "gw2crafts.net", "snowcrows.com", "api.steampowered.com", "en-forum.guildwars2.com", "www.lebusmagique.fr", "lebusmagique.fr", "wiki-fr.guildwars2.com", "wiki.guildwars2.com", "massivelyop.com", "www.pcgamer.com", "guildwars3.blog", "www.reddit.com"];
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

/// v0.96 — vrai quand WebView2 a été mis en mémoire réduite (fenêtre réduite ou cachée)
#[cfg(desktop)]
struct MemoryState(Mutex<bool>);

// v0.97 — Android : la nouvelle version est proposée par l'interface (latest-android.json), rien à faire ici
#[cfg(mobile)]
#[tauri::command]
fn app_update_check() -> Result<Option<()>, String> {
    Ok(None)
}
#[cfg(mobile)]
#[tauri::command]
fn app_update_install() -> Result<(), String> {
    Err("non disponible sur téléphone".into())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // v0.95.3 — une seule appli de bureau à la fois (les anciennes copies ouvertes sont fermées)
    #[cfg(windows)]
    if !instance::acquire() {
        return;
    }
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_http::init());
    #[cfg(desktop)]
    let builder = builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() != ShortcutState::Pressed {
                        return;
                    }
                    // Second raccourci : l'interface bascule la souris traversante (mode en jeu)
                    let pass = app.state::<Shortcuts>().pass.lock().unwrap().clone();
                    if pass.parse::<Shortcut>().map(|p| &p == shortcut).unwrap_or(false) {
                        let _ = app.emit("overlay-pass", ());
                    } else {
                        toggle_main_window(app);
                    }
                })
                .build(),
        )
        .setup(|app| {
            // Le raccourci choisi par l'utilisateur est ré-appliqué par l'interface au démarrage.
            app.manage(MemoryState(Mutex::new(false)));
            app.manage(updater::Pending::default());
            updater::cleanup();
            app.manage(Shortcuts {
                main: Mutex::new(DEFAULT_SHORTCUT.into()),
                pass: Mutex::new(DEFAULT_PASS_SHORTCUT.into()),
            });
            // v0.95.2 — plus de raccourci global : il faisait surgir l'appli de bureau par-dessus le jeu.
            // v0.95.1 — 1280 × 800 au premier lancement : réduit si l'écran est plus petit
            if let Some(w) = app.get_webview_window("main") {
                let _ = keep_on_screen(&w);
            }
            Ok(())
        })
        // v0.95.1 — fermer la fenêtre principale quitte l'appli. Sans cela, la fenêtre cachée de l'icône en
        // jeu (« pin ») gardait le programme en vie, invisible : exe verrouillé, raccourci Alt+G toujours pris.
        .on_window_event(|window, event| {
            if window.label() != "main" {
                return;
            }
            match event {
                tauri::WindowEvent::Destroyed => window.app_handle().exit(0),
                // v0.96 — fenêtre réduite : WebView2 libère sa mémoire ; rendue à l'écran : retour à la normale
                tauri::WindowEvent::Resized(_) | tauri::WindowEvent::Focused(_) => {
                    if let Some(w) = window.app_handle().get_webview_window("main") {
                        let hidden = w.is_minimized().unwrap_or(false) || !w.is_visible().unwrap_or(true);
                        let Some(state) = window.app_handle().try_state::<MemoryState>() else { return };
                        let mut cur = state.0.lock().unwrap();
                        if *cur != hidden {
                            *cur = hidden;
                            memory::set_low(&w, hidden);
                        }
                    }
                }
                _ => {}
            }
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
            set_pass_shortcut,
            get_geometry,
            set_overlay,
            set_click_through,
            hide_window,
            start_drag,
            set_window_size,
            set_frame,
            window_ctl,
            start_resize,
            pin_click,
            pin_drag,
            set_pin_config,
            gw2_rect,
            arcdps::arc_status,
            arcdps::arc_pick_dir,
            arcdps::arc_remote_md5,
            arcdps::arc_install,
            arcdps::arc_remove,
            arcdps::arc_launch,
            arcdps::arc_restart,
            open_url,
            hom_lookup,
            fetch_text,
            shared_settings_read,
            shared_settings_write,
            app_update_check,
            app_update_install
        ])
        .run(tauri::generate_context!())
        .expect("erreur au lancement de Tyria Companion");
}
