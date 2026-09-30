// Guild Wars 1 — Kamadan Trade (PRO-05). Guild Wars 1 n'a pas d'hôtel des ventes : le commerce passe par
// le canal Commerce de Kamadan. Ce module affiche en direct les messages relevés par kamadan.decltype.org,
// permet de les rechercher dans tout l'historique, relève les prix cités, gère des alertes et un lexique.

import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc } from '../util.js';
import { copyWithToast, toast } from '../ui.js';
import { subscribe, search, getRecent, matches, intent, PAGE_SIZE } from '../gw1/trade.js';
import { fetchHistory } from '../gw1/trade-history.js';
import { renderHistory } from '../gw1/trade-history-view.js';

const LEXICON = [
  ['WTS', { fr: 'Vend (want to sell)', en: 'Want to sell' }],
  ['WTB', { fr: 'Achète (want to buy)', en: 'Want to buy' }],
  ['WTT', { fr: 'Échange (want to trade)', en: 'Want to trade' }],
  ['PM', { fr: 'Envoyer un message privé au vendeur / acheteur', en: 'Private message the trader' }],
  ['B/O', { fr: 'Prix d’achat immédiat (buyout)', en: 'Buyout price' }],
  ['C/O', { fr: 'Meilleure offre actuelle (current offer)', en: 'Current offer' }],
  ['e / ecto', { fr: 'Boule d’ectoplasme — monnaie de référence', en: 'Glob of Ectoplasm — reference currency' }],
  ['a / arm', { fr: 'Brassard de vérité (Armbrace of Truth) — monnaie des gros échanges', en: 'Armbrace of Truth — high-value currency' }],
  ['k', { fr: '1 000 pièces d’or (100k = 100 000)', en: '1,000 gold (100k = 100,000)' }],
  ['p / plat', { fr: 'Platine (1 000 pièces d’or)', en: 'Platinum (1,000 gold)' }],
  ['z / zkey', { fr: 'Clé Zaishen', en: 'Zaishen Key' }],
  ['ea', { fr: 'Chacun, prix à l’unité', en: 'Each (unit price)' }],
  ['stk / stack', { fr: 'Pile de 250 objets', en: 'Stack of 250 items' }],
  ['q9 / r9', { fr: 'Condition d’attribut 9 (le minimum)', en: 'Requirement 9 (the minimum)' }],
  ['OS', { fr: '« Old school » : arme aux améliorations fixes, sans inscription changeable', en: 'Old school: fixed-mod weapon, no changeable inscription' }],
  ['inscr / insc', { fr: 'Inscribable : arme dont l’inscription peut être changée', en: 'Inscribable weapon' }],
  ['15^50', { fr: '+15 % de dégâts tant que la santé est au-dessus de 50 %', en: '+15% damage while health is above 50%' }],
  ['20/20', { fr: 'Arme avec 20 % de recharge et 20 % d’incantation plus rapides', en: '20% faster recharge and casting' }],
  ['-2we', { fr: '−2 dégâts subis sous enchantement (bouclier / focus)', en: '−2 damage taken while enchanted' }],
  ['+10vs…', { fr: '+10 armure contre un type de dégâts ou de créature (vs Demons, vs Earth…)', en: '+10 armor vs a damage or creature type' }],
  ['conset', { fr: 'Essence de célérité + Coupe de puissance + Armure du salut', en: 'Essence of Celerity + Grail of Might + Armor of Salvation' }],
  ['pcons', { fr: 'Consommables de festival (bonbons, gâteaux, alcools…)', en: 'Festival consumables' }],
  ['EL', { fr: 'Everlasting : tonique à usage illimité', en: 'Everlasting (unlimited-use tonic)' }],
  ['unid / uned', { fr: 'Objet non identifié', en: 'Unidentified item' }],
  ['max / perfect', { fr: 'Dégâts maximaux / améliorations parfaites', en: 'Max damage / perfect mods' }],
];

const fmtTime = (ts) => { const d = new Date(ts); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const median = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };

export async function mount(root) {
  let mode = 'live';            // live | search
  let query = '', offset = 0, total = 0;
  let filter = 'all';           // all | sell | buy | trade
  let list = [];                // messages affichés (le plus récent en premier)
  let prices = null;            // v0.46 : synthèse de l'historique 2 mois (panneau latéral)
  let hist = null, histUnit = null, histSeq = 0;

  root.innerHTML = `
    <div class="card gw1-tradebar">
      <span class="gw1-live" id="t-status"></span>
      <form id="t-form" class="row" style="flex:1;gap:8px">
        <input class="input" id="t-q" type="search" placeholder="${esc(t('trade.search'))}" autocomplete="off" style="flex:1">
        <button class="btn primary" type="submit">${esc(t('trade.searchBtn'))}</button>
        <button class="btn" type="button" id="t-live">● ${esc(t('trade.live'))}</button>
      </form>
    </div>
    <div class="row" style="gap:6px;margin:10px 0"><div class="chips" id="t-filters"></div><span class="small muted" id="t-info" style="margin-left:auto"></span></div>
    <section class="card th" id="t-hist" hidden></section>
    <div class="gw1-trade">
      <section class="gw1-chat" id="t-chat"></section>
      <aside class="stack">
        <section class="card" id="t-prices"></section>
        <section class="card" id="t-alerts"></section>
        <section class="card"><details><summary><b>${esc(t('trade.lexicon'))}</b></summary>
          <table class="data small" style="margin-top:8px"><tbody>${LEXICON.map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v[getLang() === 'en' ? 'en' : 'fr'])}</td></tr>`).join('')}</tbody></table></details></section>
      </aside>
    </div>
    <div class="row" id="t-pager" style="justify-content:center;gap:8px;margin-top:10px"></div>
    <p class="small muted" style="margin-top:10px">${esc(t('trade.source'))} <a href="https://kamadan.decltype.org" target="_blank" rel="noopener">kamadan.decltype.org</a></p>`;
  const $ = (s) => root.querySelector(s);

  // ---------------- rendu
  const highlight = (msg) => esc(msg)
    .replace(/\b(WTS|WTB|WTT|B\/O|C\/O|PM)\b/gi, '<b class="gw1-kw">$1</b>')
    .replace(/(\d+(?:[.,]\d+)?)\s*(k|e|ecto|ectos|a|arm|z|zkeys?|plat)(?![a-z])(?!\s*=)/gi, '<b class="gw1-price">$1$2</b>');
  const shown = () => list.filter((m) => filter === 'all' || intent(m.message) === filter);
  function line(m, fresh) {
    const it = intent(m.message);
    return `<div class="gw1-line ${it} ${fresh ? 'fresh' : ''}" data-id="${m.id}">
      <span class="gw1-ts" title="${esc(new Date(m.ts).toLocaleString())}">${fmtTime(m.ts)}</span>
      <button class="gw1-who" data-whisper="${esc(m.name)}" title="${esc(t('trade.whisper'))}">${esc(m.name)}</button>
      <span class="gw1-msg">${highlight(m.message)}</span>
      <button class="gw1-copy" data-copymsg="${m.id}" title="${esc(t('common.copy'))}">⧉</button>
    </div>`;
  }
  function renderChat() {
    const items = shown();
    $('#t-chat').innerHTML = items.length ? items.map((m) => line(m)).join('') : `<div class="gw1-empty">${esc(mode === 'search' ? t('common.noResult') : t('trade.waiting'))}</div>`;
    $('#t-info').textContent = mode === 'search' ? t('trade.results', { n: total.toLocaleString(), q: query }) : t('trade.liveInfo');
    const pages = Math.ceil(total / PAGE_SIZE);
    const page = Math.floor(offset / PAGE_SIZE) + 1;
    $('#t-pager').innerHTML = mode === 'search' && pages > 1 ? `
      <button class="btn" data-page="${offset - PAGE_SIZE}" ${offset <= 0 ? 'disabled' : ''}>‹</button>
      <span class="small">${esc(t('trade.page', { p: page, n: pages.toLocaleString() }))}</span>
      <button class="btn" data-page="${offset + PAGE_SIZE}" ${page >= pages ? 'disabled' : ''}>›</button>` : '';
  }
  function renderFilters() {
    $('#t-filters').innerHTML = ['all', 'sell', 'buy', 'trade'].map((f) => `<button class="chip ${filter === f ? 'on' : ''}" data-filter="${f}">${esc(t(`trade.f.${f}`))}</button>`).join('');
  }
  function renderStatus(s) {
    $('#t-status').className = `gw1-live ${s}`;
    $('#t-status').textContent = t(`trade.status.${s}`);
  }
  function renderPrices() {
    const el = $('#t-prices');
    if (mode !== 'search') { el.innerHTML = `<h3>${esc(t('trade.prices'))}</h3><p class="small muted">${esc(t('trade.pricesHint'))}</p>`; return; }
    if (!prices) { el.innerHTML = `<h3>${esc(t('trade.prices'))}</h3><div class="small muted">…</div>`; return; }
    const u = prices.unit;
    el.innerHTML = `<h3>${esc(t('trade.prices'))} <span class="small muted">« ${esc(query)} »</span></h3>
      <p class="small muted">${esc(t('trade.pricesNote', { n: prices.n }))}</p>
      <table class="data small"><thead><tr><th></th><th class="num">${esc(t('trade.median'))}</th><th class="num">n</th></tr></thead>
        <tbody><tr><td class="gw1-side sell">${esc(t('trade.f.sell'))}</td><td class="num"><b>${prices.sell == null ? '—' : prices.sell.toLocaleString() + u}</b></td><td class="num small muted">${prices.nSell}</td></tr>
        <tr><td class="gw1-side buy">${esc(t('trade.f.buy'))}</td><td class="num"><b>${prices.buy == null ? '—' : prices.buy.toLocaleString() + u}</b></td><td class="num small muted">${prices.nBuy}</td></tr></tbody></table>
      <p class="small"><a href="#t-hist" data-tohist>${esc(t('trade.seeHistory'))}</a></p>`;
  }
  function renderAlerts() {
    const alerts = state.get('gw1TradeAlerts') || [];
    $('#t-alerts').innerHTML = `<h3>${esc(t('trade.alerts'))}</h3><p class="small muted">${esc(t('trade.alertsHint'))}</p>
      <form id="t-aform" class="row" style="gap:6px"><input class="input" id="t-anew" placeholder="${esc(t('trade.alertPh'))}" style="flex:1"><button class="btn" type="submit">+</button></form>
      <div class="stack" style="margin-top:8px">${alerts.map((a, i) => `<div class="row gw1-alert"><label style="flex:1"><input type="checkbox" data-atoggle="${i}" ${a.on !== false ? 'checked' : ''}> ${esc(a.q)}</label>
        <button class="btn" data-asearch="${i}" title="${esc(t('trade.searchBtn'))}">🔍</button><button class="btn" data-adel="${i}">×</button></div>`).join('')}</div>`;
  }

  // ---------------- données
  async function runSearch(q, off = 0) {
    if (q !== query) histUnit = null;
    mode = q ? 'search' : 'live'; query = q; offset = off;
    $('#t-q').value = q;
    $('#t-chat').classList.add('loading');
    try {
      const r = await search(q, off);
      list = r.results; total = r.total;
      if (mode === 'live') { list = mergeRecent(list); total = 0; }
    } catch { toast(t('trade.error'), 'err'); }
    $('#t-chat').classList.remove('loading');
    renderChat();
    if (mode === 'search' && off === 0) loadHistory(q); else if (mode === 'live') { prices = null; hist = null; $('#t-hist').hidden = true; renderPrices(); }
  }
  const mergeRecent = (arr) => {
    const ids = new Set(arr.map((m) => m.id));
    return [...getRecent().filter((m) => !ids.has(m.id)), ...arr].sort((a, b) => b.id - a.id).slice(0, 150);
  };
  // v0.46 — historique sur 2 mois : pages remontées jusqu'à 9 semaines, prix relevés à côté de l'objet cherché
  async function loadHistory(q) {
    const seq = ++histSeq; prices = null; hist = null; renderPrices();
    const box = $('#t-hist'); box.hidden = false;
    box.innerHTML = `<div class="th-loading"><span class="spinner"></span> ${esc(t('trade.histLoading', { n: 0, d: '' }))}</div>`;
    let data;
    try {
      data = await fetchHistory(q, ({ n, oldest }) => {
        if (seq !== histSeq) return;
        const el = box.querySelector('.th-loading'); if (el) el.lastChild.textContent = ' ' + t('trade.histLoading', { n: n.toLocaleString(), d: new Date(oldest).toLocaleDateString() });
      });
    } catch { if (seq === histSeq) box.innerHTML = `<p class="small muted">${esc(t('trade.error'))}</p>`; return; }
    if (seq !== histSeq || query !== q) return;
    hist = data; drawHistory();
  }
  function drawHistory() {
    if (!hist) return;
    const r = renderHistory($('#t-hist'), hist, {
      unit: histUnit,
      onUnit: (u) => { histUnit = u; drawHistory(); },
      onSearch: (q2) => { runSearch(q2); $('#t-hist').scrollIntoView({ block: 'start', behavior: 'smooth' }); },
    });
    prices = { ...r.stats, n: hist.messages.length }; renderPrices();
  }

  // ---------------- interactions
  $('#t-form').addEventListener('submit', (ev) => { ev.preventDefault(); runSearch($('#t-q').value.trim()); });
  $('#t-live').addEventListener('click', () => runSearch(''));
  $('#t-prices').addEventListener('click', (ev) => { if (ev.target.closest('[data-tohist]')) { ev.preventDefault(); $('#t-hist').scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
  $('#t-filters').addEventListener('click', (ev) => { const b = ev.target.closest('[data-filter]'); if (b) { filter = b.dataset.filter; renderFilters(); renderChat(); } });
  $('#t-pager').addEventListener('click', (ev) => { const b = ev.target.closest('[data-page]'); if (b && !b.disabled) { runSearch(query, Number(b.dataset.page)); $('#t-chat').scrollTop = 0; } });
  $('#t-chat').addEventListener('click', (ev) => {
    const w = ev.target.closest('[data-whisper]');
    if (w) { copyWithToast(`/w ${w.dataset.whisper}, `, t('trade.whisperCopied')); return; }
    const c = ev.target.closest('[data-copymsg]');
    if (c) { const m = list.find((x) => x.id === Number(c.dataset.copymsg)); if (m) copyWithToast(m.message, m.name); }
  });
  $('#t-alerts').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const q = $('#t-anew').value.trim(); if (!q) return;
    state.set('gw1TradeAlerts', [...(state.get('gw1TradeAlerts') || []), { q, on: true }]); renderAlerts();
  });
  $('#t-alerts').addEventListener('click', (ev) => {
    const alerts = [...(state.get('gw1TradeAlerts') || [])];
    const d = ev.target.closest('[data-adel]'); if (d) { alerts.splice(Number(d.dataset.adel), 1); state.set('gw1TradeAlerts', alerts); renderAlerts(); }
    const s = ev.target.closest('[data-asearch]'); if (s) runSearch(alerts[Number(s.dataset.asearch)].q);
  });
  $('#t-alerts').addEventListener('change', (ev) => {
    const tg = ev.target.closest('[data-atoggle]'); if (!tg) return;
    const alerts = [...(state.get('gw1TradeAlerts') || [])]; alerts[Number(tg.dataset.atoggle)].on = tg.checked; state.set('gw1TradeAlerts', alerts);
  });

  // Flux en direct : les nouveaux messages s'ajoutent en haut (en recherche : seulement ceux qui correspondent)
  const unsub = subscribe((e) => {
    if (e.type === 'status') renderStatus(e.status);
    if (e.type === 'append') {
      const m = e.message;
      if (mode === 'search' && (offset > 0 || !matches(m.message, query))) return;
      if (list.some((x) => x.id === m.id)) return;
      list = [m, ...list].slice(0, 150);
      if (mode === 'search') total += 1;
      if (filter !== 'all' && intent(m.message) !== filter) return;
      const chat = $('#t-chat');
      chat.querySelector('.gw1-empty')?.remove();
      chat.insertAdjacentHTML('afterbegin', line(m, true));
      while (chat.children.length > 150) chat.lastElementChild.remove();
    }
  });

  renderFilters(); renderAlerts(); renderPrices();
  runSearch('');
  return () => { unsub(); };
}

