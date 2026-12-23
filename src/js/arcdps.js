// Compteur DPS (v0.88) : l'appli installe, met à jour et lance arcdps avec Guild Wars 2 (Windows).
// arcdps (deltaconnected.com) dessine lui-même ses fenêtres dans le jeu : l'appli ne lit pas la mémoire du jeu,
// elle télécharge la version officielle (empreinte MD5 vérifiée), la pose à côté de Gw2-64.exe et lance le jeu.
// Option « au lancement de l'appli » : mise à jour d'arcdps puis lancement de GW2, s'il n'est pas déjà ouvert.

import * as state from './state.js';
import * as native from './native.js';
import { t } from './i18n.js';
import { esc } from './util.js';
import { toast } from './ui.js';

let remote = null; // empreinte de la dernière version publiée (une fois par session)

async function remoteMd5() {
  if (!remote) remote = await native.arcRemoteMd5().catch(() => null);
  return remote;
}

/** Libellé d'état pour la carte des Réglages. */
function stateLine(st, md5) {
  if (!st) return `<span class="muted">${esc(t('arc.noDir'))}</span>`;
  if (!st.game) return `<span class="muted">${esc(t('arc.noGame'))}</span>`;
  if (st.installed === 'Nexus') return `✔ ${esc(t('arc.viaNexus'))}`;
  if (st.nexus && !st.installed) return esc(t('arc.nexusHint'));
  if (st.blocked) return esc(t('arc.blocked'));
  if (!st.installed) return esc(t('arc.notInstalled'));
  const fresh = md5 ? (st.md5 === md5 ? t('arc.upToDate') : t('arc.updateAvail')) : t('arc.unknownVersion');
  return `✔ ${esc(t('arc.installed', { file: st.installed }))} · ${esc(fresh)}`;
}

export function arcCardHtml(s) {
  return `<div class="card stack" id="arc-card">
    <h2>${esc(t('arc.title'))}</h2>
    <p class="small">${esc(t('arc.about'))}</p>
    <div class="row small"><b>${esc(t('arc.dir'))}</b>&nbsp;<span class="mono" id="arc-dir" style="flex:1;overflow-wrap:anywhere">…</span>
      <button class="btn small" id="arc-pick">${esc(t('arc.pick'))}</button></div>
    <p class="small" id="arc-state">…</p>
    <div class="row">
      <button class="btn" id="arc-install">${esc(t('arc.install'))}</button>
      <button class="btn" id="arc-launch">${esc(t('arc.launch'))}</button>
      <button class="btn" id="arc-restart" hidden>${esc(t('arc.restart'))}</button>
      <button class="btn danger" id="arc-remove" hidden>${esc(t('arc.remove'))}</button>
    </div>
    <label class="row"><input type="checkbox" id="arc-start" ${s.arcLaunchOnStart ? 'checked' : ''}> ${esc(t('arc.onStart'))}</label>
    <label class="row"><input type="checkbox" id="arc-auto" ${s.arcAutoUpdate !== false ? 'checked' : ''}> ${esc(t('arc.autoUpdate'))}</label>
    <label class="row">${esc(t('arc.args'))}
      <input class="input" id="arc-args" value="${esc(s.arcArgs || '')}" placeholder="-autologin" style="flex:1"></label>
    <div class="ov-howto small"><b>${esc(t('arc.howtoH'))}</b><ol>${['1', '2', '3'].map((n) => `<li>${t('arc.howto' + n)}</li>`).join('')}</ol></div>
    <p class="small muted">${esc(t('arc.legal'))} <a href="https://www.deltaconnected.com/arcdps/" target="_blank">deltaconnected.com/arcdps</a></p>
  </div>`;
}

/** v0.90 — carte « Tyria Companion dans le jeu » (extension Nexus). */
export function ingameCardHtml() {
  return `<div class="card stack" id="ig-card">
    <h2>${esc(t('ig.title'))}</h2>
    <p class="small">${esc(t('ig.about'))}</p>
    <p class="small" id="ig-state">…</p>
    <div class="ov-howto small"><b>${esc(t('ig.howtoH'))}</b><ol>${['1', '2', '3', '4'].map((n) => `<li>${t('ig.howto' + n)}</li>`).join('')}</ol></div>
  </div>`;
}

async function paintIngame(root, st) {
  const el = root.querySelector('#ig-state');
  if (!el) return;
  if (!st || !st.game) { el.innerHTML = `<span class="muted">${esc(t('arc.noDir'))}</span>`; return; }
  const yes = (ok, label) => `${ok ? '✔' : '✘'} ${esc(label)}`;
  el.innerHTML = [yes(st.nexus, t(st.nexus ? 'ig.nexusOk' : 'ig.nexusNo')), yes(st.ingame, t(st.ingame ? 'ig.addonOk' : 'ig.addonNo'))].join('<br>');
}

export function bindArcCard(root) {
  const $ = (id) => root.querySelector(id);
  if (!$('#arc-card')) return;
  let st = null;
  const busy = (on) => ['#arc-install', '#arc-launch', '#arc-restart', '#arc-remove', '#arc-pick'].forEach((id) => { $(id).disabled = on; });
  const paint = async () => {
    $('#arc-dir').textContent = st ? st.dir : t('arc.notFound');
    const own = st && st.installed && st.installed !== 'Nexus';
    const md5 = own ? await remoteMd5() : null;
    $('#arc-state').innerHTML = stateLine(st, md5) + (st && st.running ? ` · ${esc(t('arc.gameOpen'))}` : '');
    $('#arc-install').textContent = t(own ? 'arc.update' : 'arc.install');
    // jeu ouvert : première installation possible (active au prochain démarrage), mise à jour = redémarrage
    $('#arc-install').hidden = !st || !st.game || st.installed === 'Nexus' || (st.nexus && !st.installed) || st.blocked || (st.running && own);
    $('#arc-remove').hidden = !own || st.running;
    $('#arc-launch').hidden = !!(st && st.running);
    $('#arc-launch').disabled = !st || (!st.game && !st.steam);
    $('#arc-restart').hidden = !(st && st.running && (st.game || st.steam));
  };
  const refresh = async () => {
    st = await native.arcStatus(state.get('arcDir')).catch(() => null);
    if (st && !state.get('arcDir')) state.set('arcDir', st.dir);
    paint();
    paintIngame(root, st);
  };
  $('#arc-pick').addEventListener('click', async () => {
    const picked = await native.arcPickDir().catch(() => null);
    if (!picked) return;
    if (!picked.game) { toast(esc(t('arc.noGame')), 'error'); return; }
    state.set('arcDir', picked.dir);
    st = picked; paint(); paintIngame(root, st);
  });
  $('#arc-install').addEventListener('click', async () => {
    busy(true);
    $('#arc-state').textContent = t('arc.downloading');
    try {
      const running = st.running;
      st = await native.arcInstall(st.dir);
      toast(esc(t(running ? 'arc.installedNext' : 'arc.installedToast')), 'info', running ? 7000 : 3200);
    } catch (e) { toast(esc(String(e)), 'error', 6000); }
    busy(false); paint();
  });
  $('#arc-remove').addEventListener('click', async () => {
    if (!window.confirm(t('arc.removeConfirm'))) return;
    busy(true);
    try { st = await native.arcRemove(st.dir); toast(esc(t('arc.removed'))); } catch (e) { toast(esc(String(e)), 'error', 6000); }
    busy(false); paint();
  });
  $('#arc-launch').addEventListener('click', () => launch({ force: true }));
  $('#arc-restart').addEventListener('click', async () => {
    if (!window.confirm(t('arc.restartConfirm'))) return;
    busy(true);
    $('#arc-state').textContent = t('arc.restarting');
    const own = st.installed && st.installed !== 'Nexus';
    try {
      st = await native.arcRestart(st.dir, state.get('arcArgs') || '', own && state.get('arcAutoUpdate') !== false);
      toast(esc(t('arc.launched')));
    } catch (e) { toast(esc(String(e)), 'error', 7000); st = await native.arcStatus(st.dir).catch(() => st); }
    busy(false); paint();
  });
  $('#arc-start').addEventListener('change', (e) => state.set('arcLaunchOnStart', e.target.checked));
  $('#arc-auto').addEventListener('change', (e) => state.set('arcAutoUpdate', e.target.checked));
  $('#arc-args').addEventListener('change', (e) => state.set('arcArgs', e.target.value.trim()));
  refresh();
}

/** Met arcdps à jour (si l'appli l'a installé et que l'option est cochée) puis lance GW2. */
export async function launch({ force = false } = {}) {
  const st = await native.arcStatus(state.get('arcDir')).catch(() => null);
  if (!st || (!st.game && !st.steam)) { if (force) toast(esc(t('arc.noGame')), 'error'); return; }
  if (!state.get('arcDir')) state.set('arcDir', st.dir);
  if (st.running) { if (force) toast(esc(t('arc.alreadyRunning'))); return; }
  if (state.get('arcAutoUpdate') !== false && st.installed && st.installed !== 'Nexus') {
    const want = await remoteMd5();
    if (want && st.md5 !== want) {
      try { await native.arcInstall(st.dir); toast(esc(t('arc.updatedToast'))); } catch (e) { toast(`${esc(t('arc.updateFailed'))} (${esc(String(e))})`, 'error', 6000); }
    }
  }
  try {
    await native.arcLaunch(st.dir, state.get('arcArgs') || '');
    toast(esc(t(st.installed ? 'arc.launched' : 'arc.launchedNoArc')));
  } catch (e) { toast(`${esc(t('arc.launchFailed'))} (${esc(String(e))})`, 'error', 6000); }
}

export function initArc() {
  if (!native.canOverlay || !state.get('arcLaunchOnStart')) return;
  setTimeout(() => launch(), 1500);
}
