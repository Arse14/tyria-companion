// v0.46 — Kamadan Trade : historique des prix sur 2 mois (9 semaines) pour une recherche.
// Les messages viennent de la recherche de kamadan.decltype.org (plus récent d'abord, 25 par page) :
// on remonte les pages jusqu'à la date limite (au plus MAX messages), puis on analyse chaque message
// morceau par morceau (« WTS A 5e / B 10e, WTB C 2a ») pour n'attribuer à la recherche que le prix
// écrit à côté de l'objet cherché, avec le bon sens (vente / achat).

import { search, PAGE_SIZE, extractPrices } from './trade.js';
import { Lru } from '../util.js';

export const WEEKS = 9;
const DAY = 86400000;
const MAX = 5000;          // messages analysés au plus
const PARALLEL = 8;        // pages demandées en même temps
const cache = new Lru(50);   // requête → { at, data }

/** Récupère les messages des WEEKS dernières semaines pour la requête. onProgress({ n, oldest }) */
export async function fetchHistory(query, onProgress) {
  const hit = cache.get(query);
  if (hit && Date.now() - hit.at < 10 * 60000) return hit.data;
  const cutoff = Date.now() - WEEKS * 7 * DAY;
  const all = []; let total = 0, offset = 0, done = false, capped = false;
  while (!done) {
    const offs = Array.from({ length: PARALLEL }, (_, i) => offset + i * PAGE_SIZE);
    const pages = await Promise.all(offs.map((o) => search(query, o).catch(() => null)));
    for (const p of pages) {
      if (!p) { done = true; break; }
      total = p.total;
      all.push(...p.results);
      if (p.results.length < PAGE_SIZE) done = true;
      const last = p.results[p.results.length - 1];
      if (!last || last.ts < cutoff) done = true;
      if (done) break;
    }
    offset += PARALLEL * PAGE_SIZE;
    if (all.length >= MAX) { done = true; capped = all[all.length - 1].ts >= cutoff; }
    onProgress?.({ n: all.length, oldest: all.length ? all[all.length - 1].ts : Date.now() });
  }
  const seen = new Set();
  const messages = all.filter((m) => m.ts >= cutoff && !seen.has(m.id) && seen.add(m.id));
  const data = { query, total, capped, messages, from: cutoff, to: Date.now() };
  cache.set(query, { at: Date.now(), data });
  return data;
}

// ---------------------------------------------------------------- analyse des messages
const SIDE = { wts: 'sell', selling: 'sell', wtb: 'buy', buying: 'buy', wtt: 'trade' };
const KW_RE = /\b(wts|wtb|wtt|selling|buying)\b[:\s]*/gi;
const SEP_RE = /\s*(?:\||;|\s\/\s|\s\/|\/\s|,\s|\s-{1,2}\s|\s{2,}|>)\s*/;
// racine d'un mot de la recherche : « tormented » doit trouver « torment » (le site applique la même racinisation)
const stem = (w) => w.toLowerCase().replace(/^"|"$/g, '').replace(/(ing|ed|es|s)$/, '');
const STOP = new Set(['wts', 'wtb', 'wtt', 'pm', 'me', 'pme', 'offer', 'offers', 'ea', 'each', 'for', 'or', 'and', 'with', 'the', 'a', 'an', 'x', 'of', 'all', 'cheap', 'b/o', 'c/o', 'bo', 'co', 'buy', 'sell', 'selling', 'buying', 'want', 'to', 'price', 'prices', 'stack', 'stacks', 'k', 'e', 'ecto', 'ectos', 'plat', 'z', 'zkey', 'zkeys', 'arm', 'arms', 'armbrace', 'armbraces', 'wsp', 'w/', 'whisper', 'ign', 'lf', 'also', 'pls', 'plz', 'any', 'more', 'have', 'got', 'up', 'in', 'my', 'from']);

/** Découpe un message en morceaux { side, text } (le sens suit le dernier WTS/WTB rencontré). */
export function segments(message) {
  const out = []; let side = 'other', last = 0, m;
  const push = (txt, sd) => txt.split(SEP_RE).map((s) => s.trim()).filter(Boolean).forEach((text) => out.push({ side: sd, text }));
  KW_RE.lastIndex = 0;
  while ((m = KW_RE.exec(message))) {
    push(message.slice(last, m.index), side);
    side = SIDE[m[1].toLowerCase()] || 'other'; last = KW_RE.lastIndex;
  }
  push(message.slice(last), side);
  return out;
}

/** Nom d'objet lisible à partir d'un morceau (sans prix, mots de commerce, quantités). */
export function itemName(text) {
  const words = text.toLowerCase().replace(/\/\s*(ea|each|pc|piece)\b/g, ' ')
    .replace(/\d+(?:[.,]\d+)?\s*(k|e|ecto|ectos|a|arm|arms|armbrace|z|zkeys?|plat|p)(?![a-z])/g, ' ')
    .replace(/\b(req|q|r)\s?\d+\b/g, ' ').replace(/\d+\s*x\b|\bx\s*\d+/g, ' ')
    .replace(/[^a-z0-9'^+\-/ ]+/g, ' ').split(/\s+/)
    .filter((w) => w && !STOP.has(w) && !/^\d+$/.test(w));
  return words.slice(0, 5).join(' ');
}

/**
 * Observations de prix et objets échangés pour la requête.
 * Renvoie { obs: [{ ts, side, unit, value, item }], items: Map(nom → { n, sell, buy, last, prices: { sell: {u: []}, buy: {u: []} } }) }
 */
export function analyze(messages, query) {
  const stems = query.replace(/"/g, ' ').split(/\s+/).filter((w) => w.length > 1 && !/^(author|wts|wtb):?/i.test(w)).map(stem).filter(Boolean);
  const has = (txt) => { const l = txt.toLowerCase(); return stems.every((s) => new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(l)); };
  const obs = []; const items = new Map();
  for (const m of messages) {
    const segs = segments(m.message);
    let matched = segs.filter((s) => has(s.text));
    // objet cité sur plusieurs morceaux (« Tormented | Shield ») : message entier si un seul prix
    if (!matched.length && has(m.message)) {
      const pr = extractPrices(m.message);
      const side = segs.find((s) => s.side !== 'other')?.side || 'other';
      if (pr.length === 1) matched = [{ side, text: m.message }];
    }
    for (const s of matched) {
      const name = itemName(s.text);
      const prices = extractPrices(s.text);
      if (name) {
        let it = items.get(name);
        if (!it) { it = { name, n: 0, sell: 0, buy: 0, last: 0, prices: { sell: {}, buy: {} } }; items.set(name, it); }
        it.n += 1; if (s.side === 'sell') it.sell += 1; if (s.side === 'buy') it.buy += 1; it.last = Math.max(it.last, m.ts);
        if (s.side === 'sell' || s.side === 'buy') prices.forEach(({ value, unit }) => { (it.prices[s.side][unit] ||= []).push(value); });
      }
      if (s.side !== 'sell' && s.side !== 'buy') continue;
      prices.forEach(({ value, unit }) => obs.push({ ts: m.ts, side: s.side, unit, value, item: name }));
    }
  }
  return { obs, items };
}

export const median = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
export const quantile = (a, q) => { const s = [...a].sort((x, y) => x - y); if (!s.length) return null; const i = (s.length - 1) * q; const lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };

/** Valeurs aberrantes (fautes de frappe, lots) écartées : hors [Q1 − 3·IQR, Q3 + 3·IQR]. */
export function clean(values) {
  if (values.length < 5) return values;
  const q1 = quantile(values, 0.25), q3 = quantile(values, 0.75), iqr = q3 - q1;
  return values.filter((v) => v >= q1 - 3 * iqr && v <= q3 + 3 * iqr);
}

/** Semaines (0 = la plus ancienne) : médiane vente / achat de l'unité choisie et volume d'annonces. */
export function weekly(obs, messages, unit, now = Date.now()) {
  const wk = (ts) => WEEKS - 1 - Math.floor((now - ts) / (7 * DAY));
  const rows = Array.from({ length: WEEKS }, (_, i) => ({ i, start: now - (WEEKS - i) * 7 * DAY, sell: [], buy: [], nSell: 0, nBuy: 0 }));
  obs.forEach((o) => { const i = wk(o.ts); if (i >= 0 && i < WEEKS && o.unit === unit) rows[i][o.side].push(o.value); });
  messages.forEach((m) => {
    const i = wk(m.ts); if (i < 0 || i >= WEEKS) return;
    const sides = new Set(segments(m.message).map((s) => s.side));
    if (sides.has('sell')) rows[i].nSell += 1;
    if (sides.has('buy')) rows[i].nBuy += 1;
  });
  return rows.map((r) => {
    const s = clean(r.sell), b = clean(r.buy);
    return { ...r, mSell: median(s), mBuy: median(b), minSell: s.length ? Math.min(...s) : null, maxSell: s.length ? Math.max(...s) : null, minBuy: b.length ? Math.min(...b) : null, maxBuy: b.length ? Math.max(...b) : null, cSell: s.length, cBuy: b.length };
  });
}
