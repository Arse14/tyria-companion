// v0.62 — Fiche d'un build méta Snow Crows, proposition A « Fiche de jeu » (canevas « Builds méta GW2 — 3 propositions ») :
// barre de compétences façon jeu (lue dans le code de build + armes de l'équipement), vidéo de démonstration,
// lignes d'aptitudes (choix du build en évidence), équipement en trois blocs Armure / Bijoux / Armes (rune, cachets),
// consommables. Toutes les icônes viennent de l'API officielle (render.guildwars2.com).

import * as api from '../api.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtNumber } from '../util.js';
import { grantedBySpec, grantedSkillIds, pickMechanics, pickWeaponSkills } from './mechanics.js';
import { decode, professions, legends, traitsFromChoices } from '../buildcode.js';

const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const ARMOR = ['Helm', 'Shoulders', 'Coat', 'Gloves', 'Leggings', 'Boots'];
const TRINKETS = ['Backpack', 'Accessory1', 'Accessory2', 'Amulet', 'Ring1', 'Ring2'];
// Types d'armes de l'API → nom français
const WT_FR = { Axe: 'Hache', Dagger: 'Dague', Mace: 'Masse', Pistol: 'Pistolet', Scepter: 'Sceptre', Sword: 'Épée', Focus: 'Focus', Shield: 'Bouclier', Torch: 'Torche', Warhorn: 'Cor de guerre',
  Greatsword: 'Espadon', Hammer: 'Marteau', LongBow: 'Arc long', Longbow: 'Arc long', Rifle: 'Fusil', ShortBow: 'Arc court', Shortbow: 'Arc court', Staff: 'Bâton', Spear: 'Lance', Harpoon: 'Lance', Speargun: 'Fusil-harpon', Trident: 'Trident' };
export const weaponName = (w) => (getLang() === 'en' ? w : WT_FR[w] || w);
const WEAPON_ALIAS = { Spear: ['Spear', 'Harpoon'], Harpoon: ['Harpoon', 'Spear'], LongBow: ['Longbow', 'LongBow'], Longbow: ['Longbow', 'LongBow'], ShortBow: ['Shortbow', 'ShortBow'], Shortbow: ['Shortbow', 'ShortBow'] };

/** Compétences d'arme (1 à 5) d'un set : arme principale (+ main gauche pour 4-5). */
function weaponSkills(prof, main, off, skillsById, eliteId) {
  const W = prof?.weapons || {};
  const find = (type) => { for (const k of WEAPON_ALIAS[type] || [type]) if (W[k]) return k; return null; };
  const km = find(main); if (!km) return [];
  return pickWeaponSkills({ W, skillsById, main: km, off: off ? find(off) : null, eliteId, attunement: 'Fire' });
}

/** Rassemble tout ce qu'il faut pour la fiche. */
export async function loadSheet(b, gear, items) {
  const out = { skills: new Map(), traits: new Map(), specs: [], bar: null, sets: [], prof: null };
  if (!b.code) return out;
  const d = await decode(b.code).catch(() => null);
  if (!d) return out;
  const profs = await professions();
  const prof = profs.get(d.profession);
  out.prof = prof;
  const specIds = d.specs.map((s) => s.id).filter(Boolean);
  const specMap = await api.getMany('/v2/specializations', specIds).catch(() => new Map());
  out.specs = d.specs.filter((s) => specMap.get(s.id)).map((s) => ({ ...s, spec: specMap.get(s.id), chosen: traitsFromChoices(specMap.get(s.id), s.choices) }));
  const eliteSpec = out.specs.find((s) => s.spec.elite)?.spec;
  // Compétences : soin, 3 utilitaires, élite (revenant : celles de la 1re légende)
  let heal = d.skills.heal, utils = d.skills.utilities, elite = d.skills.elite;
  if (d.profession === 'Revenant' && d.legends?.length) {
    const legs = await legends();
    const l = legs.find((x) => x.id === d.legends[0]);
    if (l) { heal = l.heal; utils = l.utilities; elite = l.elite; }
  }
  // Aptitudes des trois lignes (pour les mécaniques accordées par aptitude) et compétences de la profession
  const traitIds = out.specs.flatMap((s) => [...(s.spec.minor_traits || []), ...(s.spec.major_traits || [])]);
  const tr = await api.getMany('/v2/traits', [...new Set(traitIds)]).catch(() => new Map());
  const grantedBy = grantedBySpec(tr, specMap);
  const W = prof?.weapons || {};
  const profSkillIds = [...(prof?.skills || []).map((x) => x.id), ...Object.values(W).flatMap((w) => (w.skills || []).map((x) => x.id)), ...grantedSkillIds(tr), heal, ...(utils || []), elite].filter(Boolean);
  const skillsById = await api.getMany('/v2/skills', [...new Set(profSkillIds)]).catch(() => new Map());
  // Armes de l'équipement : type de chaque arme du set A / B
  const typeOf = (g) => items.get(g?.id)?.details?.type || null;
  ['A', 'B'].forEach((set) => {
    const main = gear.find((g) => g.api === `Weapon${set}1`); const off = gear.find((g) => g.api === `Weapon${set}2`);
    if (!main) return;
    const mt = typeOf(main); const ot = off ? typeOf(off) : null;
    if (mt) out.sets.push({ set, main: mt, off: ot, mainItem: items.get(main.id), offItem: off ? items.get(off.id) : null, skills: weaponSkills(prof, mt, ot, skillsById, eliteSpec?.id || null) });
  });
  // Mécanique de profession (F1…) : version de la spécialisation d'élite (accordée par ses aptitudes ou marquée),
  // explosion du Guerrier selon l'arme du premier set
  const activeTraits = out.specs.flatMap((s) => [...(s.spec.minor_traits || []), ...(s.chosen || []).filter(Boolean)]);
  const mainKey = out.sets[0] ? (WEAPON_ALIAS[out.sets[0].main] || [out.sets[0].main]).find((k) => W[k]) || out.sets[0].main : null;
  const mech = pickMechanics({ profData: prof, skillsById, grantedBy, eliteId: eliteSpec?.id || null, activeTraits, mainWeapon: mainKey });
  out.bar = { heal, utils: utils || [], elite, prof: mech.map((m) => m.id).filter(Boolean) };
  out.skills = skillsById; out.traits = tr;
  return out;
}

const clean = (s) => String(s || '').replace(/<[^>]+>/g, '');
const tile = (kind, id, obj, key, cls = '') => {
  if (!obj) return `<span class="bm-sk empty ${cls}"><span class="bm-key">${esc(key)}</span></span>`;
  return `<button type="button" class="bm-sk ${cls}" data-info="${kind}:${id}" aria-label="${esc(obj.name)}"><img src="${esc(obj.icon || '')}" alt="" decoding="async"><span class="bm-key">${esc(key)}</span></button>`;
};

/** Barre de compétences : mécanique (F1…), armes 1-5 (+ bouton de set), soin, utilitaires, élite. */
export function skillBarHtml(S) {
  if (!S.bar) return `<div class="small muted">${esc(tx('Pas de code de build : barre de compétences indisponible.', 'No build code: skill bar unavailable.'))}</div>`;
  const sk = (id) => S.skills.get(id);
  const prof = S.bar.prof.map((id, i) => tile('skill', id, sk(id), `F${i + 1}`, 'small')).join('');
  const sets = S.sets.map((st, i) => `<div class="bm-wset" data-set="${st.set}" ${i ? 'hidden' : ''}>${st.skills.map((id, n) => tile('skill', id, sk(id), String(n + 1))).join('')}</div>`).join('');
  const swapLbl = `${tx('Changer d’arme', 'Weapon swap')} (${S.sets.map((s) => [s.main, s.off].filter(Boolean).map(weaponName).join(' + ')).join(' / ')})`;
  const swap = S.sets.length > 1 ? `<button type="button" class="bm-swap" id="bm-swap" title="${esc(swapLbl)}" aria-label="${esc(swapLbl)}">⇄</button>` : '';
  const util = [tile('skill', S.bar.heal, sk(S.bar.heal), '6', 'heal'), ...S.bar.utils.map((id, i) => tile('skill', id, sk(id), String(7 + i), 'util')), tile('skill', S.bar.elite, sk(S.bar.elite), '0', 'elite')].join('');
  return `<div class="bm-prof">${prof}</div>
    <div class="bm-bar"><div class="bm-grp">${sets || `<div class="bm-wset"><span class="small muted">${esc(tx('Armes inconnues', 'Unknown weapons'))}</span></div>`}${swap}</div><div class="bm-grp">${util}</div></div>
    ${S.sets.length ? `<div class="bm-wnow small muted">${esc(tx('Armes', 'Weapons'))} : ${S.sets.map((s, i) => `<span data-setlbl="${s.set}" class="${i ? '' : 'on'}">${esc([s.main, s.off].filter(Boolean).map(weaponName).join(' + '))}</span>`).join(' ⇄ ')}</div>` : ''}
    <div class="bm-info" id="bm-info"><span class="muted small">${esc(tx('Touchez ou survolez une compétence ou une aptitude pour lire sa description.', 'Tap or hover a skill or trait to read its description.'))}</span></div>`;
}

/** Lignes d'aptitudes : emblème, 3 mineures, 3 rangs de 3 majeures (choix du build en évidence). */
export function traitsHtml(S) {
  if (!S.specs.length) return `<div class="small muted">${esc(tx('Aptitudes indisponibles.', 'Traits unavailable.'))}</div>`;
  const ti = (id, on, minor) => { const x = S.traits.get(id); if (!x) return '<span class="bm-tr empty"></span>'; return `<button type="button" class="bm-tr ${minor ? 'minor' : ''} ${on ? 'on' : ''}" data-info="trait:${id}" aria-label="${esc(x.name)}${on ? ` (${esc(tx('choisie', 'selected'))})` : ''}"><img src="${esc(x.icon)}" alt="" decoding="async"></button>`; };
  return S.specs.map(({ spec, chosen }) => `<div class="bm-line" style="--bg:url('${esc(spec.background || '')}')">
      <div class="bm-spec"><img src="${esc(spec.icon)}" alt=""><b>${esc(spec.name)}</b></div>
      ${[0, 1, 2].map((tier) => `<div class="bm-tier">${ti(spec.minor_traits?.[tier], false, true)}<span class="bm-majors">${(spec.major_traits || []).slice(tier * 3, tier * 3 + 3).map((id) => ti(id, chosen[tier] === id)).join('')}</span></div>`).join('')}
    </div>`).join('') + `<div class="bm-picks">${S.specs.map(({ spec, chosen }) => `<span><b>${esc(spec.name)}</b> : ${chosen.map((id) => esc(S.traits.get(id)?.name || '—')).join(' · ')}</span>`).join('')}</div>`;
}

/** Équipement en trois blocs. */
export function gearHtml(gear, items, statLabel) {
  const it = (id) => items.get(id);
  const ico = (o, cls = '') => (o?.icon ? `<img class="bm-gi ${cls}" src="${esc(o.icon)}" alt="" decoding="async">` : `<span class="bm-gi ${cls}"></span>`);
  const row = (g) => `<div class="bm-grow">${ico(it(g.id))}<span class="bm-gname"><small>${esc(t(`slot.${g.api}`, {}, g.slot))}</small><span class="r-${esc(it(g.id)?.rarity || '')}">${esc(it(g.id)?.name || `#${g.id}`)}</span></span><span class="bm-stat">${esc(statLabel(g))}</span></div>`;
  const armor = gear.filter((g) => ARMOR.includes(g.api));
  const runes = new Map(); armor.forEach((g) => g.ups.forEach((u) => runes.set(u, (runes.get(u) || 0) + 1)));
  const trink = gear.filter((g) => TRINKETS.includes(g.api));
  const relic = gear.find((g) => g.api === 'Relic');
  const weap = gear.filter((g) => /^Weapon[AB]/.test(g.api));
  const other = gear.filter((g) => !g.api);
  const infus = other.filter((g) => /infusion/i.test(g.statName));
  const cons = other.filter((g) => !/infusion/i.test(g.statName));
  const up = (u, n) => `<div class="bm-up">${ico(it(u), 'sm')}<span>${esc(it(u)?.name || `#${u}`)}</span>${n ? `<b>×${n}</b>` : ''}</div>`;
  const sets = ['A', 'B'].map((s) => weap.filter((g) => g.api.startsWith(`Weapon${s}`))).filter((l) => l.length);
  return `<div class="bm-gear">
    <section class="card bm-gcard"><h3>${esc(tx('Armure', 'Armor'))}</h3>${[...runes].map(([u, n]) => up(u, n)).join('')}${armor.map(row).join('')}</section>
    <section class="card bm-gcard"><h3>${esc(tx('Bijoux', 'Trinkets'))}</h3>${trink.map(row).join('')}
      ${relic ? `<div class="bm-grow">${ico(it(relic.id))}<span class="bm-gname"><small>${esc(t('slot.Relic', {}, 'Relic'))}</small>${esc(it(relic.id)?.name || '')}</span></div>` : ''}
      ${infus.map((g) => up(g.id, Number(String(g.slot).replace(/\D/g, '')) || 0)).join('')}</section>
    <section class="card bm-gcard"><h3>${esc(tx('Armes', 'Weapons'))}</h3>${sets.map((l, i) => `<div class="bm-wsetg"><small class="bm-setlbl">${esc(tx(`Set ${i + 1}`, `Set ${i + 1}`))}</small>${l.map((g) => `${row(g)}${g.ups.length ? `<div class="bm-sigs">${g.ups.map((u) => up(u)).join('')}</div>` : ''}`).join('')}</div>`).join('')}
      ${cons.length ? `<h4>${esc(tx('Consommables', 'Consumables'))}</h4>${cons.map((g) => up(g.id)).join('')}` : ''}</section>
  </div>`;
}

/** Vidéo : lecture intégrée si l'identifiant YouTube est connu, sinon recherche. */
export function videoHtml(b) {
  const id = b.video;
  if (id) {
    return `<div class="bm-video" data-vid="${esc(id)}"><button type="button" class="bm-vthumb" aria-label="${esc(tx('Lire la vidéo', 'Play video'))}"><img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" decoding="async"><span>▶</span></button>
      <a class="small" href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">${esc(tx('Ouvrir sur YouTube', 'Open on YouTube'))} ↗</a></div>`;
  }
  const q = encodeURIComponent(`snow crows ${b.h1 || b.name} gw2`);
  return `<div class="bm-novid"><p class="small muted">${esc(tx('Pas encore de vidéo enregistrée pour ce build. La synchronisation avec Snow Crows la récupère quand la page du build en contient une.', 'No video stored for this build yet. Syncing with Snow Crows picks it up when the build page has one.'))}</p>
    <a class="btn" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">${esc(tx('Chercher la démonstration sur YouTube', 'Search the demo on YouTube'))} ↗</a></div>`;
}

/** Interactions : description au survol / au toucher, changement de set, vidéo. */
export function wireSheet(box, S, b) {
  const info = box.querySelector('#bm-info');
  const show = (el) => {
    const [kind, id] = el.dataset.info.split(':');
    const o = kind === 'skill' ? S.skills.get(Number(id)) : S.traits.get(Number(id));
    if (!o || !info) return;
    const rech = (o.facts || []).find((f) => f.type === 'Recharge');
    info.innerHTML = `<img src="${esc(o.icon || '')}" alt=""><div><b>${esc(o.name)}</b>${rech ? ` <span class="muted small">· ${esc(tx('recharge', 'recharge'))} ${rech.value} s</span>` : ''}<p>${esc(clean(o.description))}</p></div>`;
    box.querySelectorAll('[data-info].sel').forEach((x) => x.classList.remove('sel')); el.classList.add('sel');
  };
  box.addEventListener('mouseover', (e) => { const el = e.target.closest('[data-info]'); if (el && box.contains(el)) show(el); });
  box.addEventListener('click', (e) => {
    const el = e.target.closest('[data-info]'); if (el) { show(el); info?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (e.target.closest('#bm-swap')) { const sets = [...box.querySelectorAll('.bm-wset[data-set]')]; const i = sets.findIndex((s) => !s.hidden); sets.forEach((s, j) => { s.hidden = j !== (i + 1) % sets.length; }); box.querySelectorAll('[data-setlbl]').forEach((l, j) => l.classList.toggle('on', j === (i + 1) % sets.length)); return; }
    const v = e.target.closest('.bm-vthumb');
    if (v) { const w = v.closest('.bm-video'); v.outerHTML = `<div class="bm-vframe"><iframe src="https://www.youtube-nocookie.com/embed/${esc(w.dataset.vid)}?autoplay=1&rel=0&modestbranding=1" title="${esc(b.h1 || b.name)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`; }
  });
}
export { fmtNumber };
