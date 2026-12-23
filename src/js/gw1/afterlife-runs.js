// Guild Wars Afterlife — « Mes parties » : suivi des parties dans l'Informe, tenu à la main par le joueur.
// Une partie en cours au plus : profession, équipe, manche, boss, Fils du destin, barre de 8 compétences (toutes
// professions, prises dans le Grimoire), récompenses. Une partie terminée passe dans l'historique et les totaux.
// Stockage : réglage `gw1AfterRuns` (partagé entre l'appli PC et l'appli en jeu, comme les autres réglages).

import * as state from '../state.js';
import { getLang } from '../i18n.js';
import { esc, debounce } from '../util.js';
import { loading, errorBox } from '../ui.js';
import { PROFESSIONS, profIcon, skillIcon } from './constants.js';
import { loadSkills, norm, attachSkillHover, hideSkillHover } from './skills.js';

const KEY = 'gw1AfterRuns';
const MAX_RUNS = 200;
const MAX_PICK = 60;
const RES_SIGNET = 2; // Sceau de résurrection : troisième case de la barre de départ dans les parties d'essai
const PROFS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const T = (o) => (o ? o[getLang() === 'en' ? 'en' : 'fr'] : '');
const tx = (fr, en) => (getLang() === 'en' ? en : fr);

const ENDS = {
  win: () => tx('Réussie', 'Cleared'),
  wipe: () => tx('Équipe vaincue', 'Team defeated'),
  left: () => tx('Abandonnée', 'Abandoned'),
};
const partyLabel = (n) => (n === 1 ? tx('Seul', 'Solo') : tx(`${n} joueurs`, `${n} players`));

const load = () => (Array.isArray(state.get(KEY)) ? state.get(KEY) : []);
// Toujours un nouveau tableau : on relit l'état avant chaque écriture (l'autre fenêtre a pu le modifier)
const save = (runs) => state.set(KEY, runs.slice(0, MAX_RUNS));
const patch = (id, p) => save(load().map((r) => (r.id === id ? { ...r, ...p } : r)));

export async function mountRuns(el) {
  el.innerHTML = loading();
  let db;
  try { db = await loadSkills(); } catch (e) { el.innerHTML = errorBox(e); return () => {}; }

  const draft = { prof: 1, party: 1 };
  let slot = null;               // case de la barre en cours de choix
  let pick = { q: '', prof: 0, elite: false };
  let askDelete = null;          // partie dont la suppression attend un second clic

  const current = () => load().find((r) => !r.end);
  const past = () => load().filter((r) => r.end);
  const skillImg = (id, cls = '') => {
    const s = db.byId.get(id); if (!s) return '';
    return `<img class="gw1-skill ${s.elite ? 'elite' : ''} ${cls}" data-skill="${id}" src="${skillIcon(id)}" alt="${esc(s.name)}">`;
  };

  const startHtml = () => `
    <section class="gw1r-box">
      <h3 class="gw1a-h">${esc(tx('Commencer une partie', 'Start a run'))}</h3>
      <div class="gw1r-l">${esc(tx('Profession de départ', 'Starting profession'))}</div>
      <div class="gw1-prof-bar">${PROFS.map((id) => `<button type="button" class="gw1-prof ${draft.prof === id ? 'on' : ''}" data-dprof="${id}" aria-pressed="${draft.prof === id}" style="--pc:${PROFESSIONS[id].color}"><img src="${profIcon(id)}" alt=""><span>${esc(T(PROFESSIONS[id]))}</span></button>`).join('')}</div>
      <div class="gw1r-l">${esc(tx('Joueurs dans l’équipe', 'Players in the team'))}</div>
      <div class="gw1r-row">${[1, 2, 3, 4].map((n) => `<button type="button" class="chip ${draft.party === n ? 'on' : ''}" data-dparty="${n}" aria-pressed="${draft.party === n}">${esc(partyLabel(n))}</button>`).join('')}</div>
      <button type="button" class="btn primary gw1r-go" data-act="start">${esc(tx('Commencer', 'Start'))}</button>
    </section>`;

  const counter = (k, label, v) => `<div class="gw1r-count"><span>${esc(label)}</span><div>
      <button type="button" data-step="${k}|-1" aria-label="${esc(`${label} −1`)}">−</button><b>${v}</b><button type="button" data-step="${k}|1" aria-label="${esc(`${label} +1`)}">+</button></div></div>`;

  const pickerHtml = () => `
    <div class="gw1r-pick">
      <div class="gw1r-row">
        <input class="input" id="r-q" type="search" autocomplete="off" value="${esc(pick.q)}" placeholder="${esc(tx('Nom ou effet de la compétence', 'Skill name or effect'))}">
        <label class="small"><input type="checkbox" id="r-elite" ${pick.elite ? 'checked' : ''}> ${esc(tx('Élite', 'Elite'))}</label>
        ${currentBar()[slot] ? `<button type="button" class="btn" data-act="clear">${esc(tx('Vider la case', 'Empty slot'))}</button>` : ''}
        <button type="button" class="btn" data-act="close">${esc(tx('Fermer', 'Close'))}</button>
      </div>
      <div class="gw1r-profs">${[0, ...PROFS].map((id) => `<button type="button" data-pprof="${id}" class="${pick.prof === id ? 'on' : ''}" aria-pressed="${pick.prof === id}" title="${esc(id ? T(PROFESSIONS[id]) : tx('Toutes', 'All'))}" style="--pc:${id ? PROFESSIONS[id].color : 'var(--gold)'}">${id ? `<img src="${profIcon(id)}" alt="">` : esc(tx('Toutes', 'All'))}</button>`).join('')}</div>
      <div id="r-list"></div>
    </div>`;
  const currentBar = () => current()?.bar || [];

  const liveHtml = (r) => `
    <section class="gw1r-box live">
      <header class="gw1r-head"><img src="${profIcon(r.prof)}" alt="" width="38" height="38">
        <div><h3>${esc(tx('Partie en cours', 'Current run'))}</h3><small>${esc(T(PROFESSIONS[r.prof]))} · ${esc(partyLabel(r.party))}</small></div></header>
      <div class="gw1r-counts">
        ${counter('round', tx('Manche', 'Round'), r.round)}
        ${counter('boss', tx('Boss vaincus', 'Bosses beaten'), r.boss)}
        ${counter('threads', tx('Fils du destin', 'Threads of Fate'), r.threads)}
      </div>
      <div class="gw1r-l">${esc(tx('Barre de compétences : cliquez sur une case pour y mettre la compétence choisie', 'Skill bar: click a slot to set the skill you drafted'))}</div>
      <div class="gw1r-bar">${Array.from({ length: 8 }, (_, i) => `<button type="button" class="gw1r-slot ${slot === i ? 'picking' : ''}" data-slot="${i}" aria-label="${esc(`${tx('Case', 'Slot')} ${i + 1}${db.byId.get(r.bar[i]) ? ` : ${db.byId.get(r.bar[i]).name}` : ''}`)}">${r.bar[i] ? skillImg(r.bar[i]) : ''}<i>${i + 1}</i></button>`).join('')}</div>
      <div id="r-pick">${slot === null ? '' : pickerHtml()}</div>
      <label class="gw1r-l" for="r-note">${esc(tx('Récompenses débloquées et notes', 'Rewards unlocked and notes'))}</label>
      <textarea class="input" id="r-note" rows="2" maxlength="600">${esc(r.note)}</textarea>
      <div class="gw1r-row gw1r-ends"><span class="gw1r-l">${esc(tx('Terminer la partie :', 'End the run:'))}</span>
        <button type="button" class="btn primary" data-end="win">${esc(tx('Réussie', 'Cleared'))}</button>
        <button type="button" class="btn" data-end="wipe">${esc(tx('Équipe vaincue', 'Team defeated'))}</button>
        <button type="button" class="btn" data-end="left">${esc(tx('Abandonnée', 'Abandoned'))}</button></div>
    </section>`;

  function statsHtml() {
    const runs = past();
    if (!runs.length) return `<section class="gw1r-box gw1r-empty"><h3 class="gw1a-h">${esc(tx('Historique', 'History'))}</h3><p>${esc(tx('Vos parties terminées s’afficheront ici, avec votre meilleure manche et les compétences que vous prenez le plus souvent.', 'Your finished runs will show here, with your best round and the skills you pick most often.'))}</p></section>`;
    const uses = new Map();
    runs.forEach((r) => new Set(r.bar.filter((id) => id && id !== RES_SIGNET)).forEach((id) => uses.set(id, (uses.get(id) || 0) + 1)));
    const top = [...uses].sort((a, b) => b[1] - a[1]).slice(0, 8);
    const kpi = (v, l) => `<div><b>${v}</b><span>${esc(l)}</span></div>`;
    const day = (at) => new Date(at).toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short' });
    return `<section class="gw1r-box">
      <h3 class="gw1a-h">${esc(tx('Historique', 'History'))}</h3>
      <div class="gw1r-kpi">${kpi(runs.length, tx('parties', 'runs'))}${kpi(runs.filter((r) => r.end === 'win').length, tx('réussies', 'cleared'))}${kpi(Math.max(...runs.map((r) => r.round)), tx('meilleure manche', 'best round'))}${kpi(runs.reduce((n, r) => n + r.boss, 0), tx('boss vaincus', 'bosses beaten'))}</div>
      ${top.length ? `<div class="gw1r-l">${esc(tx('Compétences les plus prises', 'Most picked skills'))}</div><div class="gw1r-top">${top.map(([id, n]) => `<span>${skillImg(id)}<small>×${n}</small></span>`).join('')}</div>` : ''}
      <div class="gw1r-hist">${runs.map((r) => `<article class="${r.end}">
        <img src="${profIcon(r.prof)}" alt="${esc(T(PROFESSIONS[r.prof]))}" width="26" height="26">
        <div><b>${esc(ENDS[r.end]())} · ${esc(tx('manche', 'round'))} ${r.round}</b><small>${esc(day(r.at))} · ${esc(partyLabel(r.party))} · ${r.boss} boss</small>
          <div class="gw1r-mini">${r.bar.filter(Boolean).map((id) => skillImg(id)).join('')}</div>${r.note ? `<p>${esc(r.note)}</p>` : ''}</div>
        <button type="button" class="${askDelete === r.id ? 'sure' : ''}" data-del="${r.id}">${esc(askDelete === r.id ? tx('Supprimer ?', 'Delete?') : '✕')}</button>
      </article>`).join('')}</div>
    </section>`;
  }

  function renderList() {
    const box = el.querySelector('#r-list'); if (!box) return;
    const q = norm(pick.q.trim());
    const have = new Set(currentBar());
    const list = db.list.filter((s) => s.prof >= 1 && s.prof <= 10 && !s.pvp && !have.has(s.id)
      && (!pick.prof || s.prof === pick.prof) && (!pick.elite || s.elite)
      && (!q || s.search.includes(q)))
      // un nom qui commence par la recherche passe avant un simple effet
      .sort((a, b) => (q ? norm(b.name).startsWith(q) - norm(a.name).startsWith(q) : 0) || a.name.localeCompare(b.name));
    box.innerHTML = list.length ? `<div class="gw1r-list">${list.slice(0, MAX_PICK).map((s) => `<button type="button" data-take="${s.id}" data-skill="${s.id}" style="--pc:${PROFESSIONS[s.prof].color}"><img class="gw1-skill ${s.elite ? 'elite' : ''}" src="${skillIcon(s.id)}" alt="" loading="lazy"><span>${esc(s.name)}</span></button>`).join('')}</div>
      ${list.length > MAX_PICK ? `<p class="small muted">${esc(tx(`${MAX_PICK} compétences affichées sur ${list.length} : précisez la recherche.`, `Showing ${MAX_PICK} of ${list.length} skills: narrow your search.`))}</p>` : ''}`
      : `<p class="small muted">${esc(tx('Aucune compétence ne correspond.', 'No matching skill.'))}</p>`;
  }

  function render() {
    hideSkillHover();
    const r = current();
    if (!r) slot = null;
    el.innerHTML = `
      <p class="gw1a-intro">${esc(tx('Notez vos parties dans l’Informe au fur et à mesure. Le jeu ne transmet pas ces informations à l’appli : c’est vous qui tenez les compteurs.', 'Log your Unformed runs as you play. The game does not share this information with the app, so you keep the counters.'))}</p>
      <div class="gw1r">${r ? liveHtml(r) : startHtml()}${statsHtml()}</div>
      <p class="small muted">${esc(tx('« Fils du destin » traduit Threads of Fate, en attendant le nom français du jeu. Le choix montre toutes les compétences du Grimoire ; il sera limité à celles de l’Informe quand leur liste sera connue.', 'The picker shows every skill in the Skill book; it will be limited to those of the Unformed once their list is known.'))}</p>`;
    renderList();
  }

  const onClick = (e) => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
    const d = b.dataset, r = current();
    if (!d.del && askDelete) askDelete = null;
    if (d.dprof) draft.prof = Number(d.dprof);
    else if (d.dparty) draft.party = Number(d.dparty);
    else if (d.act === 'start') {
      if (r) return;
      const now = Date.now();
      save([{ id: now.toString(36), at: now, prof: draft.prof, party: draft.party, round: 1, boss: 0, threads: 4, bar: [null, null, RES_SIGNET, null, null, null, null, null], note: '', end: null }, ...load()]);
      slot = null;
    } else if (d.del) {
      if (askDelete !== d.del) askDelete = d.del;
      else { save(load().filter((x) => x.id !== d.del)); askDelete = null; }
    } else if (!r) return;
    else if (d.step) {
      const [k, n] = d.step.split('|');
      patch(r.id, { [k]: Math.min(999, Math.max(k === 'round' ? 1 : 0, r[k] + Number(n))) });
    } else if (d.slot) { const n = Number(d.slot); slot = slot === n ? null : n; pick = { ...pick, q: '' }; }
    else if (d.pprof) {
      pick.prof = Number(d.pprof);
      el.querySelectorAll('[data-pprof]').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      renderList(); return;
    } else if (d.act === 'close') slot = null;
    else if (d.act === 'clear') patch(r.id, { bar: r.bar.map((x, i) => (i === slot ? null : x)) });
    else if (d.take) {
      const bar = r.bar.map((x, i) => (i === slot ? Number(d.take) : x));
      patch(r.id, { bar });
      const next = bar.findIndex((x) => !x); // case vide suivante, sinon on referme
      slot = next < 0 ? null : next; pick = { ...pick, q: '' };
    } else if (d.end) { patch(r.id, { end: d.end }); slot = null; }
    else return;
    render();
  };
  const search = debounce(() => renderList(), 120);
  const onInput = (e) => {
    if (e.target.id === 'r-q') { pick.q = e.target.value; search(); }
    if (e.target.id === 'r-elite') { pick.elite = e.target.checked; renderList(); }
    if (e.target.id === 'r-note') { const r = current(); if (r) patch(r.id, { note: e.target.value }); }
  };
  el.addEventListener('click', onClick);
  el.addEventListener('input', onInput);
  const detach = attachSkillHover(el, (id) => db.byId.get(id), () => ({}), { touch: false });
  render();
  return () => { detach(); el.removeEventListener('click', onClick); el.removeEventListener('input', onInput); };
}
