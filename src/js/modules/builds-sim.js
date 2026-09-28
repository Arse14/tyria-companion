// Simulateur d'aptitudes ancré au personnage (CDCF Builds & Équipement v1.2 — BLD-06 à BLD-10).
// L'équipement est celui du personnage (immuable) ; seules les spécialisations et aptitudes sont modifiables.

import * as api from '../api.js';
import * as state from '../state.js';
import { t } from '../i18n.js';
import { esc, itemLabel, uniq } from '../util.js';
import { loading, errorBox, copyWithToast } from '../ui.js';
import { encode } from '../buildcode.js';
import * as SC from '../statcalc.js';

const SLOTS = ['Helm', 'Shoulders', 'Coat', 'Gloves', 'Leggings', 'Boots', 'WeaponA1', 'WeaponA2', 'WeaponB1', 'WeaponB2',
  'Backpack', 'Accessory1', 'Accessory2', 'Amulet', 'Ring1', 'Ring2', 'Relic'];
const PROF_COLOR = { Guardian: '#72c1d9', Warrior: '#ffd166', Engineer: '#d09c59', Ranger: '#8cdc82', Thief: '#c08f95',
  Elementalist: '#f68a87', Mesmer: '#b679d5', Necromancer: '#52a76f', Revenant: '#d16e5a' };
const strip = (s) => String(s || '').replace(/<[^>]+>/g, '');
const fmtPct = (n) => `${(Math.round(n * 100) / 100).toLocaleString(undefined, { maximumFractionDigits: 2 })} %`;

/**
 * @param {HTMLElement} el
 * @param {object} c personnage complet (/v2/characters?ids=all)
 * @param {object} ctx { reload: () => Promise<object> } recharge le personnage depuis l'API (BLD-09)
 */
export async function renderSimulator(el, c, ctx) {
  el.innerHTML = loading();
  try {
    const prof = c.profession;
    const [profData, account, mods] = await Promise.all([
      api.get(`/v2/professions/${prof}`),
      api.account('/v2/account').catch(() => ({ access: [] })),
      SC.loadModifiers(),
    ]);
    const specs = await api.getMany('/v2/specializations', profData.specializations || []);
    const traitIds = [...specs.values()].flatMap((s) => [...s.minor_traits, ...s.major_traits]);
    const traits = await api.getMany('/v2/traits', traitIds);

    const eqTabs = c.equipment_tabs?.length ? c.equipment_tabs : [{ tab: 1, name: '', is_active: true, equipment: c.equipment || [] }];
    const bTabs = c.build_tabs || [];
    const S = {
      eq: (eqTabs.find((x) => x.is_active) || eqTabs[0]).tab,
      bt: (bTabs.find((x) => x.is_active) || bTabs[0])?.tab,
      set: 'A',
      mode: state.get('simMode') === 'wvw' ? 'wvw' : 'pve',
      sim: null,
    };
    const realBuild = () => bTabs.find((x) => x.tab === S.bt)?.build || null;
    const equipment = () => eqTabs.find((x) => x.tab === S.eq)?.equipment || [];
    const access = account.access || [];

    // Spécialisations proposées (BLD-10) : profession du personnage, élites limitées aux extensions possédées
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
    const activeTraits = (lines) => lines.flatMap((l) => { const sp = specs.get(l.id); return sp ? [...sp.minor_traits, ...l.traits.filter(Boolean)] : []; });

    // Données d'équipement (objets en anglais pour le calcul, localisés pour l'affichage)
    let gearData = null, locItems = null, stats = null, gearFor = null;
    async function ensureGear() {
      if (gearFor === S.eq) return;
      const eq = equipment();
      gearData = await SC.loadGearData(eq);
      locItems = await api.items(uniq(eq.flatMap((e) => [e.id, ...(e.upgrades || []), ...(e.infusions || [])])));
      stats = await api.getMany('/v2/itemstats', uniq(eq.map((e) => e.stats?.id).filter(Boolean)));
      gearFor = S.eq;
    }

    const calc = (lines) => SC.compute({ profession: prof, equipment: equipment(), weaponSet: S.set, traits: activeTraits(lines), data: gearData, mods, mode: S.mode });

    const RACE_ICON = { Human: '🛡️', Charr: '🐾', Norn: '🐺', Asura: '⚙️', Sylvari: '🌿' };
    let tab = ['skills', 'specs', 'gear'].includes(state.get('simTab')) ? state.get('simTab') : 'specs';
    el.innerHTML = `
      <div class="gs-editor" style="--pc:${PROF_COLOR[prof] || '#e5b45a'}">
        <div class="gs-top">
          <div class="gs-sec"><div class="gs-h">${esc(t('sim.profRace'))}</div>
            <div class="gs-row"><span class="gs-slot prof" title="${esc(t(`prof.${prof}`, {}, prof))}">${profData.icon_big ? `<img src="${esc(profData.icon_big)}" alt="">` : ''}</span>
            <span class="gs-slot race" title="${esc(t(`race.${c.race}`, {}, c.race || ''))}"><b>${RACE_ICON[c.race] || '?'}</b></span>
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
            ${[['skills', '⚔', t('sim.skillsTitle')], ['specs', '⬡', t('sim.specs')], ['gear', '⛨', t('builds.equipment')]].map(([k, ic, lb]) => `<button role="tab" data-tab="${k}" title="${esc(lb)}" aria-label="${esc(lb)}"><span>${ic}</span></button>`).join('')}
          </nav>
          <div class="gs-main" id="gs-main">
            <section class="gs-pane" data-pane="skills"><div class="gs-pane-h">${esc(t('sim.skillsTitle'))}</div><div id="sim-skills" class="hp-skills gs-skillbar"></div></section>
            <section class="gs-pane" data-pane="specs"><div class="gs-pane-h">${esc(t('sim.specs'))}<small>${esc(t('sim.specsHelp'))}</small></div><div id="sim-specs" class="hp-lines"></div></section>
            <section class="gs-pane" data-pane="gear"><div class="gs-pane-h">${esc(t('builds.equipment'))}<small>${esc(t('sim.gearLocked'))}</small></div><div id="sim-gear" class="gs-gear"></div></section>
          </div>
          <aside class="gs-attrs" id="sim-attrs"></aside>
        </div>
        <div class="gs-sum" id="sim-applied"></div>
      </div>`;
    const $ = (s) => el.querySelector(s);

    const itemIcon = (e, cls = '') => {
      if (!e) return `<span class="gs-item empty ${cls}"></span>`;
      const it = locItems?.get(e.id);
      return `<span class="gs-item ${cls} rar-${esc(it?.rarity || '')}" data-tip="item:${e.slot}">${it?.icon ? `<img src="${esc(it.icon)}" alt="${esc(it.name)}">` : ''}</span>`;
    };
    function chips() {
      const by = new Map(equipment().map((e) => [e.slot, e]));
      ['A', 'B'].forEach((k) => {
        const box = $(`#gs-w${k}`);
        const has = by.has(`Weapon${k}1`) || by.has(`Weapon${k}2`);
        box.classList.toggle('on', S.set === k); box.classList.toggle('none', !has);
        box.innerHTML = `<div class="gs-h">${esc(t(k === 'A' ? 'sim.weapon1' : 'sim.weapon2'))}</div>
          <div class="gs-row">${itemIcon(by.get(`Weapon${k}1`), 'sm')}${itemIcon(by.get(`Weapon${k}2`), 'sm')}
          ${has ? `<button class="gs-swap" data-set="${k}" title="${esc(t('sim.useSet'))}" aria-pressed="${S.set === k}">${S.set === k ? '●' : '⇄'}</button>` : ''}</div>`;
      });
      $('#gs-wAq').innerHTML = `<div class="gs-h">${esc(t('sim.aquatic'))}</div><div class="gs-row">${itemIcon(by.get('WeaponAquaticA'), 'sm')}${itemIcon(by.get('WeaponAquaticB'), 'sm')}</div>`;
      $('#sim-mode').innerHTML = ['pve', 'wvw'].map((k) => `<button class="gs-env ${S.mode === k ? 'on' : ''}" data-mode="${k}" title="${esc(t(`sim.mode.${k}`))}">${k === 'pve' ? '🌳' : '🏰'}<small>${esc(t(`sim.mode.${k}`))}</small></button>`).join('');
      el.querySelectorAll('.gs-tabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
      el.querySelectorAll('.gs-pane').forEach((p) => { p.hidden = p.dataset.pane !== tab; });
      const bg = specs.get(S.sim[2]?.id)?.background || specs.get(S.sim.find((l) => l.id)?.id)?.background;
      $('#gs-main').style.setProperty('--art', bg ? `url('${bg}')` : 'none');
    }

    // --- Panneau Héros : lignes de spécialisation façon jeu -----------------------------
    const G = { w: 596, h: 140, hexX: 82, minX: [204, 350, 496], majX: [277, 423, 569], rows: [30, 70, 110], mid: 70 };
    const tierName = (tier) => t(`sim.tier.${tier}`);
    const tipAttr = (kind, id, extra = '') => `data-tip="${kind}:${id}${extra}"`;
    function lineHtml(l, i) {
      const sp = specs.get(l.id);
      const hex = `<button class="hp-hex" data-pick="${i}" style="left:${G.hexX - 62}px;top:${G.mid - 54}px" aria-label="${esc(t('sim.pickSpec'))}" ${sp ? tipAttr('spec', sp.id) : ''}>
          <span class="hp-hex-in">${sp ? `<img src="${esc(sp.icon)}" alt="">` : '<b>+</b>'}</span></button>`;
      if (!sp) {
        return `<div class="hp-line empty" data-slot="${i}"><div class="hp-canvas" style="width:${G.w}px">${hex}
          <span class="hp-empty">${esc(t(i === 2 ? 'sim.emptyElite' : 'sim.emptyLine'))}</span></div></div>`;
      }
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
    function renderSpecs() {
      $('#sim-specs').innerHTML = S.sim.map(lineHtml).join('');
    }
    // Sélecteur de spécialisation (clic sur l'hexagone, comme en jeu)
    function openPicker(slot) {
      closePicker();
      const used = S.sim.map((l, i) => (i !== slot ? l.id : null));
      const list = slot === 2 ? [...core, ...elites] : core;
      const box = document.createElement('div');
      box.className = 'hp-picker';
      box.innerHTML = `<div class="small muted" style="grid-column:1/-1">${esc(t(slot === 2 ? 'sim.pickElite' : 'sim.pickSpec'))}</div>${list.map((s) => `<button class="hp-pick ${s.id === S.sim[slot].id ? 'on' : ''}" data-choose="${s.id}" ${used.includes(s.id) ? 'disabled' : ''} ${tipAttr('spec', s.id)}>
        <span class="hp-hex-in sm"><img src="${esc(s.icon)}" alt=""></span><span>${esc(s.name)}${s.elite ? `<small>${esc(t('builds.elite'))}</small>` : ''}</span></button>`).join('')}
        ${S.sim[slot].id && slot !== 2 ? '' : ''}`;
      box.dataset.slot = slot;
      $(`#sim-specs [data-slot="${slot}"]`).appendChild(box);
    }
    function closePicker() { el.querySelectorAll('.hp-picker').forEach((x) => x.remove()); }

    // Info-bulle façon jeu (aptitudes, spécialisations, compétences)
    const tip = document.createElement('div'); tip.className = 'gw-tip'; tip.hidden = true; document.body.appendChild(tip);
    let skillsById = new Map();
    const modText = (id) => (mods.traits?.[id] || []).map((m) => {
      const v = (x) => (x && typeof x === 'object' ? x[S.mode] ?? x.pve : x);
      if (m.from) return t('sim.eff.conv', { p: v(m.p), from: LBL(m.from), to: LBL(m.s) });
      if (m.s) return `+${v(m.v)} ${LBL(m.s)}${m.w ? ` (${m.w.map((w) => t(`cr.weapon.${w}`, {}, w)).join(', ')})` : ''}${m.main1h ? ` (${t('sim.main1h')})` : ''}`;
      if (m.crit) return t('sim.eff.crit', { n: v(m.crit) });
      if (m.hp) return t('sim.eff.hp', { n: v(m.hp) });
      return '';
    }).filter(Boolean);
    function tipHtml(key) {
      const [kind, raw] = key.split(':'); const id = +raw;
      if (kind === 'trait') {
        const tr = traits.get(id); if (!tr) return '';
        const sp = specs.get(tr.specialization);
        const minor = sp?.minor_traits.includes(id);
        const fx = modText(id);
        return `<b class="gw-tip-name">${esc(tr.name)}</b><div class="gw-tip-sub">${esc(sp?.name || '')} · ${esc(minor ? t('sim.minor') : t('sim.major'))} · ${esc(tierName(tr.tier - 1))}</div>
          <p>${esc(strip(tr.description))}</p>${fx.length ? `<div class="gw-tip-fx">${fx.map((x) => `<div>◆ ${esc(x)}</div>`).join('')}</div>` : ''}`;
      }
      if (kind === 'spec') {
        const sp = specs.get(id); if (!sp) return '';
        return `<b class="gw-tip-name">${esc(sp.name)}</b><div class="gw-tip-sub">${esc(sp.elite ? t('sim.eliteSpec') : t('sim.coreSpec'))}</div>`;
      }
      if (kind === 'item') {
        const e = equipment().find((x) => x.slot === raw); const it = e && locItems.get(e.id); if (!it) return '';
        const st = e.stats?.attributes ? Object.entries(e.stats.attributes).map(([k, v]) => `+${v} ${LBL({ CritDamage: 'Ferocity', ConditionDuration: 'Expertise', BoonDuration: 'Concentration', Healing: 'HealingPower' }[k] || k)}`) : [];
        return `<b class="gw-tip-name rar-${esc(it.rarity)}">${esc(it.name)}</b><div class="gw-tip-sub">${esc(t(`slot.${raw}`, {}, raw))}${e.stats?.id ? ` · ${esc(stats.get(e.stats.id)?.name || '')}` : ''}</div>${st.length ? `<div class="gw-tip-fx">${st.map((x) => `<div>${esc(x)}</div>`).join('')}</div>` : ''}${(e.upgrades || []).concat(e.infusions || []).map((u) => `<div class="gw-tip-sub">◆ ${esc(locItems.get(u)?.name || '')}</div>`).join('')}`;
      }
      if (kind === 'up') {
        const u = locItems.get(id); if (!u) return '';
        const bon = u.details?.bonuses || []; const buff = u.details?.infix_upgrade?.buff?.description;
        return `<b class="gw-tip-name rar-${esc(u.rarity)}">${esc(u.name)}</b>${bon.length ? `<div class="gw-tip-fx">${bon.map((x, i) => `<div>(${i + 1}) ${esc(strip(x))}</div>`).join('')}</div>` : ''}${buff ? `<p>${esc(strip(buff))}</p>` : ''}`;
      }
      if (kind === 'skill') {
        const sk = skillsById.get(id); if (!sk) return '';
        const rc = (sk.facts || []).find((f) => f.type === 'Recharge');
        return `<b class="gw-tip-name">${esc(sk.name)}</b>${rc ? `<div class="gw-tip-sub">⟳ ${rc.value} s</div>` : ''}<p>${esc(strip(sk.description))}</p>`;
      }
      return '';
    }
    el.addEventListener('mouseover', (e) => {
      const x = e.target.closest('[data-tip]'); if (!x) return;
      const h = tipHtml(x.dataset.tip); if (!h) return;
      tip.innerHTML = h; tip.hidden = false;
      const r = x.getBoundingClientRect(); const tw = tip.offsetWidth; const th = tip.offsetHeight;
      let left = r.right + 10; if (left + tw > window.innerWidth - 8) left = r.left - tw - 10;
      let top = Math.min(r.top, window.innerHeight - th - 8);
      tip.style.left = `${Math.max(8, left)}px`; tip.style.top = `${Math.max(8, top)}px`;
    });
    el.addEventListener('mouseout', (e) => { if (e.target.closest('[data-tip]') && !e.relatedTarget?.closest?.('[data-tip]')) tip.hidden = true; });
    const obs = new MutationObserver(() => { if (!el.isConnected) { tip.remove(); obs.disconnect(); } });
    obs.observe(document.body, { childList: true, subtree: true });

    const LBL = (a) => t(`sim.attr.${a}`);
    function renderAttrs() {
      const sim = calc(S.sim);
      const real = calc(fromReal());
      const d = (a, b, pct = false) => {
        const x = Math.round((a - b) * (pct ? 100 : 1)) / (pct ? 100 : 1);
        if (!x) return '';
        return `<span class="sim-delta ${x > 0 ? 'up' : 'down'}">${x > 0 ? '+' : ''}${pct ? `${x.toLocaleString()} %` : x.toLocaleString()}</span>`;
      };
      const row = (a) => `<div class="sim-row"><span>${esc(LBL(a))}</span><b>${sim.attrs[a].toLocaleString()}</b>${d(sim.attrs[a], real.attrs[a])}</div>`;
      const drow = (k, v, rv, pct) => `<div class="sim-row"><span>${esc(LBL(k))}</span><b>${pct ? fmtPct(v) : Math.round(v).toLocaleString()}</b>${d(v, rv, pct)}</div>`;
      const cell = (k, v, rv, pct) => `<div class="gs-attr" title="${esc(LBL(k))}"><span class="gs-attr-l">${esc(LBL(k))}</span><b>${pct ? fmtPct(v) : Math.round(v).toLocaleString()}</b>${d(v, rv, pct)}</div>`;
      $('#sim-attrs').innerHTML = `
        <div class="gs-attrs-h"><span>${esc(t('sim.levelH'))}</span><b>${c.level || 80}</b></div>
        <div class="gs-attrs-grid">
          <div>${SC.ATTRS.map((a) => cell(a, sim.attrs[a], real.attrs[a])).join('')}</div>
          <div>${cell('Armor', sim.derived.Armor, real.derived.Armor)}${cell('Health', sim.derived.Health, real.derived.Health)}
            ${cell('CritChance', sim.derived.CritChance, real.derived.CritChance, true)}${cell('CritDamage', sim.derived.CritDamage, real.derived.CritDamage, true)}
            ${cell('ConditionDuration', sim.derived.ConditionDuration, real.derived.ConditionDuration, true)}${cell('BoonDuration', sim.derived.BoonDuration, real.derived.BoonDuration, true)}</div>
        </div>
        ${sim.derived.CritBonus ? `<div class="small muted sim-note">${esc(t('sim.critBonus', { n: sim.derived.CritBonus }))}</div>` : ''}
        <div class="gs-mini">${S.sim.map((l, i) => { const sp = specs.get(l.id); return `<button class="gs-mini-hex" data-goto="${i}" ${sp ? `data-tip="spec:${sp.id}"` : ''}>${sp ? `<img src="${esc(sp.icon)}" alt="${esc(sp.name)}">` : ''}</button>`; }).join('')}</div>
        <p class="small muted" style="margin:8px 0 0">${esc(t('sim.dbVersion', { v: new Date(mods.version).toLocaleDateString() }))} · ${esc(t(`sim.mode.${S.mode}`))} · ${sim.ms.toFixed(1)} ms</p>
        <p class="small muted" style="margin:4px 0 0">${esc(t('sim.scope'))}</p>`;
      // Bonus d'aptitudes appliqués
      const before = sim.gearAttrs;
      const lines = sim.effects.map((m) => {
        const tr = traits.get(m.trait);
        const v = (x) => (x && typeof x === 'object' ? x[S.mode] ?? x.pve : x);
        let txt;
        if (m.from) txt = t('sim.eff.conv', { p: v(m.p), from: LBL(m.from), to: LBL(m.s) });
        else if (m.s) txt = `+${v(m.v)} ${LBL(m.s)}${m.w ? ` (${m.w.map((w) => t(`cr.weapon.${w}`, {}, w)).join(', ')})` : ''}${m.main1h ? ` (${t('sim.main1h')})` : ''}`;
        else if (m.crit) txt = t('sim.eff.crit', { n: v(m.crit) });
        else if (m.hp) txt = t('sim.eff.hp', { n: v(m.hp) });
        return `<li><b>${esc(tr?.name || `#${m.trait}`)}</b> — ${esc(txt)}</li>`;
      });
      $('#sim-applied').innerHTML = `<span class="gs-sigma">Σ</span><div><b>${esc(t('sim.applied'))}</b>${lines.length ? `<ul class="sim-applied">${lines.join('')}</ul>` : `<p class="small muted">${esc(t('sim.noneApplied'))}</p>`}
        <p class="small muted" style="margin:6px 0 0">${esc(t('sim.gearTotal'))} ${SC.ATTRS.filter((a) => before[a]).map((a) => `${esc(LBL(a))} ${before[a]}`).join(' · ')}</p></div>`;
      const dirty = JSON.stringify(S.sim) !== JSON.stringify(fromReal());
      $('#sim-dirty').hidden = !dirty;
    }

    function renderGear() {
      const by = new Map(equipment().map((e) => [e.slot, e]));
      const upIcons = (e) => [...(e?.upgrades || []), ...(e?.infusions || [])].map((id) => { const u = locItems.get(id); return u ? `<span class="gs-up" data-tip="up:${id}"><img src="${esc(u.icon)}" alt="${esc(u.name)}"></span>` : ''; }).join('');
      const row = (slot) => { const e = by.get(slot); return `<div class="gs-gslot ${/^Weapon[AB]/.test(slot) && !slot.startsWith(`Weapon${S.set}`) ? 'sim-off' : ''}">${itemIcon(e)}<div class="gs-gtxt"><small>${esc(t(`slot.${slot}`, {}, slot))}</small><span>${e ? esc(locItems.get(e.id)?.name || `#${e.id}`) : '—'}</span><em>${e?.stats?.id ? esc(stats.get(e.stats.id)?.name || '') : ''}</em></div><div class="gs-ups">${upIcons(e)}</div></div>`; };
      $('#sim-gear').innerHTML = `
        <div class="gs-gcol"><div class="gs-gh">${esc(t('sim.weapons'))}</div>
          <div class="gs-gsub">${esc(t('sim.weapon1'))}</div>${row('WeaponA1')}${row('WeaponA2')}
          <div class="gs-gsub">${esc(t('sim.weapon2'))}</div>${row('WeaponB1')}${row('WeaponB2')}
          <div class="gs-gsub">${esc(t('sim.aquatic'))}</div>${row('WeaponAquaticA')}${row('WeaponAquaticB')}</div>
        <div class="gs-gcol"><div class="gs-gh">${esc(t('sim.armor'))}</div>${['Helm', 'Shoulders', 'Coat', 'Gloves', 'Leggings', 'Boots', 'HelmAquatic'].map(row).join('')}</div>
        <div class="gs-gcol"><div class="gs-gh">${esc(t('sim.trinkets'))}</div>${['Backpack', 'Accessory1', 'Accessory2', 'Amulet', 'Ring1', 'Ring2', 'Relic'].map(row).join('')}</div>`;
    }

    async function refresh({ gear = false } = {}) {
      if (gear) { await ensureGear(); renderGear(); }
      chips(); renderSpecs(); renderAttrs();
    }

    // Événements
    $('#sim-specs').addEventListener('click', (e) => {
      const pick = e.target.closest('[data-pick]');
      if (pick) { const open = el.querySelector(`.hp-picker[data-slot="${pick.dataset.pick}"]`); if (open) closePicker(); else openPicker(+pick.dataset.pick); return; }
      const ch = e.target.closest('[data-choose]');
      if (ch) {
        const i = +ch.closest('[data-slot]').dataset.slot; const sp = specs.get(+ch.dataset.choose);
        if (!sp || (sp.elite && i !== 2)) return; // règle du jeu : élite en 3e emplacement uniquement
        if (S.sim[i].id !== sp.id) S.sim[i] = { id: sp.id, traits: defaultTraits(sp) };
        tip.hidden = true; closePicker(); refresh(); renderSkills().catch(() => {}); return;
      }
      const b = e.target.closest('[data-trait]'); if (!b) return;
      const i = +b.closest('[data-slot]').dataset.slot; const id = +b.dataset.trait;
      const sp = specs.get(S.sim[i].id); const pos = sp.major_traits.indexOf(id);
      if (pos < 0) return;
      S.sim[i].traits[Math.floor(pos / 3)] = id;
      refresh();
    });
    el.querySelector('.gs-top').addEventListener('click', (e) => { const b = e.target.closest('.gs-weap[data-set]:not(.none)'); if (b && S.set !== b.dataset.set) { S.set = b.dataset.set; refresh({ gear: true }); renderSkills().catch(() => {}); } });
    el.querySelector('.gs-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; state.set('simTab', tab); chips(); } });
    $('#sim-attrs').addEventListener('click', (e) => { const b = e.target.closest('[data-goto]'); if (b) { tab = 'specs'; state.set('simTab', tab); chips(); openPicker(+b.dataset.goto); } });
    document.addEventListener('click', (e) => { if (!e.target.closest('.hp-picker, [data-pick], [data-goto]')) closePicker(); });
    $('#sim-mode').addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) { S.mode = b.dataset.mode; state.set('simMode', S.mode); refresh(); } });
    $('#sim-eq').addEventListener('change', async (e) => { S.eq = +e.target.value; $('#sim-gear').innerHTML = loading(); await refresh({ gear: true }); });
    $('#sim-bt').addEventListener('change', (e) => { S.bt = +e.target.value; S.sim = fromReal(); refresh(); });
    $('#sim-reset').addEventListener('click', async (e) => {
      const btn = e.currentTarget; btn.disabled = true;
      try { const fresh = await ctx.reload(); if (fresh) return renderSimulator(el, fresh, ctx); } catch (err) { el.insertAdjacentHTML('afterbegin', errorBox(err)); }
      btn.disabled = false;
    });
    $('#sim-copy').addEventListener('click', async () => {
      const rb = realBuild() || { profession: prof };
      const build = { ...rb, profession: prof, specializations: S.sim.map((l) => ({ id: l.id, traits: l.traits })) };
      try { copyWithToast(await encode(build, specs), c.name); } catch (err) { el.insertAdjacentHTML('afterbegin', errorBox(err)); }
    });

    // Barre de compétences (armes 1-5 du jeu actif, 6-0 du build, F1-F5 de la profession)
    async function renderSkills() {
      const rb = realBuild() || {};
      let sk = rb.skills || {};
      if (prof === 'Revenant' && rb.legends?.[0]) {
        const leg = (await api.getMany('/v2/legends', [rb.legends[0]])).get(rb.legends[0]);
        if (leg) sk = { heal: leg.heal, utilities: leg.utilities, elite: leg.elite };
      }
      const eq = equipment();
      const it = (slot) => gearData?.items.get(eq.find((e) => e.slot === slot)?.id);
      const mainT = it(`Weapon${S.set}1`)?.details?.type; const offT = it(`Weapon${S.set}2`)?.details?.type;
      const W = profData.weapons || {};
      const elite = S.sim[2]?.id && specs.get(S.sim[2].id)?.elite ? S.sim[2].id : null;
      const cand = (w, n) => (W[w]?.skills || []).filter((x) => x.slot === `Weapon_${n}` && (!x.attunement || x.attunement === 'Fire') && (!x.offhand || x.offhand === (offT || 'Nothing')));
      const two = mainT && W[mainT]?.flags?.includes('TwoHand');
      const wSlots = [1, 2, 3, 4, 5].map((n) => (n <= 3 || two ? cand(mainT, n) : cand(offT, n)));
      const fSlots = [1, 2, 3, 4, 5].map((n) => (profData.skills || []).filter((x) => x.slot === `Profession_${n}` && (!x.attunement || x.attunement === 'Fire')));
      const ids = uniq([...wSlots.flat(), ...fSlots.flat()].map((x) => x.id).concat([sk.heal, ...(sk.utilities || []), sk.elite].filter(Boolean)));
      skillsById = ids.length ? await api.getMany('/v2/skills', ids) : new Map();
      const ok = (x) => { const d = skillsById.get(x.id); return d && !d.dual_attunement && (!d.specialization || d.specialization === elite); };
      const pick = (list) => { const l = list.filter(ok); return l.find((x) => skillsById.get(x.id).specialization) || l[0]; };
      const icon = (id, key) => { const d = id && skillsById.get(id); return `<span class="hp-skill ${d ? '' : 'none'}" ${d ? `data-tip="skill:${id}"` : ''}>${d ? `<img src="${esc(d.icon)}" alt="${esc(d.name)}">` : ''}<i>${key}</i></span>`; };
      const fk = fSlots.map((l) => pick(l)?.id).filter(Boolean);
      $('#sim-skills').innerHTML = `
        ${fk.length ? `<div class="hp-fkeys">${fk.map((id, i) => icon(id, `F${i + 1}`)).join('')}</div>` : ''}
        <div class="hp-keys"><div class="hp-group">${wSlots.map((l, i) => icon(pick(l)?.id, i + 1)).join('')}</div>
        <div class="hp-group">${[sk.heal, ...(sk.utilities || [null, null, null]), sk.elite].map((id, i) => icon(id, i === 4 ? 0 : i + 6)).join('')}</div></div>`;
    }
    $('#sim-bt').addEventListener('change', () => renderSkills().catch(() => {}));

    S.sim = fromReal();
    await refresh({ gear: true });
    renderSkills().catch(() => {});
  } catch (e) { el.innerHTML = errorBox(e); }
}
