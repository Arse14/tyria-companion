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

    el.innerHTML = `
      <div class="card sim-bar">
        <label class="small">${esc(t('sim.eqTab'))}<select class="input" id="sim-eq">${eqTabs.map((x) => `<option value="${x.tab}" ${x.tab === S.eq ? 'selected' : ''}>${esc(x.name || `${t('sim.tab')} ${x.tab}`)}${x.is_active ? ' ★' : ''}</option>`).join('')}</select></label>
        <label class="small">${esc(t('sim.buildTab'))}<select class="input" id="sim-bt">${bTabs.map((x) => `<option value="${x.tab}" ${x.tab === S.bt ? 'selected' : ''}>${esc(x.build?.name || `${t('sim.tab')} ${x.tab}`)}${x.is_active ? ' ★' : ''}</option>`).join('')}</select></label>
        <div class="chips" id="sim-set"></div>
        <div class="chips" id="sim-mode"></div>
        <span style="flex:1"></span>
        <button class="btn" id="sim-copy">📋 ${esc(t('builds.copyCode'))}</button>
        <button class="btn primary" id="sim-reset" title="${esc(t('sim.resetTip'))}">⟲ ${esc(t('sim.reset'))}</button>
      </div>
      <div class="sim-grid">
        <aside class="card sim-attrs" id="sim-attrs"></aside>
        <div class="stack">
          <div class="card hero-panel" style="--pc:${PROF_COLOR[prof] || '#e5b45a'}">
            <div class="hp-head">${profData.icon_big ? `<img src="${esc(profData.icon_big)}" alt="">` : ''}<h2>${esc(t('sim.heroTitle', { name: c.name }))}</h2><span class="badge" id="sim-dirty" hidden>${esc(t('sim.modified'))}</span></div>
            <div class="hp-title">${esc(t('sim.skillsTitle'))}</div>
            <div id="sim-skills" class="hp-skills"></div>
            <div class="hp-title">${esc(t('sim.specs'))}</div>
            <p class="small muted" style="margin:0 0 8px">${esc(t('sim.specsHelp'))}</p>
            <div id="sim-specs" class="hp-lines"></div>
          </div>
          <div class="card" id="sim-applied"></div>
          <div class="card" id="sim-gear"></div>
        </div>
      </div>`;
    const $ = (s) => el.querySelector(s);

    function chips() {
      const eq = equipment();
      const hasB = eq.some((e) => /^WeaponB/.test(e.slot));
      $('#sim-set').innerHTML = hasB ? ['A', 'B'].map((k) => `<button class="chip ${S.set === k ? 'on' : ''}" data-set="${k}">${esc(t('sim.set', { k }))}</button>`).join('') : '';
      $('#sim-mode').innerHTML = ['pve', 'wvw'].map((k) => `<button class="chip ${S.mode === k ? 'on' : ''}" data-mode="${k}">${esc(t(`sim.mode.${k}`))}</button>`).join('');
    }

    // --- Panneau Héros : lignes de spécialisation façon jeu -----------------------------
    const G = { w: 660, h: 140, hexX: 90, minX: [226, 386, 546], majX: [306, 466, 626], rows: [30, 70, 110], mid: 70 };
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
      $('#sim-attrs').innerHTML = `
        <h3>${esc(t('sim.primary'))}</h3>${SC.PRIMARY.map(row).join('')}
        <h3>${esc(t('sim.secondary'))}</h3>${SC.SECONDARY.map(row).join('')}
        <h3>${esc(t('sim.derived'))}</h3>
        ${drow('Armor', sim.derived.Armor, real.derived.Armor)}
        ${drow('Health', sim.derived.Health, real.derived.Health)}
        ${drow('CritChance', sim.derived.CritChance, real.derived.CritChance, true)}
        ${sim.derived.CritBonus ? `<div class="small muted sim-note">${esc(t('sim.critBonus', { n: sim.derived.CritBonus }))}</div>` : ''}
        ${drow('CritDamage', sim.derived.CritDamage, real.derived.CritDamage, true)}
        ${drow('ConditionDuration', sim.derived.ConditionDuration, real.derived.ConditionDuration, true)}
        ${drow('BoonDuration', sim.derived.BoonDuration, real.derived.BoonDuration, true)}
        <p class="small muted" style="margin:10px 0 0">${esc(t('sim.dbVersion', { v: new Date(mods.version).toLocaleDateString() }))} · ${esc(t(`sim.mode.${S.mode}`))} · ${sim.ms.toFixed(1)} ms</p>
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
      $('#sim-applied').innerHTML = `<h3 style="margin-top:0">${esc(t('sim.applied'))}</h3>${lines.length ? `<ul class="sim-applied">${lines.join('')}</ul>` : `<p class="small muted">${esc(t('sim.noneApplied'))}</p>`}
        <p class="small muted" style="margin:6px 0 0">${esc(t('sim.gearTotal'))} ${SC.ATTRS.filter((a) => before[a]).map((a) => `${esc(LBL(a))} ${before[a]}`).join(' · ')}</p>`;
      const dirty = JSON.stringify(S.sim) !== JSON.stringify(fromReal());
      $('#sim-dirty').hidden = !dirty;
    }

    function renderGear() {
      const eq = equipment();
      const by = new Map(eq.map((e) => [e.slot, e]));
      $('#sim-gear').innerHTML = `<h2 style="margin-top:0">${esc(t('builds.equipment'))} <span class="small muted">${esc(t('sim.gearLocked'))}</span></h2>
        <div class="stack">${SLOTS.filter((s) => by.has(s)).map((slot) => {
          const e = by.get(slot); const it = locItems.get(e.id);
          const inactive = /^Weapon/.test(slot) && !slot.startsWith(`Weapon${S.set}`);
          const st = e.stats?.id ? stats.get(e.stats.id)?.name : '';
          const ups = (e.upgrades || []).map((id) => locItems.get(id)?.name).filter(Boolean);
          const infs = (e.infusions || []).map((id) => locItems.get(id)?.name).filter(Boolean);
          return `<div class="slot ${inactive ? 'sim-off' : ''}"><span class="lbl">${esc(t(`slot.${slot}`, {}, slot))}</span>
            <div style="flex:1;min-width:0"><div class="row" style="gap:6px">${itemLabel(it || { name: `#${e.id}` })}</div>
            <div class="small muted">${[st, ...ups].filter(Boolean).map(esc).join(' · ')}${infs.length ? ` · 💠 ${infs.map(esc).join(', ')}` : ''}</div></div></div>`;
        }).join('') || `<div class="muted">${esc(t('builds.noEquipment'))}</div>`}</div>`;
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
    $('#sim-set').addEventListener('click', (e) => { const b = e.target.closest('[data-set]'); if (b) { S.set = b.dataset.set; refresh({ gear: true }); renderSkills().catch(() => {}); } });
    document.addEventListener('click', (e) => { if (!e.target.closest('.hp-picker, [data-pick]')) closePicker(); });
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
