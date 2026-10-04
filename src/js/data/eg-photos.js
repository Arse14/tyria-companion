// Captures du Guild Wars 2 Wiki sous les schémas (v0.81, « proposition A »).
// Chaque rencontre peut avoir une capture (assets/gw2/eg/arena-<id>-<n>.webp, téléchargée par la CI depuis
// wiki.guildwars2.com, politique de contenu de fans ArenaNet). Elle se pose SOUS le calque vectoriel du schéma :
//   fit 'floor'   : vue de dessus de la plateforme → la capture devient le sol, découpée à la forme de l'arène ;
//   fit 'ambient' : vue en perspective ou carte → la capture remplit tout le fond, assombrie, l'arène reste dessinée dessus.
// pos : point de la capture à centrer (0..1, 0..1) ; zoom : agrandissement (1 = la capture couvre juste le cadre).
// `wanted` : rencontres sans capture exploitable, à compléter (liste donnée à l'utilisateur).

const F = (key, pos = [0.5, 0.5], zoom = 1) => ({ key, fit: 'floor', pos, zoom });
const A = (key, pos = [0.5, 0.5], zoom = 1) => ({ key, fit: 'ambient', pos, zoom });

export const PHOTOS = {
  // Raids
  vale_guardian: F('arena-vale_guardian-1', [0.5, 0.55], 1.15),
  spirit_woods: F('arena-spirit_woods-2', [0.5, 0.5], 1.05),
  gorseval: A('arena-gorseval-1', [0.5, 0.6]),
  sabetha: F('arena-sabetha-1', [0.5, 0.55], 1.1),
  slothasor: A('arena-slothasor-1'),
  bandit_trio: A('arena-bandit_trio-1'),
  matthias: A('arena-matthias-1', [0.5, 0.6]),
  escort: A('arena-escort-1'),
  keep_construct: A('arena-keep_construct-1', [0.5, 0.6]),
  twisted_castle: A('arena-twisted_castle-1'),
  xera: A('arena-xera-1', [0.5, 0.6]),
  cairn: F('arena-cairn-2', [0.5, 0.55], 1.2),
  mursaat_overseer: A('arena-mursaat_overseer-1'),
  samarog: A('arena-samarog-1'),
  deimos: F('arena-deimos-1', [0.5, 0.5], 1.2),
  soulless_horror: A('arena-soulless_horror-1'),
  statues_of_grenth: A('arena-statues_of_grenth-2'),
  voice_in_the_void: A('arena-voice_in_the_void-1', [0.5, 0.6]),
  conjured_amalgamate: A('arena-conjured_amalgamate-1', [0.5, 0.6]),
  twin_largos: A('arena-twin_largos-1', [0.5, 0.6]),
  qadim: A('arena-qadim-1'),
  gate: A('arena-gate-2'),
  camp: A('arena-camp-1'),
  decima: A('arena-decima-1', [0.5, 0.6]),
  ura: A('arena-ura-1', [0.5, 0.55]),
  // Missions d'attaque
  shiverpeaks: A('arena-shiverpeaks-2'),
  fraenir: A('arena-fraenir-1', [0.5, 0.6]),
  voice_claw: A('arena-voice_claw-1', [0.5, 0.6]),
  boneskinner: A('arena-boneskinner-1', [0.5, 0.6]),
  kaineng: A('arena-kaineng-1', [0.5, 0.6]),
  old_lions_court: F('arena-old_lions_court-1', [0.5, 0.5], 1.05),
  cosmic_observatory: F('arena-cosmic_observatory-1', [0.5, 0.42], 1.3),
  // Fractales
  aquatic_ruins: A('arena-aquatic_ruins-1'),
  mai_trin: A('arena-mai_trin-1', [0.5, 0.6]),
  chaos: A('arena-chaos-1'),
  cliffside: A('arena-cliffside-1'),
  deepstone: A('arena-deepstone-1'),
  molten_boss: A('arena-molten_boss-1'),
  molten_furnace: A('arena-molten_furnace-1'),
  nightmare: A('arena-nightmare-1', [0.5, 0.6]),
  shattered_observatory: F('arena-shattered_observatory-1', [0.5, 0.55], 1.35),
  sirens_reef: A('arena-sirens_reef-1'),
  snowblind: A('arena-snowblind-1'),
  solid_ocean: A('arena-solid_ocean-1'),
  swampland: A('arena-swampland-1'),
  thaumanova: A('arena-thaumanova-1'),
  twilight_oasis: A('arena-twilight_oasis-1'),
  uncategorized: A('arena-uncategorized-1'),
  underground_facility: A('arena-underground_facility-1'),
  urban_battleground: A('arena-urban_battleground-1'),
  volcanic: A('arena-volcanic-1'),
  sunqua_peak: A('arena-sunqua_peak-1'),
  silent_surf: A('arena-silent_surf-2'),
  kinfall: A('arena-kinfall-1'),
  aetherblade_fractal: A('arena-aetherblade_fractal-1'),
};

/** Rencontres sans capture exploitable sur le wiki (portrait seulement, schéma tiers ou rien). */
export const PHOTOS_WANTED = ['river_of_souls', 'adina', 'sabir', 'qadim_the_peerless', 'greer', 'whisper', 'cold_war', 'aetherblade', 'xunlai', 'harvest_temple', 'temple_of_febe', 'guardians_glade', 'lonely_tower', 'solitary_throne'];

export const PHOTO_CREDIT = { fr: 'Capture : Guild Wars 2 Wiki · © ArenaNet', en: 'Screenshot: Guild Wars 2 Wiki · © ArenaNet' };

/** Capture d'une rencontre (les modes défi partagent celle du mode normal). */
export function photoFor(id) {
  if (!id) return null;
  return PHOTOS[id] || PHOTOS[String(id).replace(/_cm$/, '')] || null;
}
