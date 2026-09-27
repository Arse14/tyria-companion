// Point d'entrée : navigation, horloge, statut de la clé API, mode compact, thème.

import * as state from './state.js';
import * as native from './native.js';
import { session, init as initSession, onSession } from './session.js';
import { t, setLang } from './i18n.js';
import { $, esc, pad } from './util.js';
import { startAlertEngine, renderCompact } from './modules/timers.js';

// Icônes dorées (trait fin, style médaillon du jeu)
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  timers: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6M12 2v3"/>'),
  map: svg('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  armory: svg('<path d="M14.5 3.5l6 0 0 6-10 10-3-3z"/><path d="M5 15l4 4M3 21l3-3M15 5l4 4"/>'),
  account: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  endgame: svg('<path d="M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 14v4M8 21h8M9 18h6"/>'),
  builds: svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8v8M8 12h8"/>'),
  settings: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
};

const MODULES = [
  { id: 'timers', load: () => import('./modules/timers.js') },
  { id: 'map', load: () => import('./modules/map.js') },
  { id: 'armory', load: () => import('./modules/armory.js') },
  { id: 'account', load: () => import('./modules/account.js') },
  { id: 'endgame', load: () => import('./modules/endgame.js') },
  { id: 'builds', load: () => import('./modules/builds.js') },
  { id: 'settings', load: () => import('./modules/settings.js') },
];

let current = { id: null, cleanup: null };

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
  $('#page-title').innerHTML = `<span class="title-medal">${ICONS[mod.id]}</span>${esc(t(`nav.${mod.id}`))}`;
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
    none: ['', t('key.none')],
    checking: ['warn', t('key.checking')],
    ok: ['ok', session.account || ''],
    invalid: ['err', t('key.invalid')],
    offline: ['warn', t('key.offline')],
  };
  const [cls, label] = map[session.status] || map.none;
  const warn = session.status === 'ok' && session.missing.length ? ` <span title="${esc(t('key.missing'))}: ${esc(session.missing.join(', '))}">⚠</span>` : '';
  el.innerHTML = `<span class="dot ${cls}"></span><a href="#/settings" style="color:inherit;text-decoration:none">${esc(label)}</a>${warn}`;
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
  renderNav();
  renderApiStatus();
  tickClock();
  setInterval(tickClock, 1000);

  $('#btn-menu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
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
    if (k === 'lang' || k === '*') { setLang(state.get('lang')); renderNav(); route(); }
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
