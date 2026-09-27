// Codes de discussion des modèles de build ([&DQ...]) — encodage et décodage (BLD-03).
// Format "historique" de 44 octets, accepté par le jeu :
//   0x0D | profession (code) | 3 × (spécialisation, choix d'aptitudes) |
//   10 × u16 palettes de compétences (soin, 3 utilitaires, élite ; terrestre/aquatique alternés) |
//   16 octets propres à la profession (familiers du rôdeur, légendes du revenant).

import * as api from './api.js';
import { b64ToBytes, bytesToB64, parseChatLink } from './util.js';

let profCache = null;
export async function professions() {
  if (!profCache) {
    profCache = api.get('/v2/professions', { params: { ids: 'all' }, lang: false }).then((list) => new Map(list.map((p) => [p.id, p])));
  }
  return profCache;
}
let legendCache = null;
export async function legends() {
  if (!legendCache) legendCache = api.get('/v2/legends', { params: { ids: 'all' }, lang: false }).catch(() => []);
  return legendCache;
}

/** Choix d'aptitudes → octet (2 bits par rang : 1 = haut, 2 = milieu, 3 = bas). */
function traitByte(spec, traits) {
  let b = 0;
  (traits || []).forEach((tid, tier) => {
    const pos = spec.major_traits.indexOf(tid);
    if (pos >= 0) b |= ((pos % 3) + 1) << (tier * 2);
  });
  return b;
}

/** Encode un onglet de build de l'API (/v2/characters/:id buildtabs). */
export async function encode(build, specsById) {
  const profs = await professions();
  const prof = profs.get(build.profession);
  if (!prof) throw new Error('profession inconnue');
  const skillToPalette = new Map((prof.skills_by_palette || []).map(([pal, skill]) => [skill, pal]));
  const bytes = new Uint8Array(44);
  const dv = new DataView(bytes.buffer);
  bytes[0] = 0x0d;
  bytes[1] = prof.code;
  (build.specializations || []).slice(0, 3).forEach((s, i) => {
    if (!s || !s.id) return;
    bytes[2 + i * 2] = s.id;
    const spec = specsById.get(s.id);
    bytes[3 + i * 2] = spec ? traitByte(spec, s.traits) : 0;
  });
  const land = build.skills || {}, water = build.aquatic_skills || {};
  const pal = (id) => skillToPalette.get(id) || 0;
  const seq = [land.heal, water.heal, land.utilities?.[0], water.utilities?.[0], land.utilities?.[1], water.utilities?.[1],
    land.utilities?.[2], water.utilities?.[2], land.elite, water.elite];
  seq.forEach((sk, i) => dv.setUint16(8 + i * 2, pal(sk), true));
  if (build.profession === 'Ranger' && build.pets) {
    const [t1, t2] = build.pets.terrestrial || [];
    const [a1, a2] = build.pets.aquatic || [];
    [t1, t2, a1, a2].forEach((p, i) => { bytes[28 + i] = p || 0; });
  }
  if (build.profession === 'Revenant') {
    const legs = await legends();
    const code = (id) => legs.find((l) => l.id === id)?.code || 0;
    const [l1, l2] = build.legends || [];
    const [a1, a2] = build.aquatic_legends || [];
    [l1, l2, a1, a2].forEach((l, i) => { bytes[28 + i] = code(l); });
  }
  return `[&${bytesToB64(bytes)}]`;
}

/** Décode un code de build. Renvoie la profession, les spécialisations et les palettes de compétences. */
export async function decode(link) {
  const bytes = parseChatLink(link);
  if (!bytes || bytes[0] !== 0x0d || bytes.length < 44) throw new Error('code de build invalide');
  const dv = new DataView(bytes.buffer);
  const profs = await professions();
  const prof = [...profs.values()].find((p) => p.code === bytes[1]);
  if (!prof) throw new Error('profession inconnue');
  const specs = [0, 1, 2].map((i) => ({ id: bytes[2 + i * 2], choices: [0, 1, 2].map((tier) => (bytes[3 + i * 2] >> (tier * 2)) & 3) }));
  const palettes = [...Array(10)].map((_, i) => dv.getUint16(8 + i * 2, true));
  const palToSkill = new Map((prof.skills_by_palette || []).map(([pal, skill]) => [pal, skill]));
  const skill = (p) => palToSkill.get(p) || null;
  const out = {
    profession: prof.id,
    specs,
    skills: { heal: skill(palettes[0]), utilities: [skill(palettes[2]), skill(palettes[4]), skill(palettes[6])], elite: skill(palettes[8]) },
    aquatic: { heal: skill(palettes[1]), utilities: [skill(palettes[3]), skill(palettes[5]), skill(palettes[7])], elite: skill(palettes[9]) },
    pets: prof.id === 'Ranger' ? [bytes[28], bytes[29], bytes[30], bytes[31]].filter(Boolean) : [],
  };
  if (prof.id === 'Revenant') {
    const legs = await legends();
    out.legends = [bytes[28], bytes[29]].map((c) => legs.find((l) => l.code === c)?.id).filter(Boolean);
  }
  return out;
}

/** Aptitudes choisies (ids) à partir des choix décodés. */
export function traitsFromChoices(spec, choices) {
  return choices.map((c, tier) => (c ? spec.major_traits[tier * 3 + (c - 1)] : null));
}

export { b64ToBytes };
