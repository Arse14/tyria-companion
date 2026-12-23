// Module 4.2 — Carte interactive (CAR-01 à CAR-06).
// Carte de la Tyrie qui remplit son cadre (pas de bandes noires), zoom molette / boutons, déplacement à la souris.
// Les interactions (molette, glisser) sont captées par la carte seule : la page ne défile pas.
//
// Référence de positionnement (identique à la carte du wiki : wiki-fr.guildwars2.com/wiki/Carte_du_monde) :
// les coordonnées "continent" de l'API correspondent aux pixels du ZOOM 7 (L.CRS.Simple + unproject(coord, 7)),
// même si /v2/continents/1 annonce max_zoom = 8. Au zoom z, 1 unité = 2^(z-7) pixel et une tuile de 256 px
// couvre 256 × 2^(7-z) unités.

import { star } from '../favs.js';
import * as state from '../state.js';
import { t, tr, getLang } from '../i18n.js';
import { esc, debounce, poiChatLink } from '../util.js';
import { worldData, continentInfo, CONTINENT, FLOOR } from '../mapdata.js';
import { loading, errorBox, copyWithToast } from '../ui.js';
import * as api from '../api.js';
import { has } from '../session.js';
import { MASTERY_REGIONS, REGION_BY_ID, masteryIcon } from '../data/masteries.js';
import { wikiSearch, itemDrops, resolvePlace, resolveCodes } from '../leg-guide.js';

const TILE = 256;
const NATIVE_ZOOM = 7; // zoom auquel 1 unité continent = 1 pixel (convention de la carte du wiki)
// Calques affichés par défaut en vue globale (les autres restent activables)
const DEFAULT_LAYERS = { waypoint: true, task: true, landmark: false, vista: false, skill: false, mastery: true };
const LAYERS = ['waypoint', 'landmark', 'vista', 'task', 'skill', 'mastery'];
// Icônes officielles de la carte du jeu (service de rendu officiel, listées par /v2/files).
// Les points de maîtrise utilisent les icônes officielles « Mastery insight (map icon) » propres à
// chaque région (couleur de l'extension), intégrées à l'application (assets/map/).
const RENDER = 'https://render.guildwars2.com/file/';
export const MAP_ICONS = {
  waypoint: `${RENDER}32633AF8ADEA696A1EF56D3AE32D617B10D3AC57/157353.png`, // map_waypoint
  landmark: `${RENDER}25B230711176AB5728E86F5FC5F0BFAE48B32F6E/97461.png`,  // map_poi (site remarquable)
  vista: `${RENDER}A2C16AF497BA3A0903A0499FFBAF531477566F10/358415.png`,    // map_vista (panorama)
  task: `${RENDER}B3DEEC72BBEF0C6FC6FEF835A0E275FCB1151BB7/102439.png`,     // map_heart_full (tâche / cœur)
  skill: `${RENDER}B4EC6BB3FDBC42557C3CAE0CAA9E57EBF9E462E3/156626.png`,    // map_heropoint (défi de héros)
  mastery: masteryIcon('Tyria'),
};
const iconFor = (p) => (p.type === 'mastery' ? masteryIcon(p.region) : MAP_ICONS[p.type]);

export async function mount(root) {
  root.innerHTML = loading(t('map.loading'));
  let info, fl, types;
  try {
    let world;
    [info, world] = await Promise.all([continentInfo(), worldData()]);
    fl = world.floor; types = world.types;
  } catch (e) {
    root.innerHTML = errorBox(e) + `<p class="muted">${esc(t('map.needNetwork'))}</p>`;
    return;
  }

  // Zone réellement dessinée de la Tyrie (sans les marges vides) ; repli sur la texture entière : voir plus bas (VIEW)

  // ---------------- extraction des marqueurs
  const points = [];
  const mapsList = [];
  const regions = [];
  Object.values(fl.regions || {}).forEach((r) => {
    const rMaps = [];
    Object.values(r.maps || {}).forEach((m) => {
      if (!m.name) return;
      // Seules les cartes ouvertes (type « Public » de /v2/maps) : les instances d'histoire, de JcJ, etc.
      // occupent la même zone et empilaient leurs noms et leurs points par-dessus ceux de la carte.
      if (types && types.get(m.id) !== 'Public') return;
      const rect = m.continent_rect;
      const center = m.label_coord || [(rect[0][0] + rect[1][0]) / 2, (rect[0][1] + rect[1][1]) / 2];
      const lv = !m.min_level ? '' : m.min_level === m.max_level ? `${m.max_level}` : `${m.min_level} – ${m.max_level}`;
      const sectors = Object.values(m.sectors || {}).filter((sc) => sc.name && sc.coord).map((sc) => ({ name: sc.name, x: sc.coord[0], y: sc.coord[1] }));
      const entry = { id: m.id, name: m.name, rect, center, lv, sectors, area: (rect[1][0] - rect[0][0]) * (rect[1][1] - rect[0][1]), levels: `${m.min_level}–${m.max_level}`, region: r.name };
      rMaps.push(entry); mapsList.push(entry);
      Object.values(m.points_of_interest || {}).forEach((p) => {
        if (!p.coord) return;
        const type = p.type === 'waypoint' ? 'waypoint' : p.type === 'vista' ? 'vista' : 'landmark';
        points.push({ type, x: p.coord[0], y: p.coord[1], name: p.name || t(`map.kind.${type}`), code: p.chat_link, map: m.name });
      });
      Object.values(m.tasks || {}).forEach((tk) => points.push({ type: 'task', x: tk.coord[0], y: tk.coord[1], name: tk.objective, sub: `${t('map.level')} ${tk.level}`, code: tk.chat_link, map: m.name }));
      (m.skill_challenges || []).forEach((s) => s.coord && points.push({ type: 'skill', x: s.coord[0], y: s.coord[1], name: t('map.kind.skill'), map: m.name }));
      // Points de maîtrise : uniquement ceux dont l'API donne la position exacte (coord).
      (m.mastery_points || []).forEach((mp) => {
        if (!Array.isArray(mp.coord)) return;
        const reg = REGION_BY_ID[mp.region];
        points.push({ type: 'mastery', mid: mp.id, region: mp.region, x: mp.coord[0], y: mp.coord[1], name: t('map.masteryPoint'), sub: reg ? tr(reg.name) : mp.region, map: m.name });
      });
    });
    if (rMaps.length) {
      rMaps.sort((a, b) => a.name.localeCompare(b.name));
      regions.push({ name: r.name, maps: rMaps, label: r.label_coord || rMaps[0].center });
    }
  });
  regions.sort((a, b) => a.name.localeCompare(b.name));
  // v0.96 — la réponse brute de l'API (plusieurs Mo) n'est plus utile une fois les points extraits
  const [W0, H0] = fl.texture_dims || info.continent_dims;
  const VIEW = fl.clamped_view || [[0, 0], [W0, H0]];
  fl = null; types = null; info = null;
  const counts = Object.fromEntries(LAYERS.map((l) => [l, points.filter((p) => p.type === l).length]));
  const masteryCounts = MASTERY_REGIONS.map((r) => ({ r, n: points.filter((p) => p.type === 'mastery' && p.region === r.id).length })).filter((x) => x.n);
  // Points de maîtrise déjà obtenus par le compte (clé API avec la permission « progression »)
  let gotMastery = new Set();
  if (has('progression')) {
    api.account('/v2/account/mastery/points', { lang: false }).then((r) => {
      gotMastery = new Set(r?.unlocked || []);
      if (gotMastery.size) draw();
    }).catch(() => {});
  }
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
            <label><input type="checkbox" data-layer="${l}" ${layersOn()[l] ? 'checked' : ''}> <img class="mk-ico" src="${esc(MAP_ICONS[l])}" alt=""> ${esc(t(`map.layer.${l}`))} <span class="muted small">(${counts[l]})</span></label>`).join('')}
          </div>
          <div class="mastery-legend">${masteryCounts.map(({ r, n }) => `
            <span title="${esc(tr(r.name))}"><img src="${esc(masteryIcon(r.id))}" alt=""> ${n}</span>`).join('')}</div>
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
      <div class="map-box map-zoom" id="mp-box" tabindex="0" aria-label="${esc(t('nav.map'))}">
        <div class="map-stage" id="mp-stage">
          <div class="map-layer" id="mp-tiles-back"></div>
          <div class="map-layer" id="mp-tiles"></div>
          <div class="map-layer" id="mp-hl"></div>
          <div class="map-layer" id="mp-labels"></div>
        </div>
        <canvas class="map-canvas" id="mp-canvas" aria-hidden="true"></canvas>
        <div class="map-stage map-over" id="mp-over"><div class="map-layer" id="mp-marks"></div></div>
        <div class="map-ctrl">
          <button id="mp-in" title="${esc(t('map.zoomIn'))}" aria-label="${esc(t('map.zoomIn'))}">+</button>
          <button id="mp-out" title="${esc(t('map.zoomOut'))}" aria-label="${esc(t('map.zoomOut'))}">−</button>
          <button id="mp-home" title="${esc(t('map.home'))}" aria-label="${esc(t('map.home'))}">⌂</button>
        </div>
        <div class="map-zoomlvl" id="mp-zoomlvl"></div>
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
  const backEl = root.querySelector('#mp-tiles-back');
  const hlEl = root.querySelector('#mp-hl');
  const labelsEl = root.querySelector('#mp-labels');
  const marksEl = root.querySelector('#mp-marks');
  const cvs = root.querySelector('#mp-canvas');
  const over = root.querySelector('#mp-over');
  const ctx = cvs.getContext('2d');
  [labelsEl, hlEl, marksEl].forEach((el) => { el.style.transformOrigin = '0 0'; });

  // ---------------- géométrie
  // Les positions des points ne changent pas : toStage(x, y) = (coord − origine de la vue) × échelle.
  // La "scène" (stage) a la taille du monde à l'échelle s ; on la déplace par translation (tx, ty).
  const VW = VIEW[1][0] - VIEW[0][0], VH = VIEW[1][1] - VIEW[0][1];
  // Les tuiles n'existent que jusqu'au zoom 7 (l'API annonce 8, mais ces tuiles sont absentes) :
  // le zoom maximal est donc celui où 1 unité de carte = 1 pixel, dernier niveau où la carte est visible.
  const MAX_TILE_ZOOM = NATIVE_ZOOM;
  const S_MAX = 1;
  let s = 1, tx = 0, ty = 0, W = 0, H = 0;
  const sMin = () => Math.max(W / VW, H / VH);             // "couvrir" : jamais de bandes noires
  const toStage = (x, y) => [(x - VIEW[0][0]) * s, (y - VIEW[0][1]) * s];
  let popup = null;        // index du point dont l'info-bulle est ouverte
  let highlight = null;    // carte surlignée (rectangle)
  let pulse = null;        // point mis en évidence par la recherche
  let drops = [];          // v0.85 : lieux d'obtention d'un objet recherché (repères numérotés)

  function clampView() {
    s = Math.min(S_MAX, Math.max(sMin(), s));
    tx = Math.min(0, Math.max(W - VW * s, tx));
    ty = Math.min(0, Math.max(H - VH * s, ty));
  }
  let stageS = -1;
  function applyTransform() {
    // v0.82 — la taille de la scène ne change qu'au zoom (la modifier à chaque image du glisser forçait un recalcul de mise en page)
    if (s !== stageS) { stage.style.width = `${VW * s}px`; stage.style.height = `${VH * s}px`; }
    // v0.97.2 — au pixel entier : un déplacement fractionnaire oblige à rééchantillonner toute la carte à chaque image
    stage.style.transform = over.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
  }
  function home() { s = sMin(); tx = (W - VW * s) / 2; ty = (H - VH * s) / 2; clampView(); }
  // v0.34 (EVO-06) — bulle de survol fiable : suit l'élément réellement sous la souris,
  // disparaît en quittant la carte, au zoom, au déplacement et quand les points sont redessinés (pas de bulle « fantôme »).
  let tip = null, tipEl = null;
  function hideTip() { tipEl = null; if (tip) tip.hidden = true; if (hover !== -1) { hover = -1; box.style.cursor = ''; hovEl.hidden = true; } }
  function zoomAt(factor, px = W / 2, py = H / 2, live = false) {
    const old = s;
    s = Math.min(S_MAX, Math.max(sMin(), s * factor));
    if (s === old) return;
    // garde le point sous le curseur immobile
    tx = px - (px - tx) * (s / old);
    ty = py - (py - ty) * (s / old);
    clampView();
    if (live) scheduleLive(); else scheduleFull();
  }
  function fitRect(rect, pad = 0.15) {
    const rw = (rect[1][0] - rect[0][0]) * (1 + pad), rh = (rect[1][1] - rect[0][1]) * (1 + pad);
    s = Math.min(S_MAX, Math.max(sMin(), Math.min(W / rw, H / rh)));
    const [cx, cy] = toStage((rect[0][0] + rect[1][0]) / 2, (rect[0][1] + rect[1][1]) / 2);
    tx = W / 2 - cx; ty = H / 2 - cy; clampView(); scheduleFull();
  }
  function centerOn(x, y, minScale) {
    s = Math.min(S_MAX, Math.max(sMin(), s, minScale));
    const [cx, cy] = toStage(x, y);
    tx = W / 2 - cx; ty = H / 2 - cy; clampView(); scheduleFull();
  }

  // ---------------- rendu
  let rafFull = 0, rafPan = 0, rafLive = 0;
  function scheduleFull() { cancelAnimationFrame(rafFull); cancelAnimationFrame(rafLive); liveEnd.cancel?.(); rafFull = requestAnimationFrame(() => { applyTransform(); drawTiles(); draw(); stageS = s; }); }
  // v0.96 — zoom à la molette ou au doigt : les tuiles suivent tout de suite ; les points, les noms et les repères
  // déjà dessinés sont simplement agrandis par le compositeur, puis redessinés nets quand le zoom marque une pause.
  let lblS = 1;
  const liveEnd = debounce(() => scheduleFull(), 140);
  function scheduleLive() {
    hideTip();
    cancelAnimationFrame(rafLive);
    rafLive = requestAnimationFrame(() => {
      applyTransform(); drawTiles(); stageS = s;
      const k = s / lblS;
      labelsEl.style.transform = hlEl.style.transform = marksEl.style.transform = `scale(${k})`;
      placeCanvas();
      liveEnd();
    });
  }
  // Glisser : la scène se déplace, le canevas des points est redessiné ; les noms (placement anti-chevauchement) sont
  // recalculés seulement quand le mouvement marque une pause.
  const labelsLater = debounce(() => redrawLabels(), 90);
  // v0.96 — glisser : le canevas des points (plus grand que le cadre d'une marge) suit la scène par une simple
  // translation ; il n'est redessiné que lorsque le déplacement dépasse la marge.
  function schedulePan() {
    cancelAnimationFrame(rafPan);
    rafPan = requestAnimationFrame(() => {
      hideTip(); applyTransform(); drawTiles();
      if (pS !== s || Math.abs(tx - ptx) > MARGIN * 0.75 || Math.abs(ty - pty) > MARGIN * 0.75) paint(); else placeCanvas();
      labelsLater();
    });
  }

  // Tuiles visibles seulement, au palier juste au-dessus de l'échelle (net), conservées d'un rendu à l'autre.
  const tileEls = new Map();
  let tileZ = -1;
  // v0.96 — au changement de palier, les tuiles précédentes restent dessous (plus d'écran noir le temps du
  // chargement) et partent dès que les nouvelles visibles sont là (au plus 2 s).
  let backTiles = new Map(), backZ = -1, backTimer = 0;
  function dropBack() { clearTimeout(backTimer); backTimer = 0; backTiles.forEach((img) => { img.onload = img.onerror = null; img.src = ''; img.remove(); }); backTiles.clear(); backZ = -1; }
  function backCheck() {
    if (!backTiles.size) return;
    for (const img of tileEls.values()) if (!img.complete) return;
    dropBack();
  }
  function placeBack() {
    if (!backTiles.size) return;
    const u = TILE * 2 ** (NATIVE_ZOOM - backZ), px = u * s;
    backTiles.forEach((img, key) => {
      const [, x, y] = key.split('/').map(Number);
      const [sx, sy] = toStage(x * u, y * u);
      img.style.cssText = `left:${sx}px;top:${sy}px;width:${px + 1}px;height:${px + 1}px`;
    });
  }
  function drawTiles() {
    const zNeeded = NATIVE_ZOOM + Math.log2(s * (window.devicePixelRatio || 1));
    const z = Math.max(0, Math.min(MAX_TILE_ZOOM, Math.ceil(zNeeded)));
    if (z !== tileZ) {
      dropBack();
      if (tileZ >= 0) {
        tileEls.forEach((img, key) => { if (img.complete && !img.dataset.failed) { backEl.appendChild(img); backTiles.set(key, img); } else { img.src = ''; img.remove(); } });
        backZ = tileZ; backTimer = setTimeout(dropBack, 2000);
      }
      tileEls.clear(); tileZ = z;
    }
    placeBack();
    const unitsPerTile = TILE * 2 ** (NATIVE_ZOOM - z);
    const px = unitsPerTile * s;
    const ux0 = VIEW[0][0] + -tx / s, uy0 = VIEW[0][1] + -ty / s;
    const ux1 = ux0 + W / s, uy1 = uy0 + H / s;
    const needed = new Set();
    for (let x = Math.floor(ux0 / unitsPerTile); x <= Math.floor(ux1 / unitsPerTile); x++) {
      for (let y = Math.floor(uy0 / unitsPerTile); y <= Math.floor(uy1 / unitsPerTile); y++) {
        if (x < 0 || y < 0 || x * unitsPerTile >= W0 || y * unitsPerTile >= H0) continue;
        const key = `${z}/${x}/${y}`;
        needed.add(key);
        let img = tileEls.get(key);
        const fresh = !img;
        if (!img) {
          img = new Image(); img.className = 'tile'; img.alt = ''; img.draggable = false;
          img.decoding = 'async';
          img.onerror = () => { img.dataset.failed = '1'; img.style.visibility = 'hidden'; backCheck(); };
          img.onload = backCheck;
          img.src = `https://tiles.guildwars2.com/${CONTINENT}/${FLOOR}/${z}/${x}/${y}.jpg`;
          tilesEl.appendChild(img); tileEls.set(key, img);
        }
        if (fresh || img._s !== s) { // la position d'une tuile ne dépend que de l'échelle : rien à refaire pendant un glisser
          const [sx, sy] = toStage(x * unitsPerTile, y * unitsPerTile);
          img.style.cssText = `left:${sx}px;top:${sy}px;width:${px + 1}px;height:${px + 1}px${img.dataset.failed ? ';visibility:hidden' : ''}`;
          img._s = s;
        }
      }
    }
    tileEls.forEach((img, key) => { if (!needed.has(key)) { img.onload = img.onerror = null; img.src = ''; img.remove(); tileEls.delete(key); } });
    backCheck();
    root.querySelector('#mp-zoomlvl').textContent = `×${(s / sMin()).toFixed(1)}`;
    root.querySelector('#mp-in').disabled = s >= S_MAX - 1e-9;
    root.querySelector('#mp-out').disabled = s <= sMin() + 1e-9;
  }

  function draw() {
    const on = layersOn();
    // Taille des icônes selon le zoom : discrètes en vue globale, lisibles de près
    const rel = s / sMin();
    mkSize = rel < 1.6 ? 14 : rel < 4 ? 18 : rel < 10 ? 22 : 26;
    labelsEl.innerHTML = labelsHtml(rel);
    if (highlight) {
      const [x0, y0] = toStage(highlight.rect[0][0], highlight.rect[0][1]);
      const [x1, y1] = toStage(highlight.rect[1][0], highlight.rect[1][1]);
      hlEl.innerHTML = `<div class="map-hl" style="left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px"><span>${esc(highlight.name)}</span></div>`;
    } else hlEl.innerHTML = '';
    void on;
    hideTip();
    let extra = '';
    if (pulse !== null && points[pulse]) { const [x, y] = toStage(points[pulse].x, points[pulse].y); extra += `<div class="mk-pulse" style="left:${x}px;top:${y}px"></div>`; }
    drops.forEach((dp, k) => { const [x, y] = toStage(dp.x, dp.y); extra += `<div class="mk-drop" style="left:${x}px;top:${y}px" title="${esc(dp.label)}"><span>${k + 1}</span></div>`; });
    marksEl.innerHTML = extra + (popup !== null ? popupHtml() : '');
    lblS = s; labelsEl.style.transform = hlEl.style.transform = marksEl.style.transform = '';
    paint();
  }

  // ---------------- v0.82 — points dessinés sur un canevas (au lieu de milliers d'<img> avec ombre portée)
  // Chaque icône est pré-rendue une fois par taille avec son ombre (« sprite »), puis copiée pour chaque point visible.
  // Le survol et le clic sont calculés (point le plus proche sous le curseur) : plus aucun élément par point dans la page.
  const ORDER = ['landmark', 'vista', 'skill', 'task', 'waypoint', 'mastery']; // les maîtrises par-dessus, comme avant
  const SCALE = { landmark: 0.8, mastery: 1.15 };
  let mkSize = 14, hover = -1, hits = new Float32Array(0), hitIdx = new Int32Array(0), hitN = 0;
  // v0.96 — canevas plus grand que le cadre d'une marge de chaque côté : il suit la scène pendant un glisser.
  // (ptx, pty, pS) = déplacement et échelle au moment du dernier dessin.
  const MARGIN = 160;
  let ptx = 0, pty = 0, pS = 0;
  cvs.style.left = cvs.style.top = `${-MARGIN}px`;
  cvs.style.transformOrigin = `${MARGIN}px ${MARGIN}px`;
  function placeCanvas() {
    const k = pS ? s / pS : 1;
    if (k === 1) { cvs.style.transform = `translate3d(${Math.round(tx) - Math.round(ptx)}px, ${Math.round(ty) - Math.round(pty)}px, 0)`; return; }
    cvs.style.transform = `translate3d(${tx - ptx * k}px, ${ty - pty * k}px, 0)${k !== 1 ? ` scale(${k})` : ''}`;
  }
  // Point survolé : une seule image agrandie posée au-dessus du canevas (plus de redessin complet au survol)
  const hovEl = document.createElement('img');
  hovEl.className = 'mk-hov'; hovEl.alt = ''; hovEl.hidden = true; hovEl.draggable = false;
  box.appendChild(hovEl);
  const imgs = new Map(), sprites = new Map();
  let paintQueued = false;
  const queuePaint = () => { if (!paintQueued) { paintQueued = true; requestAnimationFrame(() => { paintQueued = false; paint(); }); } };
  function iconImg(src) {
    let im = imgs.get(src);
    if (!im) { im = new Image(); im.decoding = 'async'; im.onload = queuePaint; im.src = src; imgs.set(src, im); }
    return im;
  }
  function sprite(src, px, got, dpr) {
    const key = `${src}|${px}|${got ? 1 : 0}|${dpr}`;
    let sp = sprites.get(key);
    if (sp) return sp;
    const im = iconImg(src);
    if (!im.complete || !im.naturalWidth) return null;
    const pad = 3, d = Math.ceil((px + pad * 2) * dpr);
    const c = document.createElement('canvas'); c.width = d; c.height = d;
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 1.5; g.shadowOffsetY = 1;
    if (got) { g.globalAlpha = 0.45; g.filter = 'grayscale(.6)'; }
    g.drawImage(im, pad, pad, px, px);
    sp = { c, half: (px + pad * 2) / 2 };
    sprites.set(key, sp);
    return sp;
  }
  function sizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const CW = W + 2 * MARGIN, CH = H + 2 * MARGIN;
    const w = Math.round(CW * dpr), h = Math.round(CH * dpr);
    if (cvs.width !== w || cvs.height !== h) { cvs.width = w; cvs.height = h; cvs.style.width = `${CW}px`; cvs.style.height = `${CH}px`; }
  }
  function paint() {
    if (!W || !H) return;
    paintInner();
  }
  function paintInner() {
    sizeCanvas();
    const dpr = window.devicePixelRatio || 1;
    ptx = tx; pty = ty; pS = s;
    placeCanvas();
    // repère du canevas : (0, 0) du cadre = (MARGIN, MARGIN) du canevas
    ctx.setTransform(dpr, 0, 0, dpr, MARGIN * dpr, MARGIN * dpr);
    ctx.clearRect(-MARGIN, -MARGIN, W + 2 * MARGIN, H + 2 * MARGIN);
    const on = layersOn();
    const m = (MARGIN + 20) / s; // marge (unités) : toute la zone du canevas, sans couper les icônes au bord
    const ux0 = VIEW[0][0] - tx / s - m, uy0 = VIEW[0][1] - ty / s - m, ux1 = ux0 + W / s + 2 * m, uy1 = uy0 + H / s + 2 * m;
    if (hits.length < points.length * 3) { hits = new Float32Array(points.length * 3); hitIdx = new Int32Array(points.length); }
    hitN = 0;
    for (const type of ORDER) {
      if (!on[type]) continue;
      const list = byType[type];
      const px = Math.round(mkSize * (SCALE[type] || 1));
      for (let k = 0; k < list.length; k++) {
        const i = list[k], p = points[i];
        if (p.x < ux0 || p.x > ux1 || p.y < uy0 || p.y > uy1) continue;
        const x = (p.x - VIEW[0][0]) * s + tx, y = (p.y - VIEW[0][1]) * s + ty;
        hits[hitN * 3] = x; hits[hitN * 3 + 1] = y; hits[hitN * 3 + 2] = px / 2 + 1; hitIdx[hitN] = i; hitN++;
        const sp = sprite(iconFor(p), px, type === 'mastery' && gotMastery.has(p.mid), dpr);
        if (sp) ctx.drawImage(sp.c, x - sp.half, y - sp.half, sp.half * 2, sp.half * 2);
      }
    }
  }
  /** Point survolé : agrandi (×1.6, comme avant) au-dessus du canevas, sans le redessiner. */
  function showHover(i, x, y, r) {
    const p = points[i];
    const d = Math.round(r * 2 * 1.6);
    hovEl.src = iconFor(p);
    hovEl.classList.toggle('got', p.type === 'mastery' && gotMastery.has(p.mid));
    hovEl.style.cssText = `width:${d}px;height:${d}px;transform:translate(${Math.round(x - d / 2)}px,${Math.round(y - d / 2)}px)`;
    hovEl.hidden = false;
  }
  /** Point sous la position (coordonnées du cadre), le plus haut dessiné d'abord. */
  function hitAt(x, y) {
    // les positions retenues sont celles du dernier dessin : on compense le glisser fait depuis
    if (pS !== s) return -1;
    x -= tx - ptx; y -= ty - pty;
    for (let k = hitN - 1; k >= 0; k--) {
      const dx = hits[k * 3] - x, dy = hits[k * 3 + 1] - y, r = hits[k * 3 + 2];
      if (dx * dx + dy * dy <= r * r) return hitIdx[k];
    }
    return -1;
  }
  const byType = Object.fromEntries(ORDER.map((t0) => [t0, []]));
  points.forEach((p, i) => { if (p.x >= VIEW[0][0] && p.x <= VIEW[1][0] && p.y >= VIEW[0][1] && p.y <= VIEW[1][1]) byType[p.type]?.push(i); });

  // ---------------- noms sur la carte, comme dans le jeu
  // vue d'ensemble : régions · zoom moyen : cartes + tranche de niveaux · zoom fort : secteurs.
  // Aucun nom ne peut en recouvrir un autre : on place les plus importants d'abord et on saute ceux qui chevauchent.
  function labelsHtml(rel) {
    const placed = [];
    const vx0 = -tx - 200, vy0 = -ty - 100, vx1 = -tx + W + 200, vy1 = -ty + H + 100;
    const fits = (x, y, w, h) => {
      if (x + w / 2 < vx0 || x - w / 2 > vx1 || y + h / 2 < vy0 || y - h / 2 > vy1) return false;
      const b = [x - w / 2 - 6, y - h / 2 - 3, x + w / 2 + 6, y + h / 2 + 3];
      if (placed.some((o) => b[0] < o[2] && o[0] < b[2] && b[1] < o[3] && o[1] < b[3])) return false;
      placed.push(b); return true;
    };
    const textW = (str, px) => str.length * px * 0.5;
    let html = '';
    const showMaps = rel >= 1.9;
    const showSectors = rel >= 7;
    // Régions (grandes lettres) tant que les noms de cartes ne sont pas tous lisibles
    if (rel < 5) {
      const px = rel < 1.9 ? 20 : 17;
      regions.forEach((r) => {
        const [x, y] = toStage(r.label[0], r.label[1]);
        if (!fits(x, y, textW(r.name, px), px * 1.2)) return;
        html += `<div class="map-label region${showMaps ? ' faded' : ''}" style="left:${x}px;top:${y}px;font-size:${px}px">${esc(r.name)}</div>`;
      });
    }
    if (showMaps) {
      const px = rel < 4 ? 14 : rel < 10 ? 16 : 18;
      [...mapsList].sort((a, b) => b.area - a.area).forEach((m) => {
        const wpx = (m.rect[1][0] - m.rect[0][0]) * s;
        if (wpx < 90) return; // carte trop petite à ce zoom
        const [x, y] = toStage(m.center[0], m.center[1]);
        const h = m.lv ? px * 2.2 : px * 1.25;
        if (!fits(x, y, Math.max(textW(m.name, px), 40), h)) return;
        html += `<div class="map-label map" style="left:${x}px;top:${y}px;font-size:${px}px">${esc(m.name)}${m.lv ? `<small>${esc(m.lv)}</small>` : ''}</div>`;
      });
    }
    if (showSectors) {
      const px = rel < 14 ? 12 : 13;
      mapsList.forEach((m) => m.sectors.forEach((sc) => {
        if (sc.name === m.name) return;
        const [x, y] = toStage(sc.x, sc.y);
        if (!fits(x, y, textW(sc.name, px), px * 1.3)) return;
        html += `<div class="map-label sector" style="left:${x}px;top:${y}px;font-size:${px}px">${esc(sc.name)}</div>`;
      }));
    }
    return html;
  }
  function redrawLabels() { labelsEl.innerHTML = labelsHtml(s / sMin()); }

  // ---------------- bulle au survol d'une icône (style sombre, comme les cartes de la communauté)
  tip = document.createElement('div');
  tip.className = 'mk-tip'; tip.hidden = true;
  box.appendChild(tip);
  function showTip(i, sx, sy, r) {
    const p = points[i];
    if (!p) return;
    const kind = p.type === 'mastery' ? (p.sub || '') : t(`map.kind.${p.type}`);
    tip.innerHTML = `<img src="${iconFor(p)}" alt=""><span><b>${esc(p.name)}</b>${kind && kind !== p.name ? ` <i>— ${esc(kind)}</i>` : ''}<small>${esc(p.map)}${p.sub && p.type === 'task' ? ` · ${esc(p.sub)}` : ''}</small></span>`;
    tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = sx - w / 2;
    let y = sy - r - h - 8;
    if (y < 6) y = sy + r + 8;
    x = Math.max(6, Math.min(W - w - 6, x));
    tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  // Survol calculé sur le canevas (au plus une recherche par image affichée)
  let lastMove = null, moveQueued = false;
  const pointAt = (ev) => {
    if (ev.target.closest && ev.target.closest('.map-pop, .map-ctrl, .compass')) return -1;
    const rb = box.getBoundingClientRect();
    return hitAt(ev.clientX - rb.left, ev.clientY - rb.top);
  };
  function syncTip() {
    moveQueued = false;
    const ev = lastMove;
    if (!ev || drag?.moved) return;
    const i = pointAt(ev);
    if (i >= 0) {
      if (i !== hover) {
        hover = i; box.style.cursor = 'pointer';
        let k = hitN - 1; while (k > 0 && hitIdx[k] !== i) k--;
        const hx = hits[k * 3] + tx - ptx, hy = hits[k * 3 + 1] + ty - pty, hr = hits[k * 3 + 2] - 1;
        tipEl = i; showTip(i, hx, hy, (hr + 1) * 1.6); showHover(i, hx, hy, hr);
      }
    } else if (hover !== -1 || tipEl !== null) hideTip();
  }
  box.addEventListener('pointermove', (ev) => { lastMove = ev; if (!moveQueued) { moveQueued = true; requestAnimationFrame(syncTip); } });
  box.addEventListener('pointerleave', hideTip);
  window.addEventListener('blur', hideTip);

  // v0.44 — la fiche ouverte d'un point se ferme quand la souris quitte le point et la fiche
  // (petit délai pour pouvoir glisser du point vers la fiche et cliquer ses boutons ; au doigt, rien ne change).
  let popArmed = false, popTimer = 0;
  const popCancel = () => { clearTimeout(popTimer); popTimer = 0; };
  const popLater = () => { if (!popTimer) popTimer = setTimeout(() => { popTimer = 0; if (popup !== null && popArmed) { popup = null; popArmed = false; draw(); } }, 350); };
  box.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse' || popup === null || drag) return;
    const inside = (ev.target.closest && ev.target.closest('.map-pop')) || pointAt(ev) === popup;
    if (inside) { popArmed = true; popCancel(); } else if (popArmed) popLater();
  });
  box.addEventListener('pointerleave', (ev) => { if (ev.pointerType === 'mouse' && popup !== null && popArmed) popLater(); });

  // v0.45 — garde-fou : la bulle de survol ne doit jamais rester affichée quand la souris n'est plus sur son point
  // (sortie rapide de la fenêtre, passage sur le menu, événement de sortie non reçu par WebView2…).
  const onDocMove = (ev) => {
    if (tipEl !== null && !box.contains(ev.target)) hideTip();
    if (ev.pointerType === 'mouse' && popup !== null && popArmed && !box.contains(ev.target)) popLater();
  };
  const onDocOut = (ev) => { if (!ev.relatedTarget) { hideTip(); if (popup !== null && popArmed) popLater(); } };
  const onHide = () => { if (document.hidden) hideTip(); };
  document.addEventListener('pointermove', onDocMove, true);
  document.addEventListener('mouseout', onDocOut);
  document.addEventListener('visibilitychange', onHide);
  // Dernier recours : si le point n'est plus survolé (ou n'existe plus), la bulle disparaît.
  const tipWatch = setInterval(() => { if (tipEl !== null && !box.matches(':hover')) hideTip(); }, 200);
  const unguard = () => { document.removeEventListener('pointermove', onDocMove, true); document.removeEventListener('mouseout', onDocOut); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('blur', hideTip); clearInterval(tipWatch); clearTimeout(popTimer); tip?.remove(); };

  // ---------------- info-bulle (CAR-05)
  function popupHtml() {
    const p = points[popup];
    const [x, y] = toStage(p.x, p.y);
    const below = y + ty < 120;
    return `<div class="map-pop ${below ? 'below' : ''}" style="left:${x}px;top:${y}px">
      <div class="row" style="gap:6px"><img class="mk-ico" src="${iconFor(p)}" alt=""><b>${esc(p.name)}</b>${star({ k: 'map', id: p.code || `${p.type}:${p.x},${p.y}`, n: p.name, s: p.map, i: iconFor(p), code: p.code || '', xy: [p.x, p.y] })}</div>
      <div class="small muted">${esc(t(`map.layer.${p.type}`))} · ${esc(p.map)}${p.sub ? ` · ${esc(p.sub)}` : ''}</div>
      ${p.type === 'mastery' && gotMastery.has(p.mid) ? `<div class="small" style="color:var(--ok)">✓ ${esc(t('map.masteryGot'))}</div>` : ''}
      ${p.code ? `<div class="row" style="margin-top:6px"><code class="small">${esc(p.code)}</code><button class="btn" data-copycode="${esc(p.code)}"><img class="wp-ico" src="assets/waypoint.png" alt="" width="16" height="16"> ${esc(t('common.copy'))}</button></div>` : ''}
    </div>`;
  }

  // ---------------- interactions, limitées à la carte
  // Molette : zoom de la carte uniquement (la page ne défile pas).
  box.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    hideTip();
    ev.stopPropagation();
    const r = box.getBoundingClientRect();
    const steps = Math.max(-3, Math.min(3, -ev.deltaY / 100));
    zoomAt(1.25 ** steps, ev.clientX - r.left, ev.clientY - r.top, true);
  }, { passive: false });
  // Glisser-déplacer (le clic simple reste disponible pour les points)
  let drag = null;
  box.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0 || ev.target.closest('.map-ctrl, .map-pop')) return;
    hideTip();
    drag = { x: ev.clientX, y: ev.clientY, tx, ty, moved: false, id: ev.pointerId };
  });
  box.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
    if (!drag.moved) { drag.moved = true; hideTip(); box.setPointerCapture(drag.id); box.classList.add('dragging'); }
    tx = drag.tx + dx; ty = drag.ty + dy; clampView(); schedulePan();
  });
  const endDrag = () => {
    if (drag && drag.moved) { box.classList.remove('dragging'); box.dataset.justDragged = '1'; setTimeout(() => { delete box.dataset.justDragged; }, 0); }
    drag = null;
  };
  box.addEventListener('pointerup', endDrag);
  box.addEventListener('pointercancel', endDrag);

  // v0.39 — écran tactile : pincer pour zoomer (deux doigts), un doigt pour déplacer
  const touchPts = new Map(); let pinchD = null;
  const pinchPts = () => [...touchPts.values()];
  box.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType !== 'touch') return;
    touchPts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (touchPts.size === 2) { drag = null; box.classList.remove('dragging'); const [a, c] = pinchPts(); pinchD = Math.hypot(a.x - c.x, a.y - c.y); hideTip(); }
  });
  box.addEventListener('pointermove', (ev) => {
    if (!touchPts.has(ev.pointerId)) return;
    touchPts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (touchPts.size !== 2 || !pinchD) return;
    const [a, c] = pinchPts(); const dd = Math.hypot(a.x - c.x, a.y - c.y); const r = box.getBoundingClientRect();
    if (dd > 0 && Math.abs(dd / pinchD - 1) > 0.02) { zoomAt(dd / pinchD, (a.x + c.x) / 2 - r.left, (a.y + c.y) / 2 - r.top, true); pinchD = dd; }
  });
  const endTouch = (ev) => { touchPts.delete(ev.pointerId); if (touchPts.size < 2) pinchD = null; };
  box.addEventListener('pointerup', endTouch); box.addEventListener('pointercancel', endTouch);
  box.addEventListener('dblclick', (ev) => {
    if (ev.target.closest('.map-ctrl, .map-pop')) return;
    const r = box.getBoundingClientRect(); zoomAt(2, ev.clientX - r.left, ev.clientY - r.top);
  });
  box.addEventListener('keydown', (ev) => {
    const k = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[ev.key];
    if (k) { tx += k[0]; ty += k[1]; clampView(); schedulePan(); ev.preventDefault(); }
    if (ev.key === '+' || ev.key === '=') { zoomAt(1.5); ev.preventDefault(); }
    if (ev.key === '-') { zoomAt(1 / 1.5); ev.preventDefault(); }
    if (ev.key === '0' || ev.key === 'Home') { home(); scheduleFull(); ev.preventDefault(); }
  });
  root.querySelector('#mp-in').addEventListener('click', () => zoomAt(1.5));
  root.querySelector('#mp-out').addEventListener('click', () => zoomAt(1 / 1.5));
  root.querySelector('#mp-home').addEventListener('click', () => { home(); highlight = null; popup = null; scheduleFull(); });

  marksEl.addEventListener('click', (ev) => {
    if (box.dataset.justDragged) return;
    const c = ev.target.closest('[data-copycode]');
    if (c) { copyWithToast(c.dataset.copycode, points[popup]?.name || ''); return; }
  });
  box.addEventListener('click', (ev) => {
    if (box.dataset.justDragged || ev.target.closest('.map-pop, .map-ctrl')) return;
    const i = pointAt(ev);
    if (i >= 0) { popup = i; pulse = null; popArmed = ev.pointerType !== 'touch'; popCancel(); draw(); return; }
    if (popup !== null || pulse !== null) { popup = null; draw(); }
  });

  // ---------------- panneau latéral
  root.querySelectorAll('[data-layer]').forEach((cb) => cb.addEventListener('change', () => {
    state.set('mapLayersGlobal', { ...layersOn(), [cb.dataset.layer]: cb.checked });
    draw();
  }));
  root.querySelector('.map-side').addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-map]');
    if (a) { highlight = mapsList.find((x) => x.id === Number(a.dataset.map)) || null; popup = null; if (highlight) fitRect(highlight.rect); else draw(); }
    const pt = ev.target.closest('[data-pt]');
    if (pt) {
      const i = Number(pt.dataset.pt);
      const p = points[i];
      if (!layersOn()[p.type]) state.set('mapLayersGlobal', { ...layersOn(), [p.type]: true });
      root.querySelector(`[data-layer="${p.type}"]`).checked = true;
      popup = i; pulse = i; highlight = mapsList.find((m) => m.name === p.map) || null;
      centerOn(p.x, p.y, highlight ? Math.min(W / ((highlight.rect[1][0] - highlight.rect[0][0]) * 1.3), H / ((highlight.rect[1][1] - highlight.rect[0][1]) * 1.3)) : 0);
    }
  });
  let wSeq = 0;
  /** Lieux d'obtention d'un objet (wiki) : repères numérotés sur la carte et liste dans le panneau. */
  async function showDrops(link) {
    const out = root.querySelector('#mp-results');
    out.innerHTML = `<div class="map-drops">${loading(t('map.items.loading'))}</div>`;
    const r = await itemDrops(link).catch(() => null);
    const placesR = await Promise.all((r?.places || []).slice(0, 12).map(async (p) => ({ p, at: await resolvePlace(p.text).catch(() => null) })));
    const codesR = await resolveCodes((r?.codes || []).map((c) => c.code)).catch(() => []);
    drops = [];
    const rows = [];
    placesR.forEach(({ p, at }) => {
      const lbl = at ? `${at.sector ? `${at.sector.name}, ` : ''}${at.map.name}` : p.text;
      const dup = rows.find((x) => x.text === lbl);
      if (dup) { dup.via ||= p.via; return; } // même lieu cité par l'objet et par la créature
      if (at) { drops.push({ x: at.coord[0], y: at.coord[1], label: `${at.sector ? `${at.sector.name}, ` : ''}${at.map.name}` }); rows.push({ k: drops.length, text: drops[drops.length - 1].label, via: p.via, wp: at.wp }); }
      else rows.push({ k: null, text: p.text, via: p.via });
    });
    codesR.forEach((c, i) => { if (!rows.some((x) => x.wp?.code === c.code) && !drops.some((dp) => dp.x === c.coord[0] && dp.y === c.coord[1])) { drops.push({ x: c.coord[0], y: c.coord[1], label: `${c.name}, ${c.map.name}` }); rows.push({ k: drops.length, text: drops[drops.length - 1].label, via: r.codes[i]?.via, wp: { code: c.code, name: c.name } }); } });
    if (!out.isConnected) return;
    out.innerHTML = `<div class="map-drops">
      <div class="row"><b style="flex:1">${esc(r?.title || link.title)}</b><button class="btn small" id="mp-drops-x">${esc(t('map.items.clear'))}</button></div>
      ${r?.hint ? (getLang() !== 'en' && !r.base?.includes('wiki-fr') ? `<details class="lgx-wiki-more small"><summary>💡 ${esc(t('lgx.wiki.en'))}</summary><p class="small">${esc(r.hint)}</p></details>` : `<p class="small">💡 ${esc(r.hint)}</p>`) : ''}
      ${rows.length ? `<ol class="map-drops-l">${rows.map((x) => `<li ${x.k ? `data-drop="${x.k - 1}"` : ''}>${x.k ? `<span class="mk-drop-n">${x.k}</span>` : '📍'} ${esc(x.text)}${x.via ? ` <span class="small muted">— ${esc(x.via)}</span>` : ''}${x.wp ? ` <button class="lgx-wp" data-wcopy="${esc(x.wp.code)}"><code>${esc(x.wp.code)}</code></button>` : ''}</li>`).join('')}</ol>`
        : `<p class="small muted">${esc(t('map.items.none'))}</p>`}
      ${r?.url ? `<p class="small muted">${esc(t('ach.source'))} : <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.base?.includes('wiki-fr') ? t('ach.src.wikifr') : t('ach.src.wikien'))}</a></p>` : ''}
    </div>`;
    popup = null; pulse = null; highlight = null;
    if (drops.length) {
      const xs = drops.map((dp) => dp.x), ys = drops.map((dp) => dp.y);
      fitRect([[Math.min(...xs) - 600, Math.min(...ys) - 600], [Math.max(...xs) + 600, Math.max(...ys) + 600]], 0.4);
    } else draw();
  }
  root.querySelector('#mp-results').addEventListener('click', (ev) => {
    const w = ev.target.closest('[data-witem]');
    if (w) { ev.preventDefault(); ev.stopPropagation(); try { showDrops(JSON.parse(w.dataset.witem)); } catch { /* ignore */ } return; }
    if (ev.target.closest('#mp-drops-x')) { drops = []; root.querySelector('#mp-results').innerHTML = ''; draw(); return; }
    const cp = ev.target.closest('[data-wcopy]');
    if (cp) { ev.stopPropagation(); copyWithToast(cp.dataset.wcopy); return; }
    const dr = ev.target.closest('[data-drop]');
    if (dr) { const dp = drops[Number(dr.dataset.drop)]; if (dp) centerOn(dp.x, dp.y, Math.min(S_MAX, sMin() * 12)); }
  });
  root.querySelector('#mp-search').addEventListener('input', debounce((ev) => {
    const q = ev.target.value.trim().toLowerCase();
    const out = root.querySelector('#mp-results');
    if (q.length < 2) { out.innerHTML = ''; return; }
    const maps = mapsList.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 8);
    const pts = [];
    points.forEach((p, i) => { if (pts.length < 12 && p.type !== 'skill' && p.type !== 'mastery' && p.name.toLowerCase().includes(q)) pts.push(i); });
    out.innerHTML = `${(maps.length || pts.length) ? `<div class="region-list">
      ${maps.map((m) => `<a data-map="${m.id}">▭ ${esc(m.name)} <span class="small">${esc(m.region)}</span></a>`).join('')}
      ${pts.map((i) => `<a data-pt="${i}"><img class="mk-ico" src="${iconFor(points[i])}" alt=""> ${esc(points[i].name)} <span class="small">${esc(points[i].map)}</span></a>`).join('')}
    </div>` : ''}${q.length >= 3 ? `<div id="mp-witems"><div class="small muted">${esc(t('map.items.searching'))}</div></div>` : (maps.length || pts.length) ? '' : `<div class="small muted">${esc(t('common.noResult'))}</div>`}`;
    // v0.85 : objets et créatures du wiki → « où l'obtenir » sur la carte
    if (q.length >= 3) {
      const seq = ++wSeq;
      wikiSearch(ev.target.value.trim()).then((list) => {
        const box2 = root.querySelector('#mp-witems');
        if (seq !== wSeq || !box2) return;
        box2.innerHTML = list.length ? `<h4 class="map-items-h">${esc(t('map.items.title'))}</h4><div class="region-list">${list.map((w) => `<a data-witem='${esc(JSON.stringify(w))}'>🔎 ${esc(w.title)} <span class="small">${esc(w.base.includes('wiki-fr') ? 'wiki FR' : 'wiki EN')}</span></a>`).join('')}</div>`
          : (maps.length || pts.length) ? '' : `<div class="small muted">${esc(t('common.noResult'))}</div>`;
      });
    }
  }, 120));

  // v0.85 : ouverture demandée par un autre module (Armurerie : lieu d'un objectif, point de passage)
  function applyFocus() {
    const f = state.get('mapFocus');
    if (!f || Date.now() - (f.at || 0) > 120e3) return;
    state.set('mapFocus', null);
    if (f.item) { showDrops(f.item); return; }
    highlight = mapsList.find((m) => m.id === f.map) || null;
    if (highlight) fitRect(highlight.rect, 0.3);
    const i = f.poi || f.code ? points.findIndex((p) => p.code === (f.code || poiChatLink(f.poi))) : -1;
    if (i >= 0) {
      const p = points[i];
      if (!layersOn()[p.type]) { state.set('mapLayersGlobal', { ...layersOn(), [p.type]: true }); const cb = root.querySelector(`[data-layer="${p.type}"]`); if (cb) cb.checked = true; }
      popup = i; pulse = i;
      centerOn(p.x, p.y, 0);
    } else if (Array.isArray(f.coord)) centerOn(f.coord[0], f.coord[1], 0);
  }

  // Taille du cadre : la vue s'adapte (et reste "couvrante") si la fenêtre change
  let first = true;
  const ro = new ResizeObserver(() => {
    W = box.clientWidth; H = box.clientHeight;
    if (!W || !H) return;
    if (first) { first = false; home(); applyFocus(); } else clampView();
    stageS = -1; scheduleFull();
  });
  ro.observe(box);

  return () => {
    ro.disconnect(); cancelAnimationFrame(rafFull); cancelAnimationFrame(rafPan); cancelAnimationFrame(rafLive); unguard();
    // v0.96 — mémoire rendue tout de suite : canevas, icônes pré-rendues, tuiles
    dropBack(); tileEls.forEach((img) => { img.src = ''; }); tileEls.clear();
    sprites.forEach((sp) => { sp.c.width = sp.c.height = 0; }); sprites.clear(); imgs.clear();
    cvs.width = cvs.height = 0;
  };
}
