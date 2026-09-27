// Moteur de fabrication partagé (Armurerie légendaire, Artisanat) : découverte de l'arbre des recettes
// (API + Forge mystique), développement des quantités avec déduction du stock, choix acheter / fabriquer.

import * as api from './api.js';
import { uniq } from './util.js';
import { FORGE, gen1Recipe } from './data/forge.js';

export const COIN_CURRENCY = 1;

// ---------------------------------------------------------------- recettes (ARM-02)
export const recipeCache = new Map(); // key -> recipe | null

async function apiRecipe(itemId) {
  const ids = await api.get('/v2/recipes/search', { params: { output: itemId }, lang: false });
  if (!ids.length) return null;
  const r = (await api.getMany('/v2/recipes', [ids[0]], { lang: false })).get(ids[0]);
  if (!r) return null;
  return {
    source: 'api',
    out: r.output_item_count || 1,
    ingredients: r.ingredients.map((i) => ({
      kind: i.type === 'Currency' ? 'currency' : i.type === 'GuildUpgrade' ? 'guild' : 'item', id: i.id, count: i.count,
    })),
  };
}
function forgeRecipe(name, isRootWeapon, localName) {
  const f = FORGE[name] || (isRootWeapon ? gen1Recipe(localName) : null);
  if (!f) return null;
  return {
    source: 'forge',
    out: 1,
    ingredients: f.ingredients.map((i) => (i.id ? { kind: 'item', id: i.id, count: i.count }
      : i.forge ? { kind: 'forge', key: i.forge, count: i.count }
        : { kind: 'label', label: i.label, source: i.source, count: i.count })),
  };
}

/** Découvre toutes les recettes de l'arbre (parcours en largeur, requêtes en parallèle). */
export async function discover(rootId, rootMeta, onProgress) {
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
        let r = null;
        try { r = await apiRecipe(id); } catch { r = null; }
        if (!r) r = forgeRecipe(en.get(id)?.name, id === rootId && rootMeta?.cat === 'weapon', loc.get(id)?.name || '');
        recipeCache.set(key, r);
      }
      const r = recipeCache.get(key);
      (r?.ingredients || []).forEach((ing) => {
        if (ing.kind === 'item') next.push(ing.id);
        if (ing.kind === 'forge') forgeNodes.add(ing.key);
      });
    }));
    // Les sous-recettes de forge peuvent contenir d'autres objets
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
  return items;
}

/**
 * Développe l'arbre avec les quantités, en déduisant le stock (ARM-04) et en choisissant
 * pour chaque composant le moins cher entre "acheter" et "fabriquer" (ARM-03).
 */
export function expand(ctx, ing, need, path = new Set(), depth = 0) {
  const node = { ...ing, need, owned: 0, rem: need, children: [], cost: 0, action: 'none' };
  if (ing.kind === 'item') {
    const have = ctx.stock.get(ing.id) || 0;
    node.owned = Math.min(have, need);
    ctx.stock.set(ing.id, have - node.owned);
    node.rem = need - node.owned;
  }
  if (ing.kind === 'currency') {
    node.action = 'currency';
    return node;
  }
  if (ing.kind === 'label' || ing.kind === 'guild') { node.action = 'obtain'; return node; }
  const key = ing.kind === 'forge' ? `f:${ing.key}` : `i:${ing.id}`;
  const recipe = recipeCache.get(key);
  node.recipe = recipe;
  const price = ing.kind === 'item' ? ctx.price(ing.id) : null;
  const buyCost = price != null ? price * node.rem : null;
  if (recipe && node.rem > 0 && depth < 10 && !path.has(key)) {
    const p2 = new Set(path); p2.add(key);
    const crafts = Math.ceil(node.rem / recipe.out);
    node.children = recipe.ingredients.map((c) => expand(ctx, c, c.count * crafts, p2, depth + 1));
    const craftCost = node.children.reduce((s, c) => s + (c.cost || 0), 0);
    const craftComplete = node.children.every((c) => c.action !== 'unknown' && !(c.untradable && c.rem > 0 && c.action === 'untradable'));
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
    node.action = 'untradable'; node.untradable = true;
  }
  return node;
}

export function summarize(root) {
  const buy = new Map(), untradable = new Map(), currencies = new Map(), obtain = [];
  let coinsFromRecipes = 0;
  const walk = (n) => {
    if (n.action === 'buy' && n.rem > 0) buy.set(n.id, (buy.get(n.id) || 0) + n.rem);
    else if (n.action === 'untradable' && n.rem > 0) {
      if (n.kind === 'forge') n.children.forEach(walk);
      else untradable.set(n.id, (untradable.get(n.id) || 0) + n.rem);
    } else if (n.action === 'currency') {
      if (n.id === COIN_CURRENCY) coinsFromRecipes += n.rem;
      else currencies.set(n.id, (currencies.get(n.id) || 0) + n.rem);
    } else if (n.action === 'obtain' && n.rem > 0) obtain.push(n);
    else if (n.action === 'craft') n.children.forEach(walk);
  };
  walk(root);
  return { buy, untradable, currencies, obtain, coinsFromRecipes };
}

