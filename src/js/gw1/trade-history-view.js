// v0.46 — Kamadan Trade : rendu de l'historique 2 mois (tuiles, courbe des prix, volume, objets échangés).
// Graphiques en SVG : une couleur par sens (vente / achat), légende + étiquettes directes, grille discrète,
// info-bulle au survol et au clavier, tableau des données en repli (accessibilité).

import { t, getLang } from '../i18n.js';
import { esc } from '../util.js';
import { WEEKS, analyze, weekly, median, clean, quantile } from './trade-history.js';

const en = () => getLang() === 'en';
const tx = (fr, e) => (en() ? e : fr);
const nu = (v, u) => (v == null ? '—' : nf(v) + u);
const nf = (v) => (v == null ? '—' : (Math.round(v * 100) / 100).toLocaleString(en() ? 'en-US' : 'fr-FR'));
const day = (ts) => new Date(ts).toLocaleDateString(en() ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short' });
const UNITS = ['e', 'a', 'k', 'z', 'p'];
const svgEl = (tag, attrs = {}) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
const niceMax = (v) => { if (!v) return 1; const p = 10 ** Math.floor(Math.log10(v)); const f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };

/**
 * @param el conteneur
 * @param data résultat de fetchHistory
 * @param opts { unit, onUnit(u), onSearch(q) }
 * Renvoie { unit, stats } (unité retenue, médianes pour le panneau latéral).
 */
export function renderHistory(el, data, opts = {}) {
  const { obs, items } = analyze(data.messages, data.query);
  const counts = Object.fromEntries(UNITS.map((u) => [u, obs.filter((o) => o.unit === u).length]));
  const unit = opts.unit && counts[opts.unit] ? opts.unit : UNITS.reduce((a, b) => (counts[b] > counts[a] ? b : a), 'e');
  const rows = weekly(obs, data.messages, unit, data.to);
  const vals = (side, from = 0) => clean(obs.filter((o) => o.unit === unit && o.side === side && o.ts >= from).map((o) => o.value));
  const sellAll = vals('sell'), buyAll = vals('buy');
  const d7 = data.to - 7 * 86400000, d37 = data.to - 37 * 86400000;
  const last7 = median(vals('sell', d7));
  const prev30 = median(clean(obs.filter((o) => o.unit === unit && o.side === 'sell' && o.ts >= d37 && o.ts < d7).map((o) => o.value)));
  const trend = last7 != null && prev30 ? (last7 - prev30) / prev30 : null;
  const perWeek = data.messages.length / WEEKS;
  const U = t(`trade.u.${unit}`);
  const hasPrices = sellAll.length + buyAll.length > 0;

  const top = [...items.values()].filter((i) => i.name.length > 1).sort((a, b) => b.n - a.n).slice(0, 15);
  const itemPrice = (it, side) => {
    const byU = it.prices[side]; const u = Object.keys(byU).sort((a, b) => byU[b].length - byU[a].length)[0];
    return u ? `${nf(median(clean(byU[u])))}${u}` : '—';
  };

  // aucune annonce : pas de graphiques vides, mais une piste (faute de frappe, nom anglais)
  if (!data.messages.length) {
    el.innerHTML = `<div class="th-head"><div><h3>${esc(tx('Historique sur 2 mois', '2-month history'))} <span class="muted small">« ${esc(data.query)} »</span></h3></div></div>
      <p class="gsg-tip">${esc(tx('Aucune annonce trouvée sur les 2 derniers mois. Vérifiez l’orthographe et utilisez le nom anglais de l’objet, ou essayez un seul mot (ex. « ceratadon »).', 'No message found over the last 2 months. Check the spelling, use the English item name, or try a single word (e.g. “ceratadon”).'))}</p>`;
    return { unit, stats: { unit, sell: null, buy: null, nSell: 0, nBuy: 0, counts } };
  }

  el.innerHTML = `
    <div class="th-head">
      <div><h3>${esc(tx('Historique sur 2 mois', '2-month history'))} <span class="muted small">« ${esc(data.query)} »</span></h3>
        <p class="small muted">${esc(tx(
          `${data.messages.length.toLocaleString('fr-FR')} annonces analysées du ${day(data.from)} au ${day(data.to)}${data.capped ? ' (les 5 000 plus récentes)' : ''} — ${obs.length} prix relevés à côté de l’objet cherché.`,
          `${data.messages.length.toLocaleString('en-US')} messages analysed from ${day(data.from)} to ${day(data.to)}${data.capped ? ' (the 5,000 most recent)' : ''} — ${obs.length} prices quoted next to the searched item.`))}</p></div>
      <div class="chips th-units" role="radiogroup" aria-label="${esc(t('trade.unit'))}">${UNITS.filter((u) => counts[u]).map((u) => `<button class="chip ${u === unit ? 'on' : ''}" data-unit="${u}" aria-pressed="${u === unit}">${esc(t(`trade.u.${u}`))} <span class="muted">${counts[u]}</span></button>`).join('')}</div>
    </div>
    ${hasPrices ? `<div class="th-tiles">
      <div class="th-tile"><small>${esc(tx('Prix médian de vente', 'Median asking price'))}</small><b>${nu(median(sellAll), unit)}</b><span>${sellAll.length ? `${nf(quantile(sellAll, 0.25))}–${nf(quantile(sellAll, 0.75))}${unit} · ${sellAll.length} ${esc(tx('prix', 'prices'))}` : esc(tx('aucun prix de vente', 'no asking price'))}</span></div>
      <div class="th-tile"><small>${esc(tx('Prix médian d’achat', 'Median buying price'))}</small><b>${nu(median(buyAll), unit)}</b><span>${buyAll.length ? `${nf(quantile(buyAll, 0.25))}–${nf(quantile(buyAll, 0.75))}${unit} · ${buyAll.length} ${esc(tx('prix', 'prices'))}` : esc(tx('aucun prix d’achat', 'no buying price'))}</span></div>
      <div class="th-tile"><small>${esc(tx('Vente : 7 derniers jours', 'Asking: last 7 days'))}</small><b>${nu(last7, unit)}</b><span>${trend == null ? esc(tx('pas assez de prix pour comparer', 'not enough prices to compare')) : `<i class="th-trend ${trend > 0.02 ? 'up' : trend < -0.02 ? 'down' : 'flat'}">${trend > 0.02 ? '▲' : trend < -0.02 ? '▼' : '='} ${trend > 0 ? '+' : ''}${Math.round(trend * 100)} %</i> ${esc(tx('vs les 30 jours d’avant', 'vs the previous 30 days'))}`}</span></div>
      <div class="th-tile"><small>${esc(tx('Annonces par semaine', 'Messages per week'))}</small><b>${nf(Math.round(perWeek))}</b><span>${esc(tx('vente, achat et échange', 'selling, buying and trading'))}</span></div>
    </div>` : `<p class="gsg-tip">${esc(tx('Aucun prix n’a été trouvé à côté de cet objet sur la période : les annonces existent (voir la liste ci-dessous) mais sans prix affiché — les joueurs attendent des offres en message privé.', 'No price was found next to this item over the period: messages exist (see below) but without a price — traders wait for private offers.'))}</p>`}
    <div class="th-charts">
      <figure class="th-fig"><figcaption><b>${esc(tx(`Prix médian par semaine (${U})`, `Weekly median price (${U})`))}</b>
        <span class="th-legend"><i class="sell"></i>${esc(t('trade.f.sell'))}<i class="buy"></i>${esc(t('trade.f.buy'))}</span></figcaption>
        <div class="th-plot" id="th-price" tabindex="0" aria-label="${esc(tx('Courbe des prix, flèches gauche/droite pour parcourir les semaines', 'Price chart, left/right arrows to browse weeks'))}"></div></figure>
      <figure class="th-fig"><figcaption><b>${esc(tx('Annonces par semaine', 'Messages per week'))}</b>
        <span class="th-legend"><i class="sell box"></i>${esc(t('trade.f.sell'))}<i class="buy box"></i>${esc(t('trade.f.buy'))}</span></figcaption>
        <div class="th-plot" id="th-vol"></div></figure>
    </div>
    <details class="th-table"><summary>${esc(tx('Voir les données semaine par semaine', 'Week-by-week data'))}</summary>
      <table class="data small"><thead><tr><th>${esc(tx('Semaine du', 'Week of'))}</th><th class="num">${esc(tx('Vente médiane', 'Median ask'))}</th><th class="num">min–max</th><th class="num">${esc(tx('Achat médian', 'Median bid'))}</th><th class="num">min–max</th><th class="num">${esc(tx('Annonces WTS', 'WTS msgs'))}</th><th class="num">${esc(tx('Annonces WTB', 'WTB msgs'))}</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><td>${day(r.start)}</td><td class="num">${r.mSell == null ? '—' : nf(r.mSell) + unit}</td><td class="num muted">${r.cSell ? `${nf(r.minSell)}–${nf(r.maxSell)}` : ''}</td><td class="num">${r.mBuy == null ? '—' : nf(r.mBuy) + unit}</td><td class="num muted">${r.cBuy ? `${nf(r.minBuy)}–${nf(r.maxBuy)}` : ''}</td><td class="num">${r.nSell}</td><td class="num">${r.nBuy}</td></tr>`).join('')}</tbody></table></details>
    <h4 class="th-h">${esc(tx('Ce qui s’échange', 'What is being traded'))} <span class="muted small">${esc(tx('objets cités avec votre recherche, regroupés par nom (cliquez pour les chercher)', 'items quoted with your search, grouped by name (click to search)'))}</span></h4>
    <div class="th-items"><table class="data small"><thead><tr><th>${esc(tx('Objet', 'Item'))}</th><th class="num">${esc(t('trade.f.sell'))}</th><th class="num">${esc(t('trade.f.buy'))}</th><th class="num">${esc(tx('Prix vente', 'Ask'))}</th><th class="num">${esc(tx('Prix achat', 'Bid'))}</th><th>${esc(tx('Dernière fois', 'Last seen'))}</th></tr></thead>
      <tbody>${top.map((it) => `<tr><td><button class="th-item" data-q="${esc(it.name)}">${esc(it.name)}</button></td><td class="num">${it.sell}</td><td class="num">${it.buy}</td><td class="num">${itemPrice(it, 'sell')}</td><td class="num">${itemPrice(it, 'buy')}</td><td class="small muted">${day(it.last)}</td></tr>`).join('') || `<tr><td colspan="6" class="muted">—</td></tr>`}</tbody></table></div>
    <p class="small muted">${esc(tx('Astuce : mettez une expression entre guillemets (« "tormented shield" ») pour une recherche exacte. Les prix sont des prix demandés ou proposés dans le canal, pas des ventes conclues ; les valeurs aberrantes (fautes de frappe, lots) sont écartées.', 'Tip: quote a phrase ("tormented shield") for an exact search. Prices are asked or offered in chat, not completed sales; outliers (typos, bundles) are ignored.'))}</p>
    <div class="th-tip" hidden></div>`;

  const tip = el.querySelector('.th-tip');
  const showTip = (anchor, html) => {
    tip.innerHTML = html; tip.hidden = false;
    const rb = el.getBoundingClientRect(), ra = anchor.getBoundingClientRect();
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = ra.left - rb.left + ra.width / 2 - w / 2; let y = ra.top - rb.top - h - 8;
    if (y < 0) y = ra.bottom - rb.top + 8;
    tip.style.transform = `translate(${Math.round(Math.max(4, Math.min(rb.width - w - 4, x)))}px, ${Math.round(y)}px)`;
  };
  const hideTip = () => { tip.hidden = true; };

  priceChart(el.querySelector('#th-price'), rows, unit, showTip, hideTip);
  volumeChart(el.querySelector('#th-vol'), rows, showTip, hideTip);

  el.querySelector('.th-units')?.addEventListener('click', (e) => { const b = e.target.closest('[data-unit]'); if (b) opts.onUnit?.(b.dataset.unit); });
  el.querySelector('.th-items').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) opts.onSearch?.(b.dataset.q); });
  return { unit, stats: { unit, sell: median(sellAll), buy: median(buyAll), nSell: sellAll.length, nBuy: buyAll.length, counts } };
}

// ---------------------------------------------------------------- courbe des prix (médiane hebdomadaire)
function priceChart(host, rows, unit, showTip, hideTip) {
  const W = Math.max(300, Math.round(host.clientWidth || 640)), H = W < 480 ? 200 : 230, L = 46, R = 58, T = 14, B = 30;
  const max = niceMax(Math.max(0, ...rows.flatMap((r) => [r.mSell, r.mBuy].filter((v) => v != null))) * 1.1);
  const x = (i) => L + (i + 0.5) * ((W - L - R) / WEEKS);
  const y = (v) => T + (H - T - B) * (1 - v / max);
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'th-svg', role: 'img' });
  for (let k = 0; k <= 4; k++) {
    const v = (max / 4) * k, yy = y(v);
    svg.append(svgEl('line', { x1: L, x2: W - R, y1: yy, y2: yy, class: 'th-grid' }));
    const tl = svgEl('text', { x: L - 6, y: yy + 4, class: 'th-ax', 'text-anchor': 'end' }); tl.textContent = `${nf(v)}${k ? unit : ''}`; svg.append(tl);
  }
  rows.forEach((r, i) => { if (i % (W < 480 ? 3 : 2) === 0) { const tl = svgEl('text', { x: x(i), y: H - 8, class: 'th-ax', 'text-anchor': 'middle' }); tl.textContent = day(r.start); svg.append(tl); } });
  const cross = svgEl('line', { y1: T, y2: H - B, class: 'th-cross', visibility: 'hidden' }); svg.append(cross);
  ['buy', 'sell'].forEach((side) => {
    const key = side === 'sell' ? 'mSell' : 'mBuy';
    // segments continus (une semaine sans prix interrompt la ligne)
    let d = '', pen = false;
    rows.forEach((r, i) => { if (r[key] == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(r[key]).toFixed(1)}`; pen = true; });
    if (d) svg.append(svgEl('path', { d, class: `th-line ${side}` }));
    rows.forEach((r, i) => { if (r[key] != null) svg.append(svgEl('circle', { cx: x(i), cy: y(r[key]), r: 4, class: `th-dot ${side}` })); });
    // étiquette directe au dernier point
    let lastI = -1; rows.forEach((r, i) => { if (r[key] != null) lastI = i; });
    if (lastI >= 0) {
      // écarte les deux étiquettes quand les dernières valeurs sont proches
      const other = rows[lastI][side === 'sell' ? 'mBuy' : 'mSell'];
      const close = other != null && Math.abs(y(other) - y(rows[lastI][key])) < 14;
      const dy = !close ? 4 : rows[lastI][key] >= other ? -4 : 13;
      const tl = svgEl('text', { x: x(lastI) + 8, y: y(rows[lastI][key]) + dy, class: 'th-dl' });
      tl.textContent = `${side === 'sell' ? 'WTS' : 'WTB'} ${nf(rows[lastI][key])}${unit}`; svg.append(tl);
    }
  });
  if (!rows.some((r) => r.mSell != null || r.mBuy != null)) {
    const tl = svgEl('text', { x: W / 2, y: H / 2, class: 'th-ax', 'text-anchor': 'middle' }); tl.textContent = tx('Aucun prix dans cette monnaie', 'No price in this currency'); svg.append(tl);
  }
  const hit = svgEl('rect', { x: L, y: T, width: W - L - R, height: H - T - B, fill: 'transparent' }); svg.append(hit);
  host.replaceChildren(svg);
  let cur = -1;
  const show = (i) => {
    cur = Math.max(0, Math.min(WEEKS - 1, i)); const r = rows[cur];
    cross.setAttribute('x1', x(cur)); cross.setAttribute('x2', x(cur)); cross.setAttribute('visibility', 'visible');
    const line = (side, m, c, lo, hi) => `<div><i class="k ${side}"></i><b>${m == null ? '—' : nf(m) + unit}</b> <span>${esc(t(`trade.f.${side}`))}${c ? ` · ${c} ${tx('prix', 'prices')} · ${nf(lo)}–${nf(hi)}${unit}` : ''}</span></div>`;
    const anchor = svg.querySelectorAll('.th-cross')[0];
    showTip(anchor, `<small>${esc(tx('Semaine du', 'Week of'))} ${esc(day(r.start))}</small>${line('sell', r.mSell, r.cSell, r.minSell, r.maxSell)}${line('buy', r.mBuy, r.cBuy, r.minBuy, r.maxBuy)}`);
  };
  const clear = () => { cross.setAttribute('visibility', 'hidden'); hideTip(); cur = -1; };
  hit.addEventListener('pointermove', (e) => { const b = svg.getBoundingClientRect(); const px = ((e.clientX - b.left) / b.width) * W; show(Math.floor((px - L) / ((W - L - R) / WEEKS))); });
  hit.addEventListener('pointerleave', clear);
  host.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show((cur < 0 ? WEEKS - 1 : cur) + (e.key === 'ArrowRight' ? 1 : -1)); } if (e.key === 'Escape') clear(); });
  host.addEventListener('blur', clear);
}

// ---------------------------------------------------------------- volume d'annonces (barres groupées)
function volumeChart(host, rows, showTip, hideTip) {
  const W = Math.max(300, Math.round(host.clientWidth || 640)), H = 190, L = 40, R = 8, T = 12, B = 30;
  const max = niceMax(Math.max(1, ...rows.flatMap((r) => [r.nSell, r.nBuy])));
  const slot = (W - L - R) / WEEKS, bw = Math.min(22, (slot - 10) / 2);
  const y = (v) => T + (H - T - B) * (1 - v / max);
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'th-svg', role: 'img' });
  for (let k = 0; k <= 4; k++) {
    const v = (max / 4) * k, yy = y(v);
    svg.append(svgEl('line', { x1: L, x2: W - R, y1: yy, y2: yy, class: 'th-grid' }));
    const tl = svgEl('text', { x: L - 6, y: yy + 4, class: 'th-ax', 'text-anchor': 'end' }); tl.textContent = nf(v); svg.append(tl);
  }
  // barre aux coins supérieurs arrondis (4 px), posée sur la ligne de base
  const bar = (x0, v, cls) => {
    const y0 = y(v), yb = y(0), h = yb - y0, r = Math.min(4, h / 2, bw / 2);
    const d = h <= 0 ? '' : `M${x0},${yb}V${y0 + r}Q${x0},${y0} ${x0 + r},${y0}H${x0 + bw - r}Q${x0 + bw},${y0} ${x0 + bw},${y0 + r}V${yb}Z`;
    return svgEl('path', { d, class: `th-bar ${cls}` });
  };
  rows.forEach((r, i) => {
    const cx = L + (i + 0.5) * slot;
    const g = svgEl('g', { class: 'th-bars', tabindex: '0' });
    g.append(svgEl('rect', { x: cx - slot / 2, y: T, width: slot, height: H - T - B, fill: 'transparent' }));
    g.append(bar(cx - bw - 1, r.nSell, 'sell'), bar(cx + 1, r.nBuy, 'buy'));
    const on = () => showTip(g, `<small>${esc(tx('Semaine du', 'Week of'))} ${esc(day(r.start))}</small><div><i class="k sell box"></i><b>${r.nSell}</b> <span>${esc(t('trade.f.sell'))}</span></div><div><i class="k buy box"></i><b>${r.nBuy}</b> <span>${esc(t('trade.f.buy'))}</span></div>`);
    g.addEventListener('pointerenter', on); g.addEventListener('focus', on);
    g.addEventListener('pointerleave', hideTip); g.addEventListener('blur', hideTip);
    svg.append(g);
    if (i % (W < 480 ? 3 : 2) === 0) { const tl = svgEl('text', { x: cx, y: H - 8, class: 'th-ax', 'text-anchor': 'middle' }); tl.textContent = day(r.start); svg.append(tl); }
  });
  host.replaceChildren(svg);
}
