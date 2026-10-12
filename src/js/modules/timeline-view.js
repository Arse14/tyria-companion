// Frise par région (vue « Frise » des Timers) — v0.68 : au thème aquarelle des onglets.
//
// Deux rendus pour un même cadre (papier aux bords peints, heures en petites capitales,
// lettrine dorée par région, trait d'encre rouge pour « maintenant ») :
//   - large (PC)        : les événements sont des tickets de papier posés sur l'axe du temps,
//                         largeur = durée (proposition F1 du canevas « Timers GW2 »).
//   - étroit (téléphone): les événements sont les cases 48 px du Grimoire et de Builds,
//                         en file comme une barre de compétences ; l'heure tient lieu de touche
//                         (proposition F3). Choisi d'après la largeur disponible, pas l'appareil.
// Clic sur un événement = copie du code du point de passage.

import * as state from '../state.js';
import { t, tr } from '../i18n.js';
import { esc, fmtLocalTime, fmtDuration } from '../util.js';
import { MAPS, REGIONS, WORLDBOSS_API_IDS, slots } from '../data/timeline.js';
import { copyWithToast } from '../ui.js';

const SPANS = [2, 4, 8];              // heures affichées
const STEP = { 2: 15, 4: 30, 8: 60 }; // pas des graduations (minutes)
const NARROW = 700;                   // en dessous : cases (F3) ; au-dessus : tickets (F1)

/** Couleur de fond d'une phase jour / nuit (couleur unie ou dégradé "#a>#b"). */
function bg(color) {
  if (!color) return 'transparent';
  if (color.includes('>')) { const [a, b] = color.split('>'); return `linear-gradient(90deg, ${a}, ${b})`; }
  return color;
}
/** Couleur dominante d'une phase (pour la pastille / la case). */
const tone = (color) => (color || '#8a7a6a').split('>')[0];

/** Compte à rebours court « 14:29 » / « 1:04:29 » (sous les cases). */
function clock(secs) {
  secs = Math.max(0, Math.floor(secs));
  const h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60), sec = secs % 60;
  const p2 = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${p2(m)}:${p2(sec)}` : `${p2(m)}:${p2(sec)}`;
}

/** Monogramme d'un événement : initiales des deux premiers mots significatifs (« Béhémoth des ombres » → « BO »). */
function monogram(name) {
  const words = name.replace(/[’'"!?]/g, '').split(/[\s-]+/).filter((w) => w.length > 2 && !/^(the|des|de|du|la|le|les|of|for|du|and|et|aux|au)$/i.test(w));
  const pick = words.length ? words : name.split(/\s+/);
  return pick.slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export function createRegionTimeline(body, { getSearch, doneToday, alerts }) {
  let windowStart = 0;
  let rendered = false;
  let narrowMode = null;

  const span = () => (SPANS.includes(state.get('tlSpan')) ? state.get('tlSpan') : 2);
  const step = () => STEP[span()];
  const computeStart = (now) => {
    const s = step() * 60000;
    return Math.floor((now - span() * 3600000 * 0.12) / s) * s;
  };
  const isNarrow = () => (body.clientWidth || window.innerWidth) < NARROW;

  // Nouveau rendu quand on passe d'un mode à l'autre (fenêtre PC redimensionnée, pliable ouvert / fermé)
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => { if (rendered && isNarrow() !== narrowMode) render(); }).observe(body);
  }

  function render() {
    const now = Date.now();
    windowStart = computeStart(now);
    narrowMode = isNarrow();
    const spanMs = span() * 3600000;
    const from = windowStart, to = windowStart + spanMs;
    const pct = (ts) => ((ts - from) / spanMs) * 100;
    const q = (getSearch() || '').trim().toLowerCase();
    const hidden = new Set(state.get('hiddenExt'));
    const collapsed = new Set(state.get('tlCollapsed') || []);
    const showDN = state.get('tlDayNight') !== false && !narrowMode;
    const alertSet = new Set(alerts());
    const done = doneToday();

    // Graduations (mode large)
    let ticks = '', grid = '';
    for (let ts = from; ts <= to; ts += step() * 60000) {
      const hour = new Date(ts).getMinutes() === 0;
      grid += `<i class="${hour ? 'hour' : ''}" style="left:${pct(ts)}%"></i>`;
      if (pct(ts) < 3 || pct(ts) > 97) continue; // pas de libellé coupé aux bords
      ticks += `<span class="rt-tick ${hour ? 'hour' : ''}" style="left:${pct(ts)}%">${fmtLocalTime(ts)}</span>`;
    }

    // Événement en cours mis en avant dans le bandeau (boss avant méta, puis fin la plus proche)
    const rank = { hardcore: 0, boss: 1, meta: 2, other: 3 };
    let live = null;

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

      // Prochain événement nommé de la région (affiché dans l'en-tête) + événement en cours
      let next = null;
      maps.forEach((m) => {
        if (m.type === 'daynight') return;
        slots(m, now, now + 6 * 3600000).forEach((s) => {
          const seg = m.segs[s.r];
          if (!seg || !seg[0] || seg[0] === '(continued)') return;
          if (s.start > now && (!next || s.start < next.start)) next = { start: s.start, name: tr({ fr: seg[1] || seg[0], en: seg[0] }) };
          if (s.start <= now && now < s.end) {
            const cand = { end: s.end, name: tr({ fr: seg[1] || seg[0], en: seg[0] }), rank: rank[m.type] ?? 3 };
            if (!live || cand.rank < live.rank || (cand.rank === live.rank && cand.end < live.end)) live = cand;
          }
        });
      });

      const rname = tr(reg);
      html += `<section class="rt-region ${isCol ? 'collapsed' : ''}" style="--rc:${reg.color}">
        <header class="rt-rhead" data-region="${reg.key}">
          <span class="rt-caret">${isCol ? '▸' : '▾'}</span>
          <span class="rt-rname"><i class="rt-cap">${esc(rname[0])}</i>${esc(rname.slice(1))}</span>
          <span class="rt-rcount">${maps.length}</span>
          ${next ? `<span class="rt-rnext">— ${esc(t('timeline.next'))} : <b>${esc(next.name)}</b> ${fmtLocalTime(next.start)} · <span data-until="${next.start}">${fmtDuration((next.start - now) / 1000)}</span></span>` : ''}
        </header>`;
      if (!isCol) {
        maps.forEach((m) => {
          const rows = slots(m, from, to).map((s) => {
            const seg = m.segs[s.r] || ['', '', '', ''];
            const [en, fr, wp, color] = seg;
            const name = tr({ fr: fr || en, en });
            const idle = !en;
            const active = s.start <= now && now < s.end;
            const past = s.end <= now;
            const id = `${m.key}:${s.r}`;
            const hit = q && name.toLowerCase().includes(q);
            const isDone = !!WORLDBOSS_API_IDS[en] && done.has(WORLDBOSS_API_IDS[en]);
            return { s, en, name, wp, color, idle, active, past, id, hit, isDone, alert: alertSet.has(id) };
          });
          html += narrowMode ? tileRow(m, rows, now) : ticketRow(m, rows, now, pct);
        });
      }
      html += '</section>';
    });

    // ---- ligne : tickets de papier (mode large)
    function ticketRow(m, rows, now, pct) {
      const segHtml = rows.map(({ s, name, wp, color, idle, active, past, hit, isDone, alert }) => {
        const l = Math.max(0, pct(s.start)), r = Math.min(100, pct(s.end));
        const w = r - l;
        if (w <= 0) return '';
        const tip = idle ? `${fmtLocalTime(s.start)} – ${fmtLocalTime(s.end)}`
          : `${name}\n${fmtLocalTime(s.start)} – ${fmtLocalTime(s.end)}${wp ? `\n${t('timeline.clickCopy')} ${wp}` : ''}`;
        const dn = m.type === 'daynight';
        const cls = ['rt-seg', dn ? 'dn' : `tk cat-${m.type}`, idle ? 'idle' : '', active ? 'now' : '', past ? 'past' : '', hit ? 'hit' : '', wp ? 'wp' : '', isDone ? 'done' : ''].join(' ');
        const cd = active && !dn && w >= 5 ? `<span class="rt-cd" data-end="${s.end}" data-clock>${clock((s.end - now) / 1000)}</span>` : '';
        const wpBtn = wp && !idle && w >= 2.2
          ? `<button class="rt-wp" data-wp="${esc(wp)}" data-name="${esc(name)}" title="${esc(t('timeline.copyCode'))} ${esc(wp)}" aria-label="${esc(t('timeline.copyCode'))} ${esc(name)}"><img src="assets/waypoint.png" alt="" width="18" height="18"></button>`
          : '';
        const dot = dn || idle ? '' : `<i class="rt-dot" style="background:${tone(color)}"></i>`;
        let label = '';
        if (dn) label = w >= 6 ? `<span class="rt-name">${esc(name)}</span>` : '';
        else if (!idle && w >= 14) label = `${dot}<span class="rt-time">${fmtLocalTime(s.start)}</span><span class="rt-name">${alert ? '🔔 ' : ''}${isDone ? '✔ ' : ''}${esc(name)}</span>${cd}${wpBtn}`;
        else if (!idle && active) label = `${dot}${w >= 9 ? `<span class="rt-name">${esc(name)}</span>` : ''}${cd}${w >= 11 ? wpBtn : ''}`;
        else if (!idle && w >= 6) label = `${dot}<span class="rt-name">${isDone ? '✔ ' : ''}${esc(name)}</span>`;
        else if (!idle) label = dot;
        const style = dn ? `left:${l}%;width:${w}%;background:${bg(color)}` : `left:${l}%;width:${w}%`;
        return `<div class="${cls}" style="${style}" title="${esc(tip)}" ${wp && !idle ? `data-wp="${esc(wp)}" data-name="${esc(name)}"` : ''}>${label}</div>`;
      }).join('');
      return `<div class="rt-row ${m.type}">
        <div class="rt-label" title="${esc(tr(m.name))}">${esc(tr(m.name))}</div>
        <div class="rt-track">${segHtml}</div>
      </div>`;
    }

    // ---- ligne : cases de compétences en file (mode étroit)
    function tileRow(m, rows, now) {
      const named = rows.filter((r) => !r.idle && !r.past);
      if (!named.length) return '';
      const tiles = named.map(({ s, name, wp, color, active, hit, isDone, alert }) => {
        const cls = ['rt-tile', `cat-${m.type}`, active ? 'now' : '', hit ? 'hit' : '', isDone ? 'done' : '', wp ? 'wp' : ''].join(' ');
        const key = active ? `<span class="rt-cd" data-end="${s.end}" data-clock>${clock((s.end - now) / 1000)}</span>` : `<b>${fmtLocalTime(s.start)}</b>`;
        const mins = Math.round((s.end - s.start) / 60000);
        return `<div class="${cls}" ${wp ? `data-wp="${esc(wp)}" data-name="${esc(name)}"` : ''} title="${esc(name)} · ${fmtLocalTime(s.start)} – ${fmtLocalTime(s.end)}">
          <span class="rt-case" style="--c:${tone(color)}">${isDone ? '✔' : esc(monogram(name))}${alert ? '<i class="rt-bell">🔔</i>' : ''}</span>
          <span class="rt-dur" style="width:${Math.min(100, (mins / 60) * 100)}%"></span>
          <span class="rt-key">${key}<small>${esc(name)}</small></span>
        </div>`;
      }).join('');
      return `<div class="rt-row tiles ${m.type}">
        <div class="rt-label" title="${esc(tr(m.name))}">${esc(tr(m.name))}</div>
        <div class="rt-tiles">${tiles}</div>
      </div>`;
    }

    const ribbon = live
      ? `<span class="rt-live"><i></i>${esc(t('timeline.live'))} : <b>${esc(live.name)}</b> · <span data-end="${live.end}">${fmtDuration((live.end - now) / 1000)}</span></span>`
      : '';

    body.innerHTML = `
      <div class="rt-bar row">
        <div class="chips">${SPANS.map((h) => `<button class="chip ${span() === h ? 'on' : ''}" data-span="${h}">${h} h</button>`).join('')}</div>
        ${narrowMode ? '' : `<label class="small row" style="gap:6px"><input type="checkbox" id="rt-dn" ${state.get('tlDayNight') !== false ? 'checked' : ''}> ${esc(t('timeline.dayNight'))}</label>`}
        <span class="spacer"></span>
        <button class="btn" data-collapse="all">${esc(t('timeline.collapseAll'))}</button>
        <button class="btn" data-collapse="none">${esc(t('timeline.expandAll'))}</button>
      </div>
      <div class="rt card aq ${narrowMode ? 'narrow' : 'wide'}">
        <div class="rt-axis">
          <div class="rt-label rt-now-label" id="rt-now-label"></div>
          ${narrowMode ? ribbon : `<div class="rt-ticks">${ticks}${ribbon}</div>`}
        </div>
        <div class="rt-body">
          ${narrowMode ? '' : `<div class="rt-overlay"><div class="rt-grid">${grid}</div><div class="rt-past" id="rt-past"></div><div class="rt-nowline" id="rt-now"></div></div>`}
          ${html || `<div class="notice" style="margin:12px">${esc(t('timers.none'))} <button class="btn small" data-reset-filters type="button" style="margin-left:10px">${esc(t('timers.resetFilters'))}</button></div>`}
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
    if (lbl) lbl.innerHTML = `<span>${esc(t('timers.now'))}</span><b>${fmtLocalTime(now)}</b>`;
    let stale = false;
    body.querySelectorAll('[data-end]').forEach((el) => {
      const end = Number(el.dataset.end);
      if (end <= now) stale = true;
      else el.textContent = 'clock' in el.dataset ? clock((end - now) / 1000) : fmtDuration((end - now) / 1000);
    });
    if (stale) { render(); return; }
    body.querySelectorAll('[data-until]').forEach((el) => {
      const u = Number(el.dataset.until);
      if (u <= now) stale = true; else el.textContent = fmtDuration((u - now) / 1000);
    });
    if (stale) render();
  }

  body.addEventListener('click', (ev) => {
    const wpb = ev.target.closest('.rt-wp');
    if (wpb) { ev.stopPropagation(); copyWithToast(wpb.dataset.wp, wpb.dataset.name); wpb.classList.add('copied'); setTimeout(() => wpb.classList.remove('copied'), 900); return; }
    const seg = ev.target.closest('.rt-seg[data-wp], .rt-tile[data-wp]');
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
