// v0.92 — Contour « papier déchiré » de la fenêtre (section Guild Wars 2, css/frame.css).
// Actif dans l'appli de bureau (fenêtre normale ou mode en jeu) et dans la fenêtre de l'extension Nexus,
// sauf avec le thème sobre ou « Effets aquarelle » désactivé. La fenêtre perd alors son cadre (Windows ou ImGui)
// et l'appli affiche sa propre barre de titre : déplacer, réduire, agrandir, fermer.

import * as state from './state.js';
import * as native from './native.js';
import { t } from './i18n.js';
import { esc } from './util.js';

const root = document.documentElement;
let sent = null; // dernier état transmis à la partie native
let maxTimer = null;

/** Le contour s'applique-t-il ? */
function wanted() {
  return document.body.dataset.game === 'gw2' && !state.get('sobre') && state.get('fx') !== false && (native.canOverlay || native.inGame);
}

function renderBar(show) {
  let bar = document.getElementById('tc-bar');
  if (!show) { if (bar) bar.remove(); return; }
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'tc-bar';
    document.body.prepend(bar);
    bindBar(bar);
  }
  const btn = (k, label, title) => `<button type="button" data-tcb="${k}" title="${esc(title)}" aria-label="${esc(title)}">${label}</button>`;
  bar.innerHTML = `<span class="tcb-title" title="${esc(t('overlay.drag'))}">Tyria Companion<i>Guild Wars 2</i></span>`
    + (native.inGame ? '' : btn('min', '—', t('frame.min')) + btn('max', '☐', t('frame.max')))
    + btn('close', '✕', t('frame.close'));
}

function bindBar(bar) {
  bar.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button')) return;
    if (native.inGame) native.ingameDrag();
    else native.startDrag().catch(() => {});
  });
  bar.addEventListener('dblclick', (e) => {
    if (!native.inGame && !e.target.closest('button')) native.windowCtl('maximize').then(syncMax).catch(() => {});
  });
  bar.addEventListener('click', (e) => {
    const k = e.target.closest('[data-tcb]')?.dataset.tcb;
    if (k === 'close') { if (native.inGame) native.closeIngame(); else native.windowCtl('close').catch(() => {}); }
    else if (k === 'min') native.windowCtl('minimize').catch(() => {});
    else if (k === 'max') native.windowCtl('maximize').then(syncMax).catch(() => {});
  });
}

/** Poignées de redimensionnement dans la marge transparente (fenêtre normale sans cadre). */
function renderGrips() {
  if (document.getElementById('tc-grips')) return;
  const g = document.createElement('div');
  g.id = 'tc-grips';
  g.innerHTML = ['North', 'South', 'West', 'East', 'NorthWest', 'NorthEast', 'SouthWest', 'SouthEast'].map((d) => `<i data-d="${d}"></i>`).join('');
  g.addEventListener('pointerdown', (e) => {
    const d = e.target.dataset?.d;
    if (e.button === 0 && d) native.startResize(d).catch(() => {});
  });
  root.appendChild(g); // hors de body : la feuille (masque) ne les couvre pas
}

/** Fenêtre agrandie : le contour s'efface, l'appli remplit l'écran. */
async function syncMax() {
  if (!root.classList.contains('tc-desk')) { root.classList.remove('tc-max'); return; }
  const s = await native.windowCtl('state').catch(() => null);
  root.classList.toggle('tc-max', !!(s && s.maximized));
}

export function updateFrame() {
  if (!document.body.dataset.game) return; // pas encore de page affichée (démarrage)
  const on = wanted();
  const overlay = !!state.get('overlay');
  const desk = on && native.canOverlay && !overlay;
  root.classList.toggle('tc-frame', on);
  root.classList.toggle('tc-desk', desk);
  renderBar(on && !overlay); // en mode en jeu, la barre existante (#ov-bar) prend le style du papier
  if (desk) renderGrips();
  const light = root.dataset.theme === 'light';
  const key = `${on}|${overlay}|${native.inGame && light}`;
  if (key === sent) return;
  sent = key;
  if (native.inGame) native.setIngameFrame(on, light);
  else if (native.canOverlay) native.setFrame(on, overlay).catch(() => {}).then(syncMax);
}

export function initFrame() {
  if (!native.canOverlay && !native.inGame) return;
  state.onChange((k) => {
    if (k === 'lang' && document.getElementById('tc-bar')) renderBar(true);
    if (k === '*') updateFrame(); // le changement de mode en jeu appelle updateFrame après la partie native
  });
  window.addEventListener('resize', () => { clearTimeout(maxTimer); maxTimer = setTimeout(syncMax, 150); });
  updateFrame();
}
