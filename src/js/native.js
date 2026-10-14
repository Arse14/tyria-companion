// Pont vers la partie native (Tauri). Chaque fonction a un repli "navigateur"
// pour pouvoir prévisualiser l'interface sans l'application de bureau.

const tauri = window.__TAURI__;
export const isDesktop = !!(tauri && tauri.core && tauri.core.invoke); // = application native (bureau OU téléphone)
// v0.39 — version Android (Tauri mobile) : même pont natif, mais pas de fenêtres de bureau
export const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent || '');
const invoke = (cmd, args) => tauri.core.invoke(cmd, args);

const DEV_KEY = 'tc.devApiKey'; // repli navigateur uniquement (aperçu), jamais utilisé dans l'exécutable

export async function loadApiKey() {
  if (isDesktop) return (await invoke('load_api_key')) || null;
  try { return sessionStorage.getItem(DEV_KEY); } catch { return null; }
}
export async function saveApiKey(key) {
  if (isDesktop) return invoke('save_api_key', { key });
  try { sessionStorage.setItem(DEV_KEY, key); } catch { /* ignore */ }
}
export async function deleteApiKey() {
  if (isDesktop) return invoke('delete_api_key');
  try { sessionStorage.removeItem(DEV_KEY); } catch { /* ignore */ }
}

// v0.92.1 — réglages partagés entre l'appli de bureau et la version en jeu (fichier commun, voir state.js)
export async function readSharedSettings() {
  if (!isDesktop || isMobile) return null;
  try { return (await invoke('shared_settings_read')) || null; } catch { return null; }
}
export async function writeSharedSettings(json) {
  if (!isDesktop || isMobile) return;
  try { await invoke('shared_settings_write', { json }); } catch { /* ancien compagnon ou disque indisponible */ }
}

export async function notify(title, body) {
  try {
    if (isDesktop && isMobile) {
      // Android 13+ : l'autorisation d'afficher des notifications se demande une fois à l'utilisateur
      try {
        if (!(await invoke('plugin:notification|is_permission_granted'))) {
          if ((await invoke('plugin:notification|request_permission')) !== 'granted') return;
        }
      } catch { /* on tente quand même */ }
    }
    if (isDesktop) return await invoke('notify', { title, body });
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') await Notification.requestPermission();
    if (Notification.permission === 'granted') new Notification(title, { body });
  } catch (e) {
    console.warn('Notification impossible', e);
  }
}

export async function setAlwaysOnTop(on) { if (isDesktop) return invoke('set_always_on_top', { on }); }
export async function setCompactWindow(on) { if (isDesktop) return invoke('set_compact', { on }); }
export async function setShortcut(accelerator) { if (isDesktop) return invoke('set_shortcut', { accelerator }); }
// v0.86 — mode en jeu : fenêtre sans bordure par-dessus Guild Wars 2, souris traversante
// v0.90 — appli affichée dans le jeu par l'extension Nexus (pont fourni par le programme compagnon) :
// pas de fenêtre à gérer, le jeu dessine l'appli lui-même.
export const inGame = !!window.__TC_INGAME__;
/** v0.90.2 — dans le jeu : place un code de discussion ([&…]) dans la barre de discussion, sans l'envoyer. */
export async function chatInsert(text) {
  if (!inGame) return false;
  try { return !!(await invoke('chat_insert', { text })); } catch { return false; }
}
/** v0.92 — dans le jeu : opacité de la fenêtre de l'appli (0,2 à 1). */
export async function setIngameOpacity(value) {
  if (inGame) { try { await invoke('ingame_opacity', { percent: Math.round(Math.min(1, Math.max(0.2, Number(value) || 1)) * 100) }); } catch { /* ancien compagnon */ } }
}
/** v0.92 — dans le jeu : ferme la fenêtre de l'appli (Échap), le clavier revient au jeu. */
export async function closeIngame() {
  if (inGame) { try { await invoke('ingame_close'); } catch { /* ancien compagnon */ } }
}
/** v0.92 — dans le jeu : la page dessine son propre contour (papier déchiré) et sa barre de titre ; l'extension
 *  retire alors le cadre d'ImGui. `drag` : déplacer la fenêtre tant que le bouton gauche reste enfoncé. */
export async function setIngameFrame(on) {
  if (inGame) { try { await invoke('ingame_frame', { on: !!on }); } catch { /* ancien compagnon */ } }
}
export async function ingameDrag() {
  if (inGame) { try { await invoke('ingame_drag'); } catch { /* ancien compagnon */ } }
}
export const canOverlay = isDesktop && !isMobile && !inGame;
export async function setPassShortcut(accelerator) { if (canOverlay) return invoke('set_pass_shortcut', { accelerator }); }
export async function getGeometry() { return canOverlay ? invoke('get_geometry') : null; }
export async function setOverlay(on, onTop, geom) { if (canOverlay) return invoke('set_overlay', { on, onTop, geom: geom || null }); }
export async function setClickThrough(on) { if (canOverlay) return invoke('set_click_through', { on }); }
export async function hideWindow() { if (canOverlay) return invoke('hide_window'); }
export async function startDrag() { if (canOverlay) return invoke('start_drag'); }
// v0.92 — contour « papier déchiré » (js/frame.js) : fenêtre sans cadre Windows, barre de titre de l'appli
export async function setFrame(on, overlay) { if (canOverlay) return invoke('set_frame', { on, overlay }); }
export async function windowCtl(action) { return canOverlay ? invoke('window_ctl', { action }) : null; } // 'minimize' | 'maximize' | 'close' | 'state'
export async function startResize(dir) { if (canOverlay) return invoke('start_resize', { dir }); }
export async function setWindowSize(width, height) { if (canOverlay) return invoke('set_window_size', { width, height }); }
// v0.87 — icône dans la fenêtre de GW2 (Windows) : clic → « pin-click », glisser → « pin-offset »
export async function setPinConfig(enabled, x, y) { if (canOverlay) return invoke('set_pin_config', { enabled, x, y }); }
export async function gw2Rect() { return canOverlay ? invoke('gw2_rect') : null; }
// v0.88 — compteur DPS : arcdps installé / mis à jour / lancé avec GW2 (Windows)
export async function arcStatus(dir) { return canOverlay ? invoke('arc_status', { dir: dir || null }) : null; }
export async function arcPickDir() { return canOverlay ? invoke('arc_pick_dir') : null; }
export async function arcRemoteMd5() { return canOverlay ? invoke('arc_remote_md5') : null; }
export async function arcInstall(dir) { return invoke('arc_install', { dir }); }
export async function arcRemove(dir) { return invoke('arc_remove', { dir }); }
export async function arcLaunch(dir, args) { return invoke('arc_launch', { dir, args: args || null }); }
export async function arcRestart(dir, args, update) { return invoke('arc_restart', { dir, args: args || null, update: !!update }); }
export function onNative(name, cb) { if (canOverlay && tauri.event) tauri.event.listen(name, (e) => cb(e.payload)).catch(() => {}); }
/** Second raccourci global (souris traversante) : la partie native prévient l'interface. */
export function onOverlayPass(cb) { if (canOverlay && tauri.event) tauri.event.listen('overlay-pass', cb).catch(() => {}); }

// Ouvre un lien externe dans le navigateur par défaut (et non dans la fenêtre de l'application).
export async function openUrl(url) {
  if (!/^(https?:\/\/|mailto:)/.test(url)) return;
  // v0.92.1 — en jeu, rien ne quitte l'appli : l'adresse est copiée et un message le dit (ext-links.js écoute)
  if (inGame) { navigator.clipboard?.writeText(url).catch(() => {}); document.dispatchEvent(new CustomEvent('tc:external', { detail: { url } })); return; }
  if (isDesktop) { try { await invoke('open_url', { url }); return; } catch (e) { console.warn(e); } }
  if (url.startsWith('mailto:')) { location.href = url; return; }
  window.open(url, '_blank', 'noopener');
}

// Tous les liens externes (target=_blank) passent par openUrl.
document.addEventListener('click', (ev) => {
  const a = ev.target.closest && ev.target.closest('a[target="_blank"]');
  if (!a || !/^https?:/.test(a.href)) return;
  ev.preventDefault();
  openUrl(a.href);
});

// Panthéon des Hauts Faits : calculateur officiel (hom.guildwars2.com/character/<nom>), interrogé par la
// partie native car le site n'autorise pas les appels depuis une autre origine (pas de CORS).
// Réponse : { legacy_bits } ou { reason } ; dans un navigateur (aperçu), essai direct.
export async function homLookup(name) {
  const txt = isDesktop
    ? await invoke('hom_lookup', { name })
    : await fetch(`https://hom.guildwars2.com/character/${encodeURIComponent(name)}`).then((r) => r.text());
  try { return JSON.parse(txt); } catch { throw new Error('réponse invalide'); }
}

// Guild Wars 3 : lecture d'une source de veille (site officiel, actualités, flux YouTube).
// Bureau : partie native (pas de CORS, hôtes autorisés uniquement) ; navigateur (aperçu) : essai direct.
export async function fetchText(url) {
  if (isDesktop) return invoke('fetch_text', { url });
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

// Son d'alerte discret, généré (pas de fichier audio) — volume réglable (TIM-08).
let audioCtx = null;
export function beep(volume = 0.5) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    [0, 0.18].forEach((offset, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = i ? 1046 : 784;
      g.gain.setValueAtTime(0, now + offset);
      g.gain.linearRampToValueAtTime(0.25 * volume, now + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.35);
      o.connect(g).connect(audioCtx.destination);
      o.start(now + offset);
      o.stop(now + offset + 0.4);
    });
  } catch { /* audio indisponible */ }
}
