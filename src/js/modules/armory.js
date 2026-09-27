// Armurerie légendaire (CDCF « Légendaires & Montures » LEG-01 à LEG-08, reprend ARM-01 à ARM-06).
//
// Recettes complètes (fabrication, Forge mystique, marchands et leurs lieux, conteneurs, récompenses de
// succès, collections, recyclage) : référentiel `assets/gw2/legendary-recipes.json` construit à partir des
// arbres du calculateur gw2.app ; noms, objectifs et progression : API officielle. Le guide pas à pas est
// généré dans l'application à partir de ces données (plus besoin de guide externe).
//
//  - LEG-01 catalogue par sous-menus ;  LEG-02 achat au comptoir / fabrication en direct (2 min) ;
//  - LEG-03 prix sur 30 jours ;  LEG-04 inventaire déduit ;  LEG-05 collections cochées automatiquement ;
//  - LEG-06 guide intégré : prérequis, collections (objectifs détaillés), étapes de fabrication à cocher ;
//  - LEG-07 lieux des marchands ;  LEG-08 tableau de bord « Ce qu'il reste ».

import * as state from '../state.js';
import * as api from '../api.js';
import * as TP from '../tp.js';
import { t, tr, getLang } from '../i18n.js';
import { esc, coins, fmtNumber, itemLabel, debounce } from '../util.js';
import { loading, errorBox, copyWithToast, syncNote, toast } from '../ui.js';
import { session, has } from '../session.js';
import { loadInventory } from '../inventory.js';
import { FORGE } from '../data/forge.js';
import { discover, expand, summarize, craftSteps, requirements, vendorInfo, bundleInfo, COIN_CURRENCY } from '../craft.js';
import { priceChart } from '../chart.js';
import { classifyLegendary, collectionsFor, wikiFr, wikiEn } from '../data/legendary.js';

const CATS = ['weapon', 'armor', 'trinket', 'back', 'rune', 'sigil', 'relic'];
const SUBS = {
  weapon: ['all', 'gen1', 'gen2', 'gen3', 'recent'],
  armor: ['all', 'pve', 'wvw', 'pvp'],
  trinket: ['all', 'Accessory', 'Ring', 'Amulet'],
};
const ARMOR_SRC = ['all', 'raid', 'story', 'obsidian'];
const WEIGHTS = ['all', 'Light', 'Medium', 'Heavy'];
const LIVE_REFRESH = 120e3;
const ICON = { craft: '🔨', forge: '🔮', vendor: '🛒', container: '📦', achievement: '🏆', collection: '📜', custom: '♻', unlock: '👕' };

// ---------------------------------------------------------------- catalogue (LEG-01)
async function loadCatalog() {
  const armory = await api.get('/v2/legendaryarmory', { params: { ids: 'all' }, lang: false });
  const ids = armory.map((a) => a.id);
  const [loc, en] = await Promise.all([api.items(ids), api.getMany('/v2/items', ids, { langCode: 'en' })]);
  const owned = new Map();
  if (has('unlocks') && has('inventories')) {
    try { (await api.account('/v2/account/legendaryarmory', { lang: false })).forEach((o) => owned.set(o.id, o.count)); } catch { /* ignore */ }
  }
  return armory.map((a) => {
    const item = loc.get(a.id);
    if (!item || /Legendary Equipment Unlocked/.test(en.get(a.id)?.name || '')) return null;
    return { id: a.id, max: a.max_count, item, en: en.get(a.id), owned: owned.get(a.id) || 0, ...classifyLegendary(item, en.get(a.id)) };
  }).filter(Boolean).sort((a, b) => a.item.name.localeCompare(b.item.name));
}

// ---------------------------------------------------------------- données du compte
let inventoryCache = null;
async function getInventory(force = false) {
  if (!(state.get('useInventory') && session.status !== 'none' && has('inventories'))) return null;
  if (!inventoryCache || force) {
    try { inventoryCache = await loadInventory({ force }); } catch { toast(esc(t('armory.invError')), 'error'); inventoryCache = null; }
  }
  return inventoryCache;
}
let unlockCache = null;
async function getUnlocks() {
  if (!has('unlocks')) return { skins: null, recipes: null };
  if (!unlockCache) {
    const [skins, recipes] = await Promise.all([
      api.account('/v2/account/skins', { lang: false }).then((l) => new Set(l)).catch(() => null),
      api.account('/v2/account/recipes', { lang: false }).then((l) => new Set(l)).catch(() => null),
    ]);
    unlockCache = { skins, recipes };
  }
  return unlockCache;
}
const currenciesP = () => api.get('/v2/currencies', { params: { ids: 'all' } }).then((l) => new Map(l.map((c) => [c.id, c]))).catch(() => new Map());

// ---------------------------------------------------------------- analyse d'une légendaire (LEG-02/04/05)
async function analyze(entry, { forcePrices = false, stock = null, onProgress } = {}) {
  const items = await discover(entry.id, entry, onProgress);
  const related = collectionsFor(entry);
  const achIds = [...new Set([...(items.achIds || []), ...related])];
  const [priceMap, currencyMap, achDefs, skinDefs, unlocks, inv] = await Promise.all([
    api.getMany('/v2/commerce/prices', [...items.keys()], { ttl: forcePrices ? 0 : api.TTL.PRICES, lang: false }).catch(() => new Map()),
    currenciesP(),
    achIds.length ? api.getMany('/v2/achievements', achIds).catch(() => new Map()) : new Map(),
    items.skinIds?.length ? api.getMany('/v2/skins', items.skinIds).catch(() => new Map()) : new Map(),
    getUnlocks(),
    getInventory(),
  ]);
  let ach = new Map();
  if (achIds.length && has('progression')) {
    try { (await api.account('/v2/account/achievements', { params: { ids: achIds.join(',') }, lang: false })).forEach((p) => ach.set(p.id, p)); } catch { /* aucun commencé */ }
  }
  // Objets des collections (objectifs) : noms des objets absents de l'arbre
  const bitItemIds = [];
  achDefs.forEach((a) => (a.bits || []).forEach((b) => { if (b.type === 'Item' && b.id && !items.has(b.id)) bitItemIds.push(b.id); }));
  if (bitItemIds.length) (await api.items(bitItemIds).catch(() => new Map())).forEach((v, k) => items.set(k, v));

  const mode = state.get('priceMode');
  const price = (id) => {
    const p = priceMap.get(id);
    if (!p) return null;
    return (mode === 'buy' ? (p.buys?.unit_price || p.sells?.unit_price) : (p.sells?.unit_price || p.buys?.unit_price)) || null;
  };
  const base = { price, ach, skins: unlocks.skins, coinCost: true };
  const rootIng = { kind: 'item', id: entry.id, count: 1 };
  const full = expand({ ...base, stock: new Map() }, rootIng, 1);
  const useInv = !!inv;
  const invStock = stock || (inv ? new Map(inv.stock) : null);
  const tree = invStock ? expand({ ...base, stock: invStock }, rootIng, 1) : full;
  const sum = summarize(tree);
  return {
    entry, items, tree, full, sum, price, priceMap, currencyMap, achDefs, skinDefs, ach, unlocks, useInv, mode,
    related, craftFull: full.cost, remaining: tree.cost, rootTp: priceMap.get(entry.id), at: Date.now(),
    steps: craftSteps(tree), reqs: requirements(tree), bundled: !!items.bundled,
  };
}

// ---------------------------------------------------------------- rendu des nœuds
function nodeName(d, n, { qty = false } = {}) {
  const q = qty ? `${fmtNumber(n.need)} × ` : '';
  if (n.kind === 'item') return itemLabel(d.items.get(n.id) || { name: `#${n.id}` }, qty ? n.need : undefined);
  if (n.kind === 'currency') {
    const c = d.currencyMap.get(n.id);
    if (n.id === COIN_CURRENCY) return `${coins(n.need)}`;
    return `${c?.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''}<span>${q}${esc(c?.name || `${t('armory.currency')} #${n.id}`)}</span>`;
  }
  if (n.kind === 'achievement') return `<span>🏆 ${esc(d.achDefs.get(n.id)?.name || `#${n.id}`)}</span>`;
  if (n.kind === 'skin') { const s = d.skinDefs.get(n.id); return `${s?.icon ? `<img class="icon" src="${esc(s.icon)}" alt="">` : '👕 '}<span>${esc(s?.name || `#${n.id}`)}</span>`; }
  if (n.kind === 'bit') { const b = d.achDefs.get(n.ach)?.bits?.[n.idx]; return `<span>🎯 ${esc(b?.text || '—')}</span>`; }
  if (n.kind === 'forge') return `<span>🔮 ${q}${esc(tr(FORGE[n.key]?.name || { fr: n.key, en: n.key }))}</span>`;
  if (n.kind === 'label') return `<span>🎯 ${esc(tr(n.label))}</span>${n.source ? ` <span class="small muted">(${esc(tr(n.source))})</span>` : ''}`;
  return `<span>${esc(t('armory.guildUpgrade'))} #${n.id}</span>`;
}
const plainName = (d, n) => nodeName(d, n).replace(/<[^>]+>/g, '').trim();

function vendorLine(v) {
  if (!v) return '';
  const where = v.locations?.length ? ` — 📍 ${v.locations.join(', ')}` : '';
  return `<a href="${esc(wikiEn(v.wiki || v.name))}" target="_blank" rel="noopener">${esc(v.name)}</a>${esc(where)}`;
}

/** Phrase d'instruction d'une étape (guide intégré). */
function stepHtml(d, s) {
  const n = s.node, r = s.recipe || {};
  const what = n.kind === 'item' ? itemLabel(d.items.get(n.id) || { name: `#${n.id}` }, s.count) : nodeName(d, n);
  const ingr = n.children.filter((c) => c.rem > 0 || c.action === 'currency').map((c) => `${nodeName(d, c, { qty: c.kind !== 'currency' || c.id !== COIN_CURRENCY })}`).join(' · ');
  const done = n.children.filter((c) => c.rem === 0 && c.action !== 'currency').length;
  let head;
  switch (r.source) {
    case 'forge': head = t('leg.step.forgeX', { what }); break;
    case 'vendor': head = t('leg.step.vendorX', { what, vendor: vendorLine(vendorInfo(r.vendor)) || '?' }); break;
    case 'container': head = t('leg.step.containerX', { what }); break;
    case 'achievement': head = t('leg.step.rewardX', { what, ach: esc(d.achDefs.get(n.children[0]?.id)?.name || '?') }); break;
    case 'collection': {
      const tot = n.children.length, ok = n.children.filter((c) => c.rem === 0).length;
      head = t('leg.step.collectionX', { what, ok, tot }); break;
    }
    case 'custom': head = t(r.custom === 'Salvage' ? 'leg.step.salvageX' : 'leg.step.customX', { what, kind: esc(r.custom || '') }); break;
    case 'unlock': head = t('leg.step.unlockX', { what }); break;
    default: head = t(r.rating ? 'leg.step.craftX' : 'leg.step.craftNoLvl', { what, disc: esc((r.disciplines || []).map((x) => t(`craft.${x}`, {}, x)).join(' / ') || t('leg.step.anyDisc')), lvl: r.rating });
  }
  const chance = r.chance ? ` <span class="badge" title="${esc(t('leg.step.chanceT'))}">${esc(t('leg.step.chance'))}</span>` : '';
  return `<div class="leg-step-head">${ICON[r.source] || '🔨'} ${head}${chance}</div>
    ${ingr ? `<div class="small leg-step-ingr">${esc(t('leg.step.needs'))} ${ingr}${done ? ` <span class="muted">(+${done} ✔)</span>` : ''}</div>` : ''}`;
}

// ---------------------------------------------------------------- page
export async function mount(root) {
  root.innerHTML = loading(t('armory.loadingCatalog'));
  let catalog;
  try { catalog = await loadCatalog(); } catch (e) { root.innerHTML = errorBox(e); return; }
  const byId = new Map(catalog.map((x) => [x.id, x]));

  const f = { cat: 'weapon', sub: 'all', src: 'all', weight: 'all', q: '' };
  let view = state.get('legView') === 'dash' ? 'dash' : 'catalog';
  let selected = null;
  let timer = null;
  const goals = () => (state.get('legGoals') || []).filter((id) => byId.has(id));
  const isGoal = (id) => goals().includes(id);
  const toggleGoal = (id) => { const g = goals(); state.set('legGoals', g.includes(id) ? g.filter((x) => x !== id) : [...g, id]); };
  const stepsDone = (id) => new Set((state.get('legSteps') || {})[id] || []);
  const setStep = (id, key, on) => {
    const all = { ...(state.get('legSteps') || {}) };
    const s = new Set(all[id] || []); if (on) s.add(key); else s.delete(key);
    all[id] = [...s]; state.set('legSteps', all);
  };

  root.innerHTML = `
    <div class="tabs" id="lg-view">
      <button data-view="catalog">${esc(t('leg.view.catalog'))}</button>
      <button data-view="dash">${esc(t('leg.view.dash'))} <span class="badge" id="lg-goal-n"></span></button>
    </div>
    <div id="lg-body"></div>`;
  const body = root.querySelector('#lg-body');

  function renderView() {
    root.querySelectorAll('#lg-view [data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === view));
    root.querySelector('#lg-goal-n').textContent = goals().length || '';
    clearInterval(timer); timer = null;
    if (view === 'dash') renderDashboard(); else renderCatalog();
  }
  root.querySelector('#lg-view').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    view = b.dataset.view; state.set('legView', view); renderView();
  });

  // ============================================================ catalogue
  function renderCatalog() {
    body.innerHTML = `
      <div class="arm-wrap">
        <div class="card stack">
          <div class="chips" id="ar-cats"></div>
          <div class="chips" id="ar-subs"></div>
          <div class="chips" id="ar-src"></div>
          <div class="chips" id="ar-weight"></div>
          <input class="input" id="ar-q" type="search" placeholder="${esc(t('armory.search'))}" autocomplete="off" value="${esc(f.q)}">
          <div class="small muted" id="ar-count"></div>
          <div class="leg-list" id="ar-list"></div>
        </div>
        <div id="ar-detail"><div class="notice">${esc(t('armory.pick'))}</div></div>
      </div>`;
    const $ = (s) => body.querySelector(s);

    function filtered() {
      const qq = f.q.toLowerCase();
      return catalog.filter((x) => x.cat === f.cat
        && (f.sub === 'all' || x.sub === f.sub)
        && (f.cat !== 'armor' || f.sub !== 'pve' || f.src === 'all' || x.src === f.src)
        && (f.cat !== 'armor' || f.weight === 'all' || x.weight === f.weight)
        && (!qq || x.item.name.toLowerCase().includes(qq) || (x.en?.name || '').toLowerCase().includes(qq)));
    }
    function renderFilters() {
      const chip = (attr, v, on, label) => `<button class="chip ${on ? 'on' : ''}" data-${attr}="${v}">${esc(label)}</button>`;
      $('#ar-cats').innerHTML = CATS.filter((c) => catalog.some((x) => x.cat === c)).map((c) => chip('cat', c, f.cat === c, t(`armory.cat.${c}`))).join('');
      $('#ar-subs').innerHTML = (SUBS[f.cat] || []).filter((s) => s === 'all' || catalog.some((x) => x.cat === f.cat && x.sub === s))
        .map((s) => chip('sub', s, f.sub === s, t(`leg.sub.${f.cat}.${s}`))).join('');
      $('#ar-src').innerHTML = f.cat === 'armor' && f.sub === 'pve' ? ARMOR_SRC.map((s) => chip('src', s, f.src === s, t(`leg.src.${s}`))).join('') : '';
      $('#ar-weight').innerHTML = f.cat === 'armor' ? WEIGHTS.map((w) => chip('weight', w, f.weight === w, w === 'all' ? t('leg.weight.all') : t(`armory.weight.${w}`))).join('') : '';
    }
    function renderList() {
      const list = filtered();
      $('#ar-count').textContent = t('leg.count', { n: list.length, owned: list.filter((x) => x.owned).length });
      $('#ar-list').innerHTML = list.map((x) => `
        <div class="leg-item ${selected === x.id ? 'sel' : ''}" data-id="${x.id}">
          <img class="icon" src="${esc(x.item.icon)}" alt="" loading="lazy">
          <div><div class="r-${x.item.rarity}">${esc(x.item.name)}</div>
            <div class="small muted">${esc(x.item.details?.type ? t(`armory.type.${x.item.details.type}`, {}, x.item.details.type) : '')}${x.weight ? ` · ${esc(t(`armory.weight.${x.weight}`, {}, x.weight))}` : ''}${x.src ? ` · ${esc(t(`leg.src.${x.src}`))}` : ''}</div></div>
          ${isGoal(x.id) ? `<span class="leg-goal" title="${esc(t('leg.goal.on'))}">★</span>` : ''}
          ${x.owned ? `<span class="owned" title="${esc(t('armory.ownedTitle'))}">✔ ${x.owned}/${x.max}</span>` : ''}
        </div>`).join('') || `<div class="small muted">${esc(t('common.noResult'))}</div>`;
    }
    renderFilters(); renderList();

    body.querySelector('.card.stack').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat],[data-sub],[data-src],[data-weight]');
      if (b) {
        if (b.dataset.cat) { f.cat = b.dataset.cat; f.sub = 'all'; f.src = 'all'; f.weight = 'all'; }
        if (b.dataset.sub) { f.sub = b.dataset.sub; f.src = 'all'; }
        if (b.dataset.src) f.src = b.dataset.src;
        if (b.dataset.weight) f.weight = b.dataset.weight;
        renderFilters(); renderList(); return;
      }
      const it = e.target.closest('[data-id]');
      if (it) { selected = Number(it.dataset.id); renderList(); showDetail(byId.get(selected)); }
    });
    $('#ar-q').addEventListener('input', debounce((e) => { f.q = e.target.value; renderList(); }, 100));

    // ---------------------------------------------------------- fiche
    const detail = $('#ar-detail');
    let current = null, tab = 'summary', chartId = null, hideDoneSteps = !!state.get('legHideDone');

    async function showDetail(entry, { forcePrices = false, silent = false } = {}) {
      current = entry;
      clearInterval(timer);
      if (!silent) detail.innerHTML = loading(t('armory.loadingTree'));
      try {
        const d = await analyze(entry, { forcePrices, onProgress: (n) => { if (!silent && current === entry) detail.innerHTML = loading(`${t('armory.loadingTree')} (${n})`); } });
        if (current !== entry || !detail.isConnected) return;
        renderDetail(d);
        // LEG-02 : prix en direct tant que la fiche reste ouverte
        timer = setInterval(() => { if (current === entry && detail.isConnected && !document.hidden) showDetail(entry, { forcePrices: true, silent: true }); }, LIVE_REFRESH);
      } catch (e) {
        if (current === entry) detail.innerHTML = errorBox(e);
      }
    }

    function renderDetail(d) {
      const { entry, items, tree, sum, useInv, mode, currencyMap } = d;
      const pct = useInv ? (d.craftFull > 0 ? Math.max(0, Math.min(100, (1 - d.remaining / d.craftFull) * 100)) : 100) : null;
      const tpSell = d.rootTp?.sells?.unit_price || null, tpBuy = d.rootTp?.buys?.unit_price || null;
      const tpPrice = mode === 'buy' ? (tpBuy || tpSell) : (tpSell || tpBuy);
      const diff = tpPrice ? tpPrice - d.craftFull : null;
      const buyList = [...sum.buy.entries()].map(([id, n]) => ({ id, n, item: items.get(id), unit: d.price(id) })).sort((a, b) => b.unit * b.n - a.unit * a.n);
      const untr = [...sum.untradable.entries()].map(([id, n]) => ({ id, n, item: items.get(id) }));
      const curr = [...sum.currencies.entries()];
      const chartChoices = [...(tpPrice ? [{ id: entry.id, item: entry.item }] : []), ...buyList.slice(0, 12)];
      if (!chartChoices.some((c) => c.id === chartId)) chartId = chartChoices[0]?.id || null;
      const goal = isGoal(entry.id);
      const done = stepsDone(entry.id);
      const steps = d.steps;
      const nDone = steps.filter((s) => done.has(s.key)).length;
      // Collections : celles de l'arbre + les collections liées
      const treeAch = new Map(); const walkA = (n) => { if (n.kind === 'achievement') treeAch.set(n.id, n); n.children.forEach(walkA); }; walkA(d.full);
      const collIds = [...new Set([...treeAch.keys(), ...d.related])].filter((id) => d.achDefs.has(id));
      const collState = (id) => {
        const a = d.achDefs.get(id), p = d.ach.get(id);
        const max = a.tiers?.length ? a.tiers[a.tiers.length - 1].count : (a.bits || []).length || 1;
        const cur = p?.done ? max : Math.min(p?.current ?? (p?.bits?.length || 0), max);
        return { a, p, max, cur, done: !!p?.done };
      };
      const collLeft = collIds.filter((id) => !collState(id).done);
      const hasProg = has('progression');

      const actionBadge = (n) => ({
        buy: `<span class="badge" title="${esc(t('armory.buyTitle'))}">${esc(t('armory.act.buy'))}</span>`,
        craft: `<span class="badge">${ICON[n.recipe?.source] || ''} ${esc(t(`leg.kind.${n.recipe?.source || 'craft'}`, {}, t('armory.act.craft')))}</span>`,
        owned: `<span class="badge done">${esc(n.doneByAch ? t('leg.act.doneAch') : t('armory.act.owned'))}</span>`,
        untradable: `<span class="badge" style="color:var(--warn)">${esc(t('armory.act.untradable'))}</span>`,
        obtain: `<span class="badge" style="color:var(--warn)">${esc(t('armory.act.obtain'))}</span>`,
      }[n.action] || '');
      const qty = (n) => {
        if (n.kind === 'currency' && n.id === COIN_CURRENCY) return '';
        const unit = n.kind === 'item' ? d.price(n.id) : null;
        return `<span class="qty">
          <span title="${esc(t('armory.col.need'))}">${fmtNumber(n.need)}</span>
          ${useInv && n.kind === 'item' ? `<span class="${n.rem === 0 ? 'done' : 'muted'}" title="${esc(t('armory.col.owned'))}">✔ ${fmtNumber(n.owned)}</span>` : ''}
          ${n.rem > 0 && n.action === 'buy' ? `<span title="${esc(t('armory.col.cost'))}">${coins(n.cost)}</span>` : ''}
          ${unit && n.action !== 'buy' ? `<span class="muted small" title="${esc(t('armory.col.unit'))}">@ ${coins(unit)}</span>` : ''}
        </span>`;
      };
      const renderNode = (n, depth = 0) => {
        const v = n.recipe?.source === 'vendor' && n.action === 'craft' ? `<span class="small muted"> · 🛒 ${vendorLine(vendorInfo(n.recipe.vendor))}</span>` : '';
        const head = `${nodeName(d, n)} ${actionBadge(n)} ${qty(n)}${v}`;
        if (!n.children.length) return `<div class="leaf">${head}</div>`;
        return `<details ${depth < 1 && n.action === 'craft' ? 'open' : ''}><summary>${head}</summary>${n.children.map((c) => renderNode(c, depth + 1)).join('')}</details>`;
      };
      // Comment obtenir un objectif de collection : première étape de sa propre recette
      const howBit = (c) => {
        if (c.rem === 0) return '';
        if (c.kind === 'bit') return '';
        const r = c.recipe;
        if (c.action === 'buy') return `${esc(t('armory.act.buy'))} ${coins(c.cost)}`;
        if (!r) return c.action === 'untradable' ? esc(t('leg.how.special')) : '';
        if (r.source === 'vendor') return `🛒 ${vendorLine(vendorInfo(r.vendor))}`;
        return `${ICON[r.source] || ''} ${esc(t(`leg.kind.${r.source}`, {}, r.source))}`;
      };
      const achCard = (id) => {
        const { a, max, cur, done: dn } = collState(id);
        const node = treeAch.get(id);
        const bits = node ? node.children : [];
        const inTree = !!node;
        const bitRows = (a.bits || []).map((b, i) => {
          const c = bits[i];
          const ok = dn || (d.ach.get(id)?.bits || []).includes(i);
          const label = b.type === 'Item' ? itemLabel(items.get(b.id) || { name: b.text || `#${b.id}` }) : b.type === 'Skin' ? `👕 ${esc(d.skinDefs.get(b.id)?.name || b.text || `#${b.id}`)}` : `🎯 ${esc(b.text || '—')}`;
          const how = c && !ok ? howBit(c) : '';
          return `<li class="${ok ? 'done' : ''}"><span class="leg-check">${ok ? '✔' : ''}</span><span>${label}${b.type !== 'Text' && b.text ? ` <span class="small muted">— ${esc(b.text)}</span>` : ''}${how ? ` <span class="small leg-how">${how}</span>` : ''}</span></li>`;
        }).join('');
        return `<details class="leg-ach ${dn ? 'done' : ''}" ${!dn && inTree && collLeft[0] === id ? 'open' : ''}>
          <summary><span class="leg-check">${dn ? '✔' : ''}</span><b>${esc(a.name)}</b>
            <span class="small muted">${hasProg ? `${cur}/${max}` : `${max}`}</span>
            <span class="leg-prog"><span style="width:${max ? (cur / max) * 100 : 0}%"></span></span></summary>
          <div class="leg-ach-body">
            ${a.description ? `<p class="small muted">${esc(a.description.replace(/<[^>]+>/g, '').replace(/\s+/g, ' '))}</p>` : ''}
            ${a.requirement ? `<p class="small"><b>${esc(t('leg.coll.goal'))}</b> ${esc(a.requirement.replace(/\s+/g, ' '))}</p>` : ''}
            ${bitRows ? `<ul class="leg-bits wide">${bitRows}</ul>` : ''}
          </div></details>`;
      };
      const reqRows = d.reqs.map((q) => {
        if (q.kind === 'achievement') {
          const a = d.achDefs.get(q.id); const ok = !!d.ach.get(q.id)?.done;
          return `<li class="${ok ? 'done' : ''}"><span class="leg-check">${ok ? '✔' : ''}</span>🏆 ${esc(t('leg.req.ach'))} <b>${esc(a?.name || `#${q.id}`)}</b>${a?.requirement ? ` <span class="small muted">— ${esc(a.requirement.replace(/\s+/g, ' '))}</span>` : ''}</li>`;
        }
        const it = items.get(q.id); const rid = it?.details?.recipe_id; const learned = rid && d.unlocks.recipes ? d.unlocks.recipes.has(rid) : null;
        return `<li class="${learned ? 'done' : ''}"><span class="leg-check">${learned ? '✔' : ''}</span>📜 ${esc(t('leg.req.recipe'))} ${itemLabel(it || { name: `#${q.id}` })}${learned === null ? '' : learned ? '' : ` <span class="small" style="color:var(--warn)">${esc(t('leg.req.notLearned'))}</span>`}</li>`;
      }).join('');

      detail.innerHTML = `
        <div class="stack">
          <div class="card row leg-head">
            <img class="icon lg" src="${esc(entry.item.icon)}" alt="">
            <div style="flex:1;min-width:200px"><h2 style="margin:0" class="r-${entry.item.rarity}">${esc(entry.item.name)}</h2>
              <div class="small muted">${esc(t(`armory.cat.${entry.cat}`))}${entry.sub && SUBS[entry.cat] ? ` · ${esc(t(`leg.sub.${entry.cat}.${entry.sub}`))}` : ''}${entry.src ? ` · ${esc(t(`leg.src.${entry.src}`))}` : ''}${entry.weight ? ` · ${esc(t(`armory.weight.${entry.weight}`))}` : ''}${entry.owned ? ` · ✔ ${esc(t('armory.ownedTitle'))} ${entry.owned}/${entry.max}` : ''}</div></div>
            <div class="row">
              <button class="btn ${goal ? 'primary' : ''}" id="ar-goal">${goal ? '★' : '☆'} ${esc(t(goal ? 'leg.goal.on' : 'leg.goal.add'))}</button>
              <select class="input" id="ar-mode">
                <option value="sell" ${mode === 'sell' ? 'selected' : ''}>${esc(t('armory.mode.sell'))}</option>
                <option value="buy" ${mode === 'buy' ? 'selected' : ''}>${esc(t('armory.mode.buy'))}</option>
              </select>
              <label class="small"><input type="checkbox" id="ar-inv" ${state.get('useInventory') ? 'checked' : ''} ${has('inventories') ? '' : 'disabled'}> ${esc(t('armory.useInv'))}</label>
              <button class="btn" id="ar-refresh" title="${esc(t('leg.live'))}">⟳ ${esc(t('armory.refreshPrices'))}</button>
            </div>
          </div>
          <div class="kpis leg-kpis">
            <div class="card kpi"><div class="l">${esc(t('leg.kpi.tp'))}</div><div class="v">${tpPrice ? coins(tpPrice) : '—'}</div><div class="small muted">${esc(tpPrice ? t(`armory.mode.${mode}`) : t('leg.kpi.notTradable'))}</div></div>
            <div class="card kpi"><div class="l">${esc(t('leg.kpi.craft'))}</div><div class="v">${coins(d.craftFull)}</div><div class="small muted">${esc(t('leg.kpi.craftHint'))}</div></div>
            ${diff != null ? `<div class="card kpi leg-verdict ${diff > 0 ? 'craft' : 'buy'}"><div class="l">${esc(t('leg.kpi.diff'))}</div><div class="v">${coins(Math.abs(diff))}</div><div class="small">${esc(t(diff > 0 ? 'leg.verdict.craft' : 'leg.verdict.buy'))}</div></div>` : ''}
            ${useInv ? `<div class="card kpi"><div class="l">${esc(t('armory.kpi.remaining'))}</div><div class="v">${coins(d.remaining)}</div><div class="progress" style="margin-top:6px"><div style="width:${pct}%"></div></div><div class="small muted">${esc(t('leg.kpi.gathered', { p: pct.toFixed(0) }))}</div></div>` : ''}
            ${collIds.length ? `<div class="card kpi"><div class="l">${esc(t('leg.kpi.coll'))}</div><div class="v">${hasProg ? `${collIds.length - collLeft.length}/${collIds.length}` : collIds.length}</div><div class="small muted">${esc(hasProg ? t('leg.kpi.collAuto') : t('leg.kpi.collKey'))}</div></div>` : ''}
            <div class="card kpi"><div class="l">${esc(t('leg.kpi.steps'))}</div><div class="v">${nDone}/${steps.length}</div><div class="progress" style="margin-top:6px"><div style="width:${steps.length ? (nDone / steps.length) * 100 : 100}%"></div></div></div>
          </div>
          <div class="small muted">${esc(t('leg.liveNote', { when: new Date(d.at).toLocaleTimeString(getLang() === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }))}</div>
          ${!has('inventories') ? `<div class="notice small">${esc(t('armory.noKeyNote'))}</div>` : ''}
          <div class="tabs" id="ar-tabs">
            ${['summary', 'guide', 'shop', 'tree', 'chart'].map((k) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${esc(t(`leg.tab.${k}`))}</button>`).join('')}
          </div>

          <div data-pane="summary" ${tab === 'summary' ? '' : 'hidden'}>
            <div class="card">
              <h2>${esc(t('leg.left.title'))}</h2>
              <ul class="leg-left">
                ${d.reqs.length ? `<li><b>${esc(t('leg.left.reqs', { n: d.reqs.length }))}</b></li>` : ''}
                ${collIds.length ? (hasProg ? (collLeft.length ? `<li><b>${esc(t('leg.left.ach', { n: collLeft.length }))}</b> : ${collLeft.slice(0, 6).map((id) => esc(d.achDefs.get(id).name)).join(' · ')}${collLeft.length > 6 ? ' …' : ''}</li>` : `<li class="done">✔ ${esc(t('leg.left.achDone'))}</li>`) : `<li>${esc(t('leg.left.achCount', { n: collIds.length }))}</li>`) : ''}
                ${buyList.length ? `<li><b>${esc(t('leg.left.buy', { n: buyList.length }))}</b> — ${coins(buyList.reduce((s, b) => s + (b.unit || 0) * b.n, 0))}</li>` : ''}
                ${sum.coinsFromRecipes ? `<li><b>${esc(t('leg.left.coins'))}</b> — ${coins(sum.coinsFromRecipes)}</li>` : ''}
                ${curr.map(([id, n]) => { const c = currencyMap.get(id); return `<li>${c?.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''} ${fmtNumber(n)} × ${esc(c?.name || `#${id}`)}</li>`; }).join('')}
                ${untr.slice(0, 12).map((u) => `<li>${itemLabel(u.item || { name: `#${u.id}` }, u.n)} <span class="small muted">(${esc(t('armory.act.untradable'))})</span></li>`).join('')}
                ${sum.obtain.filter((o) => o.kind === 'label').map((o) => `<li>🎯 ${esc(tr(o.label))} ${o.source ? `<span class="small muted">(${esc(tr(o.source))})</span>` : ''}</li>`).join('')}
                ${steps.length ? `<li><b>${esc(t('leg.left.craft', { n: steps.length - nDone }))}</b></li>` : ''}
                ${!collLeft.length && !buyList.length && !untr.length && !curr.length && !steps.length ? `<li class="done">✔ ${esc(t('leg.left.nothing'))}</li>` : ''}
              </ul>
              <p class="small muted" style="margin-top:8px">${esc(t('leg.left.hint'))}</p>
            </div>
          </div>

          <div data-pane="guide" ${tab === 'guide' ? '' : 'hidden'}>
            ${d.reqs.length ? `<div class="card"><h2>1 · ${esc(t('leg.guide.reqs'))}</h2><ul class="leg-bits">${reqRows}</ul></div>` : ''}
            <div class="card">
              <div class="row"><h2 style="margin:0;flex:1">${d.reqs.length ? 2 : 1} · ${esc(t('leg.guide.ach'))}</h2>
                ${collIds.length && !hasProg ? `<span class="small muted">${esc(t('leg.kpi.collKey'))}</span>` : ''}</div>
              ${collIds.length ? `<div class="stack" style="gap:6px;margin-top:8px">${collIds.map(achCard).join('')}</div>` : `<p class="small muted">${esc(t('leg.guide.noAch'))}</p>`}
            </div>
            <div class="card">
              <div class="row"><h2 style="margin:0;flex:1">${d.reqs.length ? 3 : 2} · ${esc(t('leg.guide.craft'))} <span class="small muted">(${nDone}/${steps.length})</span></h2>
                <label class="small"><input type="checkbox" id="ar-hide-done" ${hideDoneSteps ? 'checked' : ''}> ${esc(t('leg.step.hideDone'))}</label></div>
              ${buyList.length ? `<p class="small">🛒 ${esc(t('leg.step.buyFirst', { n: buyList.length }))}</p>` : ''}
              <ol class="leg-steps">
                ${steps.map((s) => { const ok = done.has(s.key); return `<li class="leg-step ${ok ? 'done' : ''}" ${ok && hideDoneSteps ? 'hidden' : ''}><label><input type="checkbox" data-step="${esc(s.key)}" ${ok ? 'checked' : ''}><div>${stepHtml(d, s)}</div></label></li>`; }).join('')}
                ${!steps.length ? `<li class="done">✔ ${esc(t('leg.left.nothing'))}</li>` : ''}
              </ol>
              <p class="small muted">${esc(t('leg.guide.craftNote'))}</p>
            </div>
          </div>

          <div data-pane="shop" ${tab === 'shop' ? '' : 'hidden'}>
            <div class="card">
              <div class="row"><h2 style="margin:0;flex:1">${esc(t('armory.shopping'))}</h2><button class="btn" id="ar-copy">📋 ${esc(t('armory.copyList'))}</button></div>
              ${buyList.length ? `<table class="data"><thead><tr><th>${esc(t('armory.col.item'))}</th><th class="num">${esc(t('armory.col.qty'))}</th><th class="num">${esc(t('armory.col.unit'))}</th><th class="num">${esc(t('armory.col.cost'))}</th><th></th></tr></thead><tbody>
                ${buyList.map((b) => `<tr><td>${itemLabel(b.item || { name: `#${b.id}` })}</td><td class="num">${fmtNumber(b.n)}</td><td class="num">${coins(b.unit)}</td><td class="num">${coins(b.unit * b.n)}</td><td><button class="btn small" data-chart="${b.id}" title="${esc(t('leg.tab.chart'))}">📈</button></td></tr>`).join('')}
              </tbody></table>` : `<div class="small muted">${esc(t('armory.nothingToBuy'))}</div>`}
            </div>
            ${(untr.length || curr.length || sum.coinsFromRecipes) ? `
            <div class="card">
              <h2>${esc(t('armory.nonTradable'))}</h2>
              <table class="data"><tbody>
                ${sum.coinsFromRecipes ? `<tr><td>${esc(t('leg.left.coins'))}</td><td class="num">${coins(sum.coinsFromRecipes)}</td></tr>` : ''}
                ${curr.map(([id, n]) => { const c = currencyMap.get(id); return `<tr><td>${c?.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''} ${esc(c?.name || `#${id}`)}</td><td class="num">${fmtNumber(n)}</td></tr>`; }).join('')}
                ${untr.map((u) => `<tr><td>${itemLabel(u.item || { name: `#${u.id}` })}${u.item?.description ? `<div class="small muted">${esc(u.item.description.replace(/<[^>]+>/g, '').slice(0, 160))}</div>` : ''}</td><td class="num">${fmtNumber(u.n)}</td></tr>`).join('')}
              </tbody></table>
            </div>` : ''}
          </div>

          <div data-pane="tree" ${tab === 'tree' ? '' : 'hidden'}>
            <div class="card">
              <h2>${esc(t('armory.tree'))}</h2>
              <div class="small muted" style="margin-bottom:8px">${esc(t('leg.treeHint'))}</div>
              <div class="tree">${renderNode(tree)}</div>
            </div>
          </div>

          <div data-pane="chart" ${tab === 'chart' ? '' : 'hidden'}>
            <div class="card">
              <div class="row"><h2 style="margin:0;flex:1">${esc(t('leg.chart.title'))}</h2>
                ${chartChoices.length ? `<select class="input" id="ar-chart-item">${chartChoices.map((c) => `<option value="${c.id}" ${c.id === chartId ? 'selected' : ''}>${esc(c.item?.name || `#${c.id}`)}</option>`).join('')}</select>` : ''}</div>
              <div id="ar-chart" style="margin-top:8px">${chartChoices.length ? loading() : `<div class="small muted">${esc(t('leg.chart.none'))}</div>`}</div>
              <p class="small muted">${esc(t('leg.chart.note'))}</p>
            </div>
          </div>
          <div class="small muted">${d.bundled ? esc(t('leg.source', { at: bundleInfo()?.at || '' })) : ''} ${syncNote('/v2/commerce/prices')}</div>
        </div>`;

      const q = (s) => detail.querySelector(s);
      const drawChart = async () => {
        if (!chartId || tab !== 'chart') return;
        const el = q('#ar-chart'); if (!el) return;
        el.innerHTML = loading();
        try {
          const h = [...await TP.history(chartId, 30)];
          if (!el.isConnected) return;
          const live = d.priceMap.get(chartId);
          if (live) h.push({ date: new Date().toISOString(), sell: live.sells?.unit_price || null, buy: live.buys?.unit_price || null, sold: null });
          priceChart(el, h, { sell: t('tp.col.sell'), buy: t('tp.col.buy'), sold: t('tp.sold'), lang: getLang(), title: t('leg.chart.title'), empty: t('tp.noHistory') });
        } catch (e) { if (el.isConnected) el.innerHTML = `<div class="notice warn small">${esc(t('tp.historyError'))} (${esc(e.message)})</div>`; }
      };
      const setTab = (k) => {
        tab = k;
        detail.querySelectorAll('#ar-tabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === k));
        detail.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== k; });
        if (k === 'chart') drawChart();
      };
      q('#ar-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
      q('#ar-chart-item')?.addEventListener('change', (e) => { chartId = Number(e.target.value); drawChart(); });
      detail.querySelectorAll('[data-chart]').forEach((b) => b.addEventListener('click', () => { chartId = Number(b.dataset.chart); setTab('chart'); const s = q('#ar-chart-item'); if (s) s.value = String(chartId); }));
      detail.querySelectorAll('[data-step]').forEach((c) => c.addEventListener('change', () => { setStep(entry.id, c.dataset.step, c.checked); renderDetail(d); }));
      q('#ar-hide-done')?.addEventListener('change', (e) => { hideDoneSteps = e.target.checked; state.set('legHideDone', hideDoneSteps); renderDetail(d); });
      q('#ar-mode').addEventListener('change', (e) => { state.set('priceMode', e.target.value); showDetail(entry); });
      q('#ar-inv').addEventListener('change', (e) => { state.set('useInventory', e.target.checked); showDetail(entry); });
      q('#ar-refresh').addEventListener('click', () => { inventoryCache = null; unlockCache = null; showDetail(entry, { forcePrices: true }); });
      q('#ar-goal').addEventListener('click', () => { toggleGoal(entry.id); root.querySelector('#lg-goal-n').textContent = goals().length || ''; renderList(); renderDetail(d); });
      q('#ar-copy')?.addEventListener('click', () => {
        const lines = buyList.map((b) => `${b.n} × ${b.item?.name || `#${b.id}`}`);
        copyWithToast(lines.join('\n') || '-', `${lines.length} ${t('armory.lines')}`);
      });
      if (tab === 'chart') drawChart();
    }

    if (selected && byId.get(selected)?.cat === f.cat) showDetail(byId.get(selected));
  }

  // ============================================================ tableau de bord (LEG-08)
  async function renderDashboard() {
    const ids = goals();
    if (!ids.length) {
      body.innerHTML = `<div class="notice">${esc(t('leg.dash.empty'))}</div>`;
      return;
    }
    body.innerHTML = loading(t('leg.dash.loading'));
    try {
      const inv = await getInventory();
      const stock = inv ? new Map(inv.stock) : null; // stock partagé : un objet possédé n'est compté qu'une fois
      const rows = [];
      for (const id of ids) rows.push({ entry: byId.get(id), d: await analyze(byId.get(id), { stock }) });
      if (view !== 'dash' || !body.isConnected) return;
      const merged = new Map();
      let totalLeft = 0, totalFull = 0;
      rows.forEach(({ d }) => {
        totalLeft += d.remaining; totalFull += d.craftFull;
        d.sum.buy.forEach((n, id) => { const m = merged.get(id) || { n: 0, item: d.items.get(id), unit: d.price(id) }; m.n += n; merged.set(id, m); });
      });
      const mergedList = [...merged.entries()].map(([id, m]) => ({ id, ...m })).sort((a, b) => b.unit * b.n - a.unit * a.n);
      const collLeftOf = (d) => {
        const ids2 = new Set(d.related); const w = (n) => { if (n.kind === 'achievement') ids2.add(n.id); n.children.forEach(w); }; w(d.full);
        return [...ids2].filter((id) => d.achDefs.has(id) && !d.ach.get(id)?.done);
      };
      const achLeft = rows.reduce((s, r) => s + collLeftOf(r.d).length, 0);
      body.innerHTML = `
        <div class="stack">
          <p class="muted" style="margin:0">${esc(t('leg.dash.intro'))}</p>
          <div class="kpis leg-kpis">
            <div class="card kpi"><div class="l">${esc(t('leg.dash.goals'))}</div><div class="v">${rows.length}</div></div>
            <div class="card kpi"><div class="l">${esc(inv ? t('armory.kpi.remaining') : t('leg.kpi.craft'))}</div><div class="v">${coins(inv ? totalLeft : totalFull)}</div>${inv && totalFull ? `<div class="progress" style="margin-top:6px"><div style="width:${Math.max(0, Math.min(100, (1 - totalLeft / totalFull) * 100))}%"></div></div>` : ''}</div>
            <div class="card kpi"><div class="l">${esc(t('leg.dash.achLeft'))}</div><div class="v">${has('progression') ? achLeft : '—'}</div></div>
            <div class="card kpi"><div class="l">${esc(t('armory.kpi.toBuy'))}</div><div class="v">${mergedList.length}</div></div>
          </div>
          ${!inv ? `<div class="notice small">${esc(t('armory.noKeyNote'))}</div>` : ''}
          <div class="leg-dash">
            ${rows.map(({ entry, d }) => {
              const left = collLeftOf(d);
              const pct = d.craftFull ? Math.max(0, Math.min(100, (1 - d.remaining / d.craftFull) * 100)) : 0;
              const done = stepsDone(entry.id);
              const nextSteps = d.steps.filter((s) => !done.has(s.key)).slice(0, 3);
              const curr = [...d.sum.currencies.entries()];
              return `<div class="card leg-goal-card">
                <div class="row"><img class="icon lg" src="${esc(entry.item.icon)}" alt=""><div style="flex:1"><b class="r-${entry.item.rarity}">${esc(entry.item.name)}</b>
                  <div class="small muted">${esc(t(`armory.cat.${entry.cat}`))}${entry.owned ? ` · ✔ ${esc(t('armory.ownedTitle'))}` : ''}</div></div>
                  <button class="btn small" data-open="${entry.id}">${esc(t('leg.dash.open'))}</button><button class="btn small" data-unpin="${entry.id}" title="${esc(t('leg.goal.remove'))}">✕</button></div>
                <div class="row small" style="justify-content:space-between;margin-top:8px"><span>${esc(inv ? t('armory.kpi.remaining') : t('leg.kpi.craft'))}</span><b>${coins(inv ? d.remaining : d.craftFull)}</b></div>
                ${inv ? `<div class="progress" style="margin:4px 0 8px"><div style="width:${pct}%"></div></div>` : ''}
                <ul class="leg-left small">
                  ${has('progression') ? (left.length ? `<li><b>${esc(t('leg.left.ach', { n: left.length }))}</b> : ${left.slice(0, 3).map((id) => esc(d.achDefs.get(id).name)).join(' · ')}${left.length > 3 ? ' …' : ''}</li>` : '') : ''}
                  ${d.sum.buy.size ? `<li>${esc(t('leg.left.buy', { n: d.sum.buy.size }))}</li>` : ''}
                  ${curr.map(([id, n]) => { const c = d.currencyMap.get(id); return `<li>${fmtNumber(n)} × ${esc(c?.name || `#${id}`)}</li>`; }).join('')}
                  ${nextSteps.length ? `<li><b>${esc(t('leg.dash.next'))}</b><ol>${nextSteps.map((s) => `<li>${ICON[s.recipe?.source] || '🔨'} ${esc(plainName(d, s.node))}</li>`).join('')}</ol></li>` : ''}
                </ul>
              </div>`;
            }).join('')}
          </div>
          <div class="card">
            <div class="row"><h2 style="margin:0;flex:1">${esc(t('leg.dash.shopping'))}</h2><button class="btn" id="lg-copy">📋 ${esc(t('armory.copyList'))}</button></div>
            ${mergedList.length ? `<table class="data"><thead><tr><th>${esc(t('armory.col.item'))}</th><th class="num">${esc(t('armory.col.qty'))}</th><th class="num">${esc(t('armory.col.unit'))}</th><th class="num">${esc(t('armory.col.cost'))}</th></tr></thead><tbody>
              ${mergedList.map((b) => `<tr><td>${itemLabel(b.item || { name: `#${b.id}` })}</td><td class="num">${fmtNumber(b.n)}</td><td class="num">${coins(b.unit)}</td><td class="num">${coins((b.unit || 0) * b.n)}</td></tr>`).join('')}
            </tbody></table>` : `<div class="small muted">${esc(t('armory.nothingToBuy'))}</div>`}
          </div>
        </div>`;
      body.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
        const e = byId.get(Number(b.dataset.open));
        selected = e.id; f.cat = e.cat; f.sub = 'all'; f.src = 'all'; f.weight = 'all'; f.q = '';
        view = 'catalog'; state.set('legView', view); renderView();
      }));
      body.querySelectorAll('[data-unpin]').forEach((b) => b.addEventListener('click', () => { toggleGoal(Number(b.dataset.unpin)); renderView(); }));
      body.querySelector('#lg-copy').addEventListener('click', () => {
        const lines = mergedList.map((b) => `${b.n} × ${b.item?.name || `#${b.id}`}`);
        copyWithToast(lines.join('\n') || '-', `${lines.length} ${t('armory.lines')}`);
      });
    } catch (e) { body.innerHTML = errorBox(e); }
  }

  renderView();
  return () => { clearInterval(timer); timer = null; };
}
