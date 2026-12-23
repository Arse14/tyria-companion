// v0.99 — Tri d'inventaire (idée d'un backer) : que faire de chaque objet des sacs, des emplacements partagés et de la
// banque. Lecture seule : l'appli conseille, le joueur agit en jeu. Règles : js/inv-rules.js ; données : js/inv-data.js.

import * as state from '../state.js';
import * as D from '../inv-data.js';
import { VERDICTS, FREES } from '../inv-rules.js';
import { openCard } from '../ext-links.js';
import { t, getLang } from '../i18n.js';
import { esc, coins, fmtNumber, debounce, rarityClass } from '../util.js';
import { loading, errorBox, keyGate, syncNote, toast } from '../ui.js';
import { has, onSession } from '../session.js';

const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const num = (n) => fmtNumber(n, getLang());
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const PAGE = 40;

const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PIN = svg('<path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="5" y="11" width="14" height="9" rx="2"/>');
const LABEL = {
  open: ['Ouvrir', 'Open'], use: ['Utiliser', 'Use'], salvage: ['Recycler', 'Salvage'], deposit: ['Déposer', 'Deposit'],
  tp: ['Vendre au comptoir', 'Sell on the trading post'], vendor: ['Vendre au marchand', 'Sell to a vendor'],
  check: ['À vérifier', 'Check first'], keep: ['Garder', 'Keep'],
};
const HOW = {
  open: ['Double-clic. À faire en premier : le contenu change la suite du tri.', 'Double-click. Do this first: what comes out changes the rest.'],
  use: ['Double-clic pour consommer ou débloquer.', 'Double-click to consume or unlock.'],
  salvage: ['Avec un nécessaire de recyclage ; kit de maître ou mystique pour les objets rares et exotiques.', 'With a salvage kit; use a Master’s or Mystic kit on rare and exotic items.'],
  deposit: ['Ces matériaux ont leur place dans le stockage : bouton « Déposer tous les matériaux » de l’inventaire, où que soit le personnage.', 'These materials have a slot in storage: use “Deposit All Materials” in the inventory, from anywhere.'],
  tp: ['C’est là que ces objets rapportent le plus. Valeur : prix d’annonce actuel, taxes de 15 % déduites.', 'Where these items earn the most. Value: current listing price, minus the 15% fees.'],
  vendor: ['Chez n’importe quel marchand ; le rebut s’y vend d’un seul clic.', 'At any vendor; junk sells there in one click.'],
  check: ['L’appli ne tranche pas : cliquer sur l’objet pour lire sa fiche.', 'The app won’t decide for you: click the item to read its card.'],
  keep: ['Rien à faire.', 'Nothing to do.'],
};
const label = (v) => tx(...LABEL[v]);
const whereName = (w) => (w.startsWith('char:') ? w.slice(5) : w === 'bank' ? tx('Banque', 'Bank') : tx('Emplacements partagés', 'Shared slots'));

export async function mount(root) {
  let alive = true, data = null, rows = [];
  let place = 'all', only = 'all', q = '';
  const more = new Set();       // sections affichées en entier
  const folded = new Set(['keep']);

  async function render(force = false) {
    const gate = keyGate(['inventories', 'characters']);
    if (gate) { data = null; root.innerHTML = gate; return; }
    root.innerHTML = loading(tx('Lecture des sacs et de la banque…', 'Reading bags and bank…'));
    try { data = await D.load(force); } catch (e) { if (alive) root.innerHTML = errorBox(e); return; }
    if (!alive) return;
    rows = D.judgeAll(data);
    const miss = ['unlocks', 'progression'].filter((p) => !has(p));
    const notes = [
      data.partial && tx('Une partie de l’inventaire n’a pas pu être lue.', 'Part of the inventory could not be read.'),
      data.ctx.noPrices && tx('Prix du comptoir indisponibles : les conseils de vente sont incomplets.', 'Trading post prices are unavailable: selling advice is incomplete.'),
      miss.length && tx(`Permission manquante sur la clé API : ${miss.join(', ')}. Sans elle, une partie des collections et des déblocages n’est pas vérifiée.`, `Missing API key permission: ${miss.join(', ')}. Without it, some collections and unlocks are not checked.`),
    ].filter(Boolean);
    const places = [...new Set(rows.map((r) => r.where))].sort((a, b) => a.startsWith('char:') - b.startsWith('char:') || a.localeCompare(b));
    if (place !== 'all' && !places.includes(place)) place = 'all';
    root.innerHTML = `<div class="ivs">
      <section class="card ivs-top">
        <div class="ivs-sum" id="iv-sum"></div>
        <div class="ivs-tools">
          <select class="input" id="iv-place" aria-label="${esc(tx('Où', 'Where'))}"><option value="all">${esc(tx('Tout le compte', 'Whole account'))}</option>${places.map((p) => `<option value="${esc(p)}" ${p === place ? 'selected' : ''}>${esc(whereName(p))}</option>`).join('')}</select>
          <input class="input" id="iv-q" type="search" autocomplete="off" value="${esc(q)}" placeholder="${esc(tx('Chercher un objet', 'Search for an item'))}">
          <button class="btn" id="iv-ref">⟳ ${esc(t('common.refresh'))}</button>
        </div>
        <div class="chips" id="iv-chips"></div>
        <p class="small muted ivs-note">${esc(tx('Conseils seulement : rien n’est vendu, déplacé ni supprimé par l’appli.', 'Advice only: the app never sells, moves or deletes anything.'))} ${syncNote('/v2/characters')}</p>
      </section>
      ${notes.map((n) => `<div class="notice warn">${esc(n)}</div>`).join('')}
      <div id="iv-body"></div>
    </div>`;
    root.querySelector('#iv-ref').addEventListener('click', () => render(true));
    root.querySelector('#iv-place').addEventListener('change', (e) => { place = e.target.value; draw(); });
    root.querySelector('#iv-q').addEventListener('input', debounce((e) => { q = e.target.value; draw(); }, 100));
    draw();
  }

  const inPlace = () => rows.filter((r) => place === 'all' || r.where === place);

  function draw() {
    const here = inPlace();
    const free = here.filter((r) => FREES.has(r.v));
    const gain = free.reduce((s, r) => s + r.value, 0);
    const count = Object.fromEntries(VERDICTS.map((v) => [v, here.filter((r) => r.v === v).length]));
    if (only !== 'all' && !count[only]) only = 'all';
    root.querySelector('#iv-sum').innerHTML = `<p><b>${num(free.length)}</b> ${esc(tx(`case${free.length > 1 ? 's' : ''} à libérer sur ${num(here.length)} occupées`, `slot${free.length === 1 ? '' : 's'} to free out of ${num(here.length)} in use`))}</p>
      ${gain ? `<p>${esc(tx('Valeur estimée', 'Estimated value'))} ${coins(gain)}</p>` : ''}`;
    root.querySelector('#iv-chips').innerHTML = [['all', here.length], ...VERDICTS.filter((v) => count[v]).map((v) => [v, count[v]])]
      .map(([v, n]) => `<button class="chip ${only === v ? 'on' : ''}" data-only="${v}" aria-pressed="${only === v}">${esc(v === 'all' ? tx('Tout', 'All') : label(v))} <b>${num(n)}</b></button>`).join('');

    // Une ligne par objet et par conseil : les piles d'un même objet sont réunies
    const nq = norm(q.trim());
    const groups = new Map();
    here.forEach((r) => {
      if (only !== 'all' && r.v !== only) return;
      if (nq && !norm(data.ctx.items.get(r.id)?.name).includes(nq)) return;
      const k = `${r.v}|${r.id}|${r.fr}`;
      const g = groups.get(k) || { ...r, count: 0, value: 0, slots: 0, places: new Map() };
      g.count += r.count; g.value += r.value; g.slots++; g.places.set(r.where, (g.places.get(r.where) || 0) + r.count);
      groups.set(k, g);
    });
    const html = VERDICTS.map((v) => {
      const l = [...groups.values()].filter((g) => g.v === v);
      if (!l.length) return '';
      l.sort((a, b) => b.value - a.value || b.slots - a.slots || (data.ctx.items.get(a.id)?.name || '').localeCompare(data.ctx.items.get(b.id)?.name || ''));
      const shut = folded.has(v) && only !== v && !nq;
      const shown = more.has(v) ? l : l.slice(0, PAGE);
      const slots = l.reduce((s, g) => s + g.slots, 0), sum = l.reduce((s, g) => s + g.value, 0);
      return `<section class="card ivs-sec" data-v="${v}">
        <button type="button" class="ivs-head" data-fold="${v}" aria-expanded="${!shut}"><h2>${esc(label(v))}</h2><span class="ivs-n">${esc(tx(`${num(slots)} case${slots > 1 ? 's' : ''}`, `${num(slots)} slot${slots === 1 ? '' : 's'}`))}</span><span class="ivs-tot">${sum ? coins(sum) : ''}</span><i class="ivs-car" aria-hidden="true"></i></button>
        ${shut ? '' : `<p class="ivs-how">${esc(tx(...HOW[v]))}</p><ul class="ivs-list">${shown.map(row).join('')}</ul>
          ${l.length > shown.length ? `<button type="button" class="btn ivs-more" data-more="${v}">${esc(tx(`Afficher les ${num(l.length - shown.length)} autres`, `Show ${num(l.length - shown.length)} more`))}</button>` : ''}`}
      </section>`;
    }).join('');
    root.querySelector('#iv-body').innerHTML = html || `<div class="notice">${esc(rows.length ? t('common.noResult') : tx('Sacs et banque sont vides.', 'Bags and bank are empty.'))}</div>`;
  }

  function row(g) {
    const it = data.ctx.items.get(g.id);
    const pinned = (state.get('invKeep') || []).includes(g.id);
    const tip = pinned ? tx('Ne plus toujours garder', 'Stop always keeping') : tx('Toujours garder', 'Always keep');
    const where = [...g.places].map(([w, n]) => `${whereName(w)}${g.places.size > 1 ? ` (${num(n)})` : ''}`).join(', ');
    return `<li class="ivs-row">
      <button type="button" class="ivs-item" data-item="${it ? g.id : ''}">${it?.icon ? `<img src="${esc(it.icon)}" alt="" loading="lazy">` : '<span class="ivs-noico"></span>'}<span><b class="${rarityClass(it?.rarity)}">${esc(it?.name || `#${g.id}`)}</b>${g.count > 1 ? ` <em>× ${num(g.count)}</em>` : ''}</span></button>
      <span class="ivs-why">${esc(tx(g.fr, g.en))}</span>
      <span class="ivs-where" title="${esc(where)}">${esc(where)}</span>
      <span class="ivs-val">${g.value ? coins(g.value) : ''}</span>
      <button type="button" class="ivs-pin ${pinned ? 'on' : ''}" data-pin="${g.id}" aria-pressed="${pinned}" title="${esc(tip)}" aria-label="${esc(tip)}">${PIN}</button>
    </li>`;
  }

  const onClick = (e) => {
    const b = e.target.closest('[data-only],[data-fold],[data-more],[data-item],[data-pin]');
    if (!b || !data) return;
    if (b.dataset.only) { only = b.dataset.only; draw(); return; }
    if (b.dataset.fold) {
      const v = b.dataset.fold;
      if (b.getAttribute('aria-expanded') === 'true') { folded.add(v); if (only === v) only = 'all'; } else folded.delete(v);
      draw(); root.querySelector(`[data-fold="${v}"]`)?.focus(); return;
    }
    if (b.dataset.more) { more.add(b.dataset.more); draw(); return; }
    if (b.dataset.item) { openCard('item', Number(b.dataset.item)); return; }
    if (b.dataset.pin) {
      const id = Number(b.dataset.pin), on = state.toggleInList('invKeep', id);
      rows = D.judgeAll(data); draw();
      const n = data.ctx.items.get(id)?.name || `#${id}`;
      toast(esc(on ? tx(`« ${n} » sera toujours gardé.`, `“${n}” will always be kept.`) : tx(`« ${n} » est de nouveau trié.`, `“${n}” is sorted again.`)));
    }
  };
  root.addEventListener('click', onClick);
  // Clé vérifiée après l'ouverture de la page (lancement direct sur l'onglet)
  const off = onSession((s) => { if (alive && !data && s.status === 'ok') render(); });
  await render();
  return () => { alive = false; off(); };
}
