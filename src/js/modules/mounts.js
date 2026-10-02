// Montures (CDCF « Légendaires & Montures » MNT-01 à MNT-05).
//  - MNT-01 fiches : utilité, compétences de maîtrise (API /v2/masteries), quand l'utiliser ;
//  - MNT-02 obtention : extension requise, parcours global ;
//  - MNT-03 coût en or et étapes (griffon, dracaille…) ;
//  - MNT-04 guides pas à pas liés au Bus Magique et au wiki officiel ;
//  - MNT-05 suivi par clé API : montures débloquées (/v2/account/mounts/types), apparences
//    (/v2/account/mounts/skins), maîtrises (/v2/account/masteries), collections (/v2/account/achievements).
// Miniatures officielles : icônes d'apparence de l'API et illustrations ArenaNet du wiki officiel.

import * as api from '../api.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, coins } from '../util.js';
import { loading, errorBox } from '../ui.js';
import { has } from '../session.js';
import { MOUNTS, EXPANSIONS, MOUNT_GUIDES, wikiUrl } from '../data/mounts.js';
import { ACH_GUIDE, wikiFr, wikiEn } from '../data/legendary.js';
import { openSub, closeSub } from '../nav-back.js';

const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[getLang() === 'en' ? 'en' : 'fr'] ?? o.fr);

export async function mount(root) {
  root.innerHTML = loading(t('mnt.loading'));
  let types, lines;
  try {
    [types, lines] = await Promise.all([
      api.get('/v2/mounts/types', { params: { ids: 'all' } }).then((l) => new Map(l.map((m) => [m.id, m]))),
      api.getMany('/v2/masteries', MOUNTS.map((m) => m.masteryLine)).catch(() => new Map()),
    ]);
  } catch (e) { root.innerHTML = errorBox(e); return; }

  // ---- données du compte (facultatives)
  const acc = { types: null, skins: null, masteries: new Map(), ach: new Map() };
  const allAch = [...new Set(MOUNTS.flatMap((m) => [...m.ach, ...(m.altAch || [])]))];
  const tasks = [];
  if (has('unlocks')) {
    tasks.push(api.account('/v2/account/mounts/types', { lang: false }).then((l) => { acc.types = new Set(l); }).catch(() => {}));
    tasks.push(api.account('/v2/account/mounts/skins', { lang: false }).then((l) => { acc.skins = new Set(l); }).catch(() => {}));
  }
  if (has('progression')) {
    tasks.push(api.account('/v2/account/masteries', { lang: false }).then((l) => l.forEach((m) => acc.masteries.set(m.id, m.level))).catch(() => {}));
    tasks.push(api.account('/v2/account/achievements', { params: { ids: allAch.join(',') }, lang: false }).then((l) => l.forEach((p) => acc.ach.set(p.id, p))).catch(() => {}));
  }
  const achDefsP = api.getMany('/v2/achievements', allAch).catch(() => new Map());
  await Promise.all(tasks);
  const achDefs = await achDefsP;

  const unlocked = (m) => (acc.types ? acc.types.has(m.id) : null);
  const achDone = (id) => !!acc.ach.get(id)?.done;
  const list = MOUNTS.filter((m) => types.has(m.id)).sort((a, b) => a.order - b.order);
  let selected = state.get('mntSel') && list.some((m) => m.id === state.get('mntSel')) ? state.get('mntSel') : null;
  let tab = 'sheet';

  const nUnlocked = acc.types ? list.filter((m) => acc.types.has(m.id)).length : null;
  const nSkins = acc.skins ? acc.skins.size : null;
  const totalSkins = [...types.values()].reduce((s, m) => s + (m.skins?.length || 0), 0);

  root.innerHTML = `
    <p class="muted" style="margin:0 0 12px">${esc(t('mnt.intro'))}</p>
    <div class="kpis" style="margin-bottom:14px">
      <div class="card kpi"><div class="l">${esc(t('mnt.kpi.unlocked'))}</div><div class="v">${nUnlocked != null ? `${nUnlocked}/${list.length}` : '—'}</div><div class="small muted">${esc(nUnlocked != null ? t('mnt.kpi.auto') : t('mnt.kpi.key'))}</div></div>
      <div class="card kpi"><div class="l">${esc(t('mnt.kpi.skins'))}</div><div class="v">${nSkins != null ? `${nSkins}/${totalSkins}` : totalSkins}</div></div>
      <div class="card kpi"><div class="l">${esc(t('mnt.kpi.gold'))}</div><div class="v">${coins(list.filter((m) => unlocked(m) === false || unlocked(m) === null).reduce((s, m) => s + m.cost.gold * 10000, 0))}</div><div class="small muted">${esc(t('mnt.kpi.goldHint'))}</div></div>
    </div>
    <div class="mnt-grid" id="mn-grid"></div>
    <div id="mn-detail" style="margin-top:14px"></div>
    <div class="card" style="margin-top:14px"><h2>${esc(t('mnt.guides'))}</h2>
      <div class="row" style="gap:6px;flex-wrap:wrap">${MOUNT_GUIDES.map((g) => `<a class="btn" href="${esc(g.url)}" target="_blank" rel="noopener">📖 ${esc(L(g))}</a>`).join('')}</div>
      <p class="small muted" style="margin-top:8px">${esc(t('mnt.credits'))}</p>
    </div>`;
  const $ = (s) => root.querySelector(s);

  function renderGrid() {
    $('#mn-grid').innerHTML = list.map((m) => {
      const type = types.get(m.id);
      const u = unlocked(m);
      const done = m.ach.filter(achDone).length;
      return `<button class="mnt-card ${selected === m.id ? 'sel' : ''} ${u === false ? 'locked' : ''}" data-mount="${m.id}" style="--mc:${m.color}">
        <div class="mnt-art"><img src="${esc(m.art)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=()=>this.remove();this.classList.add('fallback');this.src='${esc(m.icon)}'"></div>
        <div class="mnt-card-body">
          <img class="mnt-icon" src="${esc(m.icon)}" alt="" loading="lazy">
          <div style="flex:1;min-width:0"><b>${esc(type.name)}</b><div class="small muted">${esc(L(EXPANSIONS[m.exp]))}</div></div>
          ${u === true ? `<span class="mnt-state ok" title="${esc(t('mnt.unlocked'))}">✔</span>` : u === false ? `<span class="mnt-state" title="${esc(t('mnt.locked'))}">🔒</span>` : ''}
        </div>
        ${u === false && acc.ach.size ? `<div class="leg-prog" title="${esc(t('mnt.steps'))}"><span style="width:${(done / m.ach.length) * 100}%"></span></div>` : ''}
      </button>`;
    }).join('');
  }

  function achBlock(id) {
    const a = achDefs.get(id);
    if (!a) return '';
    const p = acc.ach.get(id);
    const max = a.tiers?.length ? a.tiers[a.tiers.length - 1].count : (a.bits || []).length || 1;
    const cur = p?.done ? max : Math.min(p?.current ?? 0, max);
    const guide = ACH_GUIDE[id];
    return `<li class="${p?.done ? 'done' : ''}"><span class="leg-check">${p?.done ? '✔' : ''}</span>
      <div style="flex:1"><b>${esc(a.name)}</b> ${has('progression') ? `<span class="small muted">${cur}/${max}</span>` : ''}
        ${a.requirement ? `<div class="small muted">${esc(a.requirement.replace(/\s+/g, ' '))}</div>` : ''}
        <div class="leg-prog"><span style="width:${(cur / max) * 100}%"></span></div></div>
      <span class="row" style="gap:4px">${guide ? `<a class="btn small" href="${esc(guide)}" target="_blank" rel="noopener" title="${esc(t('leg.guide.bus'))}">📖</a>` : ''}<a class="btn small" href="${esc(getLang() === 'en' ? wikiEn(a.name) : wikiFr(a.name))}" target="_blank" rel="noopener" title="${esc(t('leg.guide.wiki'))}">🌐</a></span></li>`;
  }

  async function renderDetail() {
    const el = $('#mn-detail');
    const m = list.find((x) => x.id === selected);
    if (!m) { el.innerHTML = `<div class="notice">${esc(t('mnt.pick'))}</div>`; return; }
    const type = types.get(m.id);
    const line = lines.get(m.masteryLine);
    const lvl = acc.masteries.has(m.masteryLine) ? acc.masteries.get(m.masteryLine) : null;
    const u = unlocked(m);
    el.innerHTML = `
      <div class="card mnt-detail" style="--mc:${m.color}">
        <div class="mnt-hero">
          <img class="mnt-hero-art" src="${esc(m.art)}" alt="" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add('noart');this.remove()">
          <div class="mnt-hero-txt">
            <div class="row" style="gap:10px"><img class="mnt-icon lg" src="${esc(m.icon)}" alt=""><h2 style="margin:0">${esc(type.name)}</h2>
              ${u === true ? `<span class="badge done">✔ ${esc(t('mnt.unlocked'))}</span>` : u === false ? `<span class="badge">🔒 ${esc(t('mnt.locked'))}</span>` : ''}</div>
            <p>${esc(L(m.role))}</p>
            <div class="small"><b>${esc(t('mnt.exp'))}</b> : ${esc(L(EXPANSIONS[m.exp]))} · <b>${esc(t('mnt.cost'))}</b> : ${m.cost.gold ? `≈ ${coins(m.cost.gold * 10000)}` : esc(t('mnt.free'))}</div>
            <div class="row" style="gap:6px;margin-top:8px"><a class="btn" href="${esc(m.bus)}" target="_blank" rel="noopener">📖 ${esc(t('leg.guide.bus'))}</a><a class="btn" href="${esc(wikiUrl(m, getLang()))}" target="_blank" rel="noopener">🌐 ${esc(t('leg.guide.wiki'))}</a></div>
          </div>
        </div>
        <div class="tabs" id="mn-tabs">${['sheet', 'get', 'skins'].map((k) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${esc(t(`mnt.tab.${k}`))}</button>`).join('')}</div>
        <div data-pane="sheet" ${tab === 'sheet' ? '' : 'hidden'}>
          <h3>${esc(t('mnt.when'))}</h3>
          <ul class="mnt-use">${(m.use[getLang() === 'en' ? 'en' : 'fr'] || m.use.fr).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
          ${line ? `<h3>${esc(t('mnt.masteries'))} — ${esc(line.name)} ${lvl != null ? `<span class="small muted">(${esc(t('mnt.masteryLvl', { n: lvl, max: line.levels.length }))})</span>` : ''}</h3>
          <ol class="mnt-mastery">${line.levels.map((l, i) => `<li class="${lvl != null && i < lvl ? 'done' : ''}">
            ${l.icon ? `<img class="icon" src="${esc(l.icon)}" alt="" loading="lazy">` : ''}
            <div><b>${esc(l.name)}</b> ${lvl != null && i < lvl ? '<span class="leg-check">✔</span>' : ''}<div class="small">${esc(l.instruction || l.description || '')}</div>
            <div class="small muted">${esc(t('mnt.masteryCost', { p: l.point_cost, x: (l.exp_cost || 0).toLocaleString(getLang() === 'en' ? 'en-GB' : 'fr-FR') }))}</div></div></li>`).join('')}</ol>` : ''}
        </div>
        <div data-pane="get" ${tab === 'get' ? '' : 'hidden'}>
          <p>${esc(L(m.how))}</p>
          <p class="small"><b>${esc(t('mnt.cost'))}</b> : ${esc(L(m.cost.note))}</p>
          <h3>${esc(t('mnt.stepsTitle'))}</h3>
          <ol class="mnt-steps">${(m.steps[getLang() === 'en' ? 'en' : 'fr'] || m.steps.fr).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
          <h3>${esc(t('mnt.achTitle'))} ${!has('progression') ? `<span class="small muted">— ${esc(t('mnt.kpi.keyProg'))}</span>` : ''}</h3>
          <ul class="mnt-ach">${m.ach.map(achBlock).join('')}</ul>
          ${m.altAch ? `<h3>${esc(t('mnt.altTitle'))}</h3><ul class="mnt-ach">${m.altAch.map(achBlock).join('')}</ul>` : ''}
          <p class="small muted">${esc(t('mnt.costNote'))}</p>
        </div>
        <div data-pane="skins" ${tab === 'skins' ? '' : 'hidden'}><div id="mn-skins">${loading()}</div></div>
      </div>`;
    const q = (s) => el.querySelector(s);
    const setTab = (k) => {
      tab = k;
      el.querySelectorAll('#mn-tabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === k));
      el.querySelectorAll('[data-pane]').forEach((p) => { p.hidden = p.dataset.pane !== k; });
      if (k === 'skins') renderSkins(m, type);
    };
    q('#mn-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
    if (tab === 'skins') renderSkins(m, type);
  }

  let skinFilter = 'all';
  async function renderSkins(m, type) {
    const el = $('#mn-skins'); if (!el) return;
    el.innerHTML = loading();
    try {
      const skins = await api.getMany('/v2/mounts/skins', type.skins || []);
      if (!el.isConnected) return;
      const arr = (type.skins || []).map((id) => skins.get(id)).filter(Boolean);
      const own = (s) => (acc.skins ? acc.skins.has(s.id) || s.id === type.default_skin : null);
      const nOwn = acc.skins ? arr.filter(own).length : null;
      const draw = () => {
        const shown = arr.filter((s) => skinFilter === 'all' || (skinFilter === 'own' ? own(s) : !own(s)));
        el.innerHTML = `
          <div class="row" style="gap:8px;margin-bottom:10px">
            <b>${esc(t('mnt.skinsCount', { n: arr.length }))}</b>${nOwn != null ? `<span class="small muted">${esc(t('mnt.skinsOwned', { n: nOwn }))}</span>
            <div class="chips">${['all', 'own', 'missing'].map((k) => `<button class="chip ${skinFilter === k ? 'on' : ''}" data-sf="${k}">${esc(t(`mnt.sf.${k}`))}</button>`).join('')}</div>` : `<span class="small muted">${esc(t('mnt.skinsKey'))}</span>`}
          </div>
          <div class="mnt-skins">${shown.map((s) => `<figure class="mnt-skin ${own(s) === false ? 'missing' : ''}" title="${esc(s.name)}"><img src="${esc(s.icon)}" alt="" loading="lazy"><figcaption>${esc(s.name)}</figcaption>${own(s) ? '<span class="leg-check">✔</span>' : ''}</figure>`).join('')}</div>`;
        el.querySelectorAll('[data-sf]').forEach((b) => b.addEventListener('click', () => { skinFilter = b.dataset.sf; draw(); }));
      };
      draw();
    } catch (e) { el.innerHTML = errorBox(e); }
  }

  $('#mn-grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mount]'); if (!b) return;
    selected = selected === b.dataset.mount ? null : b.dataset.mount;
    state.set('mntSel', selected);
    renderGrid(); renderDetail();
    if (selected) openSub('mount', () => { selected = null; state.set('mntSel', null); renderGrid(); renderDetail(); $('#mn-grid').scrollIntoView({ block: 'start' }); });
    else closeSub('mount');
    if (selected) $('#mn-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  renderGrid(); renderDetail();
}
