// Guild Wars 3 — veille automatique (CDCF GW3-09, GW3-04, GW3-05, GW3-08).
// À chaque lancement puis toutes les 30 minutes : lecture des sources officielles, filtre par mots-clés,
// fusion chronologique, détection des nouveautés et notification.
//  - guildwars3.com/<lang>/__data.json : données de la page d'accueil du site (articles du blog, illustrations)
//  - guildwars2.com/<lang>/feed/       : flux RSS des actualités ArenaNet (filtré sur GW3)
//  - flux YouTube de la chaîne « Guild Wars » (15 dernières vidéos, filtré sur GW3)

import * as state from '../state.js';
import { fetchText, notify } from '../native.js';
import { getLang, t } from '../i18n.js';
import { SOURCES, VIDEOS_SEED } from './data.js';
import { gameOf, gameInTitle, belongs } from '../news-game.js';

export const HOME_LIMIT = 10;
const EVERY = 30 * 60 * 1000;
const MAX_ITEMS = 150;
const listeners = new Set();
let running = null;

export const onFeed = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((fn) => { try { fn(getFeed()); } catch (e) { console.error(e); } });

export function getFeed() {
  const f = state.get('gw3Feed') || {};
  return { items: (f.items || []).filter((i) => belongs(i, 'gw3') && !offTopic(i)), images: f.images || [], at: f.at || 0, errors: f.errors || {}, lang: f.lang || '' };
}
// Presse et communauté : un titre qui ne nomme qu'un autre jeu n'est pas une actualité GW3.
const offTopic = (i) => !!i.community && !RX_GW3.test(i.title) && !!gameInTitle(i.title);
export const isRunning = () => !!running;

// ---------------------------------------------------------------- filtre par mots-clés (CDCF § 7, P1)
// Retenu si le texte parle de Guild Wars 3, ou d'ArenaNet avec un terme propre à GW3.
// « MMO » ne suffit jamais seul : il ne sert qu'au classement par pertinence.
const RX_GW3 = /guild\s*wars\s*(?:3|iii)\b|\bgw3\b|guildwars3|gardevaels?|vaelwardens?/i;
const RX_ANET = /arena\s*net/i;
const RX_CTX = /\bvaels?\b|\borr\b|animages?|mavenwrights?|maîtres-bâtisseurs/i;
const RX_MMO = /\bmmo(?:rpg)?s?\b/i;
export function relevance(text, official = false) {
  const gw3 = RX_GW3.test(text), anet = RX_ANET.test(text), mmo = RX_MMO.test(text);
  const keep = official || gw3 || (anet && RX_CTX.test(text));
  return { keep, score: (gw3 ? 2 : 0) + (anet ? 1 : 0) + (mmo ? 1 : 0) + (official ? 2 : 0) };
}

// ---------------------------------------------------------------- lecteurs de sources
/** Décode le format « devalue » de SvelteKit (__data.json). */
export function unflatten(values) {
  const hydrated = new Array(values.length);
  const go = (i) => {
    if (i < 0) return undefined;
    if (i in hydrated) return hydrated[i];
    const v = values[i];
    if (!v || typeof v !== 'object') { hydrated[i] = v; return v; }
    if (Array.isArray(v)) {
      if (typeof v[0] === 'string') { hydrated[i] = v[0] === 'Date' ? v[1] : null; return hydrated[i]; }
      const a = []; hydrated[i] = a; v.forEach((j, k) => { a[k] = go(j); }); return a;
    }
    const o = {}; hydrated[i] = o; Object.keys(v).forEach((k) => { o[k] = go(v[k]); }); return o;
  };
  return go(0);
}

/** Site officiel : articles du blog (type « news-article ») et grandes illustrations. */
export function parseGw3Site(txt) {
  const json = JSON.parse(txt);
  const items = new Map(), images = new Map();
  const seen = new Set();
  const walk = (o) => {
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (o.type === 'news-article' && o._url && o.title) {
      const a = o._featuredImage?.[0]?.attachment;
      items.set(o.aposDocId || o._url, {
        id: `gw3:${o.aposDocId || o._url}`, kind: 'article', source: 'gw3', title: o.title,
        summary: o.ogDescription || '', date: o.publishedAt || o.lastPublishedAt,
        url: new URL(o._url, 'https://www.guildwars3.com').href,
        img: a?._urls?.['one-half'] || a?._urls?.full || null,
      });
    }
    if (o.type === 'attachment' && o.group === 'images' && o._urls?.full && o.width >= 1600 && !/logo|og-|pegi|icon/i.test(o.name || '')) {
      images.set(o._id, { id: o._id, name: o.name, w: o.width, h: o.height, full: o._urls.full, thumb: o._urls['one-half'] || o._urls.full });
    }
    Object.keys(o).forEach((k) => walk(o[k]));
  };
  (json.nodes || []).forEach((n) => { if (n && n.data) walk(unflatten(n.data)); });
  return { items: [...items.values()], images: [...images.values()] };
}

const xml = (txt) => new DOMParser().parseFromString(txt, 'text/xml');
const tag = (el, name) => el.getElementsByTagName(name)[0];
const txtOf = (el, name) => (tag(el, name)?.textContent || '').trim();
const strip = (html) => { const d = document.createElement('div'); d.innerHTML = html; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };

/** Actualités ArenaNet (WordPress) : articles consacrés à GW3 (tri : news-game.js). */
export function parseGw2News(txt) {
  return [...xml(txt).getElementsByTagName('item')].map((it) => {
    const link = txtOf(it, 'link').replace(/\?.*$/, '');
    const html = txtOf(it, 'content:encoded') || txtOf(it, 'description');
    let img = (html.match(/<img[^>]+src="([^"]+)"/) || [])[1] || null;
    if (img && img.startsWith('//')) img = `https:${img}`;
    const title = txtOf(it, 'title');
    const summary = strip(txtOf(it, 'description')).replace(/\s*(Lire la suite|Read more).*$/i, '').slice(0, 280);
    const cats = [...it.getElementsByTagName('category')].map((c) => c.textContent).join(' ');
    const body = strip(html);
    const r = relevance(`${title} ${summary} ${cats} ${body}`);
    const slug = (link.match(/\/news\/([^/]+)/) || [])[1] || link;
    return gameOf(title, body) === 'gw3' ? { id: `gw2:${slug}`, kind: 'article', source: 'gw2news', game: 'gw3', title, summary, date: new Date(txtOf(it, 'pubDate')).toISOString(), url: link, img, score: r.score } : null;
  }).filter(Boolean);
}

const ytItem = (id, title, date, summary = '') => ({
  id: `yt:${id}`, kind: 'video', source: 'youtube', video: id, title, summary, date,
  url: `https://www.youtube.com/watch?v=${id}`, img: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
});
/** Chaîne YouTube « Guild Wars » : vidéos consacrées à GW3 (tri : news-game.js). */
export function parseYouTube(txt) {
  return [...xml(txt).getElementsByTagName('entry')].map((e) => {
    const id = txtOf(e, 'yt:videoId');
    const title = txtOf(e, 'title');
    const desc = txtOf(e, 'media:description');
    const r = relevance(`${title} ${desc}`);
    return id && gameOf(title, desc) === 'gw3' ? { game: 'gw3', ...ytItem(id, title, txtOf(e, 'published'), desc.slice(0, 280)), score: r.score } : null;
  }).filter(Boolean);
}

/** Flux RSS ou Atom générique (presse, communauté) : seuls les éléments qui parlent de GW3 sont gardés. */
export function parseGeneric(txt, key) {
  const doc = xml(txt);
  const nodes = [...doc.getElementsByTagName('item'), ...doc.getElementsByTagName('entry')];
  return nodes.map((it) => {
    const linkEl = tag(it, 'link');
    const link = (linkEl?.getAttribute('href') || linkEl?.textContent || '').trim().replace(/\?.*$/, '');
    const html = txtOf(it, 'content:encoded') || txtOf(it, 'content') || txtOf(it, 'description') || txtOf(it, 'summary');
    const title = strip(txtOf(it, 'title'));
    const summary = strip(html).slice(0, 280);
    const cats = [...it.getElementsByTagName('category')].map((c) => c.getAttribute('term') || c.textContent).join(' ');
    const r = relevance(`${title} ${summary} ${cats}`);
    if (!link || !title || !r.keep || offTopic({ community: true, title })) return null;
    let img = (html.match(/<img[^>]+src="([^"]+)"/) || [])[1] || tag(it, 'media:thumbnail')?.getAttribute('url') || tag(it, 'media:content')?.getAttribute('url') || tag(it, 'enclosure')?.getAttribute('url') || null;
    if (img && img.startsWith('//')) img = `https:${img}`;
    if (img && !/\.(jpe?g|png|webp|gif)(\?|$)/i.test(img) && !/ytimg|redd\.it|wp\.com|futurecdn/i.test(img)) img = null;
    const when = txtOf(it, 'pubDate') || txtOf(it, 'published') || txtOf(it, 'updated') || txtOf(it, 'dc:date');
    const d = new Date(when);
    return { id: `${key}:${link.replace(/^https?:\/\//, '')}`, kind: 'article', source: key, community: true, title, summary, date: isNaN(d) ? new Date().toISOString() : d.toISOString(), url: link, img, score: r.score };
  }).filter(Boolean);
}

// ---------------------------------------------------------------- fusion et vérification
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '');
const ORDER = { gw3: 0, youtube: 1, gw2news: 2 };
const order = (k) => ORDER[k] ?? 3;
function merge(list) {
  const byId = new Map();
  list.forEach((i) => { if (!byId.has(i.id)) byId.set(i.id, i); });
  // Un même article repris par deux sources n'apparaît qu'une fois (la source officielle GW3 d'abord)
  const byTitle = new Map();
  [...byId.values()].sort((a, b) => order(a.source) - order(b.source)).forEach((i) => {
    const k = `${i.kind}:${norm(i.title)}`;
    if (!byTitle.has(k)) byTitle.set(k, i);
  });
  return [...byTitle.values()].sort((a, b) => new Date(b.date) - new Date(a.date));
}

/** Nouveautés pas encore consultées (badge « nouveau »). */
export const unread = () => new Set(state.get('gw3Unread') || []);
export function markRead(ids) {
  const u = unread(); ids.forEach((id) => u.delete(id));
  state.set('gw3Unread', [...u]);
}

export function refresh({ silent = false } = {}) {
  if (running) return running;
  running = (async () => {
    const lang = getLang() === 'en' ? 'en' : 'fr';
    const prev = getFeed();
    const jobs = {
      gw3: fetchText(SOURCES.gw3.url(lang)).then(parseGw3Site),
      gw2news: fetchText(SOURCES.gw2news.url(lang)).then((x) => ({ items: parseGw2News(x) })),
      youtube: fetchText(SOURCES.youtube.url()).then((x) => ({ items: parseYouTube(x) })),
    };
    if (state.get('gw3Community') !== false) {
      Object.keys(SOURCES).filter((k) => SOURCES[k].community).forEach((k) => { jobs[k] = fetchText(SOURCES[k].url()).then((x) => ({ items: parseGeneric(x, k) })); });
    }
    const keys = Object.keys(jobs);
    const res = await Promise.allSettled(keys.map((k) => jobs[k]));
    const errors = {}; let fresh = []; let images = prev.images;
    res.forEach((r, i) => {
      const k = keys[i];
      if (r.status === 'fulfilled') { fresh = fresh.concat(r.value.items); if (r.value.images) images = r.value.images; }
      else {
        errors[k] = String(r.reason?.message || r.reason);
        fresh = fresh.concat(prev.items.filter((it) => it.source === k && !it.seed)); // on garde le dernier état connu
      }
    });
    const seed = VIDEOS_SEED.filter((v) => !v.lang || v.lang === lang || !VIDEOS_SEED.some((o) => o.date === v.date && o.lang === lang))
      .map((v) => ({ ...ytItem(v.id, v.title, v.date), seed: true }));
    const items = merge([...fresh, ...seed]).slice(0, MAX_ITEMS);

    const known = state.get('gw3Seen');
    const seen = new Set(known || []);
    const news = items.filter((i) => !seen.has(i.id) && !i.seed && !i.community); // la communauté ne notifie jamais
    state.set('gw3Seen', [...new Set([...items.map((i) => i.id), ...seen])].slice(0, 800));
    state.set('gw3Feed', { items, images, at: Date.now(), errors, lang });
    if (known && news.length) {
      state.set('gw3Unread', [...new Set([...news.map((i) => i.id), ...unread()])]);
      if (!silent && state.get('gw3Notify') !== false) {
        const one = news[0];
        notify(news.length === 1 ? `Guild Wars 3 — ${t(one.kind === 'video' ? 'gw3.newVideo' : 'gw3.newArticle')}` : 'Guild Wars 3',
          news.length === 1 ? one.title : t('gw3.newCount', { n: news.length }));
      }
    }
    return getFeed();
  })().finally(() => { running = null; emit(); });
  emit();
  return running;
}

let started = false;
/** Vérification au démarrage de l'application, puis toutes les 30 minutes (GW3-09). */
export function startWatch() {
  if (started) return;
  started = true;
  // v0.92 — au démarrage, on ne relit les sources que si la dernière lecture date de plus de 30 min
  // (ou si elle est dans une autre langue) ; sinon la prochaine lecture est planifiée à l'échéance.
  const f = getFeed();
  const wait = f.lang && f.lang !== getLang() ? 2500 : Math.min(EVERY, Math.max(2500, (f.at || 0) + EVERY - Date.now()));
  setTimeout(() => { refresh().catch(console.error); setInterval(() => refresh().catch(console.error), EVERY); }, wait);
  // Changement de langue : titres des articles dans la nouvelle langue, sans notifier
  state.onChange((k) => { if (k === 'lang' && getFeed().lang && getFeed().lang !== getLang()) refresh({ silent: true }).catch(console.error); });
}
