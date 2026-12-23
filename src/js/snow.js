// v0.32 / v0.33 — Particules d'ambiance de la section Guild Wars 1, propres à chaque thème du lanceur :
//   Eye of the North → neige · Tyrie → pétales de coquelicot et pollen · Cantha → pétales de cerisier · Elona → poussière de sable dorée.
// v0.43 — Section Guild Wars 2 : fonds de l'écran de sélection des personnages (Options → « Character Selection Background »),
//   avec les éléments animés décrits par le wiki (page « Character selection screen ») : oiseaux, braises, poussière,
//   cerisiers, aigrettes de pissenlit, pétales, pollen lumineux… Chaque thème mélange plusieurs types.
// Petit moteur sur <canvas> : densité proportionnelle à la surface, 30 images/s maximum, densité de pixels plafonnée,
// pause quand la fenêtre est cachée ou en mode compact, coupé si le système demande de réduire les animations.
// Le canvas est posé entre l'illustration de fond (#tc-art) et l'interface (#app) : rien ne passe sur le texte.

import * as state from './state.js';

let canvas = null, ctx = null, parts = [], birds = [], raf = 0, last = 0, W = 0, H = 0, dpr = 1, running = false, key = '', nextFlock = 0;
const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener() {} };
const FRAME = 1000 / 30;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// Chaque type : densité pour 1920×1080, création d'une particule, dessin.
const KINDS = {
  snow: {
    n: 110,
    make(anywhere) {
      const d = Math.random();
      return { x: rnd(0, W), y: anywhere ? rnd(0, H) : rnd(-50, -10), r: 0.7 + d * 2.4, vx: 0, vy: 18 + d * 46 + rnd(0, 10),
        sway: rnd(6, 28), freq: rnd(0.25, 0.85), ph: rnd(0, 6.28), a: 0.35 + d * 0.55 };
    },
    draw(p, x, light) {
      ctx.globalAlpha = light ? p.a * 0.9 : p.a; ctx.fillStyle = light ? '#ffffff' : '#eef6ff';
      ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill();
    },
  },
  // Pétales : ellipses qui tournent en tombant en biais
  cherry: {
    n: 55,
    make(anywhere) {
      const d = Math.random();
      return { x: rnd(-60, W), y: anywhere ? rnd(0, H) : rnd(-50, -10), r: 2.4 + d * 3.6, vx: 10 + d * 22, vy: 16 + d * 30,
        sway: rnd(10, 30), freq: rnd(0.3, 0.8), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-1.6, 1.6), a: 0.45 + d * 0.45,
        c: Math.random() < 0.75 ? '#f7b8cb' : '#fde3ea' };
    },
    draw(p, x) { petal(p, x); },
  },
  poppy: {
    n: 60,
    make(anywhere) {
      const d = Math.random(), petalP = Math.random() < 0.35;
      return { x: rnd(-60, W), y: anywhere ? rnd(0, H) : rnd(-50, -10), r: petalP ? 2.6 + d * 3 : 0.8 + d * 1.4,
        vx: 8 + d * 18, vy: petalP ? 14 + d * 24 : 6 + d * 12, sway: rnd(8, 26), freq: rnd(0.2, 0.7), ph: rnd(0, 6.28),
        rot: rnd(0, 6.28), vr: rnd(-1.4, 1.4), a: petalP ? 0.5 + d * 0.4 : 0.3 + d * 0.4, petal: petalP,
        c: petalP ? (Math.random() < 0.8 ? '#d9362c' : '#f06a4a') : '#f7dc84' };
    },
    draw(p, x) {
      if (p.petal) { petal(p, x); return; }
      ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.2832); ctx.fill();
    },
  },
  // Sable : grains dorés poussés par le vent, de gauche à droite, qui scintillent
  sand: {
    n: 130,
    make(anywhere) {
      const d = Math.random();
      return { x: anywhere ? rnd(0, W) : rnd(-80, -5), y: rnd(0, H), r: 0.5 + d * 1.5, vx: 30 + d * 70, vy: rnd(-6, 4),
        sway: rnd(4, 14), freq: rnd(0.4, 1.2), ph: rnd(0, 6.28), a: 0.25 + d * 0.5, c: Math.random() < 0.7 ? '#f3cf86' : '#fff1c9' };
    },
    draw(p, x, light, t) {
      ctx.globalAlpha = p.a * (0.65 + 0.35 * Math.sin(t * 3 + p.ph)); ctx.fillStyle = light ? '#c9923a' : p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y + Math.sin(t * p.freq + p.ph) * p.sway, p.r, 0, 6.2832); ctx.fill();
    },
    horizontal: true,
  },
  // GW2 · Désert de Cristal : braises et étincelles qui montent en vacillant
  embers: {
    n: 55,
    make(anywhere) {
      const d = Math.random();
      return { x: rnd(0, W), y: anywhere ? rnd(0, H) : rnd(H + 5, H + 40), r: 0.8 + d * 1.8, vx: rnd(4, 22), vy: -(22 + d * 50),
        sway: rnd(6, 20), freq: rnd(0.6, 1.6), ph: rnd(0, 6.28), a: 0.5 + d * 0.5, c: pick(['#ffb347', '#ff8a2a', '#ffd27a', '#ff6a2a']) };
    },
    draw(p, x, light, t) { glow(x, p.y, p.r, p.c, p.a * (0.55 + 0.45 * Math.sin(t * 7 + p.ph))); },
    rising: true,
  },
  // GW2 · Corne de Maguuma : aigrettes de pissenlit, lentes, qui dérivent au vent
  dandelion: {
    n: 26,
    make(anywhere) {
      const d = Math.random();
      return { x: anywhere ? rnd(0, W) : rnd(-60, -10), y: rnd(0, H * 0.9), r: 3 + d * 4, vx: 12 + d * 22, vy: rnd(-6, 6),
        sway: rnd(10, 30), freq: rnd(0.15, 0.4), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-0.5, 0.5), a: 0.5 + d * 0.4 };
    },
    draw(p, x, light, t) {
      const y = p.y + Math.sin(t * p.freq + p.ph) * p.sway;
      ctx.save(); ctx.translate(p.x, y); ctx.rotate(p.rot); ctx.globalAlpha = p.a;
      ctx.strokeStyle = light ? '#8a7a5a' : '#fff8e6'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, p.r * 1.6); ctx.stroke();
      for (let k = 0; k < 9; k++) { const an = (k / 9) * 6.2832; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * p.r, Math.sin(an) * p.r); ctx.stroke(); }
      ctx.restore();
    },
    horizontal: true,
  },
  // GW2 · Janthir : pétales de fleurs des prés de toutes les couleurs
  petals: {
    n: 40,
    make(anywhere) {
      const d = Math.random();
      return { x: rnd(-60, W), y: anywhere ? rnd(0, H) : rnd(-50, -10), r: 2 + d * 3, vx: 14 + d * 24, vy: 14 + d * 24,
        sway: rnd(10, 30), freq: rnd(0.3, 0.8), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-1.8, 1.8), a: 0.5 + d * 0.4,
        c: pick(['#ffd35a', '#ffffff', '#f7a8c8', '#c9a6ff', '#ff8f6b']) };
    },
    draw(p, x) { petal(p, x); },
  },
  // GW2 · Castora : pollen lumineux qui flotte et pulse
  pollen: {
    n: 70,
    make(anywhere) {
      const d = Math.random();
      return { x: rnd(0, W), y: anywhere ? rnd(0, H) : rnd(H + 5, H + 30), r: 0.8 + d * 2.2, vx: rnd(-6, 6), vy: -(6 + d * 16),
        sway: rnd(10, 36), freq: rnd(0.15, 0.5), ph: rnd(0, 6.28), a: 0.45 + d * 0.55, c: pick(['#9ff4ff', '#c9a6ff', '#f2c6ff', '#7fe0ff', '#fff3b0']) };
    },
    draw(p, x, light, t) { glow(x, p.y, p.r, light ? '#7a4fd0' : p.c, p.a * (0.5 + 0.5 * Math.sin(t * 1.6 + p.ph))); },
    rising: true,
  },
  // GW2 · Arche du Lion / Cœur de Maguuma : fines gouttelettes de brume qui dérivent
  motes: {
    n: 45,
    make(anywhere) {
      const d = Math.random();
      return { x: anywhere ? rnd(0, W) : rnd(-40, -5), y: rnd(0, H), r: 0.6 + d * 1.6, vx: 8 + d * 18, vy: rnd(-4, 4),
        sway: rnd(6, 20), freq: rnd(0.2, 0.6), ph: rnd(0, 6.28), a: 0.2 + d * 0.35 };
    },
    draw(p, x, light, t) {
      ctx.globalAlpha = p.a * (0.7 + 0.3 * Math.sin(t + p.ph)); ctx.fillStyle = light ? '#8a8f96' : '#f4f7f2';
      ctx.beginPath(); ctx.arc(p.x, p.y + Math.sin(t * p.freq + p.ph) * p.sway, p.r, 0, 6.2832); ctx.fill();
    },
    horizontal: true,
  },
};

// Thème → types de particules (+ vols d'oiseaux)
const FX = {
  gw1: { eotn: { kinds: ['snow'] }, tyrie: { kinds: ['poppy'] }, cantha: { kinds: ['cherry'] }, elona: { kinds: ['sand'] } },
  gw2: {
    arche: { kinds: ['motes'], birds: { c: '#2b2f36', n: [5, 9] } },
    maguuma: { kinds: ['motes'], birds: { c: '#1c1f1c', n: [3, 6] } },
    desert: { kinds: ['embers', 'sand'], scale: { sand: 0.45 } },
    cantha: { kinds: ['cherry'], birds: { c: '#fbf7f0', n: [3, 6], doves: true } },
    horn: { kinds: ['dandelion'], birds: { c: '#3b2a1c', n: [6, 12] } },
    janthir: { kinds: ['petals'], birds: { c: '#23313a', n: [5, 10] } },
    castora: { kinds: ['pollen'], birds: { c: '#1b1030', n: [4, 8] } },
  },
};

function petal(p, x) {
  ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.rot * 1.3)));
  ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, 6.2832); ctx.fill();
  ctx.restore();
}
// Point lumineux : halo large et doux + cœur net (sans shadowBlur, trop coûteux)
function glow(x, y, r, c, a) {
  ctx.fillStyle = c;
  ctx.globalAlpha = a * 0.18; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.2832); ctx.fill();
  ctx.globalAlpha = a * 0.35; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, 6.2832); ctx.fill();
  ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
}

// ---------------- oiseaux : un vol traverse l'écran de temps en temps, ailes qui battent
function spawnFlock(cfg) {
  const n = Math.round(rnd(cfg.n[0], cfg.n[1])), dir = Math.random() < 0.5 ? 1 : -1;
  const y0 = rnd(H * 0.08, H * 0.45), x0 = dir > 0 ? -60 : W + 60, v = rnd(60, 110) * dir, size = rnd(5, 9) * (cfg.doves ? 1.3 : 1);
  for (let i = 0; i < n; i++) {
    birds.push({ x: x0 - dir * (i * rnd(18, 34)), y: y0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * rnd(8, 16) + rnd(-6, 6),
      vx: v * rnd(0.92, 1.08), vy: rnd(-8, 4), s: size * rnd(0.8, 1.15), ph: rnd(0, 6.28), f: rnd(7, 10), c: cfg.c });
  }
}
function drawBird(b, t) {
  const flap = Math.sin(t * b.f + b.ph), s = b.s;
  ctx.globalAlpha = 0.75; ctx.strokeStyle = b.c; ctx.lineWidth = Math.max(1.1, s / 5); ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.x - s, b.y - flap * s * 0.6); ctx.quadraticCurveTo(b.x - s * 0.45, b.y - s * 0.15 - flap * s * 0.2, b.x, b.y);
  ctx.quadraticCurveTo(b.x + s * 0.45, b.y - s * 0.15 - flap * s * 0.2, b.x + s, b.y - flap * s * 0.6);
  ctx.stroke();
}

function config() {
  const g = document.body.dataset.game;
  const th = g === 'gw1' ? document.body.dataset.gw1theme : document.body.dataset.gw2theme;
  return (FX[g] && FX[g][th]) || null;
}

const NO_FX_PAGES = new Set(['map', 'gw1-map']);
function wanted() {
  const g = document.body.dataset.game;
  const on = g === 'gw1' ? state.get('gw1Snow') !== false : g === 'gw2' ? state.get('gw2Fx') !== false : false;
  // v0.92.1 — particules aussi en jeu (extension Nexus) : ArseniK y tient ; la fenêtre est de toute façon
  // redessinée à 30 images/s au plus (windowless_frame_rate du compagnon)
  // v0.96 — coupées sur les cartes interactives : elles y sont cachées par la carte et prenaient du temps à chaque image
  if (NO_FX_PAGES.has(document.body.dataset.module)) return false;
  return on && !state.get('sobre') && !!config() && !reduced.matches && !document.hidden && !document.body.classList.contains('compact');
}

function fill() {
  const cfg = config(); if (!cfg) return;
  parts = [];
  cfg.kinds.forEach((k) => {
    const K = KINDS[k], sc = (cfg.scale && cfg.scale[k]) || 1;
    const n = Math.max(12, Math.min(K.n * 1.5, Math.round(K.n * sc * (W * H) / (1920 * 1080))));
    for (let i = 0; i < n; i++) { const p = K.make(true); p.k = k; parts.push(p); }
  });
}

function resize() {
  if (!canvas) return;
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  fill();
}

function frame(now) {
  raf = requestAnimationFrame(frame);
  if (now - last < FRAME - 2) return; // 2 ms de marge : à 60 Hz, deux rafraîchissements font tantôt 33,2, tantôt 33,4 ms
  const dt = Math.min(0.1, (now - last) / 1000 || FRAME / 1000);
  last = now;
  const t = now / 1000, cfg = config();
  if (!cfg) return;
  const light = document.documentElement.dataset.theme === 'light';
  ctx.clearRect(0, 0, W, H);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i], K = KINDS[p.k];
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt;
    const x = K.horizontal ? p.x : p.x + Math.sin(t * p.freq + p.ph) * p.sway;
    const out = K.rising ? p.y < -20 || p.x - 12 > W : p.y - 12 > H || p.x - 12 > W || (K.horizontal && p.y < -20);
    if (out) { const q = K.make(false); q.k = p.k; parts[i] = q; continue; }
    K.draw(p, x, light, t);
  }
  if (cfg.birds) {
    if (now > nextFlock) { spawnFlock(cfg.birds); nextFlock = now + rnd(9000, 20000); }
    birds = birds.filter((b) => b.x > -120 && b.x < W + 120);
    birds.forEach((b) => { b.x += b.vx * dt; b.y += (b.vy + Math.sin(t * 0.8 + b.ph) * 6) * dt; drawBird(b, t); });
  }
  ctx.globalAlpha = 1;
}

function start() {
  const cfg = config();
  const k = `${document.body.dataset.game}:${cfg.kinds.join('+')}:${!!cfg.birds}`;
  if (running && k === key) return;
  if (k !== key) { key = k; parts = []; birds = []; nextFlock = performance.now() + rnd(2500, 6000); }
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'tc-snow'; canvas.setAttribute('aria-hidden', 'true');
    const art = document.getElementById('tc-art');
    (art && art.parentNode ? art.parentNode.insertBefore(canvas, art.nextSibling) : document.body.prepend(canvas));
    ctx = canvas.getContext('2d');
  }
  resize();
  canvas.hidden = false;
  if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); }
}

function stop() {
  if (!running) return;
  running = false; cancelAnimationFrame(raf);
  // v0.96 — la mémoire du canevas (plein écran) est rendue tant que les particules sont arrêtées
  if (canvas) { canvas.width = canvas.height = 0; canvas.hidden = true; }
}

/** À appeler quand le jeu affiché, le thème, les réglages ou la visibilité changent. */
export function update() { if (wanted()) start(); else stop(); }

window.addEventListener('resize', () => { if (running) resize(); });
document.addEventListener('visibilitychange', update);
if (reduced.addEventListener) reduced.addEventListener('change', update);
