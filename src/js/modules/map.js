// Module 4.2 — Carte interactive (CAR-01 à CAR-06).
// Moteur de tuiles maison (aucune dépendance) : tuiles officielles tiles.guildwars2.com,
// coordonnées "continent" de l'API, zoom par paliers entiers, glisser-déplacer, bornes du monde.

import * as state from '../state.js';
import { t } from '../i18n.js';
import { esc, debounce } from '../util.js';
import { floor, continentInfo, CONTINENT, FLOOR } from '../mapdata.js';
import { loading, errorBox, copyWithToast } from '../ui.js';

const TILE = 256;
const LAYERS = ['waypoint', 'landmark', 'vista', 'task', 'skill', 'mastery'];
const MASTERY_COLORS = {
  Tyria: '#c9a227', Maguuma: '#2f855a', Desert: '#b0409b', Tundra: '#3182ce',
  Jade: '#0f9c8c', Sky: '#c0392b', Wild: '#d9772b', Magic: '#159a74',
};
const ICONS = { waypoint: '⛯', landmark: '', vista: '', task: '♥', skill: '✦', mastery: '' };

export async function mount(root) {
  root.innerHTML = loading(t('map.loading'));
  let info, fl;
  try {
    [info, fl] = await Promise.all([continentInfo(), floor()]);
  } catch (e) {
    root.innerHTML = errorBox(e) + `<p class="muted">${esc(t('map.needNetwork'))}</p>`;
    return;
  }

  const [W0, H0] = info.continent_dims;
  const minZ = info.min_zoom, maxZ = info.max_zoom;

  // ---------------- extraction des marqueurs
  const points = [];
  const mapsList = [];
  const regions = [];
  Object.values(fl.regions || {}).forEach((r) => {
    const rMaps = [];
    Object.values(r.maps || {}).forEach((m) => {
      if (!m.name) return;
      const rect = m.continent_rect;
      const center = m.label_coord || [(rect[0][0] + rect[1][0]) / 2, (rect[0][1] + rect[1][1]) / 2];
      const entry = { id: m.id, name: m.name, rect, center, levels: `${m.min_level}–${m.max_level}`, region: r.name };
      rMaps.push(entry); mapsList.push(entry);
      Object.values(m.points_of_interest || {}).forEach((p) => {
        if (!p.coord) return;
        const type = p.type === 'waypoint' ? 'waypoint' : p.type === 'vista' ? 'vista' : 'landmark';
        points.push({ type, x: p.coord[0], y: p.coord[1], name: p.name || t(`map.layer.${type}`), code: p.chat_link, map: m.name });
      });
      Object.values(m.tasks || {}).forEach((tk) => points.push({ type: 'task', x: tk.coord[0], y: tk.coord[1], name: tk.objective, sub: `${t('map.level')} ${tk.level}`, code: tk.chat_link, map: m.name }));
      (m.skill_challenges || []).forEach((s) => s.coord && points.push({ type: 'skill', x: s.coord[0], y: s.coord[1], name: t('map.layer.skill'), map: m.name }));
      (m.mastery_points || []).forEach((mp) => mp.coord && points.push({ type: 'mastery', x: mp.coord[0], y: mp.coord[1], name: `${t('map.layer.mastery')} (${mp.region})`, color: MASTERY_COLORS[mp.region] || '#888', map: m.name }));
    });
    if (rMaps.length) {
      rMaps.sort((a, b) => a.name.localeCompare(b.name));
      regions.push({ name: r.name, maps: rMaps, label: r.label_coord || rMaps[0].center });
    }
  });
  regions.sort((a, b) => a.name.localeCompare(b.name));
  const counts = Object.fromEntries(LAYERS.map((l) => [l, points.filter((p) => p.type === l).length]));

  // ---------------- gabarit
  root.innerHTML = `
    <div class="map-wrap">
      <div class="map-side card stack">
        <input class="input" id="mp-search" type="search" placeholder="${esc(t('map.search'))}" style="width:100%" autocomplete="off">
        <div id="mp-results"></div>
        <div>
          <h3>${esc(t('map.layers'))}</h3>
          <div class="layer-list">${LAYERS.map((l) => `
            <label><input type="checkbox" data-layer="${l}" ${state.get('mapLayers')[l] !== false ? 'checked' : ''}> ${esc(t(`map.layer.${l}`))} <span class="muted small">(${counts[l]})</span></label>`).join('')}
            <label title="${esc(t('map.extraNote'))}"><input type="checkbox" disabled> ${esc(t('map.layer.extra'))} <span class="muted small">(${esc(t('map.toProvide'))})</span></label>
          </div>
          <p class="small muted">${esc(t('map.zoomHint'))}</p>
        </div>
        <div>
          <h3>${esc(t('map.regions'))}</h3>
          <div class="region-list">${regions.map((r, i) => `
            <details><summary>${esc(r.name)} <span class="muted small">(${r.maps.length})</span></summary>
              ${r.maps.map((m) => `<a data-map="${m.id}">${esc(m.name)} <span class="small">${esc(m.levels)}</span></a>`).join('')}
            </details>`).join('')}</div>
        </div>
      </div>
      <div class="map-box" id="mp-box" tabindex="0" aria-label="${esc(t('nav.map'))}">
        <div class="map-layer" id="mp-tiles"></div>
        <div class="map-layer" id="mp-labels"></div>
        <div class="map-layer" id="mp-marks"></div>
        <div class="map-ctrl">
          <button id="mp-in" title="${esc(t('map.zoomIn'))}">+</button>
          <button id="mp-out" title="${esc(t('map.zoomOut'))}">−</button>
          <button id="mp-home" title="${esc(t('map.home'))}">⌂</button>
        </div>
        <svg class="compass" width="54" height="54" viewBox="-27 -27 54 54" aria-hidden="true">
          <circle r="24" fill="#121316cc" stroke="#d4af37" stroke-width="1.5"/>
          <path d="M0-20 L5 0 L0 -3 L-5 0Z" fill="#d4af37"/><path d="M0 20 L5 0 L0 3 L-5 0Z" fill="#888"/>
          <text y="-9" x="0" font-size="7" fill="#fff" text-anchor="middle" dy="-8">N</text>
        </svg>
        <div class="map-coords" id="mp-coords"></div>
      </div>
    </div>`;

  const box = root.querySelector('#mp-box');
  const tilesEl = root.querySelector('#mp-tiles');
  const labelsEl = root.querySelector('#mp-labels');
  const marksEl = root.querySelector('#mp-marks');
  const tileEls = new Map();

  // ---------------- état de la vue
  let W = box.clientWidth || 800, H = box.clientHeight || 600;
  const view = { z: minZ, cx: W0 / 2, cy: H0 / 2 };
  const scale = () => 2 ** (view.z - maxZ); // pixels écran par unité continent

  function fit(rect, extraZoom = 0) {
    const [x0, y0] = rect[0], [x1, y1] = rect[1];
    const need = Math.max((x1 - x0) / W, (y1 - y0) / H);
    view.z = Math.max(minZ, Math.min(maxZ, Math.floor(maxZ - Math.log2(Math.max(need, 1e-9))) + extraZoom));
    view.cx = (x0 + x1) / 2; view.cy = (y0 + y1) / 2;
    clamp(); render();
  }
  // Bornes strictes (CAR-02) : impossible de sortir du monde
  function clamp() {
    const s = scale();
    const hw = W / 2 / s, hh = H / 2 / s;
    view.cx = W0 <= 2 * hw ? W0 / 2 : Math.min(W0 - hw, Math.max(hw, view.cx));
    view.cy = H0 <= 2 * hh ? H0 / 2 : Math.min(H0 - hh, Math.max(hh, view.cy));
  }
  const toScreen = (x, y) => { const s = scale(); return [(x - view.cx) * s + W / 2, (y - view.cy) * s + H / 2]; };
  const toWorld = (px, py) => { const s = scale(); return [(px - W / 2) / s + view.cx, (py - H / 2) / s + view.cy]; };

  // ---------------- rendu
  let raf = 0;
  function render() { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
  function draw() {
    const s = scale();
    const unitsPerTile = TILE / s;
    const [wx0, wy0] = toWorld(0, 0), [wx1, wy1] = toWorld(W, H);
    const tx0 = Math.max(0, Math.floor(wx0 / unitsPerTile)), ty0 = Math.max(0, Math.floor(wy0 / unitsPerTile));
    const tx1 = Math.min(Math.ceil(W0 / unitsPerTile) - 1, Math.floor(wx1 / unitsPerTile));
    const ty1 = Math.min(Math.ceil(H0 / unitsPerTile) - 1, Math.floor(wy1 / unitsPerTile));
    const needed = new Set();
    for (let tx = tx0; tx <= tx1; tx++) {
      for (let ty = ty0; ty <= ty1; ty++) {
        const key = `${view.z}/${tx}/${ty}`;
        needed.add(key);
        let img = tileEls.get(key);
        if (!img) {
          img = new Image();
          img.className = 'tile';
          img.alt = '';
          img.onerror = () => { img.style.visibility = 'hidden'; };
          img.src = `https://tiles.guildwars2.com/${CONTINENT}/${FLOOR}/${view.z}/${tx}/${ty}.jpg`;
          tilesEl.appendChild(img);
          tileEls.set(key, img);
        }
        const [sx, sy] = toScreen(tx * unitsPerTile, ty * unitsPerTile);
        img.style.left = `${Math.round(sx)}px`; img.style.top = `${Math.round(sy)}px`;
      }
    }
    tileEls.forEach((img, key) => { if (!needed.has(key)) { img.remove(); tileEls.delete(key); } });

    // Libellés : régions quand on est loin, cartes à mi-distance (CAR-03)
    const depth = maxZ - view.z;
    let labels = '';
    if (depth >= 4) regions.forEach((r) => { const [x, y] = toScreen(r.label[0], r.label[1]); if (x > -200 && x < W + 200 && y > -50 && y < H + 50) labels += `<div class="map-label region" style="left:${x}px;top:${y}px">${esc(r.name)}</div>`; });
    else if (depth >= 2) mapsList.forEach((m) => { const [x, y] = toScreen(m.center[0], m.center[1]); if (x > -150 && x < W + 150 && y > -30 && y < H + 30) labels += `<div class="map-label map" style="left:${x}px;top:${y}px">${esc(m.name)}</div>`; });
    labelsEl.innerHTML = labels;

    // Marqueurs (seulement à partir d'un zoom suffisant, sinon trop nombreux)
    const on = state.get('mapLayers');
    let marks = '';
    if (depth <= 3) {
      const margin = 20 / s;
      points.forEach((p, i) => {
        if (on[p.type] === false) return;
        if (p.x < wx0 - margin || p.x > wx1 + margin || p.y < wy0 - margin || p.y > wy1 + margin) return;
        if (depth === 3 && p.type !== 'waypoint') return; // de loin : points de passage seulement
        const [x, y] = toScreen(p.x, p.y);
        marks += `<div class="mk ${p.type}" data-i="${i}" style="left:${x}px;top:${y}px;${p.color ? `background:${p.color}` : ''}" title="${esc(p.name)}">${ICONS[p.type] || ''}</div>`;
      });
    }
    marksEl.innerHTML = marks + (popup ? popupHtml() : '');
  }

  // ---------------- info-bulle (CAR-05)
  let popup = null;
  function popupHtml() {
    const p = points[popup];
    const [x, y] = toScreen(p.x, p.y);
    return `<div class="map-pop" style="left:${x}px;top:${y}px">
      <div><b>${esc(p.name)}</b></div>
      <div class="small muted">${esc(t(`map.layer.${p.type}`))} · ${esc(p.map)}${p.sub ? ` · ${esc(p.sub)}` : ''}</div>
      ${p.code ? `<div class="row" style="margin-top:6px"><code class="small">${esc(p.code)}</code><button class="btn" data-copycode="${esc(p.code)}">📋 ${esc(t('common.copy'))}</button></div>` : ''}
    </div>`;
  }
  marksEl.addEventListener('pointerdown', (ev) => { if (ev.target.closest('.mk, .map-pop')) ev.stopPropagation(); });
  marksEl.addEventListener('click', (ev) => {
    const c = ev.target.closest('[data-copycode]');
    if (c) { copyWithToast(c.dataset.copycode, points[popup]?.name || ''); return; }
    const mk = ev.target.closest('.mk');
    if (mk) { popup = Number(mk.dataset.i); render(); }
  });

  // ---------------- interactions (CAR-01)
  let drag = null;
  box.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    drag = { x: ev.clientX, y: ev.clientY, cx: view.cx, cy: view.cy, moved: false };
    box.setPointerCapture(ev.pointerId);
    box.classList.add('dragging');
  });
  box.addEventListener('pointermove', (ev) => {
    const r = box.getBoundingClientRect();
    const [wx, wy] = toWorld(ev.clientX - r.left, ev.clientY - r.top);
    root.querySelector('#mp-coords').textContent = `${Math.round(wx)}, ${Math.round(wy)} · z${view.z}`;
    if (!drag) return;
    const s = scale();
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    view.cx = drag.cx - dx / s; view.cy = drag.cy - dy / s;
    clamp(); render();
  });
  const endDrag = () => {
    if (drag && !drag.moved && popup !== null) { popup = null; render(); }
    drag = null; box.classList.remove('dragging');
  };
  box.addEventListener('pointerup', endDrag);
  box.addEventListener('pointercancel', endDrag);

  function zoomAt(dz, px = W / 2, py = H / 2) {
    const nz = Math.max(minZ, Math.min(maxZ, view.z + dz));
    if (nz === view.z) return;
    const [ux, uy] = toWorld(px, py);
    view.z = nz;
    const s = scale();
    view.cx = ux - (px - W / 2) / s; view.cy = uy - (py - H / 2) / s;
    clamp(); render();
  }
  box.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const r = box.getBoundingClientRect();
    zoomAt(ev.deltaY < 0 ? 1 : -1, ev.clientX - r.left, ev.clientY - r.top);
  }, { passive: false });
  box.addEventListener('dblclick', (ev) => { const r = box.getBoundingClientRect(); zoomAt(1, ev.clientX - r.left, ev.clientY - r.top); });
  box.addEventListener('keydown', (ev) => {
    const step = 120 / scale();
    const k = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[ev.key];
    if (k) { view.cx += k[0]; view.cy += k[1]; clamp(); render(); ev.preventDefault(); }
    if (ev.key === '+' || ev.key === '=') zoomAt(1);
    if (ev.key === '-') zoomAt(-1);
  });
  root.querySelector('#mp-in').addEventListener('click', () => zoomAt(1));
  root.querySelector('#mp-out').addEventListener('click', () => zoomAt(-1));
  const home = () => fit([[0, 0], [W0, H0]]);
  root.querySelector('#mp-home').addEventListener('click', home);
  ['pointerdown', 'dblclick', 'wheel'].forEach((evt) => root.querySelector('.map-ctrl').addEventListener(evt, (e) => e.stopPropagation()));

  // ---------------- panneau latéral
  root.querySelectorAll('[data-layer]').forEach((cb) => cb.addEventListener('change', () => {
    state.set('mapLayers', { ...state.get('mapLayers'), [cb.dataset.layer]: cb.checked });
    render();
  }));
  root.querySelector('.map-side').addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-map]');
    if (a) { const m = mapsList.find((x) => x.id === Number(a.dataset.map)); if (m) fit(m.rect); }
    const pt = ev.target.closest('[data-pt]');
    if (pt) {
      const p = points[Number(pt.dataset.pt)];
      view.z = maxZ - 1; view.cx = p.x; view.cy = p.y; popup = Number(pt.dataset.pt); clamp(); render();
    }
  });
  // Recherche de lieu (cartes + points d'intérêt nommés)
  root.querySelector('#mp-search').addEventListener('input', debounce((ev) => {
    const q = ev.target.value.trim().toLowerCase();
    const out = root.querySelector('#mp-results');
    if (q.length < 2) { out.innerHTML = ''; return; }
    const maps = mapsList.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 8);
    const pts = [];
    points.forEach((p, i) => { if (pts.length < 12 && p.type !== 'skill' && p.type !== 'mastery' && p.name.toLowerCase().includes(q)) pts.push(i); });
    out.innerHTML = (maps.length || pts.length) ? `<div class="region-list">
      ${maps.map((m) => `<a data-map="${m.id}">🗺 ${esc(m.name)} <span class="small">${esc(m.region)}</span></a>`).join('')}
      ${pts.map((i) => `<a data-pt="${i}">${points[i].type === 'waypoint' ? '⛯' : '•'} ${esc(points[i].name)} <span class="small">${esc(points[i].map)}</span></a>`).join('')}
    </div>` : `<div class="small muted">${esc(t('common.noResult'))}</div>`;
  }, 120));

  const ro = new ResizeObserver(() => { W = box.clientWidth; H = box.clientHeight; clamp(); render(); });
  ro.observe(box);
  W = box.clientWidth; H = box.clientHeight;
  home();

  return () => { ro.disconnect(); cancelAnimationFrame(raf); };
}
