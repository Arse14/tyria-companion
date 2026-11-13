// Client de l'API officielle Guild Wars 2 (v2) — CDCF § 6.2.
// - Régulateur de débit (seau à jetons) + nombre de requêtes simultanées limité.
// - Requêtes groupées par 200 identifiants.
// - Cache local avec durée de validité par type de donnée ; en cas d'erreur réseau,
//   la dernière valeur connue est renvoyée (mode hors connexion, § 5.4).
// - v0.92 : données de référence (objets, succès, recettes…) périmées renvoyées tout de suite et rafraîchies
//   en arrière-plan ; une même requête en cours n'est jamais envoyée deux fois ; débit ajusté aux limites
//   d'ArenaNet (200 requêtes d'avance, 8 par seconde) : les onglets s'ouvrent sans attendre le réseau.

import * as cache from './cache.js';
import * as state from './state.js';
import { chunk, uniq } from './util.js';

const BASE = 'https://api.guildwars2.com';
export const TTL = {
  STATIC: 7 * 24 * 3600e3,  // objets, recettes, cartes, succès...
  DAILY: 3600e3,            // données qui changent au reset (fractales du jour...)
  PRICES: 5 * 60e3,         // comptoir
  ACCOUNT: 2 * 60e3,        // compte du joueur
};

// ---------- Régulation du débit ----------
// ArenaNet limite le nombre de requêtes par minute ; on reste volontairement prudent.
// Valeur à ajuster si besoin (voir documentation de l'API).
const RATE = { capacity: 200, refillPerSec: 8, maxConcurrent: 8 };
let tokens = RATE.capacity;
let lastRefill = Date.now();
let running = 0;
const queue = [];
let pumpTimer = null;

function refill() {
  const now = Date.now();
  tokens = Math.min(RATE.capacity, tokens + ((now - lastRefill) / 1000) * RATE.refillPerSec);
  lastRefill = now;
}
function pump() {
  refill();
  while (queue.length && running < RATE.maxConcurrent && tokens >= 1) {
    tokens -= 1;
    running++;
    const job = queue.shift();
    job().finally(() => { running--; pump(); });
  }
  // v0.92 — un seul minuteur gardé (au lieu d'un setTimeout par appel) ; inutile s'il ne manque qu'une place
  // libre : la fin d'une requête relance pump(). Il attend le prochain jeton.
  if (queue.length && tokens < 1 && !pumpTimer) pumpTimer = setTimeout(() => { pumpTimer = null; pump(); }, Math.max(20, Math.ceil(((1 - tokens) / RATE.refillPerSec) * 1000)));
}
function schedule(fn) {
  return new Promise((resolve, reject) => {
    queue.push(() => fn().then(resolve, reject));
    pump();
  });
}

// ---------- Clé API ----------
let apiKey = null;
let keyHash = 'anon';
export function setKey(k) {
  apiKey = k || null;
  // Empreinte courte de la clé pour séparer les caches de plusieurs comptes (jamais la clé elle-même).
  let hsh = 0;
  for (const c of apiKey || '') hsh = (Math.imul(31, hsh) + c.charCodeAt(0)) | 0;
  keyHash = apiKey ? (hsh >>> 0).toString(36) : 'anon';
}
export const hasKey = () => !!apiKey;

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// ---------- Métadonnées de synchronisation (affichées à l'utilisateur) ----------
const syncInfo = new Map(); // clé de cache -> { t, stale }
export const lastSync = (path) => {
  let best = null;
  syncInfo.forEach((v, k) => { if (k.includes(path) && (!best || v.t > best.t)) best = v; });
  return best;
};

function buildUrl(path, params, { auth, lang }) {
  const u = new URL(BASE + path);
  Object.entries(params || {}).forEach(([k, v]) => v !== undefined && u.searchParams.set(k, v));
  if (lang && !u.searchParams.has('lang')) u.searchParams.set('lang', state.get('lang'));
  u.searchParams.set('v', 'latest');
  const cacheKey = (auth ? `acct:${keyHash}:` : 'pub:') + u.pathname + u.search;
  // Clé transmise en paramètre (et non en en-tête) : évite une requête CORS préalable.
  if (auth) u.searchParams.set('access_token', apiKey);
  return { url: u.toString(), cacheKey };
}

// v0.92 — requêtes identiques en cours : une seule part sur le réseau
const inflight = new Map();
function rawFetch(url) {
  if (inflight.has(url)) return inflight.get(url);
  const p = rawFetchOnce(url).finally(() => inflight.delete(url));
  inflight.set(url, p);
  return p;
}
/** v0.92 — données de référence : une valeur périmée est servie tout de suite, puis rafraîchie en arrière-plan. */
const swr = (ttl) => ttl >= TTL.STATIC;
/** v0.92 — fraîcheur d'une entrée : une donnée publique ('pub:') antérieure au dernier patch détecté
 *  (state 'pubEpoch', posé par patchcheck.js) est périmée, au lieu de vider tout le cache public. */
const fresh = (e, key, ttl) => Date.now() - e.t < ttl && !(key.startsWith('pub:') && e.t < (state.get('pubEpoch') || 0));

async function rawFetchOnce(url) {
  return schedule(async () => {
    const res = await fetch(url);
    if (res.status === 404) {
      const body = await res.json().catch(() => ({}));
      if (/all ids provided are invalid/i.test(body.text || '')) return [];
      throw new ApiError(404, body.text || 'not found');
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new ApiError(res.status, body.text || res.statusText);
    }
    return res.json();
  });
}

/**
 * GET générique.
 * @param {string} path  ex. '/v2/account'
 * @param {object} opt   { params, auth, ttl, lang, force }
 */
export async function get(path, opt = {}) {
  // v0.96 — memo: false pour les très grosses réponses (étages de la carte) : pas de copie gardée en mémoire
  const { params = {}, auth = false, ttl = TTL.STATIC, lang = true, force = false, memo = true } = opt;
  const mo = { memo };
  if (auth && !apiKey) throw new ApiError(401, 'no-key');
  const { url, cacheKey } = buildUrl(path, params, { auth, lang });
  const cached = await cache.getEntry(cacheKey, mo);
  if (cached && !force && fresh(cached, cacheKey, ttl)) {
    syncInfo.set(cacheKey, { t: cached.t, stale: false });
    return cached.d;
  }
  if (cached && !force && swr(ttl)) {
    syncInfo.set(cacheKey, { t: cached.t, stale: true });
    rawFetch(url).then((data) => { cache.put(cacheKey, data, mo); syncInfo.set(cacheKey, { t: Date.now(), stale: false }); }).catch(() => {});
    return cached.d;
  }
  try {
    const data = await rawFetch(url);
    await cache.put(cacheKey, data, mo);
    syncInfo.set(cacheKey, { t: Date.now(), stale: false });
    return data;
  } catch (e) {
    if (cached && !(e instanceof ApiError && (e.status === 401 || e.status === 403))) {
      syncInfo.set(cacheKey, { t: cached.t, stale: true });
      return cached.d; // hors connexion : dernière valeur connue
    }
    throw e;
  }
}

/**
 * Récupère une liste d'objets par identifiants (items, recettes, succès...),
 * avec un cache par identifiant et des requêtes groupées par 200.
 */
export async function getMany(path, ids, opt = {}) {
  const { ttl = TTL.STATIC, lang = true, auth = false, langCode = null } = opt;
  ids = uniq(ids.filter((x) => x !== null && x !== undefined));
  if (!ids.length) return new Map();
  const l = langCode || (lang ? state.get('lang') : '-');
  const prefix = (auth ? `acct:${keyHash}:` : 'pub:') + `${path}#${l}#`;
  const cached = await cache.getMany(ids.map((id) => prefix + id));
  const out = new Map();
  const missing = [];
  const stale = [];
  ids.forEach((id) => {
    const e = cached.get(prefix + id);
    if (e && fresh(e, prefix, ttl)) out.set(id, e.d);
    else if (e && swr(ttl)) { out.set(id, e.d); stale.push(id); } // v0.92 : servi tout de suite, rafraîchi ensuite
    else missing.push(id);
  });
  if (stale.length) {
    chunk(stale, 200).forEach((part) => {
      const params = { ids: part.join(',') };
      if (langCode) params.lang = langCode;
      const { url } = buildUrl(path, params, { auth, lang });
      rawFetch(url).then((list) => cache.putMany(list.map((obj) => [prefix + obj.id, obj]))).catch(() => {});
    });
  }
  const results = await Promise.allSettled(chunk(missing, 200).map(async (part) => {
    const params = { ids: part.join(',') };
    if (langCode) params.lang = langCode;
    const { url } = buildUrl(path, params, { auth, lang });
    const list = await rawFetch(url);
    const pairs = [];
    list.forEach((obj) => { out.set(obj.id, obj); pairs.push([prefix + obj.id, obj]); });
    await cache.putMany(pairs);
  }));
  // Repli sur les valeurs périmées si le réseau échoue
  if (results.some((r) => r.status === 'rejected')) {
    missing.forEach((id) => { if (!out.has(id) && cached.get(prefix + id)) out.set(id, cached.get(prefix + id).d); });
    if (!out.size) throw results.find((r) => r.status === 'rejected').reason;
  }
  return out;
}

// Raccourcis pratiques
export const items = (ids) => getMany('/v2/items', ids);
export const prices = (ids) => getMany('/v2/commerce/prices', ids, { ttl: TTL.PRICES, lang: false });
export const account = (path, opt = {}) => get(path, { auth: true, ttl: TTL.ACCOUNT, ...opt });

export const REQUIRED_PERMISSIONS = ['account', 'inventories', 'characters', 'wallet', 'unlocks', 'progression', 'builds'];

/** Vérifie une clé : renvoie { name, permissions, missing } ou lève une erreur. */
export async function checkKey(key) {
  const url = `${BASE}/v2/tokeninfo?access_token=${encodeURIComponent(key)}&v=latest`;
  // v0.92 — tokeninfo et compte en parallèle
  const [info, acc] = await Promise.all([rawFetch(url), rawFetch(`${BASE}/v2/account?access_token=${encodeURIComponent(key)}&v=latest`)]);
  const missing = REQUIRED_PERMISSIONS.filter((p) => !(info.permissions || []).includes(p));
  return { tokenName: info.name, account: acc.name, permissions: info.permissions || [], missing };
}

export async function clearCache(scope = 'all') {
  if (scope === 'account') return cache.clear('acct:');
  return cache.clear('');
}
