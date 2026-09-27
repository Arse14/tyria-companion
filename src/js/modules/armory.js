// Module 4.3 — Armurerie légendaire & assistant de fabrication (ARM-01 à ARM-06).

import * as state from '../state.js';
import * as api from '../api.js';
import { t, tr } from '../i18n.js';
import { esc, coins, fmtNumber, itemLabel, debounce, uniq } from '../util.js';
import { loading, errorBox, copyWithToast, syncNote, toast } from '../ui.js';
import { session, has } from '../session.js';
import { loadInventory } from '../inventory.js';
import { FORGE, GEN2_WEAPONS, gen1Recipe } from '../data/forge.js';

const CATS = ['weapon', 'armor', 'trinket', 'back', 'rune', 'sigil', 'relic', 'other'];
const COIN_CURRENCY = 1;

// ---------------------------------------------------------------- catalogue (ARM-01)
function classify(item, en) {
  const n = en?.name || '';
  switch (item.type) {
    case 'Weapon':
      return { cat: 'weapon', sub: n.startsWith("Aurene's") ? 'gen3' : GEN2_WEAPONS.includes(n) ? 'gen2' : 'gen1' };
    case 'Armor': {
      const src = /Envoy/.test(n) ? 'raid' : /Triumphant/.test(n) ? 'wvw' : /Glorious/.test(n) ? 'pvp' : /Obsidian/.test(n) ? 'pve' : 'other';
      return { cat: 'armor', sub: src, weight: item.details?.weight_class };
    }
    case 'Trinket': return { cat: 'trinket' };
    case 'Back': return { cat: 'back' };
    case 'Relic': return { cat: 'relic' };
    case 'UpgradeComponent':
      return { cat: item.details?.type === 'Rune' ? 'rune' : item.details?.type === 'Sigil' ? 'sigil' : 'other' };
    default: return { cat: 'other' };
  }
}

async function loadCatalog() {
  const armory = await api.get('/v2/legendaryarmory', { params: { ids: 'all' }, lang: false });
  const ids = armory.map((a) => a.id);
  const [loc, en] = await Promise.all([api.items(ids), api.getMany('/v2/items', ids, { langCode: 'en' })]);
  let owned = new Map();
  if (has('unlocks') && has('inventories')) {
    try { (await api.account('/v2/account/legendaryarmory', { lang: false })).forEach((o) => owned.set(o.id, o.count)); } catch { /* ignore */ }
  }
  return armory.map((a) => {
    const item = loc.get(a.id);
    if (!item) return null;
    return { id: a.id, max: a.max_count, item, en: en.get(a.id), owned: owned.get(a.id) || 0, ...classify(item, en.get(a.id)) };
  }).filter(Boolean).sort((a, b) => a.item.name.localeCompare(b.item.name));
}

// ---------------------------------------------------------------- recettes (ARM-02)
const recipeCache = new Map(); // key -> recipe | null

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
async function discover(rootId, rootMeta, onProgress) {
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
function expand(ctx, ing, need, path = new Set(), depth = 0) {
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

function summarize(root) {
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

// ---------------------------------------------------------------- page
export async function mount(root) {
  root.innerHTML = loading(t('armory.loadingCatalog'));
  let catalog;
  try { catalog = await loadCatalog(); } catch (e) { root.innerHTML = errorBox(e); return; }

  let cat = 'weapon', sub = 'all', q = '', selected = null;
  let inventory = null;

  root.innerHTML = `
    <div class="arm-wrap">
      <div class="card stack">
        <div class="chips" id="ar-cats"></div>
        <div class="chips" id="ar-subs"></div>
        <input class="input" id="ar-q" type="search" placeholder="${esc(t('armory.search'))}" autocomplete="off">
        <div class="leg-list" id="ar-list"></div>
      </div>
      <div id="ar-detail"><div class="notice">${esc(t('armory.pick'))}</div></div>
    </div>`;

  const subsFor = (c) => (c === 'weapon' ? ['all', 'gen1', 'gen2', 'gen3'] : c === 'armor' ? ['all', 'raid', 'pve', 'wvw', 'pvp'] : []);

  function renderFilters() {
    root.querySelector('#ar-cats').innerHTML = CATS.filter((c) => catalog.some((x) => x.cat === c)).map((c) =>
      `<button class="chip ${cat === c ? 'on' : ''}" data-cat="${c}">${esc(t(`armory.cat.${c}`))}</button>`).join('');
    root.querySelector('#ar-subs').innerHTML = subsFor(cat).map((s) =>
      `<button class="chip ${sub === s ? 'on' : ''}" data-sub="${s}">${esc(t(`armory.sub.${s}`))}</button>`).join('');
  }
  function renderList() {
    const qq = q.toLowerCase();
    const list = catalog.filter((x) => x.cat === cat && (sub === 'all' || x.sub === sub))
      .filter((x) => !qq || x.item.name.toLowerCase().includes(qq) || (x.en?.name || '').toLowerCase().includes(qq));
    root.querySelector('#ar-list').innerHTML = list.map((x) => `
      <div class="leg-item ${selected === x.id ? 'sel' : ''}" data-id="${x.id}">
        <img class="icon" src="${esc(x.item.icon)}" alt="" loading="lazy">
        <div><div class="${`r-${x.item.rarity}`}">${esc(x.item.name)}</div>
          <div class="small muted">${esc(x.item.details?.type ? t(`armory.type.${x.item.details.type}`, {}, x.item.details.type) : '')}${x.weight ? ` · ${esc(t(`armory.weight.${x.weight}`, {}, x.weight))}` : ''}</div></div>
        ${x.owned ? `<span class="owned" title="${esc(t('armory.ownedTitle'))}">✔ ${x.owned}/${x.max}</span>` : ''}
      </div>`).join('') || `<div class="small muted">${esc(t('common.noResult'))}</div>`;
  }
  renderFilters(); renderList();

  root.querySelector('#ar-cats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; sub = 'all'; renderFilters(); renderList(); });
  root.querySelector('#ar-subs').addEventListener('click', (e) => { const b = e.target.closest('[data-sub]'); if (!b) return; sub = b.dataset.sub; renderFilters(); renderList(); });
  root.querySelector('#ar-q').addEventListener('input', debounce((e) => { q = e.target.value; renderList(); }, 100));
  root.querySelector('#ar-list').addEventListener('click', (e) => {
    const it = e.target.closest('[data-id]');
    if (!it) return;
    selected = Number(it.dataset.id);
    renderList();
    showDetail(catalog.find((x) => x.id === selected));
  });

  const detail = root.querySelector('#ar-detail');
  let current = null;

  async function showDetail(entry, { forcePrices = false } = {}) {
    current = entry;
    detail.innerHTML = loading(t('armory.loadingTree'));
    try {
      const items = await discover(entry.id, entry, (n) => { if (current === entry) detail.innerHTML = loading(`${t('armory.loadingTree')} (${n})`); });
      const allIds = [...items.keys()];
      const [priceMap, currencyMap] = await Promise.all([
        api.getMany('/v2/commerce/prices', allIds, { ttl: forcePrices ? 0 : api.TTL.PRICES, lang: false }).catch(() => new Map()),
        api.get('/v2/currencies', { params: { ids: 'all' } }).then((l) => new Map(l.map((c) => [c.id, c]))).catch(() => new Map()),
      ]);
      const useInv = state.get('useInventory') && session.status !== 'none' && has('inventories');
      if (useInv && !inventory) {
        try { inventory = await loadInventory(); } catch (e) { toast(esc(t('armory.invError')), 'error'); }
      }
      if (current !== entry) return;
      const mode = state.get('priceMode');
      const price = (id) => {
        const p = priceMap.get(id);
        if (!p) return null;
        const v = mode === 'buy' ? (p.buys?.unit_price || p.sells?.unit_price) : (p.sells?.unit_price || p.buys?.unit_price);
        return v || null;
      };
      const rootIng = { kind: 'item', id: entry.id, count: 1 };
      const full = expand({ stock: new Map(), price }, rootIng, 1);
      const withInv = useInv && inventory ? expand({ stock: new Map(inventory.stock), price }, rootIng, 1) : null;
      const tree = withInv || full;
      const sum = summarize(tree);
      const sumFull = summarize(full);
      renderDetail({ entry, items, tree, sum, full, sumFull, price, priceMap, currencyMap, useInv, mode });
    } catch (e) {
      if (current === entry) detail.innerHTML = errorBox(e);
    }
  }

  function renderDetail(d) {
    const { entry, items, tree, sum, full, currencyMap, useInv, mode } = d;
    const totalCost = tree.cost + sum.coinsFromRecipes;
    const fullCost = full.cost + d.sumFull.coinsFromRecipes;
    const pct = useInv && fullCost > 0 ? Math.max(0, Math.min(100, (1 - totalCost / fullCost) * 100)) : null;
    const name = (n) => {
      if (n.kind === 'item') return itemLabel(items.get(n.id) || { name: `#${n.id}` });
      if (n.kind === 'forge') return `<span>🔮 ${esc(tr(FORGE[n.key]?.name || { fr: n.key, en: n.key }))}</span>`;
      if (n.kind === 'label') return `<span>🎯 ${esc(tr(n.label))}</span>${n.source ? ` <span class="small muted">(${esc(tr(n.source))})</span>` : ''}`;
      if (n.kind === 'currency') { const c = currencyMap.get(n.id); return `${c?.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''}<span>${esc(c?.name || `${t('armory.currency')} #${n.id}`)}</span>`; }
      return `<span>${esc(t('armory.guildUpgrade'))} #${n.id}</span>`;
    };
    const actionBadge = (n) => ({
      buy: `<span class="badge" title="${esc(t('armory.buyTitle'))}">${esc(t('armory.act.buy'))}</span>`,
      craft: `<span class="badge">${esc(n.recipe?.source === 'forge' ? t('armory.act.forge') : t('armory.act.craft'))}</span>`,
      owned: `<span class="badge done">${esc(t('armory.act.owned'))}</span>`,
      untradable: `<span class="badge" style="color:var(--warn)">${esc(t('armory.act.untradable'))}</span>`,
      obtain: `<span class="badge" style="color:var(--warn)">${esc(t('armory.act.obtain'))}</span>`,
      currency: '',
    }[n.action] || '');
    const qty = (n) => {
      const unit = n.kind === 'item' ? d.price(n.id) : null;
      const amount = n.kind === 'currency' && n.id === COIN_CURRENCY ? coins(n.rem) : '';
      return `<span class="qty">
        ${amount ? '' : `<span title="${esc(t('armory.col.need'))}">${fmtNumber(n.need)}</span>`}
        ${useInv && n.kind === 'item' ? `<span class="${n.rem === 0 ? 'done' : 'muted'}" title="${esc(t('armory.col.owned'))}">✔ ${fmtNumber(n.owned)}</span>` : ''}
        ${n.rem > 0 && n.action === 'buy' ? `<span title="${esc(t('armory.col.cost'))}">${coins(n.cost)}</span>` : ''}
        ${amount}
        ${unit && n.action !== 'buy' ? `<span class="muted small" title="${esc(t('armory.col.unit'))}">@ ${coins(unit)}</span>` : ''}
      </span>`;
    };
    const renderNode = (n, depth = 0) => {
      const head = `${name(n)} ${actionBadge(n)} ${qty(n)}`;
      if (!n.children.length) return `<div class="leaf">${head}</div>`;
      return `<details ${depth < 2 && n.action !== 'buy' ? 'open' : ''}><summary>${head}</summary>${n.children.map((c) => renderNode(c, depth + 1)).join('')}</details>`;
    };
    const buyList = [...sum.buy.entries()].map(([id, n]) => ({ id, n, item: items.get(id), unit: d.price(id) })).sort((a, b) => b.unit * b.n - a.unit * a.n);
    const untr = [...sum.untradable.entries()].map(([id, n]) => ({ id, n, item: items.get(id) }));
    const curr = [...sum.currencies.entries()];

    detail.innerHTML = `
      <div class="stack">
        <div class="card row">
          <img class="icon lg" src="${esc(entry.item.icon)}" alt="">
          <div style="flex:1"><h2 style="margin:0" class="r-${entry.item.rarity}">${esc(entry.item.name)}</h2>
            <div class="small muted">${esc(t(`armory.cat.${entry.cat}`))}${entry.sub ? ` · ${esc(t(`armory.sub.${entry.sub}`))}` : ''}${entry.owned ? ` · ✔ ${esc(t('armory.ownedTitle'))} ${entry.owned}/${entry.max}` : ''}</div></div>
          <div class="row">
            <select class="input" id="ar-mode">
              <option value="sell" ${mode === 'sell' ? 'selected' : ''}>${esc(t('armory.mode.sell'))}</option>
              <option value="buy" ${mode === 'buy' ? 'selected' : ''}>${esc(t('armory.mode.buy'))}</option>
            </select>
            <label class="small"><input type="checkbox" id="ar-inv" ${state.get('useInventory') ? 'checked' : ''} ${has('inventories') ? '' : 'disabled'}> ${esc(t('armory.useInv'))}</label>
            <button class="btn" id="ar-refresh">⟳ ${esc(t('armory.refreshPrices'))}</button>
          </div>
        </div>
        <div class="kpis">
          <div class="card kpi"><div class="l">${esc(useInv ? t('armory.kpi.remaining') : t('armory.kpi.total'))} (${esc(t(`armory.mode.${mode}`))})</div><div class="v">${coins(totalCost)}</div></div>
          ${useInv ? `<div class="card kpi"><div class="l">${esc(t('armory.kpi.full'))}</div><div class="v">${coins(fullCost)}</div></div>
          <div class="card kpi"><div class="l">${esc(t('armory.kpi.progress'))}</div><div class="v">${pct.toFixed(0)} %</div><div class="progress" style="margin-top:6px"><div style="width:${pct}%"></div></div></div>` : ''}
          <div class="card kpi"><div class="l">${esc(t('armory.kpi.toBuy'))}</div><div class="v">${buyList.length}</div></div>
        </div>
        ${!has('inventories') ? `<div class="notice small">${esc(t('armory.noKeyNote'))}</div>` : ''}
        ${(untr.length || curr.length || sum.obtain.length) ? `
        <div class="card">
          <h2>${esc(t('armory.nonTradable'))}</h2>
          <table class="data"><tbody>
            ${curr.map(([id, n]) => { const c = currencyMap.get(id); return `<tr><td>${c?.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''} ${esc(c?.name || `#${id}`)}</td><td class="num">${fmtNumber(n)}</td></tr>`; }).join('')}
            ${untr.map((u) => `<tr><td>${itemLabel(u.item || { name: `#${u.id}` })}</td><td class="num">${fmtNumber(u.n)}</td></tr>`).join('')}
            ${sum.obtain.map((o) => `<tr><td>🎯 ${esc(o.label ? tr(o.label) : `#${o.id}`)} ${o.source ? `<span class="small muted">(${esc(tr(o.source))})</span>` : ''}</td><td class="num">${fmtNumber(o.rem)}</td></tr>`).join('')}
          </tbody></table>
        </div>` : ''}
        <div class="card">
          <div class="row"><h2 style="margin:0;flex:1">${esc(t('armory.shopping'))}</h2><button class="btn" id="ar-copy">📋 ${esc(t('armory.copyList'))}</button></div>
          ${buyList.length ? `<table class="data"><thead><tr><th>${esc(t('armory.col.item'))}</th><th class="num">${esc(t('armory.col.qty'))}</th><th class="num">${esc(t('armory.col.unit'))}</th><th class="num">${esc(t('armory.col.cost'))}</th></tr></thead><tbody>
            ${buyList.map((b) => `<tr><td>${itemLabel(b.item || { name: `#${b.id}` })}</td><td class="num">${fmtNumber(b.n)}</td><td class="num">${coins(b.unit)}</td><td class="num">${coins(b.unit * b.n)}</td></tr>`).join('')}
          </tbody></table>` : `<div class="small muted">${esc(t('armory.nothingToBuy'))}</div>`}
        </div>
        <div class="card">
          <h2>${esc(t('armory.tree'))}</h2>
          <div class="small muted" style="margin-bottom:8px">${esc(t('armory.treeHint'))}</div>
          <div class="tree">${renderNode(tree)}</div>
        </div>
        <div class="small">${syncNote('/v2/commerce/prices')}</div>
      </div>`;

    detail.querySelector('#ar-mode').addEventListener('change', (e) => { state.set('priceMode', e.target.value); showDetail(entry); });
    detail.querySelector('#ar-inv').addEventListener('change', (e) => { state.set('useInventory', e.target.checked); showDetail(entry); });
    detail.querySelector('#ar-refresh').addEventListener('click', () => { inventory = null; showDetail(entry, { forcePrices: true }); });
    detail.querySelector('#ar-copy').addEventListener('click', () => {
      const lines = buyList.map((b) => `${b.n} × ${b.item?.name || `#${b.id}`}`);
      copyWithToast(lines.join('\n') || '-', `${lines.length} ${t('armory.lines')}`);
    });
  }

  return () => { current = null; };
}
