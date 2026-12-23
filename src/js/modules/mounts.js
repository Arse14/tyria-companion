// Montures (CDCF « Légendaires & Montures » MNT-01 à MNT-05).
//  - MNT-01 fiches : utilité, compétences de maîtrise (API /v2/masteries), quand l'utiliser ;
//  - MNT-02 obtention : extension requise, parcours global ;
//  - MNT-03 coût en or et étapes (griffon, dracaille…) ;
//  - MNT-04 guides pas à pas liés au Bus Magique et au wiki officiel ;
//  - MNT-05 suivi par clé API : montures débloquées (/v2/account/mounts/types), apparences
//    (/v2/account/mounts/skins), maîtrises (/v2/account/masteries), collections (/v2/account/achievements).
// Miniatures officielles : icônes d'apparence de l'API et illustrations ArenaNet du wiki officiel.
// v0.92 — onglet « Obtention pas à pas » : prérequis, étapes numérotées (où aller, points de passage à copier,
// quoi faire, coûts, astuces), progression du compte à côté de chaque étape et guides intégrés du Bus Magique
// (page dédiée entière ou section du succès), avec images et vidéos, comme dans l'onglet Succès.

import { star, takeGo } from '../favs.js';
import * as api from '../api.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, coins } from '../util.js';
import { loading, errorBox, copyWithToast } from '../ui.js';
import { has } from '../session.js';
import { MOUNTS, EXPANSIONS, MOUNT_GUIDES, wikiUrl, mountAchIds } from '../data/mounts.js';
import { ACH_GUIDE, wikiFr, wikiEn } from '../data/legendary.js';
import { openSub, closeSub } from '../nav-back.js';
import { bundledGuide, BUS_BASE } from '../achievements.js';
import { pageByUrl } from '../bus-guides.js';
import { thumbs, playVideo } from '../bus-reader.js';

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
  const allAch = [...new Set(MOUNTS.flatMap(mountAchIds))]; // v0.92 — y compris les succès des étapes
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

  // v0.92 — l'esquif (m.extra) n'est pas une monture de l'API : nom local, pas d'état « débloquée » ni d'apparences
  const unlocked = (m) => (m.extra ? null : acc.types ? acc.types.has(m.id) : null);
  const nameOf = (m) => types.get(m.id)?.name || L(m.name) || m.id;
  const achDone = (id) => !!acc.ach.get(id)?.done;
  const list = MOUNTS.filter((m) => m.extra || types.has(m.id)).sort((a, b) => a.order - b.order);
  const mounts = list.filter((m) => !m.extra);
  const go = takeGo('mounts'); if (go) state.set('mntSel', go);
  let selected = state.get('mntSel') && list.some((m) => m.id === state.get('mntSel')) ? state.get('mntSel') : null;
  let tab = 'sheet';

  const nUnlocked = acc.types ? mounts.filter((m) => acc.types.has(m.id)).length : null;
  const nSkins = acc.skins ? acc.skins.size : null;
  const totalSkins = [...types.values()].reduce((s, m) => s + (m.skins?.length || 0), 0);

  root.innerHTML = `
    <p class="muted" style="margin:0 0 12px">${esc(t('mnt.intro'))}</p>
    <div class="kpis" style="margin-bottom:14px">
      <div class="card kpi"><div class="l">${esc(t('mnt.kpi.unlocked'))}</div><div class="v">${nUnlocked != null ? `${nUnlocked}/${mounts.length}` : '—'}</div><div class="small muted">${esc(nUnlocked != null ? t('mnt.kpi.auto') : t('mnt.kpi.key'))}</div></div>
      <div class="card kpi"><div class="l">${esc(t('mnt.kpi.skins'))}</div><div class="v">${nSkins != null ? `${nSkins}/${totalSkins}` : totalSkins}</div></div>
      <div class="card kpi"><div class="l">${esc(t('mnt.kpi.gold'))}</div><div class="v">${coins(mounts.filter((m) => unlocked(m) === false || unlocked(m) === null).reduce((s, m) => s + m.cost.gold * 10000, 0))}</div><div class="small muted">${esc(t('mnt.kpi.goldHint'))}</div></div>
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
      const u = unlocked(m);
      const done = m.ach.filter(achDone).length;
      return `<button class="mnt-card ${selected === m.id ? 'sel' : ''} ${u === false ? 'locked' : ''}" data-mount="${m.id}" style="--mc:${m.color}">
        <div class="mnt-art"><img src="${esc(m.art)}" alt="" loading="lazy" onerror="this.onerror=()=>this.remove();this.classList.add('fallback');this.src='${esc(m.icon)}'"></div>
        <div class="mnt-card-body">
          <img class="mnt-icon" src="${esc(m.icon)}" alt="" loading="lazy">
          <div style="flex:1;min-width:0"><b>${esc(nameOf(m))}</b><div class="small muted">${esc(L(EXPANSIONS[m.exp]))}${m.extra ? ` · ${esc(t('mnt.g.extra'))}` : ''}</div></div>
          ${u === true ? `<span class="mnt-state ok" title="${esc(t('mnt.unlocked'))}">✔</span>` : u === false ? `<span class="mnt-state" title="${esc(t('mnt.locked'))}">🔒</span>` : ''}
        </div>
        ${u === false && acc.ach.size && m.ach.length ? `<div class="leg-prog" title="${esc(t('mnt.steps'))}"><span style="width:${(done / m.ach.length) * 100}%"></span></div>` : ''}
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

  // ---------------------------------------------------------------- v0.92 — obtention pas à pas
  const Ls = (o) => (o ? o[getLang() === 'en' ? 'en' : 'fr'] || o.fr || [] : []);
  const tracked = () => has('progression') && acc.ach.size > 0;
  const colon = () => (getLang() === 'en' ? ': ' : ' : ');

  /** État d'une étape d'après ses succès : 'done', 'part' (commencée) ou '' (inconnu / à faire). */
  function stepState(s) {
    const ids = (s.ach || []).filter((id) => achDefs.has(id));
    if (!ids.length || !tracked()) return { k: '', n: 0, of: ids.length };
    const n = ids.filter(achDone).length;
    const started = ids.some((id) => (acc.ach.get(id)?.current || 0) > 0);
    return { k: n === ids.length ? 'done' : n || started ? 'part' : 'todo', n, of: ids.length };
  }

  function busBlock(b, step) {
    const isPage = typeof b === 'string';
    const label = isPage ? L(step.t) : (achDefs.get(b)?.name || L(step.t));
    return `<details class="mnt-g-bus" ${isPage ? `data-bus-page="${esc(b)}"` : `data-bus-ach="${b}"`}>
      <summary>📖 ${esc(t('mnt.g.bus'))} — <span class="mnt-g-bus-t">${esc(label)}</span></summary>
      <div class="mnt-g-bus-body"></div></details>`;
  }

  function stepBlock(s, n) {
    const st = stepState(s);
    const badge = st.k === 'done' ? `<span class="badge done">✔ ${esc(t('mnt.g.done'))}</span>`
      : st.k === 'part' ? `<span class="badge">${esc(st.of > 1 ? t('mnt.g.part', { n: st.n, t: st.of }) : t('mnt.g.started'))}</span>`
        : st.k === 'todo' ? `<span class="badge">${esc(t('mnt.g.todo'))}</span>` : '';
    const lines = Ls(s.do);
    return `<li class="mnt-g-step ${st.k}">
      <div class="mnt-g-head"><span class="mnt-g-num">${st.k === 'done' ? '✔' : n}</span><h4>${esc(L(s.t))}</h4>${badge}</div>
      ${s.where ? `<div class="mnt-g-where small"><b>📍 ${esc(t('mnt.g.where'))}</b>${colon()}${esc(L(s.where))}</div>` : ''}
      ${s.wp?.length ? `<div class="mnt-g-wps">${s.wp.map((w) => `<button type="button" class="chip mnt-g-wp" data-wp="${esc(w.c)}" data-wpn="${esc(L(w.n))}" title="${esc(t('mnt.g.wp'))}">📌 ${esc(L(w.n))} <code>${esc(w.c)}</code></button>`).join('')}</div>` : ''}
      ${lines.length ? `<ul class="mnt-g-do">${lines.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${s.cost ? `<div class="mnt-g-note small"><b>💰 ${esc(t('mnt.g.cost'))}</b>${colon()}${esc(L(s.cost))}</div>` : ''}
      ${s.tip ? `<div class="mnt-g-note small"><b>💡 ${esc(t('mnt.g.tip'))}</b>${colon()}${esc(L(s.tip))}</div>` : ''}
      ${s.ach?.some((id) => achDefs.has(id)) ? `<ul class="mnt-ach mnt-g-ach">${s.ach.map(achBlock).join('')}</ul>` : ''}
      ${(s.bus || []).map((b) => busBlock(b, s)).join('')}
    </li>`;
  }

  function guideHtml(m) {
    const g = m.guide;
    if (!g) return '';
    const pre = (p) => (Ls(p).length ? `<div class="mnt-g-pre"><h4>${esc(t('mnt.g.pre'))}</h4><ul>${Ls(p).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '');
    let out = pre(g.pre);
    let n = 0;
    let open = false;
    for (const s of g.steps) {
      if (s.section) {
        if (open) out += '</ol>';
        out += `<h3 class="mnt-g-section">${esc(L(s.section))}</h3>${pre(s.pre)}`;
        n = 0; open = false;
        continue;
      }
      if (!open) { out += '<ol class="mnt-g-steps">'; open = true; }
      out += stepBlock(s, ++n);
    }
    if (open) out += '</ol>';
    const all = g.steps.filter((s) => !s.section && s.ach?.length).map(stepState).filter((x) => x.k);
    const sum = all.length ? `<span class="small muted">— ${esc(t('mnt.g.progress', { n: all.filter((x) => x.k === 'done').length, t: all.length }))}</span>` : (!has('progression') ? `<span class="small muted">— ${esc(t('mnt.kpi.keyProg'))}</span>` : '');
    return `<div class="mnt-g">
      <h3 class="mnt-g-title">${esc(t('mnt.g.title'))} ${sum}</h3>
      ${out}
      <p class="small muted mnt-g-credits">${esc(t('mnt.g.credits'))}</p></div>`;
  }

  /** Charge le guide intégré d'un bloc <details> à sa première ouverture. */
  async function loadBus(d) {
    if (d.dataset.loaded) return;
    d.dataset.loaded = '1';
    const body = d.querySelector('.mnt-g-bus-body');
    body.innerHTML = loading(t('mnt.g.busLoading'));
    try {
      if (d.dataset.busPage) {
        const url = BUS_BASE + d.dataset.busPage;
        const page = await pageByUrl(url);
        if (!page) { body.innerHTML = `<p class="small muted">${esc(t('mnt.g.busMissing'))} <a href="${esc(url)}" target="_blank" rel="noopener">${esc(t('ach.openBus'))}</a></p>`; return; }
        body.innerHTML = `<div class="ach-guide-body bm-guide">${thumbs(page.h)}</div>
          <p class="small muted">${esc(t('ach.busBundled'))} <a href="${esc(url)}" target="_blank" rel="noopener">${esc(t('ach.openBus'))} — ${esc(page.t)}</a></p>`;
      } else {
        const g = await bundledGuide(Number(d.dataset.busAch));
        if (!g) { body.innerHTML = `<p class="small muted">${esc(t('mnt.g.busMissing'))}</p>`; return; }
        body.innerHTML = `<div class="ach-guide-body bm-guide">${g.html}</div>
          ${g.intro ? `<details class="bm-intro"><summary>${esc(t('ach.busIntro'))}</summary><div class="ach-guide-body bm-guide">${g.intro}</div></details>` : ''}
          <p class="small muted">${esc(t('ach.busBundled'))} <a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(t('ach.openBus'))} — ${esc(g.title)}</a></p>`;
      }
    } catch (e) { d.dataset.loaded = ''; body.innerHTML = errorBox(e); }
  }

  /** Titres des pages intégrées (lecture locale) dans les résumés repliés. */
  function fillBusTitles(el) {
    el.querySelectorAll('details[data-bus-page]').forEach(async (d) => {
      const page = await pageByUrl(BUS_BASE + d.dataset.busPage).catch(() => null);
      const s = d.querySelector('.mnt-g-bus-t');
      if (page && s && d.isConnected) s.textContent = page.t;
    });
  }

  async function renderDetail() {
    const el = $('#mn-detail');
    const m = list.find((x) => x.id === selected);
    if (!m) { el.innerHTML = `<div class="notice">${esc(t('mnt.pick'))}</div>`; return; }
    const type = types.get(m.id);
    const line = lines.get(m.masteryLine);
    const lvl = acc.masteries.has(m.masteryLine) ? acc.masteries.get(m.masteryLine) : null;
    const u = unlocked(m);
    const tabs = m.extra ? ['sheet', 'get'] : ['sheet', 'get', 'skins'];
    if (!tabs.includes(tab)) tab = 'sheet';
    el.innerHTML = `
      <div class="card mnt-detail" style="--mc:${m.color}">
        <div class="mnt-hero">
          <img class="mnt-hero-art" src="${esc(m.art)}" alt="" onerror="this.parentElement.classList.add('noart');this.remove()">
          <div class="mnt-hero-txt">
            <div class="row" style="gap:10px"><img class="mnt-icon lg" src="${esc(m.icon)}" alt=""><h2 style="margin:0">${esc(nameOf(m))}</h2>${star({ k: 'mounts', id: m.id, n: nameOf(m), s: L(EXPANSIONS[m.exp]), i: m.icon }, { label: true })}
              ${u === true ? `<span class="badge done">✔ ${esc(t('mnt.unlocked'))}</span>` : u === false ? `<span class="badge">🔒 ${esc(t('mnt.locked'))}</span>` : ''}</div>
            <p>${esc(L(m.role))}</p>
            <div class="small"><b>${esc(t('mnt.exp'))}</b> : ${esc(L(EXPANSIONS[m.exp]))} · <b>${esc(t('mnt.cost'))}</b> : ${m.cost.gold ? `≈ ${coins(m.cost.gold * 10000)}` : esc(t('mnt.free'))}</div>
            <div class="row" style="gap:6px;margin-top:8px"><a class="btn" href="${esc(m.bus)}" target="_blank" rel="noopener">📖 ${esc(t('leg.guide.bus'))}</a><a class="btn" href="${esc(wikiUrl(m, getLang()))}" target="_blank" rel="noopener">🌐 ${esc(t('leg.guide.wiki'))}</a></div>
          </div>
        </div>
        <div class="tabs" id="mn-tabs">${tabs.map((k) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${esc(t(`mnt.tab.${k}`))}</button>`).join('')}</div>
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
          ${u === true ? `<div class="notice">${esc(t('mnt.g.owned'))}</div>` : ''}
          ${guideHtml(m)}
          <p class="small muted">${esc(t('mnt.costNote'))}</p>
        </div>
        ${m.extra ? '' : `<div data-pane="skins" ${tab === 'skins' ? '' : 'hidden'}><div id="mn-skins">${loading()}</div></div>`}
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
    fillBusTitles(el);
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

  // v0.92 — guides pas à pas : codes de points de passage, vidéos et chargement des guides du Bus à l'ouverture
  const detail = $('#mn-detail');
  detail.addEventListener('click', (e) => {
    const w = e.target.closest('[data-wp]');
    if (w) { copyWithToast(w.dataset.wp, w.dataset.wpn); return; }
    const v = e.target.closest('.mnt-g-bus [data-video]');
    if (v) { e.preventDefault(); playVideo(v.dataset.video); }
  });
  detail.addEventListener('toggle', (e) => { const d = e.target; if (d.matches?.('details.mnt-g-bus') && d.open) loadBus(d); }, true);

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
