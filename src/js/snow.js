// v0.32 / v0.33 — Particules d'ambiance de la section Guild Wars 1, propres à chaque thème du lanceur :
//   Eye of the North → neige · Tyrie → pétales de coquelicot et pollen · Cantha → pétales de cerisier · Elona → poussière de sable dorée.
// Petit moteur sur <canvas> : densité proportionnelle à la surface, 30 images/s maximum, densité de pixels plafonnée,
// pause quand la fenêtre est cachée ou en mode compact, coupé si le système demande de réduire les animations.
// Le canvas est posé entre l'illustration de fond (#tc-art) et l'interface (#app) : rien ne passe sur le texte.

import * as state from './state.js';

let canvas = null, ctx = null, parts = [], raf = 0, last = 0, W = 0, H = 0, dpr = 1, running = false, kind = '';
const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener() {} };
const FRAME = 1000 / 30;
const rnd = (a, b) => a + Math.random() * (b - a);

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
};
const THEME_KIND = { eotn: 'snow', tyrie: 'poppy', cantha: 'cherry', elona: 'sand' };

function petal(p, x) {
  ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.rot * 1.3)));
  ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.62, 0, 0, 6.2832); ctx.fill();
  ctx.restore();
}

function currentKind() { return THEME_KIND[document.body.dataset.gw1theme] || 'snow'; }

function wanted() {
  return document.body.dataset.game === 'gw1' && state.get('gw1Snow') !== false && !reduced.matches && !document.hidden
    && !document.body.classList.contains('compact');
}

function fill() {
  const K = KINDS[kind];
  const n = Math.max(20, Math.min(K.n * 1.5, Math.round(K.n * (W * H) / (1920 * 1080))));
  while (parts.length < n) parts.push(K.make(true));
  parts.length = n;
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
  if (now - last < FRAME) return;
  const dt = Math.min(0.1, (now - last) / 1000 || FRAME / 1000);
  last = now;
  const t = now / 1000, K = KINDS[kind];
  const light = document.documentElement.dataset.theme === 'light';
  ctx.clearRect(0, 0, W, H);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt;
    const x = K.horizontal ? p.x : p.x + Math.sin(t * p.freq + p.ph) * p.sway;
    if (p.y - 12 > H || p.x - 12 > W || (K.horizontal && (p.y < -20))) { parts[i] = K.make(false); continue; }
    K.draw(p, x, light, t);
  }
  ctx.globalAlpha = 1;
}

function start() {
  const k = currentKind();
  if (running && k === kind) return;
  if (k !== kind) { kind = k; parts = []; }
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
  if (canvas) { ctx.clearRect(0, 0, W, H); canvas.hidden = true; }
}

/** À appeler quand le jeu affiché, le thème, les réglages ou la visibilité changent. */
export function update() { if (wanted()) start(); else stop(); }

window.addEventListener('resize', () => { if (running) resize(); });
document.addEventListener('visibilitychange', update);
if (reduced.addEventListener) reduced.addEventListener('change', update);
