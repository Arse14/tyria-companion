// v0.63 (CDCF Bien débuter & Grimoire v2.0, lot 1 — GRIM-01 à GRIM-06) : Grimoire Guild Wars 2.
// Décision de design (§7 du CDCF) : vue « Barre » par défaut (proposition B : profession → spécialisation → armes →
// barre de compétences comme en jeu, synthèse « Ce que cette barre apporte ») et « Tout voir en liste » (proposition A :
// arborescence profession / base / spécialisations d'élite, sans doublon, fiche épinglée). Aucune clé API requise.

import * as state from '../state.js';
import { getLang } from '../i18n.js';
import { esc, debounce } from '../util.js';
import { loading, errorBox } from '../ui.js';
import { openSub, closeSub } from '../nav-back.js';
import { star, takeGo } from '../favs.js';
import { PROF_COLORS } from '../data/specs.js';
import { weaponName } from '../gw2/meta-sheet.js';
import { loadGrimoire, profIndex, norm, related, chainOf, catLabel, slotLabel, attunementLabel, ATTUNEMENTS, refreshIfOutdated } from '../gw2/grimoire-data.js';
import { skillTooltip, attachSkillHover, hideSkillHover, effectsOf, EFFECTS, effectName, wikiUrl, costHtml } from '../gw2/skill-render.js';
import { LEX_BY_ID } from '../gw2/start/lexicon.js';

const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const SLOTS_W = ['Weapon_1', 'Weapon_2', 'Weapon_3', 'Weapon_4', 'Weapon_5'];
const KEYS_W = ['1', '2', '3', '4', '5'];
const AQUA = new Set(['Spear', 'Trident', 'Speargun', 'Harpoon']);

export async function mount(root) {
  root.innerHTML = loading();
  let G;
  try { G = await loadGrimoire(); } catch (e) { root.innerHTML = errorBox(e); return; }
  if (!root.isConnected) return;

  // ---------- état (mémorisé) ----------
  const saved = state.get('g2grim') || {};
  const qs = new URLSearchParams((location.hash.split('?')[1] || ''));
  if (qs.get('prof') && G.prof(qs.get('prof'))) { saved.prof = qs.get('prof'); saved.spec = 0; history.replaceState(null, '', '#/gw2-grimoire'); }
  // v0.98 — arrivée depuis les Favoris : la compétence s'ouvre dans sa profession
  const want = G.skills.get(Number(takeGo('gw2-grimoire')));
  if (want?.professions?.length && !want.professions.includes(saved.prof)) { saved.prof = want.professions[0]; saved.spec = 0; }
  const st = {
    view: saved.view === 'list' ? 'list' : 'bar',
    prof: G.prof(saved.prof) ? saved.prof : 'Guardian',
    spec: saved.spec || 0, main: saved.main || null, off: saved.off || null, att: ATTUNEMENTS.includes(saved.att) ? saved.att : 'Fire',
    legend: saved.legend || null, bars: saved.bars || {}, traited: !!saved.traited, node: saved.node ?? 0,
  };
  const persist = () => state.set('g2grim', { view: st.view, prof: st.prof, spec: st.spec, main: st.main, off: st.off, att: st.att, legend: st.legend, bars: st.bars, traited: st.traited, node: st.node });
  const f = { q: '', weapon: '', cat: '', slot: '', effect: '', water: false };
  let selected = want?.id || null; // id de la compétence affichée dans la fiche
  let picker = null; // { slotKey, candidates }
  let limit = 120;

  const sk = (id) => G.skills.get(Number(id));
  const idx = () => profIndex(G, st.prof);
  const specs = () => G.specsOf(st.prof).filter((s) => s.elite);
  const specOk = () => (specs().some((s) => s.id === st.spec) ? st.spec : 0);
  const inNode = (e) => e.node === 0 || e.node === specOk();
  const color = () => PROF_COLORS[st.prof] || '#999';
  const dateFmt = (iso) => new Date(iso).toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  const tile = (s, key, cls = '', extra = '') => (s
    ? `<button type="button" class="g2-tile ${cls} ${selected === s.id ? 'on' : ''}" data-skill="${s.id}" ${extra} aria-label="${esc(s.name)}"><img src="${esc(s.icon)}" alt="" loading="lazy">${key ? `<span class="g2-key">${esc(key)}</span>` : ''}</button>`
    : `<button type="button" class="g2-tile empty ${cls}" ${extra} aria-label="${esc(tx('Emplacement vide', 'Empty slot'))}"><span>+</span>${key ? `<span class="g2-key">${esc(key)}</span>` : ''}</button>`);

  // ---------- composition de la barre (vue B) ----------
  function weaponsAvail() { return idx().weapons.filter((w) => w.spec === 0 || w.spec === specOk()); }
  function pickWeaponSkill(w, slot, { off = null } = {}) {
    if (!w) return null;
    let c = w.skills.filter((x) => x.slot === slot && inNode(x));
    if (st.prof === 'Elementalist') c = c.filter((x) => (x.attunement || st.att) === st.att).filter((x) => { const s = sk(x.id); return !s.dual_attunement || s.dual_attunement === st.att; });
    if (c.some((x) => x.offhand)) { const want = off || 'Nothing'; c = c.filter((x) => (x.offhand || 'Nothing') === want) .concat(c.filter((x) => !x.offhand)); }
    // on préfère la version de base ; la variante de spécialisation reste accessible par le sélecteur
    c.sort((a, b) => a.node - b.node);
    return { pick: c[0] ? sk(c[0].id) : null, alts: [...new Map(c.map((x) => [x.id, sk(x.id)])).values()] };
  }
  function compose() {
    const I = idx(); const spec = specOk(); const avail = weaponsAvail();
    const byKey = Object.fromEntries(avail.map((w) => [w.key, w]));
    if (!byKey[st.main]) st.main = (avail.find((w) => w.flags.includes('TwoHand') && (!w.flags.includes('Aquatic') || w.key === 'Spear')) || avail.find((w) => w.flags.includes('Mainhand')) || avail[0])?.key || null;
    const main = byKey[st.main]; const two = main && (main.flags.includes('TwoHand') || main.flags.includes('Aquatic'));
    const offs = avail.filter((w) => w.flags.includes('Offhand') && !w.flags.includes('Aquatic'));
    if (!two && (!st.off || !byKey[st.off] || !byKey[st.off].flags.includes('Offhand'))) st.off = st.off === 'Nothing' ? 'Nothing' : (offs[0]?.key || 'Nothing');
    const off = two ? null : byKey[st.off];
    const weapon = SLOTS_W.map((slot, i) => {
      const src = two || i < 3 ? main : off;
      if (!src) return { slot, key: KEYS_W[i], pick: null, alts: [] };
      return { slot, key: KEYS_W[i], ...pickWeaponSkill(src, slot, { off: two ? null : (off?.key || 'Nothing') }) };
    });
    // mécanique F1–F5
    const mechAll = I.mech.filter((e) => /^Profession_/.test(e.slot) && inNode(e));
    const slots = [...new Set(mechAll.map((e) => e.slot))].sort();
    const legend = st.prof === 'Revenant' ? currentLegend() : null;
    const mech = slots.map((slot) => {
      let c = mechAll.filter((e) => e.slot === slot);
      // les affinités F1–F4 de l'Élémentaliste restent affichées (les surcharges du Cataclyste sont des variantes)
      const keepCore = st.prof === 'Elementalist' && /^Profession_[1-4]$/.test(slot);
      if (spec && !keepCore && c.some((e) => e.node === spec)) c = c.filter((e) => e.node === spec);
      else if (keepCore && c.some((e) => e.node === 0)) c = [...c.filter((e) => e.node === 0), ...c.filter((e) => e.node !== 0)];
      const uniq = [...new Map(c.map((e) => [sk(e.id).name, sk(e.id)])).values()];
      let pick = uniq[0];
      const wt = main?.key; const m = uniq.find((s) => s.weapon_type && s.weapon_type !== 'None' && (s.weapon_type === wt || (wt === 'Spear' && s.weapon_type === 'Spear')));
      if (m) pick = m;
      if (legend && uniq.some((s) => s.id === legend.swap)) pick = sk(legend.swap);
      return { slot, key: slotLabel(slot), pick, alts: uniq };
    });
    // 6 à 0
    const cand = (list) => list.filter(inNode).map((e) => sk(e.id)).filter(Boolean);
    const heals = cand(I.heal), utils = cand(I.utility), elites = cand(I.elite);
    const bk = `${st.prof}:${spec}`; const saved = st.bars[bk] || {};
    let bar;
    if (legend) bar = { heal: sk(legend.heal), utils: legend.utilities.map(sk), elite: sk(legend.elite) };
    else {
      const ok = (id, list) => list.find((s) => s.id === id) || null;
      bar = { heal: ok(saved.heal, heals) || heals[0] || null, utils: [0, 1, 2].map((i) => ok(saved.utils?.[i], utils)), elite: ok(saved.elite, elites) || elites[0] || null };
      bar.utils = bar.utils.map((u, i) => u || utils.filter((s) => !bar.utils.includes(s))[i] || null);
    }
    const tools = [bar.heal, ...bar.utils, bar.elite].map((s) => (s?.toolbelt_skill ? sk(s.toolbelt_skill) : null));
    return { main, off, two, avail, offs, weapon, mech, bar, heals, utils, elites, tools, legend };
  }
  function legendsAvail() {
    return G.legends.filter((l) => { const h = sk(l.heal); const n = h?.specialization || 0; return n === 0 || n === specOk(); });
  }
  function currentLegend() { const L = legendsAvail(); return L.find((l) => l.id === st.legend) || L[0] || null; }
  function setBar(slotKey, s) {
    const bk = `${st.prof}:${specOk()}`; const b = st.bars[bk] || { utils: [] };
    if (slotKey === 'heal') b.heal = s.id; else if (slotKey === 'elite') b.elite = s.id; else if (/^u\d$/.test(slotKey)) { b.utils = b.utils || []; b.utils[Number(slotKey[1])] = s.id; }
    st.bars[bk] = b; persist();
  }

  // ---------- synthèse « Ce que cette barre apporte » ----------
  function summaryHtml(C) {
    const all = [...C.mech.map((m) => m.pick), ...C.weapon.map((w) => w.pick), C.bar.heal, ...C.bar.utils, C.bar.elite, ...C.tools].filter(Boolean);
    const seen = new Set(); const skills = [];
    for (const s of all) for (const c of chainOf(G, s)) if (!seen.has(c.id)) { seen.add(c.id); skills.push(c); }
    const by = { boon: new Map(), condi: new Map(), cc: new Map(), field: new Map(), finisher: new Map(), util: new Map(), other: new Map() };
    for (const s of skills) for (const e of effectsOf(s)) { const m = by[e.kind] || by.other; if (!m.has(e.id)) m.set(e.id, { e, from: [] }); m.get(e.id).from.push(s.name); }
    const row = (label, m) => (m.size ? `<div class="g2-sum-row"><span>${esc(label)}</span><div>${[...m.values()].map(({ e, from }) => `<span class="g2-eff" title="${esc(from.join(', '))}"><img src="${esc(e.icon)}" alt="">${esc(effectName(e))}</span>`).join('')}</div></div>` : '');
    return `<div class="g2-sum">
      ${row(tx('Avantages donnés', 'Boons applied'), by.boon)}${row(tx('Altérations infligées', 'Conditions inflicted'), by.condi)}${row(tx('Contrôles', 'Crowd control'), by.cc)}
      ${row(tx('Zones de combo', 'Combo fields'), by.field)}${row(tx('Coups de grâce', 'Combo finishers'), by.finisher)}${row(tx('Défensif', 'Defensive'), by.util)}${row(tx('Autres effets', 'Other effects'), by.other)}
      ${[...Object.values(by)].every((m) => !m.size) ? `<p class="small muted">${esc(tx('Aucun effet notable détecté dans les facts de l’API.', 'No notable effect found in the API facts.'))}</p>` : ''}
      <p class="small muted g2-sum-note">${esc(tx('Calculé à partir des « facts » de l’API pour les compétences affichées (et leurs chaînes). Survolez un effet pour voir quelles compétences l’apportent.', 'Computed from the API “facts” of the displayed skills (and their chains). Hover an effect to see which skills provide it.'))}</p>
    </div>`;
  }

  // ---------- vue Barre ----------
  function barHtml() {
    const C = compose();
    const chip = (key, on, label, extra = '') => `<button type="button" class="g2-wchip ${on ? 'on' : ''}" ${extra}>${esc(label)}</button>`;
    const grp = (label, ws, attr) => (ws.length ? `<div class="g2-wgrp"><span class="small muted">${esc(label)}</span>${ws.map((w) => chip(w.key, attr === 'main' ? st.main === w.key : st.off === w.key, weaponName(w.key) + (w.spec ? ' ★' : ''), `data-${attr}="${w.key}"`)).join('')}</div>` : '');
    // la lance (Spear) est utilisable sur terre depuis Janthir Wilds : rangée avec les armes à deux mains
    const isAqua = (w) => w.flags.includes('Aquatic') && w.key !== 'Spear';
    const two = C.avail.filter((w) => w.flags.includes('TwoHand') && !isAqua(w));
    const mains = C.avail.filter((w) => w.flags.includes('Mainhand'));
    const aqua = C.avail.filter(isAqua);
    const offRow = !C.two ? `<div class="g2-wgrp"><span class="small muted">${esc(tx('Main gauche', 'Off hand'))}</span>${chip('Nothing', st.off === 'Nothing', tx('Aucune', 'None'), 'data-off="Nothing"')}${C.offs.map((w) => chip(w.key, st.off === w.key, weaponName(w.key) + (w.spec ? ' ★' : ''), `data-off="${w.key}"`)).join('')}</div>` : '';
    const att = st.prof === 'Elementalist' ? `<div class="g2-wgrp g2-att"><span class="small muted">${esc(tx('Affinité', 'Attunement'))}</span>${ATTUNEMENTS.map((a) => `<button type="button" class="g2-wchip att-${a.toLowerCase()} ${st.att === a ? 'on' : ''}" data-att="${a}">${esc(attunementLabel(a))}</button>`).join('')}</div>` : '';
    const leg = st.prof === 'Revenant' ? `<div class="g2-wgrp"><span class="small muted">${esc(tx('Légende', 'Legend'))}</span>${legendsAvail().map((l) => { const s = sk(l.swap); return `<button type="button" class="g2-wchip ${C.legend?.id === l.id ? 'on' : ''}" data-legend="${l.id}"><img src="${esc(s?.icon)}" alt="">${esc(s?.name.replace(/^Posture (de |du |d’|de l')|^Legendary |Stance$/g, '').trim() || l.id)}</button>`; }).join('')}</div>` : '';
    const wtiles = C.weapon.map((w) => tile(w.pick, w.key, 'w', `data-slotkey="${w.slot}" ${w.alts.length > 1 ? 'data-alts="1"' : ''}`)).join('');
    const mtiles = C.mech.map((m) => tile(m.pick, m.key, 'f', `data-slotkey="${m.slot}" ${m.alts.length > 1 ? 'data-alts="1"' : ''}`)).join('');
    const fixed = !!C.legend;
    const utiles = [tile(C.bar.heal, '6', 'heal', fixed ? '' : 'data-slotkey="heal" data-alts="1"'), ...C.bar.utils.map((u, i) => tile(u, String(7 + i), 'util', fixed ? '' : `data-slotkey="u${i}" data-alts="1"`)), tile(C.bar.elite, '0', 'elite', fixed ? '' : 'data-slotkey="elite" data-alts="1"')].join('');
    const tools = C.tools.some(Boolean) ? `<div class="g2-tools">${C.tools.map((t, i) => (t ? tile(t, `F${i + 1}`, 'tool') : '<span class="g2-tile ghost"></span>')).join('')}</div>` : '';
    const sel = selected ? sk(selected) : null;
    return `<section class="card g2-weapbox">
        <div class="g2-steplbl">${esc(tx('2 · Choisissez vos armes', '2 · Choose your weapons'))}${specOk() ? `<span class="small muted"> · ★ ${esc(tx('apportée par la spécialisation', 'added by the specialization'))}</span>` : ''}</div>
        ${grp(tx('Deux mains', 'Two-handed'), two, 'main')}${grp(tx('Main droite', 'Main hand'), mains, 'main')}${offRow}${grp(tx('Sous l’eau', 'Underwater'), aqua, 'main')}${att}${leg}
      </section>
      <section class="card g2-barbox" style="--pc:${color()}">
        <div class="g2-steplbl">${esc(tx('3 · Votre barre de compétences', '3 · Your skill bar'))}<span class="small muted"> · ${esc(tx('cliquez une compétence pour lire sa fiche ; les emplacements 6 à 0 se choisissent', 'click a skill to read its sheet; slots 6 to 0 can be picked'))}</span></div>
        <div class="g2-bar">
          <div class="g2-grp mech">${mtiles}</div>
          <div class="g2-grp weap">${wtiles}</div>
          <div class="g2-grp util">${tools}<div class="g2-utilrow">${utiles}</div></div>
        </div>
        <div id="g2-picker">${pickerHtml(C)}</div>
      </section>
      <div class="g2-two">
        <section class="card g2-sheet" id="g2-sheet">${sheetHtml(sel)}</section>
        <section class="card"><div class="g2-steplbl">${esc(tx('Ce que cette barre apporte', 'What this bar brings'))}</div>${summaryHtml(C)}</section>
      </div>`;
  }
  function pickerHtml(C) {
    if (!picker) return '';
    const k = picker.slotKey; let list = []; let title = '';
    if (k === 'heal') { list = C.heals; title = tx('Compétence de soin (6)', 'Healing skill (6)'); }
    else if (k === 'elite') { list = C.elites; title = tx('Compétence d’élite (0)', 'Elite skill (0)'); }
    else if (/^u\d$/.test(k)) { list = C.utils; title = tx(`Compétence utilitaire (${7 + Number(k[1])})`, `Utility skill (${7 + Number(k[1])})`); }
    else { const w = C.weapon.find((x) => x.slot === k) || C.mech.find((x) => x.slot === k); list = w?.alts || []; title = tx('Variantes de cet emplacement', 'Variants for this slot'); }
    if (!list.length) return '';
    const groups = new Map();
    for (const s of list) { const g = s.specialization && G.specById.get(s.specialization) ? G.name(G.specById.get(s.specialization)) : (s.categories?.[0] ? catLabel(s.categories[0]) : tx('Autres', 'Other')); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(s); }
    return `<div class="g2-pick"><div class="g2-pick-head"><b>${esc(title)}</b><button type="button" class="icon-btn" id="g2-pick-x" aria-label="${esc(tx('Fermer', 'Close'))}">✕</button></div>
      ${[...groups].map(([g, arr]) => `<div class="g2-pick-grp"><span class="small muted">${esc(g)}</span><div>${arr.map((s) => `<button type="button" class="g2-pitem" data-pick="${s.id}" data-skill="${s.id}"><img src="${esc(s.icon)}" alt=""><span>${esc(s.name)}</span></button>`).join('')}</div></div>`).join('')}</div>`;
  }

  // ---------- fiche ----------
  function sheetHtml(s) {
    if (!s) return `<div class="g2-steplbl">${esc(tx('Fiche de la compétence', 'Skill sheet'))}</div><p class="small muted">${esc(tx('Survolez ou cliquez une compétence pour afficher sa fiche complète : description, recharge, facts rendus comme en jeu.', 'Hover or click a skill to show its full sheet: description, recharge and facts rendered as in game.'))}</p>`;
    const hasTraited = (s.traited_facts || []).length > 0;
    const nodeOf = () => { const I = idx(); const all = [...I.weapons.flatMap((w) => w.skills), ...I.mech, ...I.heal, ...I.utility, ...I.elite]; return all.find((x) => x.id === s.id)?.node || 0; };
    const spec = G.specById.get(s.specialization || nodeOf());
    return `<div class="g2-steplbl">${esc(tx('Fiche de la compétence', 'Skill sheet'))}</div>
      ${skillTooltip(G, s, { traited: st.traited })}
      ${hasTraited ? `<label class="small g2-trt"><input type="checkbox" id="g2-traited" ${st.traited ? 'checked' : ''}> ${esc(tx('Afficher les variantes avec aptitude', 'Show traited variants'))}</label>` : ''}
      <div class="g2-actions">
        ${star({ k: 'gw2-grimoire', id: s.id, n: s.name, s: (s.professions || []).length > 1 ? slotLabel(s.slot) : G.name(G.prof(s.professions?.[0] || st.prof)), i: s.icon, p: s.professions?.length === 1 ? s.professions[0] : '' }, { label: true })}
        <button type="button" class="btn" data-copy="${esc(s.chat_link || '')}" ${s.chat_link ? '' : 'disabled'}>${esc(tx('Copier le code de discussion', 'Copy chat link'))} <code>${esc(s.chat_link || '')}</code></button>
        <a class="btn" href="${esc(wikiUrl(s))}" target="_blank" rel="noopener">${esc(tx('Page du wiki', 'Wiki page'))} ↗</a>
        ${spec ? `<a class="btn" href="#/gw2-start?page=specialisations&prof=${esc(s.professions?.[0] || st.prof)}">${esc(tx('Comprendre la spécialisation', 'Understand the specialization'))} ${esc(G.name(spec))} →</a>` : ''}
        ${(() => { const terms = effectsOf(s, { traited: true }).map((e) => LEX_BY_ID.get(e.id) || [...LEX_BY_ID.values()].find((t) => t.icon === e.icon)).filter(Boolean); const u = [...new Map(terms.map((t) => [t.id, t])).values()].slice(0, 4); return u.length ? `<a class="btn" href="#/gw2-start?page=lexique">${esc(tx('Comprendre', 'Understand'))} : ${esc(u.map((t) => (getLang() === 'en' ? t.en : t.fr)).join(', '))} →</a>` : ''; })()}
      </div>
      <p class="small muted">${esc(tx('Source : API officielle /v2/skills', 'Source: official API /v2/skills'))} · ${esc(tx('instantané du', 'snapshot of'))} ${esc(dateFmt(G.meta.at))} · build ${G.meta.build}</p>`;
  }
  function renderSheet() {
    const el = root.querySelector('#g2-sheet'); if (!el) return;
    el.innerHTML = (el.classList.contains('sheet') ? `<button class="g-sheet-x" aria-label="${esc(tx('Fermer', 'Close'))}">✕</button>` : '') + sheetHtml(selected ? sk(selected) : null);
    root.querySelectorAll('.g2-tile.on, .g2-card.on').forEach((x) => x.classList.remove('on'));
    root.querySelectorAll(`[data-skill="${selected}"]`).forEach((x) => { if (x.classList.contains('g2-tile') || x.classList.contains('g2-card')) x.classList.add('on'); });
  }

  // ---------- vue Liste (A) ----------
  function nodeGroups(node) {
    const I = idx(); const isNode = (e) => e.node === node;
    const groups = [];
    const byW = I.weapons.filter((w) => w.skills.some(isNode));
    for (const w of byW) {
      const list = w.skills.filter(isNode);
      const ids = [...new Map(list.map((x) => [x.id, x])).values()];
      groups.push({ kind: 'weapon', title: weaponName(w.key), sub: [w.flags.includes('TwoHand') ? tx('deux mains', 'two-handed') : w.flags.filter((x) => x !== 'Aquatic').map((x) => ({ Mainhand: tx('main droite', 'main hand'), Offhand: tx('main gauche', 'off hand') }[x] || x)).join(' / '), w.flags.includes('Aquatic') ? (w.key === 'Spear' ? tx('terre et sous l’eau', 'land and underwater') : tx('sous l’eau', 'underwater')) : '', w.spec && w.spec === node ? tx('arme débloquée par la spécialisation', 'weapon unlocked by the specialization') : ''].filter(Boolean).join(' · '), items: ids.map((x) => ({ s: sk(x.id), key: x.slot.replace('Weapon_', ''), att: x.attunement, off: x.offhand })) });
    }
    const mech = I.mech.filter(isNode);
    if (mech.length) groups.push({ kind: 'mech', title: tx('Mécanique de profession', 'Profession mechanic'), sub: tx('F1 à F5, linceul, à terre…', 'F1 to F5, shroud, downed…'), items: [...new Map(mech.map((e) => [e.id, e])).values()].map((e) => ({ s: sk(e.id), key: slotLabel(e.slot) })) });
    const byCat = (list, label, key) => {
      const arr = list.filter(isNode); if (!arr.length) return;
      const cats = new Map();
      for (const e of arr) { const s = sk(e.id); const c = s.categories?.[0] ? catLabel(s.categories[0]) : ''; if (!cats.has(c)) cats.set(c, []); cats.get(c).push(s); }
      groups.push({ kind: key, title: label, sub: [...cats.keys()].filter(Boolean).join(' · '), items: [...cats.values()].flat().map((s) => ({ s, key: s.categories?.[0] ? catLabel(s.categories[0]) : '' })) });
    };
    byCat(I.heal, tx('Compétences de soin', 'Healing skills'), 'heal'); byCat(I.utility, tx('Compétences utilitaires', 'Utility skills'), 'util'); byCat(I.elite, tx('Compétences d’élite', 'Elite skills'), 'elite');
    if (node === 0 && I.downed.length) groups.push({ kind: 'downed', title: tx('À terre', 'Downed'), sub: '', items: I.downed.map((e) => ({ s: sk(e.id), key: e.slot.replace('Downed_', '') })) });
    if (node === 0 && I.pets.length) groups.push({ kind: 'pets', title: tx('Familiers', 'Pets'), sub: tx('compétence propre à chaque famille', 'each family’s own skill'), collapsed: true, items: I.pets.flatMap((p) => p.skills.map((x) => ({ s: sk(x.id), key: G.name(p), pet: p }))).filter((x) => x.s) });
    return groups;
  }
  function matches(s) {
    if (!s) return false;
    if (f.weapon && s.weapon_type !== f.weapon) return false;
    if (f.cat && !(s.categories || []).includes(f.cat)) return false;
    if (f.slot && !(s.slot === f.slot || (f.slot === 'Weapon' && /^Weapon_/.test(s.slot || '')) || (f.slot === 'Profession' && /^Profession_/.test(s.slot || '')))) return false;
    if (f.water && (s.flags || []).includes('NoUnderwater')) return false;
    if (f.effect && !effectsOf(s, { traited: true }).some((e) => e.id === f.effect)) return false;
    if (f.q) { const q = norm(f.q); if (!norm(s.name).includes(q) && !norm(s.altName).includes(q) && !norm(s.description).includes(q)) return false; }
    return true;
  }
  const active = () => f.q.trim().length >= 2 || f.weapon || f.cat || f.slot || f.effect || f.water;
  function card(it, { showProf = false } = {}) {
    const s = it.s; if (!s) return '';
    const rel = related(G, s).filter((r) => r.kind !== 'prev' && r.kind !== 'next');
    const sub = [it.key, it.att ? attunementLabel(it.att) : '', it.off ? `${tx('main gauche', 'off hand')} : ${it.off === 'Nothing' ? tx('aucune', 'none') : weaponName(it.off)}` : '', showProf ? (s.professions || []).join(', ') : ''].filter(Boolean).join(' · ');
    return `<div class="g2-cardw"><button type="button" class="g2-card ${selected === s.id ? 'on' : ''}" data-skill="${s.id}" style="--pc:${showProf ? PROF_COLORS[s.professions?.[0]] || color() : color()}">
        <img src="${esc(s.icon)}" alt="" loading="lazy"><span class="g2-ctxt"><b>${esc(s.name)}</b><small>${esc(sub)}</small></span><span class="g2-ccost">${costHtml(s)}</span></button>
      ${rel.length ? `<div class="g2-subs">${rel.map((r) => `<button type="button" class="g2-sub ${selected === r.skill.id ? 'on' : ''}" data-skill="${r.skill.id}" title="${esc(r.skill.name)}"><img src="${esc(r.skill.icon)}" alt=""></button>`).join('')}</div>` : ''}</div>`;
  }
  function listHtml() {
    const I = idx(); const nodes = [{ id: 0, name: tx('Compétences de base', 'Core skills'), icon: I.prof.icon }, ...specs().map((s) => ({ id: s.id, name: G.name(s), icon: s.icon }))];
    if (!nodes.some((n) => n.id === st.node)) st.node = 0;
    const count = (n) => nodeGroups(n).reduce((a, g) => a + g.items.length, 0);
    const tree = `<aside class="card g2-tree"><div class="g2-steplbl">${esc(tx('Arborescence', 'Tree'))}</div>
        ${nodes.map((n) => `<button type="button" class="${st.node === n.id ? 'on' : ''}" data-node="${n.id}"><img src="${esc(n.icon)}" alt=""><span>${esc(n.name)}</span><small>${count(n.id)}</small></button>`).join('')}
        <p class="small muted g2-treenote">${esc(tx('Chaque compétence n’apparaît qu’une fois : les compétences de base ne sont pas répétées sous chaque spécialisation.', 'Each skill appears once: core skills are not repeated under each specialization.'))}</p></aside>`;
    let main;
    if (active()) main = resultsHtml();
    else {
      const groups = nodeGroups(st.node);
      const n = nodes.find((x) => x.id === st.node);
      main = `<header class="g2-nodehead"><img src="${esc(n.icon)}" alt=""><div><h2>${esc(n.name)}</h2><div class="small muted">${esc(G.name(I.prof))} · ${count(st.node)} ${esc(tx('compétences', 'skills'))}${st.node ? ` · ${esc(tx('spécialisation d’élite', 'elite specialization'))}` : ''}</div></div></header>
        ${groups.map((g, i) => `<section class="card g2-grpbox ${g.collapsed ? 'collapsed' : ''}"><button type="button" class="g2-grphead" data-toggle="${i}"><b>${esc(g.title)}</b><span class="small muted">${esc(g.sub)}</span><span class="g2-cnt">${g.items.length}</span></button><div class="g2-grid">${g.items.map((it) => card(it)).join('')}</div></section>`).join('')}`;
    }
    const sel = selected ? sk(selected) : null;
    return `<div class="g2-list">${tree}<main class="g2-main">${main}</main><section class="card g2-sheet" id="g2-sheet">${sheetHtml(sel)}</section></div>`;
  }
  function resultsHtml() {
    const all = [];
    const profFilter = f.q.trim().length >= 2 ? null : st.prof; // une recherche textuelle parcourt toutes les professions
    for (const s of G.skills.values()) {
      if (!s.type || s.type === 'Monster') continue;
      if (profFilter && !(s.professions || []).includes(profFilter)) continue;
      if (matches(s)) all.push(s);
    }
    all.sort((a, b) => (a.professions?.[0] || '').localeCompare(b.professions?.[0] || '') || (a.weapon_type || '').localeCompare(b.weapon_type || '') || (a.slot || '').localeCompare(b.slot || ''));
    const shown = all.slice(0, limit);
    return `<header class="g2-nodehead"><div><h2>${all.length} ${esc(tx('compétences', 'skills'))}</h2><div class="small muted">${esc(profFilter ? `${G.name(G.prof(profFilter))} · ${tx('filtres actifs', 'active filters')}` : tx('toutes professions · triées par profession, arme puis emplacement', 'all professions · sorted by profession, weapon then slot'))}</div></div><button type="button" class="btn" id="g2-clear">${esc(tx('Effacer les filtres', 'Clear filters'))}</button></header>
      <section class="card g2-grpbox"><div class="g2-grid">${shown.map((s) => card({ s, key: [s.weapon_type && s.weapon_type !== 'None' ? weaponName(s.weapon_type) : '', slotLabel(s.slot)].filter(Boolean).join(' · ') }, { showProf: true })).join('')}</div>
      ${all.length > limit ? `<div class="g2-more"><span class="small muted">${shown.length} / ${all.length}</span><button type="button" class="btn" id="g2-more">${esc(tx('Afficher plus', 'Show more'))}</button></div>` : ''}</section>`;
  }

  // ---------- squelette ----------
  function filtersHtml() {
    const I = idx();
    const weapons = [...new Set([...I.weapons.map((w) => w.key)])];
    const cats = [...new Set([...G.skills.values()].filter((s) => (s.professions || []).includes(st.prof)).flatMap((s) => s.categories || []))].sort((a, b) => catLabel(a).localeCompare(catLabel(b)));
    const opt = (v, l, cur) => `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(l)}</option>`;
    return `<select class="input" id="g2-fw" aria-label="${esc(tx('Arme', 'Weapon'))}">${opt('', tx('Toutes les armes', 'All weapons'), f.weapon)}${weapons.map((w) => opt(w, weaponName(w), f.weapon)).join('')}</select>
      <select class="input" id="g2-fc" aria-label="${esc(tx('Catégorie', 'Category'))}">${opt('', tx('Toutes catégories', 'All categories'), f.cat)}${cats.map((c) => opt(c, catLabel(c), f.cat)).join('')}</select>
      <select class="input" id="g2-fs" aria-label="${esc(tx('Emplacement', 'Slot'))}">${opt('', tx('Tous emplacements', 'All slots'), f.slot)}${[['Weapon', tx('Arme', 'Weapon')], ['Heal', tx('Soin', 'Heal')], ['Utility', tx('Utilitaire', 'Utility')], ['Elite', tx('Élite', 'Elite')], ['Profession', tx('Mécanique (F1–F5)', 'Mechanic (F1–F5)')], ['Toolbelt', tx('Ceinture d’outils', 'Tool belt')], ['Pet', tx('Familier', 'Pet')]].map(([v, l]) => opt(v, l, f.slot)).join('')}</select>
      <select class="input" id="g2-fe" aria-label="${esc(tx('Effet', 'Effect'))}">${opt('', tx('Tout effet', 'Any effect'), f.effect)}${['boon', 'condi', 'cc', 'other'].map((k) => `<optgroup label="${esc({ boon: tx('Applique un avantage', 'Applies a boon'), condi: tx('Inflige une altération', 'Inflicts a condition'), cc: tx('Contrôle', 'Crowd control'), other: tx('Autre', 'Other') }[k])}">${EFFECTS.filter((e) => e.kind === k).map((e) => opt(e.id, effectName(e), f.effect)).join('')}</optgroup>`).join('')}${`<optgroup label="${esc(tx('Défensif', 'Defensive'))}">${opt('stunbreak', tx('Brise-étourdissement', 'Stun break'), f.effect)}${opt('unblockable', tx('Imblocable', 'Unblockable'), f.effect)}${opt('reflect', tx('Bloque les projectiles', 'Blocks projectiles'), f.effect)}</optgroup>`}</select>
      <label class="small"><input type="checkbox" id="g2-fu" ${f.water ? 'checked' : ''}> ${esc(tx('Sous l’eau', 'Underwater'))}</label>`;
  }
  function shell() {
    root.innerHTML = `<div class="g2g">
      <div class="g2g-top card">
        <input class="input g2g-q" id="g2-q" type="search" placeholder="${esc(tx('Rechercher une compétence (FR ou EN)…', 'Search a skill (FR or EN)…'))}" autocomplete="off" value="${esc(f.q)}">
        <div class="g2g-view" role="tablist">
          <button type="button" role="tab" data-view="bar" class="${st.view === 'bar' ? 'on' : ''}" aria-selected="${st.view === 'bar'}">${esc(tx('Barre', 'Bar'))}</button>
          <button type="button" role="tab" data-view="list" class="${st.view === 'list' ? 'on' : ''}" aria-selected="${st.view === 'list'}">${esc(tx('Tout voir en liste', 'View all as list'))}</button>
        </div>
        <span class="small muted g2g-meta">${G.meta.skills.toLocaleString(getLang() === 'en' ? 'en-US' : 'fr-FR')} ${esc(tx('compétences', 'skills'))} · ${G.profs.length} ${esc(tx('professions', 'professions'))} · ${esc(tx('API officielle, synchronisée le', 'official API, synced'))} ${esc(dateFmt(G.meta.at))}</span>
        <div class="g2g-filters" id="g2-filters" ${st.view === 'bar' && !f.q ? 'hidden' : ''}>${filtersHtml()}</div>
      </div>
      <section class="card g2-profs">
        <div class="g2-steplbl">${esc(tx('1 · Choisissez une profession', '1 · Choose a profession'))}</div>
        <div class="g2-profrow">${G.profs.map((p) => `<button type="button" class="g2-prof ${p.id === st.prof ? 'on' : ''}" data-prof="${p.id}" style="--pc:${PROF_COLORS[p.id] || '#999'}" aria-label="${esc(G.name(p))}" title="${esc(G.name(p))}"><img src="${esc(p.icon_big || p.icon)}" alt=""><span>${esc(G.name(p))}</span></button>`).join('')}</div>
        <div class="g2-specrow"><span class="small muted">${esc(tx('Spécialisation', 'Specialization'))}</span><button type="button" class="g2-wchip ${!specOk() ? 'on' : ''}" data-spec="0">${esc(tx('Base', 'Core'))}</button>${specs().map((s) => `<button type="button" class="g2-wchip ${specOk() === s.id ? 'on' : ''}" data-spec="${s.id}"><img src="${esc(s.icon)}" alt="">${esc(G.name(s))}</button>`).join('')}</div>
      </section>
      <div id="g2-body"></div>
    </div>`;
  }
  function renderBody() {
    const body = root.querySelector('#g2-body');
    body.innerHTML = st.view === 'bar' && !active() ? barHtml() : (st.view === 'bar' ? `<div class="g2-list solo"><main class="g2-main">${resultsHtml()}</main><section class="card g2-sheet" id="g2-sheet">${sheetHtml(selected ? sk(selected) : null)}</section></div>` : listHtml());
    root.querySelector('#g2-filters').hidden = st.view === 'bar' && !active();
  }
  function renderProfBar() {
    root.querySelectorAll('.g2-prof').forEach((b) => b.classList.toggle('on', b.dataset.prof === st.prof));
    const row = root.querySelector('.g2-specrow');
    row.innerHTML = `<span class="small muted">${esc(tx('Spécialisation', 'Specialization'))}</span><button type="button" class="g2-wchip ${!specOk() ? 'on' : ''}" data-spec="0">${esc(tx('Base', 'Core'))}</button>${specs().map((s) => `<button type="button" class="g2-wchip ${specOk() === s.id ? 'on' : ''}" data-spec="${s.id}"><img src="${esc(s.icon)}" alt="">${esc(G.name(s))}</button>`).join('')}`;
    root.querySelector('#g2-filters').innerHTML = filtersHtml();
  }

  // ---------- fiche en panneau (téléphone) ----------
  const narrow = window.matchMedia('(max-width: 1100px)');
  function openSheet() {
    const pin = root.querySelector('#g2-sheet'); if (!pin) return;
    openSub('g2grim', closeSheet);
    pin.classList.add('sheet'); renderSheet(); pin.scrollTop = 0;
    setTimeout(() => document.addEventListener('pointerdown', sheetOutside, true));
  }
  function closeSheet() {
    closeSub('g2grim');
    const pin = root.querySelector('#g2-sheet'); if (pin) { pin.classList.remove('sheet'); pin.querySelector('.g-sheet-x')?.remove(); }
    document.removeEventListener('pointerdown', sheetOutside, true);
  }
  function sheetOutside(ev) {
    if (!root.isConnected) { document.removeEventListener('pointerdown', sheetOutside, true); return; }
    const pin = root.querySelector('#g2-sheet');
    if (pin?.contains(ev.target) || ev.target.closest?.('[data-skill], #btn-back')) return;
    closeSheet();
  }
  // v0.92 — écouteur nommé, retiré au démontage
  const onNarrow = () => { if (!narrow.matches) closeSheet(); };
  narrow.addEventListener?.('change', onNarrow);

  // ---------- événements ----------
  shell(); renderBody();
  root.addEventListener('click', async (ev) => {
    const t = ev.target;
    const prof = t.closest('[data-prof]'); if (prof) { st.prof = prof.dataset.prof; st.spec = 0; st.main = null; st.off = null; st.node = 0; picker = null; persist(); renderProfBar(); renderBody(); return; }
    const spec = t.closest('[data-spec]'); if (spec) { st.spec = Number(spec.dataset.spec); st.node = st.spec; picker = null; persist(); renderProfBar(); renderBody(); return; }
    const view = t.closest('[data-view]'); if (view) { st.view = view.dataset.view; picker = null; persist(); root.querySelectorAll('[data-view]').forEach((b) => { b.classList.toggle('on', b === view); b.setAttribute('aria-selected', b === view); }); renderBody(); return; }
    const m = t.closest('[data-main]'); if (m) { st.main = m.dataset.main; picker = null; persist(); renderBody(); return; }
    const o = t.closest('[data-off]'); if (o) { st.off = o.dataset.off; picker = null; persist(); renderBody(); return; }
    const a = t.closest('[data-att]'); if (a) { st.att = a.dataset.att; picker = null; persist(); renderBody(); return; }
    const l = t.closest('[data-legend]'); if (l) { st.legend = l.dataset.legend; picker = null; persist(); renderBody(); return; }
    const nd = t.closest('[data-node]'); if (nd) { st.node = Number(nd.dataset.node); persist(); renderBody(); return; }
    const tg = t.closest('[data-toggle]'); if (tg) { tg.closest('.g2-grpbox').classList.toggle('collapsed'); return; }
    if (t.closest('#g2-pick-x')) { picker = null; renderBody(); return; }
    if (t.closest('#g2-clear')) { Object.assign(f, { q: '', weapon: '', cat: '', slot: '', effect: '', water: false }); root.querySelector('#g2-q').value = ''; root.querySelector('#g2-filters').innerHTML = filtersHtml(); renderBody(); return; }
    if (t.closest('#g2-more')) { limit += 120; renderBody(); return; }
    if (t.closest('.g-sheet-x')) { closeSheet(); return; }
    const cp = t.closest('[data-copy]'); if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); cp.classList.add('ok'); setTimeout(() => cp.classList.remove('ok'), 1200); } catch { /* presse-papiers indisponible */ } return; }
    const pk = t.closest('[data-pick]');
    if (pk && picker) { const s = sk(pk.dataset.pick); if (/^(heal|elite|u\d)$/.test(picker.slotKey)) setBar(picker.slotKey, s); selected = s.id; picker = null; renderBody(); return; }
    const sel = t.closest('[data-skill]');
    if (sel) {
      selected = Number(sel.dataset.skill);
      if (sel.dataset.slotkey && sel.dataset.alts) { picker = { slotKey: sel.dataset.slotkey }; const pkEl = root.querySelector('#g2-picker'); if (pkEl) pkEl.innerHTML = pickerHtml(compose()); }
      else if (sel.classList.contains('empty') && sel.dataset.slotkey) { picker = { slotKey: sel.dataset.slotkey }; const pkEl = root.querySelector('#g2-picker'); if (pkEl) pkEl.innerHTML = pickerHtml(compose()); }
      renderSheet();
      if (narrow.matches) openSheet();
      return;
    }
    const empty = t.closest('.g2-tile.empty[data-slotkey]');
    if (empty) { picker = { slotKey: empty.dataset.slotkey }; const pkEl = root.querySelector('#g2-picker'); if (pkEl) pkEl.innerHTML = pickerHtml(compose()); }
  });
  root.addEventListener('change', (ev) => {
    const id = ev.target.id;
    if (id === 'g2-traited') { st.traited = ev.target.checked; persist(); renderSheet(); return; }
    if (id === 'g2-fw') f.weapon = ev.target.value; else if (id === 'g2-fc') f.cat = ev.target.value; else if (id === 'g2-fs') f.slot = ev.target.value; else if (id === 'g2-fe') f.effect = ev.target.value; else if (id === 'g2-fu') f.water = ev.target.checked; else return;
    limit = 120; renderBody();
  });
  root.querySelector('#g2-q').addEventListener('input', debounce((ev) => { f.q = ev.target.value; limit = 120; renderBody(); }, 150));
  const detach = attachSkillHover(root, sk, (s) => skillTooltip(G, s, { traited: st.traited, compact: true }));

  if (want) { if (narrow.matches) openSheet(); else root.querySelector('#g2-sheet')?.scrollIntoView({ block: 'nearest' }); }

  // Mise à jour silencieuse si le jeu a changé de build depuis l'instantané
  refreshIfOutdated().then((fresh) => { if (fresh && root.isConnected) { loadGrimoire().then((g) => { G = g; shell(); renderBody(); }).catch(() => {}); } });

  return () => { detach(); hideSkillHover(); document.removeEventListener('pointerdown', sheetOutside, true); narrow.removeEventListener?.('change', onNarrow); };
}
