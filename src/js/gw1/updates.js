// Guild Wars 1 (Reforged) — notes de mise à jour du jeu, lues sur le Guild Wars Wiki officiel.
// ArenaNet (et 2weeks) publient chaque mise à jour sur https://wiki.guildwars.com/wiki/Game_updates ;
// le wiki garde une page par date (Feedback:Game_updates/AAAAMMJJ). Chaque page devient un élément du fil,
// avec sa date, un résumé et une illustration officielle de Guild Wars (fonds d'écran ArenaNet hébergés sur le wiki).

import { fetchText } from '../native.js';
import { getLang, t } from '../i18n.js';
import { esc, Lru } from '../util.js';
import { modal } from '../gw3/ui.js';

const WIKI = 'https://wiki.guildwars.com';
const API = `${WIKI}/api.php`;
const KEEP = 40; // dernières mises à jour affichées

// Fonds d'écran officiels d'ArenaNet (catégorie « ArenaNet wallpapers » du wiki), en miniatures 480 px
const ART = [
  '8/82/%22Ascalon_bridge%22_wallpaper.jpg/480px-%22Ascalon_bridge%22_wallpaper.jpg',
  '4/4b/%22Assassin_Jade_Quarry%22_wallpaper.jpg/480px-%22Assassin_Jade_Quarry%22_wallpaper.jpg',
  'f/f1/%22Crystal_Desert%22_wallpaper.jpg/480px-%22Crystal_Desert%22_wallpaper.jpg',
  '9/93/%22Guildhall%22_wallpaper.jpg/480px-%22Guildhall%22_wallpaper.jpg',
  'd/d5/%22Dervish_and_Paragon%22_wallpaper.jpg/480px-%22Dervish_and_Paragon%22_wallpaper.jpg',
  '4/4a/%22Ascalon_ruins%22_wallpaper.jpg/480px-%22Ascalon_ruins%22_wallpaper.jpg',
  'f/f0/%22Assassin_Temple%22_wallpaper.jpg/480px-%22Assassin_Temple%22_wallpaper.jpg',
  '8/8d/%22Augury_Rock%22_wallpaper.jpg/480px-%22Augury_Rock%22_wallpaper.jpg',
  '7/75/%22Kingdom_of_Ascalon%22_wallpaper.jpg/480px-%22Kingdom_of_Ascalon%22_wallpaper.jpg',
  '8/84/%22Desert_Machine%22_wallpaper.jpg/480px-%22Desert_Machine%22_wallpaper.jpg',
  'c/c8/%22Canyon%22_wallpaper.jpg/480px-%22Canyon%22_wallpaper.jpg',
  'c/c6/%22City_streets%22_wallpaper.jpg/480px-%22City_streets%22_wallpaper.jpg',
  '2/23/%22Crystal_Desert_spires%22_wallpaper.jpg/480px-%22Crystal_Desert_spires%22_wallpaper.jpg',
  '9/96/%22Hall_of_Heroes_concept%22_wallpaper.jpg/480px-%22Hall_of_Heroes_concept%22_wallpaper.jpg',
  'b/b4/%22Coverart%22_wallpaper.jpg/480px-%22Coverart%22_wallpaper.jpg',
  '9/9a/%22Crater%22_wallpaper.jpg/480px-%22Crater%22_wallpaper.jpg',
  'f/f4/%22Desert_ruins%22_wallpaper.jpg/480px-%22Desert_ruins%22_wallpaper.jpg',
  '7/78/%22Catacombs%22_wallpaper.jpg/480px-%22Catacombs%22_wallpaper.jpg',
  'a/a6/%22Devona%22_wallpaper.jpg/480px-%22Devona%22_wallpaper.jpg',
].map((p) => `${WIKI}/images/thumb/${p}`);

/** Illustration d'une mise à jour : fixe pour une date donnée, différente d'un jour à l'autre. */
export const artFor = (ymd) => ART[Math.round(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6, 8)) / 864e5) % ART.length];

const pageOf = (ymd) => `Feedback:Game updates/${ymd}`;
const urlOf = (ymd) => `${WIKI}/wiki/${encodeURIComponent(pageOf(ymd).replace(/ /g, '_')).replace(/%3A/g, ':').replace(/%2F/g, '/')}`;
const isoOf = (ymd) => `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}T12:00:00.000Z`;

/** « Mise à jour du 1er septembre 2026 » / « Game update – September 1, 2026 » */
export function titleOf(ymd) {
  const d = new Date(isoOf(ymd));
  if (getLang() === 'en') return `Game update – ${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}`;
  const day = d.getUTCDate();
  return `Mise à jour du ${day === 1 ? '1er' : day} ${d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' })}`;
}

/** Wikitexte → texte brut lisible (liens, modèles, gras, tableaux). */
function plain(s) {
  return s
    .replace(/\{\{\s*(?:skill icon|skill|item icon|pvp icon|icon)\s*\|([^}|]+)[^}]*\}\}/gi, '$1')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1')
    .replace(/'{2,}/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Résumé d'une page de mise à jour : sections et premières lignes. */
export function summarize(wikitext) {
  const lines = wikitext.replace(/<noinclude>[\s\S]*?<\/noinclude>/gi, '').replace(/\[\[\s*Category:[^\]]*\]\]/gi, '').replace(/<!--[\s\S]*?-->/g, '').split('\n');
  const sections = [];
  const text = [];
  let table = false;
  for (const raw of lines) {
    const l = raw.trim();
    if (l.startsWith('{|')) { table = true; continue; }
    if (l.startsWith('|}')) { table = false; continue; }
    if (table || !l) continue;
    const h = l.match(/^(={3,4})\s*(.+?)\s*\1$/);
    if (h) { if (!/wiki notes/i.test(h[2])) sections.push(plain(h[2])); continue; }
    if (/^==[^=]/.test(l)) continue;
    const s = plain(l.replace(/^[*#:;]+\s*/, ''));
    if (s && !/^Build:/i.test(s)) text.push(s);
  }
  return { sections: [...new Set(sections)].slice(0, 6), summary: text.join(' · ').slice(0, 320) };
}

async function api(params) {
  const q = new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  return JSON.parse(await fetchText(`${API}?${q}`));
}

/** Élément du fil pour une date. */
function item(ymd, info) {
  return {
    id: `gwwiki:${ymd}`, kind: 'notes', source: 'wiki', ymd, page: pageOf(ymd),
    title: titleOf(ymd), summary: info.summary, sections: info.sections,
    date: isoOf(ymd), url: urlOf(ymd), img: artFor(ymd),
  };
}

let feedbackNs = null;

/** Charge les dernières mises à jour ; seules les pages encore inconnues sont téléchargées. */
export async function loadUpdates(prevItems = []) {
  // L'espace de noms « Feedback » a un numéro propre au wiki : on le résout une fois
  if (feedbackNs == null) {
    const ns = await api({ action: 'query', meta: 'siteinfo', siprop: 'namespaces' });
    feedbackNs = Object.values(ns.query.namespaces).find((n) => n.name === 'Feedback' || n.canonical === 'Feedback')?.id;
    if (feedbackNs == null) throw new Error('espace de noms Feedback introuvable');
  }
  const r = await api({ action: 'query', list: 'allpages', apnamespace: String(feedbackNs), apprefix: 'Game updates/', aplimit: String(KEEP), apdir: 'descending' });
  const pages = r.query.allpages || [];
  const dates = pages.map((p) => (p.title.match(/\/(\d{8})$/) || [])[1]).filter(Boolean).sort().reverse().slice(0, KEEP);
  const known = new Map(prevItems.filter((i) => i.source === 'wiki' && i.ymd).map((i) => [i.ymd, i]));
  const missing = dates.filter((d) => !known.has(d));
  const infos = new Map();
  for (let k = 0; k < missing.length; k += 20) {
    const batch = missing.slice(k, k + 20);
    const r = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: batch.map(pageOf).join('|') });
    (r.query.pages || []).forEach((p) => {
      const ymd = (p.title.match(/\/(\d{8})$/) || [])[1];
      const txt = p.revisions?.[0]?.slots?.main?.content;
      if (ymd && txt) infos.set(ymd, summarize(txt));
    });
  }
  return dates.map((d) => (infos.has(d) ? item(d, infos.get(d)) : known.has(d) ? item(d, known.get(d)) : null)).filter(Boolean);
}

// ---------------------------------------------------------------- lecture dans l'application

const cache = new Lru(30);

/** HTML du wiki nettoyé : pas de script, liens absolus ouverts dans le navigateur. */
function clean(html) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  root.querySelectorAll('script, style, iframe, object, embed, form, .mw-editsection, .toc, #toc').forEach((n) => n.remove());
  root.querySelectorAll('*').forEach((n) => {
    [...n.attributes].forEach((a) => { if (/^on/i.test(a.name) || a.name === 'style') n.removeAttribute(a.name); });
  });
  root.querySelectorAll('a[href]').forEach((a) => {
    const h = a.getAttribute('href');
    if (/^javascript:/i.test(h)) { a.removeAttribute('href'); return; }
    a.setAttribute('href', new URL(h, `${WIKI}/wiki/`).href);
    a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
  });
  root.querySelectorAll('img').forEach((im) => {
    const s = im.getAttribute('src'); if (s) im.setAttribute('src', new URL(s, WIKI).href);
    im.removeAttribute('srcset'); im.setAttribute('loading', 'lazy');
  });
  // Le titre de la page reprend la date, déjà affichée dans l'en-tête
  const first = root.querySelector('h2'); if (first && /update/i.test(first.textContent)) first.remove();
  return root.innerHTML;
}

/** Ouvre les notes complètes d'une mise à jour dans une fenêtre de l'application. */
export async function openUpdate(item) {
  const box = modal(`<div class="gw1-notes-head" style="--art:url('${esc(item.img)}')">
      <div><span class="gw3-kind notes">${esc(t('news.kind.notes'))}</span><h2>${esc(titleOf(item.ymd))}</h2>
      <small>Guild Wars Wiki · ${esc(t('gw1u.official'))}</small></div></div>
    <div class="gw1-notes" id="gw1u-body"><div class="loading"><span class="spinner"></span>${esc(t('common.loading'))}</div></div>
    <div class="gw3-modal-foot"><a class="btn" href="${esc(item.url)}" target="_blank" rel="noopener">${esc(t('gw1u.onWiki'))}</a></div>`, 'notes');
  const body = box.querySelector('#gw1u-body');
  try {
    if (!cache.has(item.ymd)) {
      const r = await api({ action: 'parse', page: item.page, prop: 'text', disableeditsection: '1', disabletoc: '1' });
      cache.set(item.ymd, clean(r.parse.text));
    }
    body.innerHTML = cache.get(item.ymd);
  } catch (e) {
    body.innerHTML = `<div class="notice warn">${esc(t('gw1u.error'))}</div>${item.summary ? `<p>${esc(item.summary)}</p>` : ''}`;
  }
}
