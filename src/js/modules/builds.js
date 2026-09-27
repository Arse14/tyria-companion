// Module 4.6 — Builds & équipement (BLD-01 à BLD-05) : personnages du compte + builds méta SnowCrows.

import * as api from '../api.js';
import { t } from '../i18n.js';
import { esc, itemLabel, uniq } from '../util.js';
import { loading, errorBox, keyGate, copyWithToast, syncNote } from '../ui.js';
import { has } from '../session.js';
import { characters } from '../inventory.js';
import { encode, decode, traitsFromChoices } from '../buildcode.js';
import * as state from '../state.js';
import { renderMeta } from './builds-meta.js';

const SLOTS = ['Helm', 'Shoulders', 'Coat', 'Gloves', 'Leggings', 'Boots', 'WeaponA1', 'WeaponA2', 'WeaponB1', 'WeaponB2',
  'Backpack', 'Accessory1', 'Accessory2', 'Amulet', 'Ring1', 'Ring2', 'Relic', 'HelmAquatic', 'WeaponAquaticA', 'WeaponAquaticB'];

let selectedChar = null;

export async function mount(outer) {
  let view = state.get('buildsView') === 'meta' ? 'meta' : 'mine';
  outer.innerHTML = `<div class="chips" id="bd-tabs" style="margin-bottom:12px">
      <button class="chip" data-v="mine">${esc(t('sc.tabMine'))}</button><button class="chip" data-v="meta">${esc(t('sc.tabMeta'))}</button></div><div id="bd-view"></div>`;
  const show = () => {
    outer.querySelectorAll('#bd-tabs .chip').forEach((c) => c.classList.toggle('on', c.dataset.v === view));
    const el = outer.querySelector('#bd-view');
    if (view === 'meta') renderMeta(el); else mountMine(el);
  };
  outer.querySelector('#bd-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { view = b.dataset.v; state.set('buildsView', view); show(); } });
  show();
}

async function mountMine(root) {
  root.innerHTML = `
    <div class="card stack" style="margin-bottom:14px">
      <h2>${esc(t('builds.import'))}</h2>
      <div class="row"><input class="input" id="bd-code" placeholder="[&DQ...]" style="flex:1;min-width:220px" autocomplete="off">
        <button class="btn primary" id="bd-decode">${esc(t('builds.decode'))}</button></div>
      <div id="bd-decoded"></div>
    </div>
    <div id="bd-chars"></div>`;
  root.querySelector('#bd-decode').addEventListener('click', () => showDecoded(root));
  root.querySelector('#bd-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') showDecoded(root); });

  const box = root.querySelector('#bd-chars');
  const gate = keyGate(['characters', 'builds']);
  if (gate) { box.innerHTML = gate; return; }
  box.innerHTML = loading();
  try {
    const chars = (await characters()).sort((a, b) => b.age - a.age);
    if (!selectedChar || !chars.some((c) => c.name === selectedChar)) selectedChar = chars[0]?.name;
    box.innerHTML = `
      <div class="row" style="margin-bottom:12px">
        <select class="input" id="bd-char">${chars.map((c) => `<option ${c.name === selectedChar ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <span class="small">${syncNote('/v2/characters')}</span>
      </div>
      <div id="bd-detail"></div>`;
    const render = () => showCharacter(box.querySelector('#bd-detail'), chars.find((c) => c.name === selectedChar));
    box.querySelector('#bd-char').addEventListener('change', (e) => { selectedChar = e.target.value; render(); });
    render();
  } catch (e) { box.innerHTML = errorBox(e); }
}

async function loadRefs(specIds, traitIds, skillIds) {
  const [specs, traits, skills] = await Promise.all([
    api.getMany('/v2/specializations', specIds),
    api.getMany('/v2/traits', traitIds),
    api.getMany('/v2/skills', skillIds),
  ]);
  return { specs, traits, skills };
}

function specBlock(refs, specId, traitIds) {
  const s = refs.specs.get(specId);
  if (!s) return '';
  return `<div class="spec"><div class="row"><img class="icon" src="${esc(s.icon)}" alt=""><b>${esc(s.name)}</b>${s.elite ? ` <span class="badge">${esc(t('builds.elite'))}</span>` : ''}</div>
    <div class="trait-row">${traitIds.map((id) => { const tr = refs.traits.get(id); return tr ? `<span class="trait" title="${esc(tr.description || '')}">${esc(tr.name)}</span>` : '<span class="trait muted">—</span>'; }).join('')}</div></div>`;
}
function skillsBlock(refs, sk) {
  const list = [sk.heal, ...(sk.utilities || []), sk.elite];
  return `<div class="row">${list.map((id) => { const s = refs.skills.get(id); return s ? `<span class="row" style="gap:4px" title="${esc(s.description || '')}"><img class="icon" src="${esc(s.icon)}" alt="">${esc(s.name)}</span>` : '<span class="muted">—</span>'; }).join(' ')}</div>`;
}

async function showCharacter(el, c) {
  el.innerHTML = loading();
  try {
    const tab = (c.build_tabs || []).find((b) => b.is_active) || c.build_tabs?.[0];
    const eqTab = (c.equipment_tabs || []).find((b) => b.is_active) || c.equipment_tabs?.[0];
    const build = tab?.build;
    const eqList = eqTab?.equipment || c.equipment || [];
    const specIds = (build?.specializations || []).map((s) => s?.id).filter(Boolean);
    const specsPre = await api.getMany('/v2/specializations', specIds);
    const traitIds = (build?.specializations || []).flatMap((s) => s?.traits || []).filter(Boolean);
    const skillIds = build ? [build.skills?.heal, ...(build.skills?.utilities || []), build.skills?.elite].filter(Boolean) : [];
    const refs = await loadRefs(specIds, traitIds, skillIds);
    refs.specs = specsPre;

    // Équipement (BLD-01)
    const itemIds = uniq(eqList.flatMap((e) => [e.id, ...(e.upgrades || []), ...(e.infusions || [])]));
    const statIds = uniq(eqList.map((e) => e.stats?.id).filter(Boolean));
    const [items, stats] = await Promise.all([api.items(itemIds), api.getMany('/v2/itemstats', statIds)]);
    const bySlot = new Map(eqList.map((e) => [e.slot, e]));
    const code = build ? await encode(build, specsPre).catch(() => null) : null;

    el.innerHTML = `
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(360px,1fr))">
        <div class="card stack">
          <div class="row"><h2 style="margin:0;flex:1">${esc(t('builds.build'))} ${tab ? `— ${esc(tab.build.name || `#${tab.tab}`)}` : ''}</h2>
            ${code ? `<button class="btn" id="bd-copy">📋 ${esc(t('builds.copyCode'))}</button>` : ''}</div>
          ${code ? `<code class="small" style="word-break:break-all">${esc(code)}</code>` : ''}
          ${build ? (build.specializations || []).filter(Boolean).map((s) => specBlock(refs, s.id, s.traits || [])).join('') : `<div class="muted">${esc(t('builds.noBuild'))}</div>`}
          ${build ? `<div><h3>${esc(t('builds.skills'))}</h3>${skillsBlock(refs, build.skills || {})}</div>` : ''}
        </div>
        <div class="card">
          <h2>${esc(t('builds.equipment'))} ${eqTab ? `— ${esc(eqTab.name || `#${eqTab.tab}`)}` : ''}</h2>
          <div class="stack">${SLOTS.filter((s) => bySlot.has(s)).map((slot) => {
            const e = bySlot.get(slot);
            const it = items.get(e.id);
            const st = e.stats?.id ? stats.get(e.stats.id)?.name : (it?.details?.infix_upgrade?.id ? '' : '');
            const ups = (e.upgrades || []).map((id) => items.get(id)?.name).filter(Boolean);
            const infs = (e.infusions || []).map((id) => items.get(id)?.name).filter(Boolean);
            return `<div class="slot"><span class="lbl">${esc(t(`slot.${slot}`, {}, slot))}</span>
              <div style="flex:1;min-width:0"><div class="row" style="gap:6px">${itemLabel(it || { name: `#${e.id}` })}</div>
              <div class="small muted">${[st, ...ups].filter(Boolean).map(esc).join(' · ')}${infs.length ? ` · 💠 ${infs.map(esc).join(', ')}` : ''}</div></div></div>`;
          }).join('') || `<div class="muted">${esc(t('builds.noEquipment'))}</div>`}</div>
        </div>
      </div>`;
    el.querySelector('#bd-copy')?.addEventListener('click', () => copyWithToast(code, c.name));
  } catch (e) { el.innerHTML = errorBox(e); }
}

async function showDecoded(root) {
  const out = root.querySelector('#bd-decoded');
  const code = root.querySelector('#bd-code').value.trim();
  if (!code) return;
  out.innerHTML = loading();
  try {
    const d = await decode(code);
    const specIds = d.specs.map((s) => s.id).filter(Boolean);
    const specs = await api.getMany('/v2/specializations', specIds);
    const traitSel = d.specs.map((s) => (specs.get(s.id) ? traitsFromChoices(specs.get(s.id), s.choices) : []));
    const skillIds = [d.skills.heal, ...d.skills.utilities, d.skills.elite].filter(Boolean);
    const refs = await loadRefs([], traitSel.flat().filter(Boolean), skillIds);
    refs.specs = specs;
    out.innerHTML = `<div class="stack">
      <div><b>${esc(t(`prof.${d.profession}`, {}, d.profession))}</b>${d.legends?.length ? ` · ${esc(d.legends.join(', '))}` : ''}</div>
      ${d.specs.map((s, i) => (s.id ? specBlock(refs, s.id, traitSel[i]) : '')).join('')}
      <div><h3>${esc(t('builds.skills'))}</h3>${skillsBlock(refs, d.skills)}</div>
    </div>`;
  } catch (e) {
    out.innerHTML = `<div class="notice warn">${esc(t('builds.invalid'))} (${esc(e.message)})</div>`;
  }
}
