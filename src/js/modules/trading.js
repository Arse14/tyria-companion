// Module 4.9 — Hôtel des ventes dynamique (TP-01 à TP-05).
// Recherche dans tout le comptoir, prix et carnet d'ordres en direct, courbe 30 jours,
// watchlist avec tendances, transactions en cours du joueur.

import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, coins, fmtNumber, debounce } from '../util.js';
import { loading, errorBox, keyGate, copyWithToast } from '../ui.js';
import { has } from '../session.js';
import * as api from '../api.js';
import * as TP from '../tp.js';
import { priceChart, sparkline } from '../chart.js';

const LIVE_MS = 60e3;

export async function mount(root) {
  const lang = () => (getLang() === 'en' ? 'en' : 'fr');
  const nameOf = (i) => (lang() === 'fr' && i.name_fr ? i.name_fr : i.name);
  const watch = () => state.get('tpWatch') || [];
  const f = { tab: 'search', q: '', type: 'all', rarity: 'all', minLvl: '', maxLvl: '', sort: 'volume' };
  let selected = null, timers = [];
  const clearTimers = () => { timers.forEach(clearInterval); timers = []; };

  // Habillage façon « Compagnie commerciale du Lion noir » (icônes officielles de /v2/files)
  const TAB_ICON = { search: 'map_trading_post', watch: 'map_heropoint', mine: 'ui_coin_gold' };
  root.innerHTML = `
    <div class="tpg">
      <div class="tpg-head">
        <span class="tpg-emblem"></span>
        <h2 class="tpg-title">${esc(t('tp.blc'))}</h2><span class="tpg-sub">${esc(t('tp.blcSub'))}</span>
        <span class="tpg-wallet" id="tpg-wallet"></span>
      </div>
      <div class="tpg-tabs" id="tp-tabs">
        ${['search', 'watch', 'mine'].map((k) => `<button class="chip tpg-tab ${k === f.tab ? 'on' : ''}" data-tab="${k}"><span class="tpg-ico" data-file="${TAB_ICON[k]}"></span><span>${esc(t(`tp.tab.${k}`))}</span></button>`).join('')}
      </div>
      <div id="tp-body" class="tpg-body">${loading(t('tp.loadingIndex'))}</div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  api.getMany('/v2/files', ['map_trading_post', 'map_heropoint', 'ui_coin_gold', 'ui_coin_silver', 'ui_coin_copper'], { lang: false }).then((files) => {
    const url = (id) => files.get(id)?.icon;
    const box = root.querySelector('.tpg'); if (!box) return;
    ['gold', 'silver', 'copper'].forEach((k) => url(`ui_coin_${k}`) && box.style.setProperty(`--coin-${k}`, `url('${url(`ui_coin_${k}`)}')`));
    if (url('map_trading_post')) box.style.setProperty('--tpg-emblem', `url('${url('map_trading_post')}')`);
    root.querySelectorAll('[data-file]').forEach((x) => { const u = url(x.dataset.file); if (u) x.innerHTML = `<img src="${esc(u)}" alt="">`; });
  }).catch(() => {});
  if (has('wallet')) {
    api.account('/v2/account/wallet').then((w) => { const g = (w || []).find((x) => x.id === 1)?.value; if (g != null && $('#tpg-wallet')) $('#tpg-wallet').innerHTML = coins(g); }).catch(() => {});
  }

  let idx;
  try { idx = await TP.loadIndex(); } catch (e) { $('#tp-body').innerHTML = errorBox(e); return; }

  const trendBadge = (now, avg) => {
    const p = TP.trend(now, avg);
    if (p == null) return '<span class="muted">—</span>';
    const cls = Math.abs(p) < 1 ? 'flat' : p > 0 ? 'up' : 'down';
    return `<span class="tp-trend ${cls}" title="${esc(t('tp.trendHint'))}">${cls === 'up' ? '▲' : cls === 'down' ? '▼' : '■'} ${Math.abs(p).toFixed(1)} %</span>`;
  };
  const itemCell = (i) => `<span class="row" style="gap:8px;flex-wrap:nowrap">${i.img ? `<img class="icon" src="${esc(i.img)}" alt="" loading="lazy">` : ''}<span class="r-${esc(i.rarity)}">${esc(nameOf(i))}</span></span>`;
  const star = (id) => `<button class="tp-star ${watch().includes(id) ? 'on' : ''}" data-star="${id}" title="${esc(t('tp.watchToggle'))}">★</button>`;

  // ---------------------------------------------------------------- TP-01 recherche
  function renderSearch() {
    $('#tp-body').innerHTML = `
      <div class="card tp-filters">
        <input class="input" id="tp-q" type="search" placeholder="${esc(t('tp.search'))}" value="${esc(f.q)}" style="flex:2;min-width:220px" autocomplete="off">
        <select class="input" id="tp-type"><option value="all">${esc(t('tp.allTypes'))}</option>${TP.TYPES.map((k) => `<option value="${k}" ${f.type === k ? 'selected' : ''}>${esc(t(`tp.type.${k}`, {}, k))}</option>`).join('')}</select>
        <select class="input" id="tp-rar"><option value="all">${esc(t('tp.allRarities'))}</option>${TP.RARITIES.map((k) => `<option value="${k}" ${f.rarity === k ? 'selected' : ''}>${esc(t(`tp.rarity.${k}`, {}, k))}</option>`).join('')}</select>
        <label class="small">${esc(t('tp.level'))} <input class="input" id="tp-min" type="number" min="0" max="80" value="${esc(f.minLvl)}" style="width:62px"> – <input class="input" id="tp-max" type="number" min="0" max="80" value="${esc(f.maxLvl)}" style="width:62px"></label>
        <select class="input" id="tp-sort">${['volume', 'sell', 'buy', 'name', 'trend'].map((k) => `<option value="${k}" ${f.sort === k ? 'selected' : ''}>${esc(t(`tp.sort.${k}`))}</option>`).join('')}</select>
      </div>
      <div class="tp-split">
        <div class="card tp-results"><div id="tp-count" class="small muted"></div><div id="tp-list"></div></div>
        <div id="tp-detail"><div class="notice">${esc(t('tp.pick'))}</div></div>
      </div>`;
    const refresh = () => renderResults();
    $('#tp-q').addEventListener('input', debounce((e) => { f.q = e.target.value; refresh(); }, 150));
    ['type', 'rar', 'sort'].forEach((k) => $(`#tp-${k}`).addEventListener('change', (e) => { f[k === 'rar' ? 'rarity' : k] = e.target.value; refresh(); }));
    $('#tp-min').addEventListener('change', (e) => { f.minLvl = e.target.value; refresh(); });
    $('#tp-max').addEventListener('change', (e) => { f.maxLvl = e.target.value; refresh(); });
    $('#tp-list').addEventListener('click', (e) => {
      const s = e.target.closest('[data-star]'); if (s) { toggleWatch(Number(s.dataset.star)); s.classList.toggle('on'); return; }
      const r = e.target.closest('[data-id]'); if (r) { selected = Number(r.dataset.id); renderResults(); showDetail(selected); }
    });
    renderResults();
    if (selected) showDetail(selected);
  }

  function renderResults() {
    const q = TP.norm(f.q).trim();
    const words = q.split(/\s+/).filter(Boolean);
    const lo = f.minLvl === '' ? -1 : Number(f.minLvl), hi = f.maxLvl === '' ? 99 : Number(f.maxLvl);
    let list = idx.filter((i) => (f.type === 'all' || i.type === f.type) && (f.rarity === 'all' || i.rarity === f.rarity)
      && (i.level ?? 0) >= lo && (i.level ?? 0) <= hi && words.every((w) => i._n.includes(w)));
    const key = {
      volume: (i) => -((i['1d_sell_sold'] || 0) + (i['1d_buy_sold'] || 0)),
      sell: (i) => -(i.sell_price || 0), buy: (i) => -(i.buy_price || 0),
      trend: (i) => -(TP.trend(i.sell_price, i['7d_sell_price_avg']) ?? -1e9),
    }[f.sort];
    list = f.sort === 'name' ? list.sort((a, b) => nameOf(a).localeCompare(nameOf(b))) : list.sort((a, b) => key(a) - key(b));
    $('#tp-count').textContent = t('tp.count', { n: fmtNumber(list.length), shown: Math.min(list.length, 100) });
    $('#tp-list').innerHTML = `<table class="data tp-table"><thead><tr><th></th><th>${esc(t('tp.col.item'))}</th><th class="num">${esc(t('tp.col.sell'))}</th><th class="num">${esc(t('tp.col.buy'))}</th><th class="num">${esc(t('tp.col.trend'))}</th></tr></thead><tbody>
      ${list.slice(0, 100).map((i) => `<tr data-id="${i.id}" class="${selected === i.id ? 'sel' : ''}"><td>${star(i.id)}</td><td>${itemCell(i)}<div class="small muted">${esc(t(`tp.type.${i.type}`, {}, i.type))}${i.level ? ` · ${esc(t('tp.lvl'))} ${i.level}` : ''}</div></td>
        <td class="num">${i.sell_price ? coins(i.sell_price) : '—'}</td><td class="num">${i.buy_price ? coins(i.buy_price) : '—'}</td><td class="num">${trendBadge(i.sell_price, i['7d_sell_price_avg'])}</td></tr>`).join('')}
    </tbody></table>`;
  }

  // ---------------------------------------------------------------- TP-02 / TP-03 fiche d'un objet
  async function showDetail(id) {
    clearTimers();
    const el = $('#tp-detail'); if (!el) return;
    const i = idx.byId.get(id) || { id, name: `#${id}` };
    el.innerHTML = `<div class="card stack">
      <div class="row" style="gap:10px;align-items:center">
        ${i.img ? `<img class="icon lg" src="${esc(i.img)}" alt="">` : ''}
        <div style="flex:1;min-width:0"><h2 style="margin:0" class="r-${esc(i.rarity)}">${esc(nameOf(i))}</h2>
          <div class="small muted">${esc(t(`tp.type.${i.type}`, {}, i.type))}${i.level ? ` · ${esc(t('tp.lvl'))} ${i.level}` : ''}${lang() === 'fr' && i.name_fr ? ` · ${esc(i.name)}` : ''}</div></div>
        ${star(id)}
        ${i.chat_link ? `<button class="btn" id="tp-chat" title="${esc(t('tp.chatHint'))}">${esc(i.chat_link)}</button>` : ''}
      </div>
      <div class="kpis" id="tp-live">${loading()}</div>
      <div class="small muted" id="tp-live-at"></div>
      <h3 style="margin:6px 0 0">${esc(t('tp.history'))}</h3>
      <div id="tp-chart">${loading()}</div>
      <div class="grid tp-book" id="tp-book"></div>
      <p class="small muted">${esc(t('tp.sources'))}</p>
    </div>`;
    el.querySelector('#tp-chat')?.addEventListener('click', () => copyWithToast(i.chat_link, nameOf(i)));
    el.querySelector('[data-star]')?.addEventListener('click', (e) => { toggleWatch(id); e.currentTarget.classList.toggle('on'); });

    const live = async () => {
      try {
        const [p, book] = await Promise.all([TP.livePrices([id]).then((m) => m.get(id)), TP.listings(id).catch(() => null)]);
        if (selected !== id || !el.isConnected) return;
        const sell = p?.sells?.unit_price, buy = p?.buys?.unit_price;
        const spread = sell && buy ? Math.round(sell * 0.85 - buy) : null;
        el.querySelector('#tp-live').innerHTML = `
          <div class="card kpi"><div class="l">${esc(t('tp.sellNow'))}</div><div class="v">${sell ? coins(sell) : '—'}</div><div class="small muted">${fmtNumber(p?.sells?.quantity || 0)} ${esc(t('tp.available'))}</div></div>
          <div class="card kpi"><div class="l">${esc(t('tp.buyNow'))}</div><div class="v">${buy ? coins(buy) : '—'}</div><div class="small muted">${fmtNumber(p?.buys?.quantity || 0)} ${esc(t('tp.wanted'))}</div></div>
          <div class="card kpi"><div class="l">${esc(t('tp.flip'))}</div><div class="v">${spread != null ? coins(spread) : '—'}</div><div class="small muted">${esc(t('tp.flipHint'))}</div></div>`;
        el.querySelector('#tp-live-at').textContent = t('tp.liveAt', { time: new Date().toLocaleTimeString() });
        const rows = (list) => (list || []).slice(0, 6).map((l) => `<tr><td class="num">${coins(l.unit_price)}</td><td class="num">${fmtNumber(l.quantity)}</td><td class="num small muted">${fmtNumber(l.listings)}</td></tr>`).join('');
        if (book) el.querySelector('#tp-book').innerHTML = ['sells', 'buys'].map((k) => `<div><h3 style="margin:8px 0 4px">${esc(t(`tp.book.${k}`))}</h3>
          <table class="data"><thead><tr><th class="num">${esc(t('tp.col.price'))}</th><th class="num">${esc(t('tp.col.qty'))}</th><th class="num">${esc(t('tp.col.orders'))}</th></tr></thead><tbody>${rows(book[k]) || `<tr><td colspan="3" class="muted">—</td></tr>`}</tbody></table></div>`).join('');
      } catch (e) {
        if (el.isConnected) el.querySelector('#tp-live').innerHTML = errorBox(e);
      }
    };
    live();
    timers.push(setInterval(live, LIVE_MS));
    try {
      const h = await TP.history(id, 30);
      if (selected !== id || !el.isConnected) return;
      priceChart(el.querySelector('#tp-chart'), h, { sell: t('tp.col.sell'), buy: t('tp.col.buy'), sold: t('tp.sold'), lang: lang(), title: t('tp.history'), empty: t('tp.noHistory') });
    } catch (e) {
      if (el.isConnected) el.querySelector('#tp-chart').innerHTML = `<div class="notice warn small">${esc(t('tp.historyError'))} (${esc(e.message)})</div>`;
    }
  }

  // ---------------------------------------------------------------- TP-04 watchlist
  function toggleWatch(id) {
    const w = new Set(watch());
    if (w.has(id)) w.delete(id); else w.add(id);
    state.set('tpWatch', [...w]);
  }
  async function renderWatch() {
    const ids = watch();
    $('#tp-body').innerHTML = `
      <div class="row" style="gap:8px;margin-bottom:10px;flex-wrap:wrap">
        <span class="small muted" style="flex:1">${esc(t('tp.watchHint'))}</span>
        <button class="btn" id="tp-addkey">${esc(t('tp.addKey'))}</button>
        <button class="btn" id="tp-wref">${esc(t('common.refresh'))}</button>
      </div>
      <div class="card" id="tp-wlist">${ids.length ? loading() : `<div class="notice">${esc(t('tp.watchEmpty'))}</div>`}</div>`;
    $('#tp-addkey').addEventListener('click', () => { state.set('tpWatch', [...new Set([...watch(), ...TP.KEY_MATERIALS.filter((id) => idx.byId.has(id))])]); renderWatch(); });
    $('#tp-wref').addEventListener('click', () => renderWatch());
    if (!ids.length) return;
    const draw = async () => {
      let prices = new Map();
      try { prices = await TP.livePrices(ids); } catch { /* repli : prix du catalogue */ }
      const hist = new Map(await Promise.all(ids.map(async (id) => [id, await TP.history(id, 30).catch(() => [])])));
      const box = $('#tp-wlist'); if (!box) return;
      box.innerHTML = `<table class="data tp-table"><thead><tr><th></th><th>${esc(t('tp.col.item'))}</th><th class="num">${esc(t('tp.col.sell'))}</th><th class="num">${esc(t('tp.col.buy'))}</th>
        <th class="num">${esc(t('tp.col.d7'))}</th><th class="num">${esc(t('tp.col.d30'))}</th><th>${esc(t('tp.col.spark'))}</th></tr></thead><tbody>
        ${ids.map((id) => {
          const i = idx.byId.get(id) || { id, name: `#${id}` };
          const p = prices.get(id);
          const sell = p?.sells?.unit_price ?? i.sell_price, buy = p?.buys?.unit_price ?? i.buy_price;
          const h = hist.get(id) || [];
          const d30 = h.length ? h[0].sell : null;
          const up = h.length > 1 && h[h.length - 1].sell >= h[0].sell;
          return `<tr data-open="${id}"><td>${star(id)}</td><td>${itemCell(i)}</td><td class="num">${sell ? coins(sell) : '—'}</td><td class="num">${buy ? coins(buy) : '—'}</td>
            <td class="num">${trendBadge(sell, i['7d_sell_price_avg'])}</td><td class="num">${trendBadge(sell, d30)}</td><td>${sparkline(h.map((x) => x.sell), up ? 'up' : 'down')}</td></tr>`;
        }).join('')}</tbody></table>
        <p class="small muted" style="margin:8px 0 0">${esc(t('tp.watchLegend'))}</p>`;
    };
    await draw();
    timers.push(setInterval(draw, LIVE_MS * 2));
    $('#tp-wlist').addEventListener('click', (e) => {
      const s = e.target.closest('[data-star]'); if (s) { toggleWatch(Number(s.dataset.star)); renderWatch(); return; }
      const r = e.target.closest('[data-open]'); if (r) { selected = Number(r.dataset.open); switchTab('search'); }
    });
  }

  // ---------------------------------------------------------------- TP-05 transactions en cours
  async function renderMine(force = false) {
    const gate = keyGate(['tradingpost']);
    if (gate) { $('#tp-body').innerHTML = `${gate}<p class="small muted">${esc(t('tp.mineHint'))}</p>`; return; }
    $('#tp-body').innerHTML = loading();
    try {
      const { buys, sells, delivery } = await TP.myTransactions(force);
      const ids = [...new Set([...buys, ...sells].map((x) => x.item_id).concat((delivery?.items || []).map((x) => x.id)))];
      const items = await api.items(ids);
      const label = (id) => { const it = items.get(id); const ix = idx.byId.get(id); return itemCell({ img: it?.icon || ix?.img, rarity: it?.rarity || ix?.rarity, name: it?.name || ix?.name || `#${id}`, name_fr: null }); };
      const prices = await TP.livePrices(ids).catch(() => new Map());
      const table = (list, kind) => (list.length ? `<table class="data"><thead><tr><th>${esc(t('tp.col.item'))}</th><th class="num">${esc(t('tp.col.qty'))}</th><th class="num">${esc(t('tp.col.myPrice'))}</th><th class="num">${esc(t('tp.col.market'))}</th><th>${esc(t('tp.col.since'))}</th></tr></thead><tbody>
        ${list.map((x) => {
          const m = prices.get(x.item_id);
          const best = kind === 'sells' ? m?.sells?.unit_price : m?.buys?.unit_price;
          const outbid = best && (kind === 'sells' ? best < x.price : best > x.price);
          return `<tr><td>${label(x.item_id)}</td><td class="num">${fmtNumber(x.quantity)}</td><td class="num">${coins(x.price)}</td>
            <td class="num">${best ? coins(best) : '—'} ${outbid ? `<span class="tp-trend down" title="${esc(t('tp.outbidHint'))}">${esc(t('tp.outbid'))}</span>` : ''}</td>
            <td class="small muted">${esc(new Date(x.created).toLocaleString())}</td></tr>`;
        }).join('')}</tbody></table>` : `<div class="small muted">${esc(t('tp.none'))}</div>`);
      $('#tp-body').innerHTML = `
        <div class="row" style="justify-content:flex-end;margin-bottom:8px"><button class="btn" id="tp-mref">${esc(t('common.refresh'))}</button></div>
        <div class="kpis" style="margin-bottom:12px">
          <div class="card kpi"><div class="l">${esc(t('tp.k.sells'))}</div><div class="v">${sells.length}</div><div class="small muted">${coins(sells.reduce((s, x) => s + x.price * x.quantity, 0))}</div></div>
          <div class="card kpi"><div class="l">${esc(t('tp.k.buys'))}</div><div class="v">${buys.length}</div><div class="small muted">${coins(buys.reduce((s, x) => s + x.price * x.quantity, 0))}</div></div>
          <div class="card kpi"><div class="l">${esc(t('tp.k.delivery'))}</div><div class="v">${delivery ? coins(delivery.coins || 0) : '—'}</div><div class="small muted">${delivery ? t('tp.deliveryItems', { n: (delivery.items || []).reduce((s, x) => s + x.count, 0) }) : ''}</div></div>
        </div>
        <div class="card"><h2>${esc(t('tp.mySells'))}</h2>${table(sells, 'sells')}</div>
        <div class="card" style="margin-top:12px"><h2>${esc(t('tp.myBuys'))}</h2>${table(buys, 'buys')}</div>
        ${delivery?.items?.length ? `<div class="card" style="margin-top:12px"><h2>${esc(t('tp.k.delivery'))}</h2><table class="data"><tbody>${delivery.items.map((x) => `<tr><td>${label(x.id)}</td><td class="num">${fmtNumber(x.count)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
      $('#tp-mref').addEventListener('click', () => renderMine(true));
    } catch (e) { $('#tp-body').innerHTML = errorBox(e); }
  }

  function switchTab(k) {
    f.tab = k; clearTimers();
    root.querySelectorAll('#tp-tabs .chip').forEach((c) => c.classList.toggle('on', c.dataset.tab === k));
    if (k === 'search') renderSearch(); else if (k === 'watch') renderWatch(); else renderMine();
  }
  $('#tp-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) switchTab(b.dataset.tab); });
  switchTab('search');
  return () => { clearTimers(); selected = null; };
}
