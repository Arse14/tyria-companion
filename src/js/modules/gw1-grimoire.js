// Guild Wars 1 — Grimoire (BLD-02) : encyclopédie des compétences filtrable, infobulles au style du jeu.

import { star, takeGo } from '../favs.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, debounce } from '../util.js';
import { loading, errorBox } from '../ui.js';
import { PROFESSIONS, ATTRIBUTES, SKILL_TYPES, CAMPAIGNS, profIcon, skillIcon, attributesOf } from '../gw1/constants.js';
import { loadSkills, norm, skillTooltip, costsHtml, attachSkillHover, hideSkillHover } from '../gw1/skills.js';
import { ELITE_ACQ, PROOF } from '../gw1/elite-acquisition.js';
import { openSub, closeSub } from '../nav-back.js';

const L = (o) => (o ? o[getLang() === 'en' ? 'en' : 'fr'] : '');
const PROF_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0];
const PAGE = 240;

export async function mount(root) {
  root.innerHTML = loading();
  let db;
  try { db = await loadSkills(); } catch (e) { root.innerHTML = errorBox(e); return; }

  const f = {
    prof: state.get('gw1Prof') ?? -1, attr: -1, type: -1, campaign: -1,
    elite: false, pvp: false, q: '', rank: state.get('gw1Rank') ?? null,
  };
  let pinned = Number(takeGo('gw1-skills')) || null, showEn = false, limit = PAGE;
  // Boss porteurs des compétences d'élite (capture, BLD-03)
  let bosses = [];
  fetch('assets/gw1/bosses.json').then((r) => r.json()).then((b) => { bosses = b; renderPin(); }).catch(() => {});

  root.innerHTML = `
    <div class="gw1-prof-bar" id="g-profs"></div>
    <div class="card gw1-filters">
      <input class="input" id="g-q" type="search" placeholder="${esc(t('gw1.search'))}" autocomplete="off">
      <select class="input" id="g-attr"></select>
      <select class="input" id="g-type"></select>
      <select class="input" id="g-camp"></select>
      <label class="small"><input type="checkbox" id="g-elite"> ${esc(t('gw1.eliteOnly'))}</label>
      <label class="small"><input type="checkbox" id="g-pvp"> ${esc(t('gw1.withPvp'))}</label>
      <label class="small gw1-rank">${esc(t('gw1.rank'))} <input type="range" id="g-rank" min="-1" max="20" value="${f.rank ?? -1}"><b id="g-rankv"></b></label>
    </div>
    <div class="gw1-grim">
      <div><div class="small muted" id="g-count" style="margin:4px 2px 8px"></div><div class="gw1-grid" id="g-grid"></div><div id="g-more"></div></div>
      <aside class="gw1-pin card" id="g-pin"></aside>
    </div>
    <p class="small muted" style="margin-top:14px">${esc(t('gw1.dataNote'))}</p>`;

  const $ = (s) => root.querySelector(s);

  function renderProfs() {
    $('#g-profs').innerHTML = [-1, ...PROF_ORDER].map((id) => {
      const p = PROFESSIONS[id];
      return `<button class="gw1-prof ${f.prof === id ? 'on' : ''}" data-prof="${id}" style="--pc:${p?.color || '#c9b98a'}" title="${esc(id < 0 ? t('gw1.allProfs') : L(p))}">
        ${id < 0 ? '<span class="gw1-all">✦</span>' : `<img src="${profIcon(id)}" alt="">`}<span>${esc(id < 0 ? t('gw1.allProfs') : L(p))}</span></button>`;
    }).join('');
  }
  function renderSelects() {
    const attrs = f.prof >= 0 ? [...attributesOf(f.prof), ...(f.prof === 0 ? [102, 103, 104, 105, 106, 107, 108, 109] : [])] : Object.keys(ATTRIBUTES).map(Number);
    if (!attrs.includes(f.attr)) f.attr = -1;
    $('#g-attr').innerHTML = `<option value="-1">${esc(t('gw1.attribute'))} : ${esc(t('gw1.all'))}</option>` +
      attrs.filter((a) => db.list.some((s) => s.attr === a)).map((a) => `<option value="${a}" ${f.attr === a ? 'selected' : ''}>${esc(L(ATTRIBUTES[a]))}</option>`).join('');
    const types = [...new Set(db.list.map((s) => s.type))].sort((a, b) => L(SKILL_TYPES[a]).localeCompare(L(SKILL_TYPES[b])));
    $('#g-type').innerHTML = `<option value="-1">${esc(t('gw1.type'))} : ${esc(t('gw1.all'))}</option>` +
      types.map((x) => `<option value="${x}" ${f.type === x ? 'selected' : ''}>${esc(L(SKILL_TYPES[x]))}</option>`).join('');
    $('#g-camp').innerHTML = `<option value="-1">${esc(t('gw1.campaign'))} : ${esc(t('gw1.all'))}</option>` +
      Object.keys(CAMPAIGNS).map(Number).map((c) => `<option value="${c}" ${f.campaign === c ? 'selected' : ''}>${esc(L(CAMPAIGNS[c]))}</option>`).join('');
  }

  function filtered() {
    const q = norm(f.q.trim());
    return db.list.filter((s) => (f.prof < 0 || s.prof === f.prof)
      && (f.attr < 0 || s.attr === f.attr) && (f.type < 0 || s.type === f.type) && (f.campaign < 0 || s.campaign === f.campaign)
      && (!f.elite || s.elite) && (f.pvp || !s.pvp) && (!q || s.search.includes(q)))
      .sort((a, b) => (a.prof - b.prof) || ((ATTRIBUTES[a.attr]?.prof === 0) - (ATTRIBUTES[b.attr]?.prof === 0)) || (a.attr - b.attr) || a.name.localeCompare(b.name));
  }

  const attrName = (s) => (L(ATTRIBUTES[s.attr]) && s.attr !== 101 ? L(ATTRIBUTES[s.attr]) : L(SKILL_TYPES[s.type]));
  function renderGrid() {
    const list = filtered();
    $('#g-count').textContent = t('gw1.count', { n: list.length });
    $('#g-grid').innerHTML = list.slice(0, limit).map((s) => `
      <button class="gw1-card ${pinned === s.id ? 'on' : ''}" data-skill="${s.id}" style="--pc:${PROFESSIONS[s.prof]?.color}">
        <img class="gw1-skill ${s.elite ? 'elite' : ''}" src="${skillIcon(s.id)}" alt="" loading="lazy">
        <span class="gw1-card-txt"><b>${esc(s.name)}</b><small>${esc(L(ATTRIBUTES[s.attr]) && s.attr !== 101 ? L(ATTRIBUTES[s.attr]) : L(SKILL_TYPES[s.type]))}</small>
        <span class="gw1-costs mini">${costsHtml(s)}</span></span>
      </button>`).join('');
    $('#g-more').innerHTML = list.length > limit ? `<button class="btn" id="g-morebtn" style="margin:12px auto;display:block">+ ${list.length - limit}</button>` : '';
  }
  function renderPin() {
    const s = pinned !== null ? db.byId.get(pinned) : null;
    if (!s) { $('#g-pin').innerHTML = `<div class="muted small">${esc(t('gw1.pick'))}</div>`; return; }
    $('#g-pin').innerHTML = `${skillTooltip(s, { rank: f.rank, showEn })}
      <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
        ${star({ k: 'gw1-skills', id: s.id, n: s.name, s: attrName(s), i: skillIcon(s.id) }, { label: true })}
        ${getLang() !== 'en' ? `<button class="btn" id="g-lang">${esc(showEn ? t('gw1.showFr') : t('gw1.showEn'))}</button>` : ''}
        <a class="btn" href="https://wiki.guildwars.com/wiki/${encodeURIComponent(s.nameEn.replace(/ \(PvP\)$/, '').replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(t('gw1.wiki'))}</a>
        <a class="btn primary" href="#/gw1-builds" data-addbar="${s.id}">${esc(t('gw1.addToBar'))}</a>
      </div>${s.elite ? captureHtml(s) : ''}`;
    if (pin.classList.contains('sheet')) openSheet();
  }
  function captureHtml(s) {
    const seen = new Set();
    const list = bosses.filter((b) => b[3] === s.id && !seen.has(b[1] + b[0]) && seen.add(b[1] + b[0]));
    return `<div class="gw1-capture"><h3>${esc(!list.length && ELITE_ACQ[s.id] ? (getLang() === 'en' ? 'How to get it' : 'Obtention') : t('gw1.capture'))}</h3>${list.length ? list.slice(0, 12).map(([c, name, prof, , , , region]) => `
      <div class="gw1-cap"><img src="${profIcon(prof)}" alt=""><span><b>${esc(name)}</b><small>${esc(t(`gw1m.cont.${c}`))} · ${esc(region)}</small></span>
        <a class="btn" href="#/gw1-map" data-mapgo="${c}|${esc(name)}">${esc(t('gw1.onMap'))}</a></div>`).join('')
      : acqHtml(s)}</div>`;
  }
  // v0.48 — élites sans boss dans la liste : mode d'obtention (boss de zones particulières, quêtes, Preuve de triomphe)
  function acqHtml(s) {
    const acq = ELITE_ACQ[s.id];
    if (!acq) return `<div class="small muted">${esc(t('gw1.noBoss'))}</div>`;
    const en = getLang() === 'en';
    const L = (o) => (o ? o[en ? 'en' : 'fr'] : '');
    const tx = (fr, e) => (en ? e : fr);
    const cont = (c) => t(`gw1m.cont.${c}`);
    const mapBtn = (c, place, label, type, sub, wiki, text, approx) => `<a class="btn" href="#/gw1-map" data-mark="${esc(JSON.stringify({ c, place, label, type, sub, wiki, approx: !!approx }))}">${esc(text)}</a>`;
    return `<div class="gw1-acq">${acq.map((a) => {
      if (a.kind === 'quest') {
        return `<div class="gw1-acq-it quest"><span class="gw1-acq-tag">${esc(tx('Récompense de quête', 'Quest reward'))}</span>
          <b>« ${esc(a.name)} »</b><small>${esc(tx('Donnée par', 'Given by'))} ${esc(a.giver)} — ${esc(a.at)} (${esc(cont(a.c))})${a.after ? ` · ${esc(tx('après', 'after'))} « ${esc(a.after)} »` : ''}</small>
          <p>${esc(L(a.how))}</p>
          <div class="row">${mapBtn(a.c, a.at, a.giver, 'quest', tx(`Donne la quête « ${a.name} »`, `Gives the quest “${a.name}”`), a.giver, tx('Donneur de quête', 'Quest giver'))}
            ${a.where ? mapBtn(a.c, a.where, a.name, 'quest', tx('Lieu de la quête', 'Quest area'), a.name, tx('Lieu de la quête', 'Quest area')) : ''}
            <a class="btn" href="https://wiki.guildwars.com/wiki/${encodeURIComponent(a.name.replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(t('gw1.wiki'))}</a></div></div>`;
      }
      const cond = a.quest ? tx(`N’apparaît que pendant la quête « ${a.quest.name} » (${a.quest.camp}), donnée par ${a.quest.giver} — ${a.quest.at}.`, `Only appears during the quest “${a.quest.name}” (${a.quest.camp}), given by ${a.quest.giver} at ${a.quest.at}.`) : '';
      return `<div class="gw1-acq-it ${a.quest ? 'quest' : ''}">${a.quest ? `<span class="gw1-acq-tag">${esc(tx('Pendant une quête', 'During a quest'))}</span>` : a.proof ? `<span class="gw1-acq-tag">${esc(tx('Preuve de triomphe requise', 'Proof of Triumph required'))}</span>` : ''}
        <b>${esc(a.name)}</b><small>${esc(cont(a.c))} · ${esc(a.area || a.place)}${a.also ? ` ${esc(tx('et', 'and'))} ${esc(a.also)}` : ''}${a.approx ? ` · ${esc(t('gw1m.approx'))}` : ''}</small>
        ${cond ? `<p>${esc(cond)}</p>` : ''}${a.proof ? `<p>${esc(L(PROOF))}</p>` : ''}${a.note ? `<p>${esc(L(a.note))}</p>` : ''}
        <div class="row">${mapBtn(a.c, a.place, a.name, 'hunt', a.area ? `${a.area}` : '', a.name, t('gw1.onMap'), a.approx)}
          ${a.quest ? mapBtn(a.quest.c, a.quest.at, a.quest.giver, 'quest', tx(`Donne la quête « ${a.quest.name} »`, `Gives the quest “${a.quest.name}”`), a.quest.name, tx('Donneur de la quête', 'Quest giver'), a.quest.approx) : ''}</div></div>`;
    }).join('')}</div>`;
  }
  const rankLabel = () => { $('#g-rankv').textContent = f.rank === null ? t('gw1.rankNone') : String(f.rank); };

  const refresh = () => { limit = PAGE; renderGrid(); };
  $('#g-profs').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-prof]'); if (!b) return;
    f.prof = Number(b.dataset.prof); state.set('gw1Prof', f.prof);
    renderProfs(); renderSelects(); refresh();
  });
  $('#g-q').addEventListener('input', debounce((ev) => { f.q = ev.target.value; refresh(); }, 120));
  $('#g-attr').addEventListener('change', (ev) => { f.attr = Number(ev.target.value); refresh(); });
  $('#g-type').addEventListener('change', (ev) => { f.type = Number(ev.target.value); refresh(); });
  $('#g-camp').addEventListener('change', (ev) => { f.campaign = Number(ev.target.value); refresh(); });
  $('#g-elite').addEventListener('change', (ev) => { f.elite = ev.target.checked; refresh(); });
  $('#g-pvp').addEventListener('change', (ev) => { f.pvp = ev.target.checked; refresh(); });
  $('#g-rank').addEventListener('input', (ev) => {
    const v = Number(ev.target.value); f.rank = v < 0 ? null : v; state.set('gw1Rank', f.rank); rankLabel(); renderPin();
  });
  $('#g-grid').addEventListener('click', (ev) => {
    const c = ev.target.closest('[data-skill]'); if (!c) return;
    pinned = Number(c.dataset.skill); showEn = false;
    root.querySelectorAll('.gw1-card.on').forEach((x) => x.classList.remove('on')); c.classList.add('on');
    renderPin();
    if (narrow.matches) { openSheet(); pin.scrollTop = 0; }
  });
  // v0.52 — téléphone / écran étroit : la fiche du sort s'ouvre en panneau fixe en bas de l'écran
  // et reste affichée jusqu'à un appui en dehors (ou sur ✕) ; un appui sur un autre sort la remplace.
  const narrow = window.matchMedia('(max-width: 1100px)');
  const pin = $('#g-pin');
  function openSheet() {
    openSub('grim', closeSheet);
    pin.classList.add('sheet');
    if (!pin.querySelector('.g-sheet-x')) pin.insertAdjacentHTML('afterbegin', `<button class="g-sheet-x" aria-label="${esc(getLang() === 'en' ? 'Close' : 'Fermer')}">✕</button>`);
    setTimeout(() => document.addEventListener('pointerdown', sheetOutside, true));
  }
  function closeSheet() {
    closeSub('grim');
    pin.classList.remove('sheet'); pin.querySelector('.g-sheet-x')?.remove();
    document.removeEventListener('pointerdown', sheetOutside, true);
    root.querySelectorAll('.gw1-card.on').forEach((x) => x.classList.remove('on'));
  }
  function sheetOutside(ev) {
    if (!root.isConnected) { document.removeEventListener('pointerdown', sheetOutside, true); return; }
    if (pin.contains(ev.target) || ev.target.closest?.('#g-grid [data-skill], #btn-back')) return; // ‹ retour : il ferme lui-même la fiche
    closeSheet();
  }
  // v0.92 — écouteur nommé, retiré au démontage
  const onNarrow = () => { if (!narrow.matches) closeSheet(); };
  narrow.addEventListener?.('change', onNarrow);
  $('#g-more').addEventListener('click', (ev) => { if (ev.target.id === 'g-morebtn') { limit += PAGE; renderGrid(); } });
  $('#g-pin').addEventListener('click', (ev) => {
    if (ev.target.closest('.g-sheet-x')) { closeSheet(); return; }
    if (ev.target.id === 'g-lang') { showEn = !showEn; renderPin(); }
    const mg = ev.target.closest('[data-mapgo]');
    if (mg) { const [c, name] = mg.dataset.mapgo.split('|'); state.set('gw1MapFocus', { c: Number(c), name, boss: true }); }
    const mk = ev.target.closest('[data-mark]');
    if (mk) { const m = JSON.parse(mk.dataset.mark); state.set('gw1MapFocus', { c: m.c, pin: '__mark', mark: m }); }
    const add = ev.target.closest('[data-addbar]');
    if (add) state.set('gw1AddSkill', Number(add.dataset.addbar));
  });
  const detach = attachSkillHover($('#g-grid'), (id) => db.byId.get(id), () => ({ rank: f.rank }), { touch: false });

  renderProfs(); renderSelects(); rankLabel(); renderGrid(); renderPin();
  return () => { detach(); hideSkillHover(); document.removeEventListener('pointerdown', sheetOutside, true); narrow.removeEventListener?.('change', onNarrow); };
}
