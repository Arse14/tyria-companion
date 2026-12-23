// Module 4.1 — Timers d'événements (TIM-01 à TIM-09) + moteur d'alertes + vue compacte (AFF-01).

import * as state from '../state.js';
import * as api from '../api.js';
import * as native from '../native.js';
import { t, tr } from '../i18n.js';
import { esc, fmtDuration, fmtLocalTime, fmtUtcTime, poiIdFromChatLink, debounce } from '../util.js';
import { EVENTS, EXTENSIONS, CATEGORIES, status } from '../data/events.js';
import { copyWithToast, toast } from '../ui.js';
import { session, has, onSession } from '../session.js';
import { poiIndex } from '../mapdata.js';
import { createRegionTimeline } from './timeline-view.js';

// ---------------------------------------------------------------- données partagées
let doneToday = new Set();      // ids /v2/account/worldbosses
let wpIndex = null;             // index des points d'intérêt (vérification des codes)

async function refreshDone() {
  if (!has('progression')) { doneToday = new Set(); return; }
  try { doneToday = new Set(await api.account('/v2/account/worldbosses', { lang: false })); } catch { /* ignore */ }
}
onSession(() => refreshDone());

function wpInfo(e) {
  if (!e.wp || !wpIndex) return null;
  const id = poiIdFromChatLink(e.wp);
  return id ? wpIndex.get(id) || { invalid: true } : { invalid: true };
}

function visibleEvents(search = '') {
  const hidden = new Set(state.get('hiddenExt'));
  const cats = new Set(state.get('cats'));
  const q = search.trim().toLowerCase();
  return EVENTS.filter((e) => !hidden.has(e.ext) && cats.has(e.cat))
    .filter((e) => !q || [e.name.fr, e.name.en, e.map.fr, e.map.en].some((s) => s.toLowerCase().includes(q)));
}

function sortByNext(list, now = Date.now()) {
  return list.map((e) => ({ e, s: status(e, now) }))
    .sort((a, b) => (a.s.state === 'active') - (b.s.state === 'active') !== 0
      ? (b.s.state === 'active') - (a.s.state === 'active')
      : a.s.start - b.s.start);
}

const extOf = (key) => EXTENSIONS.find((x) => x.key === key);

// ---------------------------------------------------------------- moteur d'alertes (TIM-08)
const notified = new Set();
let engineStarted = false;

export function startAlertEngine() {
  if (engineStarted) return;
  engineStarted = true;
  refreshDone();
  setInterval(() => {
    const now = Date.now();
    const lead = state.get('alertMinutes') * 60;
    state.get('alerts').forEach((id) => {
      const e = EVENTS.find((x) => x.id === id);
      if (!e) return;
      const s = status(e, now);
      if (s.state === 'active') return;
      const key = `${id}@${s.start}`;
      if (s.secs <= lead && !notified.has(key)) {
        notified.add(key);
        const title = tr(e.name);
        const body = t('timers.alertBody', { min: Math.ceil(s.secs / 60), map: tr(e.map), time: fmtLocalTime(s.start) });
        if (state.get('alertNotify')) native.notify(title, body);
        if (state.get('alertSound')) native.beep(state.get('alertVolume'));
        toast(`🔔 <b>${esc(title)}</b> — ${esc(body)}`, 'info', 8000);
      }
    });
    if (document.body.classList.contains('compact')) renderCompact(document.getElementById('compact-view'));
  }, 1000);
  setInterval(refreshDone, 5 * 60e3);
}

// ---------------------------------------------------------------- vue compacte (AFF-01)
export function renderCompact(el) {
  if (!el) return;
  const favs = new Set(state.get('favorites'));
  const now = Date.now();
  let list = sortByNext(EVENTS.filter((e) => favs.size === 0 || favs.has(e.id)), now).slice(0, 5);
  el.innerHTML = `
    <div class="cv-head">
      <span class="clock"></span>
      <button class="btn" data-expand>${esc(t('display.expand'))} ⇱</button>
    </div>
    <div class="small muted" style="margin-bottom:6px">${esc(favs.size ? t('timers.compactFavs') : t('timers.compactAll'))}</div>
    ${list.map(({ e, s }) => `
      <div class="card cv-ev ev ${s.state}">
        <div class="ev-main">
          <div class="ev-name">${esc(tr(e.name))}</div>
          <div class="ev-sub">${esc(tr(e.map))} · ${fmtLocalTime(s.start)}</div>
        </div>
        <div class="ev-count mono">${s.state === 'active' ? '▶ ' : ''}${fmtDuration(s.secs)}</div>
      </div>`).join('')}`;
  const c = el.querySelector('.clock');
  const d = new Date();
  c.textContent = `${d.toLocaleTimeString()} · ${fmtUtcTime(d.getTime())} UTC`;
}

// ---------------------------------------------------------------- page
export async function mount(root) {
  let search = '';
  const view = () => state.get('timersView');

  root.innerHTML = `
    <div class="stack">
      <div class="tm-summary" id="tm-summary"></div>
      <div class="row">
        <input class="input" id="tm-search" type="search" placeholder="${esc(t('timers.search'))}" style="flex:1;min-width:180px" autocomplete="off">
        <div class="segmented" id="tm-views"></div>
      </div>
      <button class="btn tm-ftoggle" id="tm-ftoggle" type="button">${esc(t('timers.filters'))} <span data-n></span> ▾</button>
      <div class="tm-filters stack" id="tm-filters">
        <div class="row">
          <div class="chips" id="tm-cats"></div>
          <span class="spacer"></span>
          <label class="small muted">${esc(t('timers.alertLead'))}
            <select class="input" id="tm-lead">${[5, 10, 15].map((m) => `<option value="${m}">${m} min</option>`).join('')}</select>
          </label>
        </div>
        <div class="chips" id="tm-ext"></div>
      </div>
      <div id="tm-body"></div>
      <p class="small muted">${esc(t('timers.dataNote'))}</p>
    </div>`;

  const body = root.querySelector('#tm-body');
  root.querySelector('#tm-lead').value = String(state.get('alertMinutes'));
  root.querySelector('#tm-lead').addEventListener('change', (ev) => state.set('alertMinutes', Number(ev.target.value)));
  root.querySelector('#tm-ftoggle').addEventListener('click', () => {
    const f = root.querySelector('#tm-filters'); f.classList.toggle('open');
    root.querySelector('#tm-ftoggle').classList.toggle('on', f.classList.contains('open'));
  });
  root.querySelector('#tm-search').addEventListener('input', debounce((ev) => { search = ev.target.value; renderBody(); }, 80));

  function renderChips() {
    root.querySelector('#tm-views').innerHTML = ['timeline', 'list', 'grid'].map((v) =>
      `<button class="seg ${view() === v ? 'on' : ''}" data-view="${v}">${esc(t(`timers.view.${v}`))}</button>`).join('');
    const cats = new Set(state.get('cats'));
    root.querySelector('#tm-cats').innerHTML = CATEGORIES.map((c) =>
      `<button class="chip ${cats.has(c) ? 'on' : ''}" data-cat="${c}">${esc(t(`timers.cat.${c}`))}</button>`).join('');
    const hidden = new Set(state.get('hiddenExt'));
    const nOff = (CATEGORIES.length - cats.size) + hidden.size;
    root.querySelector('#tm-ftoggle [data-n]').textContent = nOff ? `· ${nOff} ${t('timers.filtersOff')}` : '';
    root.querySelector('#tm-ext').innerHTML = EXTENSIONS.map((x) =>
      `<button class="chip ${hidden.has(x.key) ? '' : 'on'}" data-ext="${x.key}" style="${hidden.has(x.key) ? '' : `border-color:${x.color}`}">${esc(tr(x))}</button>`).join('');
  }

  root.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-reset-filters')) {
      state.set('cats', [...CATEGORIES]); state.set('hiddenExt', []);
      search = ''; root.querySelector('#tm-search').value = '';
      renderChips(); renderBody();
    } else if (b.dataset.view) { state.set('timersView', b.dataset.view); renderChips(); renderBody(); }
    else if (b.dataset.cat) { state.toggleInList('cats', b.dataset.cat); renderChips(); renderBody(); }
    else if (b.dataset.ext) { state.toggleInList('hiddenExt', b.dataset.ext); renderChips(); renderBody(); }
    else if (b.dataset.fav) { state.toggleInList('favorites', b.dataset.fav); renderBody(); }
    else if (b.dataset.alert) {
      const on = state.toggleInList('alerts', b.dataset.alert);
      if (on && !native.isDesktop && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
      renderBody();
    } else if (b.dataset.copy) {
      const e = EVENTS.find((x) => x.id === b.dataset.copy);
      if (!e || !e.wp) return;
      const info = wpInfo(e);
      await copyWithToast(e.wp, info && !info.invalid ? `${info.name} — ${info.mapName}` : '');
    }
  });

  // ---- vue Liste (TIM-01..08)
  function evCard({ e, s }) {
    const favs = new Set(state.get('favorites'));
    const alerts = new Set(state.get('alerts'));
    const x = extOf(e.ext);
    const info = wpInfo(e);
    const wpTitle = info ? (info.invalid ? t('timers.wpUnknown') : `${info.name} — ${info.mapName}`) : t('timers.copyWp');
    const done = e.apiId && doneToday.has(e.apiId);
    return `
      <div class="card ev ${s.state}" data-ev="${e.id}">
        <div class="ev-actions">
          <button class="icon-btn ${favs.has(e.id) ? 'on' : ''}" data-fav="${e.id}" title="${esc(t('timers.fav'))}">${favs.has(e.id) ? '★' : '☆'}</button>
          <button class="icon-btn ${alerts.has(e.id) ? 'on' : ''}" data-alert="${e.id}" title="${esc(t('timers.alert'))}">${alerts.has(e.id) ? '🔔' : '🔕'}</button>
        </div>
        <div class="ev-main">
          <div class="ev-name">${esc(tr(e.name))}
            <span class="badge" style="background:${x.color}33;color:${x.color}">${esc(tr(x))}</span>
            ${e.cat === 'hardcore' ? `<span class="badge">${esc(t('timers.cat.hardcore'))}</span>` : ''}
            ${done ? `<span class="done-mark" title="${esc(t('timers.doneToday'))}">✔ ${esc(t('timers.doneShort'))}</span>` : ''}
          </div>
          <div class="ev-sub">📍 ${esc(tr(e.map))} · <span data-times>${esc(timesLine(e, s))}</span></div>
        </div>
        <div class="ev-time">
          <div class="ev-state" data-state>${esc(stateLabel(s))}</div>
          <div class="ev-count" data-count>${fmtDuration(s.secs)}</div>
          ${e.wp ? `<button class="icon-btn small" data-copy="${e.id}" title="${esc(wpTitle)}"><img class="wp-ico" src="assets/waypoint.png" alt="" width="18" height="18"> ${esc(t('timers.wp'))}${info && info.invalid ? ' ⚠' : ''}</button>` : `<span class="small muted" title="${esc(t('timers.noWp'))}">—</span>`}
        </div>
      </div>`;
  }
  const stateLabel = (s) => (s.state === 'active' ? t('timers.state.active') : s.state === 'soon' ? t('timers.state.soon') : t('timers.state.upcoming'));
  const timesLine = (e, s) => (s.state === 'active'
    ? `${t('timers.started')} ${fmtLocalTime(s.start)} · ${t('timers.ends')} ${fmtLocalTime(s.end)}`
    : `${t('timers.starts')} ${fmtLocalTime(s.start)} · ${t('timers.ends')} ~${fmtLocalTime(s.end)}`);

  let lastOrder = '';
  function renderList() {
    const rows = sortByNext(visibleEvents(search));
    lastOrder = rows.map((r) => r.e.id + r.s.state).join();
    body.innerHTML = rows.length
      ? `<div class="ev-list">${rows.map(evCard).join('')}</div>`
      : `<div class="notice">${esc(t('timers.none'))} <button class="btn small" data-reset-filters type="button" style="margin-left:10px">${esc(t('timers.resetFilters'))}</button></div>`;
  }
  function tickList() {
    const rows = sortByNext(visibleEvents(search));
    const order = rows.map((r) => r.e.id + r.s.state).join();
    if (order !== lastOrder) return renderList();
    rows.forEach(({ e, s }) => {
      const card = body.querySelector(`[data-ev="${e.id}"]`);
      if (!card) return;
      card.querySelector('[data-count]').textContent = fmtDuration(s.secs);
    });
  }

  // ---- vue Frise par région (TIM-03) — voir timeline-view.js
  const regionTl = createRegionTimeline(body, {
    getSearch: () => search,
    doneToday: () => doneToday,
    alerts: () => state.get('alerts'),
  });

  // ---- vue Grille compacte (TIM-09)
  function renderGrid() {
    const rows = sortByNext(visibleEvents(search));
    body.innerHTML = `
      <div class="card" style="overflow:auto"><table class="data compact-grid">
        <thead><tr><th>${esc(t('timers.col.event'))}</th><th>${esc(t('timers.col.map'))}</th><th>${esc(t('timers.col.ext'))}</th><th>${esc(t('timers.col.next'))}</th><th class="num">${esc(t('timers.col.in'))}</th><th></th></tr></thead>
        <tbody>${rows.map(({ e, s }) => `
          <tr data-ev="${e.id}" class="${s.state}">
            <td>${s.state === 'active' ? '<span class="dot ok"></span> ' : ''}${esc(tr(e.name))}${e.apiId && doneToday.has(e.apiId) ? ' <span class="done-mark">✔</span>' : ''}</td>
            <td class="muted">${esc(tr(e.map))}</td>
            <td><span class="badge">${esc(tr(extOf(e.ext)))}</span></td>
            <td class="mono">${fmtLocalTime(s.start)}</td>
            <td class="num mono" data-count>${s.state === 'active' ? '▶ ' : ''}${fmtDuration(s.secs)}</td>
            <td>${e.wp ? `<button class="icon-btn" data-copy="${e.id}" title="${esc(t('timers.copyWp'))}"><img class="wp-ico" src="assets/waypoint.png" alt="" width="18" height="18"></button>` : ''}</td>
          </tr>`).join('')}</tbody></table></div>`;
    lastOrder = rows.map((r) => r.e.id + r.s.state).join();
  }

  function renderBody() {
    if (view() === 'timeline') regionTl.render();
    else if (view() === 'grid') renderGrid();
    else renderList();
  }

  // ---- Cartes de synthèse : en cours / prochain World Boss / mon alerte
  const summaryEl = root.querySelector('#tm-summary');
  let summaryKey = '';
  function pickSummary(now) {
    const rows = EVENTS.map((e) => ({ e, s: status(e, now) }));
    const rank = { hardcore: 0, boss: 1, meta: 2, other: 3 };
    const active = rows.filter((r) => r.s.state === 'active' && r.e.cat !== 'other')
      .sort((a, b) => rank[a.e.cat] - rank[b.e.cat] || a.s.end - b.s.end)[0];
    const upcoming = rows.filter((r) => r.s.state !== 'active').sort((a, b) => a.s.start - b.s.start);
    const nextBoss = upcoming.find((r) => r.e.cat === 'boss' || r.e.cat === 'hardcore');
    const alertIds = new Set(state.get('alerts'));
    const mine = upcoming.find((r) => alertIds.has(r.e.id));
    const third = mine ? { ...mine, label: t('summary.alert') } : { ...upcoming.find((r) => r.e.cat === 'meta'), label: t('summary.nextMeta') };
    return [
      active && { ...active, label: t('summary.active'), hot: true },
      nextBoss && { ...nextBoss, label: t('summary.nextBoss') },
      third.e && third,
    ].filter(Boolean);
  }
  const clockOf = (secs) => {
    secs = Math.max(0, Math.floor(secs));
    const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), sec = secs % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };
  function renderSummary() {
    const now = Date.now();
    const cards = pickSummary(now);
    const key = cards.map((c) => c.e.id + c.s.start).join();
    if (key !== summaryKey) {
      summaryKey = key;
      summaryEl.innerHTML = cards.map((c, i) => `
        <button class="sum-card ${c.hot ? 'hot' : ''}" data-copy="${c.e.id}" title="${esc(c.e.wp ? t('summary.clickCopy') : '')}">
          <span class="eyebrow">${esc(c.label)}</span>
          <span class="sum-name">${esc(tr(c.e.name))}</span>
          <span class="sum-foot"><span class="sum-where">${c.hot ? '' : `${fmtLocalTime(c.s.start)} · `}${esc(tr(c.e.map))}</span><span class="sum-count" data-sum="${i}">${clockOf(c.s.secs)}</span></span>
        </button>`).join('');
    } else {
      cards.forEach((c, i) => { const el = summaryEl.querySelector(`[data-sum="${i}"]`); if (el) el.textContent = clockOf(c.s.secs); });
    }
  }
  renderSummary();

  renderChips();
  renderBody();

  // Vérification des codes de points de passage (en arrière-plan, données de carte en cache 7 jours)
  poiIndex().then((idx) => { wpIndex = idx; renderBody(); }).catch(() => {});
  refreshDone().then(renderBody);

  let n = 0;
  const timer = setInterval(() => {
    n++;
    renderSummary();
    if (view() === 'list') tickList();
    else if (view() === 'grid') {
      const rows = sortByNext(visibleEvents(search));
      if (rows.map((r) => r.e.id + r.s.state).join() !== lastOrder) renderGrid();
      else rows.forEach(({ e, s }) => { const c = body.querySelector(`[data-ev="${e.id}"] [data-count]`); if (c) c.textContent = `${s.state === 'active' ? '▶ ' : ''}${fmtDuration(s.secs)}`; });
    } else regionTl.tick();
  }, 1000);

  return () => clearInterval(timer);
}
