// v0.63 (CDCF v2.0, lot 1 — GRIM-03, DEB-07) : moteur de rendu des descriptions et « facts » de l'API GW2,
// au plus près de l'infobulle du jeu. Partagé par le Grimoire, Bien débuter, et proposé aux modules Builds / End game.
// Aucune balise brute ne doit apparaître : <c=@flavor>, <c=@reminder>, <c=@abilitytype>, <c=#rrggbb>, <br> sont interprétées.

import { getLang } from '../i18n.js';
import { esc } from '../util.js';
import { related, chainOf, slotLabel, typeLabel, catLabel, attunementLabel } from './grimoire-data.js';
import { weaponName } from './meta-sheet.js';

const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const R = 'https://render.guildwars2.com/file/';
const iconId = (url) => (String(url || '').match(/\/(\d+)\.png/) || [])[1] || '';

/* ---------- Effets (avantages, altérations, contrôles) : identifiés par l'icône officielle, stable entre les langues ---------- */
const E = (kind, id, hash, fr, en) => ({ kind, id, icon: `${R}${hash}/${id}.png`, fr, en });
export const EFFECTS = [
  E('boon', '102854', 'DFB4D1B50AE4D6A275B349E15B179261EE3EB0AF', 'Égide', 'Aegis'), E('boon', '1938787', '4FDAC2113B500104121753EF7E026E45C141E94D', 'Alacrité', 'Alacrity'),
  E('boon', '102842', '96D90DF84CAFE008233DD1C2606A12C1A0E68048', 'Fureur', 'Fury'), E('boon', '102852', '2FA9DF9D6BC17839BBEA14723F1C53D645DDB5E1', 'Pouvoir', 'Might'),
  E('boon', '102834', 'CD77D1FAB7B270223538A8F8ECDA1CFB044D65F4', 'Protection', 'Protection'), E('boon', '1012835', 'D4AB6401A6D6917C3D4F230764452BCCE1035B0D', 'Célérité', 'Quickness'),
  E('boon', '102835', 'F69996772B9E18FD18AD0AABAB25D7E3FC42F261', 'Régénération', 'Regeneration'), E('boon', '961398', '50BAC1B8E10CFAB9E749A5D910D4A9DCF29EBB7C', 'Résistance', 'Resistance'),
  E('boon', '2440718', 'D104A6B9344A2E2096424A3C300E46BC2926E4D7', 'Résolution', 'Resolution'), E('boon', '415959', '3D3A1C2D6D791C05179AB871902D28782C65C244', 'Stabilité', 'Stability'),
  E('boon', '102836', '20CFC14967E67F7A3FD4A4B8722B4CF5B8565E11', 'Rapidité', 'Swiftness'), E('boon', '102843', '58E92EBAF0DB4DA7C4AC04D9B22BCA5ECF0100DE', 'Vigueur', 'Vigor'),
  E('condi', '102848', '79FF0046A5F9ADA3B4C4EC19ADB4CB124D5F0021', 'Saignement', 'Bleeding'), E('condi', '102849', 'B47BF5803FED2718D7474EAF9617629AD068EE10', 'Brûlure', 'Burning'),
  E('condi', '102880', '289AA0A4644F0E044DED3D3F39CED958E1DDFF53', 'Confusion', 'Confusion'), E('condi', '102840', '559B0AF9FB5E1243D2649FAAE660CCB338AACC19', 'Poison', 'Poisoned'),
  E('condi', '598887', '10BABF2708CA3575730AC662A2E72EC292565B08', 'Tourment', 'Torment'), E('condi', '102837', '09770136BB76FD0DBE1CC4267DEED54774CB20F6', 'Cécité', 'Blinded'),
  E('condi', '102839', '28C4EC547A3516AF0242E826772DA43A5EAC3DF3', 'Givre', 'Chilled'), E('condi', '102838', '070325E519C178D502A8160523766070D30C0C19', 'Infirmité', 'Crippled'),
  E('condi', '102869', '30307A6E766D74B6EB09EDA12A4A2DE50E4D76F4', 'Peur', 'Fear'), E('condi', '102844', '397A613651BFCA2832B6469CE34735580A2C120E', 'Immobilisation', 'Immobile'),
  E('condi', '961397', 'F60D1EF5271D7B9319610855676D320CD25F01C6', 'Lenteur', 'Slow'), E('condi', '1228472', '02EED459AD65FAF7DF32A260E479C625070841B9', 'Incitation', 'Taunt'),
  E('condi', '102853', '6CB0E64AF9AA292E332A38C1770CE577E2CDE0E8', 'Faiblesse', 'Weakness'), E('condi', '102850', '3A394C1A0A3257EB27A44842DDEEF0DF000E1241', 'Vulnérabilité', 'Vulnerability'),
  E('cc', '433474', '9AE125E930C92FEA0DD99E7EBAEDE4CF5EC556B6', 'Stupeur', 'Daze'), E('cc', '522727', '1999B9DB355005D2DD19F66DFFBAA6D466057508', 'Étourdissement', 'Stun'),
  E('cc', '2440716', '7632087376D36B0D100F1B07BE53F154BC337D7C', 'Renversement', 'Knockdown'), E('cc', '2440715', '400B7FD39724FBD700B94AB8AB52B5B9167646F4', 'Repoussement', 'Knockback'),
  E('cc', '2440712', 'B4087CEB5CC006172E0A09DADC5452807A0CA3F7', 'Projection', 'Launch'), E('cc', '2440717', 'D5F6EBC4630F0E10F3DDB7A6DBB63592CD4B00BC', 'Attraction', 'Pull'),
  E('cc', '2440713', '18F6E20EB4F7A812FD2C13723F130166BC54C6D1', 'Flottaison', 'Float'), E('cc', '2440714', '6837AAE7291A9A0EDBD937C4D1017CB73D8045FB', 'Immersion', 'Sink'),
  E('other', '62777', '3BD4670638470439F3325B444FAF7D5FA620CCE5', 'Furtivité', 'Stealth'), E('other', '103458', 'E04392C3D8ED985125973AEB99D8460C483263F9', 'Super vitesse', 'Superspeed'),
  E('other', '102887', '62BFF65D1CE99B1B2B0928152BCC596EAC0D372B', 'Révélé', 'Revealed'),
];
export const EFFECT_BY_ICON = new Map(EFFECTS.map((e) => [e.id, e]));
export const effectName = (e) => (getLang() === 'en' ? e.en : e.fr);
const ICO = {
  stunbreak: `${R}DCF0719729165FD8910E034CA4E0780F90582D15/156654.png`, unblockable: `${R}9352ED3244417304995F26CB01AE76BB7E547052/156661.png`,
  field: `${R}59E0DB6A699810641C959926ADFEF73E08CC255B/156655.png`, finisher: `${R}A513F3653D33FBA4220D2D307799F8A327A36A3B/156656.png`,
  recharge: `${R}D767B963D120F077C3B163A05DC05A7317D7DB70/156651.png`, range: `${R}0AAB34BEB1C9F4A25EC612DDBEACF3E20B2810FA/156666.png`,
  damage: `${R}61AA4919C4A7990903241B680A69530121E994C7/156657.png`,
};

/** Effets notables d'une compétence (pour la synthèse de barre et le filtre « applique … »). */
export function effectsOf(s, { traited = false } = {}) {
  const out = new Map();
  const facts = [...(s.facts || []), ...(traited ? s.traited_facts || [] : [])];
  for (const f of facts) {
    const e = EFFECT_BY_ICON.get(iconId(f.icon));
    if (e) out.set(e.id, e);
    if (f.type === 'ComboField' && f.field_type) out.set(`field:${f.field_type}`, { kind: 'field', id: `field:${f.field_type}`, icon: ICO.field, fr: `Zone : ${fieldName(f.field_type)}`, en: `Field: ${f.field_type}` });
    if (f.type === 'ComboFinisher' && f.finisher_type) out.set(`fin:${f.finisher_type}`, { kind: 'finisher', id: `fin:${f.finisher_type}`, icon: ICO.finisher, fr: finisherName(f.finisher_type), en: f.finisher_type });
    if (f.type === 'StunBreak') out.set('stunbreak', { kind: 'util', id: 'stunbreak', icon: ICO.stunbreak, fr: 'Brise-étourdissement', en: 'Stun break' });
    if (f.type === 'Unblockable' || iconId(f.icon) === '156661') out.set(f.type === 'Unblockable' ? 'unblockable' : 'reflect', { kind: 'util', id: f.type === 'Unblockable' ? 'unblockable' : 'reflect', icon: ICO.unblockable, fr: f.type === 'Unblockable' ? 'Imblocable' : 'Bloque les projectiles', en: f.type === 'Unblockable' ? 'Unblockable' : 'Blocks projectiles' });
  }
  return [...out.values()];
}

/* ---------- Texte ---------- */
export const fieldName = (t) => (getLang() === 'en' ? t : ({ Light: 'Lumière', Fire: 'Feu', Lightning: 'Foudre', Water: 'Eau', Poison: 'Poison', Dark: 'Ténèbres', Ethereal: 'Éthérée', Ice: 'Glace', Smoke: 'Fumée' }[t] || t));
export const finisherName = (t) => (getLang() === 'en' ? t : ({ Projectile: 'Projectile', Blast: 'Explosion', Leap: 'Saut', Whirl: 'Tourbillon' }[t] || t));
export const attrName = (a) => (getLang() === 'en' ? a : ({ Power: 'Puissance', Precision: 'Précision', Toughness: 'Robustesse', Vitality: 'Vitalité', ConditionDamage: 'Dégâts par altération', Healing: 'Guérison', Ferocity: 'Férocité', BoonDuration: 'Durée des avantages', ConditionDuration: 'Durée des altérations', CritDamage: 'Dégâts critiques' }[a] || a));

/** Temps en secondes, écrit comme en jeu : ¼ ½ ¾, puis « s ». */
export function fmtSec(v) {
  if (v == null) return '';
  const n = Number(v); const i = Math.floor(n); const f = Math.round((n - i) * 4);
  const frac = ['', '¼', '½', '¾'][f] ?? '';
  if (f === 4) return `${i + 1} s`;
  if (!frac) return `${Number.isInteger(n) ? n : n.toFixed(2).replace(/\.?0+$/, '')} s`;
  return `${i ? i : ''}${frac} s`;
}
const num = (n) => Number(n).toLocaleString(getLang() === 'en' ? 'en-US' : 'fr-FR');

/** Balises de l'API → HTML sûr. */
export function descHtml(text) {
  const CLS = { flavor: 'g2-flavor', reminder: 'g2-reminder', abilitytype: 'g2-abil', warning: 'g2-warn' };
  let out = ''; let i = 0; const open = [];
  const src = String(text || '');
  const re = /<c=@?([\w#]+)>|<\/c>|<br\s*\/?>|\n/gi; let m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(i, m.index)); i = re.lastIndex;
    const tok = m[0].toLowerCase();
    if (tok === '</c>') { if (open.length) { out += '</span>'; open.pop(); } }
    else if (tok.startsWith('<br') || tok === '\n') out += '<br>';
    else {
      const k = m[1]; const cls = CLS[k.toLowerCase()];
      out += cls ? `<span class="${cls}">` : /^#[0-9a-f]{6}$/i.test(k) ? `<span style="color:${k}">` : '<span>';
      open.push(1);
    }
  }
  out += esc(src.slice(i));
  while (open.length) { out += '</span>'; open.pop(); }
  return out;
}

/* ---------- Facts ---------- */
const im = (src, alt = '') => (src ? `<img class="g2-fi" src="${esc(src)}" alt="${esc(alt)}" loading="lazy">` : '<i class="g2-fi"></i>');
const dmgApprox = (f) => Math.round((f.dmg_multiplier || 0) * 1000 * 1000 / 2597 * (f.hit_count || 1));
const TEXT_FIX = { Range: ['Portée', 'Range'], 'Combo Field': ['Zone de combo', 'Combo field'], 'Combo Finisher': ['Coup de grâce', 'Combo finisher'], Recharge: ['Recharge', 'Recharge'], Unblockable: ['Imblocable', 'Unblockable'], StunBreak: ['Brise-étourdissement', 'Breaks stun'], 'Combo de coup de grâce': ['Coup de grâce', 'Combo finisher'] };
const ftext = (f) => { const fx = TEXT_FIX[f.text]; return fx ? fx[getLang() === 'en' ? 1 : 0] : f.text || ''; };

/** Une ligne de fact, comme en jeu. `traited` ajoute la mention de l'aptitude. */
export function factHtml(f, { traited = false } = {}) {
  if (!f || !f.type) return '';
  const v = (html) => `<span class="g2-fact ${traited ? 'traited' : ''}" data-ft="${esc(f.type)}">${im(f.icon)}<span>${html}</span></span>`;
  const b = (x) => `<b>${x}</b>`;
  switch (f.type) {
    case 'Recharge': return v(`${esc(ftext(f))} : ${b(fmtSec(f.value))}`);
    case 'Range': return v(`${esc(ftext(f))} : ${b(num(f.value))}`);
    case 'Damage': { const n = f.hit_count > 1 ? ` (${f.hit_count}×)` : ''; return v(`<span title="${esc(tx('Valeur indicative : 1 000 de puissance, arme exotique, armure 2 597', 'Indicative value: 1,000 power, exotic weapon, 2,597 armor'))}">${esc(ftext(f))}${n} : ${b(num(dmgApprox(f)))}</span>`); }
    case 'Buff': case 'PrefixedBuff': {
      const d = f.duration ? ` (${fmtSec(f.duration)})` : ''; const c = f.apply_count > 1 ? `${f.apply_count}× ` : '';
      const pre = f.type === 'PrefixedBuff' && f.prefix ? `${im(f.prefix.icon)}<span class="muted">${esc(f.prefix.text || f.prefix.status || '')}</span> ` : '';
      return v(`${pre}${c}${b(esc(f.status || ftext(f)))}${d}${f.description ? `<span class="g2-fdesc">${descHtml(f.description)}</span>` : ''}`);
    }
    case 'BuffArray': return (f.buffs || []).map((x) => factHtml({ ...x, type: 'Buff', icon: x.icon || f.icon }, { traited })).join('');
    case 'Time': case 'Duration': return v(`${esc(ftext(f))} : ${b(fmtSec(f.duration ?? f.value))}`);
    case 'Distance': case 'Radius': return v(`${esc(ftext(f))} : ${b(num(f.distance ?? f.value))}`);
    case 'Number': return v(`${esc(ftext(f))} : ${b(num(f.value))}`);
    case 'Percent': return v(`${esc(ftext(f))} : ${b(`${num(f.percent)} %`)}`);
    case 'AttributeAdjust': return v(`${esc(ftext(f) || attrName(f.target))} : ${b(num(f.value))}`);
    case 'HealingAdjust': return v(`${esc(ftext(f))} : ${b(num(f.hit_count ?? f.value ?? ''))}`);
    case 'ComboField': return v(`${esc(ftext(f))} : ${b(esc(fieldName(f.field_type)))}`);
    case 'ComboFinisher': return v(`${esc(ftext(f))} : ${b(esc(finisherName(f.finisher_type)))}${f.percent && f.percent !== 100 ? ` (${num(f.percent)} %)` : ''}`);
    case 'Unblockable': return v(b(esc(ftext(f))));
    case 'StunBreak': return v(b(esc(ftext(f))));
    case 'NoData': return v(esc(ftext(f)));
    default: return v(esc(ftext(f)));
  }
}

/** Liste des facts (+ variantes avec aptitude en option : les `overrides` remplacent la ligne visée). */
export function factsHtml(s, { traited = false } = {}) {
  const base = [...(s.facts || [])];
  let rows = base.map((f) => ({ f, traited: false }));
  if (traited) {
    for (const tf of s.traited_facts || []) {
      if (tf.overrides != null && rows[tf.overrides]) rows[tf.overrides] = { f: tf, traited: true };
      else rows.push({ f: tf, traited: true });
    }
  }
  // comme en jeu : recharge en tête, puis le reste dans l'ordre de l'API
  rows.sort((a, b) => (b.f.type === 'Recharge') - (a.f.type === 'Recharge'));
  return rows.map((r) => factHtml(r.f, { traited: r.traited })).join('');
}

/** Coûts affichés dans l'angle (initiative, énergie, adrénaline). */
export function costHtml(s) {
  const out = [];
  if (s.initiative) out.push(`<span class="g2-cost ini" title="${esc(tx('Initiative', 'Initiative'))}">${s.initiative}</span>`);
  if (s.cost) out.push(`<span class="g2-cost en" title="${esc(tx('Coût', 'Cost'))}">${s.cost}</span>`);
  const rc = (s.facts || []).find((f) => f.type === 'Recharge');
  if (rc) out.push(`<span class="g2-cost rc" title="${esc(tx('Recharge', 'Recharge'))}">${im(ICO.recharge)}${esc(fmtSec(rc.value))}</span>`);
  return out.join('');
}

export const KIND_LABEL = {
  prev: ['Maillon précédent', 'Previous in chain'], next: ['Maillon suivant', 'Next in chain'], flip: ['Compétence à bascule', 'Flip skill'], toolbelt: ['Ceinture d’outils', 'Tool belt'],
  bundle: ['Compétence du paquet', 'Bundle skill'], transform: ['Sous transformation', 'Transform skill'], sub: ['Variante', 'Variant'],
};

/** En-tête court (type · emplacement · arme · affinité · catégories). */
export function skillMeta(G, s) {
  const parts = [];
  if (s.type) parts.push(typeLabel(s.type));
  if (s.slot && !/^(Heal|Utility|Elite)$/.test(s.slot)) parts.push(slotLabel(s.slot));
  if (s.weapon_type && s.weapon_type !== 'None') parts.push(weaponName(s.weapon_type));
  if (s.attunement) parts.push(attunementLabel(s.attunement) + (s.dual_attunement && s.dual_attunement !== s.attunement ? ` / ${attunementLabel(s.dual_attunement)}` : ''));
  if (s.specialization && G?.specById?.get(s.specialization)) parts.push(G.name(G.specById.get(s.specialization)));
  for (const c of s.categories || []) parts.push(catLabel(c));
  return parts.join(' · ');
}

/**
 * Infobulle de compétence (style du jeu). opts : { traited, compact, G }.
 * compact : sans compétences liées ni actions (survol) ; sinon fiche complète.
 */
export function skillTooltip(G, s, { traited = false, compact = false } = {}) {
  if (!s) return '';
  const chain = chainOf(G, s);
  const rel = compact ? [] : related(G, s).filter((r) => r.kind !== 'prev' && r.kind !== 'next');
  const flags = [];
  if ((s.flags || []).includes('NoUnderwater')) flags.push(tx('Pas sous l’eau', 'Not underwater'));
  if ((s.flags || []).includes('GroundTargeted')) flags.push(tx('Ciblage au sol', 'Ground targeted'));
  return `<div class="g2-tip ${s.type === 'Elite' ? 'elite' : ''}">
    <div class="g2-tip-head">
      <img class="g2-sk" src="${esc(s.icon)}" alt="" loading="lazy">
      <div class="g2-tip-title"><b>${esc(s.name)}</b>${s.altName ? `<small class="muted">${esc(s.altName)}</small>` : ''}<div class="g2-tip-meta">${esc(skillMeta(G, s))}</div></div>
      <div class="g2-costs">${costHtml(s)}</div>
    </div>
    ${s.description ? `<p class="g2-tip-desc">${descHtml(s.description)}</p>` : ''}
    <div class="g2-facts">${factsHtml(s, { traited })}</div>
    ${flags.length ? `<div class="g2-flags">${flags.map((f) => `<span>${esc(f)}</span>`).join('')}</div>` : ''}
    ${chain.length > 1 ? `<div class="g2-chain"><span class="muted small">${esc(tx('Chaîne', 'Chain'))}</span>${chain.map((c) => `<button type="button" class="g2-chip ${c.id === s.id ? 'on' : ''}" data-skill="${c.id}"><img src="${esc(c.icon)}" alt="">${esc(c.name)}</button>`).join('<span class="g2-arrow">→</span>')}</div>` : ''}
    ${rel.length ? `<div class="g2-rel">${rel.map((r) => `<button type="button" class="g2-chip" data-skill="${r.skill.id}" title="${esc((KIND_LABEL[r.kind] || ['', ''])[getLang() === 'en' ? 1 : 0])}"><img src="${esc(r.skill.icon)}" alt="">${esc(r.skill.name)}${r.attunement ? ` <small>(${esc(attunementLabel(r.attunement))})</small>` : ''}</button>`).join('')}</div>` : ''}
  </div>`;
}

/* ---------- Bulle flottante au survol (souris uniquement ; au doigt, la fiche est gérée par le module) ---------- */
let floating = null;
export function attachSkillHover(root, getSkill, render) {
  if (!floating) { floating = document.createElement('div'); floating.className = 'g2-float'; floating.hidden = true; document.body.appendChild(floating); }
  const move = (ev) => {
    const w = floating.offsetWidth, h = floating.offsetHeight;
    let x = ev.clientX + 16, y = ev.clientY + 16;
    if (x + w > window.innerWidth - 8) x = Math.max(8, ev.clientX - w - 16);
    if (y + h > window.innerHeight - 8) y = Math.max(8, window.innerHeight - h - 8);
    floating.style.transform = `translate(${x}px, ${y}px)`;
  };
  const isMouse = (ev) => ev.pointerType === 'mouse';
  const over = (ev) => {
    if (!isMouse(ev)) return;
    const el = ev.target.closest('[data-skill]'); if (!el || el.closest('.g2-sheet, .g2-float')) return;
    const s = getSkill(Number(el.dataset.skill)); if (!s) return;
    floating.innerHTML = render(s); floating.hidden = false; move(ev);
  };
  const mv = (ev) => { if (isMouse(ev) && !floating.hidden) move(ev); };
  const out = (ev) => { if (isMouse(ev) && ev.target.closest('[data-skill]')) floating.hidden = true; };
  const down = () => { floating.hidden = true; };
  root.addEventListener('pointerover', over); root.addEventListener('pointermove', mv); root.addEventListener('pointerout', out); root.addEventListener('pointerdown', down);
  return () => { root.removeEventListener('pointerover', over); root.removeEventListener('pointermove', mv); root.removeEventListener('pointerout', out); root.removeEventListener('pointerdown', down); hideSkillHover(); };
}
export const hideSkillHover = () => { if (floating) floating.hidden = true; };

/** Lien wiki (FR ou EN selon la langue). */
export const wikiUrl = (s) => (getLang() === 'en' ? `https://wiki.guildwars2.com/wiki/${encodeURIComponent(s.name.replace(/ /g, '_'))}` : `https://wiki-fr.guildwars2.com/wiki/${encodeURIComponent(s.name.replace(/ /g, '_'))}`);
