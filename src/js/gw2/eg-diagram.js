// Bibliothèque de symboles et rendu des schémas de mécaniques (CDCF End-Game v2.0, § 7.3).
// Un schéma est un objet déclaratif, vu de dessus, dans un repère 0..100 × 0..100 :
//   { arena: 'circle' | 'square' | 'rect' | 'ring' | 'none', w?, h?, bg?,
//     zones: [{ type: 'circle'|'cone'|'line'|'rect'|'ring'|'path', x, y, r|w|h|len|angle|spread|points, color: 'green'|'orange'|'red'|'blue'|'purple'|'white'|'grey', label?, dashed? }],
//     boss: { x, y, r?, label?, facing? } | [ ... ],
//     players: [{ x, y, role?: clé de ROLES2 | 'any', label? }],
//     arrows: [{ from: [x, y], to: [x, y], color?, label?, curve? }],
//     numbers: [{ x, y, n }],
//     labels: [{ x, y, text, size? }],
//     steps: [ { ...sous-schéma partiel fusionné avec la base, title } ]   // variante « étape par étape »
//     legend: false | [...] (sinon légende automatique) }
// Couleurs du jeu : vert = aller dedans, orange / rouge = sortir, bleu = électrique / téléportation.

import { esc } from '../util.js';
import { ROLES2 } from '../data/eg-roles.js';

export const COLORS = {
  green: { fill: 'rgba(76, 201, 112, .28)', stroke: '#4cc970', fr: 'zone à rejoindre', en: 'zone to stand in' },
  orange: { fill: 'rgba(255, 154, 60, .30)', stroke: '#ff9a3c', fr: 'zone à quitter', en: 'zone to leave' },
  red: { fill: 'rgba(230, 70, 70, .32)', stroke: '#e64646', fr: 'zone mortelle', en: 'deadly zone' },
  blue: { fill: 'rgba(90, 160, 255, .30)', stroke: '#5aa0ff', fr: 'électrique / téléportation', en: 'electric / teleport' },
  purple: { fill: 'rgba(190, 120, 255, .30)', stroke: '#be78ff', fr: 'magie / lien', en: 'magic / tether' },
  white: { fill: 'rgba(255, 255, 255, .18)', stroke: '#e8e8e8', fr: 'repère', en: 'marker' },
  grey: { fill: 'rgba(160, 160, 160, .18)', stroke: '#9a9a9a', fr: 'obstacle / neutre', en: 'obstacle / neutral' },
};

const num = (v, d = 0) => (typeof v === 'number' ? v : d);
const pt = (p) => `${p[0]},${p[1]}`;

function zone(z, i) {
  const c = COLORS[z.color] || COLORS.white;
  const common = `fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.2" ${z.dashed ? 'stroke-dasharray="3 2"' : ''}`;
  let shape = '';
  if (z.type === 'circle') shape = `<circle cx="${z.x}" cy="${z.y}" r="${num(z.r, 8)}" ${common}/>`;
  else if (z.type === 'ring') shape = `<circle cx="${z.x}" cy="${z.y}" r="${num(z.r, 8)}" fill="none" stroke="${c.stroke}" stroke-width="${num(z.width, 3)}" opacity=".8" ${z.dashed ? 'stroke-dasharray="3 2"' : ''}/>`;
  else if (z.type === 'rect') shape = `<rect x="${z.x - num(z.w, 10) / 2}" y="${z.y - num(z.h, 10) / 2}" width="${num(z.w, 10)}" height="${num(z.h, 10)}" rx="1" transform="rotate(${num(z.angle)} ${z.x} ${z.y})" ${common}/>`;
  else if (z.type === 'line') shape = `<rect x="${z.x}" y="${z.y - num(z.w, 4) / 2}" width="${num(z.len, 30)}" height="${num(z.w, 4)}" transform="rotate(${num(z.angle)} ${z.x} ${z.y})" ${common}/>`;
  else if (z.type === 'cone') {
    const a = (num(z.angle) * Math.PI) / 180, s = ((num(z.spread, 60) / 2) * Math.PI) / 180, r = num(z.r, 30);
    const p1 = [z.x + r * Math.cos(a - s), z.y + r * Math.sin(a - s)], p2 = [z.x + r * Math.cos(a + s), z.y + r * Math.sin(a + s)];
    shape = `<path d="M${z.x},${z.y} L${pt(p1)} A${r},${r} 0 ${num(z.spread, 60) > 180 ? 1 : 0},1 ${pt(p2)} Z" ${common}/>`;
  } else if (z.type === 'path') shape = `<polygon points="${(z.points || []).map(pt).join(' ')}" ${common}/>`;
  const label = z.label ? `<text x="${z.x}" y="${z.y + (z.type === 'circle' || z.type === 'ring' ? num(z.r, 8) + 4 : 0)}" class="dg-zl" text-anchor="middle">${esc(z.label)}</text>` : '';
  return `<g class="dg-zone" data-i="${i}">${shape}${label}</g>`;
}

function boss(b) {
  const r = num(b.r, 5);
  const face = b.facing != null ? `<path d="M${b.x},${b.y} l${(r + 3) * Math.cos((b.facing * Math.PI) / 180)},${(r + 3) * Math.sin((b.facing * Math.PI) / 180)}" stroke="#ffd36b" stroke-width="1.4" stroke-linecap="round"/>` : '';
  return `<g class="dg-boss"><circle cx="${b.x}" cy="${b.y}" r="${r}" fill="#2b1d12" stroke="#ffd36b" stroke-width="1.6"/>
    <path d="M${b.x - r * 0.55},${b.y - r * 0.2} l${r * 0.55},${-r * 0.7} l${r * 0.55},${r * 0.7} z" fill="#ffd36b"/>${face}
    ${b.label ? `<text x="${b.x}" y="${b.y + r + 4.2}" class="dg-bl" text-anchor="middle">${esc(b.label)}</text>` : ''}</g>`;
}

function player(p) {
  const role = ROLES2[p.role];
  const col = role ? role.col : '#f3ecdd';
  return `<g class="dg-player"><circle cx="${p.x}" cy="${p.y}" r="2.6" fill="${col}" stroke="#15161d" stroke-width=".9"/>
    ${p.label ? `<text x="${p.x}" y="${p.y - 3.6}" class="dg-pl" text-anchor="middle">${esc(p.label)}</text>` : ''}</g>`;
}

function arrow(a, i) {
  const col = COLORS[a.color]?.stroke || '#f3ecdd';
  const [x1, y1] = a.from, [x2, y2] = a.to;
  const d = a.curve ? `M${x1},${y1} Q${(x1 + x2) / 2 + (y1 - y2) * 0.35},${(y1 + y2) / 2 + (x2 - x1) * 0.35} ${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`;
  return `<g class="dg-arrow"><path d="${d}" fill="none" stroke="${col}" stroke-width="1.3" marker-end="url(#dg-head-${i})" stroke-dasharray="${a.dashed ? '3 2' : 'none'}"/>
    <defs><marker id="dg-head-${i}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="${col}"/></marker></defs>
    ${a.label ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 2}" class="dg-al" text-anchor="middle">${esc(a.label)}</text>` : ''}</g>`;
}

const number = (n) => `<g class="dg-num"><circle cx="${n.x}" cy="${n.y}" r="3.4" fill="#15161d" stroke="#f3ecdd" stroke-width=".9"/><text x="${n.x}" y="${n.y + 1.4}" class="dg-nl" text-anchor="middle">${esc(String(n.n))}</text></g>`;

function arena(a) {
  const base = `fill="rgba(243,236,221,.05)" stroke="rgba(243,236,221,.45)" stroke-width="1.2"`;
  if (a === 'circle') return `<circle cx="50" cy="50" r="46" ${base}/>`;
  if (a === 'ring') return `<circle cx="50" cy="50" r="46" ${base}/><circle cx="50" cy="50" r="18" fill="rgba(0,0,0,.35)" stroke="rgba(243,236,221,.35)" stroke-width="1"/>`;
  if (a === 'square') return `<rect x="6" y="6" width="88" height="88" rx="3" ${base}/>`;
  if (a === 'rect') return `<rect x="4" y="18" width="92" height="64" rx="3" ${base}/>`;
  return '';
}

/** Légende automatique : couleurs utilisées + rôles des joueurs + boss. */
function legend(spec, lang) {
  if (spec.legend === false) return '';
  const items = [];
  const used = new Set((spec.zones || []).map((z) => z.color || 'white'));
  used.forEach((k) => { const c = COLORS[k]; if (c) items.push(`<span><i style="background:${c.fill};border-color:${c.stroke}"></i>${esc(lang === 'en' ? c.en : c.fr)}</span>`); });
  if (spec.boss) items.push(`<span><i class="boss"></i>${esc(lang === 'en' ? 'boss' : 'boss')}</span>`);
  const roles = new Set((spec.players || []).map((p) => p.role).filter((r) => ROLES2[r]));
  roles.forEach((r) => items.push(`<span><i class="dot" style="background:${ROLES2[r].col}"></i>${esc(lang === 'en' ? ROLES2[r].en : ROLES2[r].fr)}</span>`));
  if ((spec.players || []).some((p) => !ROLES2[p.role])) items.push(`<span><i class="dot" style="background:#f3ecdd"></i>${esc(lang === 'en' ? 'player' : 'joueur')}</span>`);
  (spec.legend || []).forEach((l) => items.push(`<span>${esc(typeof l === 'string' ? l : l[lang] || l.fr)}</span>`));
  return items.length ? `<div class="dg-legend">${items.join('')}</div>` : '';
}

/** Rendu d'un schéma (ou de sa série d'étapes) en HTML. */
export function diagramHtml(spec, { lang = 'fr', title = '' } = {}) {
  if (!spec) return '';
  const one = (s, idx = null) => {
    const bosses = Array.isArray(s.boss) ? s.boss : s.boss ? [s.boss] : [];
    const svg = `<svg class="dg" viewBox="0 0 100 100" role="img" aria-label="${esc(title)}">
      ${arena(s.arena || 'circle')}
      ${(s.zones || []).map(zone).join('')}
      ${(s.arrows || []).map(arrow).join('')}
      ${bosses.map(boss).join('')}
      ${(s.players || []).map(player).join('')}
      ${(s.numbers || []).map(number).join('')}
      ${(s.labels || []).map((l) => `<text x="${l.x}" y="${l.y}" class="dg-tl" style="font-size:${num(l.size, 4)}px" text-anchor="middle">${esc(typeof l.text === 'string' ? l.text : l.text[lang] || l.text.fr)}</text>`).join('')}
    </svg>`;
    const cap = idx != null && s.title ? `<figcaption><b>${idx + 1}</b> ${esc(typeof s.title === 'string' ? s.title : s.title[lang] || s.title.fr)}</figcaption>` : '';
    return `<figure class="dg-fig">${svg}${cap}</figure>`;
  };
  if (spec.steps?.length) {
    const { steps, ...base } = spec;
    return `<div class="dg-steps">${steps.map((st, i) => one({ ...base, ...st, zones: [...(base.zones || []), ...(st.zones || [])], players: st.players || base.players, arrows: [...(base.arrows || []), ...(st.arrows || [])], numbers: st.numbers || base.numbers }, i)).join('')}</div>${legend(spec, lang)}`;
  }
  return `<div class="dg-wrap">${one(spec)}${legend(spec, lang)}</div>`;
}

/** Petit extrait vidéo (WebM local, muet, en boucle, 10 s max). */
export const clipHtml = (src, title = '') => `<video class="dg-clip" src="${esc(src)}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(title)}"></video>`;
