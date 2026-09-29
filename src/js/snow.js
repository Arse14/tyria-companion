// v0.32 — Chute de neige en temps réel pour la section Guild Wars 1 (thème « Eye of the North »).
// Petit moteur de particules sur <canvas> : ~110 flocons en 1920×1080 (proportionnel à la surface),
// 30 images/s maximum, densité de pixels plafonnée, pause quand la fenêtre est cachée,
// coupé si le système demande de réduire les animations. Le canvas est posé entre l'illustration
// de fond (#tc-art) et l'interface (#app) : la neige tombe sur le paysage, jamais sur le texte.

import * as state from './state.js';

let canvas = null, ctx = null, flakes = [], raf = 0, last = 0, W = 0, H = 0, dpr = 1, running = false;
const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener() {} };
const FRAME = 1000 / 30;

function wanted() {
  return document.body.dataset.game === 'gw1' && state.get('gw1Snow') !== false && !reduced.matches && !document.hidden
    && !document.body.classList.contains('compact');
}

function make(anywhere) {
  const depth = Math.random(); // 0 = loin (petit, lent, pâle) · 1 = près
  return {
    x: Math.random() * W,
    y: anywhere ? Math.random() * H : -10 - Math.random() * 40,
    r: 0.7 + depth * 2.4,
    vy: 18 + depth * 46 + Math.random() * 10, // px/s
    sway: 6 + Math.random() * 22,
    freq: 0.25 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2,
    a: 0.35 + depth * 0.55,
  };
}

function resize() {
  if (!canvas) return;
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.max(40, Math.min(160, Math.round(110 * (W * H) / (1920 * 1080))));
  while (flakes.length < n) flakes.push(make(true));
  flakes.length = n;
}

function frame(now) {
  raf = requestAnimationFrame(frame);
  if (now - last < FRAME) return;
  const dt = Math.min(0.1, (now - last) / 1000 || FRAME / 1000);
  last = now;
  const t = now / 1000;
  const light = document.documentElement.dataset.theme === 'light';
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = light ? '#ffffff' : '#eef6ff';
  for (const f of flakes) {
    f.y += f.vy * dt;
    const x = f.x + Math.sin(t * f.freq + f.phase) * f.sway;
    if (f.y - f.r > H) { Object.assign(f, make(false)); continue; }
    ctx.globalAlpha = light ? f.a * 0.9 : f.a;
    ctx.beginPath(); ctx.arc(x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function start() {
  if (running) return;
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'tc-snow'; canvas.setAttribute('aria-hidden', 'true');
    const art = document.getElementById('tc-art');
    (art && art.parentNode ? art.parentNode.insertBefore(canvas, art.nextSibling) : document.body.prepend(canvas));
    ctx = canvas.getContext('2d');
  }
  resize();
  canvas.hidden = false; running = true; last = 0;
  raf = requestAnimationFrame(frame);
}

function stop() {
  if (!running) return;
  running = false; cancelAnimationFrame(raf);
  if (canvas) { ctx.clearRect(0, 0, W, H); canvas.hidden = true; }
}

/** À appeler quand le jeu affiché, les réglages ou la visibilité changent. */
export function update() { if (wanted()) start(); else stop(); }

window.addEventListener('resize', () => { if (running) resize(); });
document.addEventListener('visibilitychange', update);
if (reduced.addEventListener) reduced.addEventListener('change', update);
