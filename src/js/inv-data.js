// v0.99 — Tri d'inventaire : réunit ce qu'il faut aux règles (js/inv-rules.js) depuis l'API officielle.
// Seuls les sacs, les emplacements partagés et la banque sont triés ; le stockage de matériaux sert de destination.

import * as api from './api.js';
import * as state from './state.js';
import { chunk } from './util.js';
import { has } from './session.js';
import { loadInventory } from './inventory.js';
import { loadProgress } from './achievements.js';
import { loadBundle, recipeOf } from './craft.js';
import { ECTO, itemBits, storageCap, judge } from './inv-rules.js';

const quiet = (p, v) => p.catch(() => v);
const idSet = (perm, path, force) => (has(perm) ? quiet(api.account(path, { lang: false, force }).then((l) => new Set(l.map((x) => x?.id ?? x))), null) : null);

// Déblocages dont l'objet ne dit pas ce qu'il débloque : c'est la liste officielle qui cite l'objet
const BY_ITEM = [['outfits', 'Outfit'], ['gliders', 'GliderSkin'], ['finishers', 'Content'], ['mailcarriers', 'Content'], ['jadebots', 'JadeBotSkin'], ['novelties', null]];

let relP = null;
const release = () => (relP ||= fetch('assets/gw2/item-achievements.json').then((r) => r.json()).catch((e) => { relP = null; throw e; }));

/** Objets de collection : relevé embarqué, complété par les succès sortis depuis. */
async function collectionBits() {
  const rel = await release();
  const m = new Map(Object.entries(rel.i).map(([id, l]) => [Number(id), l.flatMap((a, k) => (k % 2 ? [] : [[a, l[k + 1]]]))]));
  const fresh = (await quiet(api.get('/v2/achievements', { lang: false, ttl: api.TTL.DAILY }), [])).filter((id) => id > rel.max);
  if (fresh.length) itemBits([...(await quiet(api.getMany('/v2/achievements', fresh), new Map())).values()]).forEach((v, id) => m.set(id, [...(m.get(id) || []), ...v]));
  return m;
}

/** Objets nécessaires aux objectifs de l'Armurerie : Map(id objet → id du légendaire visé). */
async function goalItems() {
  const goals = state.get('legGoals') || [];
  const bundle = await loadBundle();
  const uses = new Set();
  Object.values(bundle?.R || {}).forEach((r) => r[3].forEach(([k, id]) => { if (k === 'I') uses.add(id); }));
  const need = new Map();
  goals.forEach((g) => {
    const seen = new Set();
    const walk = (kind, id) => {
      const key = `${kind}${id}`; if (seen.has(key)) return; seen.add(key);
      if (kind === 'item' && !need.has(id)) need.set(id, g);
      (recipeOf(kind, id)?.ingredients || []).forEach((c) => { if (['item', 'achievement', 'skin'].includes(c.kind)) walk(c.kind, c.id); });
    };
    walk('item', g);
  });
  return { goals, need, uses };
}

async function unlockItems(items, force) {
  const m = new Map();
  if (!has('unlocks')) return m;
  const list = [...items.values()];
  await Promise.all(BY_ITEM.map(async ([path, type]) => {
    if (!list.some((i) => (type ? i.details?.unlock_type === type : i.type === 'Gizmo' || i.type === 'Consumable'))) return;
    const [defs, mine] = await Promise.all([quiet(api.get(`/v2/${path}`, { params: { ids: 'all' } }), []), idSet('unlocks', `/v2/account/${path}`, force)]);
    if (mine) defs.forEach((x) => [x.unlock_item, x.unlock_items].flat().filter(Boolean).forEach((id) => m.set(id, mine.has(x.id))));
  }));
  return m;
}

/** Charge tout. Renvoie { stacks, ctx, partial } ; judgeAll(data) rend les verdicts (à refaire après un « toujours garder »). */
export async function load(force = false) {
  const [inv, mats, bits, leg, ach, skins, recipes, dyes, minis, luck] = await Promise.all([
    loadInventory({ force }),
    api.get('/v2/materials', { params: { ids: 'all' } }),
    quiet(collectionBits(), new Map()),
    goalItems(),
    has('progression') ? quiet(loadProgress(force), null) : null,
    idSet('unlocks', '/v2/account/skins', force), idSet('unlocks', '/v2/account/recipes', force),
    idSet('unlocks', '/v2/account/dyes', force), idSet('unlocks', '/v2/account/minis', force),
    has('progression') ? quiet(api.account('/v2/account/luck', { lang: false, force }).then((l) => l?.[0]?.value ?? 0), null) : null,
  ]);
  const stored = inv.entries.filter((e) => e.where === 'materials');
  const stacks = inv.entries.filter((e) => e.where !== 'materials');
  const ids = [...new Set(stacks.map((e) => e.id))];
  const items = await api.items([...ids, ...leg.goals]);
  const tradable = ids.filter((id) => !(items.get(id)?.flags || []).some((f) => f === 'AccountBound' || f === 'SoulbindOnAcquire'));
  const refs = [...new Set(ids.flatMap((id) => (bits.get(id) || []).map(([a]) => a)))];
  const [prices, defs, byItem] = await Promise.all([
    // Lot par lot : une réponse manquante doit se voir (sinon un objet de valeur semblerait invendable)
    quiet(Promise.all(chunk([ECTO, ...tradable], 200).map((l) => api.prices(l))).then((ms) => new Map(ms.flatMap((m) => [...m]))), null),
    refs.length ? quiet(api.getMany('/v2/achievements', refs), new Map()) : new Map(),
    unlockItems(items, force),
  ]);
  const goals = new Map([...leg.need].map(([id, g]) => [id, items.get(g)?.name || `#${g}`]));
  const ctx = {
    items, prices: prices || new Map(), noPrices: !prices, mats: new Set(mats.flatMap((m) => m.items)), matCount: new Map(stored.map((e) => [e.id, e.count])), cap: storageCap(stored),
    bits, ach, achName: (id) => defs.get(id)?.name || '', legUses: leg.uses, goals, unlocks: { skins, recipes, dyes, minis }, unlockItems: byItem, luck,
  };
  return { stacks, ctx, partial: inv.partial };
}

export function judgeAll({ stacks, ctx }) {
  const c = { ...ctx, keep: new Set(state.get('invKeep') || []) };
  return stacks.map((e) => ({ ...e, ...judge(e, c) }));
}
