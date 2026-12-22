// Guild Wars 1 — Carte interactive (CAR-01 à CAR-06).
// Fond de carte, icônes et positions des lieux : carte interactive de that_shaman
// (https://www.thatshaman.com/tools/gw1map/), tuiles tirées des cartes du jeu.
// Convention (identique à ce site) : Leaflet CRS.Simple, zoom 0 à 4 ; les coordonnées sont les pixels du zoom 4.
// Boss d'élite (capture de compétences) : build-wars/gw1-database (MIT), recalés sur ce repère par
// ajustement affine sur les avant-postes communs (écart médian ≈ 12 px au zoom maximal).

import { star } from '../favs.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, debounce } from '../util.js';
import { loading, errorBox } from '../ui.js';
import { PROFESSIONS, profIcon, skillIcon } from '../gw1/constants.js';
import { loadSkills, skillTooltip, norm } from '../gw1/skills.js';
import { PINS } from '../gw1/endgame-pins.js';
import { ZONES, WEAPONS, PLACE_FR } from '../gw1/endgame-guides.js';
import { SETS } from '../gw1/endgame-armor.js';
import { mountXotecha } from '../gw1/xotecha.js';
import { artUrl } from '../gw1/afterlife.js';

const BASE = 'https://www.thatshaman.com/tools/gw1map/';
const TILE = 256;
const NATIVE_ZOOM = 4;
const CONTINENTS = [1, 2, 3, 0, 4, 5]; // ordre du menu
const LAYERS = ['locations', 'areas', 'bosses', 'endgame'];
// v0.42 — épingles End game : armuriers, fabricants d'armes d'élite et accès aux zones d'élite
const PIN_SVG = {
  armor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/></svg>',
  weapon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 3H21v6.5L9 21.5 2.5 15z"/><path d="m5 13 6 6"/></svg>',
  entry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V8a7 7 0 0 1 14 0v13"/><path d="M3 21h18M12 12v4"/></svg>',
  // v0.48 — repères posés depuis le Grimoire : boss à capturer / quête
  hunt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>',
  quest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10M12 19h.01"/></svg>',
};

// Couleur des points en vue d'ensemble (CAR-03 : petits points comme dans l'interface du jeu)
const dotClass = (type) => (/^city|^challenge|zaishen|vortex|gate_of/.test(type) ? 'gold' : /^mission/.test(type) ? 'gold' : /^outpost|guildhall/.test(type) ? 'white' : 'grey');
// v0.49 — icônes officielles en haute définition (Guild Wars Wiki) pour les points de voyage ; sinon celles de that_shaman
const GWW = 'https://wiki.guildwars.com/images/';
const OFFICIAL_ICON = {
  mission: '4/4a/MissionIcon.png', travel: '3/39/Travel.png',
  outpost_cantha: 'a/a4/FactionsOutpostIcon.png', outpost_cantha_kurzick: 'a/a4/FactionsOutpostIcon.png', outpost_cantha_luxon: 'a/a4/FactionsOutpostIcon.png',
  mission_cantha: '2/2d/FactionsMissionIcon.png', mission_cantha_kurzick: '2/2d/FactionsMissionIcon.png', mission_cantha_luxon: '2/2d/FactionsMissionIcon.png',
  outpost_elona: 'f/fd/NightfallOutpostIcon.png', mission_elona: '7/75/NightfallMissionIcon.png',
  outpost_realm: '4/4f/NightfallTormentOutpostIcon.png', mission_realm: 'b/b6/NightfallTormentMissionIcon.png',
};
const iconUrl = (type) => (OFFICIAL_ICON[type] ? GWW + OFFICIAL_ICON[type] : `${BASE}resources/icons/${type}.png`);
// Logos officiels des campagnes pour choisir la carte
const CONT_LOGO = { 1: '6/69/Guild_Wars_Prophecies_logo.png', 2: 'b/ba/Guild_Wars_Factions_logo.png', 3: 'e/e5/Guild_Wars_Nightfall_logo.png', 0: '6/69/Guild_Wars_Prophecies_logo.png', 4: '3/32/Guild_Wars_logo.png', 5: 'e/e5/Guild_Wars_Nightfall_logo.png' };
// Ports reliés par bateau (voyage entre continents, comme en jeu)
const PORTS = { 1: { fr: 'Arche du Lion', en: 'Lion’s Arch' }, 2: { fr: 'Centre de Kaineng', en: 'Kaineng Center' }, 3: { fr: 'Kamadan, joyau d’Istan', en: 'Kamadan, Jewel of Istan' }, 4: { fr: 'Plage d’embarquement', en: 'Embark Beach' } };
const wikiUrl = (w) => `https://wiki.guildwars.com/wiki/${encodeURIComponent(w).replace(/%2F/g, '/')}`;

let dataCache = null;
async function loadData() {
  if (!dataCache) {
    dataCache = Promise.all([
      fetch('assets/gw1/map.json').then((r) => r.json()),
      fetch('assets/gw1/bosses.json').then((r) => r.json()),
    ]).catch((e) => { dataCache = null; throw e; });
  }
  return dataCache;
}

export async function mount(root) {
  root.innerHTML = loading();
  let conts, bossRows, db;
  try { [[conts, bossRows], db] = await Promise.all([loadData(), loadSkills()]); } catch (e) { root.innerHTML = errorBox(e); return; }
  const L = (o) => (o ? o[getLang() === 'en' ? 'en' : 'fr'] : '');

  // Point à afficher en arrivant (depuis le Grimoire : « voir sur la carte »)
  const focus = state.get('gw1MapFocus');
  const mark = focus?.mark ? { ...focus.mark, c: focus.c } : null;
  if (focus) state.set('gw1MapFocus', null);
  let cid = focus?.c ?? (CONTINENTS.includes(state.get('gw1MapCont')) ? state.get('gw1MapCont') : 1);
  const layersOn = () => ({ locations: true, areas: true, bosses: false, endgame: true, ...(state.get('gw1MapLayers') || {}) });
  if (focus?.boss) state.set('gw1MapLayers', { ...layersOn(), bosses: true });
  if (focus?.pin && !focus.mark) state.set('gw1MapLayers', { ...layersOn(), endgame: true });
  const isEn = () => getLang() === 'en';
  const placeName = (p) => (isEn() ? p : PLACE_FR[p] || p);
  const pinRole = (k) => t(`gw1m.pin.${k}`);

  // Xotecha (Afterlife) : pas encore de carte du jeu, l'île se découvre en images à la place de la carte
  let xo = !focus && state.get('gw1MapCont') === 'xotecha';

  root.innerHTML = `
    <div class="gw1-conts" id="m-conts"></div>
    <div id="m-xo" hidden></div>
    <div class="map-wrap">
      <div class="map-side card stack">
        <input class="input" id="m-q" type="search" placeholder="${esc(t('gw1m.search'))}" autocomplete="off">
        <div id="m-results"></div>
        <div><h3>${esc(t('map.layers'))}</h3><div class="layer-list" id="m-layers"></div>
          <p class="small muted">${esc(t('map.globalHint'))}</p></div>
        <div><h3>${esc(t('map.regions'))}</h3><div class="region-list" id="m-regions"></div></div>
        <p class="small muted">${esc(t('gw1m.credit'))} <a href="https://www.thatshaman.com/tools/gw1map/" target="_blank" rel="noopener">thatshaman.com</a></p>
      </div>
      <div class="map-box map-zoom gw1-mapbox" id="m-box" tabindex="0">
        <div class="map-stage" id="m-stage">
          <div class="map-layer" id="m-tiles"></div>
          <div class="map-layer" id="m-labels"></div>
          <div class="map-layer" id="m-marks"></div>
        </div>
        <div class="map-ctrl">
          <button id="m-in" title="${esc(t('map.zoomIn'))}">+</button>
          <button id="m-out" title="${esc(t('map.zoomOut'))}">−</button>
          <button id="m-home" title="${esc(t('map.home'))}">⌂</button>
        </div>
        <div class="map-zoomlvl" id="m-zoomlvl"></div>
      </div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const box = $('#m-box'), stage = $('#m-stage'), tilesEl = $('#m-tiles'), labelsEl = $('#m-labels'), marksEl = $('#m-marks');
  labelsEl.style.transformOrigin = marksEl.style.transformOrigin = '0 0';

  // ---------------- données du continent courant
  let C, points, areas, regions;
  function buildContinent() {
    C = conts.find((c) => c.id === cid) || conts[1];
    points = []; areas = []; regions = [];
    C.regions.forEach((r) => {
      const locs = [];
      r.locations.forEach(([type, x, y, name, wiki, label]) => {
        const p = { kind: 'loc', type, x, y, name, label: label || name, wiki: wiki || name.replace(/ /g, '_'), region: r.name };
        if (type === 'travel') { p.name = t('gw1m.voyage'); p.label = t('gw1m.voyage'); }
        points.push(p); locs.push(p);
      });
      r.areas.forEach(([x, y, name, wiki]) => areas.push({ x, y, name, wiki: wiki || name.replace(/ /g, '_'), region: r.name }));
      if (locs.length || r.areas.length) regions.push({ name: r.name, locs, areas: r.areas.length });
    });
    bossRows.filter((b) => b[0] === C.id).forEach(([, name, prof, elite, x, y, region]) => {
      const s = db.byId.get(elite);
      points.push({ kind: 'boss', type: 'boss', x, y, name, prof, elite, skill: s, region, wiki: name.replace(/ /g, '_') });
    });
    PINS.filter((q) => q.c === C.id).forEach((q) => points.push({ ...q, kind: 'pin', type: q.kind, name: q.npc || q.at }));
    // Repère temporaire demandé par un autre onglet (Grimoire : boss sans position connue, donneur de quête…)
    if (mark && mark.c === C.id) {
      let xy = null;
      C.regions.forEach((r) => {
        r.locations.forEach(([, x, y, name]) => { if (!xy && name === mark.place) xy = [x, y]; });
        r.areas.forEach(([x, y, name]) => { if (!xy && name === mark.place) xy = [x, y]; });
      });
      if (xy) points.push({ kind: 'pin', type: mark.type || 'hunt', id: '__mark', tmp: true, x: xy[0], y: xy[1], npc: mark.label, at: mark.place, sub: mark.sub, wiki: mark.wiki, approx: mark.approx, name: mark.label });
    }
  }

  // ---------------- géométrie (même moteur que la carte GW2)
  let W0, H0, s = 1, tx = 0, ty = 0, W = 0, H = 0, popup = null, pulse = null;
  const S_MAX = 1;
  const sMin = () => Math.max(W / W0, H / H0);
  const toStage = (x, y) => [x * s, y * s];
  function clampView() { s = Math.min(S_MAX, Math.max(sMin(), s)); tx = Math.min(0, Math.max(W - W0 * s, tx)); ty = Math.min(0, Math.max(H - H0 * s, ty)); }
  // v0.96 — la taille de la scène ne change qu'au zoom : pendant un glisser, seule la translation bouge (pas de mise en page)
  let stageS = -1;
  function applyTransform() {
    if (s !== stageS) { stage.style.width = `${W0 * s}px`; stage.style.height = `${H0 * s}px`; stageS = s; }
    stage.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`; // v0.97.2 : au pixel entier (voir map.js)
  }
  function home() { s = sMin(); tx = (W - W0 * s) / 2; ty = (H - H0 * s) / 2; clampView(); }
  // v0.34 (EVO-06) — bulle de survol fiable : suit l'élément réellement sous la souris,
  // disparaît en quittant la carte, au zoom, au déplacement et quand les points sont redessinés (pas de bulle « fantôme »).
  let tip = null, tipEl = null;
  function hideTip() { tipEl = null; if (tip) tip.hidden = true; }
  function zoomAt(f, px = W / 2, py = H / 2, live = false) {
    const old = s; s = Math.min(S_MAX, Math.max(sMin(), s * f)); if (s === old) return;
    tx = px - (px - tx) * (s / old); ty = py - (py - ty) * (s / old); clampView(); live ? scheduleLive() : scheduleFull();
  }
  function centerOn(x, y, scale) { s = Math.min(S_MAX, Math.max(sMin(), scale ?? s)); tx = W / 2 - x * s; ty = H / 2 - y * s; clampView(); scheduleFull(); }

  let rafF = 0, rafP = 0;
  // v0.97.2 — zoom à la molette (comme la carte GW2) : les icônes et les noms déjà dessinés sont simplement agrandis,
  // puis redessinés nets quand le zoom marque une pause ; les refaire à chaque cran coûtait jusqu'à 50 ms.
  let drawnS = 1;
  const liveEnd = debounce(() => scheduleFull(), 140);
  function scheduleLive() {
    hideTip(); cancelAnimationFrame(rafF);
    rafF = requestAnimationFrame(() => {
      applyTransform(); drawTiles();
      marksEl.style.willChange = labelsEl.style.willChange = 'transform'; // agrandis tels quels, sans être redessinés
      marksEl.style.transform = labelsEl.style.transform = `scale(${s / drawnS})`;
      liveEnd();
    });
  }
  function scheduleFull() { cancelAnimationFrame(rafF); rafF = requestAnimationFrame(() => { applyTransform(); drawTiles(); draw(); }); }
  // v0.96 — glisser : les noms (placement anti-chevauchement) sont recalculés quand le mouvement marque une pause
  const labelsLater = debounce(() => drawLabels(), 90);
  function schedulePan() { cancelAnimationFrame(rafP); rafP = requestAnimationFrame(() => { hideTip(); applyTransform(); drawTiles(); labelsLater(); }); }

  const tileEls = new Map(); let tileZ = -1;
  function drawTiles() {
    const z = Math.max(0, Math.min(NATIVE_ZOOM, Math.ceil(NATIVE_ZOOM + Math.log2(s * (window.devicePixelRatio || 1)))));
    if (z !== tileZ) { tileEls.forEach((i) => i.remove()); tileEls.clear(); tileZ = z; }
    const u = TILE * 2 ** (NATIVE_ZOOM - z), px = u * s;
    const ux0 = -tx / s, uy0 = -ty / s, ux1 = ux0 + W / s, uy1 = uy0 + H / s;
    const need = new Set();
    for (let x = Math.max(0, Math.floor(ux0 / u)); x <= Math.floor(ux1 / u); x++) {
      for (let y = Math.max(0, Math.floor(uy0 / u)); y <= Math.floor(uy1 / u); y++) {
        if (x * u >= W0 || y * u >= H0) continue;
        const k = `${z}/${x}/${y}`; need.add(k);
        let img = tileEls.get(k);
        if (!img) {
          img = new Image(); img.className = 'tile'; img.alt = ''; img.draggable = false;
          img.decoding = 'async';
          img.onerror = () => { img.dataset.failed = '1'; img.style.visibility = 'hidden'; };
          img.src = `${BASE}tiles/${C.id}/${z}/${x}/${y}.jpg`;
          tilesEl.appendChild(img); tileEls.set(k, img);
        }
        if (img._s !== s) { // la position d'une tuile ne dépend que de l'échelle
          img.style.cssText = `left:${x * px}px;top:${y * px}px;width:${px + 1}px;height:${px + 1}px${img.dataset.failed ? ';visibility:hidden' : ''}`;
          img._s = s;
        }
      }
    }
    tileEls.forEach((img, k) => { if (!need.has(k)) { img.remove(); tileEls.delete(k); } });
    $('#m-zoomlvl').textContent = `×${(s / sMin()).toFixed(1)}`;
    $('#m-in').disabled = s >= S_MAX - 1e-9; $('#m-out').disabled = s <= sMin() + 1e-9;
  }

  // Noms : zones explorables au zoom moyen, noms des lieux au zoom fort, sans chevauchement
  function drawLabels() {
    const on = layersOn();
    const rel = s / sMin();
    const placed = [];
    const vx0 = -tx - 150, vy0 = -ty - 80, vx1 = -tx + W + 150, vy1 = -ty + H + 80;
    const fits = (x, y, w, h) => {
      if (x + w / 2 < vx0 || x - w / 2 > vx1 || y + h / 2 < vy0 || y - h / 2 > vy1) return false;
      const b = [x - w / 2 - 4, y - h / 2 - 2, x + w / 2 + 4, y + h / 2 + 2];
      if (placed.some((o) => b[0] < o[2] && o[0] < b[2] && b[1] < o[3] && o[1] < b[3])) return false;
      placed.push(b); return true;
    };
    let html = '';
    // Les icônes réservent leur place d'abord
    const half = (rel < 1.8 ? 22 : rel < 3 ? 27 : rel < 6 ? 33 : 40) / 2;
    if (on.locations && rel >= 1.5) points.forEach((p) => { if (p.kind === 'loc') { const [x, y] = toStage(p.x, p.y); const h2 = p.type === 'travel' ? half * 2 : half; placed.push([x - h2, y - h2, x + h2, y + h2]); } });
    if (on.areas && rel >= 1.5) {
      const px = rel < 3 ? 13 : 15;
      areas.forEach((a) => {
        const [x, y] = toStage(a.x, a.y);
        if (!fits(x, y, a.name.length * px * 0.5, px * 1.3)) return;
        html += `<div class="map-label gw1-area" style="left:${x}px;top:${y}px;font-size:${px}px">${esc(a.name)}</div>`;
      });
    }
    if (on.locations && rel >= 3) {
      points.forEach((p) => {
        if (p.kind !== 'loc') return;
        const [x, y] = toStage(p.x, p.y);
        const lines = p.label.split('\n');
        const w = Math.max(...lines.map((l) => l.length)) * 6.3, h = 15 * lines.length;
        const off = (p.type === 'travel' ? half * 2 : half) + 3;
        if (!fits(x, y + off + h / 2, w, h)) return;
        html += `<div class="map-label gw1-loc${p.type === 'travel' ? ' gw1-voy' : ''}" style="left:${x}px;top:${y + off + h / 2}px">${lines.map(esc).join('<br>')}</div>`;
      });
    }
    labelsEl.style.transform = '';
    labelsEl.innerHTML = html;
  }

  function draw() {
    const on = layersOn();
    const rel = s / sMin();
    // v0.49 : plus de petits points — icônes officielles à toutes les échelles, plus grandes (demande de l'utilisateur)
    const dots = false;
    const size = rel < 1.8 ? 22 : rel < 3 ? 27 : rel < 6 ? 33 : 40;
    marksEl.style.setProperty('--mk', `${size}px`);
    let html = '';
    points.forEach((p, i) => {
      if (p.kind === 'loc' && !on.locations) return;
      if (p.kind === 'boss' && !on.bosses) return;
      if (p.kind === 'pin' && !on.endgame && !p.tmp) return;
      const [x, y] = toStage(p.x, p.y);
      if (p.kind === 'pin') { html += `<span class="egpin k-${p.type}${pulse === i ? ' pulse' : ''}" data-i="${i}" style="left:${x}px;top:${y}px">${PIN_SVG[p.type]}</span>`; return; }
      if (p.kind === 'boss') {
        html += `<img class="mk gw1-boss${pulse === i ? ' pulse' : ''}" data-i="${i}" src="${skillIcon(p.elite)}" alt="" draggable="false" style="left:${x}px;top:${y}px">`;
      } else if (dots) {
        html += `<span class="gw1-dot ${dotClass(p.type)}${pulse === i ? ' pulse' : ''}" data-i="${i}" style="left:${x}px;top:${y}px"></span>`;
      } else {
        html += `<img class="mk gw1-ico ${p.type}${pulse === i ? ' pulse' : ''}" data-i="${i}" src="${iconUrl(p.type)}" alt="" draggable="false" style="left:${x}px;top:${y}px">`;
      }
    });
    hideTip();
    drawnS = s; marksEl.style.transform = labelsEl.style.transform = marksEl.style.willChange = labelsEl.style.willChange = '';
    marksEl.innerHTML = html + (popup !== null ? popupHtml() : '');
    drawLabels();
  }

  function popupHtml() {
    const p = points[popup];
    const [x, y] = toStage(p.x, p.y);
    const below = y + ty < 220;
    if (p.kind === 'pin') {
      const nm = (o) => o[isEn() ? 'en' : 'fr'];
      const items = [
        ...(p.sets || []).map((id) => { const s = SETS.find((x) => x.id === id); return s ? `<li><a href="#/gw1-endgame" data-eg="armor|${s.id}">${esc(isEn() ? s.en : s.fr)}</a></li>` : ''; }),
        ...(p.wpn || []).map((id) => { const w = WEAPONS.find((x) => x.id === id); return w ? `<li><a href="#/gw1-endgame" data-eg="weapons|${w.id}">${esc(nm(w.name))}</a></li>` : ''; }),
        ...(p.zones || []).map((id) => { const z = ZONES.find((x) => x.id === id); return z ? `<li><a href="#/gw1-endgame" data-eg="zones|${z.id}">${esc(nm(z.name))}</a></li>` : ''; }),
      ].join('');
      return `<div class="map-pop ${below ? 'below' : ''}" style="left:${x}px;top:${y}px">
        <div class="row" style="gap:8px"><span class="egpin static k-${p.type}">${PIN_SVG[p.type]}</span><b>${esc(p.npc || placeName(p.at))}</b></div>
        <div class="small muted">${esc(pinRole(p.type))} · ${esc(placeName(p.at))}${p.approx ? ` · ${esc(t('gw1m.approx'))}` : ''}</div>
        ${items ? `<ul class="eg-pop-list">${items}</ul>` : ''}
        ${p.sub ? `<p class="small" style="margin:6px 0 0;max-width:280px">${esc(p.sub)}</p>` : ''}
        <div class="row" style="gap:6px;margin-top:6px">${p.tmp ? '' : `<a class="btn" href="#/gw1-endgame" data-eg="${p.sets ? 'armor|' + p.sets[0] : p.wpn ? 'weapons|' + p.wpn[0] : 'zones|' + (p.zones || ['fow'])[0]}">${esc(t('gw1m.pin.open'))}</a>`}
        <a class="btn" href="${wikiUrl(p.wiki || p.at)}" target="_blank" rel="noopener">${esc(t('gw1.wiki'))}</a></div></div>`;
    }
    if (p.kind === 'boss') {
      return `<div class="map-pop gw1-pop ${below ? 'below' : ''}" style="left:${x}px;top:${y}px">
        <div class="row" style="gap:8px"><img src="${profIcon(p.prof)}" alt="" width="22" height="22"><b>${esc(p.name)}</b>${star({ k: 'gw1-map', id: `${cid}:${p.name}`, n: p.name, s: `${t('gw1m.boss')} · ${p.region}`, i: 'assets/gw1/nav/map.webp', c: cid, boss: true })}</div>
        <div class="small muted">${esc(t('gw1m.boss'))} · ${esc(L(PROFESSIONS[p.prof]))} · ${esc(p.region)}</div>
        ${p.skill ? skillTooltip(p.skill) : ''}
        <div class="row" style="gap:6px;margin-top:6px"><a class="btn" href="${wikiUrl(p.wiki)}" target="_blank" rel="noopener">${esc(t('gw1.wiki'))}</a>
        <span class="small muted">${esc(t('gw1m.approx'))}</span></div></div>`;
    }
    if (p.type === 'travel') {
      // Bateau : voyage vers les autres continents, comme en jeu
      const port = PORTS[C.id];
      const dests = Object.keys(PORTS).map(Number).filter((c) => c !== C.id);
      return `<div class="map-pop gw1-voypop ${below ? 'below' : ''}" style="left:${x}px;top:${y}px">
        <div class="row" style="gap:8px"><img src="${iconUrl('travel')}" alt="" width="34" height="34"><div><b>${esc(t('gw1m.voyageTitle'))}</b>
          <div class="small muted">${esc(t('gw1m.voyageFrom', { p: port ? L(port) : C.name }))}</div></div></div>
        <div class="gw1-voy-dests">${dests.map((c) => `<button type="button" class="gw1-voy-dest" data-voyage="${c}">
          <img src="${GWW}${CONT_LOGO[c]}" alt=""><span><b>${esc(t(`gw1m.cont.${c}`))}</b><small>${esc(L(PORTS[c]))}</small></span></button>`).join('')}</div></div>`;
    }
    return `<div class="map-pop ${below ? 'below' : ''}" style="left:${x}px;top:${y}px">
      <div class="row" style="gap:8px"><img src="${iconUrl(p.type)}" alt="" width="22" height="22"><b>${esc(p.name)}</b>${star({ k: 'gw1-map', id: `${cid}:${p.name}`, n: p.name, s: `${t(`gw1m.type.${p.type.split('_')[0]}`, {}, p.type)} · ${p.region}`, i: 'assets/gw1/nav/map.webp', c: cid })}</div>
      <div class="small muted">${esc(t(`gw1m.type.${p.type.split('_')[0]}`, {}, p.type))} · ${esc(p.region)}</div>
      <div style="margin-top:6px"><a class="btn" href="${wikiUrl(p.wiki)}" target="_blank" rel="noopener">${esc(t('gw1.wiki'))}</a></div></div>`;
  }

  // ---------------- bulle au survol
  tip = document.createElement('div'); tip.className = 'mk-tip'; tip.hidden = true; box.appendChild(tip);
  function showTip(el) {
    const p = points[Number(el.dataset.i)]; if (!p) return;
    tip.innerHTML = p.kind === 'pin'
      ? `<span class="egpin static k-${p.type}">${PIN_SVG[p.type]}</span><span><b>${esc(p.npc || placeName(p.at))}</b> <i>— ${esc(pinRole(p.type))}</i><small>${esc(placeName(p.at))}</small></span>`
      : p.kind === 'boss'
      ? `<img src="${skillIcon(p.elite)}" alt=""><span><b>${esc(p.name)}</b> <i>— ${esc(p.skill?.name || '')}</i><small>${esc(L(PROFESSIONS[p.prof]))} · ${esc(p.region)}</small></span>`
      : `<img src="${iconUrl(p.type)}" alt=""><span><b>${esc(p.name)}</b> <i>— ${esc(t(`gw1m.type.${p.type.split('_')[0]}`, {}, p.type))}</i><small>${esc(p.region)}</small></span>`;
    const rb = box.getBoundingClientRect(), re = el.getBoundingClientRect();
    tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = re.left - rb.left + re.width / 2 - w / 2, y = re.top - rb.top - h - 8;
    if (y < 6) y = re.bottom - rb.top + 8;
    tip.style.transform = `translate(${Math.round(Math.max(6, Math.min(rb.width - w - 6, x)))}px, ${Math.round(y)}px)`;
  }
  function syncTip(target) {
    const el = target && target.closest ? target.closest('[data-i]') : null;
    if (el && !drag && marksEl.contains(el) && !el.closest('.map-pop') && Number(el.dataset.i) !== popup) { if (el !== tipEl) { tipEl = el; showTip(el); } }
    else if (tipEl) hideTip();
  }
  marksEl.addEventListener('pointerover', (ev) => syncTip(ev.target));
  box.addEventListener('pointermove', (ev) => syncTip(ev.target));
  box.addEventListener('pointerleave', hideTip);
  window.addEventListener('blur', hideTip);

  // v0.44 — la fiche ouverte d'un point se ferme quand la souris quitte le point et la fiche
  // (petit délai pour pouvoir glisser du point vers la fiche et cliquer ses boutons ; au doigt, rien ne change).
  let popArmed = false, popTimer = 0;
  const popCancel = () => { clearTimeout(popTimer); popTimer = 0; };
  const popLater = () => { if (!popTimer) popTimer = setTimeout(() => { popTimer = 0; if (popup !== null && popArmed) { popup = null; popArmed = false; draw(); } }, 350); };
  box.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse' || popup === null || drag) return;
    const m = ev.target.closest && ev.target.closest('[data-i]');
    const inside = ev.target.closest && (ev.target.closest('.map-pop') || (m && Number(m.dataset.i) === popup));
    if (inside) { popArmed = true; popCancel(); } else if (popArmed) popLater();
  });
  box.addEventListener('pointerleave', (ev) => { if (ev.pointerType === 'mouse' && popup !== null && popArmed) popLater(); });

  // v0.45 — garde-fou : la bulle de survol ne doit jamais rester affichée quand la souris n'est plus sur son point
  // (sortie rapide de la fenêtre, passage sur le menu, événement de sortie non reçu par WebView2…).
  const offTip = (target) => !(tipEl && target && (target === tipEl || (tipEl.contains && tipEl.contains(target))));
  const onDocMove = (ev) => {
    if (tipEl && offTip(ev.target)) hideTip();
    if (ev.pointerType === 'mouse' && popup !== null && popArmed && !box.contains(ev.target)) popLater();
  };
  const onDocOut = (ev) => { if (!ev.relatedTarget) { hideTip(); if (popup !== null && popArmed) popLater(); } };
  const onHide = () => { if (document.hidden) hideTip(); };
  document.addEventListener('pointermove', onDocMove, true);
  document.addEventListener('mouseout', onDocOut);
  document.addEventListener('visibilitychange', onHide);
  // Dernier recours : si le point n'est plus survolé (ou n'existe plus), la bulle disparaît.
  const tipWatch = setInterval(() => { if (tipEl && (!tipEl.isConnected || !tipEl.matches(':hover'))) hideTip(); }, 200);
  const unguard = () => { document.removeEventListener('pointermove', onDocMove, true); document.removeEventListener('mouseout', onDocOut); document.removeEventListener('visibilitychange', onHide); window.removeEventListener('blur', hideTip); clearInterval(tipWatch); clearTimeout(popTimer); tip?.remove(); };

  // ---------------- interactions (limitées à la carte)
  box.addEventListener('wheel', (ev) => {
    ev.preventDefault(); ev.stopPropagation(); hideTip();
    const r = box.getBoundingClientRect();
    zoomAt(1.25 ** Math.max(-3, Math.min(3, -ev.deltaY / 100)), ev.clientX - r.left, ev.clientY - r.top, true);
  }, { passive: false });
  let drag = null;
  box.addEventListener('pointerdown', (ev) => { if (ev.button !== 0 || ev.target.closest('.map-ctrl, .map-pop')) return; drag = { x: ev.clientX, y: ev.clientY, tx, ty, moved: false, id: ev.pointerId }; });
  box.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
    if (!drag.moved) { drag.moved = true; hideTip(); box.setPointerCapture(drag.id); box.classList.add('dragging'); }
    tx = drag.tx + dx; ty = drag.ty + dy; clampView(); schedulePan();
  });
  const endDrag = () => { if (drag?.moved) { box.classList.remove('dragging'); box.dataset.justDragged = '1'; setTimeout(() => { delete box.dataset.justDragged; }, 0); } drag = null; };
  box.addEventListener('pointerup', endDrag); box.addEventListener('pointercancel', endDrag);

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
  box.addEventListener('dblclick', (ev) => { if (ev.target.closest('.map-ctrl, .map-pop')) return; const r = box.getBoundingClientRect(); zoomAt(2, ev.clientX - r.left, ev.clientY - r.top); });
  box.addEventListener('keydown', (ev) => {
    const k = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[ev.key];
    if (k) { tx += k[0]; ty += k[1]; clampView(); schedulePan(); ev.preventDefault(); }
    if (ev.key === '+' || ev.key === '=') zoomAt(1.5);
    if (ev.key === '-') zoomAt(1 / 1.5);
    if (ev.key === '0' || ev.key === 'Home') { home(); scheduleFull(); }
  });
  $('#m-in').addEventListener('click', () => zoomAt(1.5));
  $('#m-out').addEventListener('click', () => zoomAt(1 / 1.5));
  $('#m-home').addEventListener('click', () => { home(); popup = null; scheduleFull(); });
  marksEl.addEventListener('click', (ev) => {
    if (box.dataset.justDragged) return;
    const vy = ev.target.closest('[data-voyage]');
    if (vy) {
      ev.stopPropagation();
      cid = Number(vy.dataset.voyage); state.set('gw1MapCont', cid); switchContinent();
      const i = points.findIndex((q) => q.kind === 'loc' && q.type === 'travel');
      if (i >= 0) { popup = null; pulse = i; centerOn(points[i].x, points[i].y, sMin() * 3); }
      return;
    }
    const eg = ev.target.closest('[data-eg]');
    if (eg) { const [tab, id] = eg.dataset.eg.split('|'); state.set('gw1EgGo', { tab, [tab === 'armor' ? 'set' : tab === 'weapons' ? 'wpn' : 'zone']: id }); return; }
    const d = ev.target.closest('[data-i]');
    if (d) { popup = Number(d.dataset.i); pulse = null; popArmed = ev.pointerType !== 'touch'; popCancel(); hideTip(); draw(); return; }
    if (!ev.target.closest('.map-pop')) { popup = null; draw(); }
  });
  box.addEventListener('click', (ev) => {
    if (box.dataset.justDragged) return;
    if (ev.target === box || ev.target === stage || ev.target.closest('#m-tiles')) { popup = null; draw(); }
  });

  // ---------------- panneau latéral
  function renderSide() {
    $('#m-conts').innerHTML = CONTINENTS.map((id) => {
      const c = conts.find((x) => x.id === id);
      return `<button type="button" class="gw1-cont ${!xo && id === cid ? 'on' : ''}" data-cont="${id}" aria-pressed="${!xo && id === cid}" title="${esc(t(`gw1m.cont.${id}`, {}, c?.name || id))}">
        <img src="${GWW}${CONT_LOGO[id]}" alt="" onerror="this.remove()"><span>${esc(t(`gw1m.cont.${id}`, {}, c?.name || id))}</span></button>`;
    }).join('') + `<button type="button" class="gw1-cont gw1-cont-xo ${xo ? 'on' : ''}" data-cont="xotecha" aria-pressed="${xo}" style="--art:url('${artUrl('portails', true)}')"><span>Xotecha<small>Afterlife</small></span></button>`;
    const on = layersOn();
    const nLoc = points.filter((p) => p.kind === 'loc').length, nBoss = points.filter((p) => p.kind === 'boss').length, nPin = points.filter((p) => p.kind === 'pin').length;
    $('#m-layers').innerHTML = LAYERS.map((l) => `<label><input type="checkbox" data-layer="${l}" ${on[l] ? 'checked' : ''} ${(l === 'bosses' && !nBoss) || (l === 'endgame' && !nPin) ? 'disabled' : ''}>
      ${l === 'locations' ? `<img class="mk-ico" src="${iconUrl('outpost')}" alt="">` : l === 'bosses' ? '<span class="gw1-dot gold static"></span>' : l === 'endgame' ? `<span class="egpin static k-armor">${PIN_SVG.armor}</span>` : '<span class="mk-ico gw1-a">A</span>'}
      ${esc(t(`gw1m.layer.${l}`))} <span class="muted small">(${l === 'locations' ? nLoc : l === 'areas' ? areas.length : l === 'endgame' ? nPin : nBoss})</span></label>`).join('');
    $('#m-regions').innerHTML = regions.map((r) => `<details><summary>${esc(r.name)} <span class="muted small">(${r.locs.length})</span></summary>
      ${r.locs.map((p) => `<a data-pt="${points.indexOf(p)}"><img class="mk-ico" src="${iconUrl(p.type)}" alt=""> ${esc(p.name)}</a>`).join('')}</details>`).join('');
  }
  function goTo(i) {
    const p = points[i];
    const on = layersOn();
    if (p.kind === 'boss' && !on.bosses) { state.set('gw1MapLayers', { ...on, bosses: true }); renderSide(); }
    if (p.kind === 'pin' && !on.endgame) { state.set('gw1MapLayers', { ...on, endgame: true }); renderSide(); }
    popup = i; pulse = i; centerOn(p.x, p.y, Math.max(s, sMin() * 5));
  }
  $('#m-conts').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-cont]'); if (!b) return;
    if (b.dataset.cont === 'xotecha') { state.set('gw1MapCont', 'xotecha'); showXotecha(true); renderSide(); return; }
    cid = Number(b.dataset.cont); state.set('gw1MapCont', cid);
    showXotecha(false); switchContinent();
  });
  let xoOff = null;
  function showXotecha(on) {
    xo = on;
    hideTip();
    root.querySelector('.map-wrap').hidden = on; $('#m-xo').hidden = !on;
    if (on && !xoOff) xoOff = mountXotecha($('#m-xo'));
  }
  root.querySelector('.map-side').addEventListener('change', (ev) => {
    const cb = ev.target.closest('[data-layer]'); if (!cb) return;
    state.set('gw1MapLayers', { ...layersOn(), [cb.dataset.layer]: cb.checked }); draw();
  });
  root.querySelector('.map-side').addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-pt]'); if (a) goTo(Number(a.dataset.pt));
  });
  $('#m-q').addEventListener('input', debounce((ev) => {
    const q = norm(ev.target.value.trim()); const out = $('#m-results');
    if (q.length < 2) { out.innerHTML = ''; return; }
    // recherche sur tous les continents : lieux, zones, boss et compétences d'élite
    const hits = [];
    conts.forEach((c) => c.regions.forEach((r) => r.locations.forEach(([type, , , name]) => { if (norm(name).includes(q)) hits.push({ c: c.id, name, type, sub: r.name }); })));
    bossRows.forEach(([c, name, , elite, , , region]) => {
      const sk = db.byId.get(elite);
      if (norm(name).includes(q) || (sk && norm(`${sk.name} ${sk.nameEn}`).includes(q))) hits.push({ c, name, boss: true, elite, sub: `${sk?.name || ''} · ${region}` });
    });
    PINS.forEach((pn) => { if (norm(`${pn.npc} ${pn.at} ${PLACE_FR[pn.at] || ''}`).includes(q)) hits.unshift({ c: pn.c, name: pn.npc || pn.at, pin: pn.id, type: pn.kind, sub: placeName(pn.at) }); });
    const hIco = (h) => (h.pin ? `<span class="egpin static k-${h.type}">${PIN_SVG[h.type]}</span>` : h.boss ? `<img class="mk-ico" src="${skillIcon(h.elite)}" alt="">` : `<img class="mk-ico" src="${iconUrl(h.type)}" alt="">`);
    out.innerHTML = hits.length ? `<div class="region-list">${hits.slice(0, 30).map((h) => {
      if (h.c !== cid) return `<a data-go="${h.c}:${-1}" data-name="${esc(h.name)}"${h.pin ? ` data-pin="${h.pin}"` : ''}>${hIco(h)} ${esc(h.name)} <span class="small">${esc(t(`gw1m.cont.${h.c}`))} · ${esc(h.sub)}</span></a>`;
      const i = h.pin ? points.findIndex((p) => p.kind === 'pin' && p.id === h.pin) : points.findIndex((p) => p.name === h.name && (h.boss ? p.kind === 'boss' && p.elite === h.elite : p.kind === 'loc'));
      return `<a data-pt="${i}">${hIco(h)} ${esc(h.name)} <span class="small">${esc(h.sub)}</span></a>`;
    }).join('')}</div>` : `<div class="small muted">${esc(t('common.noResult'))}</div>`;
    // liens vers un autre continent : on résout l'index après changement
    out.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', (e) => {
      e.stopPropagation();
      const c = Number(a.dataset.go.split(':')[0]);
      cid = c; state.set('gw1MapCont', cid); switchContinent();
      const i = a.dataset.pin ? points.findIndex((p) => p.kind === 'pin' && p.id === a.dataset.pin) : points.findIndex((p) => p.name === a.dataset.name);
      if (i >= 0) goTo(i);
    }));
  }, 150));

  function switchContinent() {
    buildContinent();
    [W0, H0] = C.dims;
    tileEls.forEach((i) => { i.src = ''; i.remove(); }); tileEls.clear(); tileZ = -1; stageS = -1;
    popup = null; pulse = null;
    renderSide();
    if (W && H) { home(); scheduleFull(); }
  }

  let first = true;
  const ro = new ResizeObserver(() => {
    W = box.clientWidth; H = box.clientHeight; if (!W || !H) return;
    if (first) {
      first = false; home();
      if (focus) {
        const i = focus.pin ? points.findIndex((p) => p.kind === 'pin' && p.id === focus.pin)
          : points.findIndex((p) => p.name === focus.name && (focus.boss ? p.kind === 'boss' : p.kind === 'loc'));
        if (i >= 0) goTo(i);
      }
    } else clampView();
    scheduleFull();
  });
  showXotecha(xo);
  switchContinent();
  ro.observe(box);
  return () => { ro.disconnect(); cancelAnimationFrame(rafF); cancelAnimationFrame(rafP); unguard(); };
}
