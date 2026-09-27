// Point d'entrée : navigation, horloge, statut de la clé API, mode compact, thème.

import * as state from './state.js';
import * as native from './native.js';
import { session, init as initSession, onSession } from './session.js';
import { t, setLang } from './i18n.js';
import { $, esc, pad } from './util.js';
import { toast } from './ui.js';
import { startAlertEngine, renderCompact } from './modules/timers.js';

// Icônes (trait fin)
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  timers: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6M12 2v3"/>'),
  map: svg('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  armory: svg('<path d="M14.5 3.5l6 0 0 6-10 10-3-3z"/><path d="M5 15l4 4M3 21l3-3M15 5l4 4"/>'),
  account: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  endgame: svg('<path d="M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 14v4M8 21h8M9 18h6"/>'),
  masteries: svg('<path d="M12 2l2.2 5.3 5.8.5-4.4 3.8 1.3 5.6L12 14.3 7.1 17.2l1.3-5.6L4 7.8l5.8-.5z"/><path d="M8 21h8"/>'),
  builds: svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8v8M8 12h8"/>'),
  settings: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
};

const MODULES = [
  { id: 'timers', load: () => import('./modules/timers.js') },
  { id: 'map', load: () => import('./modules/map.js') },
  { id: 'armory', load: () => import('./modules/armory.js') },
  { id: 'account', load: () => import('./modules/account.js') },
  { id: 'masteries', load: () => import('./modules/masteries.js') },
  { id: 'endgame', load: () => import('./modules/endgame.js') },
  { id: 'builds', load: () => import('./modules/builds.js') },
  { id: 'settings', load: () => import('./modules/settings.js') },
];

// Jeux de la licence : seul GW2 est disponible pour l'instant (onglets GW1 / GW3 prévus)
// icon : icône officielle du jeu (© ArenaNet, via les wikis officiels) ; sans icône, le texte court s'affiche.
const GAMES = [
  { id: 'gw1', short: 'GW1', name: 'Guild Wars', soon: true, icon: 'assets/games/gw1.webp' },
  { id: 'gw2', short: 'GW2', name: 'Guild Wars 2', icon: 'assets/games/gw2.webp' },
  { id: 'gw3', short: 'GW3', name: 'Guild Wars 3', soon: true, icon: null },
];
let currentGame = 'gw2';

let current = { id: null, cleanup: null };

function renderRail() {
  $('#rail').innerHTML = `
    <a class="rail-logo" href="#/timers" aria-label="Tyria Companion">T</a>
    <span class="rail-sep"></span>
    ${GAMES.map((g) => `<button class="rail-game ${g.id === currentGame ? 'active' : ''} ${g.soon ? 'soon' : ''}" data-game="${g.id}"
      title="${esc(g.name)}${g.soon ? ` — ${esc(t('games.soon'))}` : ''}" aria-label="${esc(g.name)}">${g.icon ? `<img src="${g.icon}" alt="">` : ''}<span class="rail-txt">${g.short}</span></button>`).join('')}`;
  // Icône illisible : on garde le texte
  $('#rail').querySelectorAll('img').forEach((img) => img.addEventListener('error', () => img.remove()));
  $('#game-label').textContent = GAMES.find((g) => g.id === currentGame).name;
}

function renderNav() {
  $('#nav').innerHTML = MODULES.map((m) =>
    `<a href="#/${m.id}" data-id="${m.id}"><span class="ico">${ICONS[m.id]}</span>${esc(t(`nav.${m.id}`))}</a>`).join('');
  highlightNav();
}
function highlightNav() {
  document.querySelectorAll('#nav a').forEach((a) => a.classList.toggle('active', a.dataset.id === current.id));
}

async function route() {
  const id = (location.hash.match(/^#\/(\w+)/) || [])[1] || 'timers';
  const mod = MODULES.find((m) => m.id === id) || MODULES[0];
  if (current.cleanup) { try { current.cleanup(); } catch (e) { console.error(e); } }
  current = { id: mod.id, cleanup: null };
  highlightNav();
  $('#page-title').textContent = t(`nav.${mod.id}`);
  $('#page-eyebrow').textContent = `${GAMES.find((g) => g.id === currentGame).name} · ${t(`sub.${mod.id}`)}`;
  $('#sidebar').classList.remove('open');
  const view = $('#view');
  view.innerHTML = `<div class="loading"><span class="spinner"></span>${esc(t('common.loading'))}</div>`;
  view.scrollTop = 0;
  try {
    const m = await mod.load();
    if (current.id !== mod.id) return; // navigation entre-temps
    view.innerHTML = '';
    current.cleanup = (await m.mount(view)) || null;
  } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="notice warn">${esc(t('common.error'))} : ${esc(e.message)}</div>`;
  }
}

function renderApiStatus() {
  const el = $('#api-status');
  const map = {
    none: ['', t('key.none'), t('key.add')],
    checking: ['warn', '…', t('key.checking')],
    ok: ['ok', session.account || '', session.missing.length ? `${t('key.missing')} : ${session.missing.join(', ')}` : t('key.connectedShort')],
    invalid: ['err', t('key.invalid'), t('key.goSettingsShort')],
    offline: ['warn', session.account || t('key.offline'), t('key.offline')],
  };
  const [cls, name, sub] = map[session.status] || map.none;
  const initial = (session.account || '?').trim().charAt(0).toUpperCase();
  el.innerHTML = `<span class="avatar">${esc(initial)}</span><span class="acc-text"><span class="acc-name">${esc(name)}</span><span class="acc-sub ${cls}">${esc(sub)}</span></span>`;
  el.title = t('nav.settings');
}

function tickClock() {
  const d = new Date();
  const txt = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const utc = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
  document.querySelectorAll('.clock').forEach((c) => { c.textContent = `${txt} · ${utc}`; c.title = t('common.clockHint'); });
}

export function applyDisplay() {
  document.documentElement.dataset.theme = state.get('theme');
  document.documentElement.lang = state.get('lang');
  document.documentElement.style.setProperty('--bg-alpha', String(state.get('opacity')));
  document.body.classList.toggle('compact', !!state.get('compact'));
  $('#compact-view').hidden = !state.get('compact');
  if (state.get('compact')) renderCompact($('#compact-view'));
}

export async function setCompact(on) {
  state.set('compact', on);
  applyDisplay();
  await native.setCompactWindow(on).catch(() => {});
}

function boot() {
  setLang(state.get('lang'));
  applyDisplay();
  renderRail();
  renderNav();
  renderApiStatus();
  tickClock();
  setInterval(tickClock, 1000);

  $('#btn-menu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#rail').addEventListener('click', (e) => {
    const b = e.target.closest('[data-game]');
    if (!b) return;
    const g = GAMES.find((x) => x.id === b.dataset.game);
    if (g.soon) toast(`<b>${esc(g.name)}</b> — ${esc(t('games.soonLong'))}`);
  });
  $('#btn-compact').addEventListener('click', () => setCompact(true));
  $('#btn-compact').title = t('display.compact');
  $('#compact-view').addEventListener('click', (e) => { if (e.target.closest('[data-expand]')) setCompact(false); });

  window.addEventListener('hashchange', route);
  let prevStatus = session.status;
  onSession(() => {
    renderApiStatus();
    if (session.status === 'checking' || session.status === prevStatus) return;
    prevStatus = session.status;
    if (['account', 'builds', 'endgame', 'armory'].includes(current.id)) route();
  });
  state.onChange((k) => {
    if (k === 'lang' || k === '*') { setLang(state.get('lang')); renderRail(); renderNav(); renderApiStatus(); route(); }
    if (['theme', 'opacity', 'compact', '*'].includes(k)) applyDisplay();
  });

  // Réglages natifs ré-appliqués au démarrage
  native.setAlwaysOnTop(!!state.get('onTop')).catch(() => {});
  if (state.get('shortcut') && state.get('shortcut') !== 'Alt+G') native.setShortcut(state.get('shortcut')).catch(() => {});
  if (state.get('compact')) native.setCompactWindow(true).catch(() => {});

  startAlertEngine();
  initSession();
  route();
}

boot();
