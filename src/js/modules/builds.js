// Module 4.6 — Builds & équipement (BLD-01 à BLD-05) : personnages du compte + builds méta SnowCrows.

import { specBadge, ELITES, charElite } from '../data/specs.js';
import * as api from '../api.js';
import { t, getLang as lang } from '../i18n.js';
import { esc, itemLabel, uniq } from '../util.js';
import { loading, errorBox, keyGate, copyWithToast, syncNote } from '../ui.js';
import { has } from '../session.js';
import { characters } from '../inventory.js';
import { encode, decode, traitsFromChoices } from '../buildcode.js';
import * as state from '../state.js';
import { renderMeta } from './builds-meta.js';
import { renderSimulator } from './builds-sim.js';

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
        <span id="bd-badge"></span><select class="input" id="bd-char">${chars.map((c) => `<option ${c.name === selectedChar ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        <span class="small">${syncNote('/v2/characters')}</span>
      </div>
      <div id="bd-detail"></div>`;
    const render = () => {
      const c = chars.find((x) => x.name === selectedChar);
      box.querySelector('#bd-badge').innerHTML = c ? specBadge(c.profession, charElite(c), { size: 30, lang: lang(), label: true }) : '';
      showCharacter(box.querySelector('#bd-detail'), c);
    };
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
    <div class="trait-row">${traitIds.map((id) => { const tr = refs.traits.get(id); return tr ? `<span class="trait" title="${esc(tr.description || '')}">${tr.icon ? `<img class="icon" src="${esc(tr.icon)}" alt="" loading="lazy">` : ''}${esc(tr.name)}</span>` : '<span class="trait muted">—</span>'; }).join('')}</div></div>`;
}
function skillsBlock(refs, sk) {
  const list = [sk.heal, ...(sk.utilities || []), sk.elite];
  return `<div class="row">${list.map((id) => { const s = refs.skills.get(id); return s ? `<span class="row" style="gap:4px" title="${esc(s.description || '')}"><img class="icon" src="${esc(s.icon)}" alt="">${esc(s.name)}</span>` : '<span class="muted">—</span>'; }).join(' ')}</div>`;
}

async function showCharacter(el, c) {
  // BLD-06 à BLD-10 : simulateur ancré sur l'équipement et la profession du personnage
  renderSimulator(el, c, {
    reload: async () => (await characters(true)).find((x) => x.name === c.name),
  });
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
      <div class="row" style="gap:8px">${specBadge(d.profession, ELITES[d.specs[2]?.id] ? d.specs[2].id : null, { size: 30, lang: lang(), label: true })}<b>${esc(t(`prof.${d.profession}`, {}, d.profession))}</b>${d.legends?.length ? ` · ${esc(d.legends.join(', '))}` : ''}</div>
      ${d.specs.map((s, i) => (s.id ? specBlock(refs, s.id, traitSel[i]) : '')).join('')}
      <div><h3>${esc(t('builds.skills'))}</h3>${skillsBlock(refs, d.skills)}</div>
    </div>`;
  } catch (e) {
    out.innerHTML = `<div class="notice warn">${esc(t('builds.invalid'))} (${esc(e.message)})</div>`;
  }
}
