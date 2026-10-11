// Mode en jeu (v0.86) : l'appli en colonne par-dessus Guild Wars 2.
// Fenêtre sans bordure, toujours au premier plan, hors barre des tâches ; barre du haut pour la déplacer,
// régler la transparence, rendre la souris « traversante » (les clics vont au jeu) et revenir en fenêtre normale.
// Alt+G (réglable) affiche / cache la fenêtre, Alt+Shift+G (réglable) bascule la souris traversante.
// Le jeu doit être en « plein écran fenêtré » : en plein écran exclusif, Windows ne dessine rien par-dessus.

import * as state from './state.js';
import * as native from './native.js';
import { t } from './i18n.js';
import { esc } from './util.js';
import { toast } from './ui.js';

let pass = false;
let saveTimer = null;

const bar = () => document.getElementById('ov-bar');

function renderBar() {
  let el = bar();
  if (!el) {
    el = document.createElement('div');
    el.id = 'ov-bar';
    document.body.prepend(el);
    const grip = document.createElement('div');
    grip.id = 'ov-grip';
    grip.title = t('overlay.resize');
    document.body.appendChild(grip);
    bindBar(el, grip);
  }
  const op = state.get('opacity');
  el.innerHTML = `<span class="ov-title" title="${esc(t('overlay.drag'))}">⠿ ${esc(t('overlay.title'))}</span>
    <label class="ov-op" title="${esc(t('settings.transparency'))}">◐<input type="range" min="0.2" max="1" step="0.05" value="${op}" data-ov-op></label>
    <button type="button" class="ov-btn" data-ov-pass title="${esc(t('overlay.passHint', { key: state.get('passShortcut') }))}">🖱</button>
    <button type="button" class="ov-btn" data-ov-hide title="${esc(t('overlay.hideHint', { key: state.get('shortcut') }))}">—</button>
    <button type="button" class="ov-btn" data-ov-exit title="${esc(t('overlay.exit'))}">✕</button>
    <div class="ov-passnote">${esc(t('overlay.passBar', { key: state.get('passShortcut') }))}</div>`;
}

function bindBar(el, grip) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button, input, label')) return;
    native.startDrag().catch(() => {});
  });
  el.addEventListener('input', (e) => { if (e.target.matches('[data-ov-op]')) state.set('opacity', Number(e.target.value)); });
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-ov-pass]')) setPass(true);
    else if (e.target.closest('[data-ov-exit]')) setOverlay(false);
    else if (e.target.closest('[data-ov-hide]')) native.hideWindow().catch(() => {});
  });
  // Poignée en bas à droite : redimensionner (la fenêtre n'a plus de bordure)
  let start = null;
  grip.addEventListener('pointerdown', (e) => {
    start = { x: e.screenX, y: e.screenY, w: window.innerWidth, h: window.innerHeight };
    grip.setPointerCapture(e.pointerId);
  });
  grip.addEventListener('pointermove', (e) => {
    if (!start) return;
    native.setWindowSize(start.w + e.screenX - start.x, start.h + e.screenY - start.y).catch(() => {});
  });
  const end = () => { if (start) { start = null; rememberSoon(); } };
  grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
}

async function rememberGeom() {
  if (!state.get('overlay')) return;
  const g = await native.getGeometry().catch(() => null);
  if (g) state.set('overlayGeom', g);
}
function rememberSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(rememberGeom, 600); }

async function setPass(on) {
  if (!state.get('overlay')) return;
  pass = on;
  document.body.classList.toggle('ov-pass', on);
  await native.setClickThrough(on).catch(() => {});
}

export async function setOverlay(on) {
  if (!native.canOverlay) return;
  if (on === !!state.get('overlay') && document.body.classList.contains('overlay') === on) return;
  if (on) {
    const g = await native.getGeometry().catch(() => null);
    if (g && !document.body.classList.contains('overlay')) state.set('normalGeom', g);
  } else {
    await rememberGeom();
    pass = false;
    document.body.classList.remove('ov-pass');
  }
  state.set('overlay', on);
  document.body.classList.toggle('overlay', on);
  if (on) renderBar();
  try {
    await native.setOverlay(on, !!state.get('onTop'), on ? state.get('overlayGeom') : state.get('normalGeom'));
  } catch (e) {
    toast(`${esc(t('overlay.error'))} (${esc(String(e))})`, 'error');
  }
  if (on) toast(esc(t('overlay.onToast', { key: state.get('shortcut'), pass: state.get('passShortcut') })));
}

export function initOverlay() {
  const btn = document.getElementById('btn-overlay');
  if (!native.canOverlay) { if (btn) btn.hidden = true; return; }
  if (btn) {
    btn.title = btn.ariaLabel = t('overlay.enter');
    btn.addEventListener('click', () => setOverlay(!state.get('overlay')));
  }
  native.onOverlayPass(() => setPass(!pass));
  if (state.get('passShortcut') && state.get('passShortcut') !== 'Alt+Shift+G') native.setPassShortcut(state.get('passShortcut')).catch(() => {});
  window.addEventListener('resize', () => { if (state.get('overlay')) rememberSoon(); });
  // la position n'est connue qu'en la demandant : relevée régulièrement tant que le mode est actif
  setInterval(() => { if (state.get('overlay') && !pass) rememberGeom(); }, 5000);
  state.onChange((k) => { if ((k === 'opacity' || k === 'lang' || k === 'shortcut' || k === 'passShortcut') && state.get('overlay')) renderBar(); });
  if (state.get('overlay')) {
    document.body.classList.add('overlay');
    renderBar();
    native.setOverlay(true, !!state.get('onTop'), state.get('overlayGeom')).catch(() => {});
  }
}
