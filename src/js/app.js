// Point d'entrée : navigation, horloge, statut de la clé API, mode compact, thème.

import * as state from './state.js';
import * as native from './native.js';
import { session, init as initSession, onSession } from './session.js';
import { t, setLang } from './i18n.js';
import { $, esc, pad } from './util.js';
import { startAlertEngine, renderCompact } from './modules/timers.js';

const MODULES = [
  { id: 'timers', icon: '⏱', load: () => import('./modules/timers.js') },
  { id: 'map', icon: '🗺', load: () => import('./modules/map.js') },
  { id: 'armory', icon: '⚔', load: () => import('./modules/armory.js') },
  { id: 'account', icon: '👤', load: () => import('./modules/account.js') },
  { id: 'endgame', icon: '🏆', load: () => import('./modules/endgame.js') },
  { id: 'builds', icon: '🛡', load: () => import('./modules/builds.js') },
  { id: 'settings', icon: '⚙', load: () => import('./modules/settings.js') },
];

let current = { id: null, cleanup: null };

function renderNav() {
  $('#nav').innerHTML = MODULES.map((m) =>
    `<a href="#/${m.id}" data-id="${m.id}"><span class="ico">${m.icon}</span>${esc(t(`nav.${m.id}`))}</a>`).join('');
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
