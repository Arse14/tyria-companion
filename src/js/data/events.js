// Référentiel interne des événements (CDCF § 7) — les horaires ne sont PAS fournis par l'API.
//
// Format d'un événement :
//   id        identifiant interne unique
//   apiId     identifiant /v2/account/worldbosses (pour cocher les boss déjà faits aujourd'hui)
//   name/map  { fr, en }
//   ext       extension (voir EXTENSIONS)
//   cat       'boss' | 'hardcore' | 'meta'
//   wp        code de discussion du point de passage le plus proche (vérifié en direct par
//             l'application contre les données de carte de l'API : le nom du point de passage s'affiche)
//   duration  durée en minutes
//   times     heures de début en UTC "HH:MM"   — ou —   every: { start: minutes UTC, hours: période }
//
// ⚠ À VÉRIFIER : les horaires des méta-événements et des événements Visions of Eternity viennent du
// premier prototype (GW2-Timer.html). Les horaires des World Bosses suivent la rotation publiée sur le
// wiki officiel. Contrôlez-les en jeu / sur wiki.guildwars2.com et corrigez ce fichier si besoin :
// l'application n'a pas besoin d'être recompilée pour la partie interface en mode aperçu, mais il faut
// relancer `npm run build` pour l'exécutable.

export const EXTENSIONS = [
  { key: 'Core', fr: 'Tyrie centrale', en: 'Core Tyria', color: '#b7791f' },
  { key: 'LW1', fr: 'Monde vivant 1', en: 'Living World 1', color: '#7c5cc4' },
  { key: 'HoT', fr: 'Heart of Thorns', en: 'Heart of Thorns', color: '#2f855a' },
  { key: 'PoF', fr: 'Path of Fire', en: 'Path of Fire', color: '#9b2c9b' },
  { key: 'LW4', fr: 'Monde vivant 4', en: 'Living World 4', color: '#c05680' },
  { key: 'IBS', fr: 'Saga Icebrood', en: 'Icebrood Saga', color: '#3182ce' },
  { key: 'EoD', fr: 'End of Dragons', en: 'End of Dragons', color: '#0f7c9c' },
  { key: 'SotO', fr: 'Secrets of the Obscure', en: 'Secrets of the Obscure', color: '#a33a3a' },
  { key: 'JW', fr: 'Janthir Wilds', en: 'Janthir Wilds', color: '#b85a1b' },
  { key: 'VoE', fr: 'Visions of Eternity', en: 'Visions of Eternity', color: '#159a74' },
];

export const CATEGORIES = ['boss', 'hardcore', 'meta'];

const ev = (o) => ({ duration: 15, cat: 'boss', ...o });

export const EVENTS = [
  // ---------- World Bosses (rotation fixe) ----------
  ev({ id: 'taidha', apiId: 'admiral_taidha_covington', ext: 'Core', name: { fr: 'Amirale Taidha Covington', en: 'Admiral Taidha Covington' }, map: { fr: 'Côte de la marée sanglante', en: 'Bloodtide Coast' }, wp: '[&BKgBAAA=]', every: { start: 0, hours: 3 } }),
  ev({ id: 'svanir', apiId: 'svanir_shaman_chief', ext: 'Core', name: { fr: 'Chamane-chef de Svanir', en: 'Svanir Shaman Chief' }, map: { fr: 'Contreforts du Voyageur', en: 'Wayfarer Foothills' }, wp: '[&BK4CAAA=]', every: { start: 15, hours: 2 } }),
  ev({ id: 'megadestroyer', apiId: 'megadestroyer', ext: 'Core', name: { fr: 'Mégadestructeur', en: 'Megadestroyer' }, map: { fr: 'Mont Maelström', en: 'Mount Maelstrom' }, wp: '[&BM0CAAA=]', every: { start: 30, hours: 3 } }),
  ev({ id: 'fire_elemental', apiId: 'fire_elemental', ext: 'Core', name: { fr: 'Élémentaire de feu', en: 'Fire Elemental' }, map: { fr: 'Province de Metrica', en: 'Metrica Province' }, wp: '[&BEcAAAA=]', every: { start: 45, hours: 2 } }),
  ev({ id: 'shatterer', apiId: 'the_shatterer', ext: 'Core', name: { fr: 'Le Destructeur', en: 'The Shatterer' }, map: { fr: 'Steppes de la Strie flamboyante', en: 'Blazeridge Steppes' }, wp: '[&BE4DAAA=]', every: { start: 60, hours: 3 } }),
  ev({ id: 'jungle_wurm', apiId: 'great_jungle_wurm', ext: 'Core', name: { fr: 'Grande guivre de la jungle', en: 'Great Jungle Wurm' }, map: { fr: 'Forêt de Caledon', en: 'Caledon Forest' }, wp: '[&BIACAAA=]', every: { start: 75, hours: 2 } }),
  ev({ id: 'ulgoth', apiId: 'modniir_ulgoth', ext: 'Core', name: { fr: 'Modniir Ulgoth', en: 'Modniir Ulgoth' }, map: { fr: 'Hinterlands harathis', en: 'Harathi Hinterlands' }, wp: '[&BLAAAAA=]', every: { start: 90, hours: 3 } }),
  ev({ id: 'behemoth', apiId: 'shadow_behemoth', ext: 'Core', name: { fr: 'Béhémoth des ombres', en: 'Shadow Behemoth' }, map: { fr: 'Vallée de la Reine', en: 'Queensdale' }, wp: '[&BPcAAAA=]', every: { start: 105, hours: 2 } }),
  ev({ id: 'golem', apiId: 'inquest_golem_mark_ii', ext: 'Core', name: { fr: 'Golem Marque II', en: 'Inquest Golem Mark II' }, map: { fr: 'Mont Maelström', en: 'Mount Maelstrom' }, wp: '[&BNQCAAA=]', every: { start: 120, hours: 3 } }),
  ev({ id: 'claw', apiId: 'claw_of_jormag', ext: 'Core', name: { fr: 'Griffe de Jormag', en: 'Claw of Jormag' }, map: { fr: 'Détroit de Frostgorge', en: 'Frostgorge Sound' }, wp: '[&BHoCAAA=]', every: { start: 150, hours: 3 } }),

  // ---------- World Bosses "hardcore" (horaires irréguliers) ----------
  ev({ id: 'tequatl', apiId: 'tequatl_the_sunless', ext: 'Core', cat: 'hardcore', name: { fr: 'Tequatl le Sans-Soleil', en: 'Tequatl the Sunless' }, map: { fr: 'Marais de Lumillule', en: 'Sparkfly Fen' }, wp: '[&BNABAAA=]', times: ['00:00', '03:00', '07:00', '11:30', '16:00', '19:00'] }),
  ev({ id: 'triple_trouble', apiId: 'triple_trouble_wurm', ext: 'Core', cat: 'hardcore', name: { fr: 'Guivre à trois têtes (Triple Trouble)', en: 'Triple Trouble' }, map: { fr: 'Côte de la marée sanglante', en: 'Bloodtide Coast' }, wp: '[&BKoBAAA=]', times: ['01:00', '04:00', '08:00', '12:30', '17:00', '20:00'] }),
  ev({ id: 'karka_queen', apiId: 'karka_queen', ext: 'Core', cat: 'hardcore', name: { fr: 'Reine karka', en: 'Karka Queen' }, map: { fr: 'Crique de Sud-Soleil', en: 'Southsun Cove' }, wp: '[&BNcGAAA=]', times: ['02:00', '06:00', '10:30', '15:00', '18:00', '23:00'] }),

  // ---------- Méta-événements (repris du prototype — à vérifier) ----------
  ev({ id: 'marionette', ext: 'LW1', cat: 'meta', duration: 20, name: { fr: 'Marionnette détraquée', en: 'Twisted Marionette' }, map: { fr: 'Œil du Nord', en: 'Eye of the North' }, wp: '[&BC0QAAA=]', every: { start: 20, hours: 2 } }),
  ev({ id: 'octovine', ext: 'HoT', cat: 'meta', duration: 20, name: { fr: 'Bassin aurique : Octoliane', en: 'Auric Basin: Octovine' }, map: { fr: 'Bassin aurique', en: 'Auric Basin' }, wp: null, every: { start: 90, hours: 2 } }),
  ev({ id: 'dragons_stand', ext: 'HoT', cat: 'meta', duration: 60, name: { fr: 'Repli du Dragon', en: "Dragon's Stand" }, map: { fr: 'Repli du Dragon', en: "Dragon's Stand" }, wp: '[&BBAIAAA=]', every: { start: 30, hours: 2 } }),
  ev({ id: 'casino_blitz', ext: 'PoF', cat: 'meta', duration: 20, name: { fr: 'Casino Blitz', en: 'Casino Blitz' }, map: { fr: 'Oasis de cristal', en: 'Crystal Oasis' }, wp: '[&BLsKAAA=]', every: { start: 65, hours: 2 } }),
  ev({ id: 'palawadan', ext: 'LW4', cat: 'meta', duration: 30, name: { fr: 'Palawadan', en: 'Palawadan' }, map: { fr: "Domaine d'Istan", en: 'Domain of Istan' }, wp: '[&BL8KAAA=]', every: { start: 0, hours: 2 } }),
  ev({ id: 'metal_legion', ext: 'IBS', cat: 'meta', duration: 20, name: { fr: 'Concert de Metal Legion', en: 'Metal Legion concert' }, map: { fr: 'Vallée de Grothmar', en: 'Grothmar Valley' }, wp: '[&BNEBAAA=]', every: { start: 100, hours: 2 } }),
  ev({ id: 'drakkar', apiId: 'drakkar', ext: 'IBS', cat: 'meta', duration: 25, name: { fr: 'Drakkar', en: 'Drakkar' }, map: { fr: 'Marches de Bjora', en: 'Bjora Marches' }, wp: '[&BC8LAAA=]', every: { start: 65, hours: 2 } }),
  ev({ id: 'kaineng_blackout', ext: 'EoD', cat: 'meta', duration: 30, name: { fr: 'Panne totale à Kaineng', en: 'Kaineng Blackout' }, map: { fr: 'Nouvelle Kaineng', en: 'New Kaineng City' }, wp: '[&BBkNAAA=]', every: { start: 60, hours: 2 } }),
  ev({ id: 'jade_sea', ext: 'EoD', cat: 'meta', duration: 60, name: { fr: 'Bataille de la mer de Jade', en: 'Battle for the Jade Sea' }, map: { fr: 'Fin du Dragon', en: "Dragon's End" }, wp: '[&BKIMAAA=]', every: { start: 120, hours: 2 } }),
  ev({ id: 'wizards_tower', ext: 'SotO', cat: 'meta', duration: 25, name: { fr: 'Tour du Sorcier', en: "Wizard's Tower" }, map: { fr: 'Archipel de Guet-Céleste', en: 'Skywatch Archipelago' }, wp: '[&BBAOAAA=]', every: { start: 120, hours: 2 } }),
  ev({ id: 'amnytas', ext: 'SotO', cat: 'meta', duration: 25, name: { fr: "Défense d'Amnytas", en: 'Defense of Amnytas' }, map: { fr: 'Amnytas', en: 'Amnytas' }, wp: '[&BDQOAAA=]', every: { start: 60, hours: 2 } }),
  ev({ id: 'mists_monsters', ext: 'JW', cat: 'meta', duration: 25, name: { fr: 'Des Brumes et des monstres', en: 'Of Mists and Monsters' }, map: { fr: 'Syntri de Janthir', en: 'Janthir Syntri' }, wp: '[&BJ0PAAA=]', every: { start: 90, hours: 2 } }),
  ev({ id: 'voe_garden', ext: 'VoE', cat: 'meta', duration: 30, name: { fr: "Jardin de l'éternité", en: "Jardin de l'éternité" }, map: { fr: 'Castora', en: 'Castora' }, wp: null, every: { start: 0, hours: 2 } }),
  ev({ id: 'voe_depths', ext: 'VoE', cat: 'meta', duration: 45, name: { fr: 'Profondeurs de la cruauté', en: 'Profondeurs de la cruauté' }, map: { fr: 'Castora', en: 'Castora' }, wp: null, every: { start: 0, hours: 3 } }),
  ev({ id: 'voe_crevasses', ext: 'VoE', cat: 'meta', duration: 30, name: { fr: 'Crevasses aux sources', en: 'Crevasses aux sources' }, map: { fr: 'Castora', en: 'Castora' }, wp: null, every: { start: 90, hours: 2 } }),
];

/** Heures de début de l'événement, en minutes après minuit UTC. */
export function startMinutes(e) {
  if (e._mins) return e._mins;
  let mins;
  if (e.times) {
    mins = e.times.map((s) => { const [hh, mm] = s.split(':').map(Number); return hh * 60 + mm; });
  } else {
    mins = [];
    for (let m = e.every.start % (e.every.hours * 60); m < 1440; m += e.every.hours * 60) mins.push(m);
  }
  e._mins = mins.sort((a, b) => a - b);
  return e._mins;
}

/** Occurrences (timestamps ms) entre from et to. */
export function occurrences(e, from, to) {
  const out = [];
  const day0 = Math.floor(from / 86400000) * 86400000 - 86400000;
  for (let d = day0; d < to; d += 86400000) {
    startMinutes(e).forEach((m) => {
      const s = d + m * 60000;
      const end = s + e.duration * 60000;
      if (end > from && s < to) out.push({ start: s, end });
    });
  }
  return out;
}

/** État actuel : { state: 'active'|'soon'|'upcoming', start, end, secs } */
export function status(e, now = Date.now()) {
  const occ = occurrences(e, now - e.duration * 60000, now + 2 * 86400000);
  const active = occ.find((o) => o.start <= now && now < o.end);
  if (active) return { state: 'active', ...active, secs: (active.end - now) / 1000 };
  const next = occ.filter((o) => o.start > now).sort((a, b) => a.start - b.start)[0];
  const secs = (next.start - now) / 1000;
  return { state: secs <= 15 * 60 ? 'soon' : 'upcoming', ...next, secs };
}
