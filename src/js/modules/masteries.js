// Points de maîtrise : tous les succès qui rapportent un point de maîtrise, par région, avec leur guide.
// - liste des succès : officielle (récompense « Mastery » de /v2/achievements), voir data/masteries.js ;
// - noms, descriptions, objectifs : /v2/achievements dans la langue de l'application ;
// - guides : pages du Bus Magique référencées pour chaque succès, + recherche sur les wikis officiels ;
// - progression du compte (clé API, permission « progression ») : /v2/account/achievements et
//   /v2/account/mastery/points (points gagnés / dépensés par région).
// v0.92 — guider le joueur au plus près :
// - chaque point ouvert affiche son guide complet dans l'appli (chargé à l'ouverture seulement) : passage de la
//   page du Bus Magique intégrée (textes, étapes, images, vidéos), sinon passage retrouvé d'après le nom du succès
//   sur les pages intégrées de la région, sinon guide rédigé pour l'appli (contenus récents), sinon lecture en
//   direct du Bus / wiki FR / wiki EN (A.guideFor) ; la source est toujours indiquée ;
// - sources de connaissance : carte, secteur, point de passage le plus proche (code à copier), position du point
//   de maîtrise quand l'API la donne dans le secteur, mini-carte ; codes [&…] des guides cliquables ;
// - en tête de région, bloc « Comment s'y prendre » : lignes de maîtrise (niveaux, coût, expérience, progression
//   du compte), ordre conseillé, gain d'expérience, points disponibles / nécessaires, pages du Bus intégrées.

import * as api from '../api.js';
import * as state from '../state.js';
import { t, tr, getLang } from '../i18n.js';
import { esc, debounce, uniq, fmtNumber } from '../util.js';
import { loading, errorBox, copyWithToast } from '../ui.js';
import { has } from '../session.js';
import { star, takeGo } from '../favs.js';
import { MASTERY_REGIONS, REGION_BY_ID, MASTERY_ACHIEVEMENTS, masteryIcon, busUrl } from '../data/masteries.js';
import { MASTERY_SECTIONS_EN } from '../data/masteries-en.js';
import { REGION_GUIDES, CUSTOM_GUIDES, COMMON_PAGES, XP_BOOSTS } from '../data/mastery-guides.js';
import * as A from '../achievements.js';
import { guidesFor, pagesByPath, sectionByName } from '../bus-guides.js';
import { thumbs, playVideo, openBusPage } from '../bus-reader.js';
import { resolvePlace, resolveCodes, openOnMap, frenchWiki } from '../leg-guide.js';
import { worldData } from '../mapdata.js';
import { miniMap } from '../minimap.js';

const WIKI_FR = (q) => `https://wiki-fr.guildwars2.com/index.php?search=${encodeURIComponent(q)}`;
const WIKI_EN = (q) => `https://wiki.guildwars2.com/index.php?search=${encodeURIComponent(q)}`;
const BUS = 'https://www.lebusmagique.fr';
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const stripTags = (s) => String(s || '').replace(/<[^>]*>/g, '');
const L = () => (getLang() === 'en' ? 'en' : 'fr');
const CODE_RE = /\[&[A-Za-z0-9+/=]{4,}\]/g;

/** Chemin d'une page du Bus Magique (www) d'après le lien d'un succès, ou null. */
function busPath(guide) {
  if (!guide) return null;
  try { const u = new URL(busUrl(guide)); return u.hostname === 'www.lebusmagique.fr' ? decodeURI(u.pathname) : null; } catch { return null; }
}

export async function mount(root) {
  let region = REGION_BY_ID[state.get('mstRegion')] ? state.get('mstRegion') : 'Tyria';
  let query = '';
  let hideDone = !!state.get('mstHideDone');
  const openIds = new Set();
  const guideCache = new Map(); // id succès → Promise<html du guide>

  root.innerHTML = `
    <p class="muted" style="margin:0 0 12px">${esc(t('mst.intro'))}</p>
    <div class="mst-regions" id="ms-regions"></div>
    <div class="card mst-head" id="ms-head"></div>
    <details class="card mst-howto" id="ms-howto" ${state.get('mstHowtoOpen') === false ? '' : 'open'}></details>
    <div class="row" style="margin:12px 0">
      <input class="input" id="ms-q" type="search" placeholder="${esc(t('mst.search'))}" style="flex:1;min-width:200px" autocomplete="off">
      <label class="small" id="ms-hide-wrap" hidden><input type="checkbox" id="ms-hide" ${hideDone ? 'checked' : ''}> ${esc(t('mst.hideDone'))}</label>
    </div>
    <div id="ms-list">${loading()}</div>`;

  // ---------------- progression du compte (facultative)
  const withKey = has('progression');
  let progress = new Map();   // id succès → { done, current, max }
  let totals = new Map();     // région → { earned, spent }
  let trackLevels = null;     // id ligne → niveau atteint (0 = premier niveau débloqué)
  if (withKey) {
    root.querySelector('#ms-hide-wrap').hidden = false;
    try {
      const [prog, pts] = await Promise.all([
        api.account('/v2/account/achievements', { lang: false }),
        api.account('/v2/account/mastery/points', { lang: false }).catch(() => null),
      ]);
      progress = new Map(prog.map((p) => [p.id, p]));
      (pts?.totals || []).forEach((x) => totals.set(x.region, x));
    } catch (e) { console.warn('Progression indisponible', e); }
  }
  const isDone = (id) => !!progress.get(id)?.done;

  // Catégories (pour classer les succès non référencés par le Bus Magique)
  let catOf = new Map();
  api.get('/v2/achievements/categories', { params: { ids: 'all' } }).then((cats) => {
    catOf = new Map();
    cats.forEach((c) => (c.achievements || []).forEach((a) => catOf.set(typeof a === 'object' ? a.id : a, c)));
    if (regionData) renderList();
  }).catch(() => {});

  let regionData = null; // { defs: Map, …MASTERY_ACHIEVEMENTS[region] }

  // ---------------- rendu
  function renderRegions() {
    root.querySelector('#ms-regions').innerHTML = MASTERY_REGIONS.map((r) => {
      const d = MASTERY_ACHIEVEMENTS[r.id];
      const ids = allIds(d);
      const done = withKey ? ids.filter(isDone).length : null;
      return `<button class="mst-region ${r.id === region ? 'on' : ''}" data-region="${r.id}" style="--rc:${r.color}">
        <img src="${masteryIcon(r.id)}" alt=""><span><b>${esc(tr(r.name))}</b>
        <small>${done !== null ? `${done}/` : ''}${ids.length}</small></span></button>`;
    }).join('');
  }

  function renderHead() {
    const r = REGION_BY_ID[region];
    const ids = allIds(MASTERY_ACHIEVEMENTS[region]);
    const done = ids.filter(isDone).length;
    const tot = totals.get(region);
    root.querySelector('#ms-head').innerHTML = `
      <div class="row" style="gap:14px;align-items:center">
        <img src="${masteryIcon(region)}" alt="" width="44" height="44">
        <div style="flex:1;min-width:0">
          <h2 style="margin:0">${esc(tr(r.name))}${tr(r.name) !== r.exp ? ` <span class="muted small">${esc(r.exp)}</span>` : ''}</h2>
          <div class="small muted">${esc(t('mst.achievements', { n: ids.length }))} · ${esc(t('mst.required', { n: r.need }))}
            · <a href="${busUrl(r.bus)}" target="_blank" rel="noopener">${esc(t('mst.busList'))}</a></div>
        </div>
        ${withKey ? `<div class="mst-kpi"><div class="l">${esc(t('mst.done'))}</div><div class="v">${done}<small>/${ids.length}</small></div></div>
          ${tot ? `<div class="mst-kpi"><div class="l">${esc(t('mst.earned'))}</div><div class="v">${tot.earned}<small> · ${tot.spent} ${esc(t('mst.spent'))}</small></div></div>` : ''}`
        : `<div class="small muted" style="max-width:260px">${esc(t('mst.noKey'))}</div>`}
      </div>
      ${withKey ? `<div class="progress" style="margin-top:10px;--rc:${r.color}"><div style="width:${ids.length ? (done / ids.length) * 100 : 0}%;background:${r.color}"></div></div>` : ''}`;
    renderHowto();
  }

  // ---------------- « Comment s'y prendre » (v0.92)
  const ul = (arr) => (arr?.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
  function renderHowto() {
    const el = root.querySelector('#ms-howto');
    const r = REGION_BY_ID[region];
    const g = REGION_GUIDES[region];
    if (!g) { el.hidden = true; return; }
    el.hidden = false;
    const l = L();
    const ids = allIds(MASTERY_ACHIEVEMENTS[region]);
    const pages = [...g.pages, ...COMMON_PAGES];
    el.innerHTML = `<summary><b>📘 ${esc(t('mst.howto'))}</b> <span class="small muted">— ${esc(t('mst.howtoSub'))}</span></summary>
      <div class="mst-howto-body">
        <div class="mst-howto-grid">
          <div>
            <h4>${esc(t('mst.h.points'))}</h4>
            <p class="small">${esc(t('mst.h.pointsTxt', { avail: g.available, need: r.need, spare: Math.max(0, g.available - r.need), n: ids.length }))}</p>
            <h4>${esc(t('mst.h.unlock'))}</h4>${ul(g.unlock[l])}
            <h4>${esc(t('mst.h.order'))}</h4>${ul(g.order[l])}
          </div>
          <div>
            <h4>${esc(t('mst.h.xp'))}</h4>${ul([...g.xp[l], ...XP_BOOSTS[l]])}
          </div>
        </div>
        <h4>${esc(t('mst.h.tracks'))}</h4>
        <div id="ms-tracks">${loading(t('mst.h.tracksLoading'))}</div>
        <h4>${esc(t('mst.h.pages'))}</h4>
        <div class="row mst-pages">${pages.map((p) => `<button type="button" class="btn small" data-buspage="${esc(BUS + p.p)}">📖 ${esc(p.t[l])}</button>`).join('')}</div>
        <p class="small muted">${esc(t('mst.h.src'))}</p>
      </div>`;
    if (el.open) fillTracks();
  }

  let tracksP = null;
  async function fillTracks() {
    const box = root.querySelector('#ms-tracks');
    if (!box) return;
    const want = region;
    const g = REGION_GUIDES[region];
    const l = L();
    tracksP ||= Promise.all([
      api.get('/v2/masteries', { params: { ids: 'all' } }),
      withKey ? api.account('/v2/account/masteries', { lang: false }).catch(() => null) : Promise.resolve(null),
    ]);
    let list = null;
    try {
      const [all, acc] = await tracksP;
      if (acc) trackLevels = new Map(acc.map((x) => [x.id, x.level ?? 0]));
      list = all.filter((m) => m.region === want).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    } catch (e) { tracksP = null; console.warn('Maîtrises (API)', e); }
    if (want !== region || !box.isConnected) return;
    if (!list?.length) {
      // Repli hors ligne : résumé rédigé pour l'appli
      box.innerHTML = `<p class="small muted">${esc(t('mst.h.tracksOff'))}</p><ul class="mst-tracks-off">${Object.values(g.tracks).map((x) => `<li><b>${esc(x.n[l])}</b> — ${esc(x[l])}</li>`).join('')}</ul>`;
      return;
    }
    const sum = list.reduce((s, m) => s + m.levels.reduce((a, v) => a + (v.point_cost || 0), 0), 0);
    box.innerHTML = `<p class="small muted">${esc(t('mst.h.total', { n: sum }))}</p>` + list.map((m) => {
      const pts = m.levels.reduce((a, v) => a + (v.point_cost || 0), 0);
      const got = trackLevels ? (trackLevels.has(m.id) ? trackLevels.get(m.id) + 1 : 0) : null;
      const note = g.tracks[m.id]?.[l];
      return `<details class="mst-track">
        <summary>${m.levels[0]?.icon ? `<img src="${esc(m.levels[0].icon)}" alt="" width="24" height="24" loading="lazy">` : ''}
          <b>${esc(m.name)}</b> <span class="small muted">${esc(t('mst.h.pts', { n: pts }))}${got !== null ? ` · ${esc(t('mst.h.levels', { a: got, b: m.levels.length }))}` : ''}</span>
          ${note ? `<span class="small mst-track-note">${esc(note)}</span>` : ''}</summary>
        ${m.requirement ? `<p class="small"><b>${esc(t('mst.h.reqLine'))}</b> ${esc(stripTags(m.requirement))}</p>` : ''}
        <table class="data mst-levels"><tbody>${m.levels.map((v, i) => `<tr class="${got !== null && i < got ? 'ok' : ''}">
          <td>${v.icon ? `<img src="${esc(v.icon)}" alt="" width="22" height="22" loading="lazy">` : ''}</td>
          <td><b>${esc(v.name)}</b>${v.description ? `<div class="small muted">${esc(stripTags(v.description))}</div>` : ''}${v.instruction ? `<div class="small">${esc(stripTags(v.instruction))}</div>` : ''}</td>
          <td class="num">${esc(t('mst.h.pts', { n: v.point_cost }))}</td>
          <td class="num small muted" title="${esc(t('mst.h.xpCol'))}">${fmtNumber(v.exp_cost, l)} XP</td></tr>`).join('')}</tbody></table>
      </details>`;
    }).join('');
  }

  function rowHtml(item) {
    const d = regionData.defs.get(item.id);
    const name = d?.name || `#${item.id}`;
    const p = progress.get(item.id);
    const done = !!p?.done;
    const max = p?.max ?? d?.tiers?.at(-1)?.count ?? 0;
    const cur = done ? max : (p?.current ?? 0);
    const open = openIds.has(item.id);
    return `<div class="mst-ach ${done ? 'done' : ''} ${open ? 'open' : ''}" data-ach="${item.id}">
      <button class="mst-row" data-toggle="${item.id}" aria-expanded="${open}">
        ${withKey ? `<span class="check ${done ? 'on' : ''}">${done ? '✓' : ''}</span>` : `<img class="mst-mini" src="${masteryIcon(region)}" alt="">`}
        <span class="mst-name"><b>${esc(name)}</b>${d?.requirement ? `<span class="small muted">${esc(stripTags(d.requirement).replace(/\s+/g, ' ').slice(0, 160))}</span>` : ''}</span>
        ${withKey && max > 1 && !done ? `<span class="mst-prog"><span class="progress"><span style="width:${(cur / max) * 100}%"></span></span><small>${cur}/${max}</small></span>` : ''}
        <span class="mst-chev">${open ? '▾' : '▸'}</span>
      </button>
      ${star({ k: 'masteries', id: item.id, n: name, s: tr(REGION_BY_ID[region].name), i: masteryIcon(region), r: region })}
      ${open ? guideHtml(item, d, p) : ''}
    </div>`;
  }

  function guideHtml(item, d, p) {
    const bits = d?.bits || [];
    const doneBits = new Set(p?.bits || []);
    const bitName = (b) => {
      if (b.type === 'Text') return b.text || '';
      const ref = regionData.refs.get(`${b.type}:${b.id}`);
      return ref?.name || `${b.type} #${b.id}`;
    };
    const bitsHtml = bits.length ? `<div class="mst-bits"><div class="small muted">${esc(t('mst.objectives'))} (${bits.length})</div><ul>${
      bits.map((b, i) => `<li class="${doneBits.has(i) || p?.done ? 'ok' : ''}">${esc(bitName(b))}</li>`).join('')}</ul></div>` : '';
    const nameFr = regionData.fr.get(item.id)?.name || d?.name || '';
    const nameEn = regionData.en.get(item.id)?.name || nameFr;
    return `<div class="mst-guide">
      ${d?.description ? `<p>${esc(stripTags(d.description))}</p>` : ''}
      ${d?.requirement ? `<p class="small"><b>${esc(stripTags(d.requirement))}</b></p>` : ''}
      ${bitsHtml}
      ${d?.tiers?.length > 1 ? `<div class="small muted">${esc(t('mst.tiers'))} : ${d.tiers.map((x) => x.count).join(' · ')}</div>` : ''}
      <div class="row mst-links">
        ${item.guide ? `<a class="btn ${getLang() === 'en' ? '' : 'primary'}" href="${esc(busUrl(item.guide))}" target="_blank" rel="noopener">📘 ${esc(t('mst.guideBus'))}</a>` : ''}
        <a class="btn" href="${esc(WIKI_FR(nameFr))}" target="_blank" rel="noopener">${esc(t('mst.wikiFr'))}</a>
        <a class="btn ${getLang() === 'en' ? 'primary' : ''}" href="${esc(WIKI_EN(nameEn))}" target="_blank" rel="noopener">${esc(t('mst.wikiEn'))}</a>
        <span class="small muted">ID ${item.id}</span>
      </div>
      <div class="mst-loc" id="ms-loc-${item.id}" hidden></div>
      <div class="ach-guide mst-bm" id="ms-g-${item.id}">${loading(t('ach.guideLoading'))}</div>
    </div>`;
  }

  // ---------------- guide d'un point (v0.92), chargé à l'ouverture
  const srcLabel = (s) => ({ bus: t('ach.src.lbm'), wikifr: t('ach.src.wikifr'), wikien: t('ach.src.wikien'), api: t('ach.src.api'), app: t('mst.g.app') }[s] || s);
  const videoGrid = (vs) => (vs.length ? `<h4>${esc(t('ach.pageVideos'))}</h4><div class="ach-videos">${vs.map((v) => `<button type="button" class="ach-video" data-video="${esc(v)}">${A.videoThumb(v) ? `<img src="${esc(A.videoThumb(v))}" alt="" loading="lazy">` : '<span class="ach-video-ph">▶</span>'}<span class="gw3-play" aria-hidden="true"></span></button>`).join('')}</div>` : '');

  /** Passage d'une page intégrée → HTML du guide (source, boutons, texte, introduction, autres pages). */
  function busHtml(page, sec, others = [], byName = false) {
    const url = BUS + page.p;
    const body = thumbs(`<div class="bm-part">${sec.part}</div>${sec.context ? `<div class="bm-context">${sec.contextTitle ? `<h4>${esc(sec.contextTitle)}</h4>` : ''}${sec.context}</div>` : ''}`);
    return `<div class="row ach-guide-head"><h4 style="margin:0;flex:1">${esc(t('ach.guide'))}</h4>
        <button type="button" class="btn small" data-buspage="${esc(url)}">📖 ${esc(t('mst.g.read'))}</button>
        <a class="btn small" href="${esc(url)}" target="_blank" rel="noopener">🌐 ${esc(t('mst.g.site'))}</a></div>
      <div class="ach-guide-body bm-guide">${body}</div>
      ${sec.intro ? `<details class="bm-intro"><summary>${esc(t('ach.busIntro'))}</summary><div class="ach-guide-body bm-guide">${thumbs(sec.intro)}</div></details>` : ''}
      ${others.length ? `<p class="small muted">${esc(t('mst.g.others'))} ${others.map((o) => `<button type="button" class="linkish" data-buspage="${esc(BUS + o.p)}">${esc(o.t)}</button>`).join(' · ')}</p>` : ''}
      <p class="small muted">${esc(t('ach.busBundled'))}${byName ? ` ${esc(t('mst.g.byName'))}` : ''}</p>
      ${getLang() === 'en' ? `<p class="notice small">${esc(t('ach.frOnly'))}</p>` : ''}`;
  }

  /** Guide rédigé pour l'appli : {a:ID} → nom du succès (API, langue de l'appli). */
  async function customHtml(c) {
    const l = L();
    const steps = c.steps[l] || c.steps.fr;
    const refIds = uniq(steps.join(' ').match(/\{a:(\d+)\}/g)?.map((m) => Number(m.slice(3, -1))) || []);
    const names = refIds.length ? await api.getMany('/v2/achievements', refIds).catch(() => new Map()) : new Map();
    const q = l === 'en' ? ['“', '”'] : ['« ', ' »'];
    const fill = (s) => esc(s).replace(/\{a:(\d+)\}/g, (m, id) => `<b>${q[0]}${esc(names.get(Number(id))?.name || regionData?.defs.get(Number(id))?.name || `#${id}`)}${q[1]}</b>`);
    return `<div class="row ach-guide-head"><h4 style="margin:0;flex:1">${esc(t('ach.guide'))}</h4>
        <span class="small muted">${esc(t('ach.source'))} : ${esc(t('mst.g.app'))}</span></div>
      <div class="ach-guide-body bm-guide"><ol class="mst-steps">${steps.map((s) => `<li>${fill(s)}</li>`).join('')}</ol></div>
      <p class="small muted">${esc(t('mst.g.appNote'))}</p>
      <ul class="small mst-srcs">${c.src.map((s) => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join('')}</ul>`;
  }

  async function pointGuide(item) {
    const id = item.id;
    // 1. guide rédigé pour l'appli (le Bus n'a pas encore de page intégrée)
    if (CUSTOM_GUIDES[id]) return customHtml(CUSTOM_GUIDES[id]);
    const pref = busPath(item.guide);
    // en anglais : le wiki officiel anglais d'abord, les pages du Bus (en français) seulement en repli
    if (getLang() === 'en') {
      const def = regionData.defs.get(id) || { id, name: regionData.en.get(id)?.name || '' };
      const g = await A.guideFor(def, pref ? [{ p: pref, t: '' }] : []).catch(() => null);
      if (g && (g.source === 'wikien' || g.source === 'tc')) return liveHtml(g, def);
    }
    // 2. pages intégrées où le succès est repéré : la page du guide d'abord si elle en parle assez
    const list = await guidesFor(id, { detail: true }).catch(() => []);
    if (list.length) {
      const p0 = list.find((x) => x.page.p === pref && !x.sec.summary && x.sec.length >= 120);
      const best = p0 || [...list].sort((a, b) => (a.sec.summary - b.sec.summary) || b.sec.length - a.sec.length)[0];
      if (best.sec.length >= 60 || best.sec.context) return busHtml(best.page, best.sec, list.filter((x) => x !== best).map((x) => ({ p: x.page.p, t: x.page.t })));
    }
    // 3. pages intégrées de la région : titre au nom du succès
    const names = uniq([regionData.fr.get(id)?.name, regionData.defs.get(id)?.name, regionData.en.get(id)?.name].filter(Boolean));
    const pages = await pagesByPath(uniq([pref, ...(REGION_GUIDES[region]?.insightPages || [])].filter(Boolean))).catch(() => []);
    for (const pg of pages) for (const n of names) {
      const sec = sectionByName(pg, n);
      if (sec && sec.length >= 40) return busHtml(pg, sec, [], true);
    }
    // 4. lecture en direct (Bus, wiki FR, wiki EN) ou description de l'API
    const def = regionData.defs.get(id) || { id, name: names[0] || '' };
    const g = await A.guideFor(def, pref ? [{ p: pref, t: '' }] : []).catch(() => ({ source: 'api', html: '', videos: [], pageVideos: [] }));
    return liveHtml(g, def);
  }

  /** Guide lu par A.guideFor (Bus en direct, wikis, API) → HTML. */
  async function liveHtml(g, def) {
    const videos = uniq([...(g.videos || []), ...(g.videos?.length ? [] : g.pageVideos || [])]);
    // v0.92 — en français, un texte du seul wiki anglais vient replié, après la description de l'API
    const enOnly = g.source === 'wikien' && getLang() !== 'en';
    const enHtml = enOnly && g.html ? await frenchWiki(g.html).catch(() => g.html) : '';
    return `<div class="row ach-guide-head"><h4 style="margin:0;flex:1">${esc(t('ach.guide'))}</h4>
        <span class="small muted">${esc(t('ach.source'))} : ${g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(srcLabel(g.source))}${g.title ? ` — ${esc(g.title)}` : ''}</a>` : esc(srcLabel(g.source))}</span>
        ${g.bundled && g.url ? `<button type="button" class="btn small" data-buspage="${esc(g.url)}">📖 ${esc(t('mst.g.read'))}</button>` : ''}</div>
      ${g.html && enOnly ? `<p class="small">${esc(stripTags(def.description))} ${esc(stripTags(def.requirement))}</p><details class="lgx-wiki-more"><summary>🌐 ${esc(t('lgx.wiki.en'))}</summary><div class="ach-guide-body">${enHtml}</div></details>` : g.html ? `<div class="ach-guide-body bm-guide">${g.html}</div>` : `<p class="small muted">${esc(t('ach.noGuide'))}</p>`}
      ${g.byTitle ? `<p class="small muted">${esc(t('ach.busByTitle'))}</p>` : ''}
      ${g.intro ? `<details class="bm-intro"><summary>${esc(t('ach.busIntro'))}</summary><div class="ach-guide-body bm-guide">${g.intro}</div></details>` : ''}
      ${g.bundled ? `<p class="small muted">${esc(t('ach.busBundled'))}</p>` : ''}
      ${g.frOnly ? `<p class="notice small">${esc(t('ach.frOnly'))}</p>` : ''}
      ${videoGrid(videos)}`;
  }

  /** Codes [&…] du texte d'un guide → boutons « copier » (hors liens et boutons). */
  function linkCodes(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.includes('[&') && !n.parentElement.closest('a,button,code') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const frag = document.createDocumentFragment();
      let last = 0;
      n.nodeValue.replace(CODE_RE, (m, at) => {
        frag.append(n.nodeValue.slice(last, at));
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'lgx-wp mst-code'; b.dataset.copy = m; b.title = t('mst.loc.copy');
        b.innerHTML = `⛳ <code>${esc(m)}</code>`;
        frag.append(b);
        last = at + m.length;
        return m;
      });
      frag.append(n.nodeValue.slice(last));
      n.replaceWith(frag);
    });
  }

  /** Point (x, y) dans un polygone (bornes d'un secteur de l'API). */
  const inPoly = ([x, y], poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  /** Point de maîtrise de la région situé dans le secteur (données de la carte), s'il n'y en a qu'un. */
  async function masteryPointIn(mapId, sectorId) {
    const w = await worldData().catch(() => null);
    for (const r of Object.values(w?.floor?.regions || {})) {
      const m = r.maps?.[mapId];
      if (!m) continue;
      const bounds = m.sectors?.[sectorId]?.bounds;
      if (!bounds) return null;
      const pts = (m.mastery_points || []).filter((mp) => Array.isArray(mp.coord) && mp.region === region && inPoly(mp.coord, bounds));
      return pts.length === 1 ? pts[0].coord : null;
    }
    return null;
  }

  /** Localisation d'une source de connaissance (nom « Connaissance de … : … » / « … Insight: … ») et lieux cités. */
  async function fillPlace(id, gEl) {
    const box = root.querySelector(`#ms-loc-${id}`);
    if (!box) return;
    const names = [regionData.defs.get(id)?.name, regionData.fr.get(id)?.name, regionData.en.get(id)?.name].filter(Boolean);
    let where = null;
    for (const n of names) {
      const m = n.match(/^Connaissance (?:de la |de l['’]|du |des |de |d['’])(.+?)\s*:\s*(.+)$/i) || n.match(/^(.+?) Insight:\s*(.+)$/);
      if (m) { where = { map: m[1].trim(), place: m[2].trim() }; break; }
    }
    const codes = uniq([...(gEl?.textContent || '').matchAll(CODE_RE)].map((m) => m[0]));
    if (!where && !codes.length) return;
    box.hidden = false;
    box.innerHTML = `<h4>📍 ${esc(t('mst.loc'))}</h4>${loading(t('mst.loc.search'))}`;
    const [p, pts] = await Promise.all([
      where ? resolvePlace(`${where.place} (${where.map})`).catch(() => null) : null,
      codes.length ? resolveCodes(codes.slice(0, 8)).catch(() => []) : [],
    ]);
    if (!box.isConnected) return;
    const marks = [];
    let html = '';
    let focus = null, rect = null;
    if (p) {
      const mp = p.sector ? await masteryPointIn(p.map.id, p.sector.id) : null;
      const at = mp || p.coord;
      focus = { map: p.map.id, coord: at, poi: p.sector ? p.wp?.id || null : null };
      rect = p.map.rect;
      if (p.sector || mp) marks.push({ x: at[0], y: at[1], kind: 'place', label: where.place });
      if (p.sector && p.wp) marks.push({ x: p.wp.coord[0], y: p.wp.coord[1], kind: 'wp', label: p.wp.name });
      html += `<div class="lgx-place"><span>${esc(t('mst.loc.map'))} : <b>${esc(p.map.name)}</b></span>
        ${p.sector ? `<span>${esc(t('mst.loc.sector'))} : <b>${esc(p.sector.name)}</b></span>` : ''}
        ${p.sector && p.wp ? `<span>${esc(t('mst.loc.wp'))} : <button type="button" class="lgx-wp" data-copy="${esc(p.wp.code)}" title="${esc(t('mst.loc.copy'))}">⛳ ${esc(p.wp.name)} <code>${esc(p.wp.code)}</code></button></span>` : ''}
        <button type="button" class="btn small" data-map='${esc(JSON.stringify(focus))}'>🗺 ${esc(t('mst.loc.show'))}</button></div>`;
    } else if (where) {
      html += `<div class="lgx-place"><span>${esc(t('mst.loc.map'))} : <b>${esc(where.map)}</b></span><span>${esc(where.place)}</span></div>`;
    }
    const cited = pts.filter((x) => !(p?.wp && x.code === p.wp.code));
    if (cited.length) {
      html += `<div class="small muted" style="margin-top:6px">${esc(t('mst.loc.codes'))}</div><div class="lgx-places">${cited.map((x) => `<span class="lgx-place">⛳ <b>${esc(x.name)}</b> <span class="small muted">${esc(x.map.name)}</span>
        <button type="button" class="lgx-wp" data-copy="${esc(x.code)}" title="${esc(t('mst.loc.copy'))}"><code>${esc(x.code)}</code></button>
        <button type="button" class="btn small" data-map='${esc(JSON.stringify({ map: x.map.id, coord: x.coord, poi: null }))}'>🗺 ${esc(t('mst.loc.show'))}</button></span>`).join('')}</div>`;
      if (!marks.length) { cited.slice(0, 4).forEach((x) => marks.push({ x: x.coord[0], y: x.coord[1], kind: 'wp', label: x.name })); focus ||= { map: cited[0].map.id, coord: cited[0].coord, poi: null }; rect ||= cited[0].map.rect; }
    }
    if (!html) { box.hidden = true; return; }
    box.innerHTML = `<h4>📍 ${esc(t('mst.loc'))}</h4>${html}${marks.length ? '<div class="mst-mm"></div>' : ''}`;
    const host = box.querySelector('.mst-mm');
    if (host) {
      const c = [marks.reduce((a, m) => a + m.x, 0) / marks.length, marks.reduce((a, m) => a + m.y, 0) / marks.length];
      try { miniMap(host, { rect: marks.length > 1 || !p?.sector ? rect : null, center: c, marks, onOpen: () => openOnMap(focus) }); } catch (e) { console.warn('mini-carte', e); }
    }
  }

  async function openGuide(item) {
    const id = item.id;
    if (!guideCache.has(id)) {
      const pr = pointGuide(item).catch((e) => { console.warn('Guide', e); guideCache.delete(id); return `<p class="small muted">${esc(t('ach.noGuide'))}</p>`; });
      guideCache.set(id, pr);
    }
    const html = await guideCache.get(id);
    const gEl = root.querySelector(`#ms-g-${id}`);
    if (!gEl || !openIds.has(id)) return;
    gEl.innerHTML = html;
    linkCodes(gEl);
    fillPlace(id, gEl);
  }

  function matches(item) {
    if (hideDone && isDone(item.id) && !openIds.has(item.id)) return false;
    if (!query) return true;
    const d = regionData.defs.get(item.id);
    return norm(`${d?.name} ${d?.requirement} ${d?.description}`).includes(query);
  }

  function renderList() {
    const el = root.querySelector('#ms-list');
    const data = MASTERY_ACHIEVEMENTS[region];
    // Sections du Bus Magique, dans l'ordre de leurs pages
    let html = data.sections.map((sec) => {
      const items = sec.items.filter(matches);
      if (!items.length) return '';
      const done = withKey ? sec.items.filter((i) => isDone(i.id)).length : null;
      return `<section class="card mst-sec"><h3>${esc((getLang() === 'en' && MASTERY_SECTIONS_EN[sec.name]) || sec.name || '—')} <span class="muted small">${done !== null ? `${done}/` : ''}${sec.items.length}</span></h3>
        ${items.map(rowHtml).join('')}</section>`;
    }).join('');
    // Succès restants, regroupés par catégorie de l'API
    const other = data.other.map((id) => ({ id, guide: '' })).filter(matches);
    if (other.length) {
      const byCat = new Map();
      other.forEach((it) => {
        const c = catOf.get(it.id);
        const k = c ? c.name : '—';
        if (!byCat.has(k)) byCat.set(k, { order: c?.order ?? 1e9, items: [] });
        byCat.get(k).items.push(it);
      });
      html += `<h3 class="mst-other-title">${esc(t('mst.other'))}</h3>` + [...byCat.entries()].sort((a, b) => a[1].order - b[1].order)
        .map(([k, v]) => `<section class="card mst-sec"><h3>${esc(k)} <span class="muted small">${v.items.length}</span></h3>${v.items.map(rowHtml).join('')}</section>`).join('');
    }
    el.innerHTML = html || `<div class="notice">${esc(t('common.noResult'))}</div>`;
    openIds.forEach((id) => { const it = findItem(id); if (it) openGuide(it); });
  }

  async function loadRegion() {
    const el = root.querySelector('#ms-list');
    el.innerHTML = loading();
    renderRegions(); renderHead();
    const data = MASTERY_ACHIEVEMENTS[region];
    const ids = allIds(data);
    try {
      // Noms dans la langue de l'application + noms FR / EN pour les recherches sur les wikis
      const other = (code) => (getLang() === code ? Promise.resolve(null) : api.getMany('/v2/achievements', ids, { langCode: code }).catch(() => new Map()));
      const [defs, fr, en] = await Promise.all([api.getMany('/v2/achievements', ids), other('fr'), other('en')]);
      regionData = { defs, fr: fr || defs, en: en || defs, refs: new Map() };
      renderList();
    } catch (e) {
      // Sans l'API, la liste et les guides intégrés restent consultables (noms inconnus)
      console.warn('Succès (API)', e);
      regionData = { defs: new Map(), fr: new Map(), en: new Map(), refs: new Map() };
      renderList();
      el.insertAdjacentHTML('afterbegin', errorBox(e));
    }
  }

  // Noms des objectifs (objets, apparences, miniatures) chargés à l'ouverture d'un guide
  async function loadRefs(id) {
    const bits = regionData.defs.get(id)?.bits || [];
    const want = { Item: '/v2/items', Skin: '/v2/skins', Minipet: '/v2/minis' };
    await Promise.all(Object.entries(want).map(async ([type, path]) => {
      const ids = uniq(bits.filter((b) => b.type === type && !regionData.refs.has(`${type}:${b.id}`)).map((b) => b.id));
      if (!ids.length) return;
      const m = await api.getMany(path, ids).catch(() => new Map());
      m.forEach((v, k) => regionData.refs.set(`${type}:${k}`, v));
    }));
  }

  // ---------------- interactions
  root.querySelector('#ms-regions').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-region]');
    if (!b || b.dataset.region === region) return;
    region = b.dataset.region; state.set('mstRegion', region); openIds.clear();
    loadRegion();
  });
  const howto = root.querySelector('#ms-howto');
  howto.addEventListener('toggle', () => { state.set('mstHowtoOpen', howto.open); if (howto.open) fillTracks(); });
  // Boutons communs aux guides et au bloc « Comment s'y prendre » : page intégrée, vidéo, code, carte
  root.addEventListener('click', (ev) => {
    const bp = ev.target.closest('[data-buspage]');
    if (bp) { ev.preventDefault(); openBusPage(bp.dataset.buspage); return; }
    const v = ev.target.closest('[data-video]');
    if (v && root.contains(v)) { ev.preventDefault(); playVideo(v.dataset.video); return; }
    const cp = ev.target.closest('[data-copy]');
    if (cp) { ev.preventDefault(); copyWithToast(cp.dataset.copy); return; }
    const mp = ev.target.closest('[data-map]');
    if (mp) { ev.preventDefault(); try { openOnMap(JSON.parse(mp.dataset.map)); } catch { /* rien */ } }
  });
  root.querySelector('#ms-list').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-toggle]');
    if (!b) return;
    const id = Number(b.dataset.toggle);
    if (openIds.has(id)) openIds.delete(id); else { openIds.add(id); await loadRefs(id); }
    const card = root.querySelector(`[data-ach="${id}"]`);
    const item = findItem(id);
    if (card && item) { card.outerHTML = rowHtml(item); if (openIds.has(id)) openGuide(item); }
  });
  root.querySelector('#ms-q').addEventListener('input', debounce((ev) => { query = norm(ev.target.value.trim()); if (regionData) renderList(); }, 150));
  root.querySelector('#ms-hide')?.addEventListener('change', (ev) => { hideDone = ev.target.checked; state.set('mstHideDone', hideDone); renderList(); });

  function findItem(id) {
    const data = MASTERY_ACHIEVEMENTS[region];
    for (const s of data.sections) { const it = s.items.find((i) => i.id === id); if (it) return it; }
    return data.other.includes(id) ? { id, guide: '' } : null;
  }

  // v0.98 — arrivée depuis les Favoris : le succès demandé est déjà ouvert
  const want = Number(takeGo('masteries')) || 0;
  if (want) openIds.add(want);
  await loadRegion();
  if (want && findItem(want)) {
    await loadRefs(want); renderList();
    root.querySelector(`[data-ach="${want}"]`)?.scrollIntoView({ block: 'center' });
  }
}

function allIds(d) { return [...d.sections.flatMap((s) => s.items.map((i) => i.id)), ...d.other]; }
