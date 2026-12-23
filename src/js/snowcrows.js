// Builds méta SnowCrows (BLD-04, BLD-05).
// Catalogue des builds de raid/contenu endgame de snowcrows.com : instantané intégré (assets/gw2/snowcrows.json)
// + synchronisation depuis le site (pages publiques lues par la partie native, sans CORS).
// Chaque build : nom, profession, rôles, date de mise à jour, code de modèle ([&D...]), benchmark, difficulté (1 à 5, v0.34),
// équipement complet [id objet, id statistiques, améliorations, nom des statistiques, emplacement].

import * as state from './state.js';
import { fetchText } from './native.js';

const SITE = 'https://snowcrows.com';
export const PROFS = ['guardian', 'warrior', 'revenant', 'engineer', 'ranger', 'thief', 'elementalist', 'mesmer', 'necromancer'];
const PROF_API = { guardian: 'Guardian', warrior: 'Warrior', revenant: 'Revenant', engineer: 'Engineer', ranger: 'Ranger', thief: 'Thief', elementalist: 'Elementalist', mesmer: 'Mesmer', necromancer: 'Necromancer' };
export const profApi = (p) => PROF_API[p] || p;
/** Échelle de difficulté de Snow Crows (libellés officiels, traduits par i18n « sc.diff.N »). */
export const DIFF_EN = ['', 'Low Effort', 'Appropriately Average', 'Requires Some Skill', 'Invested', 'Dedicated Assassin'];

let snapshot = null;
export async function loadCatalog() {
  if (!snapshot) {
    snapshot = await fetch('assets/gw2/snowcrows.json').then((r) => r.json());
    // v0.62 — vidéos de démonstration relevées par la CI (fetch-sc-videos.yml) : { href: id YouTube }
    const vids = await fetch('assets/gw2/sc-videos.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    snapshot.builds.forEach((b) => { if (!b.video && vids[b.href]) b.video = vids[b.href]; });
    snapshot.videos = vids;
  }
  const sync = state.get('scSync') || {};
  const byHref = new Map(snapshot.builds.map((b) => [b.href, b]));
  // Une synchronisation faite avant une mise à jour de l'appli ne doit pas masquer les fiches plus récentes de l'instantané
  Object.values(sync.builds || {}).forEach((b) => {
    const s = byHref.get(b.href);
    if (s ? dateOf(s.date) > dateOf(b.date) : sync.at < Date.parse(snapshot.updated)) return;
    byHref.set(b.href, b.video || !snapshot.videos?.[b.href] ? b : { ...b, video: snapshot.videos[b.href] });
  });
  return { updated: sync.at && sync.at > Date.parse(snapshot.updated) ? new Date(sync.at).toISOString() : snapshot.updated, snapshot: snapshot.updated, syncAt: sync.at || 0, builds: [...byHref.values()] };
}

const dateOf = (s) => (s ? Date.parse(s) || 0 : 0);

/** Lecture d'une page de build (même format que l'instantané). */
export function parseBuild(html) {
  const d = new DOMParser().parseFromString(html, 'text/html');
  const gs = d.querySelector('#gearset');
  const gear = gs ? [...gs.querySelectorAll('tr')].map((tr) => {
    const e = tr.querySelector('td [data-armory-embed]');
    if (!e) return null;
    const id = Number(e.dataset.armoryIds);
    const g = (k) => e.getAttribute(`data-armory-${id}-${k}`);
    const p = tr.querySelectorAll('td')[1]?.querySelector('p');
    const slot = p?.querySelector('span')?.textContent.trim() || '';
    const st = p ? [...p.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() : '';
    const up = (g('upgrades') || '').split(',').map(Number).filter(Boolean);
    return [id, Number(g('stat')) || 0, up, st, slot];
  }).filter(Boolean) : [];
  const code = (html.match(/writeText\('(\[&amp;D[A-Za-z0-9+/=]+\])'\)/) || [])[1]?.replace('&amp;', '&') || null;
  const stat = (n) => { const el = d.querySelector(`[stat="${n}"] div:last-child`); return el ? Number(el.textContent.replace(/\D/g, '')) || null : null; };
  // v0.34 (EVO-01) — difficulté Snow Crows : nombre de pastilles orange (1 à 5) du bloc « Build Difficulty »
  const dtip = d.querySelector('[data-tippy-content="Build Difficulty"]');
  const diff = dtip ? dtip.querySelectorAll('.text-orange-400').length || null : null;
  // v0.62 — vidéo de démonstration du build (lecteur YouTube intégré à la page), si elle existe
  const video = (html.match(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([\w-]{11})/) || [])[1] || null;
  return { h1: d.querySelector('h1')?.textContent.trim() || '', code, video, bmax: stat('Last Benchmark Max'), bavg: stat('Last Benchmark Average'), diff, gear };
}

/** Liste des builds d'une profession (page de catalogue). */
export function parseListing(html, prof) {
  const d = new DOMParser().parseFromString(html, 'text/html');
  const seen = new Set(); const list = []; let parent = null;
  d.querySelectorAll(`a[href*="/builds/raids/${prof}/"]`).forEach((a) => {
    const href = a.getAttribute('href').replace(/^https?:\/\/snowcrows\.com/, '');
    if (seen.has(href)) return; seen.add(href);
    const txt = a.textContent.replace(/\s+/g, ' ').trim();
    const date = (txt.match(/[A-Z][a-z]{2} \d{2}, \d{4}/) || [])[0] || '';
    const name = txt.split(date)[0].trim();
    const tags = (txt.split(date)[1] || '').trim();
    const dtip = a.querySelector('[data-tippy-content="Build Difficulty"]');
    const e = { href, prof, name, date, tags, parent: null, ...(dtip ? { diff: dtip.querySelectorAll('.text-orange-400').length || null } : {}) };
    if (tags) parent = e; else if (parent) { e.parent = parent.name; e.tags = parent.tags; }
    list.push(e);
  });
  return list;
}

/**
 * Synchronisation avec snowcrows.com : relit les catalogues par profession, puis seulement les builds
 * nouveaux ou mis à jour. Rythme volontairement lent (le site limite les requêtes).
 */
export async function sync(onProgress) {
  const cat = await loadCatalog();
  const known = new Map(cat.builds.map((b) => [b.href, b]));
  const found = [];
  const pause = () => new Promise((r) => setTimeout(r, 2500));
  for (const p of PROFS) {
    onProgress?.({ step: 'list', prof: p });
    // Le catalogue d'une profession tient sur plusieurs pages (20 builds par page)
    for (let page = 1; page <= 6; page++) {
      const html = await fetchText(`${SITE}/builds/raids/${p}?page=${page}`);
      if (/Just a moment|cf-challenge/i.test(html.slice(0, 4000))) throw new Error('protection anti-robot du site');
      const fresh = parseListing(html, p).filter((e) => !found.some((x) => x.href === e.href));
      found.push(...fresh);
      await pause();
      if (!fresh.length) break;
    }
  }
  if (!found.length) throw new Error('catalogue vide');
  const changed = found.filter((e) => { const k = known.get(e.href); return !k || dateOf(e.date) > dateOf(k.date) || !k.gear?.length; });
  const prev = state.get('scSync') || {};
  const builds = { ...(prev.builds || {}) };
  let i = 0;
  for (const e of changed) {
    onProgress?.({ step: 'build', i: ++i, n: changed.length, name: e.name });
    try {
      const html = await fetchText(`${SITE}${e.href}`);
      builds[e.href] = { ...e, ...parseBuild(html) };
    } catch { /* on garde l'ancienne version */ }
    await pause();
  }
  // Mise à jour des dates/rôles même pour les builds inchangés. Aucun build n'est retiré ici :
  // les builds supprimés par Snow Crows disparaissent avec l'instantané de la version suivante.
  found.forEach((e) => { const k = known.get(e.href); if (k && !builds[e.href]) builds[e.href] = { ...k, ...e, parent: e.parent ?? k.parent, tags: e.tags || k.tags }; });
  state.set('scSync', { at: Date.now(), builds });
  return { changed: changed.length, total: found.length };
}

// ---------------------------------------------------------------- comparateur (BLD-05)
const SLOT_MAP = { Helm: 'Helm', Shoulders: 'Shoulders', Coat: 'Coat', Gloves: 'Gloves', Leggings: 'Leggings', Boots: 'Boots', Backpiece: 'Backpack', Back: 'Backpack', Amulet: 'Amulet', Relic: 'Relic' };
/** Associe chaque ligne d'équipement SnowCrows à un emplacement de l'API (/v2/characters). */
export function gearBySlot(gear) {
  const out = []; const count = {};
  gear.forEach(([id, stat, ups, statName, slot]) => {
    let api = SLOT_MAP[slot];
    const n = (count[slot] = (count[slot] || 0) + 1);
    if (!api && /Accessory/i.test(slot)) api = `Accessory${n}`;
    if (!api && /Ring/i.test(slot)) api = `Ring${n}`;
    // Armes : chaque « Main Hand » ouvre un jeu d'armes (A puis B) ; « Off Hand » complète le jeu en cours.
    if (!api && /Main Hand|Two.?Hand/i.test(slot)) { count.__set = count.__set ? 'B' : 'A'; api = `Weapon${count.__set}1`; }
    if (!api && /Off Hand/i.test(slot)) api = `Weapon${count.__set || 'A'}2`;
    out.push({ id, stat, ups, statName, slot, api: api || null });
  });
  return out;
}
