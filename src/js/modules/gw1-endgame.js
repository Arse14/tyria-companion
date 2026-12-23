// v0.42 — Guild Wars 1 : onglet « End game ».
// Trois sous-onglets : zones d'élite (guides FoW, UW, Urgoz, Abîme, DoA et ses gemmes), armes d'élite
// (Destructeur, tourmentées) et armures prestigieuses (composants et platine pièce par pièce, illustrations
// f/m, artisan et lien vers la carte interactive où chaque PNJ est épinglé).

import { star } from '../favs.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc } from '../util.js';
import { PROFESSIONS } from '../gw1/constants.js';
import { ZONES, WEAPONS, IMG, PLACE_FR } from '../gw1/endgame-guides.js';
import { MATS, SETS } from '../gw1/endgame-armor.js';
import { PINS } from '../gw1/endgame-pins.js';

const WIKI = 'https://wiki.guildwars.com/images/';
const en = () => getLang() === 'en';
const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[en() ? 'en' : 'fr']);
const tx = (fr, e) => (en() ? e : fr);
const place = (p) => (en() ? p : PLACE_FR[p] || p);
const nf = (n) => n.toLocaleString(en() ? 'en-US' : 'fr-FR');
const img = (src, cls = '', alt = '') => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.style.visibility='hidden'">`;
const ICO = {
  map: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  ext: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  warn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};
const PROFS = ['Warrior', 'Ranger', 'Monk', 'Necromancer', 'Mesmer', 'Elementalist', 'Assassin', 'Ritualist', 'Paragon', 'Dervish'];
const prof = (k) => PROFESSIONS.find((p) => p.en === k) || { key: 'none', en: k, fr: k };
const AR = { Warrior: 80, Paragon: 80, Ranger: 70, Assassin: 70, Dervish: 70 };
const FAMS = [['all', 'Toutes', 'All'], ['core', 'Core', 'Core'], ['proph', 'Prophecies', 'Prophecies'], ['fac', 'Factions', 'Factions'], ['nf', 'Nightfall', 'Nightfall'], ['eotn', 'Eye of the North', 'Eye of the North']];
const SLOTS = [['Tête', 'Head'], ['Torse', 'Chest'], ['Mains', 'Hands'], ['Jambes', 'Legs'], ['Pieds', 'Feet']];
const matName = (i) => (en() ? MATS[i][0] : MATS[i][1]);
const matIdx = (name) => MATS.findIndex((m) => m[0] === name);
const matChip = (n, i) => `<span class="eg-mat ${MATS[i][3] ? 'rare' : ''}" title="${esc(matName(i))}">${img(WIKI + MATS[i][2])}<b>${nf(n)}</b><span>${esc(matName(i))}</span></span>`;
const platChip = (n) => `<span class="eg-mat plat" title="${esc(tx('Platine', 'Platinum'))}">${img(IMG.plat)}<b>${nf(n)}</b><span>${esc(tx('platine', 'platinum'))}</span></span>`;

export async function mount(root) {
  // Arrivée depuis la carte : { tab, zone | set | wpn }
  const go = state.get('gw1EgGo'); if (go) state.set('gw1EgGo', null);
  let tab = go?.tab || (['zones', 'weapons', 'armor'].includes(state.get('gw1EgTab')) ? state.get('gw1EgTab') : 'zones');
  let zone = go?.zone || (ZONES.some((z) => z.id === state.get('gw1EgZone')) ? state.get('gw1EgZone') : ZONES[0].id);
  let pr = PROFS.includes(state.get('gw1EgProf')) ? state.get('gw1EgProf') : 'Warrior';
  let fam = FAMS.some((f) => f[0] === state.get('gw1EgFam')) ? state.get('gw1EgFam') : 'all';
  let sex = state.get('gw1EgSex') === 'm' ? 'm' : 'f';
  let setId = go?.set || state.get('gw1EgSet') || null;
  if (go?.set) { const s = SETS.find((x) => x.id === go.set); if (s && !s.profs[pr]) pr = Object.keys(s.profs)[0]; fam = 'all'; }
  let skip = new Set(); // pièces décochées (clé = index)
  const wpnFocus = go?.wpn || null;

  const mapBtn = (id, label) => {
    const p = PINS.find((x) => x.id === id); if (!p) return '';
    return `<button type="button" class="btn eg-map" data-pin="${p.id}">${ICO.map}<span>${esc(label || place(p.at))}<small>${esc(t(`gw1m.cont.${p.c}`))}${p.approx ? ` · ${esc(tx('position approx.', 'approx. position'))}` : ''}</small></span></button>`;
  };
  const tabsHtml = () => `<div class="gst-tabs" role="tablist">${[['zones', 'Zones d’élite', 'Elite areas'], ['weapons', 'Armes d’élite', 'Elite weapons'], ['armor', 'Armures d’élite', 'Elite armor']].map(([id, fr, e]) =>
    `<button type="button" role="tab" class="${tab === id ? 'on' : ''}" aria-selected="${tab === id}" data-tab="${id}">${esc(tx(fr, e))}</button>`).join('')}</div>`;

  // ------------------------------------------------------------------ zones d'élite
  const zonesHtml = () => {
    const z = ZONES.find((x) => x.id === zone) || ZONES[0];
    return `<div class="gsg eg-zones">
      <nav class="gsg-nav" aria-label="${esc(tx('Zones d’élite', 'Elite areas'))}">${ZONES.map((x) => `<button type="button" class="${x.id === z.id ? 'on' : ''}" data-zone="${x.id}" aria-current="${x.id === z.id}">${img(x.boss, 'eg-nthumb')}<span><b>${esc(L(x.name))}</b><small>${esc(L(x.short))}</small></span></button>`).join('')}</nav>
      <article class="gsg-body eg-zone">
        <header class="eg-banner" style="--bg:url('${esc(z.img)}')">
          <div><small>${esc(L(z.tag))}</small><h2>${esc(L(z.name))} ${star({ k: 'gw1-endgame', id: z.id, n: L(z.name), s: L(z.tag), i: 'assets/gw1/nav/endgame.webp' })}</h2>
          <div class="eg-facts">${z.facts.map(([k, v]) => `<span><i>${esc(L(k))}</i>${esc(L(v))}</span>`).join('')}</div></div>
          ${img(z.boss, 'eg-boss')}
        </header>
        <p class="gsg-intro">${L(z.intro)}</p>
        <h4 class="gsg-h">${esc(tx('Accès', 'Getting there'))}</h4>
        <div class="eg-access">${z.access.scroll ? img(z.access.scroll, 'gsg-ic', tx('Parchemin de passage', 'Passage scroll')) : ''}<p>${L(z.access.text)}</p></div>
        <div class="eg-maps">${z.access.pins.map((id) => mapBtn(id)).join('')}</div>
        <div class="eg-warn">${ICO.warn}<p>${L(z.warn)}</p></div>
        <h4 class="gsg-h">${esc(tx('Déroulé pas à pas', 'Step-by-step walkthrough'))}</h4>
        <ol class="eg-steps">${z.steps.map((s) => `<li>${s.gem ? img(IMG[s.gem], 'eg-gem') : ''}<div><b>${esc(L(s.q))}</b>${s.who ? ` <small>— ${esc(s.who)}</small>` : ''}<p>${L(s.d)}</p></div></li>`).join('')}</ol>
        <div class="gsg-tip"><b>${esc(tx('À la fin', 'At the end'))}</b> ${L(z.finale)}</div>
        ${z.gems ? `<h4 class="gsg-h">${esc(tx('Obtenir les gemmes de l’angoisse', 'Getting the Anguish gemstones'))}</h4>
          <div class="eg-gems">${z.gems.map((g) => `<div>${img(g.img, 'gsg-ic')}<span><b>${esc(L(g.name))}</b><small>${esc(L(g.where))}</small></span></div>`).join('')}</div>
          <h4 class="gsg-h">${esc(tx('Que faire des gemmes ?', 'What to do with the gems?'))}</h4>
          <div class="eg-trades">${z.trades.map((x) => `<div class="eg-trade"><span class="eg-give">${['margonite', 'stygian', 'titan', 'torment'].map((g) => img(IMG[g], 'eg-gem')).join('')}${x.wpn ? img(IMG.armbrace, 'eg-gem') : ''}</span><span class="eg-tx"><b>${esc(L(x.give))}</b>${ICO.arrow}<b>${esc(L(x.get))}</b><small>${esc(L(x.npc))}</small></span>${img(x.img, 'gsg-ic')}${x.wpn ? `<button type="button" class="btn" data-goto="weapons">${esc(tx('Voir les armes', 'See the weapons'))}</button>` : ''}</div>`).join('')}</div>` : ''}
        <h4 class="gsg-h">${esc(tx('Récompenses', 'Rewards'))}</h4>
        <div class="eg-rewards">${z.rewards.map((r) => `<div>${img(r.img, 'gsg-ic sm')}<span>${L(r.text)}</span></div>`).join('')}</div>
        ${z.id === 'fow' ? `<p><button type="button" class="btn primary" data-goset="obsidian">${esc(tx('Armure d’Obsidienne : composants et coût', 'Obsidian armor: components and cost'))}</button></p>` : ''}
        <h4 class="gsg-h">${esc(tx('Conseils', 'Tips'))}</h4>
        <ul class="gsg-list">${z.tips.map((x) => `<li>${L(x)}</li>`).join('')}</ul>
        <p class="small muted"><a href="https://wiki.guildwars.com/wiki/${z.wiki}" target="_blank" rel="noopener">${ICO.ext} ${esc(tx('Guide complet sur le Guild Wars Wiki (anglais)', 'Full guide on the Guild Wars Wiki'))}</a> · ${esc(tx('Illustrations © ArenaNet.', 'Artwork © ArenaNet.'))}</p>
      </article></div>`;
  };

  // ------------------------------------------------------------------ armes d'élite
  const weaponsHtml = () => `<p class="muted eg-lead">${esc(tx(
    'Deux familles d’armes « de prestige » aux statistiques maximales, exposables dans le monument de la Valeur du Panthéon des Héros. Leur intérêt est surtout esthétique : une arme verte ou dorée parfaite fait aussi bien.',
    'Two “prestige” weapon families with max stats, displayable in the Hall of Monuments Valor monument. Their appeal is mostly cosmetic: a perfect green or gold weapon performs just as well.'))}</p>
    ${WEAPONS.map((w) => `<section class="eg-wpn card ${wpnFocus === w.id ? 'focus' : ''}" id="eg-w-${w.id}">
      <header class="eg-banner sm" style="--bg:url('${esc(w.img)}')"><div><small>${esc(w.camp)}</small><h2>${esc(L(w.name))} ${star({ k: 'gw1-endgame', id: `weapons:${w.id}`, n: L(w.name), s: tx('Armes d’élite', 'Elite weapons'), i: 'assets/gw1/nav/endgame.webp' })}</h2></div></header>
      <div class="eg-wbody">
        <div>
          <p>${L(w.how)}</p>
          <h4 class="gsg-h">${esc(tx('Coût par arme', 'Cost per weapon'))}</h4>
          ${w.cost.mats ? `<div class="eg-mats">${w.cost.mats.map(([n, m]) => matChip(n, matIdx(m))).join('')}${platChip(w.cost.plat)}</div>`
            : `<div class="eg-trade"><span class="eg-give">${['margonite', 'stygian', 'titan', 'torment'].map((g) => img(IMG[g], 'eg-gem')).join('')}</span><span class="eg-tx"><b>${esc(tx('15 × chacune des 4 gemmes', '15 × each of the 4 gems'))}</b>${ICO.arrow}<b>${esc(tx('1 Brassard de vérité', '1 Armbrace of Truth'))}</b>${ICO.arrow}<b>${esc(tx('1 arme', '1 weapon'))}</b></span>${img(IMG.armbrace, 'gsg-ic')}</div>
               <p><button type="button" class="btn" data-zone-go="doa">${esc(tx('Guide du Domaine de l’angoisse', 'Domain of Anguish guide'))}</button></p>`}
          <h4 class="gsg-h">${esc(tx('Améliorations incluses', 'Built-in upgrades'))}</h4>
          <p class="small">${esc(L(w.mods))}</p>
          <div class="eg-maps">${mapBtn(w.pin, w.id === 'destroyer' ? `Balthor Coalforge — ${place("Slavers' Exile")}` : `${tx('Diacre des murmures', 'Deacon of Whispers')} — ${place('Gate of Anguish')}`)}</div>
        </div>
        <div class="eg-wgrid">${w.items.map(([n, src]) => `<figure>${img(src)}<figcaption>${esc(L(n))}</figcaption></figure>`).join('')}</div>
      </div>
    </section>`).join('')}
    <p class="small muted">${esc(tx('Sources : Guild Wars Wiki (Destroyer weapons, Balthor Coalforge, Tormented weapon, Deacon of Whispers). Illustrations © ArenaNet.', 'Sources: Guild Wars Wiki (Destroyer weapons, Balthor Coalforge, Tormented weapon, Deacon of Whispers). Artwork © ArenaNet.'))}</p>`;

  // ------------------------------------------------------------------ armures d'élite
  const setsFor = () => SETS.filter((s) => s.profs[pr] && (fam === 'all' || s.grp === fam));
  const setName = (s) => (en() ? s.en : s.fr);
  const totals = (s, withSkip) => {
    const pcs = s.profs[pr].pc; let plat = 0; const mats = new Map();
    pcs.forEach(([, p, m], i) => { if (withSkip && skip.has(i)) return; plat += p; m.forEach(([n, k]) => mats.set(k, (mats.get(k) || 0) + n)); });
    return { plat, mats: [...mats].sort((a, b) => MATS[a[0]][3] - MATS[b[0]][3] || b[1] - a[1]) };
  };
  const detailHtml = (s) => {
    const d = s.profs[pr]; const pcs = d.pc; const off = pcs.length === 5 ? 0 : 1; const tot = totals(s, true);
    return `<section class="eg-set card" id="eg-set">
      <div class="eg-gal">
        <figure>${img(WIKI + d.f, '', `${setName(s)} (f)`)}<figcaption>${esc(tx('Femme', 'Female'))}</figcaption></figure>
        <figure>${img(WIKI + d.m, '', `${setName(s)} (m)`)}<figcaption>${esc(tx('Homme', 'Male'))}</figcaption></figure>
      </div>
      <div class="eg-sinfo">
        <div class="eg-shead"><img src="assets/gw1/professions/${prof(pr).key}.webp" alt="" width="36" height="36"><div><small>${esc(L(prof(pr)))} · ${esc(tx('Armure', 'Armor'))} ${AR[pr] || 60}</small><h2>${esc(setName(s))} ${star({ k: 'gw1-endgame', id: `armor:${s.id}`, n: setName(s), s: tx('Armures d’élite', 'Elite armor'), i: 'assets/gw1/nav/endgame.webp' })}</h2>${!en() ? `<span class="muted small">${esc(s.en)}</span>` : ''}</div>
          <button type="button" class="icon-btn eg-close" data-set="" aria-label="${esc(tx('Fermer', 'Close'))}">✕</button></div>
        <dl class="eg-dl">
          <dt>${esc(tx('Artisan', 'Crafter'))}</dt><dd><b>${esc(s.npc)}</b> — ${esc(place(s.at))}</dd>
          <dt>${esc(tx('Condition', 'Requirement'))}</dt><dd>${esc(en() ? s.un[1] : s.un[0])}</dd>
        </dl>
        <div class="eg-maps">${mapBtn(s.pin, s.id === 'obsidian' ? tx('Entrée de la Fissure du Malheur', 'Fissure of Woe entrance') : `${s.npc} — ${place(s.at)}`)}${s.id === 'obsidian' ? `<button type="button" class="btn" data-zone-go="fow">${esc(tx('Guide de la Fissure', 'Fissure guide'))}</button>` : ''}</div>
        <table class="data eg-pieces"><thead><tr><th class="eg-ck"></th><th>${esc(tx('Pièce', 'Piece'))}</th><th>${esc(tx('Platine', 'Platinum'))}</th><th>${esc(tx('Composants', 'Components'))}</th></tr></thead>
          <tbody>${pcs.map(([name, p, m], i) => `<tr class="${skip.has(i) ? 'off' : ''}">
            <td class="eg-ck"><input type="checkbox" data-piece="${i}" ${skip.has(i) ? '' : 'checked'} aria-label="${esc(tx('Compter cette pièce', 'Count this piece'))}"></td>
            <td><b>${esc(tx(SLOTS[i + off][0], SLOTS[i + off][1]))}</b><small>${esc(name)}</small></td>
            <td class="num">${nf(p)}</td>
            <td><div class="eg-mats sm">${m.map(([n, k]) => matChip(n, k)).join('')}</div></td></tr>`).join('')}</tbody></table>
        <div class="eg-total">
          <h4 class="gsg-h">${esc(tx('Total', 'Total'))} <small>${esc(tx(`${pcs.length - skip.size} pièce(s) sur ${pcs.length}`, `${pcs.length - skip.size} of ${pcs.length} piece(s)`))}</small></h4>
          <div class="eg-mats">${platChip(tot.plat)}${tot.mats.map(([k, n]) => matChip(n, k)).join('')}</div>
          <p class="small muted">${esc(tx('1 platine = 1 000 pièces d’or. Les matériaux rares (bordure dorée) s’achètent au négociant de matériaux rares ; la coiffe est facultative (décochez-la pour l’exclure).', '1 platinum = 1,000 gold. Rare materials (gold border) come from the rare material trader; headgear is optional (untick it to leave it out).'))}</p>
        </div>
      </div>
    </section>`;
  };
  const armorHtml = () => {
    const list = setsFor();
    const sel = SETS.find((s) => s.id === setId && s.profs[pr]);
    return `<p class="muted eg-lead">${esc(tx(
      'Les armures « prestigieuses » (surnommées « 15k ») ont exactement les mêmes statistiques que l’armure maximale ordinaire : on les porte pour leur apparence. Choisissez votre profession, puis un set pour voir chaque pièce, ses composants et son coût.',
      'Prestige armor (nicknamed “15k armor”) has exactly the same stats as ordinary max armor: it is worn for its looks. Pick your profession, then a set to see each piece, its components and its cost.'))}</p>
      <div class="eg-profs" role="radiogroup" aria-label="${esc(tx('Profession', 'Profession'))}">${PROFS.map((k) => `<button type="button" class="${k === pr ? 'on' : ''}" data-prof="${k}" aria-pressed="${k === pr}" title="${esc(L(prof(k)))}"><img src="assets/gw1/professions/${prof(k).key}.webp" alt=""><span>${esc(L(prof(k)))}</span></button>`).join('')}</div>
      <div class="eg-filters">
        <div class="chips">${FAMS.map(([id, fr, e]) => `<button type="button" class="chip ${fam === id ? 'on' : ''}" data-fam="${id}">${esc(tx(fr, e))}</button>`).join('')}</div>
        <div class="segmented"><button type="button" class="seg ${sex === 'f' ? 'on' : ''}" data-sex="f">${esc(tx('Femme', 'Female'))}</button><button type="button" class="seg ${sex === 'm' ? 'on' : ''}" data-sex="m">${esc(tx('Homme', 'Male'))}</button></div>
      </div>
      ${sel ? detailHtml(sel) : ''}
      <div class="eg-grid">${list.map((s) => { const tt = totals(s, false); const d = s.profs[pr]; return `<button type="button" class="eg-card ${sel && sel.id === s.id ? 'on' : ''}" data-set="${s.id}">
        <span class="eg-cimg">${img(WIKI + (sex === 'm' ? d.m : d.f))}</span>
        <span class="eg-cinfo"><b>${esc(setName(s))}</b><small>${esc(s.npc)} · ${esc(place(s.at))}</small><span class="eg-cplat">${img(IMG.plat)} ${nf(tt.plat)} <i>(${d.pc.length} × ${nf(s.plat)})</i></span></span>
      </button>`; }).join('') || `<p class="muted">${esc(tx('Aucun set pour ce filtre.', 'No set for this filter.'))}</p>`}</div>
      <p class="small muted">${esc(tx('Sources : tables de fabrication du Guild Wars Wiki (pages « Profession Set armor ») et « Prestige armor ». Noms français indicatifs. Illustrations © ArenaNet.', 'Sources: Guild Wars Wiki crafting tables (“Profession Set armor” pages) and “Prestige armor”. Artwork © ArenaNet.'))}</p>`;
  };

  function render() {
    root.innerHTML = tabsHtml() + (tab === 'zones' ? zonesHtml() : tab === 'weapons' ? weaponsHtml() : armorHtml());
  }

  root.addEventListener('click', (e) => {
    const b = (s) => e.target.closest(s);
    let x;
    if ((x = b('[data-tab]'))) { tab = x.dataset.tab; state.set('gw1EgTab', tab); render(); return; }
    if ((x = b('[data-goto]'))) { tab = x.dataset.goto; state.set('gw1EgTab', tab); render(); root.scrollIntoView({ block: 'start' }); return; }
    if ((x = b('[data-zone]'))) { zone = x.dataset.zone; state.set('gw1EgZone', zone); render(); root.querySelector('.eg-zone')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if ((x = b('[data-zone-go]'))) { tab = 'zones'; zone = x.dataset.zoneGo; state.set('gw1EgTab', tab); state.set('gw1EgZone', zone); render(); root.scrollIntoView({ block: 'start' }); return; }
    if ((x = b('[data-goset]'))) { tab = 'armor'; setId = x.dataset.goset; fam = 'all'; skip = new Set(); state.set('gw1EgTab', tab); state.set('gw1EgSet', setId); render(); root.querySelector('#eg-set')?.scrollIntoView({ block: 'start' }); return; }
    if ((x = b('[data-prof]'))) { pr = x.dataset.prof; skip = new Set(); state.set('gw1EgProf', pr); render(); return; }
    if ((x = b('[data-fam]'))) { fam = x.dataset.fam; state.set('gw1EgFam', fam); render(); return; }
    if ((x = b('[data-sex]'))) { sex = x.dataset.sex; state.set('gw1EgSex', sex); render(); return; }
    if ((x = b('[data-set]'))) { const id = x.dataset.set || null; setId = setId === id ? null : id; skip = new Set(); state.set('gw1EgSet', setId); render(); if (setId) root.querySelector('#eg-set')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if ((x = b('[data-pin]'))) { const p = PINS.find((q) => q.id === x.dataset.pin); if (p) { state.set('gw1MapFocus', { c: p.c, pin: p.id }); location.hash = '#/gw1-map'; } }
  });
  root.addEventListener('change', (e) => {
    const c = e.target.closest('[data-piece]'); if (!c) return;
    const i = Number(c.dataset.piece); if (c.checked) skip.delete(i); else skip.add(i);
    let sc = root.parentElement;
    while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    if (!sc || sc === document.body) sc = document.scrollingElement;
    const y = sc.scrollTop; render(); sc.scrollTop = y;
  });
  render();
  if (go?.set) root.querySelector('#eg-set')?.scrollIntoView({ block: 'start' });
  if (wpnFocus) root.querySelector(`#eg-w-${wpnFocus}`)?.scrollIntoView({ block: 'start' });
}
