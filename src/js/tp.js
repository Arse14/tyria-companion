// Hôtel des ventes (TP-01 à TP-05) — données.
//  - Catalogue des objets vendables (noms FR/EN, type, rareté, niveau, prix, volumes) : DataWars2
//    (api.datawars2.ie, public, CORS ouvert), mis en cache (IndexedDB) et rafraîchi en arrière-plan après 1 h.
//  - Prix et carnet d'ordres en direct : API officielle /v2/commerce/prices et /v2/commerce/listings.
//  - Historique 30 jours : DataWars2 /gw2/v2/history (moyennes quotidiennes). L'API officielle n'a pas
//    d'historique (le point /v2/commerce/charts cité au CDCF n'existe pas).
//  - Transactions du joueur : /v2/commerce/transactions/current/* et /v2/commerce/delivery (permission « tradingpost »).

import * as api from './api.js';
import * as cache from './cache.js';
import { Lru } from './util.js';

const DW2 = 'https://api.datawars2.ie/gw2';
const FIELDS = 'id,name,name_fr,type,rarity,level,img,buy_price,sell_price,buy_quantity,sell_quantity,7d_sell_price_avg,7d_buy_price_avg,1d_sell_sold,1d_buy_sold,chat_link,weaponType';
const INDEX_TTL = 3600e3;

export const TYPES = ['Weapon', 'Armor', 'Trinket', 'Back', 'UpgradeComponent', 'CraftingMaterial', 'Consumable', 'Container', 'Gizmo', 'MiniPet', 'Trophy', 'Bag', 'Gathering', 'Tool', 'Relic', 'JadeTechModule', 'PowerCore'];
export const RARITIES = ['Junk', 'Basic', 'Fine', 'Masterwork', 'Rare', 'Exotic', 'Ascended', 'Legendary'];
// Matériaux clés proposés pour démarrer une watchlist (TP-04)
export const KEY_MATERIALS = [19721, 19976, 24295, 24358, 24351, 24357, 24289, 24300, 24283, 24277, 19685, 19712, 19746, 19737, 68063, 19701, 19725, 19745, 19732];

let index = null, indexAt = 0, loadingIdx = null;

async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

/** Catalogue complet des objets vendables (≈ 28 000). */
// v0.92 — catalogue gardé dans le cache IndexedDB : servi tout de suite à l'ouverture de l'onglet (même après
// un redémarrage), puis rafraîchi en arrière-plan s'il a plus d'1 h ; les index dérivés (_n, byId) sont recalculés.
const IDX_KEY = 'dw2:items';
function buildIndex(list, t) {
  index = list.map((i) => ({
    ...i,
    _n: `${i.name} ${i.name_fr || ''}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''),
  }));
  index.byId = new Map(index.map((i) => [i.id, i]));
  indexAt = t;
  return index;
}
function fetchIndex() {
  if (loadingIdx) return loadingIdx;
  loadingIdx = getJson(`${DW2}/v1/items/json?fields=${FIELDS}`).then((list) => {
    const raw = list.filter((i) => i && i.id && i.name);
    cache.put(IDX_KEY, raw).catch(() => {});
    return buildIndex(raw, Date.now());
  }).finally(() => { loadingIdx = null; });
  return loadingIdx;
}
export async function loadIndex(force = false) {
  if (force) return fetchIndex();
  if (index && Date.now() - indexAt < INDEX_TTL) return index;
  if (!index) {
    const e = await cache.getEntry(IDX_KEY).catch(() => null);
    if (!index && Array.isArray(e?.d) && e.d.length) buildIndex(e.d, e.t);
  }
  if (index) {
    if (Date.now() - indexAt >= INDEX_TTL) fetchIndex().catch(() => {});
    return index;
  }
  return fetchIndex();
}
export const indexAge = () => indexAt;

export const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Historique quotidien sur `days` jours (TP-03). */
const histCache = new Lru(60); // v0.96 : borné
export async function history(id, days = 30) {
  const k = `${id}:${days}`;
  const c = histCache.get(k);
  if (c && Date.now() - c.t < 30 * 60e3) return c.d;
  const start = new Date(Date.now() - days * 86400e3).toISOString().slice(0, 10);
  const list = await getJson(`${DW2}/v2/history/json?itemID=${id}&start=${start}&fields=date,buy_price_avg,sell_price_avg,buy_sold,sell_sold`);
  const d = list.map((p) => ({ date: p.date, sell: p.sell_price_avg || null, buy: p.buy_price_avg || null, sold: p.sell_sold ?? null }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  histCache.set(k, { t: Date.now(), d });
  return d;
}

/** Prix officiels en direct (TP-02). */
export const livePrices = (ids) => api.getMany('/v2/commerce/prices', ids, { ttl: 30e3, lang: false });
export const listings = (id) => api.getMany('/v2/commerce/listings', [id], { ttl: 30e3, lang: false }).then((m) => m.get(id));

/** Transactions en cours du joueur (TP-05). */
export async function myTransactions(force = false) {
  const opt = { force, lang: false, ttl: 60e3 };
  const [buys, sells, delivery] = await Promise.all([
    api.account('/v2/commerce/transactions/current/buys', opt),
    api.account('/v2/commerce/transactions/current/sells', opt),
    api.account('/v2/commerce/delivery', opt).catch(() => null),
  ]);
  return { buys, sells, delivery };
}

/** Tendance en % entre le prix actuel et la moyenne 7 jours. */
export const trend = (now, avg) => (now && avg ? ((now - avg) / avg) * 100 : null);
