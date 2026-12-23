// v0.94 — Thèmes de la section Guild Wars 3 : deux palettes au choix, comme les sections GW1 et GW2.
//  - « Âge d'or d'Orr » (vert, pierre d'Arah et or des signets) : direction artistique de la v0.70.0, par défaut ;
//  - « Nuit violette » : la palette d'origine (v0.11 à v0.69), nuit violette et bannière cramoisie.
// Le choix pose body[data-gw3theme] ; css/gw3-orr.css ne s'applique qu'en « orr », sinon la palette de base de theme.css.
// Un bouton-emblème dans l'en-tête (visible seulement en GW3) ouvre un sélecteur à vignettes.

import * as state from './state.js';
import { t } from './i18n.js';
import { esc, PALETTE_SVG } from './util.js';

const ICON = {
  orr: '<path d="M12 21v-8"/><path d="M12 13c-3.2 0-5.5-2.2-5.5-5C9.5 8 12 10 12 13zM12 13c3.2 0 5.5-2.2 5.5-5C14.5 8 12 10 12 13z"/><path d="M12 8V3"/><path d="M5 21h14"/>',
  violet: '<path d="M12 3v18"/><path d="M12 3 7 8l5 3 5-3z"/><path d="M4 21c2-3 5-4 8-4s6 1 8 4"/><circle cx="12" cy="14" r="1.5" fill="currentColor"/>',
};
export const THEMES = [
  { id: 'orr', since: 'v0.70', bg: 'radial-gradient(70% 90% at 85% 10%, rgba(224,183,96,.55), transparent 60%), radial-gradient(60% 70% at 10% 100%, rgba(111,211,193,.45), transparent 60%), linear-gradient(180deg,#1e3a33,#0e1816)' },
  { id: 'violet', since: 'v0.11', bg: 'radial-gradient(70% 90% at 90% 0%, rgba(196,38,94,.6), transparent 60%), radial-gradient(60% 70% at 5% 100%, rgba(242,162,74,.35), transparent 60%), linear-gradient(180deg,#2a1538,#120b1a)' },
];
const IDS = THEMES.map((x) => x.id);

/** Thème GW3 courant : 'orr' (par défaut) ou 'violet'. */
export function current() { const v = state.get('gw3Theme'); return IDS.includes(v) ? v : 'orr'; }

const svg = (id, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[id]}</svg>`;

let pop = null;
function close() { if (pop) { pop.remove(); pop = null; document.getElementById('btn-gw3theme')?.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', onKey, true); } }
function outside(e) { if (pop && !pop.contains(e.target) && !e.target.closest('#btn-gw3theme')) close(); }
function onKey(e) { if (e.key === 'Escape') { close(); document.getElementById('btn-gw3theme')?.focus(); } }

function open(btn) {
  const cur = current();
  pop = document.createElement('div');
  pop.id = 'gw3-theme-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', t('gw3theme.title'));
  pop.innerHTML = `<div class="gtp-head"><b>${esc(t('gw3theme.title'))}</b><span>${esc(t('gw3theme.hint'))}</span></div>
    <div class="gtp-grid" role="radiogroup">${THEMES.map((x) => `
      <button class="gtp-card${x.id === cur ? ' on' : ''}" role="radio" aria-checked="${x.id === cur}" data-theme-id="${x.id}">
        <i style="background-image:${x.bg}"><img src="assets/gw3/logo.webp" alt=""></i>
        <span class="gtp-name">${svg(x.id, 16)} ${esc(t('gw3theme.' + x.id))}</span>
        <small>${esc(t('gw3theme.fx.' + x.id))}</small>
      </button>`).join('')}</div>`;
  document.body.appendChild(pop);
  btn.setAttribute('aria-expanded', 'true');
  const r = btn.getBoundingClientRect();
  pop.style.top = `${Math.round(r.bottom + 8)}px`;
  pop.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right))}px`;
  pop.addEventListener('click', (e) => {
    const c = e.target.closest('[data-theme-id]');
    if (!c) return;
    state.set('gw3Theme', c.dataset.themeId);
    pop.querySelectorAll('.gtp-card').forEach((b) => { const on = b === c; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  });
  (pop.querySelector('.gtp-card.on') || pop.querySelector('.gtp-card')).focus();
  setTimeout(() => { document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', onKey, true); });
}

/** Pose body[data-gw3theme] et met à jour l'emblème du bouton (appelé par applyDisplay et route). */
export function renderButton() {
  const cur = current();
  document.body.dataset.gw3theme = cur;
  let btn = document.getElementById('btn-gw3theme');
  if (!btn) {
    const host = document.querySelector('#topbar .topbar-right');
    if (!host) return;
    btn = document.createElement('button');
    btn.id = 'btn-gw3theme'; btn.className = 'icon-btn theme-thumb'; btn.setAttribute('aria-haspopup', 'dialog');
    btn.addEventListener('click', () => (pop ? close() : open(btn)));
    host.insertBefore(btn, host.firstChild);
  }
  const th = THEMES.find((x) => x.id === cur);
  btn.style.setProperty('--thumb', th.bg);
  btn.innerHTML = `<span class="tt-badge">${PALETTE_SVG}</span>`;
  btn.title = `${t('gw3theme.title')} — ${t('gw3theme.' + cur)}`;
  btn.setAttribute('aria-label', btn.title);
  if (pop && document.body.dataset.game !== 'gw3') close();
}
