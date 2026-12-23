// Agrégation de tout ce que possède le compte : banque, stockage de matériaux,
// sacoches partagées, sacs des personnages (CPT-02, ARM-04).

import * as api from './api.js';
import { has } from './session.js';

/** Personnages complets (équipement, onglets de build, sacs...) — partagé entre modules. */
export function characters(force = false) {
  return api.account('/v2/characters', { params: { ids: 'all' }, lang: false, force });
}

// v0.99 — lien et infusions, pour le tri d'inventaire
const more = (s) => ({ binding: s.binding, bound_to: s.bound_to, infusions: s.infusions });

/**
 * @returns {Promise<{stock: Map<number, number>, entries: Array<{id, count, where, binding?, bound_to?, infusions?}>, partial: boolean}>}
 */
export async function loadInventory({ force = false } = {}) {
  const entries = [];
  let partial = false;
  const tasks = [];
  if (has('inventories')) {
    tasks.push(api.account('/v2/account/bank', { lang: false, force }).then((list) =>
      list.forEach((s) => s && entries.push({ id: s.id, count: s.count, where: 'bank', ...more(s) }))));
    tasks.push(api.account('/v2/account/materials', { lang: false, force }).then((list) =>
      list.forEach((s) => s && s.count > 0 && entries.push({ id: s.id, count: s.count, where: 'materials' }))));
    tasks.push(api.account('/v2/account/inventory', { lang: false, force }).then((list) =>
      list.forEach((s) => s && entries.push({ id: s.id, count: s.count, where: 'shared', ...more(s) }))));
  } else partial = true;
  if (has('characters') && has('inventories')) {
    tasks.push(characters(force).then((chars) => chars.forEach((c) => (c.bags || []).forEach((bag) => {
      if (!bag) return;
      (bag.inventory || []).forEach((s) => s && entries.push({ id: s.id, count: s.count, where: `char:${c.name}`, ...more(s) }));
    }))));
  } else partial = true;
  const res = await Promise.allSettled(tasks);
  if (res.some((r) => r.status === 'rejected')) partial = true;
  if (res.length && res.every((r) => r.status === 'rejected')) throw res[0].reason;
  const stock = new Map();
  entries.forEach((e) => stock.set(e.id, (stock.get(e.id) || 0) + e.count));
  return { stock, entries, partial };
}
