// Moteur de calcul des attributs (CDCF Builds & Équipement v1.2 — BLD-06, BLD-08, §3.2).
// Ordre : base niveau 80 → équipement (objets, runes, cachets, infusions, joyaux) → aptitudes
// (bonus fixes puis conversions) → attributs dérivés.

import * as api from './api.js';

export const PRIMARY = ['Power', 'Precision', 'Toughness', 'Vitality'];
export const SECONDARY = ['Ferocity', 'ConditionDamage', 'Expertise', 'Concentration', 'HealingPower'];
export const ATTRS = [...PRIMARY, ...SECONDARY];

// Noms d'attributs de l'API → clés internes
const API_ATTR = {
  Power: 'Power', Precision: 'Precision', Toughness: 'Toughness', Vitality: 'Vitality',
  CritDamage: 'Ferocity', Ferocity: 'Ferocity', ConditionDamage: 'ConditionDamage',
  ConditionDuration: 'Expertise', Expertise: 'Expertise', BoonDuration: 'Concentration', Concentration: 'Concentration',
  Healing: 'HealingPower', HealingPower: 'HealingPower',
};
// Libellés anglais des bonus de runes / cachets → clés internes
const EN_ATTR = {
  power: 'Power', precision: 'Precision', toughness: 'Toughness', vitality: 'Vitality', ferocity: 'Ferocity',
  'condition damage': 'ConditionDamage', expertise: 'Expertise', concentration: 'Concentration', 'healing power': 'HealingPower', healing: 'HealingPower',
};

export const BASE_HEALTH = {
  Warrior: 9212, Necromancer: 9212,
  Revenant: 5922, Engineer: 5922, Ranger: 5922, Mesmer: 5922,
  Guardian: 1645, Thief: 1645, Elementalist: 1645,
};

export const ARMOR_SLOTS = ['Helm', 'Shoulders', 'Coat', 'Gloves', 'Leggings', 'Boots'];
const TRINKET_SLOTS = ['Backpack', 'Accessory1', 'Accessory2', 'Amulet', 'Ring1', 'Ring2'];
const ONE_HANDED_MAIN = ['Axe', 'Dagger', 'Mace', 'Pistol', 'Scepter', 'Sword'];

// Spécialisations d'élite → extension requise (champ « access » de /v2/account)
const HOT = [5, 7, 18, 27, 34, 40, 43, 48, 52];
const POF = [55, 56, 57, 58, 59, 60, 61, 62, 63];
const EOD = [64, 65, 66, 67, 68, 69, 70, 71, 72];
export function eliteAllowed(specId, access = []) {
  const acc = access.map((a) => String(a).toLowerCase());
  if (HOT.includes(specId)) return acc.includes('heartofthorns');
  if (POF.includes(specId)) return acc.includes('pathoffire');
  if (EOD.includes(specId)) return acc.includes('endofdragons');
  return acc.some((a) => a.includes('vision')); // Visions of Eternity (73+)
}

let modsPromise = null;
const REMOTE_MODS = 'tc.remote.traitMods';
/** Base locale des modificateurs d'aptitudes (versionnée) ; une version plus récente téléchargée au lancement est prioritaire. */
export function loadModifiers() {
  if (!modsPromise) {
    modsPromise = fetch(new URL('../assets/gw2/trait-modifiers.json', import.meta.url)).then((r) => r.json())
      .then((local) => {
        try { const remote = JSON.parse(localStorage.getItem(REMOTE_MODS) || 'null'); if (remote?.version > local.version) return remote; } catch { /* ignore */ }
        return local;
      })
      .catch((e) => { modsPromise = null; throw e; });
  }
  return modsPromise;
}
export function storeRemoteModifiers(json) {
  try { localStorage.setItem(REMOTE_MODS, JSON.stringify(json)); modsPromise = null; } catch { /* quota */ }
}

let builderPromise = null;
/** Données de l'éditeur : armes (ajustements), statistiques, consommables, icônes. */
export function loadBuilderData() {
  if (!builderPromise) builderPromise = fetch(new URL('../assets/gw2/builder-data.json', import.meta.url)).then((r) => r.json()).catch((e) => { builderPromise = null; throw e; });
  return builderPromise;
}

/** Attributs d'une arme choisie : arrondi(multiplicateur × ajustement + valeur). */
export function weaponAttributes(stat, adj) {
  const out = {};
  (stat?.attributes || []).forEach((a) => { out[a.attribute] = Math.round(a.multiplier * adj + (a.value || 0)); });
  return out;
}

/** Effets d'un consommable (format builder-data : ['a', attr, n, pct] ou ['c', cible, pct, source]). */
function consumableEffects(fx = []) {
  const K = (n) => EN_ATTR[n] || null;
  return fx.map((f) => {
    if (f[0] === 'c') return K(f[1]) && K(f[3]) ? { s: K(f[1]), from: K(f[3]), p: f[2] } : null;
    const [, what, n, pct] = f;
    if (pct && what === 'condition duration') return { cdur: n };
    if (pct && what === 'boon duration') return { bdur: n };
    if (pct && what.startsWith('critical')) return { crit: n };
    if (!pct && /^all/.test(what)) return { all: n };
    return !pct && K(what) ? { s: K(what), v: n } : null;
  }).filter(Boolean);
}

const zero = () => Object.fromEntries(ATTRS.map((a) => [a, 0]));
const val = (v, mode) => (v && typeof v === 'object' ? (v[mode] ?? v.pve ?? 0) : (v || 0));

function addAttrs(target, attrs, mult = 1) {
  if (!attrs) return;
  if (Array.isArray(attrs)) attrs.forEach((a) => { const k = API_ATTR[a.attribute]; if (k) target[k] += (a.modifier || 0) * mult; });
  else Object.entries(attrs).forEach(([n, v]) => { const k = API_ATTR[n]; if (k) target[k] += (v || 0) * mult; });
}

/** Analyse une ligne de bonus en anglais (« +25 Power », « +10% Condition Duration », « +7% Critical Chance »). */
export function parseBonus(line) {
  const out = [];
  String(line || '').replace(/<[^>]+>/g, '').split(/[;\n]|\.\s/).forEach((part) => {
    const m = part.trim().match(/^\+\s*(\d+(?:\.\d+)?)\s*(%)?\s*(?:to\s+)?(all stats|all attributes|power|precision|toughness|vitality|ferocity|condition damage|expertise|concentration|healing power|healing|condition duration|boon duration|critical chance|critical hit chance)\.?$/i);
    if (!m) return;
    const n = +m[1]; const pct = !!m[2]; const what = m[3].toLowerCase();
    if (what === 'condition duration' && pct) out.push({ cdur: n });
    else if (what === 'boon duration' && pct) out.push({ bdur: n });
    else if (what.startsWith('critical') && pct) out.push({ crit: n });
    else if (!pct && /^all/.test(what)) ATTRS.forEach((a) => out.push({ s: a, v: n }));
    else if (!pct && EN_ATTR[what]) out.push({ s: EN_ATTR[what], v: n });
  });
  return out;
}

/**
 * Charge les données nécessaires au calcul pour une liste d'équipement (objets en anglais pour
 * l'analyse des bonus de runes et cachets).
 */
export async function loadGearData(equipment) {
  const ids = [...new Set(equipment.flatMap((e) => [e.id, ...(e.upgrades || []), ...(e.infusions || [])]).filter(Boolean))];
  const items = await api.getMany('/v2/items', ids, { langCode: 'en' });
  return { items };
}

/** Armes du jeu actif (A ou B). */
const detailsOf = (e, items) => (e?.virtual ? { type: 'Weapon', details: { type: e.virtual.type, defense: e.virtual.def || 0, min_power: e.virtual.min, max_power: e.virtual.max } } : items.get(e?.id));
export { detailsOf };

export function activeWeapons(equipment, set = 'A') {
  const by = new Map(equipment.map((e) => [e.slot, e]));
  return [by.get(`Weapon${set}1`), by.get(`Weapon${set}2`)].filter(Boolean);
}

/**
 * Calcule les attributs d'un personnage.
 * @param {object} p { profession, equipment, weaponSet, traits: [traitIds], data: {items}, mods, mode }
 */
export function compute({ profession, equipment, weaponSet = 'A', traits = [], data, mods, mode = 'pve', consumables = [] }) {
  const t0 = performance.now();
  const items = data.items;
  const attrs = zero();
  PRIMARY.forEach((a) => { attrs[a] = 1000; });
  let defense = 0, cdur = 0, bdur = 0, critBonus = 0, hpPct = 0;
  const sources = []; // détail pour l'infobulle

  const inSet = (e) => !/^Weapon/.test(e.slot) || e.slot.startsWith(`Weapon${weaponSet}`);
  const gear = equipment.filter((e) => !/Aquatic/.test(e.slot) && inSet(e));
  const runeCount = new Map();
  const sigils = new Set();

  for (const e of gear) {
    const it = detailsOf(e, items);
    // Attributs de l'objet : statistiques choisies (fournies calculées par l'API) sinon préfixe fixe
    if (e.stats?.attributes) addAttrs(attrs, e.stats.attributes);
    else if (it?.details?.infix_upgrade?.attributes) addAttrs(attrs, it.details.infix_upgrade.attributes);
    if (it?.details?.defense && (ARMOR_SLOTS.includes(e.slot) || /^Weapon/.test(e.slot))) defense += it.details.defense;
    for (const u of e.upgrades || []) {
      const up = items.get(u);
      if (!up) continue;
      const kind = up.details?.type;
      if (kind === 'Rune') runeCount.set(u, (runeCount.get(u) || 0) + 1);
      else if (kind === 'Sigil') sigils.add(u);
      else addAttrs(attrs, up.details?.infix_upgrade?.attributes); // joyaux, etc.
    }
    for (const inf of e.infusions || []) addAttrs(attrs, items.get(inf)?.details?.infix_upgrade?.attributes);
  }
  // Runes : bonus cumulés selon le nombre de pièces
  for (const [id, n] of runeCount) {
    const up = items.get(id);
    (up?.details?.bonuses || []).slice(0, n).forEach((b) => parseBonus(b).forEach((x) => {
      if (x.s) attrs[x.s] += x.v; if (x.cdur) cdur += x.cdur; if (x.bdur) bdur += x.bdur; if (x.crit) critBonus += x.crit;
    }));
  }
  // Cachets : seuls les effets permanents d'attributs sont retenus
  for (const id of sigils) {
    const buff = items.get(id)?.details?.infix_upgrade?.buff?.description;
    parseBonus(buff).forEach((x) => { if (x.s) attrs[x.s] += x.v; if (x.cdur) cdur += x.cdur; if (x.bdur) bdur += x.bdur; if (x.crit) critBonus += x.crit; });
  }
  // Consommables : bonus fixes et pourcentages (les conversions sont traitées avec celles des aptitudes)
  const consConv = [];
  for (const c of consumables) {
    consumableEffects(c.fx).forEach((x) => {
      if (x.from) consConv.push(x);
      else if (x.s) attrs[x.s] += x.v;
      else if (x.all) ATTRS.forEach((a) => { attrs[a] += x.all; });
      else if (x.cdur) cdur += x.cdur; else if (x.bdur) bdur += x.bdur; else if (x.crit) critBonus += x.crit;
    });
  }
  const gearAttrs = { ...attrs };

  // Aptitudes : bonus fixes, puis conversions calculées sur les valeurs avant conversion
  const weaponTypes = activeWeapons(equipment, weaponSet).map((e) => detailsOf(e, items)?.details?.type).filter(Boolean);
  const mainType = detailsOf(activeWeapons(equipment, weaponSet).find((e) => e.slot.endsWith('1')), items)?.details?.type;
  const effects = traits.flatMap((id) => (mods?.traits?.[id] || []).map((m) => ({ ...m, trait: id })))
    .filter((m) => (!m.w || m.w.some((w) => weaponTypes.includes(w))) && (!m.main1h || ONE_HANDED_MAIN.includes(mainType)));
  effects.filter((m) => m.s && !m.from).forEach((m) => { attrs[m.s] += val(m.v, mode); sources.push(m); });
  const before = { ...attrs };
  effects.filter((m) => m.s && m.from).forEach((m) => { attrs[m.s] += Math.round(before[m.from] * val(m.p, mode) / 100); sources.push(m); });
  consConv.forEach((m) => { attrs[m.s] += Math.round(before[m.from] * m.p / 100); });
  effects.forEach((m) => { if (m.crit) critBonus += val(m.crit, mode); if (m.hp) hpPct += val(m.hp, mode); });

  ATTRS.forEach((a) => { attrs[a] = Math.round(attrs[a]); });
  const derived = {
    Armor: defense + attrs.Toughness,
    Health: Math.round(((BASE_HEALTH[profession] || 1645) + attrs.Vitality * 10) * (1 + hpPct / 100)),
    CritChance: Math.min(100, Math.max(0, (attrs.Precision - 895) / 21)),
    CritBonus: critBonus,
    CritDamage: 150 + attrs.Ferocity / 15,
    ConditionDuration: Math.min(100, attrs.Expertise / 15 + cdur),
    BoonDuration: Math.min(100, attrs.Concentration / 15 + bdur),
  };
  const w1 = detailsOf(activeWeapons(equipment, weaponSet).find((e) => e.slot.endsWith('1')) || activeWeapons(equipment, weaponSet)[0], items)?.details;
  derived.WeaponStrength = w1?.min_power ? (w1.min_power + w1.max_power) / 2 : 0;
  return { attrs, derived, gearAttrs, effects, ms: performance.now() - t0 };
}
