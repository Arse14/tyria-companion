// v0.97 — mise à jour automatique au lancement, à partir des releases GitHub du dépôt (public).
//
// Chaque version publie deux petits fichiers de description à côté de ses quatre fichiers :
//   latest.json          appli de bureau Windows (installeur + version portable), signée — lue par la partie native
//   latest-android.json  APK Android
// L'appli de bureau ne met à jour qu'elle-même. L'appli en jeu (extension Nexus) est mise à jour par Nexus,
// depuis les releases GitHub (ingame/) : rien ici ne touche au jeu (séparation PC / jeu).
//
// Réglage « updateMode » : 'auto' (par défaut : téléchargée et installée au lancement, l'appli redémarre),
// 'ask' (proposée au lancement) ou 'off' (seulement depuis Réglages → Mises à jour).

import * as state from './state.js';
import * as native from './native.js';
import { tr } from './i18n.js';
import { esc } from './util.js';
import { APP_VERSION } from './version.js';

const REPO = 'Arse14/tyria-companion';
const DL = `https://github.com/${REPO}/releases/latest/download`;
const L = (fr, en) => tr({ fr, en });
const tauri = window.__TAURI__;
const invoke = (cmd, args) => tauri.core.invoke(cmd, args);

/** Plateforme de cette copie de l'appli. */
export const platform = window.__TC_UPDATE_PLATFORM__ || (native.inGame ? 'ingame' : native.isMobile ? 'android' : native.isDesktop ? 'desktop' : 'web');

/** Compare deux numéros x.y.z : > 0 si a est plus récent que b. */
export function cmpVersion(a, b) {
  const pa = String(a).replace(/^v/, '').split('.').map(Number);
  const pb = String(b).replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < 3; i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d; }
  return 0;
}

// État affiché dans les Réglages
export const status = { phase: 'idle', checkedAt: 0, remote: null, error: '' };
const listeners = new Set();
export function onStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function setPhase(phase, extra = {}) { Object.assign(status, { phase }, extra); listeners.forEach((f) => { try { f(status); } catch { /* ignore */ } }); }

async function fetchJson(url) {
  // Les fichiers des releases passent par la partie native (pas de CORS côté appli)
  const txt = native.isDesktop || native.inGame ? await invoke('fetch_text', { url }) : await (await fetch(url, { cache: 'no-store' })).text();
  return JSON.parse(txt);
}

/** Cherche une version plus récente. Renvoie { version, notes, date, ... } ou null. */
export async function check() {
  setPhase('checking', { error: '' });
  try {
    let remote = null;
    if (window.__TC_UPDATE_DEMO__) {
      remote = window.__TC_UPDATE_DEMO__; // aperçu dans un navigateur (captures)
    } else if (platform === 'desktop') {
      remote = await invoke('app_update_check'); // { version, notes, date, portable } ou null (signature vérifiée à l'installation)
    } else if (platform === 'android') {
      remote = await fetchJson(`${DL}/latest-android.json`);
    }
    if (remote && cmpVersion(remote.version, APP_VERSION) <= 0) remote = null;
    setPhase(remote ? 'available' : 'uptodate', { remote, checkedAt: Date.now() });
    return remote;
  } catch (e) {
    setPhase('error', { error: String(e?.message || e), checkedAt: Date.now() });
    return null;
  }
}

/** Au lancement de l'appli (app.js). */
export async function checkOnLaunch() {
  const mode = state.get('updateMode') || 'auto';
  if (mode === 'off' || platform === 'ingame' || (platform === 'web' && !window.__TC_UPDATE_DEMO__)) return;
  const remote = await check();
  if (!remote || state.get('updateSkip') === remote.version && mode === 'ask') return;
  // Android ne permet pas d'installer sans l'accord de l'utilisateur : toujours proposé
  if (mode === 'auto' && platform === 'desktop') return install(remote);
  showDialog(remote);
}

// ---------------------------------------------------------------- fenêtre « nouvelle version »

/** Lignes « - … » des notes de version (les six premières), le reste résumé. */
function notesHtml(notes) {
  const lines = String(notes || '').split('\n').map((l) => l.trim()).filter((l) => /^[-*•]\s+/.test(l)).map((l) => l.replace(/^[-*•]\s+/, ''));
  if (!lines.length) return '';
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const more = lines.length > 6 ? `<li class="muted">${esc(L(lines.length === 7 ? '… et une autre nouveauté' : `… et ${lines.length - 6} autres nouveautés`, lines.length === 7 ? '… and one more' : `… and ${lines.length - 6} more`))}</li>` : '';
  return `<ul class="upd-notes">${lines.slice(0, 6).map((l) => `<li>${md(l)}</li>`).join('')}${more}</ul>`;
}

let box = null;
function close() { box?.remove(); box = null; }

export function showDialog(remote, phase = 'ask') {
  close();
  box = document.createElement('div');
  box.className = 'upd-modal';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  document.body.appendChild(box);
  renderDialog(remote, phase);
}

function renderDialog(remote, phase, pct = 0) {
  if (!box) return;
  const android = platform === 'android';
  const head = `
    <div class="upd-head">
      <img class="upd-logo" src="assets/logo.png" alt="">
      <div>
        <div class="upd-kicker">${esc(L('Mise à jour', 'Update'))}</div>
        <h2>${esc(phase === 'ask' ? L('Une nouvelle version est disponible', 'A new version is available') : L('Mise à jour en cours', 'Updating'))}</h2>
      </div>
    </div>
    <div class="upd-vers"><span class="upd-v old">${esc(APP_VERSION)}</span><span class="upd-arrow">➜</span><span class="upd-v new">${esc(remote.version)}</span>
      ${remote.date ? `<span class="small muted">${esc(L('publiée le', 'released'))} ${esc(new Date(remote.date).toLocaleDateString(state.get('lang') === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }))}</span>` : ''}</div>`;
  let body = '';
  let foot = '';
  if (phase === 'ask') {
    body = `${notesHtml(remote.notes)}
      <p class="small muted">${esc(android
        ? L('Le fichier de la nouvelle version se télécharge, puis Android demande de confirmer l’installation. Vos réglages et votre clé API sont gardés.', 'The new version downloads, then Android asks you to confirm the install. Your settings and API key are kept.')
        : L('L’appli se ferme, s’installe et se rouvre toute seule en quelques secondes. Vos réglages et votre clé API sont gardés.', 'The app closes, installs and reopens by itself within seconds. Your settings and API key are kept.'))}</p>`;
    foot = `
      ${android ? '' : `<label class="row small upd-autolbl"><input type="checkbox" id="upd-auto"> ${esc(L('Toujours installer les mises à jour sans demander', 'Always install updates without asking'))}</label>`}
      <div class="row upd-btns">
        <button class="btn" id="upd-skip">${esc(L('Ignorer cette version', 'Skip this version'))}</button>
        <button class="btn" id="upd-later">${esc(L('Plus tard', 'Later'))}</button>
        <button class="btn primary" id="upd-go">${esc(android ? L('Télécharger la mise à jour', 'Download the update') : L('Mettre à jour maintenant', 'Update now'))}</button>
      </div>`;
  } else if (phase === 'download') {
    body = `${notesHtml(remote.notes)}
      <div class="upd-prog"><div class="progress"><div style="width:${pct}%"></div></div>
      <div class="row small"><span>${esc(L('Téléchargement…', 'Downloading…'))}</span><span class="mono" style="margin-left:auto">${pct} %</span></div></div>
      <p class="small muted">${esc(L('L’appli redémarrera toute seule une fois la mise à jour installée.', 'The app will restart by itself once the update is installed.'))}
      ${state.get('updateMode') === 'auto' ? `<br>${esc(L('Mises à jour automatiques : modifiable dans Réglages → Mises à jour.', 'Automatic updates: change this in Settings → Updates.'))}` : ''}</p>`;
  } else if (phase === 'install') {
    body = `<div class="upd-prog"><div class="progress"><div style="width:100%"></div></div>
      <div class="row small"><span>${esc(L('Installation… l’appli va redémarrer', 'Installing… the app will restart'))}</span></div></div>`;
  } else if (phase === 'error') {
    body = `<div class="notice warn small">${esc(L('La mise à jour n’a pas pu se faire', 'The update could not be done'))} : ${esc(status.error)}</div>
      <p class="small muted">${esc(L('Vous pouvez réessayer plus tard depuis Réglages → Mises à jour.', 'You can try again later from Settings → Updates.'))}</p>`;
    foot = `<div class="row upd-btns"><button class="btn primary" id="upd-later">${esc(L('Fermer', 'Close'))}</button></div>`;
  }
  box.innerHTML = `<div class="upd-box">${head}${body}${foot}</div>`;
  box.querySelector('#upd-later')?.addEventListener('click', close);
  box.querySelector('#upd-skip')?.addEventListener('click', () => { state.set('updateSkip', remote.version); close(); });
  box.querySelector('#upd-go')?.addEventListener('click', () => {
    if (box.querySelector('#upd-auto')?.checked) state.set('updateMode', 'auto');
    if (android) { native.openUrl(remote.url); close(); return; }
    install(remote);
  });
}

/** Appli de bureau : téléchargement (signature vérifiée par la partie native), installation, redémarrage. */
export async function install(remote) {
  if (platform !== 'desktop' && !window.__TC_UPDATE_DEMO__) return;
  if (!box) showDialog(remote, 'download');
  renderDialog(remote, 'download', 0);
  setPhase('downloading');
  let off = null;
  try {
    off = await tauri.event.listen('app-update-progress', (e) => {
      const { done, total } = e.payload || {};
      if (total) renderDialog(remote, 'download', Math.min(99, Math.round((done / total) * 100)));
    });
    await invoke('app_update_install'); // l'appli redémarre d'elle-même si tout va bien
    renderDialog(remote, 'install');
  } catch (e) {
    setPhase('error', { error: String(e?.message || e) });
    renderDialog(remote, 'error');
  } finally { off?.(); }
}

// ---------------------------------------------------------------- carte des Réglages

export function settingsCardHtml() {
  const s = status;
  const mode = state.get('updateMode') || 'auto';
  const when = s.checkedAt ? new Date(s.checkedAt).toLocaleTimeString(state.get('lang') === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  const line = {
    idle: L('Pas encore vérifié', 'Not checked yet'),
    checking: L('Recherche en cours…', 'Checking…'),
    uptodate: L(`Vous avez la dernière version (${APP_VERSION})`, `You have the latest version (${APP_VERSION})`) + (when ? L(` · vérifié à ${when}`, ` · checked at ${when}`) : ''),
    available: s.remote ? L(`Version ${s.remote.version} disponible`, `Version ${s.remote.version} available`) : '',
    downloading: L('Téléchargement…', 'Downloading…'),
    error: L('Vérification impossible', 'Check failed') + (s.error ? ` (${s.error})` : ''),
  }[s.phase] || '';
  const dot = { uptodate: 'ok', available: 'warn', error: 'err' }[s.phase] || '';
  const what = {
    desktop: L('Met à jour cette appli de bureau (installée ou portable). L’appli en jeu (extension Nexus) est mise à jour par Nexus.', 'Updates this desktop app (installed or portable). The in-game app (Nexus addon) is updated by Nexus.'),
    android: L('Android demande toujours de confirmer l’installation : la nouvelle version vous est proposée au lancement.', 'Android always asks you to confirm the install: the new version is offered at launch.'),
    ingame: L('L’appli en jeu est une extension Nexus : c’est Nexus qui la met à jour, depuis sa bibliothèque d’extensions.', 'The in-game app is a Nexus addon: Nexus keeps it up to date, from its addon library.'),
    web: L('Disponible dans l’appli installée.', 'Available in the installed app.'),
  }[platform];
  if (platform === 'ingame') return `<div class="card stack" id="st-upd"><h2>${esc(L('Mises à jour', 'Updates'))}</h2><p class="small muted">${esc(what)}</p></div>`;
  const opt = (v, fr, en) => `<option value="${v}" ${mode === v ? 'selected' : ''}>${esc(L(fr, en))}</option>`;
  return `<div class="card stack" id="st-upd">
    <h2>${esc(L('Mises à jour', 'Updates'))}</h2>
    <label class="row">${esc(L('Au lancement', 'At launch'))}
      <select class="input" id="st-updmode" style="flex:1">
        ${platform === 'android' ? opt('auto', 'Me proposer la nouvelle version', 'Offer the new version') : opt('auto', 'Installer automatiquement', 'Install automatically')}
        ${platform === 'android' ? '' : opt('ask', 'Me demander avant d’installer', 'Ask me before installing')}
        ${opt('off', 'Ne pas vérifier', 'Don’t check')}
      </select></label>
    <div class="row small"><span class="upd-st ${dot}"></span>${esc(line)}</div>
    <div class="row">
      <button class="btn" id="st-updcheck" ${s.phase === 'checking' || s.phase === 'downloading' ? 'disabled' : ''}>${esc(L('Rechercher une mise à jour', 'Check for updates'))}</button>
      ${s.phase === 'available' ? `<button class="btn primary" id="st-updgo">${esc(platform === 'android' ? L('Télécharger', 'Download') : L('Mettre à jour maintenant', 'Update now'))}</button>` : ''}
    </div>
    <p class="small muted">${esc(what)}</p>
  </div>`;
}

export function bindSettingsCard(root) {
  root.querySelector('#st-updmode')?.addEventListener('change', (e) => state.set('updateMode', e.target.value));
  root.querySelector('#st-updcheck')?.addEventListener('click', () => { check(); });
  root.querySelector('#st-updgo')?.addEventListener('click', () => {
    const r = status.remote;
    if (!r) return;
    if (platform === 'android') native.openUrl(r.url);
    else showDialog(r, 'ask');
  });
}
