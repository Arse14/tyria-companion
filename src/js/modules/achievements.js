// Module Succès (CDCF « Module Succès » v1.3, SUC-01 à SUC-09).
//  - SUC-01 arborescence du Bus Magique (référentiel intégré), repli sur celle du jeu ; les succès absents
//    du Bus Magique restent accessibles (« Autres succès ») : aucun succès ne manque ;
//  - SUC-02 explication : Bus Magique → wiki FR → wiki EN → API, source toujours indiquée ;
//  - SUC-03 progression du compte à l'ouverture et à la demande, date affichée ; paliers détaillés ;
//  - SUC-04 bouton vers la page du Bus Magique (sinon le wiki) ;  SUC-05 icônes officielles ;
//  - SUC-06 récompenses (maîtrise et région, titre, objet, pièces, points) et filtres ;
//  - SUC-07 pourcentage + barre ;  SUC-08 vidéos des guides dans un lecteur intégré ;
//  - SUC-09 favoris (tableau de bord trié par pourcentage).

import * as api from '../api.js';
import * as state from '../state.js';
import { t, tr, getLang } from '../i18n.js';
import { esc, coins, fmtNumber, debounce } from '../util.js';
import { loading, errorBox, keyGate } from '../ui.js';
import { has } from '../session.js';
import { REGION_BY_ID } from '../data/masteries.js';
import { modal } from '../gw3/ui.js';
import * as A from '../achievements.js';
import { openSub, closeSub } from '../nav-back.js';
import { frenchWiki } from '../leg-guide.js';
import { openBusPage } from '../bus-reader.js';

const PAGE = 60;
const strip = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// v0.92.1 — ouverture d'un succès (ou d'une page de l'arborescence du Bus) depuis un autre onglet (Armurerie…) :
// le joueur reste dans l'appli, dans l'onglet Succès, au lieu d'être envoyé sur le site.
let pending = null;
let opener = null;
/** @param {{ id?: number, page?: string }} target  identifiant du succès et/ou chemin de page du Bus (/pages/…) */
export function goTo(target) {
  if (opener && /^#\/achievements/.test(location.hash)) { opener(target); return; }
  pending = target;
  location.hash = '#/achievements';
}

export async function mount(root) {
  root.innerHTML = loading(t('ach.loading'));
  let bus, game, progress = null;
  try {
    [bus, game] = await Promise.all([A.loadBus(), A.loadGameTree()]);
    progress = await A.loadProgress().catch(() => null);
  } catch (e) { root.innerHTML = errorBox(e); return; }

  const busIds = new Set(bus ? bus.byAch.keys() : []);
  const allCatIds = new Set([...game.achCat.keys()]);
  const S = {
    // en anglais, l'arborescence du jeu (noms officiels anglais) par défaut : celle du Bus Magique est en français
    tree: bus && (getLang() === 'en' ? state.get('achTree') === 'bus' : state.get('achTree') !== 'game') ? 'bus' : 'game',
    view: 'browse', sel: null, q: '', reward: 'all', hideDone: !!state.get('achHideDone'), shown: PAGE, open: null,
  };
  const favs = () => state.get('achFav') || [];
  const isFav = (id) => favs().includes(id);
  const toggleFav = (id) => state.set('achFav', isFav(id) ? favs().filter((x) => x !== id) : [...favs(), id]);
  const prog = (def) => A.progressOf(def, progress?.get(def.id));
  const doneId = (id) => !!progress?.get(id)?.done;

  // ------------------------------------------------------------ arbres
  const otherNode = { key: 'other', t: t('ach.other'), c: [], other: true };
  const gameNodes = game.groups.map((g) => ({
    key: `g${g.id}`, t: g.name, desc: g.description, game: true,
    c: (g.categories || []).map((cid) => game.catById.get(cid)).filter(Boolean).sort((a, b) => a.order - b.order)
      .map((c) => ({ key: `c${c.id}`, t: c.name, icon: c.icon, a: c.achievements, c: [], game: true })),
  }));
  if (bus) {
    // Succès du jeu absents du Bus Magique, rangés selon l'arborescence du jeu
    otherNode.c = gameNodes.map((g) => ({ ...g, key: `o${g.key}`, c: g.c.map((c) => ({ ...c, key: `o${c.key}`, a: c.a.filter((id) => !busIds.has(id)) })).filter((c) => c.a.length) })).filter((g) => g.c.length);
  }
  const index = new Map();
  const reg = (n, parent) => { n.parentNode = parent; index.set(n.key, n); (n.c || []).forEach((c) => reg(c, n)); };
  gameNodes.forEach((n) => reg(n, null));
  if (bus) { bus.tree.forEach((n) => reg(n, null)); reg(otherNode, null); }
  const topNodes = () => (S.tree === 'bus' ? [...bus.tree, otherNode] : gameNodes);
  const idsOf = (n) => A.nodeAchievements(n);
  const expanded = new Set(state.get('achOpenNodes') || []);

  // ------------------------------------------------------------ squelette
  const syncAt = () => state.get('achSyncAt');
  root.innerHTML = `
    <p class="muted" style="margin:0 0 12px">${esc(t('ach.intro'))}</p>
    ${!has('progression') ? `<div style="margin-bottom:12px">${keyGate(['progression'])}</div>` : ''}
    <div class="kpis leg-kpis" id="ac-kpis"></div>
    <div class="row ach-bar">
      <div class="tabs" id="ac-view" style="margin:0;border:0">
        <button data-view="browse">${esc(t('ach.view.browse'))}</button>
        <button data-view="fav">★ ${esc(t('ach.view.fav'))} <span class="badge" id="ac-fav-n"></span></button>
      </div>
      <input class="input" id="ac-q" type="search" placeholder="${esc(t('ach.search'))}" autocomplete="off" style="flex:1;min-width:200px">
      <button class="btn" id="ac-sync" ${has('progression') ? '' : 'disabled'}>⟳ ${esc(t('ach.sync'))}</button>
    </div>
    <div class="row ach-bar small">
      ${bus ? `<div class="chips" id="ac-tree">${['bus', 'game'].map((k) => `<button class="chip" data-tree="${k}">${esc(t(`ach.tree.${k}`))}</button>`).join('')}</div>` : `<span class="notice small">${esc(t('ach.noBus'))}</span>`}
      <div class="chips" id="ac-reward">${['all', 'mastery', 'title', 'item'].map((k) => `<button class="chip" data-reward="${k}">${esc(t(`ach.rw.${k}`))}</button>`).join('')}</div>
      <label><input type="checkbox" id="ac-hide" ${S.hideDone ? 'checked' : ''}> ${esc(t('ach.hideDone'))}</label>
      <span class="muted" id="ac-sync-at"></span>
    </div>
    <div class="ach-wrap">
      <nav class="card ach-nav" id="ac-nav"></nav>
      <div id="ac-main"></div>
    </div>
    <p class="small muted" style="margin-top:12px">${esc(t('ach.credits'))}</p>`;
  const $ = (s) => root.querySelector(s);

  function renderTop() {
    root.querySelectorAll('#ac-view [data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === S.view));
    root.querySelectorAll('#ac-tree [data-tree]').forEach((b) => b.classList.toggle('on', b.dataset.tree === S.tree));
    root.querySelectorAll('#ac-reward [data-reward]').forEach((b) => b.classList.toggle('on', b.dataset.reward === S.reward));
    $('#ac-fav-n').textContent = favs().length || '';
    const at = syncAt();
    $('#ac-sync-at').textContent = progress && at ? t('ach.syncAt', { when: new Date(at).toLocaleString(getLang() === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'short', timeStyle: 'short' }) }) : '';
    const total = allCatIds.size;
    const done = progress ? [...allCatIds].filter(doneId).length : null;
    $('#ac-kpis').innerHTML = `
      <div class="card kpi"><div class="l">${esc(t('ach.kpi.done'))}</div><div class="v">${done != null ? `${fmtNumber(done)} / ${fmtNumber(total)}` : fmtNumber(total)}</div>${done != null ? `<div class="progress" style="margin-top:6px"><div style="width:${(done / total) * 100}%"></div></div>` : ''}</div>
      <div class="card kpi"><div class="l">${esc(t('ach.kpi.inprog'))}</div><div class="v">${progress ? fmtNumber([...progress.values()].filter((p) => !p.done && p.current > 0).length) : '—'}</div></div>
      <div class="card kpi"><div class="l">${esc(t('ach.kpi.fav'))}</div><div class="v">${favs().length}</div></div>
      <div class="card kpi"><div class="l">${esc(t('ach.kpi.bus'))}</div><div class="v">${bus ? fmtNumber(busIds.size - (bus.tcIds?.size || 0)) : '—'}</div><div class="small muted">${esc(bus ? t('ach.kpi.busAt', { at: bus.at }) : '')}</div></div>`;
  }

  // ------------------------------------------------------------ navigation
  function countOf(n) {
    const ids = idsOf(n);
    if (!progress) return `${ids.length}`;
    return `${ids.filter(doneId).length}/${ids.length}`;
  }
  function renderNav() {
    const item = (n, depth) => {
      const kids = (n.c || []).filter((c) => !c.dup && !c.skip && (idsOf(c).length || c.c?.length));
      const open = expanded.has(n.key) || (S.sel && isAncestor(n, index.get(S.sel)));
      const ids = idsOf(n);
      if (!ids.length && !kids.length) return '';
      return `<div class="ach-node d${Math.min(depth, 3)}">
        <div class="ach-node-row ${S.sel === n.key ? 'sel' : ''}" data-node="${n.key}">
          ${kids.length ? `<button class="ach-tw" data-tw="${n.key}" aria-label="+">${open ? '▾' : '▸'}</button>` : '<span class="ach-tw"></span>'}
          ${n.icon ? `<img class="icon" src="${esc(n.icon)}" alt="" loading="lazy">` : ''}
          <span class="ach-node-t">${esc(n.t)}</span><span class="ach-node-n">${countOf(n)}</span>
        </div>
        ${kids.length && open ? `<div class="ach-kids">${kids.map((k) => item(k, depth + 1)).join('')}</div>` : ''}
      </div>`;
    };
    $('#ac-nav').innerHTML = topNodes().map((n) => item(n, 0)).join('');
  }
  const isAncestor = (a, b) => { let x = b?.parentNode ?? b?.parent; while (x) { if (x === a) return true; x = x.parentNode ?? x.parent; } return false; };

  // ------------------------------------------------------------ liste
  let defsAll = null, defsAllP = null;
  async function ensureAll(onProgress) {
    if (defsAll) return defsAll;
    if (!defsAllP) defsAllP = (async () => { const ids = await A.allIds(); onProgress?.(); defsAll = await A.getDefs(ids); return defsAll; })();
    return defsAllP;
  }
  const passes = (def) => {
    if (S.hideDone && prog(def).done && !prog(def).repeatable) return false;
    if (S.reward !== 'all' && !A.rewardKinds(def).has(S.reward)) return false;
    return true;
  };

  async function renderMain() {
    const main = $('#ac-main');
    let groups; // [{ title, ids }]
    if (S.view === 'fav') groups = [{ title: '', ids: favs(), fav: true }];
    else if (S.q.trim()) {
      main.innerHTML = loading(t('ach.loadingAll'));
      const all = await ensureAll();
      const q = norm(S.q.trim());
      const ids = [...all.values()].filter((d) => norm(d.name).includes(q) || norm(strip(d.requirement)).includes(q)).map((d) => d.id).slice(0, 400);
      groups = [{ title: t('ach.results', { n: ids.length }), ids }];
    } else {
      const n = S.sel ? index.get(S.sel) : null;
      if (!n) { main.innerHTML = `<div class="notice">${esc(t('ach.pick'))}</div>`; return; }
      groups = [];
      const walk = (x, depth) => {
        if (x.dup || x.skip) return;
        if (x.a?.length) groups.push({ title: x === n ? '' : x.h || x.t, ids: x.a, node: x });
        (x.c || []).forEach((c) => walk(c, depth + 1));
      };
      walk(n, 0);
    }
    const allIds = [...new Set(groups.flatMap((g) => g.ids))];
    main.innerHTML = loading(t('ach.loadingDefs', { n: allIds.length }));
    let defs;
    try { defs = defsAll && allIds.every((id) => defsAll.has(id)) ? defsAll : await A.getDefs(allIds); } catch (e) { main.innerHTML = errorBox(e); return; }
    const node = S.sel ? index.get(S.sel) : null;
    let shown = 0;
    const sections = groups.map((g) => {
      let list = g.ids.map((id) => defs.get(id)).filter(Boolean).filter(passes);
      if (g.fav) list = list.sort((a, b) => prog(b).pct - prog(a).pct);
      if (!list.length) return '';
      const rows = list.slice(0, Math.max(0, S.shown - shown));
      shown += rows.length;
      if (!rows.length) return '';
      return `${g.title ? `<h3 class="ach-sec">${esc(g.title)}</h3>` : ''}<div class="ach-list">${rows.map(rowHtml).join('')}</div>`;
    }).join('');
    const total = groups.reduce((s, g) => s + g.ids.map((id) => defs.get(id)).filter(Boolean).filter(passes).length, 0);
    main.innerHTML = `
      ${S.view === 'browse' && !S.q && node ? `<div class="ach-head"><h2>${esc(node.h || node.t)}</h2>${node.p ? `<button type="button" class="btn small" data-buspage="${A.BUS_BASE}${esc(node.p)}">📖 ${esc(t('ach.openBusPage'))}</button>` : ''}</div>` : ''}
      ${sections || `<div class="notice">${esc(S.view === 'fav' ? t('ach.favEmpty') : t('ach.none'))}</div>`}
      ${total > shown ? `<div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="ac-more">${esc(t('news.more'))} (${total - shown})</button></div>` : ''}`;
    main._defs = defs;
    if (S.open && main.querySelector(`[data-ach="${S.open}"]`)) openDetail(S.open);
  }

  function rowHtml(def) {
    const p = prog(def);
    const cat = game.achCat.get(def.id);
    const icon = def.icon || cat?.icon;
    const kinds = A.rewardKinds(def);
    const mastery = (def.rewards || []).find((r) => r.type === 'Mastery');
    const badges = [
      mastery ? `<span class="ach-rw mastery" title="${esc(t('ach.rw.mastery'))}">◆ ${esc(tr(REGION_BY_ID[mastery.region]?.name || { fr: mastery.region, en: mastery.region }))}</span>` : '',
      kinds.has('title') ? `<span class="ach-rw title">🏷 ${esc(t('ach.rw.title'))}</span>` : '',
      kinds.has('item') ? `<span class="ach-rw item">🎁 ${esc(t('ach.rw.item'))}</span>` : '',
      kinds.has('coins') ? `<span class="ach-rw coins">🪙</span>` : '',
    ].join('');
    const tierTxt = p.tiers.length > 1 ? t('ach.tierOf', { n: p.reached, max: p.tiers.length }) : '';
    return `<div class="ach-row ${p.done ? 'done' : ''}" data-ach="${def.id}">
      <div class="ach-row-main" data-open="${def.id}" tabindex="0" role="button">
        ${icon ? `<img class="ach-icon" src="${esc(icon)}" alt="" loading="lazy">` : '<span class="ach-icon"></span>'}
        <div class="ach-row-body">
          <div class="ach-row-title"><b>${esc(def.name)}</b> ${p.done ? '<span class="leg-check">✔</span>' : ''} <span class="ach-pts">${p.points} ${esc(t('ach.pts'))}</span>${badges}</div>
          <div class="small muted ach-req">${esc(strip(def.requirement).replace(/\s{2,}/g, ' '))}</div>
          ${progress ? `<div class="ach-prog"><span class="leg-prog"><span style="width:${p.pct}%"></span></span><span class="small">${p.pct.toLocaleString(getLang() === 'en' ? 'en-GB' : 'fr-FR')} %</span><span class="small muted">${fmtNumber(p.current)}/${fmtNumber(p.max)}${tierTxt ? ` · ${esc(tierTxt)}` : ''}${p.repeatable && p.repeated ? ` · ${esc(t('ach.repeated', { n: p.repeated }))}` : ''}</span></div>` : ''}
        </div>
      </div>
      <button class="ach-fav ${isFav(def.id) ? 'on' : ''}" data-fav="${def.id}" title="${esc(t(isFav(def.id) ? 'ach.unfav' : 'ach.fav'))}">${isFav(def.id) ? '★' : '☆'}</button>
      <div class="ach-detail" hidden></div>
    </div>`;
  }

  // ------------------------------------------------------------ fiche détaillée
  async function openDetail(id) {
    const row = $(`#ac-main [data-ach="${id}"]`); if (!row) return;
    const box = row.querySelector('.ach-detail');
    const defs = $('#ac-main')._defs;
    const def = defs?.get(id) || (await A.getDefs([id])).get(id);
    if (!def) return;
    $('#ac-main').querySelectorAll('.ach-detail').forEach((b) => { if (b !== box) { b.hidden = true; b.innerHTML = ''; } });
    S.open = id; box.hidden = false;
    openSub('ach', () => { if (S.open === id) { S.open = null; box.hidden = true; } });
    const p = prog(def);
    const cat = game.achCat.get(id);
    const busNodes = bus?.byAch.get(id) || [];
    // Récompenses et objectifs : noms
    const itemIds = [...new Set([...(def.rewards || []).filter((r) => r.type === 'Item').map((r) => r.id), ...(def.bits || []).filter((b) => b.type === 'Item').map((b) => b.id)])];
    const skinIds = (def.bits || []).filter((b) => b.type === 'Skin').map((b) => b.id);
    const miniIds = (def.bits || []).filter((b) => b.type === 'Minipet').map((b) => b.id);
    const titleIds = (def.rewards || []).filter((r) => r.type === 'Title').map((r) => r.id);
    box.innerHTML = loading();
    const [items, skins, minis, titles] = await Promise.all([
      itemIds.length ? api.items(itemIds).catch(() => new Map()) : new Map(),
      skinIds.length ? api.getMany('/v2/skins', skinIds).catch(() => new Map()) : new Map(),
      miniIds.length ? api.getMany('/v2/minis', miniIds).catch(() => new Map()) : new Map(),
      titleIds.length ? A.getTitles(titleIds) : new Map(),
    ]);
    if (S.open !== id) return;
    const rewards = (def.rewards || []).map((r) => {
      if (r.type === 'Coins') return `<li>🪙 ${coins(r.count)}</li>`;
      if (r.type === 'Item') { const it = items.get(r.id); return `<li>🎁 ${it?.icon ? `<img class="icon" src="${esc(it.icon)}" alt="">` : ''}<span class="r-${esc(it?.rarity || '')}">${r.count > 1 ? `${r.count} × ` : ''}${esc(it?.name || `#${r.id}`)}</span></li>`; }
      if (r.type === 'Mastery') return `<li>◆ ${esc(t('ach.rw.masteryOf', { region: tr(REGION_BY_ID[r.region]?.name || { fr: r.region, en: r.region }) }))}</li>`;
      if (r.type === 'Title') return `<li>🏷 ${esc(t('ach.rw.titleNamed', { name: strip(titles.get(r.id)?.name) || `#${r.id}` }))}</li>`;
      return `<li>${esc(r.type)}</li>`;
    }).join('');
    const tiers = p.tiers.map((ti, i) => {
      const ok = p.current >= ti.count || p.done;
      const next = !ok && i === p.reached;
      return `<tr class="${ok ? 'done' : next ? 'next' : ''}"><td>${ok ? '✔' : next ? '➜' : ''} ${esc(t('ach.tier', { n: i + 1 }))}</td><td class="num">${fmtNumber(ti.count)}</td><td class="num">${ti.points || 0} ${esc(t('ach.pts'))}</td></tr>`;
    }).join('');
    const bits = (def.bits || []).map((b, i) => {
      const ok = p.done || p.bits.has(i);
      let label;
      if (b.type === 'Item') { const it = items.get(b.id); label = `${it?.icon ? `<img class="icon" src="${esc(it.icon)}" alt="">` : ''}<span class="r-${esc(it?.rarity || '')}">${esc(it?.name || b.text || `#${b.id}`)}</span>`; }
      else if (b.type === 'Skin') { const s = skins.get(b.id); label = `${s?.icon ? `<img class="icon" src="${esc(s.icon)}" alt="">` : '👕 '}${esc(s?.name || `#${b.id}`)}`; }
      else if (b.type === 'Minipet') { const m = minis.get(b.id); label = `${m?.icon ? `<img class="icon" src="${esc(m.icon)}" alt="">` : ''}${esc(m?.name || `#${b.id}`)}`; }
      else label = `🎯 ${esc(b.text || '')}`;
      return `<li class="${ok ? 'done' : ''}"><span class="leg-check">${ok ? '✔' : ''}</span><span>${label}${b.type !== 'Text' && b.text ? ` <span class="small muted">— ${esc(b.text)}</span>` : ''}</span></li>`;
    }).join('');
    // v0.92 — les nœuds « Tyria Companion » n'ont pas toujours de page du Bus
    const busPage = busNodes.find((n) => n.p);
    const busUrl = busPage ? A.BUS_BASE + busPage.p : null;
    box.innerHTML = `
      <div class="ach-detail-grid">
        <div>
          ${def.description ? `<p class="ach-desc">${esc(strip(def.description))}</p>` : ''}
          ${def.requirement ? `<p><b>${esc(t('ach.goal'))}</b> ${esc(strip(def.requirement))}</p>` : ''}
          ${cat ? `<p class="small muted">${esc(t('ach.category'))} : ${esc(cat.name)}${busNodes.length ? ` · ${esc(t('ach.busPath'))} : ${esc(busNodes[0].path.join(' › '))}` : ''}</p>` : ''}
          ${p.repeatable ? `<p class="small">🔁 ${esc(t('ach.repeatable'))}${p.repeated ? ` — ${esc(t('ach.repeated', { n: p.repeated }))}` : ''}</p>` : ''}
          ${bits ? `<h4>${esc(t('ach.bits'))} ${progress ? `<span class="small muted">(${def.bits.filter((b, i) => p.done || p.bits.has(i)).length}/${def.bits.length})</span>` : ''}</h4><ul class="leg-bits">${bits}</ul>` : ''}
        </div>
        <div>
          ${tiers ? `<h4>${esc(t('ach.tiers'))}</h4><table class="data ach-tiers"><thead><tr><th>${esc(t('ach.tierCol'))}</th><th class="num">${esc(t('ach.goalCol'))}</th><th class="num">${esc(t('ach.ptsCol'))}</th></tr></thead><tbody>${tiers}</tbody></table>
            ${progress && p.tiers.length > 1 ? `<p class="small">${esc(p.reached >= p.tiers.length ? t('ach.tierAll') : t('ach.tierNext', { n: p.reached + 1, left: fmtNumber(p.tiers[p.reached].count - p.current) }))}</p>` : ''}` : ''}
          ${rewards ? `<h4>${esc(t('ach.rewards'))}</h4><ul class="ach-rewards">${rewards}</ul>` : ''}
          <div class="row" style="gap:6px;margin-top:8px">
            <button type="button" class="btn" data-buspage="${esc(busUrl || A.BUS_BASE)}" ${busUrl ? '' : 'hidden'}>📖 ${esc(t('ach.openBus'))}</button>
            <button class="btn ${isFav(id) ? 'primary' : ''}" data-fav="${id}">${isFav(id) ? '★' : '☆'} ${esc(t(isFav(id) ? 'ach.unfav' : 'ach.fav'))}</button>
          </div>
        </div>
      </div>
      <div class="ach-guide" id="ac-guide-${id}">${loading(t('ach.guideLoading'))}</div>`;
    // Explication (SUC-02) + vidéos (SUC-08)
    const g = await A.guideFor(def, busNodes).catch(() => ({ source: 'api', html: '', videos: [], pageVideos: [] }));
    const gEl = box.querySelector(`#ac-guide-${id}`);
    if (!gEl || S.open !== id) return;
    const srcLabel = { bus: t('ach.src.lbm'), tc: t('ach.src.tc'), wikifr: t('ach.src.wikifr'), wikien: t('ach.src.wikien'), api: t('ach.src.api') }[g.source];
    const videos = [...new Set([...(g.videos || []), ...(g.videos?.length ? [] : g.pageVideos || [])])];
    // v0.92 — en français, un texte du seul wiki anglais vient replié, après la description de l'API (en français)
    const enOnly = g.source === 'wikien' && getLang() !== 'en';
    const enHtml = enOnly && g.html ? await frenchWiki(g.html).catch(() => g.html) : '';
    if (!gEl.isConnected || S.open !== id) return;
    gEl.innerHTML = `
      <div class="row ach-guide-head"><h4 style="margin:0;flex:1">${esc(t('ach.guide'))}</h4>
        ${g.source === 'bus' && busUrl ? '' : `<span class="small muted">${esc(t('ach.source'))} : ${g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(srcLabel)}${g.title ? ` — ${esc(g.title)}` : ''}</a>` : esc(srcLabel)}</span>`}
        ${!busUrl && g.url ? `<a class="btn small" href="${esc(g.url)}" target="_blank" rel="noopener">🌐 ${esc(t('ach.openWiki'))}</a>` : ''}</div>
      ${g.html && enOnly ? `<details class="lgx-wiki-more"><summary>🌐 ${esc(t('lgx.wiki.en'))}</summary><div class="ach-guide-body">${enHtml}</div></details>` : g.html ? `<div class="ach-guide-body${g.bundled ? ' bm-guide' : ''}">${g.html}</div>` : `<p class="small">${esc(strip(def.description) || '')} ${esc(strip(def.requirement) || '')}</p><p class="small muted">${esc(t('ach.noGuide'))}</p>`}
      ${g.byTitle ? `<p class="small muted">${esc(t('ach.busByTitle'))}</p>` : ''}
      ${g.intro ? `<details class="bm-intro"><summary>${esc(t('ach.busIntro'))}</summary><div class="ach-guide-body bm-guide">${g.intro}</div></details>` : ''}
      ${g.others?.length ? `<p class="small muted">${esc(t('ach.busOthers'))} ${g.others.map((o) => `<a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.title)}</a>`).join(' · ')}</p>` : ''}
      ${g.frOnly ? `<p class="notice small">${esc(t('ach.frOnly'))}</p>` : ''}
      ${videos.length ? `<h4>${esc(t(g.videos?.length ? 'ach.videos' : 'ach.pageVideos'))}</h4><div class="ach-videos">${videos.map((v) => `<button class="ach-video" data-video="${esc(v)}">${A.videoThumb(v) ? `<img src="${esc(A.videoThumb(v))}" alt="" loading="lazy">` : '<span class="ach-video-ph">▶</span>'}<span class="gw3-play" aria-hidden="true"></span><span class="ach-video-author small" data-author="${esc(v)}"></span></button>`).join('')}</div>` : ''}`;
    gEl.querySelectorAll('[data-author]').forEach(async (el) => { const a = await A.videoAuthor(el.dataset.author); if (a && el.isConnected) el.textContent = a.author ? `${a.author}${a.title ? ` — ${a.title}` : ''}` : ''; });
  }

  function playVideo(v) {
    const url = A.videoUrl(v);
    const el = modal(`<div class="gw3-player"><iframe src="${esc(A.videoEmbed(v))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
      <div class="gw3-modal-foot"><span class="small" id="ac-vauthor"></span>
        <a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${esc(t('ach.openBrowser'))}</a></div>`, 'video');
    A.videoAuthor(v).then((a) => { const s = el.querySelector('#ac-vauthor'); if (s && a) s.textContent = `${t('ach.videoBy')} ${a.author}${a.title ? ` — ${a.title}` : ''}`; });
  }

  // ------------------------------------------------------------ événements
  $('#ac-view').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (!b) return; S.view = b.dataset.view; S.shown = PAGE; renderTop(); renderMain(); });
  $('#ac-tree')?.addEventListener('click', (e) => { const b = e.target.closest('[data-tree]'); if (!b) return; S.tree = b.dataset.tree; state.set('achTree', S.tree); S.sel = topNodes()[0]?.key || null; renderTop(); renderNav(); renderMain(); });
  $('#ac-reward').addEventListener('click', (e) => { const b = e.target.closest('[data-reward]'); if (!b) return; S.reward = b.dataset.reward; S.shown = PAGE; renderTop(); renderMain(); });
  $('#ac-hide').addEventListener('change', (e) => { S.hideDone = e.target.checked; state.set('achHideDone', S.hideDone); S.shown = PAGE; renderMain(); });
  $('#ac-q').addEventListener('input', debounce((e) => { S.q = e.target.value; S.shown = PAGE; if (S.q && S.view !== 'browse') { S.view = 'browse'; renderTop(); } renderMain(); }, 300));
  $('#ac-sync').addEventListener('click', async (e) => {
    e.target.disabled = true;
    try { progress = await A.loadProgress(true); } catch (err) { console.warn(err); }
    e.target.disabled = false;
    renderTop(); renderNav(); renderMain();
  });
  $('#ac-nav').addEventListener('click', (e) => {
    const tw = e.target.closest('[data-tw]');
    if (tw) { const k = tw.dataset.tw; if (expanded.has(k)) expanded.delete(k); else expanded.add(k); state.set('achOpenNodes', [...expanded].slice(-60)); renderNav(); return; }
    const r = e.target.closest('[data-node]'); if (!r) return;
    S.sel = r.dataset.node; S.q = ''; $('#ac-q').value = ''; S.view = 'browse'; S.shown = PAGE; S.open = null;
    expanded.add(S.sel); state.set('achOpenNodes', [...expanded].slice(-60)); state.set('achSel', S.sel);
    renderTop(); renderNav(); renderMain();
  });
  $('#ac-main').addEventListener('click', (e) => {
    const f = e.target.closest('[data-fav]');
    if (f) { const id = Number(f.dataset.fav); toggleFav(id); renderTop(); if (S.view === 'fav') renderMain(); else { const row = $(`#ac-main [data-ach="${id}"] .ach-fav`); if (row) { row.classList.toggle('on', isFav(id)); row.textContent = isFav(id) ? '★' : '☆'; } if (f.classList.contains('btn')) openDetail(id); } return; }
    const v = e.target.closest('[data-video]'); if (v) { playVideo(v.dataset.video); return; }
    const bp = e.target.closest('[data-buspage]'); if (bp) { openBusPage(bp.dataset.buspage); return; } // v0.92.1 : page du Bus lue dans l'appli
    if (e.target.closest('#ac-more')) { S.shown += PAGE; renderMain(); return; }
    if (e.target.closest('a')) return;
    const o = e.target.closest('[data-open]');
    if (o) { const id = Number(o.dataset.open); if (S.open === id) { S.open = null; o.parentElement.querySelector('.ach-detail').hidden = true; closeSub('ach'); } else openDetail(id); }
  });
  $('#ac-main').addEventListener('keydown', (e) => { if (e.key === 'Enter') { const o = e.target.closest('[data-open]'); if (o) openDetail(Number(o.dataset.open)); } });

  const saved = state.get('achSel');
  const inTree = (k) => (S.tree === 'bus' ? /^(b|o|other)/.test(k) : /^(g|c)/.test(k));
  S.sel = saved && index.has(saved) && inTree(saved) ? saved : (topNodes()[0]?.key || null);
  renderTop(); renderNav(); renderMain();

  // v0.92.1 — venir d'un autre onglet : nœud du Bus de la page demandée (sinon celui du succès, sinon sa catégorie
  // du jeu, sinon recherche par le nom), puis le succès ouvert et amené à l'écran.
  const focus = async ({ id, page } = {}) => {
    let node = null;
    if (page && bus) { const want = A.busPath(page); const walk = (n) => { if (node) return; if (n.p && A.busPath(n.p) === want) { node = n; return; } (n.c || []).forEach(walk); }; bus.tree.forEach(walk); }
    if (!node && id && bus) node = (bus.byAch.get(id) || [])[0] || null;
    let def = null;
    if (id && !node) { const cat = game.achCat.get(id); if (cat && index.has(`c${cat.id}`)) node = index.get(`c${cat.id}`); }
    if (node) {
      S.tree = node.key.startsWith('c') || node.key.startsWith('g') ? 'game' : 'bus';
      state.set('achTree', S.tree);
      S.sel = node.key; S.q = ''; $('#ac-q').value = ''; S.view = 'browse'; S.open = null;
      for (let n = node; n; n = n.parentNode) expanded.add(n.key);
      state.set('achOpenNodes', [...expanded].slice(-60)); state.set('achSel', S.sel);
    } else if (id) {
      def = (await A.getDefs([id]).catch(() => new Map())).get(id);
      if (!def) return;
      S.q = def.name; $('#ac-q').value = def.name; S.view = 'browse'; S.open = null;
    } else return;
    S.shown = 100000;
    renderTop(); renderNav(); await renderMain();
    if (!id) return;
    if (!$(`#ac-main [data-ach="${id}"]`) && S.hideDone) { S.hideDone = false; $('#ac-hide').checked = false; await renderMain(); }
    const row = $(`#ac-main [data-ach="${id}"]`);
    if (!row) return;
    await openDetail(id);
    row.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  opener = focus;
  if (pending) { const p = pending; pending = null; focus(p); }
  return () => { if (opener === focus) opener = null; };
}
