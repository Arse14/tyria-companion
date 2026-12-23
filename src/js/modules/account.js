// Module 4.4 — Compte (CPT-01 à CPT-08). v0.54 : proposition B « Tableau de bord » (canevas « Onglet Compte GW2 — 3 propositions »).
// Une seule page : recherche « Où est mon objet ? » en tête, puis Richesse & Extensions · Personnages · Progression & raccourcis,
// Titres et Ménagerie repliés en bas. Les doublons de l'ancienne version (onglet Succès, bloc Chambre forte, tableau des
// maîtrises) sont remplacés par des raccourcis vers leurs pages.

import * as api from '../api.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtNumber, fmtDate, coins, itemLabel, debounce } from '../util.js';
import { keyGate, syncNote } from '../ui.js';
import { has } from '../session.js';
import { loadInventory, characters } from '../inventory.js';
import * as state from '../state.js';
import { playtimeFun } from '../data/playtime-fun.js';

const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const PROF_COLOR = { Guardian: '#72c1d9', Warrior: '#ffd166', Engineer: '#d09c59', Ranger: '#8cdc82', Thief: '#c08f95', Elementalist: '#f68a87', Mesmer: '#b679d5', Necromancer: '#52a76f', Revenant: '#d16e5a' };
const EXT = [
  ['GuildWars2', 'GW2', 'Guild Wars 2'], ['HeartOfThorns', 'HoT', 'Heart of Thorns'], ['PathOfFire', 'PoF', 'Path of Fire'],
  ['EndOfDragons', 'EoD', 'End of Dragons'], ['SecretsOfTheObscure', 'SotO', 'Secrets of the Obscure'], ['JanthirWilds', 'JW', 'Janthir Wilds'],
  ['VisionsOfEternity', 'VoE', 'Visions of Eternity'],
];
const RACE = { Human: ['Humain', 'Human'], Norn: ['Norn', 'Norn'], Sylvari: ['Sylvari', 'Sylvari'], Charr: ['Charr', 'Charr'], Asura: ['Asura', 'Asura'] };
const MAIN_CURRENCIES = [2, 3, 63, 4, 7]; // karma, lauriers, acclamation astrale, gemmes, reliques de fractale
const WHERE = ['all', 'bank', 'materials', 'shared', 'char'];
const whereOf = (w) => (w.startsWith('char:') ? 'char' : w);
const whereLabel = (w) => (w.startsWith('char:') ? tx(`Sacs de ${w.slice(5)}`, `${w.slice(5)}’s bags`)
  : { bank: tx('Banque du compte', 'Account bank'), materials: tx('Stockage des matériaux', 'Material storage'), shared: tx('Emplacements partagés', 'Shared slots') }[w] || w);
const chipLabel = (k) => ({ all: tx('Tout', 'All'), bank: tx('Banque', 'Bank'), materials: tx('Matériaux', 'Materials'), shared: tx('Partagés', 'Shared'), char: tx('Personnages', 'Characters') }[k]);

export async function mount(root) {
  let alive = true;
  let inv = null; // { rows, items }
  let where = 'all';

  async function render(force = false) {
    const gate = keyGate(['account']);
    if (gate) { root.innerHTML = gate; return; }
    root.innerHTML = `<div class="loading"><span class="spinner"></span>${esc(t('common.loading'))}</div>`;
    // v0.92 — /v2/account part en même temps que le reste (plus d'aller-retour réseau préalable)
    const [accR, currencies, wallet, chars, mastery, titles, ownedTitles, daily] = await Promise.all([
      api.account('/v2/account', { force, lang: false }).then((v) => ({ v }), (e) => ({ e })),
      api.get('/v2/currencies', { params: { ids: 'all' } }).catch(() => []),
      has('wallet') ? api.account('/v2/account/wallet', { force, lang: false }).catch(() => null) : null,
      has('characters') ? characters(force).catch(() => null) : null,
      has('progression') ? api.account('/v2/account/mastery/points', { force, lang: false }).catch(() => null) : null,
      api.get('/v2/titles', { params: { ids: 'all' } }).catch(() => []),
      has('unlocks') ? api.account('/v2/account/titles', { force, lang: false }).catch(() => null) : null,
      has('progression') ? api.account('/v2/account/wizardsvault/daily', { force }).catch(() => null) : null,
    ]);
    if (!alive) return;
    if (accR.e) { root.innerHTML = `<div class="notice warn">${esc(accR.e.message)}</div>`; return; }
    const acc = accR.v;
    const hours = Math.round((acc.age || 0) / 3600);
    const year = acc.created ? new Date(acc.created).getFullYear() : '';
    root.innerHTML = `<div class="acb">
      <div class="acb-top">
        <h2 class="acb-name">${esc(acc.name)}</h2>
        <span class="muted">${esc(tx(`${fmtNumber(hours)} h de jeu · depuis ${year}`, `${fmtNumber(hours)} h played · since ${year}`))}</span>
        <span class="spacer"></span>
        <span id="acb-sync">${syncNote('/v2/account')}</span>
        <button class="btn" id="acb-refresh">⟳ ${esc(t('common.refresh'))}</button>
        ${funHtml(hours)}
      </div>
      ${searchHtml()}
      <div class="acb-cols">
        <div class="acb-col">${wealthHtml(currencies, wallet)}${extHtml(acc)}</div>
        <div class="acb-col">${charsHtml(chars)}</div>
        <div class="acb-col">${progHtml(acc, mastery, titles, ownedTitles)}${shortcutsHtml(daily, acc)}</div>
      </div>
      ${collectionsHtml(titles, ownedTitles)}
    </div>`;
    root.querySelector('#acb-refresh').addEventListener('click', () => { inv = null; render(true); });
    root.querySelector('#acb-fun .acb-dice')?.addEventListener('click', (e) => {
      const b = e.currentTarget.parentElement; const f = playtimeFun(hours, getLang(), +b.dataset.i);
      if (f) { b.dataset.i = f.i; b.querySelector('.acb-fun-t').textContent = f.text; }
    });
    wireSearch(force);
  }

  // ------------------------------------------------ « Où est mon objet ? »
  function searchHtml() {
    const ok = has('inventories');
    return `<section class="card acb-search">
      <label for="acb-q" class="acb-h">${esc(tx('Où est mon objet ?', 'Where is my item?'))}</label>
      ${ok ? `<input class="input" id="acb-q" type="search" autocomplete="off"
          placeholder="${esc(tx('Chercher dans les sacs, la banque, les matériaux et tous les personnages', 'Search bags, bank, materials and every character'))}">
        <div class="acb-chips" id="acb-chips"></div>
        <div id="acb-res" class="acb-res"><div class="small muted">${esc(tx('L’inventaire du compte est chargé dès que tu cliques dans le champ.', 'The account inventory loads as soon as you click in the field.'))}</div></div>`
      : `<div class="notice small">${esc(tx('La recherche a besoin de la permission « inventories » de ta clé API.', 'Search needs the “inventories” permission on your API key.'))} <a href="#/settings">${esc(t('key.goSettings'))}</a></div>`}
    </section>`;
  }
  // v0.92 — l'inventaire (sacs, banque, matériaux, tous les personnages) n'est chargé qu'au premier focus du champ
  function wireSearch(force) {
    const q = root.querySelector('#acb-q');
    if (!q) return;
    let started = false;
    async function start() {
      if (started) return;
      started = true;
      if (!inv) {
        const res0 = root.querySelector('#acb-res');
        if (res0) res0.innerHTML = `<div class="small muted"><span class="spinner"></span> ${esc(tx('Chargement de l’inventaire du compte…', 'Loading account inventory…'))}</div>`;
        try {
          const data = await loadInventory({ force });
          const items = await api.items([...new Set(data.entries.map((e) => e.id))]);
          const byKey = new Map();
          data.entries.forEach((e) => { const k = `${e.id}|${e.where}`; byKey.set(k, { ...e, count: (byKey.get(k)?.count || 0) + e.count }); });
          inv = { rows: [...byKey.values()], items, partial: data.partial };
        } catch (e) {
          started = false;
          const res = root.querySelector('#acb-res'); if (res) res.innerHTML = `<div class="notice warn small">${esc(e.message)}</div>`;
          return;
        }
      }
      if (!alive || !root.contains(q)) return;
      draw();
    }
    const draw = () => {
      if (!inv) return;
      const qq = q.value.trim().toLowerCase();
      const res = root.querySelector('#acb-res');
      const chips = root.querySelector('#acb-chips');
      if (qq.length < 2) {
        chips.innerHTML = '';
        res.innerHTML = `<div class="small muted">${esc(tx(`Tape au moins 2 lettres. ${fmtNumber(inv.rows.length)} piles d’objets sur le compte.`, `Type at least 2 letters. ${fmtNumber(inv.rows.length)} item stacks on the account.`))}${inv.partial ? ` ${esc(t('account.invPartial'))}` : ''}</div>`;
        return;
      }
      const hits = inv.rows.filter((r) => { const it = inv.items.get(r.id); return it && it.name.toLowerCase().includes(qq); });
      const count = { all: hits.length }; hits.forEach((r) => { const k = whereOf(r.where); count[k] = (count[k] || 0) + 1; });
      if (where !== 'all' && !count[where]) where = 'all';
      chips.innerHTML = WHERE.filter((k) => k === 'all' || count[k]).map((k) => `<button class="acb-chip ${where === k ? 'on' : ''}" data-where="${k}">${esc(chipLabel(k))} (${count[k] || 0})</button>`).join('');
      const shown = hits.filter((r) => where === 'all' || whereOf(r.where) === where)
        .sort((a, b) => inv.items.get(a.id).name.localeCompare(inv.items.get(b.id).name) || b.count - a.count).slice(0, 80);
      res.innerHTML = shown.length ? shown.map((r) => `<div class="acb-hit"><span class="acb-hit-name">${itemLabel(inv.items.get(r.id))}</span>
          <b class="acb-num">${fmtNumber(r.count)}</b><span class="acb-where">${esc(whereLabel(r.where))}</span></div>`).join('')
        : `<div class="small muted">${esc(tx('Aucun objet trouvé ici.', 'No item found here.'))}</div>`;
    };
    q.addEventListener('focus', start);
    q.addEventListener('input', debounce(draw, 80));
    root.querySelector('#acb-chips').addEventListener('click', (e) => { const b = e.target.closest('[data-where]'); if (b) { where = b.dataset.where; draw(); } });
    if (inv || document.activeElement === q) start();
  }

  // ------------------------------------------------ colonnes
  function wealthHtml(currencies, wallet) {
    if (!wallet) return `<section class="card acb-card"><h3 class="acb-h">${esc(tx('Richesse', 'Wealth'))}</h3>${keyGate(['wallet']) || `<div class="small muted">${esc(tx('Permission « wallet » requise.', '“wallet” permission required.'))}</div>`}</section>`;
    const byId = new Map(currencies.map((c) => [c.id, c]));
    const val = new Map(wallet.map((w) => [w.id, w.value]));
    const gold = val.get(1) || 0;
    const row = (id) => { const c = byId.get(id); if (!c || !val.has(id)) return ''; return `<div class="acb-row">${c.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''}<span>${esc(c.name)}</span><b class="acb-num">${fmtNumber(val.get(id), state.get('lang'))}</b></div>`; };
    const all = wallet.map((w) => ({ w, c: byId.get(w.id) })).filter((x) => x.c && x.c.id !== 1).sort((a, b) => a.c.order - b.c.order);
    return `<section class="card acb-card">
      <h3 class="acb-h">${esc(tx('Richesse', 'Wealth'))}</h3>
      <div class="acb-gold">${coins(gold)}</div>
      ${MAIN_CURRENCIES.map(row).join('')}
      <details class="acb-more"><summary>${esc(tx(`Les ${all.length} monnaies`, `All ${all.length} currencies`))}</summary>
        ${all.map(({ w, c }) => `<div class="acb-row" title="${esc(c.description || '')}">${c.icon ? `<img class="icon" src="${esc(c.icon)}" alt="" loading="lazy">` : ''}<span>${esc(c.name)}</span><b class="acb-num">${fmtNumber(w.value, state.get('lang'))}</b></div>`).join('')}
      </details>
    </section>`;
  }
  function extHtml(acc) {
    const own = new Set(acc.access || []);
    const list = EXT.filter(([k]) => own.has(k));
    const f2p = own.has('PlayForFree') && !own.has('GuildWars2');
    return `<section class="card acb-card">
      <h3 class="acb-h">${esc(tx('Extensions', 'Expansions'))}</h3>
      <div class="acb-exts">${list.map(([, s, full]) => `<span class="acb-ext" title="${esc(full)}">${esc(s)}</span>`).join('') || (f2p ? `<span class="acb-ext">${esc(tx('Compte gratuit', 'Free account'))}</span>` : '—')}</div>
      <div class="small muted">${esc(tx('Compte créé le', 'Account created'))} ${esc(fmtDate(acc.created, state.get('lang')))}</div>
    </section>`;
  }
  // « Ou bien : … » — le temps de jeu traduit en vraie vie, un clic en tire un autre
  function funHtml(hours) {
    const f = playtimeFun(hours, getLang());
    if (!f) return '';
    return `<div class="acb-fun" id="acb-fun" data-i="${f.i}">${esc(tx('Ou bien :', 'Or:'))} <span class="acb-fun-t">${esc(f.text)}</span> <button type="button" class="acb-dice" title="${esc(tx('Une autre idée', 'Another one'))}" aria-label="${esc(tx('Une autre idée', 'Another one'))}">🎲</button></div>`;
  }
  const charFun = (age) => { const f = playtimeFun(Math.round((age || 0) / 3600), getLang()); return f ? `${tx('Ou bien :', 'Or:')} ${f.text}` : ''; };
  function charsHtml(chars) {
    if (!chars) return `<section class="card acb-card"><h3 class="acb-h">${esc(tx('Personnages', 'Characters'))}</h3>${keyGate(['characters']) || `<div class="small muted">${esc(tx('Permission « characters » requise.', '“characters” permission required.'))}</div>`}</section>`;
    const list = [...chars].sort((a, b) => b.age - a.age);
    const max = Math.max(1, ...list.map((c) => c.age || 0));
    return `<section class="card acb-card">
      <div class="acb-hrow"><h3 class="acb-h">${esc(tx('Personnages', 'Characters'))} <span class="muted small">${list.length}</span></h3><span class="small muted">${esc(tx('temps de jeu', 'time played'))}</span></div>
      ${list.map((c) => {
        const col = PROF_COLOR[c.profession] || 'var(--gold)';
        const craft = (c.crafting || []).filter((x) => x.active).map((x) => `${t(`craft.${x.discipline}`, {}, x.discipline)} ${x.rating}`).join(' · ');
        const race = RACE[c.race] ? RACE[c.race][getLang() === 'en' ? 1 : 0] : c.race;
        return `<div class="acb-char" style="--pc:${col}">
          <span class="acb-av">${esc((c.name || '?').charAt(0))}</span>
          <span class="acb-char-main">
            <span><b>${esc(c.name)}</b> <span class="small muted">${esc(t(`prof.${c.profession}`, {}, c.profession))} · ${esc(race)} · ${esc(tx('niv.', 'lvl'))} ${c.level}</span></span>
            <span class="acb-bar"><span style="width:${Math.round(((c.age || 0) / max) * 100)}%"></span></span>
            ${craft ? `<span class="small muted">${esc(craft)}</span>` : ''}
          </span>
          <b class="acb-num" title="${esc(charFun(c.age))}">${fmtNumber(Math.round((c.age || 0) / 3600))} h</b>
        </div>`;
      }).join('')}
    </section>`;
  }
  function progHtml(acc, mastery, titles, owned) {
    const earned = mastery?.totals ? mastery.totals.reduce((s, m) => s + m.earned, 0) : null;
    const toSpend = mastery?.totals ? mastery.totals.reduce((s, m) => s + Math.max(0, m.earned - m.spent), 0) : 0;
    const wvw = acc.wvw?.rank ?? acc.wvw_rank ?? null;
    const items = [
      [tx('Niveau de fractale', 'Fractal level'), acc.fractal_level != null ? `${acc.fractal_level} / 100` : '—', acc.fractal_level != null ? acc.fractal_level : 0],
      [tx('Points de maîtrise', 'Mastery points'), earned != null ? `${fmtNumber(earned)}${toSpend ? ` · ${tx(`${toSpend} à dépenser`, `${toSpend} to spend`)}` : ''}` : '—', null],
      [tx('Titres', 'Titles'), owned ? `${fmtNumber(owned.length)} / ${fmtNumber(titles.length)}` : '—', owned && titles.length ? (owned.length / titles.length) * 100 : null],
      [tx('Rang McM', 'WvW rank'), wvw != null ? fmtNumber(wvw) : '—', null],
    ];
    return `<section class="card acb-card">
      <h3 class="acb-h">${esc(tx('Progression', 'Progress'))}</h3>
      ${items.map(([l, v, pct]) => `<div class="acb-prog"><div class="acb-row"><span>${esc(l)}</span><b>${esc(v)}</b></div>${pct != null ? `<div class="progress"><div style="width:${Math.min(100, pct)}%"></div></div>` : ''}</div>`).join('')}
    </section>`;
  }
  function shortcutsHtml(daily, acc) {
    // L'API ne renouvelle les objectifs qu'à la connexion : avant, ceux d'hier s'afficheraient comme ceux du jour
    const now = new Date(); const dayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const stale = acc?.last_modified && Date.parse(acc.last_modified) < dayStart;
    const objs = stale ? [] : daily?.objectives || [];
    const done = objs.filter((o) => o.progress_current >= o.progress_complete).length;
    const link = (href, label, extra) => `<a class="acb-link" href="${href}"><span>${esc(label)}</span>${extra ? `<b>${esc(extra)}</b>` : ''}</a>`;
    return `<section class="card acb-card">
      <h3 class="acb-h">${esc(tx('Raccourcis', 'Shortcuts'))}</h3>
      ${link('#/achievements', tx('Succès', 'Achievements'))}
      ${link('#/wizards-vault', t('nav.wizards-vault'), objs.length ? tx(`${done}/${objs.length} du jour`, `${done}/${objs.length} today`) : stale ? tx(`0/${daily?.meta_progress_complete || 4} du jour`, `0/${daily?.meta_progress_complete || 4} today`) : '')}
      ${link('#/masteries', t('nav.masteries'))}
      ${link('#/builds', t('nav.builds'))}
    </section>`;
  }
  function collectionsHtml(titles, owned) {
    const own = new Set(owned || []);
    return `<div class="acb-coll">
      <details class="card acb-card" id="acb-titles"><summary class="acb-h">${esc(tx('Titres', 'Titles'))} <span class="muted small">${owned ? `${fmtNumber(own.size)} / ${fmtNumber(titles.length)}` : fmtNumber(titles.length)}</span></summary>
        ${owned ? '' : `<div class="small muted" style="margin:8px 0">${esc(tx('Ajoute la permission « unlocks » pour voir tes titres.', 'Add the “unlocks” permission to see your titles.'))}</div>`}
        <div class="inv-grid" style="margin-top:10px">${[...titles].sort((a, b) => own.has(b.id) - own.has(a.id) || a.name.localeCompare(b.name)).map((x) => `
          <div class="inv-cell ${owned && !own.has(x.id) ? 'muted' : ''}">${owned ? `<span class="check ${own.has(x.id) ? 'on' : ''}">${own.has(x.id) ? '✓' : ''}</span>` : ''}${esc(x.name)}</div>`).join('')}</div>
      </details>
      <details class="card acb-card" id="acb-pets"><summary class="acb-h">${esc(tx('Ménagerie du rôdeur', 'Ranger menagerie'))}</summary><div id="acb-pets-body" class="small muted" style="margin-top:8px"></div></details>
    </div>`;
  }

  // Ménagerie : chargée à l'ouverture (l'API ne dit pas quels familiers sont apprivoisés)
  root.addEventListener('toggle', async (e) => {
    if (e.target.id !== 'acb-pets' || !e.target.open) return;
    const body = root.querySelector('#acb-pets-body');
    if (body.dataset.done) return; body.dataset.done = '1';
    try {
      const pets = await api.get('/v2/pets', { params: { ids: 'all' } });
      body.classList.remove('small', 'muted');
      body.innerHTML = `<div class="notice warn small" style="margin-bottom:10px">${esc(t('account.petsNote'))}</div><div class="inv-grid">${pets.sort((a, b) => a.name.localeCompare(b.name)).map((p) => `
        <div class="inv-cell" title="${esc(p.description || '')}"><img class="icon" src="${esc(p.icon)}" alt="" loading="lazy">${esc(p.name)}</div>`).join('')}</div>`;
    } catch (err) { body.textContent = err.message; }
  }, true);

  render();
  return () => { alive = false; };
}
