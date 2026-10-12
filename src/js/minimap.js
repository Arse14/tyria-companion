// Mini-carte dynamique (v0.85) : les mêmes tuiles que la carte de l'appli (continent Tyrie, étage 1),
// déplaçable à la souris ou au doigt, zoom molette / boutons, repères (lieu, point de passage).
// Utilisée dans les fiches de l'Armurerie ; le bouton « grande carte » ouvre la carte de l'appli au même endroit.

import { esc } from './util.js';
import { t } from './i18n.js';
import { CONTINENT, FLOOR } from './mapdata.js';

const TILE = 256, NATIVE_ZOOM = 7, S_MAX = 1;

/**
 * @param {HTMLElement} el  conteneur (sa largeur est prise ; hauteur fixée par la CSS .mmap)
 * @param {{ rect?: number[][], center: number[], marks: { x, y, kind: 'place'|'wp', label }[], onOpen?: () => void }} o
 */
export function miniMap(el, o) {
  el.classList.add('mmap');
  el.innerHTML = `<div class="mmap-stage"><div class="mmap-tiles"></div><div class="mmap-marks"></div></div>
    <div class="mmap-ctrl"><button type="button" data-z="1" aria-label="${esc(t('map.zoomIn'))}">+</button><button type="button" data-z="-1" aria-label="${esc(t('map.zoomOut'))}">−</button>
    ${o.onOpen ? `<button type="button" data-open title="${esc(t('lgx.map.big'))}" aria-label="${esc(t('lgx.map.big'))}">⤢</button>` : ''}</div>`;
  const tilesEl = el.querySelector('.mmap-tiles'), marksEl = el.querySelector('.mmap-marks');
  let W = el.clientWidth || 320, H = el.clientHeight || 220;
  // Échelle initiale : la carte entière (rect) ou ~1 500 unités autour du lieu, bornée au zoom natif
  const span = o.rect ? Math.max((o.rect[1][0] - o.rect[0][0]) / W, (o.rect[1][1] - o.rect[0][1]) / H) * 1.1 : 1500 / Math.min(W, H);
  let s = Math.min(S_MAX, 1 / span);
  const S_MIN = 1 / 64;
  let cx = o.center[0], cy = o.center[1];
  const tiles = new Map();
  let tz = -1;
  const toPx = (x, y) => [(x - cx) * s + W / 2, (y - cy) * s + H / 2];
  function render() {
    const z = Math.max(0, Math.min(NATIVE_ZOOM, Math.ceil(NATIVE_ZOOM + Math.log2(s * (window.devicePixelRatio || 1)))));
    if (z !== tz) { tiles.forEach((im) => im.remove()); tiles.clear(); tz = z; }
    const u = TILE * 2 ** (NATIVE_ZOOM - z);
    const x0 = cx - W / 2 / s, y0 = cy - H / 2 / s, x1 = cx + W / 2 / s, y1 = cy + H / 2 / s;
    const need = new Set();
    for (let x = Math.floor(x0 / u); x <= Math.floor(x1 / u); x++) {
      for (let y = Math.floor(y0 / u); y <= Math.floor(y1 / u); y++) {
        if (x < 0 || y < 0) continue;
        const k = `${z}/${x}/${y}`; need.add(k);
        let im = tiles.get(k);
        if (!im) { im = new Image(); im.alt = ''; im.draggable = false; im.className = 'tile'; im.onerror = () => { im.style.visibility = 'hidden'; }; im.src = `https://tiles.guildwars2.com/${CONTINENT}/${FLOOR}/${z}/${x}/${y}.jpg`; tilesEl.appendChild(im); tiles.set(k, im); }
        const [px, py] = toPx(x * u, y * u);
        im.style.cssText = `left:${px}px;top:${py}px;width:${u * s + 1}px;height:${u * s + 1}px`;
      }
    }
    tiles.forEach((im, k) => { if (!need.has(k)) { im.remove(); tiles.delete(k); } });
    marksEl.innerHTML = o.marks.map((m) => { const [px, py] = toPx(m.x, m.y); return `<span class="mmap-mk ${m.kind}" style="left:${px}px;top:${py}px" title="${esc(m.label)}"><i></i><b>${esc(m.label)}</b></span>`; }).join('');
  }
  const zoom = (f, px = W / 2, py = H / 2) => {
    const ns = Math.min(S_MAX, Math.max(S_MIN, s * f));
    // le point sous le curseur reste immobile
    cx += (px - W / 2) / s - (px - W / 2) / ns; cy += (py - H / 2) / s - (py - H / 2) / ns;
    s = ns; render();
  };
  el.querySelector('.mmap-ctrl').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.open !== undefined) { o.onOpen?.(); return; }
    zoom(Number(b.dataset.z) > 0 ? 1.6 : 1 / 1.6);
  });
  el.addEventListener('wheel', (e) => { e.preventDefault(); const r = el.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  // Glisser (souris, doigt)
  let drag = null;
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.mmap-ctrl')) return;
    drag = { x: e.clientX, y: e.clientY, cx, cy }; el.setPointerCapture(e.pointerId); el.classList.add('dragging');
  });
  el.addEventListener('pointermove', (e) => { if (!drag) return; cx = drag.cx - (e.clientX - drag.x) / s; cy = drag.cy - (e.clientY - drag.y) / s; render(); });
  const end = () => { drag = null; el.classList.remove('dragging'); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  const ro = new ResizeObserver(() => { if (!el.isConnected) { ro.disconnect(); return; } const w = el.clientWidth, h = el.clientHeight; if (w && h && (w !== W || h !== H)) { W = w; H = h; render(); } });
  ro.observe(el);
  render();
  return { destroy: () => ro.disconnect() };
}
