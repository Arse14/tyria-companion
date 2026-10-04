// Bibliothèque de symboles et rendu des schémas de mécaniques (CDCF End-Game v2.0, § 7.3).
// Un schéma est un objet déclaratif, vu de dessus, dans un repère 0..100 × 0..100 :
//   { arena: 'circle' | 'square' | 'rect' | 'ring' | 'none', texture?: clé de TEXTURES,
//     zones: [{ type: 'circle'|'cone'|'line'|'rect'|'ring'|'path', x, y, r|w|h|len|angle|spread|points, color: 'green'|'orange'|'red'|'blue'|'purple'|'white'|'grey', label?, dashed?, anim?: 'telegraph'|'pulse'|'sweep'|'none' }],
//     boss: { x, y, r?, label?, facing? } | [ ... ],
//     players: [{ x, y, role?: clé de ROLES2 | 'any', label?, to?: [x, y] }],
//     arrows: [{ from: [x, y], to: [x, y], color?, label?, curve?, dashed? }],
//     numbers: [{ x, y, n }],
//     labels: [{ x, y, text, size? }],
//     steps: [ { ...sous-schéma partiel fusionné avec la base, title } ]   // variante « étape par étape »
//     legend: false | [...] (sinon légende automatique) }
// Couleurs du jeu : vert = aller dedans, orange / rouge = sortir, bleu = électrique / téléportation.
//
// v0.79 — « comme sur Hardstuck » : le sol de l'arène est texturé (pierre, herbe, sable, glace, lave, eau, métal, jade,
// bois, marbre, vide) et le schéma est animé : les zones orange / rouges se remplissent comme les télégraphes du jeu,
// les vertes et bleues pulsent, les cônes balaient, les flèches coulent et un joueur placé au départ d'une flèche se
// déplace le long de celle-ci (fantôme) pour montrer le placement de l'équipe. Les animations sont du SMIL (SVG natif,
// WebView2 et Android), coupées si « réduire les animations » est activé ou via le bouton Animations du guide.
// v0.81 — une capture du Guild Wars 2 Wiki (data/eg-photos.js) peut se poser sous le calque vectoriel : sol de la
// plateforme si elle est vue de dessus, fond d'ambiance assombri sinon. Crédit cliquable sous le schéma (visionneuse).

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

/** Sols procéduraux : bruit (feTurbulence) teinté, plus un motif de dalles ou de veines selon la matière. */
export const TEXTURES = {
  stone: { base: '#5a5650', dark: '#2d2b28', light: '#8a847a', freq: '0.9', oct: 3, tiles: 10, fr: 'pierre', en: 'stone' },
  marble: { base: '#6e6a66', dark: '#3a3735', light: '#b9b3ab', freq: '0.02 0.08', oct: 4, tiles: 14, fr: 'marbre', en: 'marble' },
  grass: { base: '#3f6b35', dark: '#1f3a1a', light: '#78a65b', freq: '1.4', oct: 3, fr: 'herbe', en: 'grass' },
  sand: { base: '#a98b5c', dark: '#6b5636', light: '#e0c48e', freq: '0.6', oct: 2, fr: 'sable', en: 'sand' },
  ice: { base: '#7fa6c4', dark: '#3a5a78', light: '#d6ecf7', freq: '0.05 0.12', oct: 2, cracks: '#e8f6ff', fr: 'glace', en: 'ice' },
  lava: { base: '#4a3028', dark: '#1a0e0c', light: '#7d4a3a', freq: '0.08', oct: 3, cracks: '#ff7a2a', glow: true, fr: 'roche et lave', en: 'rock and lava' },
  water: { base: '#2f6f8a', dark: '#163a4c', light: '#5fb2cc', freq: '0.03 0.2', oct: 2, fr: 'eau', en: 'water' },
  metal: { base: '#4b5461', dark: '#242a33', light: '#8c97a6', freq: '0.3', oct: 2, tiles: 8, fr: 'métal', en: 'metal' },
  jade: { base: '#2f7a6a', dark: '#163f37', light: '#7fd0b8', freq: '0.04 0.1', oct: 3, tiles: 12, fr: 'jade', en: 'jade' },
  wood: { base: '#5e4229', dark: '#2e1d10', light: '#96703f', freq: '0.02 0.6', oct: 2, planks: 7, fr: 'bois', en: 'wood' },
  void: { base: '#2a1f3d', dark: '#120b1f', light: '#5a4a7a', freq: '0.9', oct: 2, stars: true, fr: 'vide / Brumes', en: 'void / Mists' },
  // Environnements (hors de la plateforme)
  rock: { base: '#4a4440', dark: '#1e1b19', light: '#7a716a', freq: '0.06', oct: 4, fr: 'roche', en: 'rock' },
  snow: { base: '#b9c6d2', dark: '#6f8395', light: '#f2f7fb', freq: '0.5', oct: 2, fr: 'neige', en: 'snow' },
  forest: { base: '#24401f', dark: '#0e1c0c', light: '#4f7a3a', freq: '0.12', oct: 4, fr: 'forêt', en: 'forest' },
  sky: { base: '#5b7fa6', dark: '#2a3f5c', light: '#c7d9ea', freq: '0.02 0.05', oct: 3, fr: 'ciel', en: 'sky' },
};

const num = (v, d = 0) => (typeof v === 'number' ? v : d);
const pt = (p) => `${p[0]},${p[1]}`;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
let seq = 0;

// ------------------------------------------------------------------ sols
function textureDefs(uid, tx, anim, sfx = '') {
  const t = TEXTURES[tx] || TEXTURES.stone;
  uid = `${uid}${sfx}`;
  const rip = tx === 'water' && anim ? `<animate attributeName="baseFrequency" values="0.03 0.2;0.035 0.24;0.03 0.2" dur="9s" repeatCount="indefinite"/>` : '';
  const lav = tx === 'lava' && anim ? `<animate attributeName="flood-opacity" values=".55;.95;.55" dur="4s" repeatCount="indefinite"/>` : '';
  return `<defs>
    <filter id="tx-${uid}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feFlood flood-color="${t.base}" result="base"/>
      <feTurbulence type="fractalNoise" baseFrequency="${t.freq}" numOctaves="${t.oct}" seed="${(parseInt(uid, 10) % 7) + 2}" result="noise">${rip}</feTurbulence>
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="alpha"/>
      <feFlood flood-color="${t.light}" result="lightc"/><feComposite in="lightc" in2="alpha" operator="in" result="lightn"/>
      <feBlend in="base" in2="lightn" mode="overlay" result="mix"/>
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -1.2 0 0 1" result="alpha2"/>
      <feFlood flood-color="${t.dark}" result="darkc"/><feComposite in="darkc" in2="alpha2" operator="in" result="darkn"/>
      <feBlend in="mix" in2="darkn" mode="multiply" result="floor"/>
      ${t.cracks ? `<feTurbulence type="turbulence" baseFrequency="0.04" numOctaves="2" seed="${parseInt(uid, 10) % 5}" result="cr"/>
      <feColorMatrix in="cr" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 9 0 0 -4.6" result="crA"/>
      <feFlood flood-color="${t.cracks}" flood-opacity="${t.glow ? '.8' : '.5'}" result="crc">${lav}</feFlood><feComposite in="crc" in2="crA" operator="in" result="crn"/>
      <feBlend in="floor" in2="crn" mode="screen" result="floor2"/>` : '<feOffset in="floor" dx="0" dy="0" result="floor2"/>'}
      <feComposite in="floor2" in2="SourceGraphic" operator="in"/>
    </filter>
    ${t.tiles ? `<pattern id="tl-${uid}" width="${t.tiles}" height="${t.tiles}" patternUnits="userSpaceOnUse" patternTransform="rotate(${parseInt(uid, 10) % 2 ? 0 : 45})"><path d="M${t.tiles},0 L0,0 L0,${t.tiles}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".6"/></pattern>` : ''}
    ${t.planks ? `<pattern id="tl-${uid}" width="100" height="${t.planks}" patternUnits="userSpaceOnUse"><path d="M0,0 L100,0" stroke="rgba(0,0,0,.4)" stroke-width=".6"/></pattern>` : ''}
    ${t.stars ? `<pattern id="tl-${uid}" width="23" height="19" patternUnits="userSpaceOnUse"><circle cx="4" cy="6" r=".5" fill="rgba(255,255,255,.55)"/><circle cx="15" cy="13" r=".35" fill="rgba(255,255,255,.4)"/><circle cx="19" cy="3" r=".3" fill="rgba(255,255,255,.3)"/></pattern>` : ''}
    <radialGradient id="vg-${uid}" cx="50%" cy="50%" r="60%"><stop offset="55%" stop-color="rgba(0,0,0,0)"/><stop offset="100%" stop-color="rgba(0,0,0,.55)"/></radialGradient>
  </defs>`;
}

function arenaShape(a, extra) {
  if (a === 'circle' || a === 'ring') return `<circle cx="50" cy="50" r="46" ${extra}/>`;
  if (a === 'square') return `<rect x="6" y="6" width="88" height="88" rx="3" ${extra}/>`;
  if (a === 'rect') return `<rect x="4" y="18" width="92" height="64" rx="3" ${extra}/>`;
  return `<rect x="0" y="0" width="100" height="100" ${extra}/>`;
}

/** Dallage radial (plateformes rondes) ou quadrillage (plateformes carrées), sous les repères. */
function slabs(a, lib) {
  const out = [];
  const st = `fill="none" stroke="rgba(0,0,0,.33)" stroke-width=".5"`;
  if (lib?.slabs && (a === 'circle' || a === 'ring')) {
    const { radial = 0, rings = 0 } = lib.slabs;
    for (let i = 1; i <= rings; i++) out.push(`<circle cx="50" cy="50" r="${(46 * i) / (rings + 1)}" ${st}/>`);
    for (let i = 0; i < radial; i++) { const [x, y] = [50 + 46 * Math.cos(deg((360 / radial) * i)), 50 + 46 * Math.sin(deg((360 / radial) * i))]; out.push(`<path d="M50,50 L${x},${y}" ${st}/>`); }
  }
  if (lib?.grid && a !== 'circle' && a !== 'ring') {
    const n = lib.grid, x0 = a === 'rect' ? 4 : 6, y0 = a === 'rect' ? 18 : 6, w = a === 'rect' ? 92 : 88, h = a === 'rect' ? 64 : 88;
    for (let i = 1; i < n; i++) out.push(`<path d="M${x0 + (w * i) / n},${y0} v${h}" ${st}/><path d="M${x0},${y0 + (h * i) / n} h${w}" ${st}/>`);
  }
  return out.join('');
}

const POOL = { lava: ['#ff7a2a', '#7a2a0a'], water: ['#7fd0ff', '#1b4a66'], poison: ['#8ee04a', '#2a4a12'], oil: ['#444', '#000'] };
/** Repères fixes de l'arène (pylônes, piliers, tremplins, bassins, torches, plateformes annexes…). */
function feature(f, uid, anim) {
  const c = COLORS[f.color] || COLORS.white;
  switch (f.t) {
    case 'sector': { // portion de disque colorée (Gardien de la Vallée…)
      const a0 = deg(f.a0 - 90), a1 = deg(((f.a1 - f.a0 + 360) % 360) + f.a0 - 90), r = 46;
      const large = ((f.a1 - f.a0 + 360) % 360) > 180 ? 1 : 0;
      return `<path d="M50,50 L${50 + r * Math.cos(a0)},${50 + r * Math.sin(a0)} A${r},${r} 0 ${large},1 ${50 + r * Math.cos(a1)},${50 + r * Math.sin(a1)} Z" fill="${c.stroke}" opacity=".13"/><path d="M50,50 L${50 + r * Math.cos(a0)},${50 + r * Math.sin(a0)}" stroke="rgba(243,236,221,.5)" stroke-width=".8"/>`;
    }
    case 'pylon': return `<g><circle cx="${f.x}" cy="${f.y}" r="4.2" fill="${c.stroke}" opacity=".25">${anim ? `<animate attributeName="r" values="3.6;5;3.6" dur="3s" repeatCount="indefinite"/>` : ''}</circle><path d="M${f.x},${f.y - 2.8} l2.4,1.4 v2.8 l-2.4,1.4 l-2.4,-1.4 v-2.8 z" fill="${c.stroke}" stroke="#15161d" stroke-width=".6"/></g>`;
    case 'pillar': return `<circle cx="${f.x}" cy="${f.y}" r="${f.r || 3}" fill="#6a645c" stroke="#1d1a17" stroke-width=".8"/><circle cx="${f.x - (f.r || 3) * 0.3}" cy="${f.y - (f.r || 3) * 0.3}" r="${(f.r || 3) * 0.45}" fill="rgba(255,255,255,.18)"/>`;
    case 'pad': return `<g><circle cx="${f.x}" cy="${f.y}" r="${f.r || 4}" fill="rgba(120,200,255,.25)" stroke="#9fd6ff" stroke-width=".8"/><path d="M${f.x - 1.6},${f.y + 1} l1.6,-2.2 l1.6,2.2" fill="none" stroke="#dff2ff" stroke-width=".8"/>${anim ? `<circle cx="${f.x}" cy="${f.y}" r="${f.r || 4}" fill="none" stroke="#9fd6ff" stroke-width=".6"><animate attributeName="r" values="${(f.r || 4) * 0.5};${(f.r || 4) + 1.5}" dur="2.2s" repeatCount="indefinite"/><animate attributeName="opacity" values=".8;0" dur="2.2s" repeatCount="indefinite"/></circle>` : ''}</g>`;
    case 'pool': { const [hi, lo] = POOL[f.kind] || POOL.water; return `<radialGradient id="pl-${uid}-${f.x}-${f.y}"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></radialGradient><circle cx="${f.x}" cy="${f.y}" r="${f.r || 6}" fill="url(#pl-${uid}-${f.x}-${f.y})" opacity=".9">${anim && f.kind === 'lava' ? `<animate attributeName="opacity" values=".75;1;.75" dur="3.5s" repeatCount="indefinite"/>` : ''}</circle>`; }
    case 'platform': return f.r != null ? `<circle cx="${f.x}" cy="${f.y}" r="${f.r}" fill="rgba(243,236,221,.14)" stroke="rgba(243,236,221,.5)" stroke-width=".9"/>` : `<rect x="${f.x - f.w / 2}" y="${f.y - f.h / 2}" width="${f.w}" height="${f.h}" rx="1.5" fill="rgba(243,236,221,.14)" stroke="rgba(243,236,221,.5)" stroke-width=".9"/>`;
    case 'torch': return `<g><circle cx="${f.x}" cy="${f.y}" r="3.5" fill="#ff9a3c" opacity=".3">${anim ? `<animate attributeName="r" values="3;4.4;3" dur="1.6s" repeatCount="indefinite"/>` : ''}</circle><circle cx="${f.x}" cy="${f.y}" r="1.3" fill="#ffd36b"/></g>`;
    case 'hole': return `<circle cx="${f.x}" cy="${f.y}" r="${f.r || 6}" fill="#0b0a10" stroke="rgba(0,0,0,.6)" stroke-width="1"/>`;
    case 'bush': return `<circle cx="${f.x}" cy="${f.y}" r="${f.r || 4}" fill="#3f7a35" stroke="#1d3a17" stroke-width=".7"/><circle cx="${f.x - 1}" cy="${f.y - 1}" r="${(f.r || 4) * 0.5}" fill="rgba(160,220,120,.35)"/>`;
    case 'marker': return `<circle cx="${f.x}" cy="${f.y}" r="1.8" fill="none" stroke="rgba(243,236,221,.7)" stroke-width=".7"/>${f.label ? `<text x="${f.x}" y="${f.y + 4.6}" class="dg-zl" text-anchor="middle">${esc(f.label)}</text>` : ''}`;
    case 'wall': return `<rect x="${f.x - f.len / 2}" y="${f.y - 1.2}" width="${f.len}" height="2.4" rx=".6" transform="rotate(${f.angle || 0} ${f.x} ${f.y})" fill="#5a544c" stroke="#1d1a17" stroke-width=".6"/>`;
    case 'conduit': return `<g><circle cx="${f.x}" cy="${f.y}" r="3" fill="#2b3a4a" stroke="#9fd6ff" stroke-width=".8"/><path d="M${f.x},${f.y - 2} v4 M${f.x - 2},${f.y} h4" stroke="#9fd6ff" stroke-width=".7"/></g>`;
    case 'stairs': return `<g transform="rotate(${f.angle || 0} ${f.x} ${f.y})"><rect x="${f.x - f.w / 2}" y="${f.y - f.h / 2}" width="${f.w}" height="${f.h}" fill="rgba(0,0,0,.18)"/>${[0.25, 0.5, 0.75].map((k) => `<path d="M${f.x - f.w / 2},${f.y - f.h / 2 + f.h * k} h${f.w}" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>`).join('')}</g>`;
    default: return '';
  }
}
const deg = (a) => (a * Math.PI) / 180;

/**
 * Capture du wiki (v0.81) posée sous le calque vectoriel. `fit: 'floor'` : la capture (vue de dessus) devient le sol de la
 * plateforme, découpée à sa forme ; `fit: 'ambient'` : elle remplit tout le fond, assombrie, et l'arène reste dessinée dessus.
 * Le sol texturé est toujours rendu dessous : masquer `.dg-photo` (classe `no-photo` sur le guide) le fait réapparaître.
 */
function photoLayer(a, uid, photo) {
  if (!photo?.src) return '';
  const z = Math.max(1, Number(photo.zoom) || 1), S = 100 * z;
  const [px = 0.5, py = 0.5] = photo.pos || [];
  const x = -(S - 100) * px, y = -(S - 100) * py;
  const img = `<image href="${esc(photo.src)}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${S}" height="${S}" preserveAspectRatio="xMidYMid slice"/>`;
  if (photo.fit === 'floor') {
    return `<g class="dg-photo floor"><clipPath id="cp-${uid}">${arenaShape(a, '')}</clipPath>
      <g clip-path="url(#cp-${uid})">${img}${arenaShape(a, `fill="rgba(5,4,10,.28)"`)}</g></g>`;
  }
  return `<g class="dg-photo ambient">${img}<rect x="0" y="0" width="100" height="100" fill="rgba(5,4,10,.52)"/>
    <rect x="0" y="0" width="100" height="100" fill="url(#vg-${uid}o)"/>
    ${arenaShape(a, `fill="rgba(5,4,10,.22)" stroke="rgba(0,0,0,.5)" stroke-width="2.4"`)}</g>`;
}

/** Arène complète : environnement texturé autour, sol texturé de la forme de la plateforme, dallage, repères fixes. */
function arena(a, uid, lib, anim, photo = null) {
  const floorTx = lib.floor || 'stone', outTx = lib.outside || 'rock';
  const t = TEXTURES[floorTx] || TEXTURES.stone;
  const hasPattern = t.tiles || t.planks || t.stars;
  const floor = photo?.fit === 'floor';
  return `<rect x="0" y="0" width="100" height="100" fill="${(TEXTURES[outTx] || TEXTURES.rock).base}" filter="url(#tx-${uid}o)"/>
    <rect x="0" y="0" width="100" height="100" fill="rgba(5,4,10,.45)"/>
    ${photo?.fit === 'ambient' ? photoLayer(a, uid, photo) : ''}
    <g class="dg-floor"><g class="dg-fl"${photo?.fit === 'ambient' ? ' style="opacity:.45"' : ''}>${arenaShape(a, `fill="rgba(0,0,0,.5)" transform="translate(1.2 1.6)"`)}
    ${arenaShape(a, `fill="${t.base}" filter="url(#tx-${uid})"`)}
    ${hasPattern ? arenaShape(a, `fill="url(#tl-${uid})"`) : ''}</g>
    ${floor ? photoLayer(a, uid, photo) : ''}
    ${slabs(a, lib)}
    ${arenaShape(a, `fill="url(#vg-${uid})"`)}
    ${arenaShape(a, `fill="none" stroke="rgba(243,236,221,.6)" stroke-width="1.2"`)}
    ${a === 'ring' ? `<circle cx="50" cy="50" r="18" fill="#0b0a10" stroke="rgba(243,236,221,.4)" stroke-width="1"/>` : ''}
    ${(lib.features || []).map((f) => feature(f, uid, anim)).join('')}</g>`;
}

// ------------------------------------------------------------------ zones (avec télégraphes animés)
function zoneShape(z, common) {
  if (z.type === 'circle') return `<circle cx="${z.x}" cy="${z.y}" r="${num(z.r, 8)}" ${common}/>`;
  if (z.type === 'ring') return `<circle cx="${z.x}" cy="${z.y}" r="${num(z.r, 8)}" ${common}/>`;
  if (z.type === 'rect') return `<rect x="${z.x - num(z.w, 10) / 2}" y="${z.y - num(z.h, 10) / 2}" width="${num(z.w, 10)}" height="${num(z.h, 10)}" rx="1" transform="rotate(${num(z.angle)} ${z.x} ${z.y})" ${common}/>`;
  if (z.type === 'line') return `<rect x="${z.x}" y="${z.y - num(z.w, 4) / 2}" width="${num(z.len, 30)}" height="${num(z.w, 4)}" transform="rotate(${num(z.angle)} ${z.x} ${z.y})" ${common}/>`;
  if (z.type === 'cone') {
    const a = (num(z.angle) * Math.PI) / 180, s = ((num(z.spread, 60) / 2) * Math.PI) / 180, r = num(z.r, 30);
    const p1 = [z.x + r * Math.cos(a - s), z.y + r * Math.sin(a - s)], p2 = [z.x + r * Math.cos(a + s), z.y + r * Math.sin(a + s)];
    return `<path d="M${z.x},${z.y} L${pt(p1)} A${r},${r} 0 ${num(z.spread, 60) > 180 ? 1 : 0},1 ${pt(p2)} Z" ${common}/>`;
  }
  if (z.type === 'path') return `<polygon points="${(z.points || []).map(pt).join(' ')}" ${common}/>`;
  return '';
}

function zone(z, i, anim, delay) {
  const c = COLORS[z.color] || COLORS.white;
  const dash = z.dashed ? 'stroke-dasharray="3 2"' : '';
  const isRing = z.type === 'ring';
  const common = isRing ? `fill="none" stroke="${c.stroke}" stroke-width="${num(z.width, 3)}" opacity=".8" ${dash}` : `fill="${c.fill}" stroke="${c.stroke}" stroke-width="1.2" ${dash}`;
  let shape = zoneShape(z, common);
  const mode = z.anim || (z.color === 'orange' || z.color === 'red' ? 'telegraph' : z.color === 'green' || z.color === 'blue' || z.color === 'purple' ? 'pulse' : 'none');
  if (anim && mode !== 'none') {
    const dur = z.color === 'red' ? '2.6s' : '3.2s', begin = `${delay}s`;
    if (mode === 'telegraph' && !isRing) {
      // Remplissage façon télégraphe du jeu : la zone pleine grandit du centre jusqu'au bord puis « explose » (flash).
      const grow = z.type === 'circle'
        ? `<circle cx="${z.x}" cy="${z.y}" r="0" fill="${c.stroke}" opacity=".45"><animate attributeName="r" values="0;${num(z.r, 8)};${num(z.r, 8)}" keyTimes="0;.85;1" dur="${dur}" begin="${begin}" repeatCount="indefinite"/><animate attributeName="opacity" values=".35;.55;0" keyTimes="0;.85;1" dur="${dur}" begin="${begin}" repeatCount="indefinite"/></circle>`
        : (() => { // mise à l'échelle autour du point d'origine de la zone (centre du rectangle, départ de la ligne, sommet du cône)
          const ox = num(z.x, (z.points || [[50, 50]])[0][0]), oy = num(z.y, (z.points || [[50, 50]])[0][1]);
          const from = z.type === 'line' ? '0 1' : '0 0';
          return `<g transform="translate(${ox} ${oy})"><g><g transform="translate(${-ox} ${-oy})">${zoneShape(z, `fill="${c.stroke}" opacity=".45"`)}</g><animateTransform attributeName="transform" type="scale" values="${from};1 1;1 1" keyTimes="0;.85;1" dur="${dur}" begin="${begin}" repeatCount="indefinite"/><animate attributeName="opacity" values=".35;.55;0" keyTimes="0;.85;1" dur="${dur}" begin="${begin}" repeatCount="indefinite"/></g></g>`;
        })();
      shape += grow;
    } else if (mode === 'telegraph' && isRing) {
      shape += `<circle cx="${z.x}" cy="${z.y}" r="${num(z.r, 8)}" fill="none" stroke="${c.stroke}" stroke-width="1"><animate attributeName="r" values="${Math.max(2, num(z.r, 8) - 6)};${num(z.r, 8) + 2}" dur="${dur}" begin="${begin}" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="${dur}" begin="${begin}" repeatCount="indefinite"/></circle>`;
    } else if (mode === 'pulse') {
      shape = shape.replace(/\/>$/, `><animate attributeName="opacity" values="${isRing ? '.5;1;.5' : '.75;1;.75'}" dur="2.4s" begin="${begin}" repeatCount="indefinite"/></${z.type === 'path' ? 'polygon' : z.type === 'cone' ? 'path' : z.type === 'circle' || isRing ? 'circle' : 'rect'}>`);
    } else if (mode === 'sweep' && z.type === 'cone') {
      shape = `<g>${shape}<animateTransform attributeName="transform" type="rotate" from="0 ${z.x} ${z.y}" to="360 ${z.x} ${z.y}" dur="12s" begin="${begin}" repeatCount="indefinite"/></g>`;
    }
  }
  const label = z.label ? `<text x="${z.x}" y="${z.y + (z.type === 'circle' || isRing ? num(z.r, 8) + 4 : 0)}" class="dg-zl" text-anchor="middle">${esc(z.label)}</text>` : '';
  return `<g class="dg-zone" data-i="${i}">${shape}${label}</g>`;
}

// ------------------------------------------------------------------ boss, joueurs, flèches, numéros
function boss(b, anim) {
  const r = num(b.r, 5);
  const face = b.facing != null ? `<path d="M${b.x},${b.y} l${(r + 3) * Math.cos((b.facing * Math.PI) / 180)},${(r + 3) * Math.sin((b.facing * Math.PI) / 180)}" stroke="#ffd36b" stroke-width="1.4" stroke-linecap="round"/>` : '';
  const aura = anim ? `<circle cx="${b.x}" cy="${b.y}" r="${r}" fill="none" stroke="#ffd36b" stroke-width=".8" opacity=".6"><animate attributeName="r" values="${r};${r + 4}" dur="2.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0" dur="2.8s" repeatCount="indefinite"/></circle>` : '';
  return `<g class="dg-boss">${aura}<circle cx="${b.x}" cy="${b.y}" r="${r}" fill="#2b1d12" stroke="#ffd36b" stroke-width="1.6"/>
    <path d="M${b.x - r * 0.55},${b.y - r * 0.2} l${r * 0.55},${-r * 0.7} l${r * 0.55},${r * 0.7} z" fill="#ffd36b"/>${face}
    ${b.label ? `<text x="${b.x}" y="${b.y + r + 4.2}" class="dg-bl" text-anchor="middle">${esc(b.label)}</text>` : ''}</g>`;
}

const token = (p, extra = '') => {
  const role = ROLES2[p.role];
  const col = role ? role.col : '#f3ecdd';
  return `<circle cx="${p.x}" cy="${p.y}" r="2.6" fill="${col}" stroke="#15161d" stroke-width=".9" ${extra}/>`;
};

function player(p, moves, uid) {
  const mv = moves.get(p);
  const ghost = mv ? `<g class="dg-move" opacity=".95">${token({ ...p, x: 0, y: 0 })}<animateMotion dur="3.6s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.25;.75;1" calcMode="linear" rotate="0"><mpath href="#${mv}"/></animateMotion></g>` : '';
  return `<g class="dg-player">${token(p, mv ? 'opacity=".45" stroke-dasharray="1.5 1"' : '')}${ghost}
    ${p.label ? `<text x="${p.x}" y="${p.y - 3.6}" class="dg-pl" text-anchor="middle">${esc(p.label)}</text>` : ''}</g>`;
}

const arrowPath = (a) => {
  const [x1, y1] = a.from, [x2, y2] = a.to;
  return a.curve ? `M${x1},${y1} Q${(x1 + x2) / 2 + (y1 - y2) * 0.35},${(y1 + y2) / 2 + (x2 - x1) * 0.35} ${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`;
};

function arrow(a, i, uid, anim) {
  const col = COLORS[a.color]?.stroke || '#f3ecdd';
  const [x1, y1] = a.from, [x2, y2] = a.to;
  const flow = anim ? `<animate attributeName="stroke-dashoffset" from="10" to="0" dur="1.2s" repeatCount="indefinite"/>` : '';
  return `<g class="dg-arrow"><defs><marker id="dg-head-${uid}-${i}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="${col}"/></marker></defs>
    <path id="dg-ap-${uid}-${i}" d="${arrowPath(a)}" fill="none" stroke="${col}" stroke-width="1.3" marker-end="url(#dg-head-${uid}-${i})" stroke-dasharray="${a.dashed || anim ? (a.dashed ? '3 2' : '6 4') : 'none'}" opacity="${a.dashed ? '.9' : '.85'}">${flow}</path>
    ${a.label ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 2}" class="dg-al" text-anchor="middle">${esc(a.label)}</text>` : ''}</g>`;
}

const number = (n) => `<g class="dg-num"><circle cx="${n.x}" cy="${n.y}" r="3.4" fill="#15161d" stroke="#f3ecdd" stroke-width=".9"/><text x="${n.x}" y="${n.y + 1.4}" class="dg-nl" text-anchor="middle">${esc(String(n.n))}</text></g>`;

/** Légende automatique : couleurs utilisées + rôles des joueurs + boss + sol. */
function legend(spec, lang, tx, photo = null) {
  if (spec.legend === false) return '';
  const items = [];
  const used = new Set((spec.zones || []).map((z) => z.color || 'white'));
  used.forEach((k) => { const c = COLORS[k]; if (c) items.push(`<span><i style="background:${c.fill};border-color:${c.stroke}"></i>${esc(lang === 'en' ? c.en : c.fr)}</span>`); });
  if (spec.boss) items.push(`<span><i class="boss"></i>${esc(lang === 'en' ? 'boss' : 'boss')}</span>`);
  const roles = new Set((spec.players || []).map((p) => p.role).filter((r) => ROLES2[r]));
  roles.forEach((r) => items.push(`<span><i class="dot" style="background:${ROLES2[r].col}"></i>${esc(lang === 'en' ? ROLES2[r].en : ROLES2[r].fr)}</span>`));
  if ((spec.players || []).some((p) => !ROLES2[p.role])) items.push(`<span><i class="dot" style="background:#f3ecdd"></i>${esc(lang === 'en' ? 'player' : 'joueur')}</span>`);
  (spec.legend || []).forEach((l) => items.push(`<span>${esc(typeof l === 'string' ? l : l[lang] || l.fr)}</span>`));
  const t = TEXTURES[tx];
  if (photo?.fit === 'floor') items.push(`<span class="dg-lt"><i style="background:#3a3a44;border-color:#9a94a8"></i>${esc(lang === 'en' ? 'floor: wiki screenshot (top view)' : 'sol : capture du wiki (vue de dessus)')}</span>`);
  else if (t && spec.arena !== 'none') items.push(`<span class="dg-lt"><i style="background:${t.base};border-color:${t.light}"></i>${esc(lang === 'en' ? `floor: ${t.en}` : `sol : ${t.fr}`)}</span>`);
  return items.length ? `<div class="dg-legend">${items.join('')}</div>` : '';
}

/**
 * Rendu d'un schéma (ou de sa série d'étapes) en HTML.
 * @param {object} spec
 * @param {{ lang?: string, title?: string, texture?: string, anim?: boolean }} opts — `texture` : sol par défaut de la rencontre
 *   (le schéma peut le surcharger) ; `anim` : animations SMIL (défaut : vrai sauf « réduire les animations »).
 */
export function diagramHtml(spec, { lang = 'fr', title = '', texture = 'stone', anim = null, arena: lib = null, photo = null } = {}) {
  if (!spec) return '';
  const animate = anim != null ? anim : !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const tx = spec.texture && TEXTURES[spec.texture] ? spec.texture : (lib?.floor || texture);
  const one = (s, idx = null) => {
    const uid = ++seq;
    const bosses = Array.isArray(s.boss) ? s.boss : s.boss ? [s.boss] : [];
    const arrows = s.arrows || [], players = s.players || [];
    // Un joueur placé au départ d'une flèche se déplace le long de celle-ci (fantôme animé).
    const moves = new Map();
    const hazards = [];
    if (animate) arrows.forEach((a, i) => {
      const p = players.find((q) => !moves.has(q) && dist([q.x, q.y], a.from) < 5);
      if (p) { moves.set(p, `dg-ap-${uid}-${i}`); return; }
      // Une zone circulaire au départ d'une flèche voyage le long de celle-ci (trombe, orbe, add qui avance…).
      const z = (s.zones || []).find((q) => q.type === 'circle' && dist([q.x, q.y], a.from) < 9);
      if (z) hazards.push({ z, path: `dg-ap-${uid}-${i}` });
    });
    // L'arène de la bibliothèque s'applique quand le schéma garde sa forme (ou n'en précise pas) ; sinon seuls ses sols sont repris.
    const shape = s.arena || lib?.shape || 'circle';
    const useLib = lib && (shape === lib.shape || (shape === 'ring' && lib.shape === 'circle'));
    const L2 = useLib ? { ...lib, floor: tx } : { shape, floor: tx, outside: lib?.outside || (shape === 'rect' ? 'rock' : 'void'), features: [] };
    const svg = `<svg class="dg ${animate ? 'anim' : ''}" viewBox="0 0 100 100" role="img" aria-label="${esc(title)}" data-texture="${esc(tx)}" data-outside="${esc(L2.outside)}">
      ${textureDefs(uid, tx, animate)}${textureDefs(uid, L2.outside, false, 'o')}
      ${arena(shape, uid, L2, animate, photo)}
      ${(s.zones || []).map((z, i) => zone(z, i, animate, (i % 4) * 0.45)).join('')}
      ${arrows.map((a, i) => arrow(a, i, uid, animate)).join('')}
      ${hazards.map(({ z, path }) => { const c = COLORS[z.color] || COLORS.white; return `<circle cx="0" cy="0" r="${num(z.r, 8)}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="1" opacity=".9"><animateMotion dur="4s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear"><mpath href="#${path}"/></animateMotion><animate attributeName="opacity" values=".9;.9;0" keyTimes="0;.8;1" dur="4s" repeatCount="indefinite"/></circle>`; }).join('')}
      ${bosses.map((b) => boss(b, animate)).join('')}
      ${players.map((p) => player(p, moves, uid)).join('')}
      ${(s.numbers || []).map(number).join('')}
      ${(s.labels || []).map((l) => `<text x="${l.x}" y="${l.y}" class="dg-tl" style="font-size:${num(l.size, 4)}px" text-anchor="middle">${esc(typeof l.text === 'string' ? l.text : l.text[lang] || l.text.fr)}</text>`).join('')}
    </svg>`;
    const cap = idx != null && s.title ? `<figcaption><b>${idx + 1}</b> ${esc(typeof s.title === 'string' ? s.title : s.title[lang] || s.title.fr)}</figcaption>` : '';
    return `<figure class="dg-fig ${photo ? 'has-photo' : ''}">${svg}${cap}</figure>`;
  };
  if (spec.steps?.length) {
    const { steps, ...base } = spec;
    return `<div class="dg-steps">${steps.map((st, i) => one({ ...base, ...st, zones: [...(base.zones || []), ...(st.zones || [])], players: st.players || base.players, arrows: [...(base.arrows || []), ...(st.arrows || [])], numbers: st.numbers || base.numbers }, i)).join('')}</div>${legend(spec, lang, tx, photo)}${credit(photo, lang)}`;
  }
  return `<div class="dg-wrap">${one(spec)}${legend(spec, lang, tx, photo)}${credit(photo, lang)}</div>`;
}

/** Crédit de la capture du wiki, cliquable (visionneuse plein écran : data-photo). */
function credit(photo, lang) {
  if (!photo?.src) return '';
  const txt = photo.credit ? (typeof photo.credit === 'string' ? photo.credit : photo.credit[lang] || photo.credit.fr) : (lang === 'en' ? 'Screenshot: Guild Wars 2 Wiki · © ArenaNet' : 'Capture : Guild Wars 2 Wiki · © ArenaNet');
  return `<button type="button" class="dg-credit" data-photo="${esc(photo.src)}" title="${esc(lang === 'en' ? 'View the screenshot' : 'Voir la capture')}">🖼 ${esc(txt)}</button>`;
}

/** Met en pause / relance toutes les animations des schémas d'un conteneur (bouton « Animations » du guide). */
export function setDiagramsPlaying(root, on) {
  root.querySelectorAll('svg.dg.anim').forEach((svg) => { try { if (on) svg.unpauseAnimations(); else svg.pauseAnimations(); } catch { /* navigateur sans SMIL */ } });
}

/** Petit extrait vidéo (WebM local, muet, en boucle, 10 s max). */
export const clipHtml = (src, title = '') => `<video class="dg-clip" src="${esc(src)}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(title)}"></video>`;
