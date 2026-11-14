// Guides de succès du Bus Magique intégrés à l'appli (v0.91).
// Les pages « Succès » du site sont relevées et nettoyées (tools/build-bus-guides.mjs) dans
// assets/gw2/bus-guides : index.json (succès → pages) et une page par fichier, avec la structure du site
// (rangées .bm-row, cases .bm-cell) et les repères de succès (<span data-ach>).
// Pour un succès, on en tire : sa case (ou son passage, si une case en traite plusieurs), les explications
// de sa rangée (cases sans succès : cartes, étapes, astuces) et l'introduction de la page.

import { Lru } from './util.js';

let indexP = null;
const pageCache = new Lru(30); // v0.96 : borné (pages du Bus lues pendant la session)

export function loadIndex() {
  indexP ||= fetch('assets/gw2/bus-guides/index.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
  return indexP;
}
export async function loadPage(n) {
  if (!pageCache.has(n)) pageCache.set(n, fetch(`assets/gw2/bus-guides/p${n}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  return pageCache.get(n);
}
/** Page intégrée d'après son adresse sur le Bus Magique (lien interne), ou null. */
export async function pageByUrl(url) {
  const idx = await loadIndex();
  if (!idx) return null;
  let p;
  try { const u = new URL(url); if (!/lebusmagique\.fr$/.test(u.hostname)) return null; p = decodeURI(u.pathname); } catch { return null; }
  let n = idx.pages.indexOf(p);
  if (n < 0) n = idx.pages.indexOf(p.endsWith('/') ? p.slice(0, -1) : `${p}/`);
  return n < 0 ? null : loadPage(n);
}

const text = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
const idsIn = (el) => [...new Set([...el.querySelectorAll('[data-ach]')].map((e) => Number(e.dataset.ach)))];
const BLOCK = 'h3,h4,h5,h6,p,li,dt,tr,table,ul,ol,div';

/** Passage d'une case consacré à un succès quand la case en traite plusieurs. */
function slice(doc, cell, marker, id) {
  const top = (el) => { let b = el; while (b.parentElement && b.parentElement !== cell) b = b.parentElement; return b; };
  const start = top(marker);
  const box = doc.createElement('div');
  let n = start;
  while (n) {
    if (n !== start && n.nodeType === 1 && (n.matches('[data-ach]') || n.querySelector('[data-ach]')) && !idsIn(n).includes(id)) break;
    box.append(n.cloneNode(true));
    n = n.nextSibling;
  }
  return box;
}

function rowTitle(row) {
  const h = [...row.children].find((c) => /^H[3-6]$/.test(c.tagName)) || row.querySelector(':scope > * > h3');
  return h && !h.closest('.bm-cell') ? text(h) : '';
}

const topRows = (root) => [...root.querySelectorAll('section.bm-row')].filter((r) => !r.parentElement.closest('section.bm-row'));
const hasCellContent = (c) => text(c).length > 20 || c.querySelector('img, [data-video], table');

/** Passage consacré au succès autour d'un de ses repères : sa case, les explications de sa rangée,
 *  et les rangées suivantes jusqu'au succès suivant (suite de l'explication : cartes, étapes, tableaux). */
function around(doc, root, marker, id) {
  const cell = marker.closest('.bm-cell');
  const row = marker.closest('section.bm-row');
  let part;
  if (cell) part = idsIn(cell).length <= 1 ? cell.cloneNode(true) : slice(doc, cell, marker, id);
  else part = slice(doc, marker.parentElement || root, marker, id);
  const ctx = [];
  let contextTitle = '';
  if (row) {
    contextTitle = rowTitle(row);
    // cases sans succès de la même rangée, seulement si la rangée ne traite que ce succès ou peu d'autres
    if (idsIn(row).length <= 3) [...row.querySelectorAll('.bm-cell')].filter((c) => !c.querySelector('[data-ach]') && hasCellContent(c)).forEach((c) => ctx.push(c.innerHTML));
    // rangées suivantes jusqu'au succès suivant (étapes, cartes, tableaux), sauf depuis un sommaire
    const own = idsIn(row);
    if (own.length <= 3) {
      const rows = topRows(root);
      for (let i = rows.indexOf(row) + 1, k = 0; i < rows.length && k < 12; i++, k++) {
        const r = rows[i];
        if (idsIn(r).some((x) => !own.includes(x))) break;
        if (text(r).length > 20 || r.querySelector('img, [data-video], table')) ctx.push(r.innerHTML);
      }
    }
  }
  const context = ctx.join('');
  const others = idsIn(part).filter((x) => x !== id).length; // v0.92 — > 0 : sommaire qui cite d'autres succès
  const len = text(part).length + context.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').length + (context.match(/<img/g) || []).length * 40;
  return { part, context, contextTitle, len, row, others };
}

/**
 * Explication d'un succès dans une page intégrée. Un succès peut être repéré plusieurs fois sur une page
 * (sommaire en haut, puis section détaillée) : on garde le passage le plus complet.
 * v0.92 — opts.detail : préférer la section détaillée du succès à un sommaire qui en cite plusieurs, même plus
 * long (pages « sources de connaissance » : liste en tête, puis une case par point avec sa vidéo).
 * @returns {{ part: string, context: string, contextTitle: string, intro: string, videos: string[], length: number } | null}
 */
export function sectionFor(page, id, opts = {}) {
  const doc = new DOMParser().parseFromString(`<div id="r">${page.h}</div>`, 'text/html');
  const root = doc.getElementById('r');
  const markers = [...root.querySelectorAll(`[data-ach="${id}"]`)];
  if (!markers.length) return null;
  const best = markers.map((m) => around(doc, root, m, id))
    .sort((a, b) => (opts.detail ? (a.others > 0) - (b.others > 0) : 0) || b.len - a.len)[0];
  // Introduction de la page : rangées avant la première qui contient un succès
  const rows = topRows(root);
  const first = rows.findIndex((r) => r.querySelector('[data-ach]'));
  const intro = (first < 0 ? [] : rows.slice(0, first)).filter((r) => text(r).length > 30 || r.querySelector('img, [data-video]')).map((r) => r.innerHTML).join('');
  const tmp = doc.createElement('div'); tmp.innerHTML = best.context;
  const videos = [...new Set([...best.part.querySelectorAll('[data-video]'), ...tmp.querySelectorAll('[data-video]')].map((v) => v.dataset.video))];
  best.part.querySelectorAll('[data-ach]').forEach((e) => e.remove());
  return { part: best.part.innerHTML, context: best.context, contextTitle: best.contextTitle, intro, videos, length: best.len, summary: best.others > 0 };
}

/** Toutes les pages intégrées qui traitent d'un succès (la première est la principale). */
export async function guidesFor(id, opts = {}) {
  const idx = await loadIndex();
  const ns = idx?.a?.[id] || [];
  const pages = (await Promise.all(ns.map(loadPage))).filter(Boolean);
  const out = pages.map((page) => ({ page, sec: sectionFor(page, id, opts) })).filter((x) => x.sec);
  // v0.95.4 — une section détaillée (une autre page qui consacre une case au succès) passe avant un passage de
  // liste qui en cite plusieurs (listes des points de maîtrise, « succès d'exploration », Tyrie centrale…)
  return out.filter((x) => !x.sec.summary).concat(out.filter((x) => x.sec.summary));
}

// ---------------------------------------------------------------- v0.92 — recherche par nom
// Certaines pages (anciennes sources de connaissance de HoT et PoF, par ex.) n'ont pas de repères de succès :
// on y retrouve le passage d'un succès par le titre qui porte son nom (« 4 - Navires abandonnés » ↔
// « Connaissance des Hautes-terres du désert : Navires abandonnés »).

export const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[’`´]/g, "'").replace(/["«»“”]/g, '').replace(/\s+/g, ' ').trim();
export function nameKey(s) {
  const full = fold(s).replace(/^\d+\s*[-–.)]\s*/, '').replace(/[\s.!]+$/, '');
  const i = full.lastIndexOf(':');
  return { full, tail: (i >= 0 ? full.slice(i + 1) : full).trim() };
}
const sameName = (a, b) => !!a.full && (a.full === b.full || (a.tail.length >= 5 && a.tail === b.tail));

/**
 * Passage d'une page intégrée dont un titre (h3 à h5) porte le nom du succès : du titre au titre suivant
 * de même niveau (ou supérieur). Même forme que sectionFor, ou null.
 */
export function sectionByName(page, name) {
  const want = nameKey(name);
  if (!page || !want.full) return null;
  const doc = new DOMParser().parseFromString(`<div id="r">${page.h}</div>`, 'text/html');
  const root = doc.getElementById('r');
  const heads = [...root.querySelectorAll('h3,h4,h5')];
  const h = heads.find((x) => sameName(nameKey(text(x)), want));
  if (!h) return null;
  const lvl = Number(h.tagName[1]);
  const next = heads.slice(heads.indexOf(h) + 1).find((x) => Number(x.tagName[1]) <= lvl && text(x).length > 2);
  const range = doc.createRange();
  range.setStartBefore(h);
  if (next) range.setEndBefore(next); else range.setEndAfter(h.closest('section.bm-row') || root.lastChild);
  const box = doc.createElement('div');
  box.append(range.cloneContents());
  box.querySelectorAll('[data-ach]').forEach((e) => e.remove());
  const videos = [...new Set([...box.querySelectorAll('[data-video]')].map((v) => v.dataset.video))];
  const length = text(box).length + box.querySelectorAll('img').length * 40;
  return { part: box.innerHTML, context: '', contextTitle: '', intro: '', videos, length };
}

// ---------------------------------------------------------------- v0.92 — index des titres (titles.json)
// Les pages du Bus parlent souvent d'un succès sans repère data-ach : son nom figure en titre (h3 à h6, ou
// titre de la page). tools/build-bus-titles.mjs relève ces titres en empreintes (FNV-1a ramené à 25 bits, base 36),
// rangées par page : { at, h: ["empreinte empreinte …" (page 0), …] }. Une empreinte ne fait que désigner
// les pages à ouvrir : le titre est ensuite comparé en clair (titleMatches), une collision est donc sans effet.

/** Empreinte d'un nom normalisé. */
export function titleHash(key) {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 7).toString(36); // 25 bits : 5 caractères au plus
}
const GENERIC = /^(recompenses?|prerequis|sommaire|introduction|succes|guide video|carte interactive|video|videos|collection|collections|craft|fabrication|obtention|exploration|evenements?|divers|rappels|carte|armes|detail|guides?|astuces?|conseils?|notes?|meta-succes|meta-evenement|etape suivante|liste des succes|informations generales)\b/;
/** Clés d'un titre du Bus : le titre entier et ce qui suit chaque « : » (« Colifichets légendaires : Aurora : éveil »
 *  → aussi « aurora : eveil »), sans numéro d'ordre, assez longues et pas génériques. */
export function titleKeys(s) {
  const { full } = nameKey(s);
  const out = new Set();
  if (full.length >= 6 && !GENERIC.test(full)) out.add(full);
  let i = full.indexOf(':');
  while (i >= 0) {
    const tail = full.slice(i + 1).trim();
    if (tail.length >= 8 && / /.test(tail) && !GENERIC.test(tail)) out.add(tail);
    i = full.indexOf(':', i + 1);
  }
  return [...out];
}
/** Clés cherchées pour un nom de succès : le nom entier ; pour une source de connaissance, aussi le lieu après
 *  « : » (« Connaissance de la Désolation : saut du chacal des sables » → « saut du chacal des sables »).
 *  Pas pour les autres succès : la fin y est souvent un nom de carte (« Intervention locale : Marais de la
 *  pierre de sang »), titre de bien des pages qui ne parlent pas de ce succès. */
export function queryKeys(name) {
  const { full, tail } = nameKey(name);
  const out = [];
  if (full.length >= 6 && !GENERIC.test(full)) out.push(full);
  if (tail !== full && /^(connaissance|insight)\b/.test(full) && tail.length >= 6 && !GENERIC.test(tail)) out.push(tail);
  return out;
}
export const titleMatches = (heading, name) => { const q = queryKeys(name); return titleKeys(heading).some((k) => q.includes(k)); };

let titlesP = null;
function loadTitles() {
  titlesP ||= fetch('assets/gw2/bus-guides/titles.json').then((r) => (r.ok ? r.json() : null)).then((d) => {
    if (!d) return null;
    const m = new Map();
    d.h.forEach((s, n) => s && s.split(' ').forEach((h) => { if (!m.has(h)) m.set(h, []); m.get(h).push(n); }));
    return m;
  }).catch(() => null);
  return titlesP;
}

/**
 * Passage d'une page dont un titre porte exactement le nom cherché (titleMatches) : du titre au titre suivant
 * de même niveau ou supérieur. Si c'est le titre de la page (ou son premier titre), toute la page.
 */
export function sectionByTitle(page, name) {
  if (!page) return null;
  const doc = new DOMParser().parseFromString(`<div id="r">${page.h}</div>`, 'text/html');
  const root = doc.getElementById('r');
  const heads = [...root.querySelectorAll('h3,h4,h5,h6')].filter((x) => text(x).length > 2);
  const h = heads.find((x) => titleMatches(text(x), name));
  const whole = (page.t && titleMatches(page.t, name)) || (h && h === heads[0]);
  const box = doc.createElement('div');
  if (whole) box.append(...root.childNodes);
  else {
    if (!h) return null;
    const lvl = Number(h.tagName[1]);
    const next = heads.slice(heads.indexOf(h) + 1).find((x) => Number(x.tagName[1]) <= lvl);
    const range = doc.createRange();
    range.setStartBefore(h);
    if (next) range.setEndBefore(next); else range.setEndAfter(root.lastChild);
    box.append(range.cloneContents());
  }
  box.querySelectorAll('[data-ach]').forEach((e) => e.remove());
  const videos = [...new Set([...box.querySelectorAll('[data-video]')].map((v) => v.dataset.video))];
  const length = text(box).length + box.querySelectorAll('img').length * 40;
  return { part: box.innerHTML, context: '', contextTitle: '', intro: '', videos, length, whole: !!whole };
}

/** Pages intégrées dont un titre porte ce nom, avec leur passage, le plus complet d'abord. min : longueur minimale.
 *  v0.95.4 — related(page) : vrai si la page parle de la catégorie du succès ; ces pages passent devant les
 *  homonymes (« Promenons-nous dans les bois » : la page des succès de la Vallée des esprits avant la Fractale
 *  du chaos), et strict écarte les pages sans rapport (sauf une page entière à son nom). */
export async function guidesByTitle(name, { min = 120, related = null, strict = false } = {}) {
  const keys = queryKeys(name);
  if (!keys.length) return [];
  const m = await loadTitles();
  if (!m) return [];
  const ns = [...new Set(keys.flatMap((k) => m.get(titleHash(k)) || []))].slice(0, 8);
  const pages = (await Promise.all(ns.map(loadPage))).filter(Boolean);
  const out = pages.map((page) => ({ page, sec: sectionByTitle(page, name) }))
    .filter((x) => x.sec && x.sec.length >= min);
  if (!related) return out.sort((a, b) => (b.sec.whole - a.sec.whole) || b.sec.length - a.sec.length);
  // une page entière à son nom (titre de la page) n'est pas un homonyme : elle passe en premier
  out.forEach((x) => { x.rel = related(x.page) ? 1 : 0; x.rank = (x.sec.whole ? 2 : 0) + x.rel; });
  return out.filter((x) => x.rank || !strict)
    .sort((a, b) => (b.rank - a.rank) || b.sec.length - a.sec.length);
}

/** v0.95.4 — la page parle-t-elle de cette catégorie de succès ? Elle porte le repère d'un autre succès de la
 *  catégorie, ou le nom de la catégorie figure dans son titre ou son texte. */
export function pageRelated(page, cat) {
  if (!page || !cat) return false;
  if (cat.ids?.length && page.h && cat.ids.some((x) => x !== cat.self && page.h.includes(`data-ach="${x}"`))) return true;
  const n = fold(cat.name).replace(/^(succes|collection)\s*:?\s*/, '');
  if (n.length < 4) return false;
  return fold(page.t).includes(n) || fold(page.h.replace(/<[^>]+>/g, ' ')).includes(n);
}

/** Pages intégrées d'après leurs chemins (/pages/…), dans l'ordre, sans les absentes. */
export async function pagesByPath(paths) {
  const idx = await loadIndex();
  if (!idx) return [];
  const ns = paths.map((p) => idx.pages.indexOf(p)).filter((n) => n >= 0);
  return (await Promise.all(ns.map(loadPage))).filter(Boolean);
}
