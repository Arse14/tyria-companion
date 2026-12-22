// Guild Wars 1 — Builds (BLD-01, BLD-05) : éditeur de barre à double profession,
// import / export des Template Codes du jeu, builds enregistrés et builds de la communauté (PvXwiki).

import { star, takeGo } from '../favs.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, debounce } from '../util.js';
import { loading, errorBox, copyWithToast, toast } from '../ui.js';
import { PROFESSIONS, ATTRIBUTES, profIcon, skillIcon, attributesOf } from '../gw1/constants.js';
import { loadSkills, norm, attachSkillHover, hideSkillHover } from '../gw1/skills.js';
import { decodeSkillTemplate, encodeSkillTemplate, PRIMARY_ATTR } from '../gw1/template.js';

const L = (o) => (o ? o[getLang() === 'en' ? 'en' : 'fr'] : '');
// Coût cumulé des rangs 0 à 12 (règle du jeu)
const COST = [0, 1, 3, 6, 10, 15, 21, 28, 37, 48, 61, 77, 97];
const PROF_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const EMPTY = () => ({ name: '', primary: 1, secondary: 0, attributes: {}, skills: [0, 0, 0, 0, 0, 0, 0, 0] });

// Build complet = 8 compétences posées ET au moins un attribut réparti (sinon : brouillon à finir ou à supprimer).
const barComplete = (skills, attrs) => (skills || []).filter(Boolean).length === 8 && Object.values(attrs || {}).some((v) => v > 0);
const missingOf = (skills, attrs) => {
  const n = 8 - (skills || []).filter(Boolean).length;
  const out = [];
  if (n > 0) out.push(t('gw1.b.missSkills', { n }));
  if (!Object.values(attrs || {}).some((v) => v > 0)) out.push(t('gw1.b.missAttrs'));
  return out.join(' · ');
};
const pvxComplete = (b) => b[4].every((bar) => barComplete(bar[3], bar[4]));
const FILTERS = ['all', 'complete', 'incomplete'];
const passes = (f, ok) => f === 'all' || (f === 'complete' ? ok : !ok);
const filterChips = (id, cur, counts) => `<div class="chips gw1-cf" data-cf="${id}">${FILTERS.map((f) => `<button class="chip ${cur === f ? 'on' : ''}" data-f="${f}">${esc(t(`gw1.b.f.${f}`))} · ${counts[f]}</button>`).join('')}</div>`;

let pvxCache = null;
async function loadPvx() {
  if (!pvxCache) pvxCache = fetch('assets/gw1/pvx-builds.json').then((r) => r.json()).catch((e) => { pvxCache = null; throw e; });
  return pvxCache;
}

export async function mount(root) {
  root.innerHTML = loading();
  let db;
  try { db = await loadSkills(); } catch (e) { root.innerHTML = errorBox(e); return; }

  let bar = { ...EMPTY(), ...(state.get('gw1Current') || {}) };
  let picking = null;       // emplacement en cours de choix
  let pickQ = '';
  const pv = { prof: -1, tag: '', q: '', f: state.get('gw1PvxFilter') || 'all' };
  let savedF = state.get('gw1SavedFilter') || 'all';
  let purgeArmed = false;
  let pvxOpen = null;       // build PvX affiché (équipe : choix de la barre)

  // Compétence envoyée depuis le Grimoire
  const incoming = state.get('gw1AddSkill');
  if (incoming) {
    state.set('gw1AddSkill', null);
    const s = db.byId.get(incoming);
    if (s) {
      if (s.prof && s.prof !== bar.primary && s.prof !== bar.secondary) {
        if (!bar.skills.some(Boolean)) bar.primary = s.prof; else if (!bar.secondary) bar.secondary = s.prof;
      }
      const i = bar.skills.indexOf(0);
      if (i >= 0) bar.skills[i] = incoming;
    }
  }

  root.innerHTML = `
    <div class="card row gw1-import">
      <input class="input" id="b-code" placeholder="${esc(t('gw1.b.import'))} — OwBk0hf3YiXhKXDahcLrKtHcTA" autocomplete="off" spellcheck="false">
      <button class="btn primary" id="b-decode">${esc(t('gw1.b.decode'))}</button>
    </div>
    <div class="gw1-bgrid">
      <section class="card gw1-editor" id="b-editor"></section>
      <aside class="stack">
        <section class="card" id="b-saved"></section>
      </aside>
    </div>
    <section class="card" id="b-pvx" style="margin-top:14px"></section>
    <p class="small muted" style="margin-top:12px">${esc(t('gw1.dataNote'))}</p>`;
  const $ = (s) => root.querySelector(s);

  const save = () => state.set('gw1Current', bar);
  const code = () => { try { return encodeSkillTemplate(bar); } catch { return ''; } };
  const allowedAttrs = () => {
    const pri = attributesOf(bar.primary);
    const sec = bar.secondary ? attributesOf(bar.secondary).filter((a) => a !== PRIMARY_ATTR[bar.secondary]) : [];
    return [...pri, ...sec];
  };
  const spent = () => Object.values(bar.attributes).reduce((a, v) => a + COST[Math.min(12, v)] || 0, 0);
  const rankOf = (s) => (s && s.attr in bar.attributes ? bar.attributes[s.attr] : (s && ATTRIBUTES[s.attr]?.prof ? 0 : null));

  function profSelect(id, value, withNone) {
    return `<select class="input" id="${id}">${withNone ? `<option value="0">${esc(t('gw1.b.none'))}</option>` : ''}${PROF_IDS.map((p) =>
      `<option value="${p}" ${p === value ? 'selected' : ''}>${esc(L(PROFESSIONS[p]))}</option>`).join('')}</select>`;
  }

  function renderEditor() {
    // on retire les rangs d'attributs qui ne correspondent plus aux professions
    const ok = new Set(allowedAttrs());
    Object.keys(bar.attributes).forEach((a) => { if (!ok.has(Number(a)) || !bar.attributes[a]) delete bar.attributes[a]; });
    const elites = bar.skills.filter((id) => db.byId.get(id)?.elite).length;
    const pts = spent();
    const c = code();
    const P = PROFESSIONS[bar.primary], S = PROFESSIONS[bar.secondary];
    $('#b-editor').innerHTML = `
      <div class="row gw1-profsel">
        <img src="${profIcon(bar.primary)}" alt="" class="gw1-picon">${profSelect('b-pri', bar.primary, false)}
        <span class="muted">/</span>
        <img src="${profIcon(bar.secondary)}" alt="" class="gw1-picon">${profSelect('b-sec', bar.secondary, true)}
        <span class="gw1-profname" style="color:${P.color}">${esc(P.abbr[getLang() === 'en' ? 'en' : 'fr'])}/${esc(bar.secondary ? S.abbr[getLang() === 'en' ? 'en' : 'fr'] : 'X')}</span>
      </div>
      <div class="gw1-bar" id="b-bar">${bar.skills.map((id, i) => {
        const s = db.byId.get(id);
        return `<div class="gw1-slot ${picking === i ? 'picking' : ''}" data-slot="${i}" title="${s ? '' : esc(t('gw1.b.slot', { n: i + 1 }))}">
          ${s ? `<img class="gw1-skill ${s.elite ? 'elite' : ''}" data-skill="${s.id}" src="${skillIcon(s.id)}" alt=""><button class="gw1-x" data-remove="${i}" title="${esc(t('gw1.b.remove'))}">×</button>` : `<span>${i + 1}</span>`}
        </div>`;
      }).join('')}</div>
      <div class="gw1-barnames">${bar.skills.map((id) => `<span>${esc(db.byId.get(id)?.name || '')}</span>`).join('')}</div>
      ${elites > 1 ? `<div class="notice warn small">${esc(t('gw1.b.onlyElite'))}</div>` : ''}
      <div id="b-picker"></div>
      <div class="gw1-attrs">
        <div class="row"><h3 style="margin:0;flex:1">${esc(t('gw1.attribute'))}</h3><span class="small ${pts > 200 ? 'err' : 'muted'}">${esc(t('gw1.b.points', { n: pts }))}</span></div>
        ${allowedAttrs().map((a) => {
          const v = bar.attributes[a] || 0;
          const isPri = a === PRIMARY_ATTR[bar.primary];
          return `<div class="gw1-attr ${isPri ? 'pri' : ''}"><span>${esc(L(ATTRIBUTES[a]))}</span>
            <button class="gw1-step" data-attr="${a}" data-d="-1" ${v <= 0 ? 'disabled' : ''}>−</button><b>${v}</b>
            <button class="gw1-step" data-attr="${a}" data-d="1" ${v >= 12 ? 'disabled' : ''}>+</button></div>`;
        }).join('')}
        ${pts > 200 ? `<div class="notice warn small">${esc(t('gw1.b.overBudget'))}</div>` : ''}
      </div>
      <div class="gw1-codebox">
        <label class="small muted">${esc(t('gw1.b.code'))}</label>
        <div class="row"><code id="b-out">${esc(c || '—')}</code>
          <button class="btn" id="b-copy" ${c ? '' : 'disabled'}>${esc(t('gw1.b.copy'))}</button>
          <button class="btn" id="b-clear">${esc(t('gw1.b.clear'))}</button></div>
        <div class="row" style="margin-top:8px"><input class="input" id="b-name" placeholder="${esc(t('gw1.b.name'))}" value="${esc(bar.name || '')}" style="flex:1">
          <button class="btn primary" id="b-save">${esc(t('gw1.b.save'))}</button></div>
      </div>`;
    renderPicker();
  }

  function renderPicker() {
    const el = $('#b-picker');
    if (!el) return;
    if (picking === null) { el.innerHTML = ''; return; }
    const q = norm(pickQ.trim());
    const profs = new Set([0, bar.primary, bar.secondary]);
    const list = db.list.filter((s) => profs.has(s.prof) && !s.pvp && (!q || s.search.includes(q)))
      .sort((a, b) => (a.prof - b.prof) || (a.attr - b.attr) || a.name.localeCompare(b.name)).slice(0, 160);
    el.innerHTML = `<div class="gw1-picker">
      <div class="row"><b style="flex:1">${esc(t('gw1.b.pickTitle'))} (${picking + 1})</b>
        <input class="input" id="b-pq" type="search" value="${esc(pickQ)}" placeholder="${esc(t('gw1.search'))}" style="flex:2" autocomplete="off">
        <button class="btn" id="b-pclose">×</button></div>
      <div class="gw1-pick-grid">${list.map((s) => `<button class="gw1-pick" data-pick="${s.id}" data-skill="${s.id}">
        <img class="gw1-skill ${s.elite ? 'elite' : ''}" src="${skillIcon(s.id)}" alt="" loading="lazy"><span>${esc(s.name)}</span></button>`).join('')}</div>
    </div>`;
    const inp = el.querySelector('#b-pq');
    inp.addEventListener('input', debounce((ev) => { pickQ = ev.target.value; renderPicker(); const i2 = $('#b-pq'); i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); }, 150));
  }

  function renderSaved() {
    const list = state.get('gw1Builds') || [];
    const ok = list.map((b) => barComplete(b.skills, b.attributes));
    const counts = { all: list.length, complete: ok.filter(Boolean).length, incomplete: ok.filter((x) => !x).length };
    const shown = list.map((b, i) => ({ b, i, ok: ok[i] })).filter((x) => passes(savedF, x.ok));
    $('#b-saved').innerHTML = `<h3>${esc(t('gw1.b.saved'))}</h3>
      ${list.length ? filterChips('saved', savedF, counts) : ''}
      ${counts.incomplete && savedF !== 'complete' ? `<div class="row gw1-purge"><small class="muted">${esc(t('gw1.b.incompleteHint'))}</small>
        <button class="btn ${purgeArmed ? 'danger' : ''}" id="b-purge">${esc(purgeArmed ? t('gw1.b.purgeConfirm', { n: counts.incomplete }) : t('gw1.b.purge', { n: counts.incomplete }))}</button></div>` : ''}
      ${shown.length ? shown.map(({ b, i, ok: done }) => `
      <div class="gw1-saved ${done ? '' : 'incomplete'}"><img src="${profIcon(b.primary)}" alt="" loading="lazy"><span><b>${esc(b.name || '—')}</b>
        <small>${b.skills.map((id) => `<img data-skill="${id}" src="${skillIcon(id)}" alt="" loading="lazy" ${id ? '' : 'hidden'}>`).join('')}</small>
        ${done ? '' : `<em class="gw1-miss">${esc(t('gw1.b.incomplete'))} : ${esc(missingOf(b.skills, b.attributes))}</em>`}</span>
        <button class="btn" data-open="${i}">${esc(t('gw1.b.load'))}</button><button class="btn" data-del="${i}" title="${esc(t('gw1.b.delete'))}">×</button></div>`).join('')
      : `<div class="small muted">${esc(list.length ? t('common.noResult') : t('gw1.b.noSaved'))}</div>`}`;
  }

  async function renderPvx() {
    const el = $('#b-pvx');
    let builds;
    try { builds = await loadPvx(); } catch (e) { el.innerHTML = errorBox(e); return; }
    const tags = ['pve', 'hero', 'farming', 'team', 'running', 'dungeon', 'pvp', 'ra', 'ha', 'gvg', 'ab', 'fa', 'jq', 'general', 'meta'];
    const q = norm(pv.q.trim());
    const base = builds.filter(([name, , , tg, bars]) => (pv.prof < 0 || bars.some((b) => b[1] === pv.prof))
      && (!pv.tag || tg.includes(pv.tag)) && (!q || norm(name).includes(q)));
    const okSet = new Set(base.filter(pvxComplete));
    const counts = { all: base.length, complete: okSet.size, incomplete: base.length - okSet.size };
    const list = base.filter((b) => passes(pv.f, okSet.has(b)))
      .sort((a, b) => ['great', 'good', 'testing'].indexOf(a[2]) - ['great', 'good', 'testing'].indexOf(b[2]) || a[0].localeCompare(b[0]));
    el.innerHTML = `<h3>${esc(t('gw1.b.pvx'))}</h3><p class="small muted">${esc(t('gw1.b.pvxNote'))}</p>
      <div class="row gw1-pvxf">
        <select class="input" id="p-prof"><option value="-1">${esc(t('gw1.allProfs'))}</option>${PROF_IDS.map((p) => `<option value="${p}" ${pv.prof === p ? 'selected' : ''}>${esc(L(PROFESSIONS[p]))}</option>`).join('')}</select>
        <div class="chips">${['', ...tags].map((tg) => `<button class="chip ${pv.tag === tg ? 'on' : ''}" data-tag="${tg}">${esc(tg ? tg.toUpperCase() : t('gw1.all'))}</button>`).join('')}</div>
        <input class="input" id="p-q" type="search" value="${esc(pv.q)}" placeholder="${esc(t('gw1.b.searchBuild'))}" style="flex:1;min-width:160px">
      </div>
      <div class="row gw1-pvxf">${filterChips('pvx', pv.f, counts)}<small class="muted">${esc(t('gw1.b.completeRule'))}</small></div>
      <div class="gw1-pvx">${list.slice(0, 120).map(([name, url, status, tg, bars], i) => {
        const idx = builds.indexOf(list[i]);
        const b0 = bars[0];
        return `<div class="gw1-pvxrow ${pvxOpen === idx ? 'open' : ''}">
          <button class="gw1-pvxhead" data-pvx="${idx}">
            <img src="${profIcon(b0[1])}" alt="" loading="lazy"><span class="gw1-pvxname"><b>${esc(name)}</b>
            <small>${tg.map((x) => x.toUpperCase()).join(' · ')}${bars.length > 1 ? ` · ${esc(t('gw1.b.team', { n: bars.length }))}` : ''}</small></span>
            ${okSet.has(list[i]) ? '' : `<span class="gw1-inc" title="${esc(bars.map((b) => missingOf(b[3], b[4])).filter(Boolean).join(' / '))}">${esc(t('gw1.b.incomplete'))}</span>`}
            <span class="gw1-status ${status}">${esc(t(`gw1.b.status.${status}`, {}, status))}</span>
            <span class="gw1-mini">${b0[3].map((id) => (id ? `<img data-skill="${id}" src="${skillIcon(id)}" alt="" loading="lazy">` : '<i></i>')).join('')}</span>
          </button>
          ${star({ k: 'gw1-builds', id: name, n: name, s: tg.map((x) => x.toUpperCase()).join(' · '), prof: b0[1], sk: b0[3] })}
          ${pvxOpen === idx ? `<div class="gw1-pvxbars">${bars.map((b, j) => `<button class="btn" data-pvxbar="${idx}:${j}">
            <img src="${profIcon(b[1])}" alt="" width="18" height="18"> ${esc(b[0] || name)}</button>`).join('')}
            <a class="btn" href="https://gwpvx.fandom.com/wiki/${url}" target="_blank" rel="noopener">PvXwiki ↗</a></div>` : ''}
        </div>`;
      }).join('')}</div>`;
  }

  function loadBar(b, name = '') {
    bar = { name, primary: b.primary || 1, secondary: b.secondary || 0, attributes: { ...b.attributes }, skills: [...b.skills, 0, 0, 0, 0, 0, 0, 0, 0].slice(0, 8) };
    picking = null; save(); renderEditor();
    $('#b-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ---------------- interactions
  $('#b-decode').addEventListener('click', () => {
    try { loadBar(decodeSkillTemplate($('#b-code').value)); } catch (e) { toast(`${t('gw1.b.invalid')} : ${e.message}`, 'err'); }
  });
  $('#b-code').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') $('#b-decode').click(); });

  $('#b-editor').addEventListener('change', (ev) => {
    if (ev.target.id === 'b-pri') { bar.primary = Number(ev.target.value); if (bar.secondary === bar.primary) bar.secondary = 0; }
    else if (ev.target.id === 'b-sec') { bar.secondary = Number(ev.target.value); if (bar.secondary === bar.primary) bar.secondary = 0; }
    else return;
    save(); renderEditor();
  });
  $('#b-editor').addEventListener('input', (ev) => { if (ev.target.id === 'b-name') { bar.name = ev.target.value; save(); } });
  $('#b-editor').addEventListener('click', (ev) => {
    const rm = ev.target.closest('[data-remove]');
    if (rm) { bar.skills[Number(rm.dataset.remove)] = 0; hideSkillHover(); save(); renderEditor(); return; }
    const slot = ev.target.closest('[data-slot]');
    if (slot) { const i = Number(slot.dataset.slot); picking = picking === i ? null : i; renderEditor(); if (picking !== null) $('#b-pq')?.focus(); return; }
    const pk = ev.target.closest('[data-pick]');
    if (pk && picking !== null) {
      const id = Number(pk.dataset.pick);
      const j = bar.skills.indexOf(id);
      if (j >= 0) bar.skills[j] = 0; // une compétence n'apparaît qu'une fois
      bar.skills[picking] = id;
      picking = bar.skills.indexOf(0) >= 0 && bar.skills.indexOf(0) > picking ? bar.skills.indexOf(0) : null;
      hideSkillHover(); save(); renderEditor(); return;
    }
    if (ev.target.id === 'b-pclose') { picking = null; renderEditor(); return; }
    const st = ev.target.closest('[data-attr]');
    if (st) { const a = Number(st.dataset.attr); bar.attributes[a] = Math.max(0, Math.min(12, (bar.attributes[a] || 0) + Number(st.dataset.d))); save(); renderEditor(); return; }
    if (ev.target.id === 'b-copy') copyWithToast(code(), bar.name || '');
    if (ev.target.id === 'b-clear') { bar = { ...EMPTY(), primary: bar.primary, secondary: bar.secondary }; picking = null; save(); renderEditor(); }
    if (ev.target.id === 'b-save') {
      const list = state.get('gw1Builds') || [];
      const name = bar.name || `${L(PROFESSIONS[bar.primary])}/${bar.secondary ? L(PROFESSIONS[bar.secondary]) : 'X'}`;
      const i = list.findIndex((b) => b.name === name);
      const entry = { ...bar, name, code: code() };
      if (i >= 0) list[i] = entry; else list.unshift(entry);
      state.set('gw1Builds', list); bar.name = name; save(); renderSaved(); renderEditor();
    }
  });
  $('#b-saved').addEventListener('click', (ev) => {
    const list = state.get('gw1Builds') || [];
    const cf = ev.target.closest('[data-cf="saved"] [data-f]');
    if (cf) { savedF = cf.dataset.f; state.set('gw1SavedFilter', savedF); purgeArmed = false; renderSaved(); return; }
    if (ev.target.id === 'b-purge') {
      if (!purgeArmed) { purgeArmed = true; renderSaved(); return; }
      const keep = list.filter((b) => barComplete(b.skills, b.attributes));
      const n = list.length - keep.length;
      state.set('gw1Builds', keep); purgeArmed = false; renderSaved();
      toast(t('gw1.b.purged', { n }));
      return;
    }
    const o = ev.target.closest('[data-open]');
    if (o) loadBar(list[Number(o.dataset.open)], list[Number(o.dataset.open)].name);
    const d = ev.target.closest('[data-del]');
    if (d) { list.splice(Number(d.dataset.del), 1); state.set('gw1Builds', list); renderSaved(); }
  });
  $('#b-pvx').addEventListener('click', async (ev) => {
    const tg = ev.target.closest('[data-tag]');
    if (tg) { pv.tag = tg.dataset.tag; renderPvx(); return; }
    const cf = ev.target.closest('[data-cf="pvx"] [data-f]');
    if (cf) { pv.f = cf.dataset.f; state.set('gw1PvxFilter', pv.f); renderPvx(); return; }
    const bb = ev.target.closest('[data-pvxbar]');
    if (bb) {
      const [i, j] = bb.dataset.pvxbar.split(':').map(Number);
      const b = (await loadPvx())[i];
      const [bn, pri, sec, skills, attrs] = b[4][j];
      loadBar({ primary: pri, secondary: sec, skills, attributes: attrs }, bn || b[0]);
      return;
    }
    const h = ev.target.closest('[data-pvx]');
    if (h) {
      const i = Number(h.dataset.pvx);
      const b = (await loadPvx())[i];
      if (b[4].length === 1) { const [bn, pri, sec, skills, attrs] = b[4][0]; loadBar({ primary: pri, secondary: sec, skills, attributes: attrs }, b[0]); pvxOpen = i; }
      else pvxOpen = pvxOpen === i ? null : i;
      renderPvx();
    }
  });
  $('#b-pvx').addEventListener('change', (ev) => { if (ev.target.id === 'p-prof') { pv.prof = Number(ev.target.value); renderPvx(); } });
  $('#b-pvx').addEventListener('input', debounce((ev) => {
    if (ev.target.id !== 'p-q') return;
    pv.q = ev.target.value; renderPvx().then(() => { const i = $('#p-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); });
  }, 200));

  const detach = attachSkillHover(root, (id) => db.byId.get(id), (el) => (el.closest('#b-bar') ? { rank: rankOf(db.byId.get(Number(el.dataset.skill))) } : {}));

  const go = takeGo('gw1-builds');
  if (go) {
    pv.q = go; pv.f = 'all';
    loadPvx().then((all) => { const b = all.find((x) => x[0] === go); if (b) { const [, pri, sec, skills, attrs] = b[4][0]; loadBar({ primary: pri, secondary: sec, skills, attributes: attrs }, b[0]); } }).catch(() => {});
  }
  renderEditor(); renderSaved(); renderPvx();
  return () => { detach(); hideSkillHover(); };
}
