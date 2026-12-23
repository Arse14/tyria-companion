// Éditeur de build façon GW2Skills ancré au personnage (CDCF Builds & Équipement v1.2 — BLD-06 à BLD-10,
// étendu à la demande : choix des armes, des compétences et des consommables, récapitulatif des effets).
// Profession, race, armure, accessoires et relique restent ceux du personnage.

import * as api from '../api.js';
import * as state from '../state.js';
import { t } from '../i18n.js';
import { esc, uniq } from '../util.js';
import { loading, errorBox, copyWithToast } from '../ui.js';
import { encode } from '../buildcode.js';
import * as SC from '../statcalc.js';
import { grantedBySpec, grantedSkillIds, pickMechanics, pickWeaponSkills } from '../gw2/mechanics.js';

const PROF_COLOR = { Guardian: '#72c1d9', Warrior: '#ffd166', Engineer: '#d09c59', Ranger: '#8cdc82', Thief: '#c08f95',
  Elementalist: '#f68a87', Mesmer: '#b679d5', Necromancer: '#52a76f', Revenant: '#d16e5a' };
const strip = (s) => String(s || '').replace(/<[^>]+>/g, '');
const fmtPct = (n) => `${(Math.round(n * 100) / 100).toLocaleString(undefined, { maximumFractionDigits: 2 })} %`;
const fmt = (n) => Math.round(n).toLocaleString();
const TARGET_ARMOR = 2597; // golem d'entraînement standard
// Dégâts par seconde et par cumul au niveau 80 : base + coefficient × Dégâts par altération
const COND_DMG = { Bleeding: [22, 0.06], Burning: [131, 0.155], Poisoned: [33.5, 0.06], Torment: [31.8, 0.09], Confusion: [11, 0.0975] };
const BOONS = ['Aegis', 'Alacrity', 'Fury', 'Might', 'Protection', 'Quickness', 'Regeneration', 'Resistance', 'Resolution', 'Stability', 'Swiftness', 'Vigor'];
const CONDS = ['Bleeding', 'Blinded', 'Burning', 'Chilled', 'Confusion', 'Crippled', 'Fear', 'Immobile', 'Poisoned', 'Slow', 'Taunt', 'Torment', 'Vulnerability', 'Weakness'];
const CONTROL = ['Stun', 'Daze', 'Knockdown', 'Knockback', 'Launch', 'Pull', 'Float', 'Sink', 'Fear', 'Taunt'];
const AURAS = ['Chaos Aura', 'Dark Aura', 'Fire Aura', 'Frost Aura', 'Light Aura', 'Magnetic Aura', 'Shocking Aura'];
const MISC = ['Stealth', 'Superspeed', 'Barrier', 'Revealed'];
const FIELDS = ['Fire', 'Ice', 'Water', 'Lightning', 'Poison', 'Smoke', 'Dark', 'Ethereal', 'Light'];
const FINISHERS = ['Blast', 'Leap', 'Projectile', 'Whirl'];
const ATT = ['Fire', 'Water', 'Air', 'Earth'];
const MAIN_FLAGS = ['Mainhand', 'TwoHand'];

/**
 * @param {HTMLElement} el
 * @param {object} c personnage complet (/v2/characters?ids=all)
 * @param {object} ctx { reload: () => Promise<object> } recharge le personnage depuis l'API (BLD-09)
 */
export async function renderSimulator(el, c, ctx) {
  // v0.92 — relance dans le même conteneur (autre personnage, « Réinitialiser ») : on nettoie l'instance précédente
  // (écouteurs du document et du conteneur, bulle, MutationObserver) et un compteur de génération écarte les
  // résultats d'un chargement devenu obsolète (course entre deux personnages).
  if (typeof el._simOff === 'function') el._simOff();
  const gen = (el._simGen = (el._simGen || 0) + 1);
  const stale = () => el._simGen !== gen;
  const ac = new AbortController(); const on = { signal: ac.signal };
  let tip = null, obs = null;
  const off = () => { ac.abort(); tip?.remove(); obs?.disconnect(); if (el._simOff === off) el._simOff = null; };
  el._simOff = off;
  el.innerHTML = loading();
  try {
    const prof = c.profession;
    const [profData, account, mods, BD, files] = await Promise.all([
      api.get(`/v2/professions/${prof}`, { params: { v: 'latest' } }),
      api.account('/v2/account').catch(() => ({ access: [] })),
      SC.loadModifiers(),
      SC.loadBuilderData(),
      api.getMany('/v2/files', ['map_profession_trainer', 'map_heropoint', 'map_vendor_armor', 'map_vendor_weapons', 'ui_upgrade_slot_open', 'map_crafting_cook', 'wvw_castle'], { lang: false }).catch(() => new Map()),
    ]);
    if (stale()) return;
    const fileIcon = (id) => files.get(id)?.icon || '';
    const specs = await api.getMany('/v2/specializations', profData.specializations || []);
    if (stale()) return;
    const traitIds = [...specs.values()].flatMap((s) => [...s.minor_traits, ...s.major_traits]);
    const traits = await api.getMany('/v2/traits', traitIds);
    if (stale()) return;

    // Compétences de la profession (armes, profession, soins/utilitaires/élite) + légendes du Revenant
    const W = profData.weapons || {};
    let legends = new Map();
    if (prof === 'Revenant') { const ids = await api.get('/v2/legends').catch(() => []); legends = await api.getMany('/v2/legends', ids).catch(() => new Map()); if (stale()) return; }
    const legendSkillIds = [...legends.values()].flatMap((l) => [l.swap, l.heal, ...(l.utilities || []), l.elite]);
    // v0.66 — compétences accordées par les aptitudes (mécaniques d'élite : linceuls, vertus, tomes, chants…)
    const grantedBy = grantedBySpec(traits, specs);
    const allSkillIds = uniq([...(profData.skills || []).map((x) => x.id), ...Object.values(W).flatMap((w) => (w.skills || []).map((x) => x.id)), ...legendSkillIds, ...grantedSkillIds(traits)].filter(Boolean));
    const [skillsById, skillsEn, traitsEn] = await Promise.all([api.getMany('/v2/skills', allSkillIds), api.getMany('/v2/skills', allSkillIds, { langCode: 'en' }), api.getMany('/v2/traits', traitIds, { langCode: 'en' })]);
    if (stale()) return;

    const eqTabs = c.equipment_tabs?.length ? c.equipment_tabs : [{ tab: 1, name: '', is_active: true, equipment: c.equipment || [] }];
    const bTabs = c.build_tabs || [];
    const S = {
      eq: (eqTabs.find((x) => x.is_active) || eqTabs[0]).tab,
      bt: (bTabs.find((x) => x.is_active) || bTabs[0])?.tab,
      set: 'A', mode: state.get('simMode') === 'wvw' ? 'wvw' : 'pve',
      sim: null, skills: null, legends: null, att: 'Fire', over: {}, food: null, util: null, fxBoth: false,
    };
    const realBuild = () => bTabs.find((x) => x.tab === S.bt)?.build || null;
    // Équipement réel : onglet choisi + objets hors onglet (relique notamment) de /v2/characters
    const realEquipment = () => {
      const tabEq = eqTabs.find((x) => x.tab === S.eq)?.equipment || [];
      const have = new Set(tabEq.map((e) => e.slot));
      const EXTRA = ['Relic', 'HelmAquatic', 'WeaponAquaticA', 'WeaponAquaticB'];
      const extra = (c.equipment || []).filter((e) => !have.has(e.slot) && EXTRA.includes(e.slot) && (!e.tabs || e.tabs.includes(S.eq)));
      return [...tabEq, ...extra];
    };
    const equipment = () => {
      const base = realEquipment().filter((e) => !(e.slot in S.over));
      return [...base, ...Object.values(S.over).filter((x) => x && x !== 'none')];
    };
    const access = account.access || [];

    // Spécialisations proposées (BLD-10)
    const realSpecIds = () => (realBuild()?.specializations || []).map((s) => s?.id).filter(Boolean);
    const allowed = [...specs.values()].filter((s) => !s.elite || SC.eliteAllowed(s.id, access) || realSpecIds().includes(s.id));
    const core = allowed.filter((s) => !s.elite);
    const elites = allowed.filter((s) => s.elite);
    const defaultTraits = (spec) => [0, 1, 2].map((tier) => spec.major_traits[tier * 3]);
    const fromReal = () => [0, 1, 2].map((i) => {
      const s = realBuild()?.specializations?.[i];
      const spec = s?.id && specs.get(s.id);
      if (!spec) return { id: null, traits: [null, null, null] };
      return { id: s.id, traits: [0, 1, 2].map((tier) => (s.traits?.[tier] && spec.major_traits.includes(s.traits[tier]) ? s.traits[tier] : spec.major_traits[tier * 3])) };
    });
    const skillsFromReal = () => { const sk = realBuild()?.skills || {}; return { heal: sk.heal || null, utilities: [0, 1, 2].map((i) => sk.utilities?.[i] || null), elite: sk.elite || null }; };
    const activeTraits = (lines) => lines.flatMap((l) => { const sp = specs.get(l.id); return sp ? [...sp.minor_traits, ...l.traits.filter(Boolean)] : []; });
    const simSpecIds = () => S.sim.map((l) => l.id).filter(Boolean);
    const eliteId = () => (S.sim[2]?.id && specs.get(S.sim[2].id)?.elite ? S.sim[2].id : null);
    const specOk = (spId) => !spId || simSpecIds().includes(spId);

    // Données d'objets (anglais pour le calcul, localisées pour l'affichage) et statistiques
    let gearData = { items: new Map() }, locItems = new Map(), stats = new Map(), consItems = null;
    async function ensureGear() {
      const eq = [...realEquipment(), ...equipment()];
      const ids = uniq(eq.flatMap((e) => [e.id, ...(e.upgrades || []), ...(e.infusions || [])]).filter(Boolean));
      const missing = ids.filter((id) => !locItems.has(id));
      if (missing.length) {
        const [en, loc] = await Promise.all([api.getMany('/v2/items', missing, { langCode: 'en' }), api.items(missing)]);
        en.forEach((v, k) => gearData.items.set(k, v)); loc.forEach((v, k) => locItems.set(k, v));
      }
      const statIds = uniq([...BD.statChoices, ...eq.map((e) => e.stats?.id)].filter((id) => id && !stats.has(id)));
      if (statIds.length) (await api.getMany('/v2/itemstats', statIds)).forEach((v, k) => stats.set(k, v));
    }
    const consumables = () => [S.food, S.util].filter(Boolean).map((id) => [...BD.food, ...BD.util].find((x) => x[0] === id)).filter(Boolean).map(([, fx]) => ({ fx }));
    const calc = (lines, real = false) => SC.compute({ profession: prof, equipment: real ? realEquipment() : equipment(), weaponSet: S.set, traits: activeTraits(lines), data: gearData, mods, mode: S.mode, consumables: real ? [] : consumables() });
    const LBL = (a) => t(`sim.attr.${a}`);
    const API2K = { CritDamage: 'Ferocity', ConditionDuration: 'Expertise', BoonDuration: 'Concentration', Healing: 'HealingPower' };
    const itemAttrs = (e) => {
      if (e?.stats?.attributes) return Object.entries(e.stats.attributes);
      const inf = SC.detailsOf(e, gearData.items)?.details?.infix_upgrade?.attributes || [];
      return inf.map((a) => [a.attribute, a.modifier]);
    };
    const attrText = (e) => itemAttrs(e).filter(([k]) => k !== 'AgonyResistance').map(([k, v]) => `+${v} ${LBL(API2K[k] || k)}`);

    // Types d'armes : noms de l'API objets (LongBow) ↔ clés de /v2/professions (Longbow)
    // Types d'objets ↔ clés de /v2/professions : LongBow/Longbow…, et la lance (objets « Harpoon », utilisable sur terre depuis Janthir Wilds) = Spear
    const ITEM2KEY = { harpoon: 'Spear', spear: 'Spear' };
    const wKey = (type) => { if (!type) return null; const t = String(type).toLowerCase(); const k = ITEM2KEY[t] && Object.keys(W).find((x) => x === ITEM2KEY[t]); return k || Object.keys(W).find((x) => x.toLowerCase() === t) || null; };
    const bdWeapon = (key) => BD.weapons[Object.keys(BD.weapons).find((k) => k.toLowerCase() === String(key).toLowerCase())] || BD.weapons.Hammer;
    const weaponType = (e) => SC.detailsOf(e, gearData.items)?.details?.type;

    let tab = ['skills', 'specs', 'gear'].includes(state.get('simTab')) ? state.get('simTab') : 'specs';
    const raceIcon = BD.races?.[c.race];
    el.innerHTML = `
      <div class="gs-editor" style="--pc:${PROF_COLOR[prof] || '#e5b45a'}">
        <div class="gs-top">
          <div class="gs-sec"><div class="gs-h">${esc(t('sim.profRace'))}</div>
            <div class="gs-row"><span class="gs-slot prof" title="${esc(t(`prof.${prof}`, {}, prof))}">${profData.icon_big ? `<img src="${esc(profData.icon_big)}" alt="">` : ''}</span>
            <span class="gs-slot race" title="${esc(t(`race.${c.race}`, {}, c.race || ''))}">${raceIcon ? `<img src="${esc(raceIcon)}" alt="">` : ''}</span>
            <span class="gs-who"><b>${esc(c.name)}</b><small>${esc(t(`prof.${prof}`, {}, prof))} · ${esc(t(`race.${c.race}`, {}, c.race || ''))} · ${esc(t('sim.level', { n: c.level || 80 }))}</small></span></div></div>
          <div class="gs-sec gs-weap" data-set="A" id="gs-wA"></div>
          <div class="gs-sec gs-weap" data-set="B" id="gs-wB"></div>
          <div class="gs-sec" id="gs-wAq"></div>
          <div class="gs-sec"><div class="gs-h">${esc(t('sim.env'))}</div><div class="gs-row" id="sim-mode"></div></div>
        </div>
        <div class="gs-sub">
          <label>${esc(t('sim.eqTab'))}<select class="input" id="sim-eq">${eqTabs.map((x) => `<option value="${x.tab}" ${x.tab === S.eq ? 'selected' : ''}>${esc(x.name || `${t('sim.tab')} ${x.tab}`)}${x.is_active ? ' ★' : ''}</option>`).join('')}</select></label>
          <label>${esc(t('sim.buildTab'))}<select class="input" id="sim-bt">${bTabs.map((x) => `<option value="${x.tab}" ${x.tab === S.bt ? 'selected' : ''}>${esc(x.build?.name || `${t('sim.tab')} ${x.tab}`)}${x.is_active ? ' ★' : ''}</option>`).join('')}</select></label>
          <span class="badge" id="sim-dirty" hidden>${esc(t('sim.modified'))}</span>
          <span class="small muted">${esc(t('sim.anchored'))}</span>
          <div class="gs-actions">
            <button class="btn" id="sim-copy" title="${esc(t('builds.copyCode'))}">📋 ${esc(t('sim.code'))}</button>
            <button class="btn primary" id="sim-reset" title="${esc(t('sim.resetTip'))}">⟲ ${esc(t('sim.reset'))}</button>
          </div>
        </div>
        <div class="gs-body">
          <nav class="gs-tabs" role="tablist">
            ${[['skills', 'map_profession_trainer', t('sim.skillsTitle')], ['specs', 'map_heropoint', t('sim.specs')], ['gear', 'map_vendor_armor', t('builds.equipment')]].map(([k, f, lb]) => `<button role="tab" data-tab="${k}" title="${esc(lb)}" aria-label="${esc(lb)}">${fileIcon(f) ? `<img src="${esc(fileIcon(f))}" alt="">` : ''}<span>${esc(lb)}</span></button>`).join('')}
          </nav>
          <div class="gs-main" id="gs-main">
            <section class="gs-pane" data-pane="skills"><h3 class="gw-title">${esc(t('sim.skillsTitle'))}<small>${esc(t('sim.skillsHelp'))}</small></h3><div id="sim-skills" class="hp-skills gs-skillbar"></div></section>
            <section class="gs-pane" data-pane="specs"><h3 class="gw-title">${esc(t('sim.specs'))}<small>${esc(t('sim.specsHelp'))}</small></h3><div id="sim-specs" class="hp-lines"></div></section>
            <section class="gs-pane" data-pane="gear"><h3 class="gw-title">${esc(t('builds.equipment'))}<small>${esc(t('sim.gearHelp'))}</small></h3><div id="sim-gear" class="gs-gear"></div></section>
          </div>
          <aside class="gs-attrs" id="sim-attrs"></aside>
        </div>
        <div class="gs-effects" id="sim-effects"></div>
        <div class="gs-sum" id="sim-applied"></div>
      </div>`;
    const $ = (s) => el.querySelector(s);

    // ------------------------------------------------------------------ icônes d'objets
    const itemIcon = (e, cls = '', pickSlot = '') => {
      const click = pickSlot ? `data-wpick="${pickSlot}"` : '';
      if (!e) return `<span class="gs-item empty ${cls}" ${click}></span>`;
      if (e.virtual) {
        const k = wKey(e.virtual.type); const sk = skillsById.get((W[k]?.skills || []).find((x) => x.slot === (/2$/.test(e.slot) ? 'Weapon_4' : 'Weapon_1'))?.id);
        return `<span class="gs-item ${cls} rar-${esc(e.virtual.rarity)} virt" data-tip="item:${e.slot}" ${click}>${sk ? `<img src="${esc(sk.icon)}" alt="">` : ''}</span>`;
      }
      const it = locItems.get(e.id);
      return `<span class="gs-item ${cls} rar-${esc(it?.rarity || '')}" data-tip="item:${e.slot}" ${click}>${it?.icon ? `<img src="${esc(it.icon)}" alt="${esc(it.name)}">` : ''}</span>`;
    };
    const itemName = (e) => (e?.virtual ? `${t(`cr.weapon.${e.virtual.type}`, {}, e.virtual.type)} ${stats.get(e.stats?.id)?.name || ''} (${t(`sim.rarity.${e.virtual.rarity}`)})` : (locItems.get(e?.id)?.name || (e ? `#${e.id}` : '—')));

    function chips() {
      const by = new Map(equipment().map((e) => [e.slot, e]));
      ['A', 'B'].forEach((k) => {
        const box = $(`#gs-w${k}`);
        const has = by.has(`Weapon${k}1`) || by.has(`Weapon${k}2`);
        box.classList.toggle('on', S.set === k);
        box.innerHTML = `<div class="gs-h">${esc(t(k === 'A' ? 'sim.weapon1' : 'sim.weapon2'))}</div>
          <div class="gs-row">${itemIcon(by.get(`Weapon${k}1`), 'sm', `Weapon${k}1`)}${itemIcon(by.get(`Weapon${k}2`), 'sm', `Weapon${k}2`)}
          <button class="gs-swap" data-set="${k}" title="${esc(t('sim.useSet'))}" aria-pressed="${S.set === k}" ${has ? '' : 'disabled'}>${S.set === k ? '●' : '⇄'}</button></div>`;
      });
      $('#gs-wAq').innerHTML = `<div class="gs-h">${esc(t('sim.aquatic'))}</div><div class="gs-row">${itemIcon(by.get('WeaponAquaticA'), 'sm')}${itemIcon(by.get('WeaponAquaticB'), 'sm')}</div>`;
      $('#sim-mode').innerHTML = ['pve', 'wvw'].map((k) => `<button class="gs-env ${S.mode === k ? 'on' : ''}" data-mode="${k}" title="${esc(t(`sim.mode.${k}`))}"><img src="${esc(fileIcon(k === 'pve' ? 'map_heropoint' : 'wvw_castle'))}" alt=""><small>${esc(t(`sim.mode.${k}`))}</small></button>`).join('');
      el.querySelectorAll('.gs-tabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
      el.querySelectorAll('.gs-pane').forEach((p) => { p.hidden = p.dataset.pane !== tab; });
      const bg = specs.get(S.sim[2]?.id)?.background || specs.get(S.sim.find((l) => l.id)?.id)?.background;
      $('#gs-main').style.setProperty('--art', bg ? `url('${bg}')` : 'none');
    }

    // ------------------------------------------------------------------ spécialisations (façon jeu)
    const G = { w: 596, h: 140, hexX: 82, minX: [204, 350, 496], majX: [277, 423, 569], rows: [30, 70, 110], mid: 70 };
    const tierName = (tier) => t(`sim.tier.${tier}`);
    const tipAttr = (kind, id) => `data-tip="${kind}:${id}"`;
    function lineHtml(l, i) {
      const sp = specs.get(l.id);
      const hex = `<button class="hp-hex" data-pick="${i}" style="left:${G.hexX - 62}px;top:${G.mid - 54}px" aria-label="${esc(t('sim.pickSpec'))}" ${sp ? tipAttr('spec', sp.id) : ''}>
          <span class="hp-hex-in">${sp ? `<img src="${esc(sp.icon)}" alt="">` : '<b>+</b>'}</span></button>`;
      if (!sp) return `<div class="hp-line empty" data-slot="${i}"><div class="hp-canvas" style="width:${G.w}px">${hex}<span class="hp-empty">${esc(t(i === 2 ? 'sim.emptyElite' : 'sim.emptyLine'))}</span></div></div>`;
      const ys = [0, 1, 2].map((tier) => G.rows[Math.max(0, sp.major_traits.slice(tier * 3, tier * 3 + 3).indexOf(l.traits[tier]))]);
      const pts = [[G.hexX + 60, G.mid], [G.minX[0], G.mid], [G.majX[0], ys[0]], [G.minX[1], G.mid], [G.majX[1], ys[1]], [G.minX[2], G.mid], [G.majX[2], ys[2]]].map((p) => p.join(',')).join(' ');
      const minors = sp.minor_traits.map((id, tier) => { const tr = traits.get(id); return `<span class="hp-minor" style="left:${G.minX[tier] - 20}px;top:${G.mid - 20}px" ${tipAttr('trait', id)}>${tr ? `<img src="${esc(tr.icon)}" alt="${esc(tr.name)}">` : ''}</span>`; }).join('');
      const majors = [0, 1, 2].map((tier) => sp.major_traits.slice(tier * 3, tier * 3 + 3).map((id, r) => {
        const tr = traits.get(id); const on = l.traits[tier] === id;
        return `<button class="hp-major ${on ? 'on' : ''}" data-trait="${id}" aria-pressed="${on}" aria-label="${esc(`${tierName(tier)} — ${tr?.name || id}`)}" style="left:${G.majX[tier] - 19}px;top:${G.rows[r] - 19}px" ${tipAttr('trait', id)}>${tr ? `<img src="${esc(tr.icon)}" alt="">` : ''}</button>`;
      }).join('')).join('');
      return `<div class="hp-line" data-slot="${i}" style="--bg:url('${esc(sp.background || '')}')">
        <div class="hp-canvas" style="width:${G.w}px">
          <svg class="hp-path" viewBox="0 0 ${G.w} ${G.h}" width="${G.w}" height="${G.h}" aria-hidden="true"><polyline class="glow" points="${pts}"/><polyline class="core" points="${pts}"/></svg>
          ${hex}${minors}${majors}
          <span class="hp-name">${esc(sp.name)}${sp.elite ? ` · ${esc(t('builds.elite'))}` : ''}</span>
        </div></div>`;
    }
    const renderSpecs = () => { $('#sim-specs').innerHTML = S.sim.map(lineHtml).join(''); };
    function openPicker(slot) {
      closePops();
      const used = S.sim.map((l, i) => (i !== slot ? l.id : null));
      const list = slot === 2 ? [...core, ...elites] : core;
      const box = document.createElement('div');
      box.className = 'hp-picker gs-pop-host';
      box.innerHTML = `<div class="small muted" style="grid-column:1/-1">${esc(t(slot === 2 ? 'sim.pickElite' : 'sim.pickSpec'))}</div>${list.map((s) => `<button class="hp-pick ${s.id === S.sim[slot].id ? 'on' : ''}" data-choose="${s.id}" ${used.includes(s.id) ? 'disabled' : ''} ${tipAttr('spec', s.id)}>
        <span class="hp-hex-in sm"><img src="${esc(s.icon)}" alt=""></span><span>${esc(s.name)}${s.elite ? `<small>${esc(t('builds.elite'))}</small>` : ''}</span></button>`).join('')}`;
      box.dataset.slot = slot;
      $(`#sim-specs [data-slot="${slot}"]`).appendChild(box);
    }
    function closePops() { el.querySelectorAll('.hp-picker, .gs-pop').forEach((x) => x.remove()); }

    // ------------------------------------------------------------------ compétences
    const mainKeyOf = (set) => { const by = new Map(equipment().map((e) => [e.slot, e])); return wKey(weaponType(by.get(`Weapon${set}1`))); };
    function weaponSkills(set) {
      const by = new Map(equipment().map((e) => [e.slot, e]));
      return pickWeaponSkills({ W, skillsById, main: mainKeyOf(set), off: wKey(weaponType(by.get(`Weapon${set}2`))), eliteId: eliteId(), attunement: S.att });
    }
    // F1–F5 : version de la spécialisation d'élite active (accordée par ses aptitudes ou marquée), sinon la base ;
    // explosion du Guerrier selon l'arme du set actif.
    function mechanics() {
      return pickMechanics({ profData, skillsById, grantedBy, eliteId: eliteId(), activeTraits: activeTraits(S.sim), mainWeapon: mainKeyOf(S.set), attunement: S.att });
    }
    function professionSkills() {
      const m = mechanics();
      return [1, 2, 3, 4, 5].map((n) => m.find((x) => x.slot === `Profession_${n}`)?.id || null);
    }
    function barSkills() {
      if (prof === 'Revenant') {
        const leg = legends.get(S.legends?.[0]);
        return leg ? [leg.heal, ...(leg.utilities || []), leg.elite] : [null, null, null, null, null];
      }
      return [S.skills.heal, ...S.skills.utilities, S.skills.elite];
    }
    function renderSkills() {
      const icon = (id, key, attrs = '', cls = '') => { const d = id && skillsById.get(id); return `<button class="hp-skill ${d ? '' : 'none'} ${cls}" ${d ? `data-tip="skill:${id}"` : ''} ${attrs}>${d ? `<img src="${esc(d.icon)}" alt="${esc(d.name)}">` : ''}<i>${key}</i></button>`; };
      const fk = professionSkills();
      const fRow = prof === 'Elementalist'
        ? fk.slice(0, 4).map((id, i) => icon(id, `F${i + 1}`, `data-att="${ATT[i]}"`, S.att === ATT[i] ? 'att-on' : '')).join('') + (fk[4] ? icon(fk[4], 'F5') : '')
        : prof === 'Revenant'
          ? (S.legends || []).slice(0, 2).map((lid, i) => { const l = legends.get(lid); return icon(l?.swap, i ? '⇄' : '★', `data-legend="${i}"`); }).join('')
          : fk.map((id, i) => (id ? icon(id, `F${i + 1}`) : '')).join('');
      $('#sim-skills').innerHTML = `
        <div class="hp-fkeys">${fRow}</div>
        <div class="hp-keys"><div class="hp-group">${weaponSkills(S.set).map((id, i) => icon(id, i + 1)).join('')}</div>
        <div class="hp-group">${barSkills().map((id, i) => icon(id, i === 4 ? 0 : i + 6, `data-bar="${i}"`)).join('')}</div></div>
        <p class="small muted" style="margin:8px 0 0;text-align:center">${esc(t(prof === 'Revenant' ? 'sim.legendHelp' : 'sim.barHelp'))}</p>`;
    }
    function openSkillPicker(i, anchor) {
      closePops();
      const pop = document.createElement('div'); pop.className = 'gs-pop';
      if (prof === 'Revenant') {
        const list = [...legends.values()].filter((l) => specOk(skillsById.get(l.swap)?.specialization));
        pop.innerHTML = `<div class="gs-pop-h">${esc(t('sim.pickLegend'))}</div><div class="gs-pop-grid">${list.map((l) => { const s = skillsById.get(l.swap); return `<button class="gs-pop-skill ${S.legends?.[0] === l.id ? 'on' : ''}" data-setlegend="${esc(l.id)}" data-tip="skill:${l.swap}">${s ? `<img src="${esc(s.icon)}" alt="">` : ''}<span>${esc(s?.name || l.id)}</span></button>`; }).join('')}</div>`;
      } else {
        const type = i === 0 ? 'Heal' : i === 4 ? 'Elite' : 'Utility';
        const cur = barSkills();
        const list = (profData.skills || []).filter((x) => x.type === type).map((x) => skillsById.get(x.id)).filter((d) => d && specOk(d.specialization));
        pop.innerHTML = `<div class="gs-pop-h">${esc(t(`sim.pick.${type}`))}</div><div class="gs-pop-grid">${list.map((d) => `<button class="gs-pop-skill ${cur[i] === d.id ? 'on' : ''}" data-setskill="${d.id}" data-baridx="${i}" ${type === 'Utility' && cur.includes(d.id) && cur[i] !== d.id ? 'disabled' : ''} data-tip="skill:${d.id}"><img src="${esc(d.icon)}" alt=""><span>${esc(d.name)}</span></button>`).join('')}</div>`;
      }
      placePop(pop, anchor);
    }
    // Fenêtres de choix flottantes, toujours entièrement visibles dans la fenêtre
    function placePop(pop, anchor) {
      if (!pop.querySelector('.gs-pop-x')) pop.insertAdjacentHTML('afterbegin', `<button class="gs-pop-x" aria-label="${esc(t('common.close', {}, 'Fermer'))}">✕</button>`);
      $('#gs-main').appendChild(pop);
      const r = anchor.getBoundingClientRect(); const w = pop.offsetWidth; const h = pop.offsetHeight;
      const vw = window.innerWidth; const vh = window.innerHeight;
      const left = Math.max(8, Math.min(r.left, vw - w - 8));
      let top = r.bottom + 8;
      if (top + h > vh - 8) top = r.top - h - 8 >= 8 ? r.top - h - 8 : Math.max(8, vh - h - 8);
      pop.style.left = `${left}px`; pop.style.top = `${top}px`;
    }
    el.addEventListener('click', (e) => { if (e.target.closest('.gs-pop-x')) { e.stopPropagation(); closePops(); } }, on);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePops(); }, on);

    // Détail chiffré d'une compétence (dégâts, altérations, avantages, combos…)
    function factsHtml(list, listEn, R) {
      const dmgMult = R.derived.WeaponStrength || 1000;
      const critMult = 1 + (Math.min(100, R.derived.CritChance + R.derived.CritBonus) / 100) * (R.derived.CritDamage / 100 - 1);
      return (list || []).map((f, idx) => {
        const fe = listEn?.[idx]?.type === f.type ? listEn[idx] : f;
        const ic = f.icon ? `<img src="${esc(f.icon)}" alt="">` : '<span class="fx-dot"></span>';
        let txt = '';
        switch (f.type) {
          case 'Damage': {
            const hits = f.hit_count || 1; const dmg = (dmgMult * R.attrs.Power * (f.dmg_multiplier || 0) * hits) / TARGET_ARMOR;
            txt = `${esc(f.text || t('sim.fact.damage'))}${hits > 1 ? ` (${hits}×)` : ''} : <b>${fmt(dmg)}</b> <small>${esc(t('sim.fact.withCrit', { n: fmt(dmg * critMult) }))}</small>`; break;
          }
          case 'Buff': case 'PrefixedBuff': {
            const st = fe.status || f.status || ''; const stacks = f.apply_count || 1; const isCond = CONDS.includes(st) || COND_DMG[st];
            const dur = (f.duration || 0) * (1 + (isCond ? R.derived.ConditionDuration : BOONS.includes(st) ? R.derived.BoonDuration : 0) / 100);
            const cd = COND_DMG[st];
            const dmg = cd ? (cd[0] + cd[1] * R.attrs.ConditionDamage) * dur * stacks : 0;
            txt = `${stacks > 1 ? `${stacks}× ` : ''}${esc(t(`fx.${st}`, {}, f.status || st))}${f.duration ? ` (${(Math.round(dur * 10) / 10).toLocaleString()} s)` : ''}${dmg ? ` : <b>${fmt(dmg)}</b> ${esc(t('sim.fact.condDmg'))}` : ''}${f.description ? `<small> — ${esc(strip(f.description))}</small>` : ''}`; break;
          }
          case 'Recharge': txt = `${esc(t('sim.fact.recharge'))} : <b>${f.value} s</b>`; break;
          case 'Range': txt = `${esc(t('sim.fact.range'))} : <b>${f.value}</b>`; break;
          case 'Radius': case 'Distance': txt = `${esc(f.text || t('sim.fact.radius'))} : <b>${f.distance ?? f.value}</b>`; break;
          case 'Number': txt = `${esc(f.text)} : <b>${f.value}</b>`; break;
          case 'Time': txt = `${esc(f.text)} : <b>${f.duration} s</b>`; break;
          case 'Percent': txt = `${esc(f.text)} : <b>${f.percent} %</b>`; break;
          case 'AttributeAdjust': txt = `${esc(f.text || LBL(API2K[f.target] || f.target))} : <b>${fmt(f.value)}</b>`; break;
          case 'ComboField': txt = `${esc(t('sim.fact.field'))} : <b>${esc(t(`fx.field.${f.field_type}`, {}, f.field_type))}</b>`; break;
          case 'ComboFinisher': txt = `${esc(t('sim.fact.finisher'))} : <b>${esc(t(`fx.fin.${f.finisher_type}`, {}, f.finisher_type))}</b>${f.percent && f.percent < 100 ? ` (${f.percent} %)` : ''}`; break;
          case 'StunBreak': txt = `<b>${esc(t('sim.fact.stunBreak'))}</b>`; break;
          case 'Unblockable': txt = `<b>${esc(t('sim.fact.unblockable'))}</b>`; break;
          case 'NoData': txt = esc(f.text || ''); break;
          default: txt = esc(f.text || f.type || '');
        }
        return txt ? `<div class="gw-fact">${ic}<span>${txt}</span></div>` : '';
      }).join('');
    }

    // ------------------------------------------------------------------ info-bulles
    tip = document.createElement('div'); tip.className = 'gw-tip'; tip.hidden = true; document.body.appendChild(tip);
    const modText = (id) => (mods.traits?.[id] || []).map((m) => {
      const v = (x) => (x && typeof x === 'object' ? x[S.mode] ?? x.pve : x);
      if (m.from) return t('sim.eff.conv', { p: v(m.p), from: LBL(m.from), to: LBL(m.s) });
      if (m.s) return `+${v(m.v)} ${LBL(m.s)}${m.w ? ` (${m.w.map((w) => t(`cr.weapon.${w}`, {}, w)).join(', ')})` : ''}${m.main1h ? ` (${t('sim.main1h')})` : ''}`;
      if (m.crit) return t('sim.eff.crit', { n: v(m.crit) });
      if (m.hp) return t('sim.eff.hp', { n: v(m.hp) });
      return '';
    }).filter(Boolean);
    let lastCalc = null;
    function tipHtml(key) {
      const i = key.indexOf(':'); const kind = key.slice(0, i); const raw = key.slice(i + 1); const id = +raw;
      if (kind === 'trait') {
        const tr = traits.get(id); if (!tr) return '';
        const sp = specs.get(tr.specialization); const minor = sp?.minor_traits.includes(id); const fx = modText(id);
        return `<b class="gw-tip-name">${esc(tr.name)}</b><div class="gw-tip-sub">${esc(sp?.name || '')} · ${esc(minor ? t('sim.minor') : t('sim.major'))} · ${esc(tierName(tr.tier - 1))}</div>
          <p>${esc(strip(tr.description))}</p>${fx.length ? `<div class="gw-tip-fx">${fx.map((x) => `<div>◆ ${esc(x)}</div>`).join('')}</div>` : ''}<div class="gw-facts">${factsHtml(tr.facts, traitsEn.get(id)?.facts, lastCalc)}</div>`;
      }
      if (kind === 'spec') { const sp = specs.get(id); return sp ? `<b class="gw-tip-name">${esc(sp.name)}</b><div class="gw-tip-sub">${esc(sp.elite ? t('sim.eliteSpec') : t('sim.coreSpec'))}</div>` : ''; }
      if (kind === 'item') {
        const e = equipment().find((x) => x.slot === raw); if (!e) return '';
        const it = e.virtual ? null : locItems.get(e.id);
        const def = SC.detailsOf(e, gearData.items)?.details;
        const st = attrText(e);
        const desc = it?.description || (it?.type === 'Relic' ? it?.details?.description : '');
        return `<b class="gw-tip-name rar-${esc(e.virtual?.rarity || it?.rarity || '')}">${esc(itemName(e))}</b><div class="gw-tip-sub">${esc(t(`slot.${raw}`, {}, raw))}${e.stats?.id ? ` · ${esc(stats.get(e.stats.id)?.name || '')}` : ''}</div>
          ${def?.min_power ? `<div class="gw-tip-sub">${esc(t('sim.weaponStrength'))} : ${def.min_power}–${def.max_power}</div>` : ''}${def?.defense ? `<div class="gw-tip-sub">${esc(t('sim.defense'))} : ${def.defense}</div>` : ''}
          ${st.length ? `<div class="gw-tip-fx">${st.map((x) => `<div>${esc(x)}</div>`).join('')}</div>` : ''}${desc ? `<p>${esc(strip(desc))}</p>` : ''}
          ${(e.upgrades || []).concat(e.infusions || []).map((u) => `<div class="gw-tip-sub">◆ ${esc(locItems.get(u)?.name || '')}</div>`).join('')}`;
      }
      if (kind === 'up' || kind === 'cons') {
        const u = locItems.get(id) || consItems?.get(id); if (!u) return '';
        const bon = u.details?.bonuses || []; const buff = u.details?.infix_upgrade?.buff?.description || u.details?.description;
        return `<b class="gw-tip-name rar-${esc(u.rarity)}">${esc(u.name)}</b>${bon.length ? `<div class="gw-tip-fx">${bon.map((x, n) => `<div>(${n + 1}) ${esc(strip(x))}</div>`).join('')}</div>` : ''}${buff ? `<p>${esc(strip(buff)).replace(/\n/g, '<br>')}</p>` : ''}`;
      }
      if (kind === 'skill') {
        const sk = skillsById.get(id); if (!sk) return '';
        const act = activeTraits(S.sim); const en = skillsEn.get(id) || sk;
        const facts = [...(sk.facts || []), ...(sk.traited_facts || []).filter((f) => act.includes(f.requires_trait))];
        const factsEn = [...(en.facts || []), ...(en.traited_facts || []).filter((f) => act.includes(f.requires_trait))];
        return `<b class="gw-tip-name">${esc(sk.name)}</b><div class="gw-tip-sub">${esc(t(`sim.slot.${(sk.slot || '').replace(/_\d$/, '')}`, {}, sk.slot || ''))}${sk.specialization ? ` · ${esc(specs.get(sk.specialization)?.name || '')}` : ''}</div>
          <p>${esc(strip(sk.description))}</p><div class="gw-facts">${factsHtml(facts, factsEn, lastCalc)}</div><div class="gw-tip-note">${esc(t('sim.fact.note'))}</div>`;
      }
      if (kind === 'fx') return `<b class="gw-tip-name">${esc(t(`fx.${raw.split('|')[0]}`, {}, raw.split('|')[0].replace(/^(field|fin)\./, '')))}</b>${raw.split('|')[1] ? `<p>${esc(raw.split('|')[1])}</p>` : `<p class="muted">${esc(t('sim.fxNone'))}</p>`}`;
      return '';
    }
    el.addEventListener('mouseover', (e) => {
      const x = e.target.closest('[data-tip]'); if (!x) return;
      const h = tipHtml(x.dataset.tip); if (!h) return;
      tip.innerHTML = h; tip.hidden = false;
      const r = x.getBoundingClientRect(); const tw = tip.offsetWidth; const th = tip.offsetHeight;
      let left = r.right + 10; if (left + tw > window.innerWidth - 8) left = r.left - tw - 10;
      const top = Math.min(r.top, window.innerHeight - th - 8);
      tip.style.left = `${Math.max(8, left)}px`; tip.style.top = `${Math.max(8, top)}px`;
    }, on);
    el.addEventListener('mouseout', (e) => { if (e.target.closest('[data-tip]') && !e.relatedTarget?.closest?.('[data-tip]')) tip.hidden = true; }, on);
    obs = new MutationObserver(() => { if (!el.isConnected) off(); });
    obs.observe(document.body, { childList: true, subtree: true });

    // ------------------------------------------------------------------ attributs
    function renderAttrs() {
      const sim = calc(S.sim); const real = calc(fromReal(), true);
      lastCalc = sim;
      const d = (a, b, pct = false) => {
        const x = Math.round((a - b) * (pct ? 100 : 1)) / (pct ? 100 : 1);
        return x ? `<span class="sim-delta ${x > 0 ? 'up' : 'down'}">${x > 0 ? '+' : ''}${pct ? `${x.toLocaleString()} %` : x.toLocaleString()}</span>` : '';
      };
      const cell = (k, v, rv, pct) => `<div class="gs-attr" title="${esc(LBL(k))}"><span class="gs-attr-l">${esc(LBL(k))}</span><b>${pct ? fmtPct(v) : fmt(v)}</b>${d(v, rv, pct)}</div>`;
      $('#sim-attrs').innerHTML = `
        <div class="gs-attrs-h"><span class="gw-title-sm">${esc(t('sim.levelH'))}</span><b>${c.level || 80}</b></div>
        <div class="gs-attrs-grid">
          <div>${SC.ATTRS.map((a) => cell(a, sim.attrs[a], real.attrs[a])).join('')}</div>
          <div>${cell('Armor', sim.derived.Armor, real.derived.Armor)}${cell('Health', sim.derived.Health, real.derived.Health)}
            ${cell('CritChance', sim.derived.CritChance, real.derived.CritChance, true)}${cell('CritDamage', sim.derived.CritDamage, real.derived.CritDamage, true)}
            ${cell('ConditionDuration', sim.derived.ConditionDuration, real.derived.ConditionDuration, true)}${cell('BoonDuration', sim.derived.BoonDuration, real.derived.BoonDuration, true)}</div>
        </div>
        ${sim.derived.CritBonus ? `<div class="small muted sim-note">${esc(t('sim.critBonus', { n: sim.derived.CritBonus }))}</div>` : ''}
        <div class="gs-mini">${S.sim.map((l, i) => { const sp = specs.get(l.id); return `<button class="gs-mini-hex" data-goto="${i}" ${sp ? `data-tip="spec:${sp.id}"` : ''}>${sp ? `<img src="${esc(sp.icon)}" alt="${esc(sp.name)}">` : ''}</button>`; }).join('')}</div>
        <p class="small muted" style="margin:8px 0 0">${esc(t('sim.dbVersion', { v: new Date(mods.version).toLocaleDateString() }))} · ${esc(t(`sim.mode.${S.mode}`))} · ${sim.ms.toFixed(1)} ms</p>
        <p class="small muted" style="margin:4px 0 0">${esc(t('sim.scope2'))}</p>`;
      const lines = sim.effects.map((m) => `<li><b>${esc(traits.get(m.trait)?.name || `#${m.trait}`)}</b> — ${esc(modText(m.trait).join(' · '))}</li>`);
      $('#sim-applied').innerHTML = `<span class="gs-sigma">Σ</span><div><b class="gw-title-sm">${esc(t('sim.applied'))}</b>${lines.length ? `<ul class="sim-applied">${uniq(lines).join('')}</ul>` : `<p class="small muted">${esc(t('sim.noneApplied'))}</p>`}
        <p class="small muted" style="margin:6px 0 0">${esc(t('sim.gearTotal'))} ${SC.ATTRS.filter((a) => sim.gearAttrs[a]).map((a) => `${esc(LBL(a))} ${sim.gearAttrs[a]}`).join(' · ')}</p></div>`;
      const dirty = JSON.stringify(S.sim) !== JSON.stringify(fromReal()) || JSON.stringify(S.skills) !== JSON.stringify(skillsFromReal()) || Object.keys(S.over).length || S.food || S.util
        || (prof === 'Revenant' && JSON.stringify(S.legends) !== JSON.stringify(realBuild()?.legends || []));
      $('#sim-dirty').hidden = !dirty;
    }

    // ------------------------------------------------------------------ équipement + consommables
    function renderGear() {
      const by = new Map(equipment().map((e) => [e.slot, e]));
      const upIcons = (e) => [...(e?.upgrades || []), ...(e?.infusions || [])].map((id) => { const u = locItems.get(id); return u ? `<span class="gs-up" data-tip="up:${id}"><img src="${esc(u.icon)}" alt="${esc(u.name)}"></span>` : ''; }).join('');
      const row = (slot, pick = false) => {
        const e = by.get(slot); const def = e && SC.detailsOf(e, gearData.items)?.details;
        const st = e ? attrText(e) : [];
        return `<div class="gs-gslot ${/^Weapon[AB]/.test(slot) && !slot.startsWith(`Weapon${S.set}`) ? 'sim-off' : ''} ${slot in S.over ? 'changed' : ''}">${itemIcon(e, '', pick ? slot : '')}
          <div class="gs-gtxt"><small>${esc(t(`slot.${slot}`, {}, slot))}${pick ? ` · <a href="#" data-wpick="${slot}">${esc(t('sim.change'))}</a>` : ''}</small><span>${esc(e ? itemName(e) : '—')}</span>
          ${e?.stats?.id ? `<em>${esc(stats.get(e.stats.id)?.name || '')}</em>` : ''}
          ${st.length ? `<span class="gs-stats">${st.map(esc).join(' · ')}</span>` : ''}${def?.defense ? `<span class="gs-stats def">${esc(t('sim.defense'))} ${def.defense}</span>` : ''}
          ${e && locItems.get(e.id)?.type === 'Relic' ? `<span class="gs-stats">${esc(strip(locItems.get(e.id)?.details?.description || locItems.get(e.id)?.description || ''))}</span>` : ''}</div>
          <div class="gs-ups">${upIcons(e)}</div></div>`;
      };
      const cons = (kind) => {
        const id = S[kind]; const it = id && consItems?.get(id);
        return `<div class="gs-gslot"><button class="gs-item ${it ? `rar-${esc(it.rarity)}` : 'empty'}" data-cpick="${kind}" ${id ? `data-tip="cons:${id}"` : ''}>${it ? `<img src="${esc(it.icon)}" alt="">` : ''}</button>
          <div class="gs-gtxt"><small>${esc(t(`sim.${kind}`))} · <a href="#" data-cpick="${kind}">${esc(t(id ? 'sim.change' : 'sim.choose'))}</a>${id ? ` · <a href="#" data-cclear="${kind}">${esc(t('sim.remove'))}</a>` : ''}</small>
          <span>${esc(it?.name || t('sim.none'))}</span>${it ? `<span class="gs-stats">${esc(strip(it.details?.description || '')).replace(/\n/g, ' · ')}</span>` : ''}</div></div>`;
      };
      $('#sim-gear').innerHTML = `
        <div class="gs-gcol"><div class="gs-gh gw-title-sm">${esc(t('sim.weapons'))}</div>
          <div class="gs-gsub">${esc(t('sim.weapon1'))}</div>${row('WeaponA1', true)}${row('WeaponA2', true)}
          <div class="gs-gsub">${esc(t('sim.weapon2'))}</div>${row('WeaponB1', true)}${row('WeaponB2', true)}
          <div class="gs-gsub">${esc(t('sim.aquatic'))}</div>${row('WeaponAquaticA')}${row('WeaponAquaticB')}
          <div class="gs-gh gw-title-sm" style="margin-top:10px">${esc(t('sim.consumables'))}</div>${cons('food')}${cons('util')}</div>
        <div class="gs-gcol"><div class="gs-gh gw-title-sm">${esc(t('sim.armor'))}</div>${['Helm', 'Shoulders', 'Coat', 'Gloves', 'Leggings', 'Boots', 'HelmAquatic'].map((s) => row(s)).join('')}</div>
        <div class="gs-gcol"><div class="gs-gh gw-title-sm">${esc(t('sim.trinkets'))}</div>${['Backpack', 'Accessory1', 'Accessory2', 'Amulet', 'Ring1', 'Ring2', 'Relic'].map((s) => row(s)).join('')}</div>`;
    }

    // Choix d'une arme : type autorisé par la profession, statistiques, rareté
    function openWeaponPicker(slot, anchor) {
      closePops();
      const off = /2$/.test(slot);
      const set = slot.slice(6, 7);
      const by = new Map(equipment().map((e) => [e.slot, e]));
      const mainKey = wKey(weaponType(by.get(`Weapon${set}1`)));
      const mainTwo = mainKey && W[mainKey]?.flags?.includes('TwoHand');
      const cur = by.get(slot);
      const types = Object.entries(W).filter(([k, w]) => (off ? w.flags?.includes('Offhand') : w.flags?.some((f) => MAIN_FLAGS.includes(f))) && !/Trident|Speargun|Harpoon/.test(k) && specOk(w.specialization));
      const statList = BD.statChoices.map((id) => stats.get(id)).filter((s) => s?.name).sort((a, b) => a.name.localeCompare(b.name));
      const sel = { type: cur ? wKey(weaponType(cur)) : types[0]?.[0], stat: cur?.stats?.id || statList[0]?.id, rarity: cur?.virtual?.rarity || 'Ascended' };
      const pop = document.createElement('div'); pop.className = 'gs-pop wide';
      const draw = () => {
        pop.innerHTML = `<div class="gs-pop-h">${esc(t(off ? 'sim.pickOffhand' : 'sim.pickMainhand'))} — ${esc(t(set === 'A' ? 'sim.weapon1' : 'sim.weapon2'))}</div>
          ${off && mainTwo ? `<p class="small muted">${esc(t('sim.twoHandNote'))}</p>` : `
          <div class="gs-pop-grid">${types.map(([k, w]) => { const sk = skillsById.get((w.skills || []).find((x) => x.slot === (off ? 'Weapon_4' : 'Weapon_1'))?.id); return `<button class="gs-pop-skill ${sel.type === k ? 'on' : ''}" data-wtype="${esc(k)}">${sk ? `<img src="${esc(sk.icon)}" alt="">` : ''}<span>${esc(t(`cr.weapon.${Object.keys(BD.weapons).find((x) => x.toLowerCase() === k.toLowerCase()) || k}`, {}, k))}${w.flags?.includes('TwoHand') ? `<small>${esc(t('sim.twoHand'))}</small>` : ''}</span></button>`; }).join('')}</div>
          <div class="gs-pop-row"><label>${esc(t('sim.stats'))}<select class="input" data-wstat>${statList.map((s) => `<option value="${s.id}" ${s.id === sel.stat ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
            <span class="chips">${['Exotic', 'Ascended'].map((r) => `<button class="chip ${sel.rarity === r ? 'on' : ''}" data-wrar="${r}">${esc(t(`sim.rarity.${r}`))}</button>`).join('')}</span></div>
          <div class="gs-pop-row"><span class="small muted">${esc(preview())}</span></div>`}
          <div class="gs-pop-row end">${slot in S.over ? `<button class="btn" data-wreset="${slot}">${esc(t('sim.backToReal'))}</button>` : ''}${off && mainTwo ? '' : `<button class="btn primary" data-wapply="${slot}">${esc(t('sim.apply'))}</button>`}</div>`;
      };
      const preview = () => {
        const bd = bdWeapon(sel.type)[sel.rarity] || bdWeapon(sel.type).Ascended;
        const a = SC.weaponAttributes(stats.get(+sel.stat), bd[0]);
        return `${Object.entries(a).map(([k, v]) => `+${v} ${LBL(API2K[k] || k)}`).join(' · ')} · ${t('sim.weaponStrength')} ${bd[1]}–${bd[2]}`;
      };
      pop.addEventListener('click', (e) => {
        const b = e.target.closest('[data-wtype],[data-wrar],[data-wapply],[data-wreset]'); if (!b) return;
        e.stopPropagation();
        if (b.dataset.wtype) { sel.type = b.dataset.wtype; draw(); return; }
        if (b.dataset.wrar) { sel.rarity = b.dataset.wrar; draw(); return; }
        if (b.dataset.wreset) { delete S.over[slot]; if (!off) delete S.over[`Weapon${set}2`]; closePops(); update({ gear: true }); return; }
        const bd = bdWeapon(sel.type)[sel.rarity] || bdWeapon(sel.type).Ascended;
        const itemType = Object.keys(BD.weapons).find((x) => x.toLowerCase() === sel.type.toLowerCase()) || sel.type;
        const prev = realEquipment().find((x) => x.slot === slot);
        S.over[slot] = { slot, virtual: { type: itemType, rarity: sel.rarity, def: bd[3], min: bd[1], max: bd[2] }, stats: { id: +sel.stat, attributes: SC.weaponAttributes(stats.get(+sel.stat), bd[0]) }, upgrades: prev?.upgrades || [], infusions: prev?.infusions || [] };
        if (!off && W[sel.type]?.flags?.includes('TwoHand')) S.over[`Weapon${set}2`] = 'none';
        else if (!off && S.over[`Weapon${set}2`] === 'none') delete S.over[`Weapon${set}2`];
        closePops(); update({ gear: true });
      });
      pop.addEventListener('change', (e) => { if (e.target.matches('[data-wstat]')) { sel.stat = +e.target.value; draw(); } });
      draw(); placePop(pop, anchor);
    }

    // Choix d'un consommable : effets lisibles en badges, filtres par attribut, recherche
    const EN2K = { power: 'Power', precision: 'Precision', toughness: 'Toughness', vitality: 'Vitality', ferocity: 'Ferocity', 'condition damage': 'ConditionDamage', expertise: 'Expertise', concentration: 'Concentration', 'healing power': 'HealingPower', healing: 'HealingPower' };
    const fxBadges = (fx) => (fx || []).map((f) => {
      if (f[0] === 'c') return { k: EN2K[f[1]], txt: t('sim.cons.conv', { to: LBL(EN2K[f[1]] || f[1]), p: f[2], from: LBL(EN2K[f[3]] || f[3]) }) };
      const [, what, n, pct] = f;
      if (pct && what === 'condition duration') return { k: 'ConditionDuration', txt: `+${n} % ${LBL('ConditionDuration')}` };
      if (pct && what === 'boon duration') return { k: 'BoonDuration', txt: `+${n} % ${LBL('BoonDuration')}` };
      if (pct && what.startsWith('critical')) return { k: 'CritChance', txt: `+${n} % ${LBL('CritChance')}` };
      if (/^all/.test(what)) return { k: 'all', txt: t('sim.cons.all', { n }) };
      return { k: EN2K[what], txt: `+${n} ${LBL(EN2K[what] || what)}` };
    });
    async function openConsPicker(kind, anchor) {
      closePops();
      const list = kind === 'food' ? BD.food : BD.util;
      if (!consItems) consItems = await api.items([...BD.food, ...BD.util].map((x) => x[0]));
      if (stale()) return;
      const RANK = { Ascended: 0, Exotic: 1, Rare: 2, Masterwork: 3, Fine: 4, Basic: 5 };
      const rows = list.map(([id, fx]) => ({ id, it: consItems.get(id), b: fxBadges(fx) })).filter((r) => r.it)
        .sort((x, y) => (RANK[x.it.rarity] ?? 9) - (RANK[y.it.rarity] ?? 9) || x.it.name.localeCompare(y.it.name));
      const keys = uniq(rows.flatMap((r) => r.b.map((x) => x.k)).filter(Boolean));
      const f = { k: null, q: '' };
      const pop = document.createElement('div'); pop.className = 'gs-pop cons';
      pop.innerHTML = `<div class="gs-pop-h">${esc(t(`sim.${kind}`))} <small>${esc(t('sim.cons.count', { n: rows.length }))}</small></div>
        <input class="input" data-cq placeholder="${esc(t('sim.searchCons'))}">
        <div class="chips gs-cons-filters"><button class="chip on" data-ck="">${esc(t('sim.cons.allStats'))}</button>${keys.map((k) => `<button class="chip" data-ck="${k}">${esc(k === 'all' ? t('sim.cons.allAttr') : LBL(k))}</button>`).join('')}</div>
        <div class="gs-cons-list">${rows.map((r) => `<button class="gs-cons ${S[kind] === r.id ? 'on' : ''}" data-cset="${r.id}" data-keys="${r.b.map((x) => x.k).join(' ')}" data-name="${esc(`${r.it.name} ${r.b.map((x) => x.txt).join(' ')}`.toLowerCase())}">
          <img src="${esc(r.it.icon)}" alt=""><span class="gs-cons-body"><b class="rar-${esc(r.it.rarity)}">${esc(r.it.name)}</b>
          <span class="gs-cons-fx">${r.b.map((x) => `<em>${esc(x.txt)}</em>`).join('')}</span></span>${S[kind] === r.id ? `<span class="gs-cons-on">✔</span>` : ''}</button>`).join('')}</div>`;
      const apply = () => pop.querySelectorAll('[data-cset]').forEach((b) => { b.hidden = (f.k && !b.dataset.keys.split(' ').includes(f.k)) || (f.q && !b.dataset.name.includes(f.q)); });
      pop.addEventListener('input', (e) => { f.q = e.target.value.toLowerCase().trim(); apply(); });
      pop.addEventListener('click', (e) => {
        const ck = e.target.closest('[data-ck]');
        if (ck) { e.stopPropagation(); f.k = ck.dataset.ck || null; pop.querySelectorAll('[data-ck]').forEach((x) => x.classList.toggle('on', x === ck)); apply(); return; }
        const b = e.target.closest('[data-cset]'); if (!b) return; e.stopPropagation(); S[kind] = +b.dataset.cset; closePops(); update({ gear: true });
      });
      placePop(pop, anchor);
      pop.querySelector('[data-cq]').focus();
    }

    // ------------------------------------------------------------------ récapitulatif des effets
    function renderEffects() {
      const found = new Map(); // nom → sources
      const add = (name, src) => { if (!found.has(name)) found.set(name, new Set()); found.get(name).add(src); };
      const scan = (facts, src) => (facts || []).forEach((f) => {
        if ((f.type === 'Buff' || f.type === 'PrefixedBuff') && f.status) add(f.status, src);
        if (f.type === 'PrefixedBuff' && f.prefix?.status) add(f.prefix.status, src);
        if (f.type === 'ComboField') add(`field:${f.field_type}`, src);
        if (f.type === 'ComboFinisher') add(`fin:${f.finisher_type}`, src);
        const m = (f.text || '').match(/^(Stun|Daze|Knockback|Knockdown|Launch|Pull|Float|Sink)\b/); if (m) add(m[1], src);
        if (/^Barrier$/i.test(f.text || '')) add('Barrier', src);
      });
      // v0.66 — le récapitulatif suit le set d'armes actif (⇄), ou les deux sets sur demande
      const skillIds = uniq([...(S.fxBoth ? [...weaponSkills('A'), ...weaponSkills('B')] : weaponSkills(S.set)), ...professionSkills(), ...barSkills()].filter(Boolean));
      skillIds.forEach((id) => { const s = skillsEn.get(id) || skillsById.get(id); if (s) scan([...(s.facts || []), ...(s.traited_facts || []).filter((f) => activeTraits(S.sim).includes(f.requires_trait))], skillsById.get(id)?.name || s.name); });
      activeTraits(S.sim).forEach((id) => { const tr = traitsEn.get(id) || traits.get(id); if (tr) scan(tr.facts, traits.get(id)?.name || tr.name); });
      // Runes, cachets, relique, consommables : recherche des noms d'effets dans les descriptions (anglais)
      const names = [...BOONS, ...CONDS, ...AURAS, ...MISC, 'Stun', 'Daze', 'Knockdown', 'Knockback', 'Launch', 'Pull', 'Float', 'Sink'];
      const scanText = (txt, src) => { const s = strip(txt); names.forEach((n) => { if (new RegExp(`\\b${n}\\b`, 'i').test(s)) add(n, src); }); };
      equipment().forEach((e) => {
        [e.id, ...(e.upgrades || [])].forEach((id) => { const it = gearData.items.get(id); if (!it) return; const loc = locItems.get(id)?.name || it.name; if (it.type === 'Relic') scanText(`${it.details?.description || ''} ${it.description || ''}`, loc); if (it.details?.type === 'Rune') scanText((it.details.bonuses || []).join(' '), loc); if (it.details?.type === 'Sigil') scanText(it.details?.infix_upgrade?.buff?.description, loc); });
      });
      const I = BD.icons || {};
      const cell = (name, icon, label) => { const src = found.get(name); return `<span class="gs-fx ${src ? 'on' : ''}" data-tip="fx:${esc(name.replace(/^(field|fin):/, '$1.'))}|${esc(src ? [...src].join(', ') : '')}">${icon ? `<img src="${esc(icon)}" alt="${esc(label)}">` : ''}${!icon || /^(field|fin):/.test(name) ? `<i>${esc(label)}</i>` : ''}</span>`; };
      const group = (title, list, icons, pre = '') => `<div class="gs-fxg"><div class="gs-fxh gw-title-sm">${esc(title)}</div><div class="gs-fxrow">${list.map((n) => cell(pre + n, icons?.[n] || (pre === 'field:' ? I.combo?.field : pre === 'fin:' ? I.combo?.finisher : ''), t(pre === 'field:' ? `fx.field.${n}` : pre === 'fin:' ? `fx.fin.${n}` : `fx.${n}`, {}, n))).join('')}</div></div>`;
      const setLbl = t(S.set === 'A' ? 'sim.weapon1' : 'sim.weapon2');
      $('#sim-effects').innerHTML = `<span class="gs-sigma">Σ</span><div class="gs-fxwrap">
        <div class="gs-fxbar"><span class="small muted">${esc(t('sim.fx.scope'))}</span><button class="chip ${S.fxBoth ? '' : 'on'}" data-fxboth="0">${esc(setLbl)}</button><button class="chip ${S.fxBoth ? 'on' : ''}" data-fxboth="1">${esc(t('sim.fx.bothSets'))}</button></div>
        ${group(t('sim.fx.conditions'), CONDS, I.conditions)}${group(t('sim.fx.boons'), BOONS, I.boons)}
        ${group(t('sim.fx.control'), CONTROL, I.control)}${group(t('sim.fx.auras'), AURAS, I.auras)}${group(t('sim.fx.misc'), MISC, I.misc)}
        ${group(t('sim.fx.fields'), FIELDS, null, 'field:')}${group(t('sim.fx.finishers'), FINISHERS, null, 'fin:')}</div>`;
    }

    async function update({ gear = false } = {}) {
      if (gear) await ensureGear();
      if (stale()) return;
      chips(); renderSpecs(); renderAttrs(); renderSkills(); renderGear(); renderEffects();
    }

    // ------------------------------------------------------------------ événements
    $('#sim-specs').addEventListener('click', (e) => {
      const pick = e.target.closest('[data-pick]');
      if (pick) { const open = el.querySelector(`.hp-picker[data-slot="${pick.dataset.pick}"]`); if (open) closePops(); else openPicker(+pick.dataset.pick); return; }
      const ch = e.target.closest('[data-choose]');
      if (ch) {
        const i = +ch.closest('[data-slot]').dataset.slot; const sp = specs.get(+ch.dataset.choose);
        if (!sp || (sp.elite && i !== 2)) return; // règle du jeu : élite en 3e emplacement uniquement
        if (S.sim[i].id !== sp.id) S.sim[i] = { id: sp.id, traits: defaultTraits(sp) };
        tip.hidden = true; closePops(); update(); return;
      }
      const b = e.target.closest('[data-trait]'); if (!b) return;
      const i = +b.closest('[data-slot]').dataset.slot; const id = +b.dataset.trait;
      const sp = specs.get(S.sim[i].id); const pos = sp.major_traits.indexOf(id);
      if (pos < 0) return;
      S.sim[i].traits[Math.floor(pos / 3)] = id;
      update();
    });
    $('#sim-skills').addEventListener('click', (e) => {
      const at = e.target.closest('[data-att]'); if (at) { S.att = at.dataset.att; renderSkills(); return; }
      const lg = e.target.closest('[data-legend]'); if (lg) { if (+lg.dataset.legend === 1 && S.legends?.length > 1) { S.legends = [S.legends[1], S.legends[0]]; update(); } else openSkillPicker(0, lg); return; }
      const b = e.target.closest('[data-bar]'); if (b) openSkillPicker(+b.dataset.bar, b);
    });
    $('#gs-main').addEventListener('click', (e) => {
      const s = e.target.closest('[data-setskill]');
      if (s) { const i = +s.dataset.baridx; const id = +s.dataset.setskill; if (i === 0) S.skills.heal = id; else if (i === 4) S.skills.elite = id; else S.skills.utilities[i - 1] = id; tip.hidden = true; closePops(); update(); return; }
      const l = e.target.closest('[data-setlegend]');
      if (l) { const id = l.dataset.setlegend; S.legends = [id, ...(S.legends || []).filter((x) => x !== id)].slice(0, 2); tip.hidden = true; closePops(); update(); return; }
      const w = e.target.closest('[data-wpick]'); if (w) { e.preventDefault(); openWeaponPicker(w.dataset.wpick, w); return; }
      const cp = e.target.closest('[data-cpick]'); if (cp) { e.preventDefault(); openConsPicker(cp.dataset.cpick, cp); return; }
      const cc = e.target.closest('[data-cclear]'); if (cc) { e.preventDefault(); S[cc.dataset.cclear] = null; update(); }
    });
    el.querySelector('.gs-top').addEventListener('click', (e) => {
      const w = e.target.closest('[data-wpick]');
      if (w) { tab = 'gear'; state.set('simTab', tab); chips(); const tgt = $(`#sim-gear [data-wpick="${w.dataset.wpick}"]`); openWeaponPicker(w.dataset.wpick, tgt || $('#gs-main')); return; }
      const b = e.target.closest('.gs-weap[data-set]'); if (b && !b.querySelector('.gs-swap')?.disabled && S.set !== b.dataset.set) { S.set = b.dataset.set; update({ gear: true }); }
    });
    el.querySelector('.gs-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; state.set('simTab', tab); closePops(); chips(); } });
    $('#sim-attrs').addEventListener('click', (e) => { const b = e.target.closest('[data-goto]'); if (b) { tab = 'specs'; state.set('simTab', tab); chips(); openPicker(+b.dataset.goto); } });
    const docClick = (e) => { if (!e.target.closest('.hp-picker, .gs-pop, [data-pick], [data-goto], [data-bar], [data-legend], [data-wpick], [data-cpick]')) closePops(); };
    document.addEventListener('click', docClick, on);
    $('#sim-effects').addEventListener('click', (e) => { const b = e.target.closest('[data-fxboth]'); if (b) { S.fxBoth = b.dataset.fxboth === '1'; renderEffects(); } });
    $('#sim-mode').addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) { S.mode = b.dataset.mode; state.set('simMode', S.mode); update(); } });
    $('#sim-eq').addEventListener('change', async (e) => { S.eq = +e.target.value; S.over = {}; $('#sim-gear').innerHTML = loading(); await update({ gear: true }); });
    $('#sim-bt').addEventListener('change', (e) => { S.bt = +e.target.value; S.sim = fromReal(); S.skills = skillsFromReal(); S.legends = [...(realBuild()?.legends || [])].filter(Boolean); update(); });
    $('#sim-reset').addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try { const fresh = await ctx.reload(); if (fresh) return renderSimulator(el, fresh, ctx); } catch (err) { el.insertAdjacentHTML('afterbegin', errorBox(err)); }
      btn.disabled = false;
    });
    $('#sim-copy').addEventListener('click', async () => {
      const rb = realBuild() || { profession: prof };
      const build = { ...rb, profession: prof, specializations: S.sim.map((l) => ({ id: l.id, traits: l.traits })), skills: prof === 'Revenant' ? rb.skills : S.skills, legends: prof === 'Revenant' ? S.legends : rb.legends };
      try { copyWithToast(await encode(build, specs), c.name); } catch (err) { el.insertAdjacentHTML('afterbegin', errorBox(err)); }
    });

    S.sim = fromReal();
    S.skills = skillsFromReal();
    S.legends = [...(realBuild()?.legends || [])].filter(Boolean);
    await update({ gear: true });
  } catch (e) { if (!stale()) el.innerHTML = errorBox(e); }
}
