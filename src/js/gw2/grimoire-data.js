// v0.63 (CDCF Bien débuter & Grimoire v2.0, lot 1 — GRIM-01) : socle de données GW2 partagé par le Grimoire
// et Bien débuter. Instantané de l'API officielle produit par le workflow « Fetch GW2 skills snapshot »
// (tools/build-grimoire.mjs) et embarqué dans assets/gw2/grimoire/ : aucune clé API ni réseau requis.
// Si l'application est en ligne et que /v2/build a changé, une version plus récente est téléchargée en arrière-plan
// depuis le dépôt GitHub (branche main) et mise en cache localement.

import { getLang } from '../i18n.js';

const BASE = 'assets/gw2/grimoire/';
const RAW = 'https://raw.githubusercontent.com/quentinleduc1-netizen/gw2-tyria-companion/main/src/assets/gw2/grimoire/';
const CACHE = 'tc-grimoire-v1';

/** Ordre d'affichage des professions (celui de l'écran de création de personnage). */
export const PROF_ORDER = ['Guardian', 'Warrior', 'Engineer', 'Ranger', 'Thief', 'Elementalist', 'Mesmer', 'Necromancer', 'Revenant'];
export const ATTUNEMENTS = ['Fire', 'Water', 'Air', 'Earth'];

const mem = {}; // par langue
let metaP = null;

async function fetchJson(name, { remote = false } = {}) {
  const url = (remote ? RAW : BASE) + name;
  // Cache Storage : la version téléchargée (plus récente) prime sur celle embarquée
  if (!remote && 'caches' in window) {
    try { const c = await caches.open(CACHE); const hit = await c.match(RAW + name); if (hit) return hit.json(); } catch { /* cache indisponible */ }
  }
  const r = await fetch(url, { cache: remote ? 'no-store' : 'default' });
  if (!r.ok) throw new Error(`${name} : HTTP ${r.status}`);
  return r.json();
}

/** Méta de l'instantané (numéro de build, date, compteurs). */
export function loadMeta() { return metaP || (metaP = fetchJson('meta.json')); }

/**
 * Charge le socle pour une langue : { meta, profs, specs, skills (Map id → compétence), legends, pets, byName }.
 * Les compétences sont indexées pour la recherche (nom sans accents, FR + EN).
 */
export async function loadGrimoire(lang = getLang()) {
  lang = lang === 'en' ? 'en' : 'fr';
  if (mem[lang]) return mem[lang];
  mem[lang] = (async () => {
    const [meta, profs, specs, skillsObj, legends, pets] = await Promise.all([
      loadMeta(), fetchJson('professions.json'), fetchJson('specializations.json'), fetchJson(`skills-${lang}.json`),
      fetchJson('legends.json'), fetchJson('pets.json'),
    ]);
    const skills = new Map();
    // altName : nom dans l'autre langue (recherche FR ou EN, GRIM-04), embarqué par le constructeur d'instantané
    for (const k of Object.keys(skillsObj)) { const s = skillsObj[k]; s.id = Number(s.id); s.altName = lang === 'en' ? s.name_fr : s.name_en; skills.set(s.id, s); }
    profs.sort((a, b) => PROF_ORDER.indexOf(a.id) - PROF_ORDER.indexOf(b.id));
    const specById = new Map(specs.map((s) => [s.id, s]));
    const G = { lang, meta, profs, specs, specById, skills, legends, pets, indexes: new Map() };
    G.name = (o) => (lang === 'en' ? o?.name : (o?.name_fr || o?.name)) || '';
    G.prof = (id) => profs.find((p) => p.id === id);
    G.specsOf = (profId) => specs.filter((s) => s.profession === profId).sort((a, b) => Number(a.elite) - Number(b.elite) || a.id - b.id);
    return G;
  })();
  try { return await mem[lang]; } catch (e) { mem[lang] = null; throw e; }
}

export const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Compétences liées (chaîne, bascule, ceinture d'outils, paquet, transformation, variantes d'affinité). */
export function related(G, s) {
  const out = [];
  const add = (id, kind, extra) => { const t = G.skills.get(Number(id)); if (t && t.id !== s.id) out.push({ skill: t, kind, ...extra }); };
  if (s.prev_chain) add(s.prev_chain, 'prev');
  if (s.next_chain) add(s.next_chain, 'next');
  if (s.flip_skill) add(s.flip_skill, 'flip');
  if (s.toolbelt_skill) add(s.toolbelt_skill, 'toolbelt');
  for (const id of s.bundle_skills || []) add(id, 'bundle');
  for (const id of s.transform_skills || []) add(id, 'transform');
  for (const x of s.subskills || []) add(x.id, 'sub', { attunement: x.attunement, form: x.form });
  return out;
}

/** Chaîne complète (1 → 2 → 3) à partir de n'importe quel maillon. */
export function chainOf(G, s) {
  let head = s; const seen = new Set([s.id]);
  while (head.prev_chain && G.skills.get(head.prev_chain) && !seen.has(head.prev_chain)) { head = G.skills.get(head.prev_chain); seen.add(head.id); }
  const out = [head]; let cur = head;
  while (cur.next_chain && G.skills.get(cur.next_chain) && !out.includes(G.skills.get(cur.next_chain))) { cur = G.skills.get(cur.next_chain); out.push(cur); }
  return out;
}

/**
 * Index d'une profession : compétences réparties par nœud (base ou spécialisation d'élite), sans doublon (GRIM-02).
 * { weapons: [{ key, flags, spec, skills: [{ id, slot, offhand, attunement }] }], mech, heal, utility, elite, downed, pets }
 * Chaque compétence porte `node` : 0 (base) ou l'id de la spécialisation d'élite qui l'apporte.
 */
export function profIndex(G, profId) {
  if (G.indexes.has(profId)) return G.indexes.get(profId);
  const p = G.prof(profId);
  const mySpecs = new Set(G.specsOf(profId).filter((s) => s.elite).map((s) => s.id));
  const nodeOf = (sk, weaponSpec) => { const n = sk?.specialization ?? weaponSpec ?? 0; return mySpecs.has(n) ? n : 0; };
  const weapons = Object.entries(p.weapons).map(([key, w]) => ({
    key, flags: w.flags || [], spec: mySpecs.has(w.specialization) ? w.specialization : 0,
    skills: w.skills.map((x) => ({ ...x, node: nodeOf(G.skills.get(x.id), w.specialization) })).filter((x) => G.skills.has(x.id)),
  }));
  const bar = { mech: [], heal: [], utility: [], elite: [] };
  for (const x of p.skills) {
    const s = G.skills.get(x.id); if (!s) continue;
    const e = { id: x.id, slot: x.slot, node: nodeOf(s) };
    if (x.type === 'Heal') bar.heal.push(e); else if (x.type === 'Utility') bar.utility.push(e); else if (x.type === 'Elite') bar.elite.push(e); else bar.mech.push(e);
  }
  // Compétences de spécialisation absentes des listes de /v2/professions (ex. : vertus du Draconnier, attaques
  // d'embuscade du Mirage) : ajoutées depuis /v2/skills quand le nom n'existe pas déjà pour la profession.
  const names = new Set([...weapons.flatMap((w) => w.skills), ...bar.mech, ...bar.heal, ...bar.utility, ...bar.elite].map((e) => G.skills.get(e.id)?.name));
  const extra = [...G.skills.values()].filter((s) => mySpecs.has(s.specialization) && (s.professions || []).includes(profId) && !names.has(s.name) && ['Profession', 'Heal', 'Utility', 'Elite', 'Weapon'].includes(s.type)).sort((a, b) => a.id - b.id);
  for (const s of extra) {
    if (names.has(s.name)) continue; names.add(s.name);
    const e = { id: s.id, slot: s.slot, node: s.specialization };
    if (s.type === 'Weapon' && s.weapon_type && s.weapon_type !== 'None') { const w = weapons.find((x) => x.key === s.weapon_type); if (w) { w.skills.push({ ...e, attunement: s.attunement }); continue; } }
    if (s.type === 'Heal') bar.heal.push(e); else if (s.type === 'Utility') bar.utility.push(e); else if (s.type === 'Elite') bar.elite.push(e); else bar.mech.push(e);
  }
  const downed = [];
  for (const s of G.skills.values()) if (/^Downed_/.test(s.slot || '') && (s.professions || []).includes(profId)) downed.push({ id: s.id, slot: s.slot, node: 0 });
  downed.sort((a, b) => a.slot.localeCompare(b.slot));
  const pets = profId === 'Ranger' ? G.pets : [];
  const idx = { prof: p, weapons, ...bar, downed, pets };
  G.indexes.set(profId, idx);
  return idx;
}

/** Libellé de catégorie de compétence (champ `categories` de l'API). */
const CAT = {
  Burst: ['Explosion', 'Burst'], PrimalBurst: ['Explosion primitive', 'Primal Burst'], Glyph: ['Glyphes', 'Glyphs'], Signet: ['Sceaux', 'Signets'], Elixir: ['Élixirs', 'Elixirs'],
  Virtue: ['Vertus', 'Virtues'], Stance: ['Postures', 'Stances'], Meditation: ['Méditations', 'Meditations'], Physical: ['Physiques', 'Physical'], Well: ['Puits', 'Wells'],
  StealthAttack: ['Attaques furtives', 'Stealth attacks'], Shout: ['Cris', 'Shouts'], Cantrip: ['Tours de magie', 'Cantrips'], Gadget: ['Gadgets', 'Gadgets'], Turret: ['Tourelles', 'Turrets'],
  SpiritWeapon: ['Armes spirituelles', 'Spirit weapons'], Trap: ['Pièges', 'Traps'], Symbol: ['Symboles', 'Symbols'], Phantasm: ['Fantasmes', 'Phantasms'], Deception: ['Tromperies', 'Deceptions'],
  DualWield: ['Double maniement', 'Dual wield'], LegendaryDemon: ['Légende du démon', 'Legendary Demon'], Clone: ['Clones', 'Clones'], Spirit: ['Esprits', 'Spirits'], Glamour: ['Glamours', 'Glamours'],
  Mantra: ['Mantras', 'Mantras'], CelestialAvatar: ['Avatar céleste', 'Celestial Avatar'], Banner: ['Bannières', 'Banners'], Survival: ['Survie', 'Survival'], LegendaryDwarf: ['Légende du nain', 'Legendary Dwarf'],
  Rage: ['Rages', 'Rages'], Arcane: ['Arcanes', 'Arcane'], Manipulation: ['Manipulations', 'Manipulations'], Minion: ['Serviteurs', 'Minions'], Corruption: ['Corruptions', 'Corruptions'], Trick: ['Ruses', 'Tricks'],
  LegendaryAssassin: ['Légende de l’assassin', 'Legendary Assassin'], Consecration: ['Consécrations', 'Consecrations'], Mark: ['Marques', 'Marks'], Venom: ['Venins', 'Venoms'], Conjure: ['Invocations', 'Conjures'],
  Spectral: ['Spectrales', 'Spectral'], Overload: ['Surcharges', 'Overloads'], Ward: ['Protections', 'Wards'], Kit: ['Kits', 'Kits'], Transform: ['Transformations', 'Transforms'], LegendaryDragon: ['Légende du dragon', 'Legendary Dragon'],
  LegendaryCentaur: ['Légende du centaure', 'Legendary Centaur'], LegendaryRenegade: ['Légende du renégat', 'Legendary Renegade'], LegendaryAlliance: ['Légende de l’alliance', 'Legendary Alliance'],
  Preparation: ['Préparations', 'Preparations'], Tome: ['Tomes', 'Tomes'], Legend: ['Légendes', 'Legends'], Augment: ['Augments', 'Augments'], Shroud: ['Linceul', 'Shroud'], Punishment: ['Châtiments', 'Punishments'],
  Exceed: ['Excès', 'Exceeds'], Command: ['Ordres', 'Commands'], Shadow: ['Ombres', 'Shadows'], Scourge: ['Fléaux', 'Scourge'], Bladesworn: ['Lame-jurée', 'Bladesworn'], Dragon: ['Dragon', 'Dragon'],
};
export const catLabel = (c, lang = getLang()) => (CAT[c] ? CAT[c][lang === 'en' ? 1 : 0] : String(c).replace(/([a-z])([A-Z])/g, '$1 $2'));

const SLOT = {
  Weapon_1: ['Arme 1', 'Weapon 1'], Weapon_2: ['Arme 2', 'Weapon 2'], Weapon_3: ['Arme 3', 'Weapon 3'], Weapon_4: ['Arme 4', 'Weapon 4'], Weapon_5: ['Arme 5', 'Weapon 5'],
  Heal: ['Soin', 'Heal'], Utility: ['Utilitaire', 'Utility'], Elite: ['Élite', 'Elite'], Profession_1: ['F1', 'F1'], Profession_2: ['F2', 'F2'], Profession_3: ['F3', 'F3'], Profession_4: ['F4', 'F4'], Profession_5: ['F5', 'F5'],
  Downed_1: ['À terre 1', 'Downed 1'], Downed_2: ['À terre 2', 'Downed 2'], Downed_3: ['À terre 3', 'Downed 3'], Downed_4: ['À terre 4', 'Downed 4'], Pet: ['Familier', 'Pet'], Toolbelt: ['Ceinture d’outils', 'Tool belt'], Transform_1: ['Transformation', 'Transform'],
};
export const slotLabel = (s, lang = getLang()) => (SLOT[s] ? SLOT[s][lang === 'en' ? 1 : 0] : s || '');

const TYPE = {
  Weapon: ['Compétence d’arme', 'Weapon skill'], Heal: ['Compétence de soin', 'Healing skill'], Utility: ['Compétence utilitaire', 'Utility skill'], Elite: ['Compétence d’élite', 'Elite skill'],
  Profession: ['Mécanique de profession', 'Profession mechanic'], Bundle: ['Paquet / kit', 'Bundle / kit'], Toolbelt: ['Ceinture d’outils', 'Tool belt'], Transform: ['Transformation', 'Transform'],
  Pet: ['Familier', 'Pet'], Monster: ['Environnement', 'Environment'],
};
export const typeLabel = (t, lang = getLang()) => (TYPE[t] ? TYPE[t][lang === 'en' ? 1 : 0] : t || '');

export const attunementLabel = (a, lang = getLang()) => ({ Fire: ['Feu', 'Fire'], Water: ['Eau', 'Water'], Air: ['Air', 'Air'], Earth: ['Terre', 'Earth'] }[a]?.[lang === 'en' ? 1 : 0] || a || '');

/**
 * Mise à jour en arrière-plan : si /v2/build a changé depuis l'instantané, on télécharge la version la plus récente
 * publiée sur GitHub et on la met en cache. Retourne true quand de nouvelles données ont été récupérées.
 */
export async function refreshIfOutdated() {
  if (!('caches' in window) || !navigator.onLine) return false;
  try {
    const [meta, live] = await Promise.all([loadMeta(), fetch('https://api.guildwars2.com/v2/build').then((r) => r.json())]);
    if (!live?.id || live.id <= meta.build) return false;
    const remoteMeta = await fetchJson('meta.json', { remote: true });
    if (remoteMeta.build <= meta.build) return false; // le workflow n'a pas encore tourné
    const c = await caches.open(CACHE);
    for (const n of ['professions.json', 'specializations.json', 'skills-fr.json', 'skills-en.json', 'legends.json', 'pets.json', 'meta.json']) {
      const r = await fetch(RAW + n, { cache: 'no-store' }); if (!r.ok) throw new Error(n);
      await c.put(RAW + n, r);
    }
    Object.keys(mem).forEach((k) => delete mem[k]); metaP = null;
    return true;
  } catch { return false; }
}
