// Frise visuelle par région (vue "Frise" des Timers) — inspirée du timer du wiki officiel.
// Une barre colorée par carte, découpée en phases ; curseur "maintenant" ; heures locales ;
// clic sur une phase = copie du code du point de passage.

import * as state from '../state.js';
import { t, tr } from '../i18n.js';
import { esc, fmtLocalTime, fmtDuration } from '../util.js';
import { MAPS, REGIONS, WORLDBOSS_API_IDS, slots } from '../data/timeline.js';
import { copyWithToast } from '../ui.js';

const SPANS = [2, 4, 8];              // heures affichées
const STEP = { 2: 15, 4: 30, 8: 60 }; // pas des graduations (minutes)

/** Couleur de fond d'une phase (couleur unie ou dégradé "#a>#b"). */
function bg(color) {
  if (!color) return 'transparent';
  if (color.includes('>')) { const [a, b] = color.split('>'); return `linear-gradient(90deg, ${a}, ${b})`; }
  return color;
}
/** Texte foncé ou clair selon la luminosité du fond. */
function ink(color) {
  const c = (color || '#fff').split('>')[0].replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) || 255);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? '#1b1c20' : '#ffffff';
}

export function createRegionTimeline(body, { getSearch, doneToday, alerts }) {
  let windowStart = 0;
  let rendered = false;

  const span = () => (SPANS.includes(state.get('tlSpan')) ? state.get('tlSpan') : 2);
  const step = () => STEP[span()];
  const computeStart = (now) => {
    const s = step() * 60000;
    return Math.floor((now - span() * 3600000 * 0.12) / s) * s;
  };

  function render() {
    const now = Date.now();
    windowStart = computeStart(now);
    const spanMs = span() * 3600000;
    const from = windowStart, to = windowStart + spanMs;
    const pct = (ts) => ((ts - from) / spanMs) * 100;
    const q = (getSearch() || '').trim().toLowerCase();
    const hidden = new Set(state.get('hiddenExt'));
    const collapsed = new Set(state.get('tlCollapsed') || []);
    const showDN = state.get('tlDayNight') !== false;
    const alertSet = new Set(alerts());
    const done = doneToday();

    // Graduations
    let ticks = '';
    for (let ts = from; ts <= to; ts += step() * 60000) {
      const hour = new Date(ts).getMinutes() === 0;
      if (pct(ts) < 3 || pct(ts) > 97) continue; // pas de libellé coupé aux bords
      ticks += `<span class="rt-tick ${hour ? 'hour' : ''}" style="left:${pct(ts)}%">${fmtLocalTime(ts)}</span>`;
    }
    let grid = '';
    for (let ts = from; ts <= to; ts += step() * 60000) {
      grid += `<i class="${new Date(ts).getMinutes() === 0 ? 'hour' : ''}" style="left:${pct(ts)}%"></i>`;
    }

    let html = '';
    REGIONS.forEach((reg) => {
      if (hidden.has(reg.key)) return;
      let maps = MAPS.filter((m) => m.region === reg.key && (showDN || m.type !== 'daynight'));
      if (q) {
        maps = maps.filter((m) => [m.name.fr, m.name.en, ...Object.values(m.segs).flatMap((s) => [s[0], s[1]])]
          .some((x) => x && x.toLowerCase().includes(q)));
      }
      if (!maps.length) return;
      const isCol = collapsed.has(reg.key);

      // Prochain événement nommé de la région (affiché dans l'en-tête)
      let next = null;
      maps.forEach((m) => {
        if (m.type === 'daynight') return;
        slots(m, now, now + 6 * 3600000).forEach((s) => {
          const seg = m.segs[s.r];
          if (!seg || !seg[0] || seg[0] === '(continued)') return;
          if (s.start > now && (!next || s.start < next.start)) next = { start: s.start, name: seg[1] || seg[0] };
        });
      });

      html += `<section class="rt-region ${isCol ? 'collapsed' : ''}" style="--rc:${reg.color}">
        <header class="rt-rhead" data-region="${reg.key}">
          <span class="rt-caret">${isCol ? '▸' : '▾'}</span>
          <span class="rt-rname">${esc(tr(reg))}</span>
          <span class="rt-rcount">${maps.length}</span>
          ${next ? `<span class="rt-rnext">${esc(t('timeline.next'))} : <b>${esc(next.name)}</b> ${fmtLocalTime(next.start)} · <span data-until="${next.start}">${fmtDuration((next.start - now) / 1000)}</span></span>` : ''}
        </header>`;
      if (!isCol) {
        maps.forEach((m) => {
          const segHtml = slots(m, from, to).map((s) => {
            const seg = m.segs[s.r] || ['', '', '', ''];
            const [en, fr, wp, color] = seg;
            const name = tr({ fr: fr || en, en });
            const idle = !en;
            const l = Math.max(0, pct(s.start)), r = Math.min(100, pct(s.end));
            const w = r - l;
            if (w <= 0) return '';
            const active = s.start <= now && now < s.end;
            const past = s.end <= now;
            const id = `${m.key}:${s.r}`;
            const hit = q && name.toLowerCase().includes(q);
            const isDone = !!WORLDBOSS_API_IDS[en] && done.has(WORLDBOSS_API_IDS[en]);
            const tip = idle ? `${fmtLocalTime(s.start)} – ${fmtLocalTime(s.end)}`
              : `${name}\n${fmtLocalTime(s.start)} – ${fmtLocalTime(s.end)}${wp ? `\n${t('timeline.clickCopy')} ${wp}` : ''}`;
            const cls = ['rt-seg', idle ? 'idle' : '', active ? 'now' : '', past ? 'past' : '', hit ? 'hit' : '', wp ? 'wp' : '', isDone ? 'done' : '', m.type === 'daynight' ? 'dn' : ''].join(' ');
            // Largeur en % de la frise : on adapte le contenu pour éviter les chevauchements
            const cd = active ? `<span class="rt-cd" data-end="${s.end}">${fmtDuration((s.end - now) / 1000)}</span>` : '';
            // Icône de point de passage : clic = copie du code à coller dans le chat du jeu
            const wpBtn = wp && !idle && w >= 2.2
              ? `<button class="rt-wp" data-wp="${esc(wp)}" data-name="${esc(name)}" title="${esc(t('timeline.copyCode'))} ${esc(wp)}" aria-label="${esc(t('timeline.copyCode'))} ${esc(name)}"><img src="assets/waypoint.png" alt="" width="18" height="18"></button>`
              : '';
            let label = '';
            if (!idle && w >= 14) label = `${wpBtn}<span class="rt-time">${fmtLocalTime(s.start)}</span><span class="rt-name">${alertSet.has(id) ? '🔔 ' : ''}${isDone ? '✔ ' : ''}${esc(name)}</span>${cd}`;
            else if (!idle && active) label = `${w >= 9 ? wpBtn : ''}${cd}`;
            else if (!idle && w >= 6) label = `${wpBtn}<span class="rt-name">${isDone ? '✔ ' : ''}${esc(name)}</span>`;
            else if (!idle) label = wpBtn;
            return `<div class="${cls}" style="left:${l}%;width:${w}%;background:${bg(color)};color:${ink(color)}" title="${esc(tip)}" ${wp && !idle ? `data-wp="${esc(wp)}" data-name="${esc(name)}"` : ''}>${label}</div>`;
          }).join('');
          html += `<div class="rt-row ${m.type}">
            <div class="rt-label" title="${esc(tr(m.name))}">${esc(tr(m.name))}</div>
            <div class="rt-track">${segHtml}</div>
          </div>`;
        });
      }
      html += '</section>';
    });

    body.innerHTML = `
      <div class="rt-bar row">
        <div class="chips">${SPANS.map((h) => `<button class="chip ${span() === h ? 'on' : ''}" data-span="${h}">${h} h</button>`).join('')}</div>
        <label class="small row" style="gap:6px"><input type="checkbox" id="rt-dn" ${showDN ? 'checked' : ''}> ${esc(t('timeline.dayNight'))}</label>
        <span class="spacer"></span>
        <button class="btn" data-collapse="all">${esc(t('timeline.collapseAll'))}</button>
        <button class="btn" data-collapse="none">${esc(t('timeline.expandAll'))}</button>
      </div>
      <div class="rt card">
        <div class="rt-axis"><div class="rt-label rt-now-label" id="rt-now-label"></div><div class="rt-ticks">${ticks}</div></div>
        <div class="rt-body">
          <div class="rt-overlay"><div class="rt-grid">${grid}</div><div class="rt-past" id="rt-past"></div><div class="rt-nowline" id="rt-now"></div></div>
          ${html || `<div class="notice" style="margin:12px">${esc(t('timers.none'))}</div>`}
        </div>
      </div>
      <p class="small muted">${esc(t('timeline.source'))}</p>`;
    rendered = true;
    tick();
  }

  // Mise à jour chaque seconde : curseur, zone passée, comptes à rebours ; nouveau rendu quand la fenêtre avance.
  function tick() {
    if (!rendered) return;
    const now = Date.now();
    if (computeStart(now) !== windowStart) { render(); return; }
    const spanMs = span() * 3600000;
    const p = Math.max(0, Math.min(100, ((now - windowStart) / spanMs) * 100));
    const line = body.querySelector('#rt-now');
    if (line) line.style.left = `${p}%`;
    const past = body.querySelector('#rt-past');
    if (past) past.style.width = `${p}%`;
    const lbl = body.querySelector('#rt-now-label');
    if (lbl) lbl.textContent = `${t('timers.now')} ${new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
    let stale = false;
    body.querySelectorAll('[data-end]').forEach((el) => {
      const end = Number(el.dataset.end);
      if (end <= now) stale = true;
      else el.textContent = fmtDuration((end - now) / 1000);
    });
    if (stale) { render(); return; }
    body.querySelectorAll('[data-until]').forEach((el) => { el.textContent = fmtDuration(Math.max(0, Number(el.dataset.until) - now) / 1000); });
  }

  body.addEventListener('click', (ev) => {
    const wpb = ev.target.closest('.rt-wp');
    if (wpb) { ev.stopPropagation(); copyWithToast(wpb.dataset.wp, wpb.dataset.name); wpb.classList.add('copied'); setTimeout(() => wpb.classList.remove('copied'), 900); return; }
    const seg = ev.target.closest('.rt-seg[data-wp]');
    if (seg) { copyWithToast(seg.dataset.wp, seg.dataset.name); return; }
    const head = ev.target.closest('[data-region]');
    if (head) {
      const set = new Set(state.get('tlCollapsed') || []);
      set.has(head.dataset.region) ? set.delete(head.dataset.region) : set.add(head.dataset.region);
      state.set('tlCollapsed', [...set]);
      render();
      return;
    }
    const sp = ev.target.closest('[data-span]');
    if (sp) { state.set('tlSpan', Number(sp.dataset.span)); render(); return; }
    const col = ev.target.closest('[data-collapse]');
    if (col) { state.set('tlCollapsed', col.dataset.collapse === 'all' ? REGIONS.map((r) => r.key) : []); render(); }
  });
  body.addEventListener('change', (ev) => {
    if (ev.target.id === 'rt-dn') { state.set('tlDayNight', ev.target.checked); render(); }
  });

  return { render, tick };
}
