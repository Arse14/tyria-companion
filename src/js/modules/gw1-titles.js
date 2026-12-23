// Guild Wars 1 — Titres (PRO-03) : répertoire complet des titres, explication de chacun,
// échelle des paliers (rangs) bien séparés et suivi manuel de sa progression (GW1 n'a pas d'API).
// Le titre « Titres finalisés » (Kind of a Big Deal → GWAMM) se calcule tout seul.

import { star, takeGo } from '../favs.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc } from '../util.js';
import { TITLES, TITLE_GROUPS } from '../gw1/titles.js';

const fmt = (n) => Number(n).toLocaleString(getLang() === 'en' ? 'en-US' : 'fr-FR');
const wikiFr = (ti) => `https://www.gwiki.fr/wiki/${encodeURIComponent(ti.fr.replace(/ /g, '_'))}`;
const wikiEn = (ti) => `https://wiki.guildwars.com/wiki/${encodeURIComponent(`${ti.en.replace(/ \(.*\)$/, '')} title`.replace(/ /g, '_'))}`;

export async function mount(root) {
  const en = () => getLang() === 'en';
  const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[en() ? 'en' : 'fr']);
  const rankName = (r) => (en() ? r[2] : r[1]);
  const prog = () => state.get('gw1Titles') || {};
  const f = { group: 'all', type: 'all', q: '', hideMax: false };
  const go = takeGo('gw1-titles');
  const open = new Set(go ? [go] : []);

  const maxedCount = (p) => TITLES.filter((ti) => !ti.noMax && ptsOf(ti, p) >= ti.ranks.at(-1)[0]).length;
  function ptsOf(ti, p = prog()) {
    if (ti.key === 'kobd') return maxedCount(p);
    return Number(p[ti.key]) || 0;
  }
  /** Rang atteint (0 = aucun) et palier suivant. */
  const rankOf = (ti, pts) => ti.ranks.filter((r) => pts >= r[0]).length;

  root.innerHTML = `
    <div class="kpis" id="ti-kpis" style="margin-bottom:12px"></div>
    <p class="small muted" style="margin:0 0 10px">${esc(t('ti.intro'))}</p>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <input class="input" id="ti-q" placeholder="${esc(t('ti.search'))}" style="flex:1;min-width:200px">
      <select class="input" id="ti-type" style="width:auto">
        <option value="all">${esc(t('ti.type.all'))}</option><option value="account">${esc(t('ti.type.account'))}</option><option value="char">${esc(t('ti.type.char'))}</option>
      </select>
      <label class="small"><input type="checkbox" id="ti-hide"> ${esc(t('ti.hideMax'))}</label>
      <button class="btn" id="ti-expand">${esc(t('ti.expandAll'))}</button>
    </div>
    <div class="chips" id="ti-groups" style="margin-bottom:12px"></div>
    <div id="ti-list"></div>
    <p class="small muted" style="margin-top:12px">${esc(t('ti.note'))}
      <a href="https://www.gwiki.fr/wiki/Titre" target="_blank" rel="noopener">GWiki</a> ·
      <a href="https://wiki.guildwars.com/wiki/Title" target="_blank" rel="noopener">Guild Wars Wiki</a></p>`;
  const $ = (s) => root.querySelector(s);

  function renderKpis() {
    const p = prog();
    const countable = TITLES.filter((ti) => !ti.noMax);
    const maxed = maxedCount(p);
    const started = countable.filter((ti) => ptsOf(ti, p) > 0).length;
    const kobd = TITLES.find((ti) => ti.key === 'kobd');
    const kr = rankOf(kobd, maxed);
    $('#ti-kpis').innerHTML = `
      <div class="card kpi"><div class="l">${esc(t('ti.k.total'))}</div><div class="v">${TITLES.length}</div></div>
      <div class="card kpi"><div class="l">${esc(t('ti.k.started'))}</div><div class="v">${started}<small class="muted"> / ${countable.length}</small></div></div>
      <div class="card kpi"><div class="l">${esc(t('ti.k.maxed'))}</div><div class="v">${maxed}<small class="muted"> / 30 GWAMM</small></div></div>
      <div class="card kpi"><div class="l">${esc(t('ti.k.kobd'))}</div><div class="v" style="font-size:15px">${kr ? esc(rankName(kobd.ranks[kr - 1])) : '—'}</div></div>`;
  }

  function renderGroups() {
    $('#ti-groups').innerHTML = [{ id: 'all', name: { fr: t('ti.allGroups'), en: t('ti.allGroups') } }, ...TITLE_GROUPS]
      .map((g) => `<button class="chip ${f.group === g.id ? 'on' : ''}" data-group="${g.id}">${esc(L(g.name))}</button>`).join('');
  }

  // Échelle des paliers : une ligne par rang, bien séparée, avec l'état (atteint / prochain / à faire)
  function ladder(ti, pts, rank) {
    return `<ol class="ti-ladder">${ti.ranks.map((r, i) => {
      const st = i < rank ? 'done' : i === rank ? 'next' : 'todo';
      const prev = i ? ti.ranks[i - 1][0] : 0;
      const gap = r[0] - pts;
      return `<li class="ti-step ${st}">
        <span class="ti-step-n">${i + 1}</span>
        <span class="ti-step-name"><b>${esc(rankName(r))}</b>${en() ? '' : r[2] !== r[1] ? `<small class="muted">${esc(r[2])}</small>` : ''}</span>
        <span class="ti-step-th">${fmt(r[0])} <small class="muted">${esc(L(ti.unit))}</small>${i ? `<small class="muted">(+${fmt(r[0] - prev)})</small>` : ''}</span>
        <span class="ti-step-st">${st === 'done' ? '✓' : ti.key === 'kobd' ? '' : `<button class="btn tiny" data-set="${ti.key}" data-v="${r[0]}" title="${esc(t('ti.setHere'))}">${st === 'next' ? esc(t('ti.missing', { n: fmt(gap) })) : esc(t('ti.setShort'))}</button>`}</span>
      </li>`;
    }).join('')}</ol>`;
  }

  function card(ti) {
    const p = prog();
    const pts = ptsOf(ti, p);
    const rank = rankOf(ti, pts);
    const max = ti.ranks.length;
    const top = ti.ranks.at(-1)[0];
    const maxed = rank >= max;
    const next = ti.ranks[rank];
    const isOpen = open.has(ti.key);
    const segs = ti.ranks.map((r, i) => {
      const lo = i ? ti.ranks[i - 1][0] : 0;
      const fill = Math.max(0, Math.min(1, (pts - lo) / (r[0] - lo || 1)));
      return `<span class="ti-seg ${i < rank ? 'done' : ''}" title="${esc(`${i + 1}. ${rankName(r)} — ${fmt(r[0])}`)}"><i style="width:${fill * 100}%"></i></span>`;
    }).join('');
    const status = maxed ? `<span class="gw1-status great">${esc(t('ti.maxed'))}</span>`
      : `<span class="gw1-status">${esc(t('ti.rankOf', { r: rank, m: max }))}</span>`;
    return `<article class="card ti-card ${maxed ? 'maxed' : ''} ${isOpen ? 'open' : ''} ${ti.retired ? 'retired' : ''}">
      <button class="ti-head" data-open="${ti.key}">
        <span class="ti-name"><b>${esc(L(ti))}</b>
          <small class="muted">${esc(t(`ti.type.${ti.type}`))}${ti.retired ? ` · ${esc(t('ti.retired'))}` : ''}${en() || ti.fr === ti.en ? '' : ` · ${esc(ti.en)}`}</small></span>
        ${status}<span class="muted">${isOpen ? '▾' : '▸'}</span>
      </button>
      ${star({ k: 'gw1-titles', id: ti.key, n: L(ti), s: t(`ti.type.${ti.type}`), i: 'assets/gw1/nav/titles.webp' })}
      <div class="ti-segs">${segs}</div>
      <div class="small ti-now">${rank ? `${esc(t('ti.current'))} <b>${esc(rankName(ti.ranks[rank - 1]))}</b>` : esc(t('ti.none'))}
        ${next && !ti.retired ? ` — ${esc(t('ti.toNext', { n: fmt(next[0] - pts), unit: L(ti.unit), name: rankName(next), r: rank + 1 }))}` : ''}</div>
      ${isOpen ? `<div class="ti-body">
        <div class="ti-how"><b>${esc(t('ti.how'))}</b> ${esc(L(ti.how))}</div>
        <div class="small muted ti-meta">
          ${esc(t('ti.unit'))} : ${esc(L(ti.unit))} · ${esc(t('ti.maxAt', { n: fmt(top), unit: L(ti.unit) }))}
          · ${ti.honor ? esc(t('ti.honor', { r: ti.honor })) : esc(t('ti.noHonor'))}
          ${ti.type === 'account' ? ` · ${esc(t('ti.accountHint'))}` : ''}</div>
        ${ti.key === 'kobd' ? `<div class="notice small">${esc(t('ti.kobdAuto', { n: maxedCount(p) }))}</div>` : `
        <div class="row ti-input" style="gap:8px;align-items:center">
          <label class="small">${esc(t('ti.myPts'))}</label>
          <input class="input" type="number" min="0" max="${top}" step="1" data-pts="${ti.key}" value="${pts || ''}" placeholder="0" style="width:140px">
          <span class="small muted">/ ${fmt(top)} ${esc(L(ti.unit))}</span>
        </div>`}
        <h4 class="ti-lh">${esc(t('ti.tiers', { n: max }))}</h4>
        ${ladder(ti, pts, rank)}
        <div class="row" style="gap:6px;margin-top:8px">
          <a class="btn" href="${wikiFr(ti)}" target="_blank" rel="noopener">GWiki (FR)</a>
          <a class="btn" href="${wikiEn(ti)}" target="_blank" rel="noopener">Guild Wars Wiki (EN)</a>
        </div>
      </div>` : ''}
    </article>`;
  }

  function renderList() {
    const p = prog();
    const q = f.q.toLowerCase();
    const list = TITLES.filter((ti) => (f.group === 'all' || ti.group === f.group) && (f.type === 'all' || ti.type === f.type)
      && (!q || [ti.fr, ti.en, ...ti.ranks.flatMap((r) => [r[1], r[2]])].some((s) => s.toLowerCase().includes(q)))
      && (!f.hideMax || ti.noMax || rankOf(ti, ptsOf(ti, p)) < ti.ranks.length));
    const groups = TITLE_GROUPS.filter((g) => f.group === 'all' || g.id === f.group);
    $('#ti-list').innerHTML = groups.map((g) => {
      const ts = list.filter((ti) => ti.group === g.id);
      if (!ts.length) return '';
      const done = ts.filter((ti) => !ti.noMax && rankOf(ti, ptsOf(ti, p)) >= ti.ranks.length).length;
      return `<h3 class="gw1-hgroup">${esc(L(g.name))} <span class="muted small">${done}/${ts.filter((ti) => !ti.noMax).length} ${esc(t('ti.maxedShort'))}</span></h3>
        ${g.desc ? `<p class="small muted" style="margin:-4px 0 8px">${esc(L(g.desc))}</p>` : ''}
        <div class="ti-grid">${ts.map(card).join('')}</div>`;
    }).join('') || `<div class="notice">${esc(t('common.noResult'))}</div>`;
  }

  const renderAll = () => { renderKpis(); renderList(); };
  const setPts = (key, v) => {
    const ti = TITLES.find((x) => x.key === key);
    const val = Math.max(0, Math.min(ti.ranks.at(-1)[0], Math.round(Number(v) || 0)));
    state.set('gw1Titles', { ...prog(), [key]: val });
  };

  $('#ti-groups').addEventListener('click', (ev) => { const b = ev.target.closest('[data-group]'); if (b) { f.group = b.dataset.group; renderGroups(); renderList(); } });
  $('#ti-type').addEventListener('change', (ev) => { f.type = ev.target.value; renderList(); });
  $('#ti-hide').addEventListener('change', (ev) => { f.hideMax = ev.target.checked; renderList(); });
  $('#ti-q').addEventListener('input', (ev) => { f.q = ev.target.value.trim(); renderList(); });
  $('#ti-expand').addEventListener('click', () => {
    const all = open.size < TITLES.length;
    open.clear(); if (all) TITLES.forEach((ti) => open.add(ti.key));
    $('#ti-expand').textContent = t(all ? 'ti.collapseAll' : 'ti.expandAll');
    renderList();
  });
  $('#ti-list').addEventListener('click', (ev) => {
    const s = ev.target.closest('[data-set]');
    if (s) { setPts(s.dataset.set, s.dataset.v); renderAll(); return; }
    const o = ev.target.closest('[data-open]');
    if (o) { const k = o.dataset.open; if (open.has(k)) open.delete(k); else open.add(k); renderList(); }
  });
  $('#ti-list').addEventListener('change', (ev) => {
    const i = ev.target.closest('[data-pts]'); if (!i) return;
    setPts(i.dataset.pts, i.value); renderAll();
  });

  renderGroups(); renderAll();
  if (go) $('.ti-card.open')?.scrollIntoView({ block: 'center' });
}
