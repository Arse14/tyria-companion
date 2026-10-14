//! Petit serveur local : sert l'interface de l'appli (dossier `web/`) et exécute les commandes natives
//! que l'appli demande au pont (`bridge.js`) — clé API dans le coffre Windows (la même que l'application de
//! bureau), lecture de pages publiques sans CORS, ouverture de liens dans le navigateur.

use std::path::{Component, Path, PathBuf};
use std::sync::{Arc, OnceLock};
use tc_ipc::Shared;
use tiny_http::{Header, Method, Request, Response, Server};

const BRIDGE: &str = include_str!("bridge.js");
/// Ports essayés (le premier est gardé d'une fois sur l'autre pour conserver le stockage local de l'appli).
const PORTS: [u16; 5] = [47321, 47322, 47323, 47324, 47325];

/// Mémoire partagée avec l'extension (texte à placer dans le chat du jeu).
static SHM: OnceLock<Arc<Shared>> = OnceLock::new();

/// Démarre le serveur dans un fil à part ; renvoie le port.
pub fn start(root: PathBuf, shm: Arc<Shared>) -> Option<u16> {
    let _ = SHM.set(shm);
    for port in PORTS {
        if let Ok(server) = Server::http(("127.0.0.1", port)) {
            std::thread::spawn(move || {
                for req in server.incoming_requests() {
                    let root = root.clone();
                    std::thread::spawn(move || handle(&root, req));
                }
            });
            return Some(port);
        }
    }
    None
}

fn header(k: &str, v: &str) -> Header {
    Header::from_bytes(k.as_bytes(), v.as_bytes()).unwrap()
}

fn mime(p: &Path) -> &'static str {
    match p.extension().and_then(|e| e.to_str()).unwrap_or("").to_ascii_lowercase().as_str() {
        "html" => "text/html; charset=utf-8",
        "js" | "mjs" => "text/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "json" => "application/json",
        "svg" => "image/svg+xml",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "webp" => "image/webp",
        "gif" => "image/gif",
        "ico" => "image/x-icon",
        "woff" => "font/woff",
        "woff2" => "font/woff2",
        "ttf" => "font/ttf",
        "mp3" => "audio/mpeg",
        "ogg" => "audio/ogg",
        "mp4" => "video/mp4",
        "webm" => "video/webm",
        _ => "application/octet-stream",
    }
}

fn handle(root: &Path, mut req: Request) {
    let url = req.url().split('?').next().unwrap_or("/").to_string();
    if *req.method() == Method::Post && url == "/invoke" {
        let mut body = String::new();
        let _ = req.as_reader().read_to_string(&mut body);
        let out = invoke(&body);
        let _ = req.respond(Response::from_string(out.to_string()).with_header(header("Content-Type", "application/json")));
        return;
    }
    if url == "/__tc_ingame.js" {
        let _ = req.respond(Response::from_string(BRIDGE).with_header(header("Content-Type", "text/javascript; charset=utf-8")));
        return;
    }
    let rel = percent_decode(url.trim_start_matches('/'));
    let rel = if rel.is_empty() { "index.html".to_string() } else { rel };
    let path = Path::new(&rel);
    if path.components().any(|c| !matches!(c, Component::Normal(_))) {
        let _ = req.respond(Response::empty(400));
        return;
    }
    let file = root.join(path);
    match std::fs::read(&file) {
        Ok(mut bytes) => {
            if rel == "index.html" {
                // le pont doit être chargé avant les modules de l'appli
                let html = String::from_utf8_lossy(&bytes).replacen("<head>", "<head><script src=\"/__tc_ingame.js\"></script>", 1);
                bytes = html.into_bytes();
            }
            let _ = req.respond(
                Response::from_data(bytes).with_header(header("Content-Type", mime(&file))).with_header(header("Cache-Control", "no-cache")),
            );
        }
        Err(_) => {
            let _ = req.respond(Response::empty(404));
        }
    }
}

fn percent_decode(s: &str) -> String {
    let b = s.as_bytes();
    let mut out = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        if b[i] == b'%' && i + 2 < b.len() {
            if let Ok(v) = u8::from_str_radix(&s[i + 1..i + 3], 16) {
                out.push(v);
                i += 3;
                continue;
            }
        }
        out.push(b[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

// ------------------------------------------------------------------ commandes natives
fn invoke(body: &str) -> serde_json::Value {
    use serde_json::{Value, json};
    let v: Value = serde_json::from_str(body).unwrap_or(Value::Null);
    let cmd = v["cmd"].as_str().unwrap_or("");
    let args = &v["args"];
    let res: Result<Value, String> = match cmd {
        "load_api_key" => key().and_then(|e| match e.get_password() {
            Ok(k) => Ok(json!(k)),
            Err(keyring::Error::NoEntry) => Ok(Value::Null),
            Err(e) => Err(e.to_string()),
        }),
        "save_api_key" => key().and_then(|e| e.set_password(args["key"].as_str().unwrap_or("")).map(|_| Value::Null).map_err(|e| e.to_string())),
        "delete_api_key" => key().and_then(|e| match e.delete_credential() {
            Ok(()) | Err(keyring::Error::NoEntry) => Ok(Value::Null),
            Err(e) => Err(e.to_string()),
        }),
        "fetch_text" => fetch_text(args["url"].as_str().unwrap_or("")).map(Value::from),
        // v0.92.1 — réglages partagés avec l'appli de bureau (même fichier : src-tauri/src/lib.rs)
        "shared_settings_read" => shared_settings_path().and_then(|p| match std::fs::read_to_string(p) {
            Ok(s) => Ok(Value::from(s)),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(Value::Null),
            Err(e) => Err(e.to_string()),
        }),
        "shared_settings_write" => shared_settings_path().and_then(|p| {
            let tmp = p.with_extension("json.tmp");
            std::fs::write(&tmp, args["json"].as_str().unwrap_or("{}")).map_err(|e| e.to_string())?;
            std::fs::rename(&tmp, &p).map(|_| Value::Null).map_err(|e| e.to_string())
        }),
        "hom_lookup" => {
            let name = args["name"].as_str().unwrap_or("").trim().to_string();
            if name.is_empty() || name.len() > 40 {
                Err("nom invalide".into())
            } else {
                get(&format!("https://hom.guildwars2.com/character/{}", percent_encode(&name))).map(Value::from)
            }
        }
        // v0.90.2 — code de discussion copié ([&…]) : l'extension le place dans le chat du jeu, sans l'envoyer
        "chat_insert" => {
            let text = args["text"].as_str().unwrap_or("").trim();
            let ok = text.starts_with("[&") && text.ends_with(']') && text.len() <= tc_ipc::CHAT_MAX && !text.contains(['\n', '\r']);
            match (ok, SHM.get()) {
                (true, Some(shm)) => {
                    shm.send_chat(text);
                    Ok(Value::Bool(true))
                }
                _ => Ok(Value::Bool(false)),
            }
        }
        // v0.92 — opacité de la fenêtre dans le jeu (Réglages) et fermeture par Échap
        "ingame_opacity" => {
            if let Some(shm) = SHM.get() {
                shm.set_opacity(args["percent"].as_u64().unwrap_or(100) as u32);
            }
            Ok(Value::Null)
        }
        // v0.92 — contour « papier déchiré » dessiné par la page, et déplacement par sa barre de titre
        "ingame_frame" => {
            if let Some(shm) = SHM.get() {
                shm.set_frame(args["on"].as_bool().unwrap_or(false));
            }
            Ok(Value::Null)
        }
        "ingame_drag" => {
            if let Some(shm) = SHM.get() {
                shm.request_drag();
            }
            Ok(Value::Null)
        }
        "ingame_close" => {
            if let Some(shm) = SHM.get() {
                shm.request_close();
            }
            Ok(Value::Null)
        }
        "open_url" => open_url(args["url"].as_str().unwrap_or("")).map(|_| Value::Null),
        // fenêtre, notifications système, raccourcis : sans objet dans le jeu
        _ => Ok(Value::Null),
    };
    match res {
        Ok(v) => json!({ "ok": v }),
        Err(e) => json!({ "err": e }),
    }
}

/// Même entrée du coffre Windows que l'application de bureau : la clé API est partagée.
/// v0.92.1 — fichier des réglages partagés bureau ↔ jeu (%LOCALAPPDATA%\TyriaCompanion\shared\settings.json).
fn shared_settings_path() -> Result<PathBuf, String> {
    let base = std::env::var("LOCALAPPDATA").map(PathBuf::from).map_err(|_| "LOCALAPPDATA introuvable".to_string())?;
    let dir = base.join("TyriaCompanion").join("shared");
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("settings.json"))
}

fn key() -> Result<keyring::Entry, String> {
    keyring::Entry::new("tyria-companion", "gw2-api-key").map_err(|e| e.to_string())
}

fn get(url: &str) -> Result<String, String> {
    ureq::get(url)
        .set("User-Agent", "TyriaCompanion")
        .timeout(std::time::Duration::from_secs(20))
        .call()
        .map_err(|e| e.to_string())?
        .into_string()
        .map_err(|e| e.to_string())
}

/// Mêmes hôtes autorisés que l'application de bureau (src-tauri/src/lib.rs, fetch_text).
fn fetch_text(url: &str) -> Result<String, String> {
    // v0.92 — veille GW3 élargie (src/js/gw3/data.js, SOURCES) : MassivelyOP, PC Gamer, Guild Wars 3 Blog, Reddit
    const ALLOWED: [&str; 16] = [
        "wiki.guildwars.com", "www.guildwars3.com", "www.guildwars2.com", "www.youtube.com", "gw2crafts.net", "snowcrows.com",
        "api.steampowered.com", "en-forum.guildwars2.com", "www.lebusmagique.fr", "lebusmagique.fr", "wiki-fr.guildwars2.com", "wiki.guildwars2.com",
        "massivelyop.com", "www.pcgamer.com", "guildwars3.blog", "www.reddit.com",
    ];
    let rest = url.strip_prefix("https://").ok_or("adresse non autorisée")?;
    let host = rest.split(['/', '?', '#']).next().unwrap_or("");
    if !ALLOWED.contains(&host) {
        return Err("adresse non autorisée".into());
    }
    get(url)
}

fn percent_encode(s: &str) -> String {
    s.bytes()
        .map(|b| if b.is_ascii_alphanumeric() || b"-_.~".contains(&b) { (b as char).to_string() } else { format!("%{b:02X}") })
        .collect()
}

fn open_url(url: &str) -> Result<(), String> {
    if !(url.starts_with("https://") || url.starts_with("http://") || url.starts_with("mailto:")) {
        return Err("lien refusé".into());
    }
    #[cfg(windows)]
    {
        use windows_sys::Win32::UI::Shell::ShellExecuteW;
        use windows_sys::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;
        let w = |s: &str| s.encode_utf16().chain(std::iter::once(0)).collect::<Vec<u16>>();
        let (op, u) = (w("open"), w(url));
        unsafe { ShellExecuteW(std::ptr::null_mut(), op.as_ptr(), u.as_ptr(), std::ptr::null(), std::ptr::null(), SW_SHOWNORMAL) };
    }
    Ok(())
}
