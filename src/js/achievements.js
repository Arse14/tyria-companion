// Module Succès (CDCF « Module Succès » v1.3) — données.
//
//  - Définitions, catégories, groupes, titres : API officielle (/v2/achievements, /v2/achievements/categories,
//    /v2/achievements/groups, /v2/titles), dans la langue de l'application, en cache local (IndexedDB).
//  - Progression : /v2/account/achievements (permission « progression »).
//  - Référentiel du Bus Magique (SUC-01) : `assets/gw2/bus-achievements.json` = arborescence du menu
//    « Succès » du site, chaque page avec les identifiants des succès qu'elle traite (balises
//    `achievement_<id>` de ses pages) et ses vidéos. Relevé le 28/09/2026, complété le 14/11/2026 (pages parues
//    depuis, succès traités sous leur nom).
//  - Explications (SUC-02) : 1. section de la page du Bus Magique consacrée au succès (lue en direct),
//    2. wiki officiel français (page du même nom), 3. wiki officiel anglais (retrouvé par identifiant),
//    4. description et objectif de l'API. La source affichée est toujours indiquée.
//  - v0.91 : les pages du Bus Magique sont intégrées à l'appli (js/bus-guides.js) et servent en premier,
//    sans limite de longueur, avec leurs images ; la lecture en direct ne sert plus qu'aux pages absentes.
//  - v0.92 : succès sans repère dans les pages intégrées retrouvés par leur nom dans les titres de ces pages
//    (assets/gw2/bus-guides/titles.json, tools/build-bus-titles.mjs), avant tout wiki.
//  - v0.92 : succès de Code of Creation (fin de Visions of Eternity) absents du relevé du Bus : rubrique
//    « Code of Creation » ajoutée sous Visions of Eternity et guides « Tyria Companion »
//    (js/data/voe-code-of-creation.js), servis après le Bus et avant les wikis.

import * as api from './api.js';
import * as state from './state.js';
import { getLang } from './i18n.js';
import { fetchText } from './native.js';
import { has } from './session.js';
import * as cache from './cache.js';
import { guidesFor, guidesByTitle, loadIndex, loadPage, pageRelated } from './bus-guides.js';
import { tcTree, tcGuideHtml } from './data/voe-code-of-creation.js';
import { Lru } from './util.js';

export const BUS_BASE = 'https://www.lebusmagique.fr';
export const WIKI_FR = 'https://wiki-fr.guildwars2.com';
export const WIKI_EN = 'https://wiki.guildwars2.com';

// ---------------------------------------------------------------- référentiel Bus Magique
let busP = null;
export function loadBus() {
  if (!busP) {
    busP = fetch('assets/gw2/bus-achievements.json').then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d) return null;
      addTcNodes(d);
      let n = 0;
      const byAch = new Map(); // id → [nœuds]
      const walk = (node, path, parent) => {
        node.key = `b${n++}`; node.parent = parent; node.path = [...path, node.t];
        (node.a || []).forEach((id) => { if (!byAch.has(id)) byAch.set(id, []); byAch.get(id).push(node); });
        (node.c || []).forEach((c) => walk(c, node.path, node));
      };
      d.tree.forEach((c) => walk(c, [], null));
      d.byAch = byAch;
      return d;
    }).catch(() => null);
  }
  return busP;
}
/** v0.92 — Rubrique « Code of Creation » (guides Tyria Companion) rangée sous Visions of Eternity.
 *  Seuls les succès que le référentiel du Bus ne traite pas y figurent : après un nouveau relevé qui les
 *  couvre, la rubrique se vide d'elle-même et les pages du Bus reprennent la main. */
function addTcNodes(d) {
  const inBus = new Set();
  let voe = null;
  const w = (x) => { (x.a || []).forEach((id) => inBus.add(id)); if (!voe && (x.p === '/pages/succes/gw2-voe/' || x.t === 'Visions of Eternity')) voe = x; (x.c || []).forEach(w); };
  d.tree.forEach(w);
  const tcIds = new Set();
  const prune = (x) => {
    x.a = x.a.filter((id) => !inBus.has(id));
    x.a.forEach((id) => tcIds.add(id));
    x.c = x.c.map(prune).filter(Boolean);
    return x.a.length || x.c.length ? x : null;
  };
  const tc = prune(tcTree(getLang()));
  d.tcIds = tcIds;
  if (!tc) return;
  if (voe) (voe.c ||= []).push(tc); else d.tree.push(tc);
}

/** Tous les succès d'un nœud (et de ses enfants), dans l'ordre, sans doublon. */
/** v0.92.1 — chemin de page du Bus normalisé (dossier ou .html, avec ou sans « / » final). */
export const busPath = (urlOrPath) => {
  let p = urlOrPath || '';
  try { if (/^https?:/i.test(p)) { const u = new URL(p); if (!/lebusmagique\.fr$/.test(u.hostname)) return null; p = decodeURI(u.pathname); } } catch { return null; }
  return p.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/$/, '').toLowerCase();
};
/** v0.92.1 — nœud de l'arborescence du Bus Magique (onglet Succès) qui correspond à une page du site, ou null. */
export async function busNodeForUrl(url) {
  const want = busPath(url);
  if (!want) return null;
  const bus = await loadBus();
  if (!bus) return null;
  let found = null;
  const walk = (n) => { if (found) return; if (n.p && busPath(n.p) === want) { found = n; return; } (n.c || []).forEach(walk); };
  bus.tree.forEach(walk);
  return found;
}

/** v0.92.1 — ouvre l'onglet Succès sur un succès ou une page du Bus (voir modules/achievements.js goTo). */
export function goToAchievements(target) {
  import('./modules/achievements.js').then((m) => m.goTo(target));
}

export function nodeAchievements(node) {
  const out = []; const seen = new Set();
  const walk = (n) => { (n.a || []).forEach((id) => { if (!seen.has(id)) { seen.add(id); out.push(id); } }); (n.c || []).forEach(walk); };
  walk(node);
  return out;
}

// ---------------------------------------------------------------- arborescence du jeu (repli)
let gameTreeP = null;
/** v0.95.4 — arborescence du jeu, lue une seule fois (catégorie d'un succès pour départager les homonymes). */
export const gameTree = () => (gameTreeP ||= loadGameTree().catch((e) => { gameTreeP = null; throw e; }));
export async function loadGameTree() {
  const [groups, cats] = await Promise.all([
    api.get('/v2/achievements/groups', { params: { ids: 'all' } }),
    api.get('/v2/achievements/categories', { params: { ids: 'all' } }),
  ]);
  const catById = new Map(cats.map((c) => [c.id, { ...c, achievements: (c.achievements || []).map((a) => (typeof a === 'object' ? a.id : a)) }]));
  const groupsSorted = [...groups].sort((a, b) => a.order - b.order);
  const achCat = new Map();
  catById.forEach((c) => c.achievements.forEach((id) => { if (!achCat.has(id)) achCat.set(id, c); }));
  const catGroup = new Map();
  groupsSorted.forEach((g) => (g.categories || []).forEach((cid) => { if (!catGroup.has(cid)) catGroup.set(cid, g); }));
  return { groups: groupsSorted, catById, achCat, catGroup };
}

// ---------------------------------------------------------------- définitions & progression
export const getDefs = (ids) => api.getMany('/v2/achievements', ids);
let allIdsP = null;
export const allIds = () => (allIdsP ||= api.get('/v2/achievements', { lang: false }));
export const getTitles = (ids) => api.getMany('/v2/titles', ids).catch(() => new Map());

export async function loadProgress(force = false) {
  if (!has('progression')) return null;
  const list = await api.account('/v2/account/achievements', { lang: false, force });
  state.set('achSyncAt', Date.now());
  return new Map(list.map((p) => [p.id, p]));
}

/** Paliers, pourcentage et points (section 3.3 du CDCF). */
export function progressOf(def, p) {
  const tiers = def?.tiers || [];
  const last = tiers.length ? tiers[tiers.length - 1].count : null;
  const points = tiers.reduce((s, t) => s + (t.points || 0), 0);
  let current = p?.current ?? 0;
  let max = last || p?.max || (def?.bits?.length) || 1;
  if (p?.max && !last) max = p.max;
  const done = !!p?.done;
  let pct = done ? 100 : max ? Math.min(100, Math.round((current / max) * 1000) / 10) : 0;
  if (!p) pct = 0;
  const reached = tiers.filter((t) => current >= t.count).length;
  const repeatable = (def?.flags || []).includes('Repeatable');
  if (done && repeatable) pct = max ? Math.min(100, Math.round((current / max) * 1000) / 10) : 100;
  return { current, max, pct, done, reached, tiers, points, repeatable, repeated: p?.repeated || 0, bits: new Set(p?.bits || []), unlocked: p?.unlocked };
}

export function rewardKinds(def) {
  const k = new Set();
  (def?.rewards || []).forEach((r) => { if (r.type === 'Mastery') k.add('mastery'); else if (r.type === 'Title') k.add('title'); else if (r.type === 'Item') k.add('item'); else if (r.type === 'Coins') k.add('coins'); });
  return k;
}

// ---------------------------------------------------------------- explications (SUC-02) et vidéos (SUC-08)
const pageCache = new Lru(40); // v0.96 : borné
async function busDoc(path) {
  if (!pageCache.has(path)) {
    const p = fetchText(BUS_BASE + path).then((html) => new DOMParser().parseFromString(html, 'text/html'));
    p.catch(() => pageCache.delete(path));
    pageCache.set(path, p);
  }
  return pageCache.get(path);
}

const ALLOWED_TAGS = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'H3', 'H4', 'H5', 'H6', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'IMG', 'A', 'SPAN', 'DIV', 'BLOCKQUOTE', 'CODE', 'SMALL', 'SUP', 'SUB', 'DL', 'DT', 'DD', 'FIGURE', 'FIGCAPTION']);
const KEEP_ATTR = { A: ['href'], IMG: ['src', 'alt', 'width', 'height'], TD: ['colspan', 'rowspan'], TH: ['colspan', 'rowspan'] };

export function videoId(u) {
  if (!u) return null;
  let m = u.match(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?(?:.*&)?v=|v\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m) return `yt:${m[1]}`;
  m = u.match(/player\.vimeo\.com\/video\/(\d+)|vimeo\.com\/(?:video\/)?(\d+)/);
  if (m) return `vm:${m[1] || m[2]}`;
  return null;
}

/** Nettoie un fragment HTML (sécurité + liens absolus). Renvoie { html, videos, text }. */
export function sanitize(node, base) {
  const videos = new Set();
  const clean = (el) => {
    [...el.childNodes].forEach((c) => {
      if (c.nodeType === 8) { c.remove(); return; }
      if (c.nodeType !== 1) return;
      const tag = c.tagName;
      if (tag === 'IFRAME' || tag === 'EMBED' || tag === 'OBJECT') { const v = videoId(c.getAttribute('src') || c.getAttribute('data')); if (v) videos.add(v); c.remove(); return; }
      if (['SCRIPT', 'STYLE', 'FORM', 'INPUT', 'BUTTON', 'NOSCRIPT', 'SVG', 'VIDEO', 'AUDIO', 'LINK', 'META'].includes(tag)) { c.remove(); return; }
      if (tag === 'A') {
        const href = c.getAttribute('href') || '';
        const v = videoId(href); if (v) videos.add(v);
        if (/^javascript:/i.test(href) || c.classList.contains('bouton')) { c.remove(); return; }
      }
      if (c.classList && [...c.classList].some((k) => /^(check|mw-editsection|navbox|toc|infobox|reference|noprint)$/.test(k))) { c.remove(); return; }
      clean(c);
      // Titres de premier niveau (le Bus Magique titre chaque objet de collection en H2) : gardés, ramenés en H3
      if (tag === 'H1' || tag === 'H2') { const h3 = c.ownerDocument.createElement('h3'); h3.append(...c.childNodes); c.replaceWith(h3); return; }
      if (!ALLOWED_TAGS.has(tag)) { c.replaceWith(...c.childNodes); return; }
      const keep = KEEP_ATTR[tag] || [];
      [...c.attributes].forEach((a) => { if (!keep.includes(a.name)) c.removeAttribute(a.name); });
      if (tag === 'A') {
        try { c.setAttribute('href', new URL(c.getAttribute('href') || '', base).href.replace(/^http:/, 'https:')); } catch { c.removeAttribute('href'); }
        c.setAttribute('target', '_blank'); c.setAttribute('rel', 'noopener');
      }
      if (tag === 'IMG') {
        try { c.setAttribute('src', new URL(c.getAttribute('src') || '', base).href.replace(/^http:/, 'https:')); } catch { c.remove(); return; }
        c.setAttribute('loading', 'lazy');
      }
    });
  };
  clean(node);
  const div = document.createElement('div'); div.append(...node.childNodes);
  return { html: div.innerHTML.trim(), videos: [...videos], text: (div.textContent || '').replace(/\s+/g, ' ').trim() };
}

const markerId = (el) => Number((el.className.match(/achievement_(\d+)/) || [])[1]);

/** Section de la page du Bus Magique consacrée à un succès. */
async function busGuide(id, path, max = 6000) {
  const doc = await busDoc(path);
  const root = doc.querySelector('#wrapper') || doc.body;
  root.querySelectorAll('#menu, header, footer, nav, .breadcrumb, aside, script, style').forEach((e) => e.remove());
  const markers = [...root.querySelectorAll('[class*="achievement_"]')];
  const idx = markers.findIndex((m) => markerId(m) === id);
  const pageVideos = new Set();
  root.querySelectorAll('iframe[src]').forEach((f) => { const v = videoId(f.getAttribute('src')); if (v) pageVideos.add(v); });
  const title = doc.querySelector('h1')?.textContent.trim() || '';
  if (idx < 0) return { html: '', videos: [], pageVideos: [...pageVideos], title };
  const blockOf = (el) => el.closest('h1,h2,h3,h4,h5,h6,p,li,dt,tr') || el.parentElement || el;
  const start = blockOf(markers[idx]);
  const next = markers.slice(idx + 1).find((m) => markerId(m) !== id && !start.contains(m));
  const range = doc.createRange();
  range.setStartBefore(start);
  if (next) range.setEndBefore(blockOf(next)); else range.setEndAfter(root.lastChild);
  const frag = range.cloneContents();
  const box = doc.createElement('div'); box.append(frag);
  // Les blocs repliés (« Afficher ») sont montrés
  box.querySelectorAll('[style]').forEach((e) => e.removeAttribute('style'));
  const out = sanitize(box, BUS_BASE + path);
  if (out.text.length > max) { out.html = ''; }
  return { ...out, pageVideos: [...pageVideos], title };
}

export async function wikiParse(base, page) {
  const u = `${base}/api.php?action=parse&page=${encodeURIComponent(page)}&prop=text&redirects=1&format=json&origin=*&disablelimitreport=1`;
  const r = JSON.parse(await fetchText(u));
  if (r.error) return null;
  return { html: r.parse?.text?.['*'] || '', title: r.parse?.title || page };
}

async function wikiFrGuide(name) {
  const p = await wikiParse(WIKI_FR, name);
  if (!p) return null;
  const doc = new DOMParser().parseFromString(`<div id="x">${p.html}</div>`, 'text/html');
  const x = doc.getElementById('x');
  x.querySelectorAll('table.infobox, .infobox, .navbox, #toc, .toc, .mw-editsection, .noprint, .catlinks').forEach((e) => e.remove());
  // On s'arrête aux sections annexes
  const stopAt = [...x.querySelectorAll('h2')].find((h) => /voir aussi|historique|notes|anecdotes|galerie|références/i.test(h.textContent));
  if (stopAt) { let n = stopAt; while (n) { const nx = n.nextSibling; n.remove(); n = nx; } }
  const out = sanitize(x, `${WIKI_FR}/wiki/`);
  if (out.text.length < 30) return null;
  return { ...out, url: `${WIKI_FR}/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`, title: p.title };
}

async function wikiEnGuide(id) {
  const q = encodeURIComponent(`[[Has game id::${id}]][[Has context::Achievement]]`);
  const r = JSON.parse(await fetchText(`${WIKI_EN}/api.php?action=ask&query=${q}&format=json&origin=*`));
  const hit = Object.values(r?.query?.results || {})[0];
  if (!hit) return null;
  const [page, anchor] = hit.fulltext.split('#');
  const p = await wikiParse(WIKI_EN, page);
  if (!p) return null;
  const doc = new DOMParser().parseFromString(`<div id="x">${p.html}</div>`, 'text/html');
  const x = doc.getElementById('x');
  let target = anchor ? x.querySelector(`[id="${anchor}"]`) : null;
  let node;
  if (target) {
    node = target.closest('tr') || target.closest('li') || target;
    if (/^H\d$/.test(node.tagName)) { const box = doc.createElement('div'); let n = node; while (n && !(n !== node && /^H\d$/.test(n.tagName))) { const nx = n.nextSibling; box.append(n.cloneNode(true)); n = nx; } node = box; } else node = node.cloneNode(true);
    const box = doc.createElement('div'); box.append(node); node = box;
  } else {
    x.querySelectorAll('table.infobox, .infobox, .navbox, #toc, .mw-editsection').forEach((e) => e.remove());
    node = x;
  }
  const out = sanitize(node, `${WIKI_EN}/wiki/`);
  if (out.text.length < 20) return null;
  return { ...out, url: `${WIKI_EN}/wiki/${encodeURIComponent(page.replace(/ /g, '_'))}${anchor ? `#${anchor}` : ''}`, title: page };
}

/**
 * Explication d'un succès selon l'ordre de priorité du CDCF.
 * opts.max : longueur maximale du texte d'une section du Bus (l'Armurerie accepte les longues pages de collection).
 * v0.85 : chaque explication lue est gardée en cache local (IndexedDB) et resservie hors connexion.
 * v0.92 : guide « Tyria Companion » (source 'tc') après le Bus (intégré, puis en direct s'il a une page)
 *         et avant les wikis ; jamais mis en cache (il est dans l'appli).
 * @returns {{ source:'bus'|'tc'|'wikifr'|'wikien'|'api', html, videos, url, title, busUrl?, cachedAt? }}
 */
export async function guideFor(def, busNodes, opts = {}) {
  const lang = getLang() === 'en' ? 'en' : 'fr';
  if (lang === 'en') return guideForEn(def, busNodes, opts);
  return guideForFr(def, busNodes, opts, lang);
}

/** Appli en anglais : le Bus Magique n'existe qu'en français. Guide rédigé pour l'appli (anglais) d'abord,
 *  puis le wiki officiel anglais ; le guide du Bus ne sert qu'en repli (hors connexion, rien sur le wiki),
 *  signalé « en français » (frOnly). */
async function guideForEn(def, busNodes, opts) {
  const tc = tcGuide(def.id, 'en', busNodes);
  if (tc) return tc;
  const busPage = busNodes?.find((n) => n.p)?.p || opts.busPath || null;
  const busUrl = busPage ? BUS_BASE + busPage : null;
  const key = `guide:ach:wikien:${def.id}`;
  const prev = await cache.getEntry(key).catch(() => null);
  if (prev && Date.now() - prev.t < GUIDE_TTL) return prev.d;
  try {
    const g = await wikiEnGuide(def.id);
    if (g) { const out = { source: 'wikien', ...g, pageVideos: [], busUrl }; cache.put(key, out).catch(() => {}); return out; }
  } catch (e) { console.warn('wiki EN', e); }
  if (prev) return { ...prev.d, cachedAt: prev.t };
  const fr = await guideForFr(def, busNodes, opts, 'en');
  return fr.source === 'api' || fr.source === 'wikien' || fr.source === 'tc' ? fr : { ...fr, frOnly: true };
}

async function guideForFr(def, busNodes, opts, lang) {
  const bundled = await bundledGuide(def.id, opts.busPath).catch(() => null);
  // v0.95.4 — le succès n'est repéré que dans une liste (points de maîtrise, succès d'exploration…) : une page
  // du Bus qui le traite sous son nom, entière ou bien plus complète, passe devant
  if (bundled?.summary && !opts.busPath) {
    const named = await titleGuide(def, lang, { min: 60 }).catch(() => null);
    // page entière à son nom, section à son nom sur une page de sa catégorie (page des succès d'un raid), ou bien plus complète
    if (named && named.url !== bundled.url && (named.whole || named.rank >= 1 || named.len > 1.5 * bundled.len)) return { ...named, others: [{ title: bundled.title, url: bundled.url }, ...named.others.filter((o) => o.url !== bundled.url)] };
  }
  if (bundled) return bundled;
  const tc = tcGuide(def.id, lang, busNodes);
  // v0.92 — page du Bus intégrée sans repère de ce succès, mais qui le traite sous un titre à son nom
  // (pas pour les succès de Code of Creation que le Bus ne range nulle part : un homonyme n'en parlerait pas ;
  // v0.95.4 — ceux que le référentiel range sous la page « Code de la création » du Bus la reprennent)
  const named = tc && !busNodes?.some((n) => n.p) ? null : await titleGuide(def, lang).catch(() => null);
  if (named) return named;
  // Pas de page du Bus à lire en direct : le guide de l'appli suffit
  if (tc && !opts.busPath && !busNodes?.some((n) => n.p)) return tc;
  const key = `guide:ach:v2:${lang}:${opts.max || 6000}:${def.id}`;
  const prev = await cache.getEntry(key).catch(() => null);
  if (prev && Date.now() - prev.t < GUIDE_TTL) return prev.d;
  const g = await guideLive(def, busNodes, opts, lang, tc);
  if (g.source === 'tc') return g;
  if (g.source !== 'api') { cache.put(key, g).catch(() => {}); return g; }
  // Rien en ligne (hors connexion ou site indisponible) : dernière explication connue
  return prev ? { ...prev.d, cachedAt: prev.t } : g;
}
export const GUIDE_TTL = 7 * 86400e3;

/** Guide intégré (pages du Bus Magique relevées) : section du succès, explications qui suivent,
 *  introduction de la page et autres pages qui en parlent. */
export async function bundledGuide(id, preferPath = null) {
  const list = await guidesFor(id);
  // page dédiée demandée (Armurerie : guide de la collection) : elle d'abord ; v0.92 — intégrée mais sans repère
  // du succès (pages de collections légendaires), elle est servie entière ; absente du relevé (adresse de dossier
  // « …/aurora-eveil/ » quand la page est « …/aurora-eveil.html »), on garde les pages qui portent le repère.
  if (preferPath) {
    const k = list.findIndex((x) => x.page.p === preferPath || x.page.p === preferPath.replace(/\/$/, '.html'));
    if (k >= 0) list.unshift(...list.splice(k, 1));
    else {
      const whole = await wholePage(preferPath);
      if (whole) return busOut(whole, list.map((x) => x.page));
    }
  }
  if (!list.length) return null;
  const { page, sec } = list[0];
  if (sec.length < 30 && !sec.context) return null;
  return busOut({ page, sec }, list.slice(1).map((x) => x.page));
}

// vidéos de la page : vignettes cliquables à leur place dans le texte
const thumbs = (h) => h.replace(/<span data-ach="\d+"><\/span>/g, '').replace(/<div data-video="([^"]+)"><\/div>/g, (m, v) => `<button type="button" class="ach-video bm-video" data-video="${v}">${videoThumb(v) ? `<img src="${videoThumb(v)}" alt="" loading="lazy">` : '<span class="ach-video-ph">▶</span>'}<span class="gw3-play" aria-hidden="true"></span></button>`);
/** Guide « Bus Magique » à partir d'un passage de page intégrée. */
function busOut({ page, sec }, others = [], extra = {}) {
  const len = sec.length || 0;
  const html = thumbs(`<div class="bm-part">${sec.part}</div>${sec.context ? `<div class="bm-context">${sec.contextTitle ? `<h4>${sec.contextTitle.replace(/</g, '&lt;')}</h4>` : ''}${sec.context}</div>` : ''}`);
  return {
    source: 'bus', bundled: true, html, intro: sec.intro ? thumbs(sec.intro) : '', videos: [], pageVideos: [],
    url: BUS_BASE + page.p, title: page.t, busUrl: BUS_BASE + page.p,
    others: others.filter((p) => p.p !== page.p).map((p) => ({ title: p.t, url: BUS_BASE + p.p })),
    len, summary: !!sec.summary, whole: !!sec.whole,
    ...extra,
  };
}
/** Page intégrée entière (chemin /pages/…, ou sa forme « .html » pour une adresse de dossier), ou null. */
async function wholePage(path) {
  const idx = await loadIndex();
  if (!idx) return null;
  let n = idx.pages.indexOf(path);
  if (n < 0 && path.endsWith('/')) n = idx.pages.indexOf(path.replace(/\/$/, '.html'));
  const page = n < 0 ? null : await loadPage(n);
  if (!page?.h) return null;
  const len = page.h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').length;
  return len < 80 ? null : { page, sec: { part: page.h, context: '', contextTitle: '', intro: '' } };
}

/** v0.92 — Guide du Bus retrouvé par le nom français du succès dans les titres des pages intégrées
 *  (titles.json), quand aucune page ne porte son repère. */
export async function titleGuide(def, lang = getLang() === 'en' ? 'en' : 'fr', { min = 120 } = {}) {
  let name = lang === 'fr' ? def.name : null;
  if (!name) name = (await api.getMany('/v2/achievements', [def.id], { langCode: 'fr' }).catch(() => null))?.get?.(def.id)?.name;
  if (!name) return null;
  const list = await guidesByTitle(name, { ...(await homonymRule(def, name)), min });
  if (!list.length) return null;
  return busOut(list[0], list.slice(1).map((x) => x.page), { byTitle: true, rank: list[0].rank || 0 });
}

/** v0.95.4 — Départage des homonymes : les pages qui parlent de la catégorie du succès passent devant ; pour un
 *  nom court (trois mots ou moins), une page sans rapport est écartée (« Pieds agiles » de la Clairière du
 *  Gardien n'est pas celui du Désert de cristal). Les pages de la rubrique « Succès » du Bus comptent comme liées
 *  (et, pour les succès d'historique, celles des mises à jour passées). */
const STOP = new Set(['avec', 'dans', 'pour', 'sans', 'sous', 'vers', 'chez', 'entre', 'une', 'des', 'les', 'aux', 'est']);
async function homonymRule(def, name) {
  const tree = await gameTree().catch(() => null);
  const cat = tree?.achCat.get(def.id);
  if (!cat) return {};
  const group = tree.catGroup?.get(cat.id);
  const legacy = /historique|legacy|vergangen|historial|histórico/i.test(group?.name || '');
  const words = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !STOP.has(w)).length;
  const c = { name: cat.name, ids: cat.achievements, self: def.id };
  // pages de la rubrique « Succès » du site (et, pour l'historique, des mises à jour passées) : rarement des homonymes
  const home = legacy ? /^\/pages\/(succes|mises-a-jour-passees)\// : /^\/pages\/succes\//;
  return { related: (page) => pageRelated(page, c) || home.test(page.p || ''), strict: words <= 3 };
}

/** v0.92 — Guide rédigé pour l'appli (succès de Code of Creation), ou null. */
export function tcGuide(id, lang = getLang() === 'en' ? 'en' : 'fr', busNodes = null) {
  const html = tcGuideHtml(id, lang);
  if (!html) return null;
  const p = busNodes?.find((n) => n.p)?.p;
  return { source: 'tc', html, videos: [], pageVideos: [], url: null, title: 'Visions of Eternity : Code of Creation', busUrl: p ? BUS_BASE + p : null };
}

async function guideLive(def, busNodes, opts, lang, tc = null) {
  const node = busNodes?.[0];
  const path = node?.p || opts.busPath || null;
  const busUrl = path ? BUS_BASE + path : null;
  let pageVideos = [];
  if (path) {
    try {
      const g = await busGuide(def.id, path, opts.max || 6000);
      pageVideos = g.pageVideos;
      if (g.html && g.text.length > 40) return { source: 'bus', html: g.html, videos: g.videos, pageVideos, url: busUrl, title: g.title || node?.t || '', busUrl };
    } catch (e) { console.warn('Bus Magique', e); }
  }
  if (tc) return { ...tc, pageVideos: pageVideos.length ? pageVideos : tc.pageVideos };
  if (lang === 'fr') {
    try { const g = await wikiFrGuide(def.name); if (g) return { source: 'wikifr', ...g, pageVideos, busUrl }; } catch (e) { console.warn('wiki FR', e); }
  }
  try { const g = await wikiEnGuide(def.id); if (g) return { source: 'wikien', ...g, pageVideos, busUrl }; } catch (e) { console.warn('wiki EN', e); }
  return { source: 'api', html: '', videos: [], pageVideos, url: null, busUrl };
}

/** Auteur d'une vidéo (oEmbed). */
const authorCache = new Lru(200);
export function videoAuthor(v) {
  if (!authorCache.has(v)) {
    const [kind, id] = v.split(':');
    const p = (kind === 'yt'
      ? fetchText(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`).then((t) => JSON.parse(t))
      : fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${id}`)}`).then((r) => r.json()))
      .then((j) => ({ author: j.author_name || '', title: j.title || '', url: j.author_url || '' })).catch(() => null);
    authorCache.set(v, p);
  }
  return authorCache.get(v);
}
export const videoUrl = (v) => { const [k, id] = v.split(':'); return k === 'yt' ? `https://www.youtube.com/watch?v=${id}` : `https://vimeo.com/${id}`; };
export const videoThumb = (v) => { const [k, id] = v.split(':'); return k === 'yt' ? `https://i.ytimg.com/vi/${id}/mqdefault.jpg` : null; };
export const videoEmbed = (v) => { const [k, id] = v.split(':'); return k === 'yt' ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1` : `https://player.vimeo.com/video/${id}?autoplay=1`; };
