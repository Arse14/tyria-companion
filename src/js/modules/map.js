// Module 4.2 — Carte interactive (CAR-01 à CAR-06).
// Vue globale fixe de la Tyrie (pas de zoom ni de déplacement), tuiles officielles tiles.guildwars2.com.
//
// Référence de positionnement (identique à la carte du wiki : wiki-fr.guildwars2.com/wiki/Carte_du_monde) :
// les coordonnées "continent" de l'API correspondent aux pixels du ZOOM 7 (L.CRS.Simple + unproject(coord, 7)),
// même si /v2/continents/1 annonce max_zoom = 8. Au zoom z, 1 unité = 2^(z-7) pixel et une tuile de 256 px
// couvre 256 × 2^(7-z) unités.

import * as state from '../state.js';
import { t } from '../i18n.js';
import { esc, debounce } from '../util.js';
import { floor, continentInfo, CONTINENT, FLOOR } from '../mapdata.js';
import { loading, errorBox, copyWithToast } from '../ui.js';

const TILE = 256;
const NATIVE_ZOOM = 7; // zoom auquel 1 unité continent = 1 pixel (convention de la carte du wiki)
// Calques affichés par défaut en vue globale (les autres restent activables)
const DEFAULT_LAYERS = { waypoint: true, task: true, landmark: false, vista: false, skill: false, mastery: false };
const LAYERS = ['waypoint', 'landmark', 'vista', 'task', 'skill', 'mastery'];
const MASTERY_COLORS = {
  Tyria: '#c9a227', Maguuma: '#2f855a', Desert: '#b0409b', Tundra: '#3182ce',
  Jade: '#0f9c8c', Sky: '#c0392b', Wild: '#d9772b', Magic: '#159a74',
};

export async function mount(root) {
  root.innerHTML = loading(t('map.loading'));
  let info, fl;
  try {
    [info, fl] = await Promise.all([continentInfo(), floor()]);
  } catch (e) {
    root.innerHTML = errorBox(e) + `<p class="muted">${esc(t('map.needNetwork'))}</p>`;
    return;
  }

  const [W0, H0] = fl.texture_dims || info.continent_dims;
  // Zone réellement dessinée de la Tyrie (sans les marges vides) ; repli sur la texture entière
  const VIEW = fl.clamped_view || [[0, 0], [W0, H0]];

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
  const layersOn = () => ({ ...DEFAULT_LAYERS, ...(state.get('mapLayersGlobal') || {}) });

  // ---------------- gabarit
  root.innerHTML = `
    <div class="map-wrap">
      <div class="map-side card stack">
        <input class="input" id="mp-search" type="search" placeholder="${esc(t('map.search'))}" style="width:100%" autocomplete="off">
        <div id="mp-results"></div>
        <div>
          <h3>${esc(t('map.layers'))}</h3>
          <div class="layer-list">${LAYERS.map((l) => `
            <label><input type="checkbox" data-layer="${l}" ${layersOn()[l] ? 'checked' : ''}> <span class="mk-sample ${l}"></span> ${esc(t(`map.layer.${l}`))} <span class="muted small">(${counts[l]})</span></label>`).join('')}
          </div>
          <p class="small muted">${esc(t('map.globalHint'))}</p>
        </div>
        <div>
          <h3>${esc(t('map.regions'))}</h3>
          <div class="region-list">${regions.map((r) => `
            <details><summary>${esc(r.name)} <span class="muted small">(${r.maps.length})</span></summary>
              ${r.maps.map((m) => `<a data-map="${m.id}">${esc(m.name)} <span class="small">${esc(m.levels)}</span></a>`).join('')}
            </details>`).join('')}</div>
        </div>
      </div>
      <div class="map-box map-fixed" id="mp-box" aria-label="${esc(t('nav.map'))}">
        <div class="map-stage" id="mp-stage">
          <div class="map-layer" id="mp-tiles"></div>
          <div class="map-layer" id="mp-hl"></div>
          <div class="map-layer" id="mp-labels"></div>
          <div class="map-layer" id="mp-marks"></div>
        </div>
        <svg class="compass" width="54" height="54" viewBox="-27 -27 54 54" aria-hidden="true">
          <circle r="24" fill="#121316cc" stroke="#d4af37" stroke-width="1.5"/>
          <path d="M0-20 L5 0 L0 -3 L-5 0Z" fill="#d4af37"/><path d="M0 20 L5 0 L0 3 L-5 0Z" fill="#888"/>
          <text y="-9" x="0" font-size="7" fill="#fff" text-anchor="middle" dy="-8">N</text>
        </svg>
      </div>
    </div>`;

  const box = root.querySelector('#mp-box');
  const stage = root.querySelector('#mp-stage');
  const tilesEl = root.querySelector('#mp-tiles');
  const hlEl = root.querySelector('#mp-hl');
  const labelsEl = root.querySelector('#mp-labels');
  const marksEl = root.querySelector('#mp-marks');

  // ---------------- géométrie de la vue globale
  let s = 1, ox = 0, oy = 0, stageW = 0, stageH = 0; // s = pixels écran par unité continent
  const toScreen = (x, y) => [(x - VIEW[0][0]) * s, (y - VIEW[0][1]) * s];
  let popup = null;        // index du point dont l'info-bulle est ouverte
  let highlight = null;    // carte surlignée (rectangle)
  let pulse = null;        // point mis en évidence par la recherche

  function layout() {
    const W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    const vw = VIEW[1][0] - VIEW[0][0], vh = VIEW[1][1] - VIEW[0][1];
    s = Math.min(W / vw, H / vh);
    stageW = vw * s; stageH = vh * s;
    ox = (W - stageW) / 2; oy = (H - stageH) / 2;
    stage.style.width = `${stageW}px`; stage.style.height = `${stageH}px`;
    stage.style.left = `${ox}px`; stage.style.top = `${oy}px`;
    drawTiles(); draw();
  }

  // Tuiles : on prend le palier de zoom juste au-dessus de l'échelle affichée (image nette), réduit en CSS.
  function drawTiles() {
    const zNeeded = NATIVE_ZOOM + Math.log2(s * (window.devicePixelRatio || 1));
    const z = Math.max(0, Math.min(NATIVE_ZOOM, Math.ceil(zNeeded)));
    const unitsPerTile = TILE * 2 ** (NATIVE_ZOOM - z);
    const px = unitsPerTile * s;
    const tx0 = Math.floor(VIEW[0][0] / unitsPerTile), tx1 = Math.ceil(VIEW[1][0] / unitsPerTile) - 1;
    const ty0 = Math.floor(VIEW[0][1] / unitsPerTile), ty1 = Math.ceil(VIEW[1][1] / unitsPerTile) - 1;
    let html = '';
    for (let tx = tx0; tx <= tx1; tx++) {
      for (let ty = ty0; ty <= ty1; ty++) {
        const [sx, sy] = toScreen(tx * unitsPerTile, ty * unitsPerTile);
        html += `<img class="tile" alt="" draggable="false" style="left:${sx}px;top:${sy}px;width:${Math.ceil(px) + 1}px;height:${Math.ceil(px) + 1}px" src="https://tiles.guildwars2.com/${CONTINENT}/${FLOOR}/${z}/${tx}/${ty}.jpg" onerror="this.style.visibility='hidden'">`;
      }
    }
    tilesEl.innerHTML = html;
  }

  function draw() {
    const on = layersOn();
    // Noms des régions
    labelsEl.innerHTML = regions.map((r) => {
      const [x, y] = toScreen(r.label[0], r.label[1]);
      return `<div class="map-label region small-region" style="left:${x}px;top:${y}px">${esc(r.name)}</div>`;
    }).join('');
    // Carte surlignée
    if (highlight) {
      const [x0, y0] = toScreen(highlight.rect[0][0], highlight.rect[0][1]);
      const [x1, y1] = toScreen(highlight.rect[1][0], highlight.rect[1][1]);
      hlEl.innerHTML = `<div class="map-hl" style="left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px"><span>${esc(highlight.name)}</span></div>`;
    } else hlEl.innerHTML = '';
    // Points (tous visibles en vue globale, filtrés par calque)
    let marks = '';
    points.forEach((p, i) => {
      if (!on[p.type]) return;
      if (p.x < VIEW[0][0] || p.x > VIEW[1][0] || p.y < VIEW[0][1] || p.y > VIEW[1][1]) return;
      const [x, y] = toScreen(p.x, p.y);
      marks += `<div class="dot ${p.type}${pulse === i ? ' pulse' : ''}" data-i="${i}" style="left:${x}px;top:${y}px${p.color ? `;background:${p.color}` : ''}" title="${esc(p.name)} — ${esc(p.map)}"></div>`;
    });
    marksEl.innerHTML = marks + (popup !== null ? popupHtml() : '');
  }

  // ---------------- info-bulle (CAR-05)
  function popupHtml() {
    const p = points[popup];
    const [x, y] = toScreen(p.x, p.y);
    const below = y < 110;
    return `<div class="map-pop ${below ? 'below' : ''}" style="left:${Math.max(100, Math.min(stageW - 100, x))}px;top:${y}px">
      <div><b>${esc(p.name)}</b></div>
      <div class="small muted">${esc(t(`map.layer.${p.type}`))} · ${esc(p.map)}${p.sub ? ` · ${esc(p.sub)}` : ''}</div>
      ${p.code ? `<div class="row" style="margin-top:6px"><code class="small">${esc(p.code)}</code><button class="btn" data-copycode="${esc(p.code)}"><img class="wp-ico" src="assets/waypoint.png" alt="" width="16" height="16"> ${esc(t('common.copy'))}</button></div>` : ''}
    </div>`;
  }
  marksEl.addEventListener('click', (ev) => {
    const c = ev.target.closest('[data-copycode]');
    if (c) { copyWithToast(c.dataset.copycode, points[popup]?.name || ''); return; }
    const d = ev.target.closest('.dot');
    if (d) { popup = Number(d.dataset.i); pulse = null; draw(); return; }
    if (!ev.target.closest('.map-pop')) { popup = null; draw(); }
  });
  box.addEventListener('click', (ev) => { if (ev.target === box || ev.target === stage) { popup = null; draw(); } });

  // ---------------- panneau latéral
  root.querySelectorAll('[data-layer]').forEach((cb) => cb.addEventListener('change', () => {
    state.set('mapLayersGlobal', { ...layersOn(), [cb.dataset.layer]: cb.checked });
    draw();
  }));
  root.querySelector('.map-side').addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-map]');
    if (a) { highlight = mapsList.find((x) => x.id === Number(a.dataset.map)) || null; popup = null; draw(); }
    const pt = ev.target.closest('[data-pt]');
    if (pt) {
      const i = Number(pt.dataset.pt);
      const p = points[i];
      if (!layersOn()[p.type]) state.set('mapLayersGlobal', { ...layersOn(), [p.type]: true });
      root.querySelector(`[data-layer="${p.type}"]`).checked = true;
      popup = i; pulse = i; highlight = mapsList.find((m) => m.name === p.map) || null; draw();
    }
  });
  root.querySelector('#mp-search').addEventListener('input', debounce((ev) => {
    const q = ev.target.value.trim().toLowerCase();
    const out = root.querySelector('#mp-results');
    if (q.length < 2) { out.innerHTML = ''; return; }
    const maps = mapsList.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 8);
    const pts = [];
    points.forEach((p, i) => { if (pts.length < 12 && p.type !== 'skill' && p.type !== 'mastery' && p.name.toLowerCase().includes(q)) pts.push(i); });
    out.innerHTML = (maps.length || pts.length) ? `<div class="region-list">
      ${maps.map((m) => `<a data-map="${m.id}">▭ ${esc(m.name)} <span class="small">${esc(m.region)}</span></a>`).join('')}
      ${pts.map((i) => `<a data-pt="${i}">${points[i].type === 'waypoint' ? '◆' : '•'} ${esc(points[i].name)} <span class="small">${esc(points[i].map)}</span></a>`).join('')}
    </div>` : `<div class="small muted">${esc(t('common.noResult'))}</div>`;
  }, 120));

  const ro = new ResizeObserver(() => layout());
  ro.observe(box);
  layout();

  return () => { ro.disconnect(); };
}
