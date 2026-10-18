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
import { updateFrame } from './frame.js';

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
    <button type="button" class="ov-btn" data-ov-arc title="${esc(t('arc.overlayBtn'))}">DPS</button>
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
    if (e.target.closest('[data-ov-arc]')) openArcCard();
    else if (e.target.closest('[data-ov-pass]')) setPass(true);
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

/** Bouton « DPS » de la barre (v0.88) : Réglages, carte du compteur DPS (arcdps). */
function openArcCard() {
  if (!/^#\/settings/.test(location.hash)) location.hash = '#/settings';
  let n = 0;
  const tick = () => { const c = document.getElementById('arc-card'); if (c) c.scrollIntoView({ block: 'start' }); else if (++n < 40) setTimeout(tick, 50); };
  tick();
}

async function rememberGeom() {
  if (!state.get('overlay')) return;
  const g = await native.getGeometry().catch(() => null);
  // v0.92 — géométrie réécrite seulement si elle a changé
  if (g && JSON.stringify(g) !== JSON.stringify(state.get('overlayGeom'))) state.set('overlayGeom', g);
}
function rememberSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(rememberGeom, 600); }

async function setPass(on) {
  if (!state.get('overlay')) return;
  pass = on;
  document.body.classList.toggle('ov-pass', on);
  await native.setClickThrough(on).catch(() => {});
}

/** Colonne par défaut dans la zone de jeu (pixels physiques) : contre le bord droit, sous la barre du haut. */
function geomIn(rect) {
  const [x, y, w, h] = rect;
  const sf = window.devicePixelRatio || 1;
  const saved = state.get('overlayGeom');
  if (saved) {
    const cx = saved[0] + saved[2] / 2, cy = saved[1] + saved[3] / 2;
    if (cx > x && cx < x + w && cy > y && cy < y + h) return saved; // déjà placée dans le jeu : on la reprend
  }
  const gw = Math.round(Math.min(460 * sf, w * 0.45)), gh = Math.round(Math.max(360 * sf, Math.min(760 * sf, h - 180 * sf)));
  return [x + w - gw - Math.round(24 * sf), y + Math.round(90 * sf), gw, gh];
}

/** Clic sur l'icône du jeu : cache l'appli si elle est ouverte en jeu, sinon l'ouvre dans la zone de jeu. */
async function fromPin([visible, rect]) {
  if (visible && state.get('overlay')) { native.hideWindow().catch(() => {}); return; }
  if (rect) state.set('overlayGeom', geomIn(rect));
  if (state.get('overlay')) {
    await native.setOverlay(true, !!state.get('onTop'), state.get('overlayGeom')).catch(() => {});
    renderBar();
  } else await setOverlay(true, { quiet: true });
}

export async function setOverlay(on, { quiet = false } = {}) {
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
  updateFrame(); // v0.92 : cadre et contour selon le nouveau mode (après la partie native)
  if (on && !quiet) toast(esc(t('overlay.onToast', { key: state.get('shortcut'), pass: state.get('passShortcut') })));
}

/** v0.95.1 — « Remettre la fenêtre à sa place » : oublie la position retenue, taille et place par défaut,
 *  transparence remise à zéro. */
export async function resetWindow() {
  state.set('overlayGeom', null);
  state.set('normalGeom', null);
  state.set('opacity', 1);
  await native.setOverlay(!!state.get('overlay'), !!state.get('onTop'), null).catch(() => {});
  if (state.get('overlay')) renderBar();
  updateFrame();
}

export function applyPin() {
  const [x, y] = state.get('pinOffset') || [340, 4];
  native.setPinConfig(state.get('pinIcon') !== false, x, y).catch(() => {});
}

export function initOverlay() {
  const btn = document.getElementById('btn-overlay');
  if (!native.canOverlay) { if (btn) btn.hidden = true; return; }
  if (btn) {
    btn.title = btn.ariaLabel = t('overlay.enter');
    btn.addEventListener('click', () => setOverlay(!state.get('overlay')));
  }
  native.onOverlayPass(() => setPass(!pass));
  native.onNative('pin-click', (p) => fromPin(p || [false, null]));
  native.onNative('pin-offset', (off) => { if (Array.isArray(off)) state.set('pinOffset', off.map((v) => Math.round(v))); });
  applyPin();
  if (state.get('passShortcut') && state.get('passShortcut') !== 'Alt+Shift+G') native.setPassShortcut(state.get('passShortcut')).catch(() => {});
  window.addEventListener('resize', () => { if (state.get('overlay')) rememberSoon(); });
  // la position n'est connue qu'en la demandant : relevée régulièrement tant que le mode est actif
  setInterval(() => { if (state.get('overlay') && !pass) rememberGeom(); }, 5000);
  state.onChange((k) => { if ((k === 'opacity' || k === 'lang' || k === 'shortcut' || k === 'passShortcut') && state.get('overlay')) renderBar(); });
  if (state.get('overlay')) {
    document.body.classList.add('overlay');
    renderBar();
    native.setOverlay(true, !!state.get('onTop'), state.get('overlayGeom')).catch(() => {}).then(updateFrame);
  }
}
