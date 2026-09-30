// v0.33 — Thèmes de la section Guild Wars 1, calqués sur le choix « Scène d'avant-jeu » du lanceur
// (Options → Général : Prophecies / Factions / Nightfall / Eye of the North).
// Un bouton-emblème dans l'en-tête (visible seulement en GW1) ouvre un sélecteur à vignettes.

import * as state from './state.js';
import { t } from './i18n.js';
import { esc, PALETTE_SVG } from './util.js';

const WIKI = 'https://wiki.guildwars.com/images/';
// Emblèmes (SVG 24×24, trait = currentColor)
const ICON = {
  tyrie: '<path d="M12 21v-7"/><path d="M12 14c-3.6 0-6-2.4-6-5.4C6 6 8.6 4 12 6.4 15.4 4 18 6 18 8.6c0 3-2.4 5.4-6 5.4z"/><circle cx="12" cy="9.4" r="1.6" fill="currentColor"/><path d="M12 18c-1.6-1.6-3.4-2-5-1.6"/>',
  cantha: '<path d="M3 7h18M5 7c0-1.6 1-2.6 2-3M19 7c0-1.6-1-2.6-2-3"/><path d="M6 11h12M8 7v14M16 7v14"/><path d="M5 21h14"/>',
  elona: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  eotn: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.5 4.2 12 6.2l2.5-2M9.5 19.8l2.5-2 2.5 2M4.3 10.4l3.2.4-1.2 3M19.7 13.6l-3.2-.4 1.2-3M4.3 13.6l3.2-.4-1.2-3M19.7 10.4l-3.2.4 1.2 3"/>',
};
export const THEMES = [
  { id: 'tyrie', campaign: 'Prophecies', thumb: `${WIKI}thumb/2/2b/%22Presearing_Ascalon%22_wallpaper.jpg/320px-%22Presearing_Ascalon%22_wallpaper.jpg`, bg: 'linear-gradient(160deg,#1d2f5c,#e0a45a 70%,#1b2a1a)' },
  { id: 'cantha', campaign: 'Factions', thumb: `${WIKI}thumb/c/cf/%22Village%22_concept_art_1.jpg/320px-%22Village%22_concept_art_1.jpg`, bg: 'linear-gradient(160deg,#7fb7b0,#e8dcc0 55%,#8a3a26)' },
  { id: 'elona', campaign: 'Nightfall', thumb: `${WIKI}thumb/f/f4/%22Desert_ruins%22_wallpaper.jpg/320px-%22Desert_ruins%22_wallpaper.jpg`, bg: 'linear-gradient(160deg,#f3c46a,#c7702e 60%,#3a2030)' },
  { id: 'eotn', campaign: 'Eye of the North', thumb: 'assets/gw1/eotn-accueil.jpg', bg: 'linear-gradient(180deg,#050a18,#14233f 60%,#0d1422)' },
];

/** Thème GW1 courant ; l'ancienne valeur « ascalon » (v0.31–0.32) correspond à Tyrie. */
export function current() {
  const v = state.get('gw1Theme');
  if (v === 'ascalon') return 'tyrie';
  return THEMES.some((x) => x.id === v) ? v : 'eotn';
}

const svg = (id, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[id]}</svg>`;

let pop = null;
function close() { if (pop) { pop.remove(); pop = null; document.getElementById('btn-gw1theme')?.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', onKey, true); } }
function outside(e) { if (pop && !pop.contains(e.target) && !e.target.closest('#btn-gw1theme')) close(); }
function onKey(e) { if (e.key === 'Escape') { close(); document.getElementById('btn-gw1theme')?.focus(); } }

function open(btn) {
  const cur = current();
  pop = document.createElement('div');
  pop.id = 'gw1-theme-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', t('gw1theme.title'));
  pop.innerHTML = `<div class="gtp-head"><b>${esc(t('gw1theme.title'))}</b><span>${esc(t('gw1theme.hint'))}</span></div>
    <div class="gtp-grid" role="radiogroup">${THEMES.map((x) => `
      <button class="gtp-card${x.id === cur ? ' on' : ''}" role="radio" aria-checked="${x.id === cur}" data-theme-id="${x.id}">
        <i style="background-image:url('${x.thumb}'),${x.bg}"></i>
        <span class="gtp-name">${svg(x.id, 16)} ${esc(t('gw1theme.' + x.id))}</span>
        <small>${esc(x.campaign)} · ${esc(t('gw1theme.fx.' + x.id))}</small>
      </button>`).join('')}</div>
    <label class="gtp-fx"><input type="checkbox" id="gtp-fx" ${state.get('gw1Snow') !== false ? 'checked' : ''}> ${esc(t('gw1theme.particles'))}</label>`;
  document.body.appendChild(pop);
  btn.setAttribute('aria-expanded', 'true');
  const r = btn.getBoundingClientRect();
  pop.style.top = `${Math.round(r.bottom + 8)}px`;
  pop.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right))}px`;
  pop.addEventListener('click', (e) => {
    const c = e.target.closest('[data-theme-id]');
    if (!c) return;
    state.set('gw1Theme', c.dataset.themeId);
    pop.querySelectorAll('.gtp-card').forEach((b) => { const on = b === c; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  });
  pop.querySelector('#gtp-fx').addEventListener('change', (e) => state.set('gw1Snow', e.target.checked));
  (pop.querySelector('.gtp-card.on') || pop.querySelector('.gtp-card')).focus();
  setTimeout(() => { document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', onKey, true); });
}

/** Met à jour l'emblème du bouton (appelé par applyDisplay). */
export function renderButton() {
  let btn = document.getElementById('btn-gw1theme');
  if (!btn) {
    const host = document.querySelector('#topbar .topbar-right');
    if (!host) return;
    btn = document.createElement('button');
    btn.id = 'btn-gw1theme'; btn.className = 'icon-btn theme-thumb'; btn.setAttribute('aria-haspopup', 'dialog');
    btn.addEventListener('click', () => (pop ? close() : open(btn)));
    host.insertBefore(btn, host.firstChild);
  }
  const cur = current();
  // v0.51 : vignette du fond actuel + pastille palette
  const th = THEMES.find((x) => x.id === cur);
  btn.style.setProperty('--thumb', `url("${new URL(th.thumb, location.href).href}"),${th.bg}`);
  btn.innerHTML = `<span class="tt-badge">${PALETTE_SVG}</span>`;
  btn.title = `${t('gw1theme.title')} — ${t('gw1theme.' + cur)}`;
  btn.setAttribute('aria-label', btn.title);
  if (pop && document.body.dataset.game !== 'gw1') close();
}
