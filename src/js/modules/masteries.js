// Points de maîtrise : tous les succès qui rapportent un point de maîtrise, par région, avec leur guide.
// - liste des succès : officielle (récompense « Mastery » de /v2/achievements), voir data/masteries.js ;
// - noms, descriptions, objectifs : /v2/achievements dans la langue de l'application ;
// - guides : pages du Bus Magique référencées pour chaque succès, + recherche sur les wikis officiels ;
// - progression du compte (clé API, permission « progression ») : /v2/account/achievements et
//   /v2/account/mastery/points (points gagnés / dépensés par région).

import * as api from '../api.js';
import * as state from '../state.js';
import { t, tr, getLang } from '../i18n.js';
import { esc, debounce, uniq } from '../util.js';
import { loading, errorBox } from '../ui.js';
import { has } from '../session.js';
import { MASTERY_REGIONS, REGION_BY_ID, MASTERY_ACHIEVEMENTS, masteryIcon, busUrl } from '../data/masteries.js';

const WIKI_FR = (q) => `https://wiki-fr.guildwars2.com/index.php?search=${encodeURIComponent(q)}`;
const WIKI_EN = (q) => `https://wiki.guildwars2.com/index.php?search=${encodeURIComponent(q)}`;
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const stripTags = (s) => String(s || '').replace(/<[^>]*>/g, '');

export async function mount(root) {
  let region = REGION_BY_ID[state.get('mstRegion')] ? state.get('mstRegion') : 'Tyria';
  let query = '';
  let hideDone = !!state.get('mstHideDone');
  const openIds = new Set();

  root.innerHTML = `
    <p class="muted" style="margin:0 0 12px">${esc(t('mst.intro'))}</p>
    <div class="mst-regions" id="ms-regions"></div>
    <div class="card mst-head" id="ms-head"></div>
    <div class="row" style="margin:12px 0">
      <input class="input" id="ms-q" type="search" placeholder="${esc(t('mst.search'))}" style="flex:1;min-width:200px" autocomplete="off">
      <label class="small" id="ms-hide-wrap" hidden><input type="checkbox" id="ms-hide" ${hideDone ? 'checked' : ''}> ${esc(t('mst.hideDone'))}</label>
    </div>
    <div id="ms-list">${loading()}</div>`;

  // ---------------- progression du compte (facultative)
  const withKey = has('progression');
  let progress = new Map();   // id succès → { done, current, max }
  let totals = new Map();     // région → { earned, spent }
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
        ${item.guide ? `<a class="btn primary" href="${esc(busUrl(item.guide))}" target="_blank" rel="noopener">📘 ${esc(t('mst.guideBus'))}</a>` : ''}
        <a class="btn" href="${esc(WIKI_FR(nameFr))}" target="_blank" rel="noopener">${esc(t('mst.wikiFr'))}</a>
        <a class="btn" href="${esc(WIKI_EN(nameEn))}" target="_blank" rel="noopener">${esc(t('mst.wikiEn'))}</a>
        <span class="small muted">ID ${item.id}</span>
      </div>
    </div>`;
  }

  function matches(item) {
    if (hideDone && isDone(item.id)) return false;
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
      return `<section class="card mst-sec"><h3>${esc(sec.name || '—')} <span class="muted small">${done !== null ? `${done}/` : ''}${sec.items.length}</span></h3>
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
    } catch (e) { el.innerHTML = errorBox(e); }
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
  root.querySelector('#ms-list').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-toggle]');
    if (!b) return;
    const id = Number(b.dataset.toggle);
    if (openIds.has(id)) openIds.delete(id); else { openIds.add(id); await loadRefs(id); }
    const card = root.querySelector(`[data-ach="${id}"]`);
    const item = findItem(id);
    if (card && item) card.outerHTML = rowHtml(item);
  });
  root.querySelector('#ms-q').addEventListener('input', debounce((ev) => { query = norm(ev.target.value.trim()); if (regionData) renderList(); }, 150));
  root.querySelector('#ms-hide')?.addEventListener('change', (ev) => { hideDone = ev.target.checked; state.set('mstHideDone', hideDone); renderList(); });

  function findItem(id) {
    const data = MASTERY_ACHIEVEMENTS[region];
    for (const s of data.sections) { const it = s.items.find((i) => i.id === id); if (it) return it; }
    return data.other.includes(id) ? { id, guide: '' } : null;
  }

  await loadRegion();
}

function allIds(d) { return [...d.sections.flatMap((s) => s.items.map((i) => i.id)), ...d.other]; }
