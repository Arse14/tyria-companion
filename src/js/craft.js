// Moteur de fabrication partagé (Armurerie légendaire, Artisanat) : découverte de l'arbre des recettes,
// développement des quantités avec déduction du stock et des collections, choix acheter / fabriquer.
//
// Sources de recettes :
//  1. référentiel complet des légendaires `assets/gw2/legendary-recipes.json` (instantané des arbres du
//     calculateur gw2.app, 28/09/2026) : fabrication, Forge mystique, marchands (avec lieux), conteneurs,
//     récompenses de succès, collections (objectifs), recyclage, déblocage d'apparences ;
//  2. API officielle /v2/recipes (objets hors référentiel) ;
//  3. référentiel interne de la Forge mystique (data/forge.js), en dernier recours.

import * as api from './api.js';
import { uniq } from './util.js';
import { FORGE, gen1Recipe } from './data/forge.js';

export const COIN_CURRENCY = 1;

// ---------------------------------------------------------------- référentiel des légendaires
let bundle = null, bundleP = null;
export function loadBundle() {
  if (!bundleP) {
    bundleP = fetch('assets/gw2/legendary-recipes.json').then((r) => (r.ok ? r.json() : null))
      .then((d) => { bundle = d; return d; }).catch(() => null);
  }
  return bundleP;
}
export const bundleInfo = () => (bundle ? { at: bundle.at, src: bundle.src } : null);
/** Marchand : { name, wiki, locations[] } */
export function vendorInfo(id) {
  const v = bundle?.V?.[id];
  return v ? { id, name: v[0], wiki: v[1], locations: v[2] || [] } : null;
}

const KIND = { c: 'craft', m: 'forge', v: 'vendor', o: 'container', a: 'achievement', b: 'collection', x: 'custom', u: 'unlock' };
const TYPE = { I: 'item', C: 'currency', A: 'achievement', B: 'bit', S: 'skin' };
const DISC = { Ar: 'Armorsmith', At: 'Artificer', Ch: 'Chef', Hu: 'Huntsman', Je: 'Jeweler', Lw: 'Leatherworker', Sc: 'Scribe', Ta: 'Tailor', We: 'Weaponsmith', Ho: 'Homesteader' };

function fromBundle(bkey) {
  const r = bundle?.R?.[bkey];
  if (!r) return undefined;
  const ex = r[4] || {};
  return {
    source: KIND[r[0]] || r[0], rid: r[1], out: r[2] || 1,
    ingredients: r[3].map(([t, id, c]) => ({ kind: TYPE[t] || 'other', id, count: c })),
    disciplines: (ex.d || []).map((d) => DISC[d] || d), rating: ex.r || 0,
    req: (ex.q || []).filter((q) => q[0] === 'I' || q[0] === 'A').map(([t, id]) => ({ kind: TYPE[t], id })),
    vendor: ex.v ?? null, custom: ex.k || null, chance: ex.p || null,
  };
}

/** Recette du référentiel pour un objet ou un succès (objets de collection absents de l'arbre). */
export const recipeOf = (kind, id) => fromBundle(`${kind === 'achievement' ? 'A' : kind === 'skin' ? 'S' : 'I'}${id}`) || null;

// ---------------------------------------------------------------- recettes
export const recipeCache = new Map(); // clé -> recette | null
export const recKey = (ing) => (ing.kind === 'forge' ? `f:${ing.key}` : ing.kind === 'achievement' ? `a:${ing.id}` : ing.kind === 'skin' ? `s:${ing.id}` : `i:${ing.id}`);

async function apiRecipe(itemId) {
  const ids = await api.get('/v2/recipes/search', { params: { output: itemId }, lang: false });
  if (!ids.length) return null;
  const r = (await api.getMany('/v2/recipes', [ids[0]], { lang: false })).get(ids[0]);
  if (!r) return null;
  return {
    source: 'craft', out: r.output_item_count || 1, disciplines: r.disciplines || [], rating: r.min_rating || 0, req: [],
    ingredients: r.ingredients.map((i) => ({
      kind: i.type === 'Currency' ? 'currency' : i.type === 'GuildUpgrade' ? 'guild' : 'item', id: i.id, count: i.count,
    })),
  };
}
function forgeRecipe(name, isRootWeapon, localName) {
  const f = FORGE[name] || (isRootWeapon ? gen1Recipe(localName) : null);
  if (!f) return null;
  return {
    source: 'forge', out: 1, req: [],
    ingredients: f.ingredients.map((i) => (i.id ? { kind: 'item', id: i.id, count: i.count }
      : i.forge ? { kind: 'forge', key: i.forge, count: i.count }
        : { kind: 'label', label: i.label, source: i.source, count: i.count })),
  };
}

/**
 * Découvre toutes les recettes de l'arbre. Renvoie la Map des objets (localisés) ; les propriétés
 * `achIds`, `skinIds`, `currencyIds` et `bundled` décrivent le reste de l'arbre.
 */
export async function discover(rootId, rootMeta, onProgress) {
  await loadBundle();
  if (bundle?.R?.[`I${rootId}`]) return discoverBundled(rootId, onProgress);
  const items = new Map();
  let frontier = [rootId];
  const seen = new Set();
  const forgeNodes = new Set();
  let depth = 0;
  while (frontier.length && depth < 10) {
    frontier = frontier.filter((id) => !seen.has(id));
    frontier.forEach((id) => seen.add(id));
    if (!frontier.length) break;
    onProgress?.(seen.size);
    const [loc, en] = await Promise.all([api.items(frontier), api.getMany('/v2/items', frontier, { langCode: 'en' })]);
    loc.forEach((v, k) => items.set(k, v));
    const next = [];
    await Promise.all(frontier.map(async (id) => {
      const key = `i:${id}`;
      if (!recipeCache.has(key)) {
        let r = fromBundle(`I${id}`) || null;
        if (!r) { try { r = await apiRecipe(id); } catch { r = null; } }
        if (!r) r = forgeRecipe(en.get(id)?.name, id === rootId && rootMeta?.cat === 'weapon', loc.get(id)?.name || '');
        recipeCache.set(key, r);
      }
      const r = recipeCache.get(key);
      (r?.ingredients || []).forEach((ing) => {
        if (ing.kind === 'item') next.push(ing.id);
        if (ing.kind === 'forge') forgeNodes.add(ing.key);
      });
    }));
    const expandForge = (k, guard = 0) => {
      const f = forgeRecipe(k);
      if (!f || guard > 5) return;
      recipeCache.set(`f:${k}`, f);
      f.ingredients.forEach((ing) => { if (ing.kind === 'item') next.push(ing.id); if (ing.kind === 'forge') expandForge(ing.key, guard + 1); });
    };
    forgeNodes.forEach((k) => expandForge(k));
    frontier = uniq(next);
    depth++;
  }
  items.achIds = []; items.skinIds = []; items.currencyIds = []; items.bundled = false;
  return items;
}

async function discoverBundled(rootId, onProgress) {
  const itemIds = new Set(), achIds = new Set(), skinIds = new Set(), curIds = new Set();
  const visited = new Set();
  const visit = (ing, guard = 0) => {
    if (guard > 30) return;
    if (ing.kind === 'currency') { curIds.add(ing.id); return; }
    if (ing.kind === 'bit') return;
    const key = recKey(ing);
    if (ing.kind === 'item') itemIds.add(ing.id);
    if (ing.kind === 'achievement') achIds.add(ing.id);
    if (ing.kind === 'skin') skinIds.add(ing.id);
    if (visited.has(key)) return;
    visited.add(key);
    const bkey = ing.kind === 'achievement' ? `A${ing.id}` : ing.kind === 'skin' ? `S${ing.id}` : `I${ing.id}`;
    const r = fromBundle(bkey) || null;
    recipeCache.set(key, r);
    if (!r) return;
    r.req.forEach((q) => (q.kind === 'item' ? itemIds.add(q.id) : achIds.add(q.id)));
    r.ingredients.forEach((c) => visit(c, guard + 1));
  };
  visit({ kind: 'item', id: rootId });
  onProgress?.(itemIds.size);
  const items = await api.items([...itemIds]);
  items.achIds = [...achIds]; items.skinIds = [...skinIds]; items.currencyIds = [...curIds]; items.bundled = true;
  return items;
}

/**
 * Développe l'arbre avec les quantités.
 * ctx : { stock: Map, price(id), ach?: Map(id → progression), skins?: Set, coinCost?: bool }
 *  - déduit le stock (ARM-04 / LEG-04) et les objectifs de collection déjà validés (LEG-05) ;
 *  - choisit pour chaque composant vendable le moins cher entre l'acheter et le fabriquer (LEG-02).
 */
export function expand(ctx, ing, need, path = new Set(), depth = 0, done = false) {
  const node = { ...ing, need, owned: 0, rem: need, children: [], cost: 0, action: 'none' };
  if (done) { node.owned = need; node.rem = 0; node.action = 'owned'; node.doneByAch = true; return node; }
  if (ing.kind === 'item') {
    const have = ctx.stock.get(ing.id) || 0;
    node.owned = Math.min(have, need);
    ctx.stock.set(ing.id, have - node.owned);
    node.rem = need - node.owned;
  }
  if (ing.kind === 'currency') {
    node.action = 'currency';
    if (ctx.coinCost && ing.id === COIN_CURRENCY) node.cost = need;
    return node;
  }
  if (ing.kind === 'label' || ing.kind === 'guild' || ing.kind === 'bit') { node.action = 'obtain'; return node; }
  if (ing.kind === 'achievement') {
    const p = ctx.ach?.get(ing.id);
    if (p?.done) { node.owned = need; node.rem = 0; node.action = 'owned'; return node; }
    node.progress = p || null;
  }
  if (ing.kind === 'skin' && ctx.skins?.has(ing.id)) { node.owned = need; node.rem = 0; node.action = 'owned'; return node; }
  const key = recKey(ing);
  const recipe = recipeCache.get(key);
  node.recipe = recipe;
  const price = ing.kind === 'item' ? ctx.price(ing.id) : null;
  const buyCost = price != null ? price * node.rem : null;
  if (recipe && node.rem > 0 && depth < 25 && !path.has(key)) {
    const p2 = new Set(path); p2.add(key);
    const crafts = Math.ceil(node.rem / (recipe.out || 1) - 1e-9);
    const bitsDone = new Set(ing.kind === 'achievement' ? (node.progress?.bits || []) : []);
    node.children = recipe.ingredients.map((c, i) => {
      const n = c.kind === 'currency' ? Math.ceil(c.count * crafts - 1e-9) : Math.max(1, Math.ceil(c.count * crafts - 1e-9));
      return expand(ctx, c.kind === 'bit' ? { ...c, ach: ing.id, idx: i } : c, n, p2, depth + 1, recipe.source === 'collection' && bitsDone.has(i));
    });
    const craftCost = node.children.reduce((s, c) => s + (c.cost || 0), 0);
    const craftComplete = node.children.every((c) => !((c.action === 'untradable' || c.action === 'obtain') && c.rem > 0) && c.craftComplete !== false);
    node.craftComplete = craftComplete;
    // La racine (l'objet visé) est toujours détaillée, même si elle s'achète au comptoir.
    if (depth > 0 && buyCost != null && (buyCost <= craftCost || !craftComplete)) {
      node.action = 'buy'; node.cost = buyCost; node.childCost = craftCost;
    } else {
      node.action = 'craft'; node.cost = craftCost;
    }
  } else if (node.rem === 0) {
    node.action = 'owned';
  } else if (buyCost != null) {
    node.action = 'buy'; node.cost = buyCost;
  } else {
    node.action = 'untradable'; node.untradable = true; node.craftComplete = false;
  }
  return node;
}

export function summarize(root) {
  const buy = new Map(), untradable = new Map(), currencies = new Map(), obtain = [], achievements = [];
  let coinsFromRecipes = 0;
  const walk = (n) => {
    if (n.action === 'buy' && n.rem > 0) buy.set(n.id, (buy.get(n.id) || 0) + n.rem);
    else if (n.action === 'untradable' && n.rem > 0) {
      if (n.kind === 'forge') n.children.forEach(walk);
      else if (n.kind === 'item') untradable.set(n.id, (untradable.get(n.id) || 0) + n.rem);
      else obtain.push(n);
    } else if (n.action === 'currency') {
      if (n.id === COIN_CURRENCY) coinsFromRecipes += n.rem;
      else currencies.set(n.id, (currencies.get(n.id) || 0) + n.rem);
    } else if (n.action === 'obtain' && n.rem > 0) obtain.push(n);
    else if (n.action === 'craft') {
      if (n.kind === 'achievement') achievements.push(n);
      n.children.forEach(walk);
    }
  };
  walk(root);
  return { buy, untradable, currencies, obtain, achievements, coinsFromRecipes };
}

/**
 * Étapes de fabrication dans l'ordre (des composants de base vers l'objet final), regroupées par nœud.
 * Chaque étape : { key, node, count, recipe }.
 */
export function craftSteps(tree) {
  const steps = new Map();
  const walk = (n) => {
    if (n.action !== 'craft' || n.rem <= 0) return;
    n.children.forEach(walk);
    const k = recKey(n);
    const s = steps.get(k) || { key: k, node: n, count: 0, recipe: n.recipe };
    s.count += n.rem;
    steps.set(k, s);
  };
  walk(tree);
  return [...steps.values()];
}

/** Prérequis (recettes à apprendre, succès débloquant un achat) des étapes restantes. */
export function requirements(tree) {
  const req = new Map();
  const walk = (n) => {
    if (n.action !== 'craft' || n.rem <= 0) return;
    (n.recipe?.req || []).forEach((q) => req.set(`${q.kind}:${q.id}`, q));
    n.children.forEach(walk);
  };
  walk(tree);
  return [...req.values()];
}
