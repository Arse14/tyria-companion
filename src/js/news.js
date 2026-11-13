// Fils d'actualité Guild Wars 1 et Guild Wars 2 (même principe que la veille Guild Wars 3) :
// lecture des sources officielles au démarrage puis toutes les 30 minutes, fusion chronologique,
// détection des nouveautés, badge « nouveau » et notification.
//  - GW2 : actualités guildwars2.com (RSS), notes de mise à jour du forum officiel, chaîne YouTube « Guild Wars »
//  - GW1 : notes de mise à jour du Guild Wars Wiki officiel (une par date), articles et vidéos ArenaNet sur Reforged

import * as state from './state.js';
import { fetchText, notify } from './native.js';
import { getLang, t } from './i18n.js';
import { loadUpdates } from './gw1/updates.js';
import { illustrateNotes } from './gw2/notes-art.js';
import { Lru } from './util.js';

const EVERY = 30 * 60 * 1000;
const YT_CHANNEL = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCP_FgMqOxp_VsM0UfrL-DxA';

// Même page lue par plusieurs fils (actualités ArenaNet, YouTube) : une seule requête par minute
const pageCache = new Lru(20); // v0.96 : borné
function getText(url) {
  const c = pageCache.get(url);
  if (c && Date.now() - c.t < 60e3) return c.p;
  const p = fetchText(url);
  pageCache.set(url, { t: Date.now(), p });
  p.catch(() => pageCache.delete(url));
  return p;
}

// ---------------------------------------------------------------- lecteurs
const xml = (txt) => new DOMParser().parseFromString(txt, 'text/xml');
const txtOf = (el, name) => (el.getElementsByTagName(name)[0]?.textContent || '').trim();
const strip = (html) => { const d = document.createElement('div'); d.innerHTML = html; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
const absUrl = (u) => (u && u.startsWith('//') ? `https:${u}` : u || null);

/** Flux RSS (WordPress, forum). */
export function parseRss(txt, { source, prefix, kind = 'article', keep = () => true, enrich = null }) {
  return [...xml(txt).getElementsByTagName('item')].map((it) => {
    const link = txtOf(it, 'link').replace(/\?.*$/, '');
    const html = txtOf(it, 'content:encoded') || txtOf(it, 'description');
    const title = txtOf(it, 'title');
    const summary = strip(txtOf(it, 'description')).replace(/\s*(Lire la suite|Read more).*$/i, '').slice(0, 280);
    if (!keep(`${title} ${summary} ${strip(html).slice(0, 2000)}`)) return null;
    const slug = (link.match(/\/(?:news|topic)\/([^/]+)/) || [])[1] || link;
    const item = { id: `${prefix}:${slug}`, kind, source, title, summary, date: new Date(txtOf(it, 'pubDate')).toISOString(), url: link,
      img: absUrl((html.match(/<img[^>]+src="([^"]+)"/) || [])[1]) };
    return enrich ? enrich(item, `${title}\n${strip(html).slice(0, 12000)}`) : item;
  }).filter(Boolean);
}

/** Chaîne YouTube (15 dernières vidéos). */
export function parseYouTube(txt, keep = () => true) {
  return [...xml(txt).getElementsByTagName('entry')].map((e) => {
    const id = txtOf(e, 'yt:videoId');
    const title = txtOf(e, 'title');
    const desc = txtOf(e, 'media:description');
    if (!id || !keep(`${title} ${desc}`)) return null;
    return { id: `yt:${id}`, kind: 'video', source: 'youtube', video: id, title, summary: desc.slice(0, 280), date: txtOf(e, 'published'),
      url: `https://www.youtube.com/watch?v=${id}`, img: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` };
  }).filter(Boolean);
}

/** Actualités Steam d'un jeu (API publique ISteamNews). */
export function parseSteam(txt, appid) {
  const list = JSON.parse(txt)?.appnews?.newsitems || [];
  return list.map((n) => {
    const img = (n.contents.match(/\{STEAM_CLAN_IMAGE\}\/([^\s"'\]]+\.(?:png|jpe?g|gif|webp))/i) || [])[1];
    const summary = n.contents.replace(/\{STEAM_CLAN_IMAGE\}\/\S+/g, '').replace(/\[\/?[a-z0-9*]+[^\]]*\]/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 280);
    return { id: `steam:${n.gid}`, kind: /update|patch|mise à jour/i.test(n.title) ? 'notes' : 'article', source: 'steam', title: n.title, summary,
      date: new Date(n.date * 1000).toISOString(), url: `https://store.steampowered.com/news/app/${appid}/view/${n.gid}`,
      img: img ? `https://clan.akamai.steamstatic.com/images/${img}` : null };
  });
}

// ---------------------------------------------------------------- filtres par jeu
const RX_GW1 = /reforged|guild\s*wars\s*(?:1|one)\b|\bgw1\b|prophecies|factions|nightfall|eye of the north/i;
const RX_GW3 = /guild\s*wars\s*3|\bgw3\b|gardevael|vaelwarden/i;

export const GAMES = {
  gw2: {
    sources: {
      gw2news: { name: { fr: 'GuildWars2.com', en: 'GuildWars2.com' }, load: (lang) => getText(`https://www.guildwars2.com/${lang}/feed/`).then((x) => parseRss(x, { source: 'gw2news', prefix: 'gw2' })) },
      notes: { name: { fr: 'Notes de mise à jour', en: 'Update notes' }, load: (lang) => getText('https://en-forum.guildwars2.com/forum/6-game-update-notes.xml/').then((x) => parseRss(x, { source: 'notes', prefix: 'notes', kind: 'notes', enrich: (it, text) => illustrateNotes(it, text, lang) })) },
      youtube: { name: { fr: 'YouTube · Guild Wars', en: 'YouTube · Guild Wars' }, load: () => getText(YT_CHANNEL).then((x) => parseYouTube(x, (s) => /guild\s*wars\s*2|\bgw2\b|#guildwars2/i.test(s) || !(RX_GW3.test(s) || RX_GW1.test(s)))) },
    },
  },
  gw1: {
    sources: {
      wiki: { name: { fr: 'Guild Wars Wiki · Mises à jour', en: 'Guild Wars Wiki · Game updates' }, load: (lang, prev) => loadUpdates(prev) },
      gw2news: { name: { fr: 'Actualités ArenaNet', en: 'ArenaNet news' }, load: (lang) => getText(`https://www.guildwars2.com/${lang}/feed/`).then((x) => parseRss(x, { source: 'gw2news', prefix: 'gw2', keep: (s) => RX_GW1.test(s) })) },
      youtube: { name: { fr: 'YouTube · Guild Wars', en: 'YouTube · Guild Wars' }, load: () => getText(YT_CHANNEL).then((x) => parseYouTube(x, (s) => RX_GW1.test(s))) },
    },
  },
};

// ---------------------------------------------------------------- moteur (un par jeu)
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '');
const engines = {};

export function news(game) {
  if (engines[game]) return engines[game];
  const cfg = GAMES[game];
  const K = { feed: `${game}News`, seen: `${game}NewsSeen`, unread: `${game}NewsUnread`, notify: `${game}NewsNotify` };
  const listeners = new Set();
  let running = null;
  const getFeed = () => { const f = state.get(K.feed) || {}; return { items: f.items || [], at: f.at || 0, errors: f.errors || {}, lang: f.lang || '' }; };
  const emit = () => listeners.forEach((fn) => { try { fn(getFeed()); } catch (e) { console.error(e); } });
  const unread = () => new Set(state.get(K.unread) || []);

  function refresh({ silent = false } = {}) {
    if (running) return running;
    running = (async () => {
      const lang = getLang() === 'en' ? 'en' : 'fr';
      const prev = getFeed();
      const keys = Object.keys(cfg.sources);
      const res = await Promise.allSettled(keys.map((k) => cfg.sources[k].load(lang, prev.items)));
      const errors = {}; let items = [];
      res.forEach((r, i) => {
        const k = keys[i];
        if (r.status === 'fulfilled') items = items.concat(r.value);
        else { errors[k] = String(r.reason?.message || r.reason); items = items.concat(prev.items.filter((it) => it.source === k)); }
      });
      const byId = new Map(); items.forEach((i) => { if (!byId.has(i.id)) byId.set(i.id, i); });
      const byTitle = new Map(); [...byId.values()].forEach((i) => { const k = `${i.kind}:${norm(i.title)}`; if (!byTitle.has(k)) byTitle.set(k, i); });
      items = [...byTitle.values()].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 120);
      const known = state.get(K.seen);
      const seen = new Set(known || []);
      const fresh = items.filter((i) => !seen.has(i.id));
      state.set(K.seen, [...new Set([...items.map((i) => i.id), ...seen])].slice(0, 800));
      state.set(K.feed, { items, at: Date.now(), errors, lang });
      if (known && fresh.length) {
        state.set(K.unread, [...new Set([...fresh.map((i) => i.id), ...unread()])]);
        if (!silent && state.get(K.notify) !== false) {
          const name = game === 'gw1' ? 'Guild Wars' : 'Guild Wars 2';
          notify(fresh.length === 1 ? `${name} — ${t(`news.kind.${fresh[0].kind}`)}` : name, fresh.length === 1 ? fresh[0].title : t('news.count', { n: fresh.length }));
        }
      }
      return getFeed();
    })().finally(() => { running = null; emit(); });
    emit();
    return running;
  }

  let started = false;
  const engine = {
    game, sources: cfg.sources, getFeed, refresh, unread,
    isRunning: () => !!running,
    onFeed: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    markRead: (ids) => { const u = unread(); ids.forEach((id) => u.delete(id)); state.set(K.unread, [...u]); },
    startWatch(delay = 4000) {
      if (started) return; started = true;
      // v0.92 — au démarrage, on ne relit les sources que si la dernière lecture date de plus de 30 min
      // (ou si elle est dans une autre langue) ; sinon la prochaine lecture est planifiée à l'échéance.
      const f = getFeed();
      const wait = f.lang && f.lang !== getLang() ? delay : Math.min(EVERY, Math.max(delay, f.at + EVERY - Date.now()));
      setTimeout(() => { refresh().catch(console.error); setInterval(() => refresh().catch(console.error), EVERY); }, wait);
      state.onChange((k) => { if (k === 'lang' && getFeed().lang && getFeed().lang !== getLang()) refresh({ silent: true }).catch(console.error); });
    },
  };
  engines[game] = engine;
  return engine;
}
