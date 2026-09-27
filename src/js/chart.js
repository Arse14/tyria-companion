// Courbe de prix (Hôtel des ventes, TP-03) : SVG sans dépendance, un seul axe (prix),
// deux séries (vente / achat), réticule + infobulle au survol, légende et étiquettes directes.
// Couleurs validées (vision des couleurs, contraste) : variables CSS --tp-sell / --tp-buy.

import { coins, esc } from './util.js';

const W = 720, H = 260, PAD = { l: 64, r: 16, t: 14, b: 28 };

/**
 * @param {HTMLElement} el
 * @param {{date:string, sell:number|null, buy:number|null}[]} points  (du plus ancien au plus récent)
 * @param {{sell:string, buy:string, lang:string}} labels
 */
export function priceChart(el, points, labels) {
  const pts = points.filter((p) => p.sell || p.buy);
  if (pts.length < 2) { el.innerHTML = `<div class="small muted">${esc(labels.empty || '—')}</div>`; return; }
  const vals = pts.flatMap((p) => [p.sell, p.buy]).filter((v) => v > 0);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = (hi - lo) * 0.08 || hi * 0.05 || 1;
  lo = Math.max(0, lo - pad); hi += pad;
  const x = (i) => PAD.l + (i / (pts.length - 1)) * (W - PAD.l - PAD.r);
  const y = (v) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
  const line = (k) => pts.map((p, i) => (p[k] ? `${i && pts[i - 1][k] ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[k]).toFixed(1)}` : '')).join('');
  const ticks = [0, 1, 2, 3].map((i) => lo + ((hi - lo) * i) / 3);
  const fmtC = (v) => { const g = v / 10000; return g >= 1 ? `${g >= 100 ? Math.round(g) : g.toFixed(g >= 10 ? 1 : 2)} po` : v >= 100 ? `${(v / 100).toFixed(v >= 1000 ? 0 : 1)} pa` : `${Math.round(v)} pc`; };
  const fmtD = (d) => new Date(d).toLocaleDateString(labels.lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short' });
  const last = pts[pts.length - 1];
  const xTicks = [0, Math.floor((pts.length - 1) / 2), pts.length - 1];
  el.innerHTML = `
    <div class="tp-legend"><span><i class="sell"></i>${esc(labels.sell)}</span><span><i class="buy"></i>${esc(labels.buy)}</span></div>
    <div class="tp-chart">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(labels.title || '')}">
        ${ticks.map((v) => `<line class="grid" x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${PAD.l - 8}" y="${y(v) + 4}" text-anchor="end">${fmtC(v)}</text>`).join('')}
        ${xTicks.map((i) => `<text class="ax" x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle'}">${fmtD(pts[i].date)}</text>`).join('')}
        <path class="ln buy" d="${line('buy')}"/><path class="ln sell" d="${line('sell')}"/>
        <line class="cross" y1="${PAD.t}" y2="${H - PAD.b}" x1="-10" x2="-10"/>
        <circle class="dot sell" r="4" cx="-10" cy="-10"/><circle class="dot buy" r="4" cx="-10" cy="-10"/>
        <rect class="hit" x="${PAD.l}" y="0" width="${W - PAD.l - PAD.r}" height="${H}"/>
      </svg>
      <div class="tp-tip" hidden></div>
    </div>
    <div class="small muted tp-last">${esc(fmtD(last.date))} · ${esc(labels.sell)} ${last.sell ? coins(last.sell) : '—'} · ${esc(labels.buy)} ${last.buy ? coins(last.buy) : '—'}</div>`;
  const svg = el.querySelector('svg'), tip = el.querySelector('.tp-tip');
  const cross = svg.querySelector('.cross'), dS = svg.querySelector('.dot.sell'), dB = svg.querySelector('.dot.buy');
  const move = (ev) => {
    const r = svg.getBoundingClientRect();
    const sx = ((ev.clientX - r.left) / r.width) * W;
    const i = Math.max(0, Math.min(pts.length - 1, Math.round(((sx - PAD.l) / (W - PAD.l - PAD.r)) * (pts.length - 1))));
    const p = pts[i], cx = x(i);
    cross.setAttribute('x1', cx); cross.setAttribute('x2', cx);
    dS.setAttribute('cx', p.sell ? cx : -10); dS.setAttribute('cy', p.sell ? y(p.sell) : -10);
    dB.setAttribute('cx', p.buy ? cx : -10); dB.setAttribute('cy', p.buy ? y(p.buy) : -10);
    tip.hidden = false;
    tip.innerHTML = `<b>${esc(fmtD(p.date))}</b><div><i class="sell"></i>${esc(labels.sell)} ${p.sell ? coins(p.sell) : '—'}</div><div><i class="buy"></i>${esc(labels.buy)} ${p.buy ? coins(p.buy) : '—'}</div>${p.sold != null ? `<div class="muted">${esc(labels.sold || '')} ${p.sold.toLocaleString()}</div>` : ''}`;
    const left = (cx / W) * r.width;
    tip.style.left = `${Math.min(r.width - 170, Math.max(0, left + 12))}px`;
  };
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerleave', () => { tip.hidden = true; cross.setAttribute('x1', -10); cross.setAttribute('x2', -10); dS.setAttribute('cx', -10); dB.setAttribute('cx', -10); });
}

/** Mini-courbe de tendance (watchlist). */
export function sparkline(values, cls = '') {
  const v = values.filter((n) => n > 0);
  if (v.length < 2) return '';
  const lo = Math.min(...v), hi = Math.max(...v) || 1;
  const d = v.map((n, i) => `${i ? 'L' : 'M'}${((i / (v.length - 1)) * 100).toFixed(1)},${(28 - ((n - lo) / (hi - lo || 1)) * 24).toFixed(1)}`).join('');
  return `<svg class="tp-spark ${cls}" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
}
