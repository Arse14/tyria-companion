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
          <div class="card stack"><div class="row"><h2 style="margin:0;flex:1">${esc(t('sim.specs'))}</h2><span class="badge" id="sim-dirty" hidden>${esc(t('sim.modified'))}</span></div>
            <p class="small muted" style="margin:0">${esc(t('sim.specsHelp'))}</p><div id="sim-specs" class="stack"></div><div id="sim-skills"></div></div>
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

    const specOptions = (slot, cur) => {
      const used = S.sim.map((l, i) => (i !== slot ? l.id : null));
      const list = slot === 2 ? [...core, ...elites] : core;
      return `<option value="">—</option>${list.map((s) => `<option value="${s.id}" ${s.id === cur ? 'selected' : ''} ${used.includes(s.id) ? 'disabled' : ''}>${esc(s.name)}${s.elite ? ` (${esc(t('builds.elite'))})` : ''}</option>`).join('')}`;
    };
    const traitIcon = (id, { minor = false, on = false } = {}) => {
      const tr = traits.get(id);
      if (!tr) return '<span class="sim-trait empty"></span>';
      const tip = `${tr.name}\n${strip(tr.description)}`;
      return minor
        ? `<span class="sim-trait minor" title="${esc(tip)}"><img src="${esc(tr.icon)}" alt="${esc(tr.name)}"></span>`
        : `<button class="sim-trait ${on ? 'on' : ''}" data-trait="${id}" title="${esc(tip)}" aria-pressed="${on}"><img src="${esc(tr.icon)}" alt="${esc(tr.name)}"></button>`;
    };

    function renderSpecs() {
      $('#sim-specs').innerHTML = S.sim.map((l, i) => {
        const sp = specs.get(l.id);
        const body = sp ? `<div class="sim-tree">${[0, 1, 2].map((tier) => `
            ${traitIcon(sp.minor_traits[tier], { minor: true })}
            <div class="sim-col">${sp.major_traits.slice(tier * 3, tier * 3 + 3).map((id) => traitIcon(id, { on: l.traits[tier] === id })).join('')}</div>`).join('')}</div>` : `<div class="small muted">${esc(t('sim.emptyLine'))}</div>`;
        return `<div class="sim-line" data-slot="${i}" ${sp?.background ? `style="--bg:url('${esc(sp.background)}')"` : ''}>
          <div class="sim-line-head">${sp ? `<img class="icon" src="${esc(sp.icon)}" alt="">` : ''}
            <select class="input" data-spec="${i}" aria-label="${esc(t('sim.line', { n: i + 1 }))}">${specOptions(i, l.id)}</select>
            ${i === 2 ? `<span class="small muted">${esc(t('sim.eliteSlot'))}</span>` : ''}</div>${body}</div>`;
      }).join('');
    }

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
    $('#sim-specs').addEventListener('change', (e) => {
      const sel = e.target.closest('[data-spec]'); if (!sel) return;
      const i = +sel.dataset.spec; const id = +sel.value || null;
      const sp = id && specs.get(id);
      if (sp?.elite && i !== 2) return; // règle du jeu : élite en 3e emplacement uniquement
      S.sim[i] = sp ? { id, traits: defaultTraits(sp) } : { id: null, traits: [null, null, null] };
      refresh();
    });
    $('#sim-specs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-trait]'); if (!b) return;
      const i = +b.closest('[data-slot]').dataset.slot; const id = +b.dataset.trait;
      const sp = specs.get(S.sim[i].id); const pos = sp.major_traits.indexOf(id);
      if (pos < 0) return;
      S.sim[i].traits[Math.floor(pos / 3)] = id;
      refresh();
    });
    $('#sim-set').addEventListener('click', (e) => { const b = e.target.closest('[data-set]'); if (b) { S.set = b.dataset.set; refresh({ gear: true }); } });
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

    async function renderSkills() {
      const sk = realBuild()?.skills || {};
      const ids = [sk.heal, ...(sk.utilities || []), sk.elite].filter(Boolean);
      if (!ids.length) { $('#sim-skills').innerHTML = ''; return; }
      const skills = await api.getMany('/v2/skills', ids);
      $('#sim-skills').innerHTML = `<h3>${esc(t('builds.skills'))}</h3><div class="row">${ids.map((id) => { const x = skills.get(id); return x ? `<span class="row" style="gap:4px" title="${esc(strip(x.description))}"><img class="icon" src="${esc(x.icon)}" alt="">${esc(x.name)}</span>` : ''; }).join(' ')}</div>`;
    }
    $('#sim-bt').addEventListener('change', () => renderSkills().catch(() => {}));

    S.sim = fromReal();
    await refresh({ gear: true });
    renderSkills().catch(() => {});
  } catch (e) { el.innerHTML = errorBox(e); }
}
