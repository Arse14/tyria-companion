// Guild Wars 1 — Héros (BLD-04) : répertoire des 31 héros, guide d'obtention,
// checklist des armures de prestige et de la « Fraternité » du Panthéon des Hauts Faits.
// Suivi manuel (Guild Wars 1 n'a pas d'API de compte), enregistré sur ce PC.

import { star, takeGo } from '../favs.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc } from '../util.js';
import { PROFESSIONS, profIcon } from '../gw1/constants.js';
import { HEROES, ARMOR_SETS, ARMOR_BY_GROUP, CAMPAIGN_LABEL } from '../gw1/heroes.js';

const GROUPS = [
  { id: 'nf', match: (h) => ['nf', 'fnf', 'pnf'].includes(h.camp) },
  { id: 'eotn', match: (h) => h.camp === 'eotn' },
  { id: 'other', match: (h) => !['nf', 'fnf', 'pnf', 'eotn'].includes(h.camp) },
];
const gwikiUrl = (h) => `https://www.gwiki.fr/wiki/${encodeURIComponent((h.key === 'gwen' ? 'Gwen (Héros)' : h.fr).replace(/ /g, '_'))}`;
const gwwUrl = (h) => `https://wiki.guildwars.com/wiki/${encodeURIComponent(h.en.replace(/ /g, '_'))}`;

export async function mount(root) {
  const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[getLang() === 'en' ? 'en' : 'fr']);
  const prog = () => state.get('gw1Heroes') || {};
  const setProg = (key, field, val) => {
    const p = { ...prog() }; p[key] = { ...(p[key] || {}), [field]: val };
    if (field === 'got' && !val) p[key] = {}; // un héros non recruté n'a pas d'armure
    if (field !== 'got' && val) p[key].got = true;
    state.set('gw1Heroes', p);
  };
  const f = { group: 'all', prof: -1, hideDone: false };
  let open = takeGo('gw1-heroes');

  // Un héros peut rejoindre la Fraternité du Panthéon une fois recruté et son armure changée (M.O.X. : dès le recrutement)
  const monumentReady = (h, p) => !h.noMonument && p.got && (h.key === 'mox' || p.a1 || p.a2);
  const done = (h, p) => p.got && ARMOR_BY_GROUP[h.armor].every((_, i) => p[`a${i + 1}`]);

  root.innerHTML = `
    <div class="kpis" id="h-kpis" style="margin-bottom:12px"></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <div class="chips" id="h-groups"></div>
      <select class="input" id="h-prof" style="width:auto"></select>
      <label class="small"><input type="checkbox" id="h-hide"> ${esc(t('gw1h.hideDone'))}</label>
    </div>
    <div class="gw1-heroes" id="h-list"></div>
    <section class="card" style="margin-top:16px" id="h-armor"></section>
    <p class="small muted" style="margin-top:12px">${esc(t('gw1h.note'))}
      <a href="https://www.gwiki.fr/wiki/H%C3%A9ros" target="_blank" rel="noopener">GWiki</a> ·
      <a href="https://wiki.guildwars.com/wiki/Hero" target="_blank" rel="noopener">Guild Wars Wiki</a></p>`;
  const $ = (s) => root.querySelector(s);

  function renderKpis() {
    const p = prog();
    const got = HEROES.filter((h) => p[h.key]?.got).length;
    const armorTotal = HEROES.reduce((a, h) => a + ARMOR_BY_GROUP[h.armor].length, 0);
    const armorDone = HEROES.reduce((a, h) => a + ARMOR_BY_GROUP[h.armor].filter((_, i) => p[h.key]?.[`a${i + 1}`]).length, 0);
    const eligible = HEROES.filter((h) => !h.noMonument);
    const ready = eligible.filter((h) => monumentReady(h, p[h.key] || {})).length;
    $('#h-kpis').innerHTML = `
      <div class="card kpi"><div class="l">${esc(t('gw1h.recruited'))}</div><div class="v">${got}<small class="muted"> / ${HEROES.length}</small></div></div>
      <div class="card kpi"><div class="l">${esc(t('gw1h.armors'))}</div><div class="v">${armorDone}<small class="muted"> / ${armorTotal}</small></div></div>
      <div class="card kpi"><div class="l">${esc(t('gw1h.fellowship'))}</div><div class="v">${ready}<small class="muted"> / ${eligible.length}</small></div></div>`;
  }
  function renderFilters() {
    $('#h-groups').innerHTML = ['all', ...GROUPS.map((g) => g.id)].map((g) => `<button class="chip ${f.group === g ? 'on' : ''}" data-group="${g}">${esc(t(`gw1h.group.${g}`))}</button>`).join('');
    $('#h-prof').innerHTML = `<option value="-1">${esc(t('gw1.allProfs'))}</option>` + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
      .map((id) => `<option value="${id}" ${f.prof === id ? 'selected' : ''}>${esc(L(PROFESSIONS[id]))}</option>`).join('');
  }

  function card(h) {
    const p = prog()[h.key] || {};
    const prof = PROFESSIONS[h.prof];
    const sets = ARMOR_BY_GROUP[h.armor];
    const isOpen = open === h.key;
    return `<article class="gw1-hero ${p.got ? 'got' : ''} ${isOpen ? 'open' : ''}" style="--pc:${prof.color}">
      <button class="gw1-hero-head" data-open="${h.key}">
        <img src="${profIcon(h.prof)}" alt="">
        <span class="gw1-hero-id"><b>${esc(L(h))}</b><small>${esc(L(prof))} · ${esc(L(CAMPAIGN_LABEL[h.camp]))}</small></span>
        ${h.reforged ? '<span class="gw1-status good">Reforged</span>' : ''}
        ${monumentReady(h, p) ? `<span class="gw1-status great" title="${esc(t('gw1h.fellowship'))}">HoM ✓</span>` : ''}
      </button>
      ${star({ k: 'gw1-heroes', id: h.key, n: L(h), s: `${L(prof)} · ${L(CAMPAIGN_LABEL[h.camp])}`, prof: h.prof })}
      <div class="gw1-hero-checks">
        <label><input type="checkbox" data-k="${h.key}" data-f="got" ${p.got ? 'checked' : ''}> ${esc(t('gw1h.recruitedOne'))}</label>
        ${sets.map((s, i) => `<label title="${esc(L(ARMOR_SETS[s].item))}"><input type="checkbox" data-k="${h.key}" data-f="a${i + 1}" ${p[`a${i + 1}`] ? 'checked' : ''}> ${esc(L(ARMOR_SETS[s].name))}</label>`).join('')}
        ${!sets.length ? `<span class="small muted">${esc(t('gw1h.noArmor'))}</span>` : ''}
      </div>
      ${isOpen ? `<div class="gw1-hero-body">
        <div class="small muted">${esc(t('gw1h.region'))} : ${esc(L(h.region))}</div>
        <p><b>${esc(t('gw1h.how'))}</b> ${esc(L(h.how))}</p>
        ${sets.length ? `<ul class="gw1-armor-list">${sets.map((s) => `<li><b>${esc(L(ARMOR_SETS[s].name))}</b> — ${esc(L(ARMOR_SETS[s].item))}<br><span class="small muted">${esc(L(ARMOR_SETS[s].where))}</span></li>`).join('')}</ul>` : ''}
        ${h.noMonument ? `<div class="small muted">${esc(t('gw1h.noMonument'))}</div>` : ''}
        <div class="row" style="gap:6px;margin-top:6px">
          <a class="btn" href="${gwikiUrl(h)}" target="_blank" rel="noopener">GWiki (FR)</a>
          <a class="btn" href="${gwwUrl(h)}" target="_blank" rel="noopener">Guild Wars Wiki (EN)</a>
        </div></div>` : ''}
    </article>`;
  }

  function renderList() {
    const p = prog();
    const list = HEROES.filter((h) => (f.group === 'all' || GROUPS.find((g) => g.id === f.group).match(h))
      && (f.prof < 0 || h.prof === f.prof) && (!f.hideDone || !done(h, p[h.key] || {})));
    const groups = f.group === 'all' ? GROUPS : GROUPS.filter((g) => g.id === f.group);
    $('#h-list').innerHTML = groups.map((g) => {
      const hs = list.filter(g.match);
      if (!hs.length) return '';
      return `<h3 class="gw1-hgroup">${esc(t(`gw1h.group.${g.id}`))} <span class="muted small">${hs.filter((h) => p[h.key]?.got).length}/${hs.length}</span></h3>
        <div class="gw1-hero-grid">${hs.map(card).join('')}</div>`;
    }).join('') || `<div class="notice">${esc(t('common.noResult'))}</div>`;
  }

  function renderArmorGuide() {
    const heroesOf = (set) => HEROES.filter((h) => ARMOR_BY_GROUP[h.armor].includes(set)).map((h) => L(h));
    $('#h-armor').innerHTML = `<h3>${esc(t('gw1h.armorGuide'))}</h3>
      <p class="small muted">${esc(t('gw1h.armorIntro'))}</p>
      <div style="overflow:auto"><table class="data"><thead><tr><th>${esc(t('gw1h.model'))}</th><th>${esc(t('gw1h.item'))}</th><th>${esc(t('gw1h.where'))}</th><th>${esc(t('gw1h.heroes'))}</th></tr></thead>
      <tbody>${Object.entries(ARMOR_SETS).map(([k, s]) => `<tr><td><b>${esc(L(s.name))}</b></td><td>${esc(L(s.item))}</td><td class="small">${esc(L(s.where))}</td><td class="small">${esc(heroesOf(k).join(', '))}</td></tr>`).join('')}</tbody></table></div>`;
  }

  const renderAll = () => { renderKpis(); renderList(); };
  $('#h-groups').addEventListener('click', (ev) => { const b = ev.target.closest('[data-group]'); if (b) { f.group = b.dataset.group; renderFilters(); renderList(); } });
  $('#h-prof').addEventListener('change', (ev) => { f.prof = Number(ev.target.value); renderList(); });
  $('#h-hide').addEventListener('change', (ev) => { f.hideDone = ev.target.checked; renderList(); });
  $('#h-list').addEventListener('click', (ev) => { const b = ev.target.closest('[data-open]'); if (b) { open = open === b.dataset.open ? null : b.dataset.open; renderList(); } });
  $('#h-list').addEventListener('change', (ev) => {
    const cb = ev.target.closest('[data-k]'); if (!cb) return;
    setProg(cb.dataset.k, cb.dataset.f, cb.checked); renderAll();
  });

  renderFilters(); renderAll(); renderArmorGuide();
  if (open) $('.gw1-hero.open')?.scrollIntoView({ block: 'center' });
}
