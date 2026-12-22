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
import { discover, expand, summarize, craftSteps, requirements, vendorInfo, bundleInfo, recipeOf, COIN_CURRENCY } from '../craft.js';
import { priceChart } from '../chart.js';
import { classifyLegendary, collectionsFor, wikiFr, wikiEn } from '../data/legendary.js';
import { openSub, closeSub } from '../nav-back.js';
import { collState, collectionLayout, achCardHtml, orderHtml, bindGuide } from './armory-guide.js';
import { TIMEGATED } from '../data/leg-notes.js';
import { star } from '../favs.js';

// v0.98 — les objectifs portent un drapeau : l'étoile est désormais celle des Favoris
const FLAG = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 21V4"/><path class="flag" d="M5 4h13l-3 4.5 3 4.5H5z"/></svg>';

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
  // v0.92 — l'armurerie du compte part en parallèle du catalogue et des objets
  const ownedP = has('unlocks') && has('inventories') ? api.account('/v2/account/legendaryarmory', { lang: false }).catch(() => []) : Promise.resolve([]);
  const armory = await api.get('/v2/legendaryarmory', { params: { ids: 'all' }, lang: false });
  const ids = armory.map((a) => a.id);
  const [loc, en, mine] = await Promise.all([api.items(ids), api.getMany('/v2/items', ids, { langCode: 'en' }), ownedP]);
  const owned = new Map();
  (Array.isArray(mine) ? mine : []).forEach((o) => owned.set(o.id, o.count));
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
// v0.30.2 — portefeuille (permission wallet) : monnaies et or déjà possédés, pour « À obtenir hors comptoir »
let walletCache = null;
async function getWallet(force = false) {
  if (!(state.get('useInventory') && session.status !== 'none' && has('wallet'))) return null;
  if (!walletCache || force) {
    try { walletCache = new Map((await api.account('/v2/account/wallet', { lang: false, force })).map((w) => [w.id, w.value])); } catch { walletCache = null; }
  }
  return walletCache;
}
/**
 * Lignes « hors comptoir » avec ce que possède le compte :
 *  need = total demandé par la recette complète ; still = encore nécessaire une fois déduits les composants
 *  déjà fabriqués / possédés (arbre avec inventaire) ; have = inventaire ou portefeuille ; missing = ce qu'il reste à trouver.
 */
export function offCounterRows(d) {
  const { fullSum, sum, wallet, stockAll } = d;
  const rows = [];
  const coinNeed = fullSum.coinsFromRecipes || 0, coinStill = sum.coinsFromRecipes || 0;
  if (coinNeed || coinStill) {
    const have = wallet ? wallet.get(COIN_CURRENCY) || 0 : null;
    rows.push({ kind: 'coin', id: COIN_CURRENCY, need: coinNeed, still: coinStill, have, missing: have == null ? coinStill : Math.max(0, coinStill - have) });
  }
  new Set([...fullSum.currencies.keys(), ...sum.currencies.keys()]).forEach((id) => {
    const need = fullSum.currencies.get(id) || 0, still = sum.currencies.get(id) || 0;
    const have = wallet ? wallet.get(id) || 0 : null;
    rows.push({ kind: 'currency', id, need: Math.max(need, still), still, have, missing: have == null ? still : Math.max(0, still - have) });
  });
  new Set([...fullSum.untradable.keys(), ...sum.untradable.keys()]).forEach((id) => {
    const need = Math.max(fullSum.untradable.get(id) || 0, sum.untradable.get(id) || 0), still = sum.untradable.get(id) || 0;
    const have = stockAll ? Math.min(need, stockAll.get(id) || 0) : null;
    rows.push({ kind: 'item', id, need, still, have, missing: still });
  });
  rows.forEach((r) => { r.done = r.missing === 0; r.pct = r.need ? Math.max(0, Math.min(1, 1 - r.missing / r.need)) : 1; });
  return rows;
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
  // v0.92 — prérequis du jeu des collections (ex. « Aurora : éveil » avant « Aurora II ») : définitions et progression
  const pre = [...new Set([...achDefs.values()].flatMap((a) => a.prerequisites || []))].filter((id) => !achDefs.has(id));
  if (pre.length) { (await api.getMany('/v2/achievements', pre).catch(() => new Map())).forEach((a, id) => achDefs.set(id, a)); achIds.push(...pre.filter((id) => achDefs.has(id))); }
  const wallet = await getWallet();
  // v0.85 : noms anglais (résumés rédigés des collections, objets limités à 1 fabrication par jour)
  const [achEn, itemEn] = await Promise.all([
    achIds.length ? api.getMany('/v2/achievements', achIds, { langCode: 'en' }).catch(() => new Map()) : new Map(),
    api.getMany('/v2/items', [...items.keys()], { langCode: 'en' }).catch(() => new Map()),
  ]);
  let ach = new Map();
  if (achIds.length && has('progression')) {
    try { (await api.account('/v2/account/achievements', { params: { ids: achIds.join(',') }, lang: false })).forEach((p) => ach.set(p.id, p)); } catch { /* aucun commencé */ }
  }
  // Objets des collections (objectifs) : noms des objets absents de l'arbre
  const bitItemIds = [];
  achDefs.forEach((a) => (a.bits || []).forEach((b) => { if (b.type === 'Item' && b.id && !items.has(b.id)) bitItemIds.push(b.id); }));
  // v0.85 : objets des recettes de ces objectifs (chaîne « Comment l'obtenir » des collections hors de l'arbre)
  const more = new Set();
  const walkR = (kind, id, depth) => { const r = depth < 3 ? recipeOf(kind, id) : null; (r?.ingredients || []).forEach((c) => { if (c.kind === 'item' && !items.has(c.id)) more.add(c.id); if (c.kind === 'item' || c.kind === 'achievement') walkR(c.kind, c.id, depth + 1); }); };
  bitItemIds.forEach((id) => walkR('item', id, 0));
  const extra = [...new Set([...bitItemIds, ...more])];
  if (extra.length) (await api.items(extra).catch(() => new Map())).forEach((v, k) => items.set(k, v));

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
  const fullSum = summarize(full);
  return {
    entry, items, tree, full, sum, fullSum, wallet, achEn, itemEn, stockAll: inv ? inv.stock : null, price, priceMap, currencyMap, achDefs, skinDefs, ach, unlocks, useInv, mode,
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
    case 'achievement': head = t('leg.step.rewardX', { what, ach: esc(d.achDefs.get(n.children[0]?.id)?.name || '?') }) + (n.children[0]?.id ? ` <button type="button" class="lgx-link" data-goach="${n.children[0].id}">${esc(t('lgx.goAch'))}</button>` : ''); break;
    case 'collection': {
      const tot = n.children.length, ok = n.children.filter((c) => c.rem === 0).length;
      head = t('leg.step.collectionX', { what, ok, tot }); break;
    }
    case 'custom': head = t(r.custom === 'Salvage' ? 'leg.step.salvageX' : 'leg.step.customX', { what, kind: esc(r.custom || '') }); break;
    case 'unlock': head = t('leg.step.unlockX', { what }); break;
    default: head = t(r.rating ? 'leg.step.craftX' : 'leg.step.craftNoLvl', { what, disc: esc((r.disciplines || []).map((x) => t(`craft.${x}`, {}, x)).join(' / ') || t('leg.step.anyDisc')), lvl: r.rating });
  }
  const chance = (r.chance ? ` <span class="badge" title="${esc(t('leg.step.chanceT'))}">${esc(t('leg.step.chance'))}</span>` : '')
    + (n.kind === 'item' && TIMEGATED.has(d.itemEn?.get(n.id)?.name) ? ` <span class="badge warn" title="${esc(t('lgx.gate.t'))}">⏳ ${esc(t('lgx.gate.badge'))}</span>` : '');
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
  // v0.85 : retour depuis la carte (ou autre page) → la fiche ouverte juste avant se rouvre
  const last = state.get('legLast');
  if (last && byId.has(last.id) && Date.now() - last.at < 30 * 60e3) { selected = last.id; f.cat = byId.get(last.id).cat; }
  let timer = null;
  let keyOff = null;
  const pctCache = new Map(); // progression connue par légendaire (fiches déjà ouvertes)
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
    clearInterval(timer); timer = null; keyOff?.(); keyOff = null;
    if (view === 'dash') renderDashboard(); else renderCatalog();
  }
  root.querySelector('#lg-view').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]'); if (!b) return;
    view = b.dataset.view; state.set('legView', view); renderView();
  });

  // ============================================================ catalogue
  function renderCatalog() {
    body.innerHTML = `
      <div class="arv ${selected ? 'open' : ''}">
        <nav class="arv-rail" id="ar-cats" aria-label="${esc(t('armory.cats'))}"></nav>
        <div class="arv-main">
          <div class="arv-tools">
            <div class="segc" id="ar-subs"></div>
            <div class="segc" id="ar-src"></div>
            <div class="segc" id="ar-weight"></div>
            <span class="arv-grow"></span>
            <input class="input arv-q" id="ar-q" type="search" placeholder="${esc(t('armory.search'))}" autocomplete="off" value="${esc(f.q)}">
          </div>
          <div class="arv-meta">
            <span id="ar-count"></span>
            <label><input type="checkbox" id="ar-goals-first" ${state.get('legGoalsFirst') !== false ? 'checked' : ''}> ${esc(t('leg.goalsFirst'))}</label>
            <label><input type="checkbox" id="ar-hide-owned" ${state.get('legHideOwned') ? 'checked' : ''}> ${esc(t('leg.hideOwned'))}</label>
          </div>
          <div class="arv-grid" id="ar-list"></div>
        </div>
        <aside class="arv-drawer" id="ar-detail" ${selected ? '' : 'hidden'}></aside>
      </div>`;
    const $ = (s) => body.querySelector(s);
    const wrap = $('.arv');

    function filtered() {
      const qq = f.q.toLowerCase();
      const hideOwned = !!state.get('legHideOwned');
      const list = catalog.filter((x) => x.cat === f.cat
        && (f.sub === 'all' || x.sub === f.sub)
        && (f.cat !== 'armor' || f.sub !== 'pve' || f.src === 'all' || x.src === f.src)
        && (f.cat !== 'armor' || f.weight === 'all' || x.weight === f.weight)
        && (!hideOwned || !x.owned)
        && (!qq || x.item.name.toLowerCase().includes(qq) || (x.en?.name || '').toLowerCase().includes(qq)));
      if (state.get('legGoalsFirst') !== false) list.sort((p, q) => (isGoal(q.id) - isGoal(p.id)));
      return list;
    }
    // Icône représentative d'une catégorie : un légendaire débloqué, sinon le premier
    const catIcon = (c) => { const xs = catalog.filter((x) => x.cat === c); return (xs.find((x) => x.owned) || xs[0])?.item.icon; };
    function renderFilters() {
      const segb = (attr, v, on, label) => `<button type="button" class="${on ? 'on' : ''}" data-${attr}="${v}">${esc(label)}</button>`;
      $('#ar-cats').innerHTML = CATS.filter((c) => catalog.some((x) => x.cat === c)).map((c) => {
        const xs = catalog.filter((x) => x.cat === c);
        return `<button type="button" class="arv-cat ${f.cat === c ? 'on' : ''}" data-cat="${c}" aria-pressed="${f.cat === c}">
          <span class="arv-hex"><img src="${esc(catIcon(c) || '')}" alt="" loading="lazy"></span>
          <span class="arv-cat-l">${esc(t(`armory.cat.${c}`))}</span>
          <span class="arv-cat-n">${xs.filter((x) => x.owned).length}/${xs.length}</span></button>`;
      }).join('');
      const subs = (SUBS[f.cat] || []).filter((s) => s === 'all' || catalog.some((x) => x.cat === f.cat && x.sub === s));
      $('#ar-subs').innerHTML = subs.length > 2 ? subs.map((s) => segb('sub', s, f.sub === s, t(`leg.sub.${f.cat}.${s}`))).join('') : '';
      $('#ar-src').innerHTML = f.cat === 'armor' && f.sub === 'pve' ? ARMOR_SRC.map((s) => segb('src', s, f.src === s, t(`leg.src.${s}`))).join('') : '';
      $('#ar-weight').innerHTML = f.cat === 'armor' ? WEIGHTS.map((w) => segb('weight', w, f.weight === w, w === 'all' ? t('leg.weight.all') : t(`armory.weight.${w}`))).join('') : '';
      ['#ar-subs', '#ar-src', '#ar-weight'].forEach((s) => { $(s).hidden = !$(s).innerHTML; });
    }
    function tileState(x) {
      if (x.owned) return `<span class="arv-st ok">✔ ${esc(t('leg.tile.owned'))}${x.max > 1 ? ` ${x.owned}/${x.max}` : ''}</span>`;
      const p = pctCache.get(x.id);
      if (p != null) return `<span class="arv-st prog">${esc(t('leg.tile.pct', { p: Math.round(p) }))}</span>`;
      return `<span class="arv-st">${esc(t('leg.tile.todo'))}</span>`;
    }
    const ring = (p) => { const c = 2 * Math.PI * 15; return `<svg class="arv-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" class="v" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}"/><text x="18" y="22">${Math.round(p)}</text></svg>`; };
    function renderList() {
      const list = filtered();
      const all = catalog.filter((x) => x.cat === f.cat);
      $('#ar-count').textContent = t('leg.count2', { n: list.length, owned: all.filter((x) => x.owned).length, goals: all.filter((x) => isGoal(x.id)).length });
      $('#ar-list').innerHTML = list.map((x) => {
        const p = !x.owned ? pctCache.get(x.id) : null;
        const sub = [x.item.details?.type ? t(`armory.type.${x.item.details.type}`, {}, x.item.details.type) : '', x.weight ? t(`armory.weight.${x.weight}`, {}, x.weight) : '', x.src ? t(`leg.src.${x.src}`) : ''].filter(Boolean).join(' · ');
        return `<button type="button" class="arv-tile ${selected === x.id ? 'sel' : ''} ${x.owned ? 'owned' : p != null ? 'prog' : 'todo'}" data-id="${x.id}" aria-pressed="${selected === x.id}">
          <span class="arv-tile-top"><img class="arv-ic" src="${esc(x.item.icon)}" alt="" loading="lazy">
            <span class="arv-tile-badges">${isGoal(x.id) ? `<span class="arv-star" title="${esc(t('leg.goal.on'))}">${FLAG}</span>` : ''}${p != null ? ring(p) : ''}</span></span>
          <span class="arv-name r-${x.item.rarity}">${esc(x.item.name)}</span>
          <span class="arv-sub">${esc(sub)}</span>
          ${tileState(x)}
        </button>`;
      }).join('') || `<div class="small muted">${esc(t('common.noResult'))}</div>`;
    }
    renderFilters(); renderList();

    const closeDrawer = () => { closeSub('armory'); state.set('legLast', null); selected = null; current = null; clearInterval(timer); detail.hidden = true; wrap.classList.remove('open'); renderList(); };
    wrap.addEventListener('click', (e) => {
      if (e.target.closest('#ar-detail')) return;
      const b = e.target.closest('[data-cat],[data-sub],[data-src],[data-weight]');
      if (b) {
        if (b.dataset.cat) { f.cat = b.dataset.cat; f.sub = 'all'; f.src = 'all'; f.weight = 'all'; }
        if (b.dataset.sub) { f.sub = b.dataset.sub; f.src = 'all'; }
        if (b.dataset.src) f.src = b.dataset.src;
        if (b.dataset.weight) f.weight = b.dataset.weight;
        renderFilters(); renderList(); return;
      }
      const it = e.target.closest('[data-id]');
      if (it) {
        const id = Number(it.dataset.id);
        if (selected === id) { closeDrawer(); return; }
        selected = id; renderList(); detail.hidden = false; wrap.classList.add('open'); showDetail(byId.get(selected)); openSub('armory', closeDrawer);
      }
    });
    $('#ar-q').addEventListener('input', debounce((e) => { f.q = e.target.value; renderList(); }, 100));
    $('#ar-goals-first').addEventListener('change', (e) => { state.set('legGoalsFirst', e.target.checked); renderList(); });
    $('#ar-hide-owned').addEventListener('change', (e) => { state.set('legHideOwned', e.target.checked); renderList(); });
    const onKey = (e) => { if (e.key === 'Escape' && selected && body.isConnected && !document.querySelector('.gw3-modal')) closeDrawer(); };
    document.addEventListener('keydown', onKey);
    keyOff = () => document.removeEventListener('keydown', onKey);

    // ---------------------------------------------------------- fiche
    const detail = $('#ar-detail');
    let current = null, chartId = null, hideDoneSteps = !!state.get('legHideDone');
    const openAcc = new Set(state.get('legOpenAcc') || ['guide', 'shop']); // v0.38 : fiche large → parcours et achats ouverts par défaut

    async function showDetail(entry, { forcePrices = false, silent = false } = {}) {
      current = entry;
      state.set('legLast', { id: entry.id, at: Date.now() });
      clearInterval(timer);
      if (!silent) detail.innerHTML = loading(t('armory.loadingTree'));
      try {
        const d = await analyze(entry, { forcePrices, onProgress: (n) => { if (!silent && current === entry) detail.innerHTML = loading(`${t('armory.loadingTree')} (${n})`); } });
        if (current !== entry || !detail.isConnected) return;
        if (d.useInv && d.craftFull > 0 && !entry.owned) { const had = pctCache.has(entry.id); pctCache.set(entry.id, Math.max(0, Math.min(100, (1 - d.remaining / d.craftFull) * 100))); if (!had) renderList(); }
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
      const off = offCounterRows(d);
      const offKnown = off.some((r) => r.have != null);
      const offDone = off.filter((r) => r.done).length;
      const offPct = off.length ? off.reduce((s2, r) => s2 + r.pct, 0) / off.length * 100 : 100;
      const offName = (r) => {
        if (r.kind === 'coin') return esc(t('leg.left.coins'));
        if (r.kind === 'currency') { const c = currencyMap.get(r.id); return `${c?.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''} ${esc(c?.name || `#${r.id}`)}`; }
        const u = items.get(r.id);
        return `${itemLabel(u || { name: `#${r.id}` })}${u?.description ? `<div class="small muted">${esc(u.description.replace(/<[^>]+>/g, '').slice(0, 160))}</div>` : ''}`;
      };
      const offVal = (r, v) => (v == null ? '—' : r.kind === 'coin' ? coins(v) : fmtNumber(v));
      const chartChoices = [...(tpPrice ? [{ id: entry.id, item: entry.item }] : []), ...buyList.slice(0, 12)];
      if (!chartChoices.some((c) => c.id === chartId)) chartId = chartChoices[0]?.id || null;
      const goal = isGoal(entry.id);
      const done = stepsDone(entry.id);
      const steps = d.steps;
      const nDone = steps.filter((s) => done.has(s.key)).length;
      // Collections : celles de l'arbre + les collections liées
      const treeAch = new Map(); const walkA = (n) => { if (n.kind === 'achievement') treeAch.set(n.id, n); n.children.forEach(walkA); }; walkA(d.full);
      const collIds = [...new Set([...treeAch.keys(), ...d.related])].filter((id) => d.achDefs.has(id));
      const collLeft = collIds.filter((id) => !collState(d, id).done);
      const layout = collectionLayout(d, collIds, treeAch);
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
        const wHave = n.kind === 'currency' && d.wallet ? d.wallet.get(n.id) || 0 : null;
        return `<span class="qty">
          <span title="${esc(t('armory.col.need'))}">${fmtNumber(n.need)}</span>
          ${wHave != null && n.rem > 0 ? `<span class="${wHave >= n.rem ? 'done' : 'muted'}" title="${esc(t('armory.col.wallet'))}">👛 ${fmtNumber(wHave)}</span>` : ''}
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
      const reqRows = d.reqs.map((q) => {
        if (q.kind === 'achievement') {
          const a = d.achDefs.get(q.id); const ok = !!d.ach.get(q.id)?.done;
          return `<li class="${ok ? 'done' : ''}"><span class="leg-check">${ok ? '✔' : ''}</span>🏆 ${esc(t('leg.req.ach'))} <b>${esc(a?.name || `#${q.id}`)}</b>${a?.requirement ? ` <span class="small muted">— ${esc(a.requirement.replace(/\s+/g, ' '))}</span>` : ''}</li>`;
        }
        const it = items.get(q.id); const rid = it?.details?.recipe_id; const learned = rid && d.unlocks.recipes ? d.unlocks.recipes.has(rid) : null;
        return `<li class="${learned ? 'done' : ''}"><span class="leg-check">${learned ? '✔' : ''}</span>📜 ${esc(t('leg.req.recipe'))} ${itemLabel(it || { name: `#${q.id}` })}${learned === null ? '' : learned ? '' : ` <span class="small" style="color:var(--warn)">${esc(t('leg.req.notLearned'))}</span>`}</li>`;
      }).join('');

      const acc = (k, title, meta, inner) => `<details class="arv-acc" data-acc="${k}" ${openAcc.has(k) ? 'open' : ''}><summary><span>${esc(title)}</span><span class="arv-acc-meta">${meta}</span></summary><div class="arv-acc-body">${inner}</div></details>`;
      const next = steps.filter((s) => !done.has(s.key)).slice(0, 5);
      // v0.85 : fabrications limitées à 1 par jour encore à faire → date au plus tôt
      const gated = steps.filter((s) => !done.has(s.key) && s.node.kind === 'item' && TIMEGATED.has(d.itemEn?.get(s.node.id)?.name));
      const gateDays = gated.reduce((m, s) => Math.max(m, Math.ceil(s.count / (s.recipe?.out || 1))), 0);
      const gateNames = gated.map((s) => `${s.count} × ${items.get(s.node.id)?.name || ''}`).join(', ');
      const verdict = diff != null ? `<div class="arv-verdict ${diff > 0 ? 'craft' : 'buy'}">
          <span class="arv-vk">${esc(t('leg.verdict.title'))}</span>
          <b>${esc(t(diff > 0 ? 'leg.verdict.craft' : 'leg.verdict.buy'))}</b>
          <span>${esc(t('leg.kpi.tp'))} ${coins(tpPrice)} · ${esc(t('leg.kpi.craft'))} ${coins(d.craftFull)} · ${esc(t('leg.verdict.save'))} <b class="arv-save">${coins(Math.abs(diff))}</b></span></div>`
        : `<div class="arv-verdict none"><span class="arv-vk">${esc(t('leg.kpi.craft'))}</span><b>${coins(d.craftFull)}</b><span class="small muted">${esc(t('leg.kpi.notTradable'))}</span></div>`;
      detail.innerHTML = `
        <div class="arv-head">
          <img class="arv-hic" src="${esc(entry.item.icon)}" alt="">
          <div class="arv-htxt"><h2 class="r-${entry.item.rarity}">${esc(entry.item.name)}</h2>
            <span class="small muted">${esc(t(`armory.cat.${entry.cat}`))}${entry.sub && SUBS[entry.cat] ? ` · ${esc(t(`leg.sub.${entry.cat}.${entry.sub}`))}` : ''}${entry.src ? ` · ${esc(t(`leg.src.${entry.src}`))}` : ''}${entry.weight ? ` · ${esc(t(`armory.weight.${entry.weight}`))}` : ''}${entry.owned ? ` · ✔ ${esc(t('armory.ownedTitle'))} ${entry.owned}/${entry.max}` : ''}</span></div>
          ${star({ k: 'armory', id: entry.id, n: entry.item.name, s: t(`armory.cat.${entry.cat}`), i: entry.item.icon })}
          <button type="button" class="arv-ibtn ${goal ? 'on' : ''}" id="ar-goal" aria-pressed="${goal}" title="${esc(t(goal ? 'leg.goal.remove' : 'leg.goal.add'))}" aria-label="${esc(t(goal ? 'leg.goal.remove' : 'leg.goal.add'))}">${FLAG}</button>
          <button type="button" class="arv-ibtn" id="ar-close" title="${esc(t('gw3.close'))}" aria-label="${esc(t('gw3.close'))}">✕</button>
        </div>
        <div class="arv-kpis">
          ${useInv ? `<div class="arv-kpi"><span class="arv-vk">${esc(t('leg.gathered'))}</span><b>${pct.toFixed(0)} %</b><div class="progress"><div style="width:${pct}%"></div></div></div>
          <div class="arv-kpi"><span class="arv-vk">${esc(t('leg.kpi.left'))}</span><b>${coins(d.remaining)}</b></div>` : ''}
          ${off.length && offKnown ? `<div class="arv-kpi"><span class="arv-vk">${esc(t('armory.offShort'))}</span><b>${offDone} / ${off.length}</b><div class="progress off"><div style="width:${offPct}%"></div></div></div>` : ''}
          ${verdict}
        </div>
        ${!has('inventories') ? `<div class="notice small">${esc(t('armory.noKeyNote'))}</div>` : ''}
        ${gateDays ? `<div class="notice small lgx-gate">⏳ ${esc(t('lgx.gate.notice', { list: gateNames, n: gateDays, date: new Date(Date.now() + gateDays * 86400e3).toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long' }) }))}</div>` : ''}
        <div class="arv-cols"><div class="arv-col">
        <h3 class="arv-colh">${esc(t('leg.col.path'))}</h3>
        <div class="arv-next">
          <div class="arv-next-h">${esc(t('leg.nextSteps'))} <span class="muted">· ${nDone}/${steps.length}</span>${collLeft.length && hasProg ? ` <span class="muted">· ${esc(t('leg.collLeft', { n: collLeft.length }))}</span>` : ''}</div>
          ${next.length ? `<ol class="leg-steps arv-steps">${next.map((s) => `<li class="leg-step"><label><input type="checkbox" data-step="${esc(s.key)}"><div>${stepHtml(d, s)}</div></label></li>`).join('')}</ol>` : `<div class="small done">✔ ${esc(t('leg.left.nothing'))}</div>`}
        </div>
        <div class="arv-accs">
          ${acc('summary', t('leg.tab.summary'), collIds.length && hasProg ? `${collIds.length - collLeft.length}/${collIds.length}` : '', `<div class="card">
              <h2>${esc(t('leg.left.title'))}</h2>
              <ul class="leg-left">
                ${d.reqs.length ? `<li><b>${esc(t('leg.left.reqs', { n: d.reqs.length }))}</b></li>` : ''}
                ${collIds.length ? (hasProg ? (collLeft.length ? `<li><b>${esc(t('leg.left.ach', { n: collLeft.length }))}</b> : ${collLeft.slice(0, 6).map((id) => esc(d.achDefs.get(id).name)).join(' · ')}${collLeft.length > 6 ? ' …' : ''}</li>` : `<li class="done">✔ ${esc(t('leg.left.achDone'))}</li>`) : `<li>${esc(t('leg.left.achCount', { n: collIds.length }))}</li>`) : ''}
                ${buyList.length ? `<li><b>${esc(t('leg.left.buy', { n: buyList.length }))}</b> — ${coins(buyList.reduce((s, b) => s + (b.unit || 0) * b.n, 0))}</li>` : ''}
                ${off.filter((r) => r.kind !== 'item').map((r) => `<li class="${r.done ? 'done' : ''}">${r.done ? '✔ ' : ''}${offName(r)} — ${r.have != null ? `${offVal(r, r.have)} / ${offVal(r, r.still)}${r.missing ? ` · <b>${esc(t('armory.col.missing'))} ${offVal(r, r.missing)}</b>` : ''}` : offVal(r, r.still)}</li>`).join('')}
                ${off.filter((r) => r.kind === 'item' && !r.done).slice(0, 12).map((r) => `<li>${itemLabel(items.get(r.id) || { name: `#${r.id}` }, r.missing)} <span class="small muted">(${esc(t('armory.act.untradable'))}${r.have ? ` · ${esc(t('armory.col.owned'))} ${fmtNumber(r.have)}/${fmtNumber(r.need)}` : ''})</span></li>`).join('')}
                ${sum.obtain.filter((o) => o.kind === 'label').map((o) => `<li>🎯 ${esc(tr(o.label))} ${o.source ? `<span class="small muted">(${esc(tr(o.source))})</span>` : ''}</li>`).join('')}
                ${steps.length ? `<li><b>${esc(t('leg.left.craft', { n: steps.length - nDone }))}</b></li>` : ''}
                ${!collLeft.length && !buyList.length && off.every((r) => r.done) && !steps.length ? `<li class="done">✔ ${esc(t('leg.left.nothing'))}</li>` : ''}
              </ul>
              <p class="small muted" style="margin-top:8px">${esc(t('leg.left.hint'))}</p>
            </div>`)}
          ${acc('guide', t('leg.tab.guide'), `${nDone}/${steps.length}`, `${d.reqs.length ? `<div class="card"><h2>1 · ${esc(t('leg.guide.reqs'))}</h2><ul class="leg-bits">${reqRows}</ul></div>` : ''}
            <div class="card">
              <div class="row"><h2 style="margin:0;flex:1">${d.reqs.length ? 2 : 1} · ${esc(t('leg.guide.ach'))}</h2>
                ${collIds.length && !hasProg ? `<span class="small muted">${esc(t('leg.kpi.collKey'))}</span>` : ''}</div>
              ${collIds.length ? `${hasProg ? orderHtml(d, layout.order) : ''}<p class="small muted lgx-intro">${esc(t('lgx.intro'))}</p><div class="stack lgx-cards" style="gap:6px;margin-top:8px">${layout.rows.map((row) => achCardHtml(d, row, { treeAch, order: hasProg ? layout.order : [] })).join('')}</div>` : `<p class="small muted">${esc(t('leg.guide.noAch'))}</p>`}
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
            </div>`)}
        </div></div>
        <div class="arv-col">
        <h3 class="arv-colh">${esc(t('leg.col.res'))}</h3>
        <div class="arv-accs">
          ${acc('shop', t('leg.tab.shop'), buyList.length ? `${buyList.length} · ${coins(buyList.reduce((s, x) => s + (x.unit || 0) * x.n, 0))}` : '', `<div class="card">
              <div class="row"><h2 style="margin:0;flex:1">${esc(t('armory.shopping'))}</h2><button class="btn" id="ar-copy">📋 ${esc(t('armory.copyList'))}</button></div>
              ${buyList.length ? `<table class="data"><thead><tr><th>${esc(t('armory.col.item'))}</th><th class="num">${esc(t('armory.col.qty'))}</th><th class="num">${esc(t('armory.col.unit'))}</th><th class="num">${esc(t('armory.col.cost'))}</th><th></th></tr></thead><tbody>
                ${buyList.map((b) => `<tr><td>${itemLabel(b.item || { name: `#${b.id}` })}</td><td class="num">${fmtNumber(b.n)}</td><td class="num">${coins(b.unit)}</td><td class="num">${coins(b.unit * b.n)}</td><td><button class="btn small" data-chart="${b.id}" title="${esc(t('leg.tab.chart'))}">📈</button></td></tr>`).join('')}
              </tbody></table>` : `<div class="small muted">${esc(t('armory.nothingToBuy'))}</div>`}
            </div>
            ${off.length ? `
            <div class="card">
              <h2>${esc(t('armory.nonTradable'))}</h2>
              ${offKnown ? `<div class="arv-pl small" style="margin:4px 0"><span class="muted">${esc(t('armory.offGathered', { n: offDone, total: off.length }))}</span><b>${offPct.toFixed(0)} %</b></div><div class="progress" style="margin-bottom:8px"><div style="width:${offPct}%"></div></div>`
                : `<div class="notice small">${esc(t('armory.offNoKey'))}</div>`}
              <div class="arv-offl">
                ${off.map((r) => `<div class="arv-offr ${r.done ? 'done' : ''}">
                  <div class="arv-offn">${offName(r)}${r.still < r.need && r.kind === 'currency' ? `<div class="small muted">${esc(t('armory.offCovered', { n: fmtNumber(r.need - r.still) }))}</div>` : ''}</div>
                  <div class="arv-offv">
                    <span>${offKnown ? `${esc(t('armory.col.owned'))} <b>${r.have == null ? '—' : offVal(r, r.have)}</b> / ` : `${esc(t('armory.col.need'))} `}${offVal(r, r.kind === 'item' ? r.need : r.still)}</span>
                    ${offKnown ? (r.done ? `<span class="done">✔ ${esc(t('armory.offOk'))}</span>` : `<span>${esc(t('armory.col.missing'))} <b>${offVal(r, r.missing)}</b></span>`) : ''}
                  </div>
                  ${offKnown ? `<span class="arv-offbar"><i style="width:${(r.pct * 100).toFixed(0)}%"></i></span>` : ''}
                </div>`).join('')}
              </div>
              ${offKnown && !d.wallet && off.some((r) => r.kind !== 'item') ? `<p class="small muted">${esc(t('armory.offNeedPerm'))}</p>` : ''}
            </div>` : ''}`)}
          ${acc('tree', t('leg.tab.tree'), '', `<div class="card">
              <h2>${esc(t('armory.tree'))}</h2>
              <div class="small muted" style="margin-bottom:8px">${esc(t('leg.treeHint'))}</div>
              <div class="tree">${renderNode(tree)}</div>
            </div>`)}
          ${acc('chart', t('leg.tab.chart'), '', `<div class="card">
              <div class="row"><h2 style="margin:0;flex:1">${esc(t('leg.chart.title'))}</h2>
                ${chartChoices.length ? `<select class="input" id="ar-chart-item">${chartChoices.map((c) => `<option value="${c.id}" ${c.id === chartId ? 'selected' : ''}>${esc(c.item?.name || `#${c.id}`)}</option>`).join('')}</select>` : ''}</div>
              <div id="ar-chart" style="margin-top:8px">${chartChoices.length ? loading() : `<div class="small muted">${esc(t('leg.chart.none'))}</div>`}</div>
              <p class="small muted">${esc(t('leg.chart.note'))}</p>
            </div>`)}
        </div>
        <div class="arv-opts">
          <select class="input" id="ar-mode" aria-label="${esc(t('armory.mode.label'))}">
            <option value="sell" ${mode === 'sell' ? 'selected' : ''}>${esc(t('armory.mode.sell'))}</option>
            <option value="buy" ${mode === 'buy' ? 'selected' : ''}>${esc(t('armory.mode.buy'))}</option>
          </select>
          <label class="small"><input type="checkbox" id="ar-inv" ${state.get('useInventory') ? 'checked' : ''} ${has('inventories') ? '' : 'disabled'}> ${esc(t('armory.useInv'))}</label>
          <button class="btn small" id="ar-refresh" title="${esc(t('leg.live'))}">⟳ ${esc(t('armory.refreshPrices'))}</button>
        </div>
        <div class="small muted">${esc(t('leg.liveNote', { when: new Date(d.at).toLocaleTimeString(getLang() === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }))}</div>
        <div class="small muted">${d.bundled ? esc(t('leg.source', { at: bundleInfo()?.at || '' })) : ''} ${syncNote('/v2/commerce/prices')}</div>
        </div></div>`;

      const q = (s) => detail.querySelector(s);
      bindGuide(detail, d, { entry, treeAch });
      const drawChart = async () => {
        if (!chartId || !detail.querySelector('[data-acc="chart"]')?.open) return;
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
      const setTab = (k) => { const el = q(`[data-acc="${k}"]`); if (el) { el.open = true; el.scrollIntoView({ block: 'nearest' }); } };
      detail.querySelectorAll('[data-acc]').forEach((el) => el.addEventListener('toggle', () => {
        if (el.open) openAcc.add(el.dataset.acc); else openAcc.delete(el.dataset.acc);
        state.set('legOpenAcc', [...openAcc]);
        if (el.open && el.dataset.acc === 'chart') drawChart();
      }));
      q('#ar-close').addEventListener('click', () => closeDrawer());
      q('#ar-chart-item')?.addEventListener('change', (e) => { chartId = Number(e.target.value); drawChart(); });
      detail.querySelectorAll('[data-chart]').forEach((b) => b.addEventListener('click', () => { chartId = Number(b.dataset.chart); setTab('chart'); const s = q('#ar-chart-item'); if (s) s.value = String(chartId); }));
      detail.querySelectorAll('[data-step]').forEach((c) => c.addEventListener('change', () => { setStep(entry.id, c.dataset.step, c.checked); renderDetail(d); }));
      q('#ar-hide-done')?.addEventListener('change', (e) => { hideDoneSteps = e.target.checked; state.set('legHideDone', hideDoneSteps); renderDetail(d); });
      q('#ar-mode').addEventListener('change', (e) => { state.set('priceMode', e.target.value); showDetail(entry); });
      q('#ar-inv').addEventListener('change', (e) => { state.set('useInventory', e.target.checked); showDetail(entry); });
      q('#ar-refresh').addEventListener('click', () => { inventoryCache = null; unlockCache = null; walletCache = null; showDetail(entry, { forcePrices: true }); });
      q('#ar-goal').addEventListener('click', () => { toggleGoal(entry.id); root.querySelector('#lg-goal-n').textContent = goals().length || ''; renderList(); renderDetail(d); });
      q('#ar-copy')?.addEventListener('click', () => {
        const lines = buyList.map((b) => `${b.n} × ${b.item?.name || `#${b.id}`}`);
        copyWithToast(lines.join('\n') || '-', `${lines.length} ${t('armory.lines')}`);
      });
      drawChart();
    }

    if (selected && byId.has(selected)) { showDetail(byId.get(selected)); openSub('armory', closeDrawer); } else if (selected) closeDrawer();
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
                  ${offCounterRows(d).filter((r) => r.kind !== 'coin' && !r.done).slice(0, 6).map((r) => { const nm2 = r.kind === 'currency' ? d.currencyMap.get(r.id)?.name : d.items.get(r.id)?.name; return `<li>${fmtNumber(r.missing)} × ${esc(nm2 || `#${r.id}`)}${r.have ? ` <span class="muted">(${esc(t('armory.col.owned'))} ${fmtNumber(r.have)})</span>` : ''}</li>`; }).join('')}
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
  return () => { clearInterval(timer); timer = null; keyOff?.(); };
}
