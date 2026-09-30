// v0.43 — Thèmes animés de la section Guild Wars 2, calqués sur l'option du jeu
// « Character Selection Background » (Options → Général) : les 7 fonds de l'écran de sélection des personnages,
// un par extension, plus « Aléatoire » (comme dans le jeu) et l'ancien fond « Aquarelle » sans illustration.
// Fonds : illustrations officielles (© ArenaNet) du GW2 Wiki, page « Character selection screen ».
// Animations (fond qui dérive, brume, rayons, oiseaux, particules) : css/gw2-themes.css et js/snow.js.

import * as state from './state.js';
import { t } from './i18n.js';
import { esc } from './util.js';

const W = 'https://wiki.guildwars2.com/images/';
const img = (p) => `${W}${p}`;
const thumb = (p) => { const f = p.split('/').pop(); return `${W}thumb/${p}/400px-${f}`; };
const ICON = {
  arche: '<path d="M4 20V11a8 8 0 0 1 16 0v9"/><path d="M8 20v-8a4 4 0 0 1 8 0v8M3 20h18"/>',
  maguuma: '<path d="M12 21V11"/><path d="M12 11C8 11 5 8 5 4c4 0 7 3 7 7zM12 14c3 0 6-2 6-6-3 0-6 2-6 6z"/>',
  desert: '<path d="M3 18c3-1 5-4 9-4s6 3 9 4"/><path d="M12 3v3M5.6 6.6l2 2M18.4 6.6l-2 2"/><circle cx="12" cy="11" r="2.4"/>',
  cantha: '<path d="M3 7h18M5 7c0-1.6 1-2.6 2-3M19 7c0-1.6-1-2.6-2-3"/><path d="M6 11h12M8 7v14M16 7v14"/><path d="M5 21h14"/>',
  horn: '<path d="M6 21V9l3-3 3 3 3-3 3 3v12"/><path d="M10 21v-5h4v5M4 21h16M12 3v3"/>',
  janthir: '<path d="M3 19 9 8l4 7 3-4 5 8z"/><path d="M4 7c2-2 5-2 7 0"/>',
  castora: '<path d="M12 3 7 9l5 12 5-12z"/><path d="M7 9h10"/><path d="M4 5l1.5 1.5M20 5l-1.5 1.5"/>',
  aquarelle: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
  random: '<path d="M3 7h3c4 0 6 10 10 10h5M3 17h3c1.6 0 2.8-1.6 3.8-3.4M14.2 9.4C15.2 8 16.4 7 18 7h3"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>',
};
export const THEMES = [
  { id: 'castora', exp: 'Visions of Eternity', src: '1/1c/Character_Selection_Background_Castora.jpg' },
  { id: 'janthir', exp: 'Janthir Wilds', src: '5/55/Character_Selection_Background_Janthir_Wilds.jpg' },
  { id: 'horn', exp: 'Secrets of the Obscure', src: '8/84/Character_Selection_Background_Horn_of_Maguuma.jpg' },
  { id: 'cantha', exp: 'End of Dragons', src: 'b/b5/Character_Selection_Background_Cantha.jpg' },
  { id: 'desert', exp: 'Path of Fire', src: '0/0e/Character_Selection_Background_Crystal_Desert.jpg' },
  { id: 'maguuma', exp: 'Heart of Thorns', src: '9/9c/Character_Selection_Background_Heart_of_Maguuma.jpg' },
  { id: 'arche', exp: 'Guild Wars 2', src: 'b/b3/Character_Selection_Background_Lion%27s_Arch.jpg' },
  { id: 'aquarelle', exp: 'Tyria Companion', src: null },
];
const IDS = THEMES.map((x) => x.id);

// Choix enregistré (peut valoir « random ») ; le tirage aléatoire est fait une fois par lancement.
let rolled = null;
export function choice() { const v = state.get('gw2Theme'); return v === 'random' || IDS.includes(v) ? v : 'castora'; }
export function current() {
  const c = choice();
  if (c !== 'random') return c;
  if (!rolled) rolled = THEMES[Math.floor(Math.random() * (THEMES.length - 1))].id; // hors « aquarelle »
  return rolled;
}
export function artUrl(id = current()) { const th = THEMES.find((x) => x.id === id); return th && th.src ? img(th.src) : ''; }

const svg = (id, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[id]}</svg>`;

let pop = null;
function close() { if (pop) { pop.remove(); pop = null; document.getElementById('btn-gw2theme')?.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', onKey, true); } }
function outside(e) { if (pop && !pop.contains(e.target) && !e.target.closest('#btn-gw2theme')) close(); }
function onKey(e) { if (e.key === 'Escape') { close(); document.getElementById('btn-gw2theme')?.focus(); } }

function cards() {
  const c = choice();
  return [...THEMES, { id: 'random', exp: '' }].map((x) => `
      <button class="gtp-card${x.id === c ? ' on' : ''}${x.id === 'random' ? ' rnd' : ''}" role="radio" aria-checked="${x.id === c}" data-theme-id="${x.id}">
        <i${x.src ? ` style="background-image:url('${thumb(x.src)}')"` : x.id === 'random' ? '' : ' class="aq"'}>${x.id === 'random' ? svg('random', 30) : ''}</i>
        <span class="gtp-name">${svg(x.id, 16)} ${esc(t('gw2theme.' + x.id))}</span>
        <small>${x.exp ? `${esc(x.exp)} · ` : ''}${esc(t('gw2theme.fx.' + x.id))}</small>
      </button>`).join('');
}

function open(btn) {
  pop = document.createElement('div');
  pop.id = 'gw2-theme-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', t('gw2theme.title'));
  pop.innerHTML = `<div class="gtp-head"><b>${esc(t('gw2theme.title'))}</b><span>${esc(t('gw2theme.hint'))}</span></div>
    <div class="gtp-grid" role="radiogroup">${cards()}</div>
    <label class="gtp-fx"><input type="checkbox" id="gtp2-fx" ${state.get('gw2Fx') !== false ? 'checked' : ''}> ${esc(t('gw2theme.anim'))}</label>`;
  document.body.appendChild(pop);
  btn.setAttribute('aria-expanded', 'true');
  const r = btn.getBoundingClientRect();
  pop.style.top = `${Math.round(r.bottom + 8)}px`;
  pop.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right))}px`;
  pop.addEventListener('click', (e) => {
    const c = e.target.closest('[data-theme-id]');
    if (!c) return;
    if (c.dataset.themeId === 'random') rolled = null;
    state.set('gw2Theme', c.dataset.themeId);
    pop.querySelectorAll('.gtp-card').forEach((b) => { const on = b === c; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  });
  pop.querySelector('#gtp2-fx').addEventListener('change', (e) => state.set('gw2Fx', e.target.checked));
  (pop.querySelector('.gtp-card.on') || pop.querySelector('.gtp-card')).focus();
  setTimeout(() => { document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', onKey, true); });
}

/** Met à jour le bouton-emblème de l'en-tête et l'illustration de fond (appelé par applyDisplay et route). */
export function renderButton() {
  let btn = document.getElementById('btn-gw2theme');
  if (!btn) {
    const host = document.querySelector('#topbar .topbar-right');
    if (!host) return;
    btn = document.createElement('button');
    btn.id = 'btn-gw2theme'; btn.className = 'icon-btn'; btn.setAttribute('aria-haspopup', 'dialog');
    btn.addEventListener('click', () => (pop ? close() : open(btn)));
    host.insertBefore(btn, host.firstChild);
  }
  const cur = current();
  btn.innerHTML = svg(choice() === 'random' ? 'random' : cur, 18);
  btn.title = `${t('gw2theme.title')} — ${t('gw2theme.' + choice())}`;
  btn.setAttribute('aria-label', btn.title);
  document.body.dataset.gw2theme = cur;
  document.body.style.setProperty('--gw2-art', cur === 'aquarelle' ? 'none' : `url("${artUrl(cur)}")`);
  if (pop && document.body.dataset.game !== 'gw2') close();
}

// Parallaxe douce (comme les fonds récents du jeu) : l'illustration suit un peu la souris.
let px = 0, py = 0, praf = 0;
window.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || document.body.dataset.game !== 'gw2') return;
  px = (e.clientX / window.innerWidth - 0.5) * 2; py = (e.clientY / window.innerHeight - 0.5) * 2;
  if (!praf) praf = requestAnimationFrame(() => { praf = 0; document.body.style.setProperty('--px', px.toFixed(3)); document.body.style.setProperty('--py', py.toFixed(3)); });
}, { passive: true });
