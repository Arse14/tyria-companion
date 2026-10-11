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

export function bindArcCard(root) {
  const $ = (id) => root.querySelector(id);
  if (!$('#arc-card')) return;
  let st = null;
  const busy = (on) => ['#arc-install', '#arc-launch', '#arc-remove', '#arc-pick'].forEach((id) => { $(id).disabled = on; });
  const paint = async () => {
    $('#arc-dir').textContent = st ? st.dir : t('arc.notFound');
    $('#arc-state').innerHTML = stateLine(st, st && st.installed && st.installed !== 'Nexus' ? await remoteMd5() : null);
    const own = st && st.installed && st.installed !== 'Nexus';
    $('#arc-install').textContent = t(own ? 'arc.update' : 'arc.install');
    $('#arc-install').hidden = !st || !st.game || st.installed === 'Nexus' || (st.nexus && !st.installed) || st.blocked;
    $('#arc-remove').hidden = !own;
    $('#arc-launch').disabled = !st || (!st.game && !st.steam);
  };
  const refresh = async () => {
    st = await native.arcStatus(state.get('arcDir')).catch(() => null);
    if (st && !state.get('arcDir')) state.set('arcDir', st.dir);
    paint();
  };
  $('#arc-pick').addEventListener('click', async () => {
    const picked = await native.arcPickDir().catch(() => null);
    if (!picked) return;
    if (!picked.game) { toast(esc(t('arc.noGame')), 'error'); return; }
    state.set('arcDir', picked.dir);
    st = picked; paint();
  });
  $('#arc-install').addEventListener('click', async () => {
    busy(true);
    $('#arc-state').textContent = t('arc.downloading');
    try { st = await native.arcInstall(st.dir); toast(esc(t('arc.installedToast'))); } catch (e) { toast(esc(String(e)), 'error', 6000); }
    busy(false); paint();
  });
  $('#arc-remove').addEventListener('click', async () => {
    if (!window.confirm(t('arc.removeConfirm'))) return;
    busy(true);
    try { st = await native.arcRemove(st.dir); toast(esc(t('arc.removed'))); } catch (e) { toast(esc(String(e)), 'error', 6000); }
    busy(false); paint();
  });
  $('#arc-launch').addEventListener('click', () => launch({ force: true }));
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
