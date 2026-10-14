// Armurerie légendaire — explications détaillées (v0.85, refonte « le joueur ne va plus sur internet »).
//
// Pour chaque objectif de collection, l'application réunit dans la fiche :
//  - le guide du Bus Magique du succès (page entière acceptée), et le passage consacré à l'objet
//    (le Bus titre chaque objet d'une collection) ;
//  - la page wiki de l'objet : indice du jeu, section « Acquisition » (tables avec lieux, quantités et
//    taux d'obtention quand la communauté les a mesurés), notes ;
//  - un cran plus loin : la page de la créature, du PNJ ou de la ressource nommée par l'acquisition
//    (où la trouver, événement, conditions d'apparition) ;
//  - les lieux reconnus (« Secteur (Carte) ») résolus sur les données de carte de l'API : carte, secteur
//    et point de passage le plus proche (code à copier, ouverture de la carte de l'appli).
// Tout ce qui est lu est gardé en cache local (IndexedDB) et resservi hors connexion.

import * as api from './api.js';
import * as cache from './cache.js';
import * as state from './state.js';
import { getLang } from './i18n.js';
import { fetchText } from './native.js';
import { sanitize, wikiParse, WIKI_FR, WIKI_EN, GUIDE_TTL, BUS_BASE, loadBus, guideFor } from './achievements.js';
import { ACH_GUIDE } from './data/legendary.js';
import { guidesByTitle } from './bus-guides.js';
import { worldData, CONTINENT, FLOOR, PATCH_FLOORS } from './mapdata.js';
import { poiIdFromChatLink } from './util.js';

export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
const lang = () => (getLang() === 'en' ? 'en' : 'fr');

async function cached(key, live, { ttl = GUIDE_TTL, ok = (v) => !!v } = {}) {
  const prev = await cache.getEntry(key).catch(() => null);
  if (prev && Date.now() - prev.t < ttl) return prev.d;
  let v = null;
  try { v = await live(); } catch (e) { console.warn(key, e); }
  if (ok(v)) { cache.put(key, v).catch(() => {}); return v; }
  return prev ? { ...prev.d, cachedAt: prev.t } : v;
}

// ---------------------------------------------------------------- guide du Bus Magique d'un succès
const achGuides = new Map();
/** Guide complet d'un succès (collection) : Bus Magique, sinon wiki FR / EN. */
export function achGuide(def) {
  if (!achGuides.has(def.id)) {
    const p = (async () => {
      const bus = await loadBus();
      const nodes = bus?.byAch.get(def.id) || [];
      const busPath = ACH_GUIDE[def.id] ? ACH_GUIDE[def.id].replace(BUS_BASE, '') : null;
      return guideFor(def, nodes, { max: 80000, busPath });
    })().catch(() => ({ source: 'api', html: '', videos: [], pageVideos: [] }));
    achGuides.set(def.id, p);
  }
  return achGuides.get(def.id);
}

const isHeading = (el) => /^H[1-6]$/.test(el?.tagName || '');
const level = (el) => Number(el.tagName[1]);
const fragment = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d; };

/** Passage d'un guide consacré à un objet (titre portant son nom, sinon ligne / paragraphe qui le cite). */
export function guideSnippet(html, name) {
  const n = norm(name);
  if (!html || n.length < 4) return '';
  const root = fragment(html);
  const heads = [...root.querySelectorAll('h1,h2,h3,h4,h5,h6')];
  const h = heads.find((x) => norm(x.textContent) === n) || heads.find((x) => norm(x.textContent).includes(n));
  if (h) {
    const out = [h.cloneNode(true)];
    let el = h.nextElementSibling;
    while (el && !(isHeading(el) && level(el) <= level(h)) && out.length < 40) { out.push(el.cloneNode(true)); el = el.nextElementSibling; }
    const box = document.createElement('div'); box.append(...out.slice(1));
    return box.textContent.trim().length > 15 ? box.innerHTML : '';
  }
  const blocks = [...root.querySelectorAll('li,tr,p,dd')].filter((x) => norm(x.textContent).includes(n));
  const b = blocks.sort((x, y) => x.textContent.length - y.textContent.length)[0];
  if (!b) return '';
  if (b.tagName === 'TR') { const t = document.createElement('table'); t.className = 'data'; const tb = document.createElement('tbody'); tb.append(b.cloneNode(true)); t.append(tb); return t.outerHTML; }
  return b.tagName === 'LI' ? `<ul>${b.outerHTML}</ul>` : b.outerHTML;
}

/** v0.92 — Passage du Bus consacré à un objet, cherché dans toutes les pages intégrées par son nom français
 *  (titre à son nom : « Graine sensible », « 4 - Électrum pierreux »…), quand le guide de la collection n'en parle pas.
 *  Renvoie { html, title, url } ou null. */
export async function busItemPassage(item) {
  let name = lang() === 'fr' ? item.name : null;
  if (!name) name = (await api.getMany('/v2/items', [item.id], { langCode: 'fr' }).catch(() => null))?.get?.(item.id)?.name;
  if (!name || norm(name).length < 5) return null;
  const list = await guidesByTitle(name, { min: 60 }).catch(() => []);
  // une page entière consacrée à l'objet serait trop longue ici : seulement un passage
  const hit = list.find((x) => !x.sec.whole) || null;
  if (!hit) return null;
  return { html: hit.sec.part, title: hit.page.t, url: BUS_BASE + hit.page.p };
}

/** Section « Prérequis » d'un guide du Bus Magique (titre suivi d'une liste). */
export function guidePrereqs(html) {
  if (!html) return '';
  const root = fragment(html);
  // v0.92 — « Prérequis : Avoir terminé … » sur une ligne (en-tête des pages de collections)
  const inline = [...root.querySelectorAll('h3,h4,h5,h6,p')].map((x) => x.innerHTML.split(/<br\s*\/?>/i)).flat()
    .find((part) => /^\s*(pr[ée]requis|prerequisites?)\s*:\s*\S/i.test(fragment(part).textContent) && fragment(part).textContent.length < 400);
  if (inline) return `<p>${inline.replace(/^[\s\S]*?(pr[ée]requis|prerequisites?)\s*:\s*/i, '')}</p>`;
  const h = [...root.querySelectorAll('h1,h2,h3,h4,h5,h6,p,b,strong')].find((x) => /^(pr[ée]requis|prerequisites?)/i.test(x.textContent.trim()) && x.textContent.trim().length < 30);
  if (!h) return '';
  let el = (h.tagName === 'B' || h.tagName === 'STRONG') ? h.closest('p') || h : h;
  const out = [];
  el = el.nextElementSibling;
  while (el && out.length < 3 && !isHeading(el)) { out.push(el.outerHTML); if (el.tagName === 'UL' || el.tagName === 'OL') break; el = el.nextElementSibling; }
  return out.join('');
}

// ---------------------------------------------------------------- wiki : pages d'objets et de créatures
function parseDoc(html) {
  const doc = new DOMParser().parseFromString(`<div id="x">${html}</div>`, 'text/html');
  return { doc, x: doc.getElementById('x') };
}
/** Sections de niveau 2 dont le titre correspond à `re` : [{ title, box }] (anciens et nouveaux gabarits MediaWiki). */
function sections(x, re) {
  const out = [];
  x.querySelectorAll('h2').forEach((h) => {
    const title = h.textContent.replace(/\[.*?\]/g, '').trim();
    if (!re.test(title)) return;
    const start = h.closest('.mw-heading') || h;
    const box = x.ownerDocument.createElement('div');
    let el = start.nextElementSibling;
    while (el && !(el.tagName === 'H2' || el.querySelector?.(':scope > h2') || el.classList?.contains('mw-heading2'))) { box.append(el.cloneNode(true)); el = el.nextElementSibling; }
    out.push({ title, box });
  });
  return out;
}
const HINT_RE = /(?:^|\s)(?:Hint|Indice)\s*:\s*([^\n]{6,220}?)(?:\s*$|\n|(?<=\.)\s)/m;
function hintOf(x) {
  const txt = (x.innerText || x.textContent || '').replace(/ /g, ' ');
  const m = txt.match(HINT_RE);
  return m ? m[1].trim() : '';
}
/** Lieux cités dans les tables (colonne « Locations / Lieux ») et sous la forme « Secteur (Carte) ». */
function placesOf(box) {
  const out = new Set();
  box.querySelectorAll('table').forEach((tb) => {
    const head = [...tb.querySelectorAll('tr:first-child th, thead th')].map((th) => norm(th.textContent));
    const col = head.findIndex((h) => /location|lieu|emplacement|zone|area/.test(h));
    if (col < 0) return;
    tb.querySelectorAll('tr').forEach((tr) => {
      const td = tr.children[col]; if (!td || td.tagName !== 'TD') return;
      td.innerHTML.split(/<br\s*\/?>/i).forEach((part) => { const s = fragment(part).textContent.trim(); if (s) out.add(s); });
    });
  });
  // Sans table : « Secteur (Carte) » cité dans les paragraphes et les listes
  if (!out.size) box.querySelectorAll('p, li, dd').forEach((el) => (el.textContent.match(/[A-ZÀ-Ý][\w'’-]+(?: [\w'’-]+){0,4} \([A-ZÀ-Ý][\w'’ -]{2,40}\)/g) || []).forEach((s) => out.add(s.trim())));
  return [...out].slice(0, 8);
}
/** Pages liées en première colonne des tables d'acquisition (créatures, PNJ, nœuds de récolte, conteneurs). */
function linkedPagesOf(box, base) {
  const out = [];
  box.querySelectorAll('table tr').forEach((tr) => {
    const a = tr.querySelector('td a[href]');
    const href = a?.getAttribute('href') || '';
    const m = href.match(/\/wiki\/([^#?]+)/);
    if (m && !/^(File|Fichier|Category|Catégorie|Special|Spécial):/i.test(decodeURIComponent(m[1])) && !out.some((o) => o.page === decodeURIComponent(m[1]))) {
      out.push({ page: decodeURIComponent(m[1]).replace(/_/g, ' '), name: a.textContent.trim(), base });
    }
  });
  return out.slice(0, 2);
}
const chatLinks = (txt) => [...new Set((txt.match(/\[&[A-Za-z0-9+/]{6,}={0,2}\]/g) || []))].slice(0, 6);

async function wikiItemPage(base, page) {
  const p = await wikiParse(base, page);
  if (!p) return null;
  const { x } = parseDoc(p.html);
  const hint = hintOf(x);
  const acq = sections(x, /^(acquisition|obtention|sold by|vendu par|contained in|contenu dans)/i);
  const notes = sections(x, /^(notes?|remarques?)$/i);
  const all = x.ownerDocument.createElement('div');
  acq.forEach((s) => all.append(...s.box.childNodes));
  const places = placesOf(all);
  const links = linkedPagesOf(all, base);
  const codes = chatLinks(all.textContent);
  const acqHtml = sanitize(all, `${base}/wiki/`);
  const notesBox = x.ownerDocument.createElement('div'); notes.forEach((s) => notesBox.append(...s.box.childNodes));
  const notesHtml = sanitize(notesBox, `${base}/wiki/`);
  return {
    title: p.title, url: `${base}/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`, base,
    hint, acq: acqHtml.html, acqText: acqHtml.text, notes: notesHtml.html, places, links, codes,
    hasRate: /\d\s?%|drop rate|taux/i.test(acqHtml.text + notesHtml.text),
  };
}

async function wikiEnTitleById(id, context) {
  const q = encodeURIComponent(`[[Has game id::${id}]][[Has context::${context}]]`);
  const r = JSON.parse(await fetchText(`${WIKI_EN}/api.php?action=ask&query=${q}&format=json&origin=*`));
  const hit = Object.values(r?.query?.results || {})[0];
  return hit ? hit.fulltext.split('#')[0] : null;
}

/**
 * Explication d'un objet : wiki FR (même nom) si sa section Acquisition est remplie, sinon wiki EN
 * (retrouvé par identifiant). Renvoie { source, title, url, hint, hintEn?, acq, notes, places, links, codes, hasRate }.
 */
export function itemWiki(item) {
  const l = lang();
  return cached(`guide:item:${l}:${item.id}`, async () => {
    const [fr, en] = await Promise.all([
      l === 'fr' ? wikiItemPage(WIKI_FR, item.name).catch(() => null) : null,
      wikiEnTitleById(item.id, 'Item').then((t) => (t ? wikiItemPage(WIKI_EN, t) : null)).catch(() => null),
    ]);
    const frOk = fr && fr.acqText.length > 25;
    if (!frOk && !en) return fr ? { source: 'wikifr', ...fr } : null;
    const main = frOk ? { source: 'wikifr', ...fr } : { source: 'wikien', ...en };
    if (!frOk && l === 'fr' && main.hint) main.hintEn = true;
    // Ce que la page principale n'a pas est complété par l'autre (indice, lieux, pages liées)
    const other = frOk ? en : fr;
    if (other) {
      if (!main.hint && other.hint) { main.hint = other.hint; main.hintEn = other.base === WIKI_EN; }
      if (!main.places.length) main.places = other.places;
      if (!main.links.length) main.links = other.links;
      if (!main.codes.length) main.codes = other.codes;
      if (!main.hasRate && other.hasRate) { main.rateFrom = { url: other.url, source: other.base === WIKI_EN ? 'wikien' : 'wikifr' }; }
    }
    return main;
  });
}

/** Un cran plus loin : où trouver la créature / le PNJ / la ressource nommée par l'acquisition. */
export function placeWiki(link) {
  return cached(`guide:page:${link.base}:${link.page}`, async () => {
    const p = await wikiParse(link.base, link.page);
    if (!p) return null;
    const { x } = parseDoc(p.html);
    const secs = sections(x, /^(locations?|lieux?|emplacements?|localisation|related events?|événements?( liés)?|events? involved in|spawn|apparition|description)$/i);
    const box = x.ownerDocument.createElement('div');
    secs.forEach((s) => { const h = x.ownerDocument.createElement('h4'); h.textContent = s.title; box.append(h, ...s.box.childNodes); });
    // Page sans section utile : le premier paragraphe (souvent « X est un champion qui apparaît dans… »)
    if (!secs.length) { const pp = x.querySelector('.mw-parser-output > p') || x.querySelector('p'); if (pp) box.append(pp.cloneNode(true)); }
    box.querySelectorAll('.navbox, .infobox, table.navbox').forEach((e) => e.remove());
    const infobox = x.querySelector('.infobox');
    const places = placesOf(box), codes = chatLinks(`${box.textContent} ${infobox?.textContent || ''}`);
    const clean = sanitize(box, `${link.base}/wiki/`); // (vide `box` : lieux et codes relevés avant)
    return {
      title: p.title, url: `${link.base}/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`, base: link.base,
      html: clean.text.length > 6000 ? '' : clean.html, places, codes,
    };
  });
}

/** Page wiki d'un marchand (lieux, point de passage). */
export function vendorWiki(v) {
  return placeWiki({ base: WIKI_EN, page: v.wiki || v.name });
}

// ---------------------------------------------------------------- lieux → carte, secteur, point de passage
let geoP = null;
function geo() {
  if (!geoP) {
    geoP = (async () => {
      const [loc, ...en] = await Promise.all([
        worldData().then((w) => w.floor),
        ...[FLOOR, ...PATCH_FLOORS].map((f) => api.get(`/v2/continents/${CONTINENT}/floors/${f}`, { params: { lang: 'en' }, lang: false, ttl: api.TTL.STATIC }).catch(() => null)),
      ]);
      const maps = new Map();
      const add = (fl, isEn) => Object.values(fl?.regions || {}).forEach((r) => Object.values(r.maps || {}).forEach((m) => {
        if (!m.name) return;
        const e = maps.get(m.id) || { id: m.id, rect: m.continent_rect, sectors: new Map(), pois: [] };
        if (isEn) e.nameEn = m.name; else e.name = m.name;
        Object.values(m.sectors || {}).forEach((s) => { const x = e.sectors.get(s.id) || { id: s.id, coord: s.coord }; if (isEn) x.nameEn = s.name; else x.name = s.name; e.sectors.set(s.id, x); });
        if (!isEn) Object.values(m.points_of_interest || {}).forEach((p) => { if (p.type === 'waypoint' && p.coord) e.pois.push({ id: p.id, name: p.name, coord: p.coord, code: p.chat_link }); });
        maps.set(m.id, e);
      }));
      en.forEach((f) => add(f, true));
      add(loc, false);
      const byName = new Map();
      const byPoi = new Map();
      maps.forEach((m) => {
        [m.name, m.nameEn].forEach((n) => { const k = norm(n); if (k && !byName.has(k)) byName.set(k, m); });
        m.pois.forEach((p) => byPoi.set(p.id, { ...p, map: m }));
      });
      return { maps, byName, byPoi };
    })().catch((e) => { geoP = null; throw e; });
  }
  return geoP;
}
const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
function nearestWaypoint(m, coord) {
  return m.pois.reduce((best, p) => (!best || dist2(p.coord, coord) < dist2(best.coord, coord) ? p : best), null);
}

/**
 * « Secteur (Carte) », « Carte » ou « Secteur » → { map, sector, coord, wp } dans la langue de l'appli.
 * Renvoie null si le lieu n'est pas reconnu.
 */
export async function resolvePlace(text) {
  const g = await geo();
  const m = String(text).match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  const [a, b] = m ? [m[1], m[2]] : [text, null];
  let map = b ? g.byName.get(norm(b)) : null;
  if (!map && !b) map = g.byName.get(norm(a));
  let sector = null;
  const findSector = (mp) => [...mp.sectors.values()].find((s) => norm(s.nameEn) === norm(a) || norm(s.name) === norm(a));
  if (map && (b || map !== g.byName.get(norm(a)))) sector = findSector(map);
  if (!map) { for (const mp of g.maps.values()) { const s = findSector(mp); if (s) { map = mp; sector = s; break; } } }
  if (!map) return null;
  const coord = sector?.coord || [(map.rect[0][0] + map.rect[1][0]) / 2, (map.rect[0][1] + map.rect[1][1]) / 2];
  return { map: { id: map.id, name: map.name || map.nameEn, rect: map.rect }, sector: sector ? { id: sector.id, name: sector.name || sector.nameEn } : null, coord, wp: nearestWaypoint(map, coord) };
}
/** Codes [&B…] → points d'intérêt connus. */
export async function resolveCodes(codes) {
  const g = await geo();
  return codes.map((c) => { const p = g.byPoi.get(poiIdFromChatLink(c)); return p ? { code: c, name: p.name, map: { id: p.map.id, name: p.map.name || p.map.nameEn, rect: p.map.rect }, coord: p.coord } : null; }).filter(Boolean);
}

/** Ouvre la carte de l'appli sur un lieu. */
export function openOnMap(focus) {
  state.set('mapFocus', { ...focus, at: Date.now() });
  location.hash = '#/map';
}

// ---------------------------------------------------------------- v0.92 — wiki anglais en mode français
// Quand seul le wiki anglais a l'information, l'appli en français n'en montre que ce qu'elle sait mettre en
// français : intitulés des tables et formules courantes (glossaire ci-dessous), noms de cartes et de secteurs
// (données de carte de l'API, dans les deux langues). Le reste (phrases, noms de créatures) reste en anglais :
// la fiche le range dans un bloc replié, signalé comme tel, après les sources françaises.
const EN_FR = [
  [/^acquisition$/, 'Obtention'], [/^sold by$/, 'Vendu par'], [/^contained in$/, 'Contenu dans'], [/^dropped by$/, 'Lâché par'],
  [/^salvaged from$/, 'Recyclage de'], [/^gathered from$/, 'Récolté sur'], [/^rewarded by$/, 'Récompense de'], [/^rewarded from$/, 'Récompense de'],
  [/^vendors?$/, 'Marchand'], [/^locations?$/, 'Lieu'], [/^area$/, 'Secteur'], [/^zone$/, 'Carte'], [/^map$/, 'Carte'], [/^cost$/, 'Coût'],
  [/^notes?$/, 'Notes'], [/^containers?$/, 'Conteneur'], [/^items?$/, 'Objet'], [/^(qty\.?|quantity)$/, 'Qté'], [/^rarity$/, 'Rareté'],
  [/^(drop )?rate$/, 'Taux'], [/^sample size$/, 'Échantillon'], [/^events?$/, 'Événement'], [/^achievements?$/, 'Succès'],
  [/^collections?$/, 'Collection'], [/^recipe$/, 'Recette'], [/^requires?$/, 'Prérequis'], [/^mystic forge$/, 'Forge mystique'],
  [/^level$/, 'Niveau'], [/^type$/, 'Type'], [/^npc$/, 'PNJ'], [/^creature$/, 'Créature'], [/^source$/, 'Source'],
  [/^gathering$/, 'Récolte'], [/^crafting$/, 'Fabrication'], [/^salvaging$/, 'Recyclage'], [/^mail$/, 'Courrier'],
  [/^random$/, 'Au hasard'], [/^guaranteed$/, 'Garanti'], [/^daily$/, 'Quotidien'], [/^once per day$/, 'Une fois par jour'],
  [/^exotic$/, 'Exotique'], [/^rare$/, 'Rare'], [/^masterwork$/, 'Chef-d\'œuvre'], [/^fine$/, 'Raffiné'], [/^basic$/, 'Simple'],
  [/^ascended$/, 'Élevé'], [/^legendary$/, 'Légendaire'], [/^junk$/, 'Déchet'],
];
/** Met en français ce qui peut l'être dans un fragment du wiki anglais. Renvoie le HTML. */
export async function frenchWiki(html) {
  if (!html) return html;
  const g = await geo().catch(() => null);
  const mapsEn = new Map();
  g?.maps.forEach((m) => {
    if (m.nameEn && m.name && m.nameEn !== m.name) mapsEn.set(norm(m.nameEn), m.name);
    m.sectors.forEach((x) => { if (x.nameEn && x.name && x.nameEn !== x.name && !mapsEn.has(norm(x.nameEn))) mapsEn.set(norm(x.nameEn), x.name); });
  });
  const root = fragment(html);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((n) => {
    const raw = n.nodeValue;
    const k = norm(raw).replace(/[:.]$/, '');
    if (!k) return;
    const hit = EN_FR.find(([re]) => re.test(k));
    if (hit) { n.nodeValue = raw.replace(raw.trim(), hit[1] + (/:\s*$/.test(raw) ? ' :' : '')); return; }
    if (mapsEn.has(k)) { n.nodeValue = raw.replace(raw.trim(), mapsEn.get(k)); return; }
    // « Secteur (Carte) »
    const m = raw.trim().match(/^(.*?)\s*\(([^()]+)\)$/);
    if (m && (mapsEn.has(norm(m[1])) || mapsEn.has(norm(m[2])))) n.nodeValue = raw.replace(raw.trim(), `${mapsEn.get(norm(m[1])) || m[1]} (${mapsEn.get(norm(m[2])) || m[2]})`);
  });
  return root.innerHTML;
}

// ---------------------------------------------------------------- recherche d'objet sur la carte
/** Pages du wiki dont le titre correspond (wiki FR puis EN en français ; EN seul en anglais). */
export async function wikiSearch(q) {
  const bases = lang() === 'fr' ? [WIKI_FR, WIKI_EN] : [WIKI_EN];
  const lists = await Promise.all(bases.map(async (base) => {
    try {
      const r = JSON.parse(await fetchText(`${base}/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=6&namespace=0&format=json&origin=*`));
      return (r?.[1] || []).map((title) => ({ title, base }));
    } catch { return []; }
  }));
  return lists.flat().slice(0, 10);
}

/**
 * Tous les endroits où l'on peut obtenir un objet (ou trouver une créature) d'après le wiki :
 * lieux de sa section Acquisition, puis lieux des pages liées (créatures, PNJ, nœuds), avec leur origine.
 * Renvoie { title, url, base, hint, places: [{ text, via }], codes: [{ code, via }] }.
 */
export function itemDrops(link) {
  return cached(`guide:drops:${link.base}:${link.title}`, async () => {
    const page = await wikiItemPage(link.base, link.title);
    if (!page) return null;
    const places = page.places.map((text) => ({ text, via: null }));
    const codes = page.codes.map((code) => ({ code, via: null }));
    // Page de créature / lieu sans section Acquisition : ses propres lieux
    if (!places.length && !page.links.length) {
      const self = await placeWiki({ base: link.base, page: link.title }).catch(() => null);
      self?.places.forEach((text) => places.push({ text, via: null }));
      self?.codes.forEach((code) => codes.push({ code, via: null }));
    }
    for (const l of page.links) {
      const pw = await placeWiki(l).catch(() => null);
      pw?.places.forEach((text) => places.push({ text, via: l.name }));
      pw?.codes.forEach((code) => codes.push({ code, via: l.name }));
    }
    return { title: page.title, url: page.url, base: link.base, hint: page.hint, places, codes };
  }, { ok: (v) => !!v && (v.places.length + v.codes.length) > 0 });
}
