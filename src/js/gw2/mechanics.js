// v0.66 — Sélection des compétences de mécanique (F1–F5) et d'arme (1–5) selon la spécialisation d'élite,
// partagée par le simulateur de build, la fiche des builds méta et le Grimoire.
//
// Pourquoi : /v2/professions liste les compétences F1–F5 de base et quelques variantes, mais la plupart des mécaniques
// d'élite (Linceul de faucheur, vertus du Draconnier, tomes de l'Incendiaire, surcharges du Cataclyste, chants du
// Virtuose…) ne portent pas de champ `specialization` ou n'apparaissent même pas dans la liste : elles sont **accordées
// par une aptitude** (champ `skills` de /v2/traits). On reconstruit donc la table « compétence → spécialisation qui
// l'accorde » depuis les aptitudes, puis on choisit par emplacement : accordée par l'élite active > marquée de l'élite
// > de base (ni marquée, ni accordée par une autre spécialisation). Les explosions du Guerrier suivent l'arme en main.

const ATT = ['Fire', 'Water', 'Air', 'Earth'];
const get = (map, id) => (map instanceof Map ? map.get(id) : map?.[id]);

/** Map id de compétence → { spec, trait, minor } pour toutes les compétences accordées par une aptitude. */
export function grantedBySpec(traits, specs) {
  const out = new Map();
  const list = traits instanceof Map ? [...traits.values()] : Object.values(traits || {});
  for (const t of list) {
    if (!t?.skills?.length) continue;
    const sp = get(specs, t.specialization);
    const minor = sp ? (sp.minor_traits || []).includes(t.id) : t.slot === 'Minor';
    for (const s of t.skills) { const id = typeof s === 'object' ? s.id : s; if (!out.has(id)) out.set(id, { spec: t.specialization, trait: t.id, minor }); }
  }
  return out;
}

/** Ids de toutes les compétences accordées par des aptitudes (à charger en plus de celles de /v2/professions). */
export function grantedSkillIds(traits) {
  const list = traits instanceof Map ? [...traits.values()] : Object.values(traits || {});
  return [...new Set(list.flatMap((t) => (t?.skills || []).map((s) => (typeof s === 'object' ? s.id : s))))];
}

/**
 * Compétences de mécanique F1–F5.
 * @param {object} o
 * @param {object} o.profData   /v2/professions/:id (skills, skills_by_palette…)
 * @param {Map|object} o.skillsById  compétences chargées (celles de la profession + celles accordées par aptitude)
 * @param {Map} o.grantedBy    résultat de grantedBySpec
 * @param {number|null} o.eliteId    spécialisation d'élite active (ou null)
 * @param {number[]} [o.activeTraits] aptitudes actives (mineures + majeures choisies) — une compétence accordée par
 *                                   une majeure non choisie n'est pas retenue
 * @param {string|null} [o.mainWeapon] type d'arme en main (clé /v2/professions : 'Greatsword'…) pour les explosions
 * @param {string} [o.attunement]  affinité courante (Élémentaliste)
 * @returns {{slot:string,id:number|null,alts:number[]}[]} un élément par emplacement Profession_1…5 existant
 */
export function pickMechanics({ profData, skillsById, grantedBy, eliteId = null, activeTraits = null, mainWeapon = null, attunement = 'Fire' }) {
  const prof = profData?.id;
  const pool = new Map();
  for (const x of profData?.skills || []) { const d = get(skillsById, x.id); if (d && /^Profession_/.test(x.slot)) pool.set(x.id, { ...d, slot: x.slot, attunement: x.attunement || d.attunement }); }
  for (const [id, g] of grantedBy) { const d = get(skillsById, id); if (d && /^Profession_/.test(d.slot || '') && (d.professions || []).includes(prof) && !pool.has(id)) pool.set(id, d); }
  const specOf = (d) => d.specialization || grantedBy.get(d.id)?.spec || null;
  const granted = (d) => { const g = grantedBy.get(d.id); return g && g.spec === eliteId && (g.minor || !activeTraits || activeTraits.includes(g.trait)); };
  const slots = [...new Set([...pool.values()].map((d) => d.slot))].sort();
  return slots.map((slot) => {
    let c = [...pool.values()].filter((d) => d.slot === slot);
    if (prof === 'Elementalist' && /^Profession_[1-4]$/.test(slot) && c.some((d) => d.attunement)) {
      // Affinités : F1 à F4 restent les affinités elles-mêmes (les surcharges du Cataclyste s'y substituent en jeu une fois harmonisé)
      const att = ATT[Number(slot.slice(-1)) - 1];
      c = c.filter((d) => d.attunement === att && !specOf(d));
    }
    const byElite = c.filter((d) => eliteId && (granted(d) || d.specialization === eliteId));
    const core = c.filter((d) => !specOf(d));
    let cands = byElite.length ? byElite : core.length ? core : c.filter((d) => !d.specialization || d.specialization === eliteId);
    // doublons de nom (variantes PvP / sous l'eau) : on garde la première
    const seen = new Set(); cands = cands.filter((d) => !seen.has(d.name) && seen.add(d.name));
    let pick = cands[0] || null;
    if (mainWeapon && cands.some((d) => d.weapon_type && d.weapon_type !== 'None')) {
      const m = cands.find((d) => d.weapon_type && d.weapon_type.toLowerCase() === String(mainWeapon).toLowerCase());
      if (m) pick = m;
    }
    return { slot, id: pick?.id ?? null, alts: cands.map((d) => d.id) };
  });
}

/**
 * Compétences d'arme 1–5 pour un set : arme principale (+ main gauche pour 4–5). La version de base d'une compétence
 * est préférée ; une version marquée d'une spécialisation n'est prise que si l'arme elle-même vient de cette
 * spécialisation ou qu'aucune version de base n'existe (les attaques d'embuscade du Mirage ne remplacent pas l'auto-attaque).
 * @param {object} o
 * @param {object} o.W           /v2/professions weapons
 * @param {Map|object} o.skillsById
 * @param {string|null} o.main   clé d'arme principale ('Greatsword', 'Sword'…)
 * @param {string|null} o.off    clé d'arme de main gauche
 * @param {number|null} [o.eliteId]
 * @param {string} [o.attunement]
 * @returns {(number|null)[]} ids des compétences 1 à 5
 */
export function pickWeaponSkills({ W, skillsById, main, off, eliteId = null, attunement = 'Fire' }) {
  const two = main && (W[main]?.flags || []).some((f) => f === 'TwoHand' || f === 'Aquatic');
  const pick = (key, n) => {
    const w = W[key]; if (!w) return null;
    let list = (w.skills || []).filter((x) => x.slot === `Weapon_${n}`);
    if (list.some((x) => x.attunement)) list = list.filter((x) => !x.attunement || x.attunement === attunement);
    list = list.filter((x) => { const d = get(skillsById, x.id); return !d || !d.dual_attunement || d.dual_attunement === attunement; });
    if (list.some((x) => x.offhand)) { const want = off || 'Nothing'; const m = list.filter((x) => (x.offhand || 'Nothing') === want); if (m.length) list = m; }
    const specOf = (x) => get(skillsById, x.id)?.specialization || null;
    const ok = list.filter((x) => !specOf(x) || specOf(x) === eliteId || specOf(x) === w.specialization);
    const base = ok.filter((x) => !specOf(x));
    const chosen = base[0] || ok.find((x) => specOf(x) === w.specialization) || ok[0] || list[0];
    return chosen?.id ?? null;
  };
  return [1, 2, 3, 4, 5].map((n) => (two || n <= 3 ? pick(main, n) : pick(off, n)));
}
