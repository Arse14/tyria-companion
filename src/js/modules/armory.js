// Armurerie légendaire (CDCF « Légendaires & Montures » LEG-01 à LEG-08, reprend ARM-01 à ARM-06).
//
//  - LEG-01 catalogue par sous-menus : armes (Gen 1 / 2 / 3 / récentes), armures (JcE [raids, histoire,
//    obsidienne] / McM / JcJ, par poids), bijoux, dos, runes, cachets, reliques ;
//  - LEG-02 comparaison en direct « acheter au comptoir » / « fabriquer » (prix /v2/commerce/prices,
//    rafraîchis toutes les 2 minutes tant que la fiche est ouverte) ;
//  - LEG-03 courbe des prix sur 30 jours (DataWars2) de la légendaire ou de ses composants ;
//  - LEG-04 croisement banque / matériaux / sacs avec la recette (reste à acquérir) ;
//  - LEG-05 étapes de collection cochées automatiquement (/v2/account/achievements) ;
//  - LEG-06 guide pas à pas séparant « Succès & collections » et « Fabrication », liens Bus Magique / wiki ;
//  - LEG-07 (partiel) : chaque étape renvoie à son guide illustré (cartes, PNJ) ;
//  - LEG-08 tableau de bord « Ce qu'il reste » sur les légendaires choisies comme objectifs.

import * as state from '../state.js';
import * as api from '../api.js';
import * as TP from '../tp.js';
import { t, tr, getLang } from '../i18n.js';
import { esc, coins, fmtNumber, itemLabel, debounce } from '../util.js';
import { loading, errorBox, copyWithToast, syncNote, toast } from '../ui.js';
import { session, has } from '../session.js';
import { loadInventory } from '../inventory.js';
import { FORGE } from '../data/forge.js';
import { discover, expand, summarize, COIN_CURRENCY } from '../craft.js';
import { priceChart } from '../chart.js';
import { classifyLegendary, collectionsFor, guideFor, ACH_GUIDE, wikiFr, wikiEn } from '../data/legendary.js';

const CATS = ['weapon', 'armor', 'trinket', 'back', 'rune', 'sigil', 'relic'];
const SUBS = {
  weapon: ['all', 'gen1', 'gen2', 'gen3', 'recent'],
  armor: ['all', 'pve', 'wvw', 'pvp'],
  trinket: ['all', 'Accessory', 'Ring', 'Amulet'],
};
const ARMOR_SRC = ['all', 'raid', 'story', 'obsidian'];
const WEIGHTS = ['all', 'Light', 'Medium', 'Heavy'];
const LIVE_REFRESH = 120e3;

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

// ---------------------------------------------------------------- analyse d'une légendaire (LEG-02/04)
let inventoryCache = null;
async function getInventory(force = false) {
  if (!(state.get('useInventory') && session.status !== 'none' && has('inventories'))) return null;
  if (!inventoryCache || force) {
    try { inventoryCache = await loadInventory({ force }); } catch { toast(esc(t('armory.invError')), 'error'); inventoryCache = null; }
  }
  return inventoryCache;
}

const currenciesP = () => api.get('/v2/currencies', { params: { ids: 'all' } }).then((l) => new Map(l.map((c) => [c.id, c]))).catch(() => new Map());

async function analyze(entry, { forcePrices = false, stock = null, onProgress } = {}) {
  const items = await discover(entry.id, entry, onProgress);
  const allIds = [...items.keys()];
  const [priceMap, currencyMap] = await Promise.all([
    api.getMany('/v2/commerce/prices', allIds, { ttl: forcePrices ? 0 : api.TTL.PRICES, lang: false }).catch(() => new Map()),
    currenciesP(),
  ]);
  const inv = await getInventory();
  const mode = state.get('priceMode');
  const price = (id) => {
    const p = priceMap.get(id);
    if (!p) return null;
    return (mode === 'buy' ? (p.buys?.unit_price || p.sells?.unit_price) : (p.sells?.unit_price || p.buys?.unit_price)) || null;
  };
  const rootIng = { kind: 'item', id: entry.id, count: 1 };
  const full = expand({ stock: new Map(), price }, rootIng, 1);
  const useInv = !!inv;
  const invStock = stock || (inv ? new Map(inv.stock) : null);
  const tree = invStock ? expand({ stock: invStock, price }, rootIng, 1) : full;
  const sum = summarize(tree), sumFull = summarize(full);
  const craftFull = full.cost + sumFull.coinsFromRecipes;
  const remaining = tree.cost + sum.coinsFromRecipes;
  const rootTp = priceMap.get(entry.id);
  return { entry, items, tree, full, sum, sumFull, price, priceMap, currencyMap, useInv, mode, craftFull, remaining, rootTp, at: Date.now() };
}

// ---------------------------------------------------------------- collections (LEG-05)
async function loadCollections(entry) {
  const ids = collectionsFor(entry);
  if (!ids.length) return { list: [], withKey: has('progression') };
  const defs = await api.getMany('/v2/achievements', ids).catch(() => new Map());
  let prog = new Map();
  const withKey = has('progression');
  if (withKey) {
    try { (await api.account('/v2/account/achievements', { params: { ids: ids.join(',') }, lang: false })).forEach((p) => prog.set(p.id, p)); } catch { /* aucun succès commencé → 404 possible */ }
  }
  // Détail des objectifs (bits) : objets, apparences, miniatures
  const want = { Item: new Set(), Skin: new Set(), Minipet: new Set() };
  defs.forEach((a) => (a.bits || []).forEach((b) => { if (want[b.type] && b.id) want[b.type].add(b.id); }));
  const [itemsM, skinsM, minisM] = await Promise.all([
    want.Item.size ? api.items([...want.Item]).catch(() => new Map()) : new Map(),
    want.Skin.size ? api.getMany('/v2/skins', [...want.Skin]).catch(() => new Map()) : new Map(),
    want.Minipet.size ? api.getMany('/v2/minis', [...want.Minipet]).catch(() => new Map()) : new Map(),
  ]);
  const bitLabel = (b) => {
    const o = b.type === 'Item' ? itemsM.get(b.id) : b.type === 'Skin' ? skinsM.get(b.id) : b.type === 'Minipet' ? minisM.get(b.id) : null;
    return { text: o?.name || b.text || `${b.type} #${b.id ?? ''}`, icon: o?.icon || null, rarity: o?.rarity };
  };
  const list = ids.map((id) => {
    const a = defs.get(id);
    if (!a) return null;
    const p = prog.get(id);
    const bits = (a.bits || []).map((b, i) => ({ ...bitLabel(b), done: !!(p?.bits || []).includes(i) || !!p?.done }));
    const max = a.tiers?.length ? a.tiers[a.tiers.length - 1].count : bits.length || 1;
    const current = p?.done ? max : (p?.current ?? bits.filter((b) => b.done).length);
    return { id, name: a.name, req: a.requirement, desc: a.description, bits, done: !!p?.done, current: Math.min(current, max), max, guide: ACH_GUIDE[id] || null, rewards: a.rewards || [] };
  }).filter(Boolean);
  return { list, withKey };
}

// ---------------------------------------------------------------- étapes de fabrication (LEG-06)
function craftSteps(tree, items) {
  const steps = new Map();
  const walk = (n) => {
    if (n.action !== 'craft' || n.rem <= 0) return;
    n.children.forEach(walk);
    const k = n.kind === 'forge' ? `f:${n.key}` : `i:${n.id}`;
    const s = steps.get(k) || { n, count: 0, forge: n.recipe?.source === 'forge' };
    s.count += n.rem;
    steps.set(k, s);
  };
  walk(tree);
  return [...steps.values()].map((s) => ({ ...s, item: s.n.kind === 'item' ? items.get(s.n.id) : null }));
}

// ---------------------------------------------------------------- page
export async function mount(root) {
  root.innerHTML = loading(t('armory.loadingCatalog'));
  let catalog;
  try { catalog = await loadCatalog(); } catch (e) { root.innerHTML = errorBox(e); return; }
  const byId = new Map(catalog.map((x) => [x.id, x]));

  const f = { cat: 'weapon', sub: 'all', src: 'all', weight: 'all', q: '', onlyGoals: false };
  let view = state.get('legView') === 'dash' ? 'dash' : 'catalog';
  let selected = null;
  let timer = null;
  const goals = () => (state.get('legGoals') || []).filter((id) => byId.has(id));
  const isGoal = (id) => goals().includes(id);
  const toggleGoal = (id) => { const g = goals(); state.set('legGoals', g.includes(id) ? g.filter((x) => x !== id) : [...g, id]); };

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
    let current = null, tab = 'summary', chartId = null;

    async function showDetail(entry, { forcePrices = false, silent = false } = {}) {
      current = entry;
      clearInterval(timer);
      if (!silent) detail.innerHTML = loading(t('armory.loadingTree'));
      try {
        const [d, coll] = await Promise.all([
          analyze(entry, { forcePrices, onProgress: (n) => { if (!silent && current === entry) detail.innerHTML = loading(`${t('armory.loadingTree')} (${n})`); } }),
          loadCollections(entry).catch(() => ({ list: [], withKey: false })),
        ]);
        if (current !== entry || !detail.isConnected) return;
        renderDetail(d, coll);
        // LEG-02 : prix en direct tant que la fiche reste ouverte
        timer = setInterval(() => { if (current === entry && detail.isConnected && !document.hidden) showDetail(entry, { forcePrices: true, silent: true }); }, LIVE_REFRESH);
      } catch (e) {
        if (current === entry) detail.innerHTML = errorBox(e);
      }
    }

    function renderDetail(d, coll) {
      const { entry, items, tree, sum, full, currencyMap, useInv, mode } = d;
      const pct = useInv ? (d.craftFull > 0 ? Math.max(0, Math.min(100, (1 - d.remaining / d.craftFull) * 100)) : 100) : null;
      const tpSell = d.rootTp?.sells?.unit_price || null, tpBuy = d.rootTp?.buys?.unit_price || null;
      const tpPrice = mode === 'buy' ? (tpBuy || tpSell) : (tpSell || tpBuy);
      const diff = tpPrice ? tpPrice - d.craftFull : null;
      const collDone = coll.list.filter((a) => a.done).length;
      const buyList = [...sum.buy.entries()].map(([id, n]) => ({ id, n, item: items.get(id), unit: d.price(id) })).sort((a, b) => b.unit * b.n - a.unit * a.n);
      const untr = [...sum.untradable.entries()].map(([id, n]) => ({ id, n, item: items.get(id) }));
      const curr = [...sum.currencies.entries()];
      const chartChoices = [...(tpPrice ? [{ id: entry.id, item: entry.item }] : []), ...buyList.slice(0, 10)];
      if (!chartChoices.some((c) => c.id === chartId)) chartId = chartChoices[0]?.id || null;
      const goal = isGoal(entry.id);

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
      const achRow = (a) => `
        <details class="leg-ach ${a.done ? 'done' : ''}">
          <summary>
            <span class="leg-check">${a.done ? '✔' : ''}</span>
            <b>${esc(a.name)}</b>
            <span class="small muted">${coll.withKey ? `${a.current}/${a.max}` : ''}</span>
            <span class="leg-prog"><span style="width:${a.max ? (a.current / a.max) * 100 : 0}%"></span></span>
          </summary>
          <div class="leg-ach-body">
            ${a.req ? `<p class="small">${esc(a.req.replace(/\s+/g, ' '))}</p>` : ''}
            ${a.bits.length ? `<ul class="leg-bits">${a.bits.map((b) => `<li class="${b.done ? 'done' : ''}"><span class="leg-check">${b.done ? '✔' : ''}</span>${b.icon ? `<img class="icon" src="${esc(b.icon)}" alt="" loading="lazy">` : ''}<span class="${b.rarity ? `r-${b.rarity}` : ''}">${esc(b.text)}</span></li>`).join('')}</ul>` : ''}
            <div class="row" style="gap:6px;margin-top:6px">
              ${a.guide ? `<a class="btn" href="${esc(a.guide)}" target="_blank" rel="noopener">📖 ${esc(t('leg.guide.bus'))}</a>` : ''}
              <a class="btn" href="${esc(getLang() === 'en' ? wikiEn(a.name) : wikiFr(a.name))}" target="_blank" rel="noopener">🌐 ${esc(t('leg.guide.wiki'))}</a>
            </div>
          </div>
        </details>`;
      const steps = craftSteps(tree, items);
      const leftAch = coll.list.filter((a) => !a.done);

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
            ${coll.list.length ? `<div class="card kpi"><div class="l">${esc(t('leg.kpi.coll'))}</div><div class="v">${coll.withKey ? `${collDone}/${coll.list.length}` : coll.list.length}</div><div class="small muted">${esc(coll.withKey ? t('leg.kpi.collAuto') : t('leg.kpi.collKey'))}</div></div>` : ''}
          </div>
          <div class="small muted">${esc(t('leg.liveNote', { when: new Date(d.at).toLocaleTimeString(getLang() === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }))}</div>
          ${!has('inventories') ? `<div class="notice small">${esc(t('armory.noKeyNote'))}</div>` : ''}
          <div class="tabs" id="ar-tabs">
            ${['summary', 'guide', 'craft', 'chart'].map((k) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${esc(t(`leg.tab.${k}`))}</button>`).join('')}
          </div>

          <div data-pane="summary" ${tab === 'summary' ? '' : 'hidden'}>
            <div class="card">
              <h2>${esc(t('leg.left.title'))}</h2>
              <ul class="leg-left">
                ${leftAch.length ? `<li><b>${esc(t('leg.left.ach', { n: leftAch.length }))}</b> : ${leftAch.slice(0, 6).map((a) => esc(a.name)).join(' · ')}${leftAch.length > 6 ? ' …' : ''}</li>` : coll.list.length && coll.withKey ? `<li class="done">✔ ${esc(t('leg.left.achDone'))}</li>` : ''}
                ${buyList.length ? `<li><b>${esc(t('leg.left.buy', { n: buyList.length }))}</b> — ${coins(buyList.reduce((s, b) => s + (b.unit || 0) * b.n, 0))}</li>` : ''}
                ${sum.coinsFromRecipes ? `<li><b>${esc(t('leg.left.coins'))}</b> — ${coins(sum.coinsFromRecipes)}</li>` : ''}
                ${curr.map(([id, n]) => { const c = currencyMap.get(id); return `<li>${c?.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''} ${fmtNumber(n)} × ${esc(c?.name || `#${id}`)}</li>`; }).join('')}
                ${untr.map((u) => `<li>${itemLabel(u.item || { name: `#${u.id}` }, u.n)} <span class="small muted">(${esc(t('armory.act.untradable'))})</span></li>`).join('')}
                ${sum.obtain.map((o) => `<li>🎯 ${esc(o.label ? tr(o.label) : `#${o.id}`)} ${o.source ? `<span class="small muted">(${esc(tr(o.source))})</span>` : ''}</li>`).join('')}
                ${steps.length ? `<li><b>${esc(t('leg.left.craft', { n: steps.length }))}</b></li>` : ''}
                ${!leftAch.length && !buyList.length && !untr.length && !curr.length && !sum.obtain.length && !steps.length ? `<li class="done">✔ ${esc(t('leg.left.nothing'))}</li>` : ''}
              </ul>
              <div class="row" style="gap:6px;margin-top:8px">
                <a class="btn" href="${esc(guideFor(entry))}" target="_blank" rel="noopener">📖 ${esc(t('leg.guide.busMain'))}</a>
                <a class="btn" href="${esc(getLang() === 'en' ? wikiEn(entry.en?.name || entry.item.name) : wikiFr(entry.item.name))}" target="_blank" rel="noopener">🌐 ${esc(t('leg.guide.wiki'))}</a>
              </div>
            </div>
          </div>

          <div data-pane="guide" ${tab === 'guide' ? '' : 'hidden'}>
            <div class="card">
              <div class="row"><h2 style="margin:0;flex:1">1 · ${esc(t('leg.guide.ach'))}</h2>
                ${coll.list.length && !coll.withKey ? `<span class="small muted">${esc(t('leg.kpi.collKey'))}</span>` : ''}</div>
              ${coll.list.length ? `<div class="stack" style="gap:6px;margin-top:8px">${coll.list.map(achRow).join('')}</div>` : `<p class="small muted">${esc(t('leg.guide.noAch'))}</p>`}
            </div>
            <div class="card">
              <h2>2 · ${esc(t('leg.guide.craft'))}</h2>
              <ol class="leg-steps">
                ${buyList.length ? `<li>${esc(t('leg.step.buy', { n: buyList.length }))} <span class="small muted">(${esc(t('leg.tab.craft'))})</span></li>` : ''}
                ${[...curr.map(([id, n]) => { const c = currencyMap.get(id); return `${fmtNumber(n)} × ${c?.name || `#${id}`}`; }), ...untr.map((u) => `${fmtNumber(u.n)} × ${u.item?.name || `#${u.id}`}`)].length
                  ? `<li>${esc(t('leg.step.gather'))} ${esc([...curr.map(([id, n]) => { const c = currencyMap.get(id); return `${fmtNumber(n)} × ${c?.name || `#${id}`}`; }), ...untr.map((u) => `${fmtNumber(u.n)} × ${u.item?.name || `#${u.id}`}`)].join(', '))}</li>` : ''}
                ${sum.obtain.map((o) => `<li>🎯 ${esc(o.label ? tr(o.label) : `#${o.id}`)}${o.source ? ` — ${esc(tr(o.source))}` : ''}</li>`).join('')}
                ${steps.map((s) => `<li>${esc(s.forge ? t('leg.step.forge') : t('leg.step.craft'))} ${s.item ? itemLabel(s.item, s.count) : `${fmtNumber(s.count)} × 🔮 ${esc(tr(FORGE[s.n.key]?.name || { fr: s.n.key, en: s.n.key }))}`}</li>`).join('')}
                ${!steps.length && !buyList.length ? `<li class="done">✔ ${esc(t('leg.left.nothing'))}</li>` : ''}
              </ol>
              <p class="small muted">${esc(t('leg.guide.craftNote'))}</p>
            </div>
          </div>

          <div data-pane="craft" ${tab === 'craft' ? '' : 'hidden'}>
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
              ${buyList.length ? `<table class="data"><thead><tr><th>${esc(t('armory.col.item'))}</th><th class="num">${esc(t('armory.col.qty'))}</th><th class="num">${esc(t('armory.col.unit'))}</th><th class="num">${esc(t('armory.col.cost'))}</th><th></th></tr></thead><tbody>
                ${buyList.map((b) => `<tr><td>${itemLabel(b.item || { name: `#${b.id}` })}</td><td class="num">${fmtNumber(b.n)}</td><td class="num">${coins(b.unit)}</td><td class="num">${coins(b.unit * b.n)}</td><td><button class="btn small" data-chart="${b.id}" title="${esc(t('leg.tab.chart'))}">📈</button></td></tr>`).join('')}
              </tbody></table>` : `<div class="small muted">${esc(t('armory.nothingToBuy'))}</div>`}
            </div>
            <div class="card">
              <h2>${esc(t('armory.tree'))}</h2>
              <div class="small muted" style="margin-bottom:8px">${esc(t('armory.treeHint'))}</div>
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
          <div class="small">${syncNote('/v2/commerce/prices')}</div>
        </div>`;

      const q = (s) => detail.querySelector(s);
      const drawChart = async () => {
        if (!chartId || tab !== 'chart') return;
        const el = q('#ar-chart'); if (!el) return;
        el.innerHTML = loading();
        try {
          const h = await TP.history(chartId, 30);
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
      q('#ar-mode').addEventListener('change', (e) => { state.set('priceMode', e.target.value); showDetail(entry); });
      q('#ar-inv').addEventListener('change', (e) => { state.set('useInventory', e.target.checked); showDetail(entry); });
      q('#ar-refresh').addEventListener('click', () => { inventoryCache = null; showDetail(entry, { forcePrices: true }); });
      q('#ar-goal').addEventListener('click', () => { toggleGoal(entry.id); root.querySelector('#lg-goal-n').textContent = goals().length || ''; renderList(); renderDetail(d, coll); });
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
      for (const id of ids) {
        const entry = byId.get(id);
        const [d, coll] = await Promise.all([analyze(entry, { stock }), loadCollections(entry).catch(() => ({ list: [], withKey: false }))]);
        rows.push({ entry, d, coll });
      }
      if (view !== 'dash' || !body.isConnected) return;
      const merged = new Map();
      let totalLeft = 0, totalFull = 0;
      rows.forEach(({ d }) => {
        totalLeft += d.remaining; totalFull += d.craftFull;
        d.sum.buy.forEach((n, id) => { const m = merged.get(id) || { n: 0, item: d.items.get(id), unit: d.price(id) }; m.n += n; merged.set(id, m); });
      });
      const mergedList = [...merged.entries()].map(([id, m]) => ({ id, ...m })).sort((a, b) => b.unit * b.n - a.unit * a.n);
      const achLeft = rows.reduce((s, r) => s + r.coll.list.filter((a) => !a.done).length, 0);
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
            ${rows.map(({ entry, d, coll }) => {
              const left = coll.list.filter((a) => !a.done);
              const pct = d.craftFull ? Math.max(0, Math.min(100, (1 - d.remaining / d.craftFull) * 100)) : 0;
              const untr = [...d.sum.untradable.entries()];
              const curr = [...d.sum.currencies.entries()];
              return `<div class="card leg-goal-card">
                <div class="row"><img class="icon lg" src="${esc(entry.item.icon)}" alt=""><div style="flex:1"><b class="r-${entry.item.rarity}">${esc(entry.item.name)}</b>
                  <div class="small muted">${esc(t(`armory.cat.${entry.cat}`))}${entry.owned ? ` · ✔ ${esc(t('armory.ownedTitle'))}` : ''}</div></div>
                  <button class="btn small" data-open="${entry.id}">${esc(t('leg.dash.open'))}</button><button class="btn small" data-unpin="${entry.id}" title="${esc(t('leg.goal.remove'))}">✕</button></div>
                <div class="row small" style="justify-content:space-between;margin-top:8px"><span>${esc(inv ? t('armory.kpi.remaining') : t('leg.kpi.craft'))}</span><b>${coins(inv ? d.remaining : d.craftFull)}</b></div>
                ${inv ? `<div class="progress" style="margin:4px 0 8px"><div style="width:${pct}%"></div></div>` : ''}
                <ul class="leg-left small">
                  ${coll.list.length ? (coll.withKey ? (left.length ? `<li><b>${esc(t('leg.left.ach', { n: left.length }))}</b> : ${left.slice(0, 4).map((a) => `${esc(a.name)} <span class="muted">(${a.current}/${a.max})</span>`).join(' · ')}${left.length > 4 ? ' …' : ''}</li>` : `<li class="done">✔ ${esc(t('leg.left.achDone'))}</li>`) : `<li>${esc(t('leg.left.achCount', { n: coll.list.length }))}</li>`) : ''}
                  ${d.sum.buy.size ? `<li>${esc(t('leg.left.buy', { n: d.sum.buy.size }))}</li>` : ''}
                  ${curr.map(([id, n]) => { const c = d.currencyMap.get(id); return `<li>${fmtNumber(n)} × ${esc(c?.name || `#${id}`)}</li>`; }).join('')}
                  ${untr.slice(0, 5).map(([id, n]) => `<li>${itemLabel(d.items.get(id) || { name: `#${id}` }, n)}</li>`).join('')}
                  ${d.sum.obtain.map((o) => `<li>🎯 ${esc(o.label ? tr(o.label) : `#${o.id}`)}</li>`).join('')}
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
