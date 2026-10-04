// Sol par défaut des schémas de chaque rencontre (clé de TEXTURES dans gw2/eg-diagram.js), façon Hardstuck :
// l'arène ressemble à l'endroit où l'on se bat. Un schéma peut surcharger avec `diagram.texture`.

const BY_ID = {
  // Raids
  vale_guardian: 'grass', spirit_woods: 'grass', gorseval: 'stone', sabetha: 'wood',
  slothasor: 'grass', bandit_trio: 'sand', matthias: 'marble',
  escort: 'stone', keep_construct: 'marble', twisted_castle: 'marble', xera: 'void',
  cairn: 'sand', mursaat_overseer: 'marble', samarog: 'stone', deimos: 'void',
  soulless_horror: 'void', river_of_souls: 'void', statues_of_grenth: 'ice', voice_in_the_void: 'void',
  conjured_amalgamate: 'metal', twin_largos: 'water', qadim: 'lava',
  gate: 'sand', adina: 'sand', sabir: 'sand', qadim_the_peerless: 'lava',
  camp: 'stone', greer: 'grass', decima: 'stone', ura: 'lava',
  // Rencontres de raid
  shiverpeaks: 'ice', fraenir: 'ice', voice_claw: 'ice', whisper: 'ice', boneskinner: 'ice', cold_war: 'ice',
  aetherblade: 'metal', aetherblade_cm: 'metal', xunlai: 'jade', xunlai_cm: 'jade', kaineng: 'jade', kaineng_cm: 'jade',
  harvest_temple: 'water', harvest_temple_cm: 'water', old_lions_court: 'metal', old_lions_court_cm: 'metal',
  cosmic_observatory: 'void', cosmic_observatory_cm: 'void', temple_of_febe: 'marble', temple_of_febe_cm: 'marble', guardians_glade: 'sand',
  // Fractales
  aquatic_ruins: 'water', mai_trin: 'metal', chaos: 'marble', cliffside: 'stone', deepstone: 'stone', molten_boss: 'lava', molten_furnace: 'lava',
  nightmare: 'jade', nightmare_cm: 'jade', shattered_observatory: 'void', shattered_observatory_cm: 'void', sirens_reef: 'wood', snowblind: 'ice',
  solid_ocean: 'jade', swampland: 'grass', thaumanova: 'metal', twilight_oasis: 'sand', uncategorized: 'metal', underground_facility: 'stone',
  urban_battleground: 'stone', volcanic: 'lava', sunqua_peak: 'stone', sunqua_cm: 'stone', silent_surf: 'wood', silent_surf_cm: 'wood',
  lonely_tower: 'marble', lonely_tower_cm: 'marble', kinfall: 'ice', kinfall_cm: 'ice', aetherblade_fractal: 'metal', solitary_throne: 'marble',
};
const BY_KIND = { raid: 'stone', strike: 'stone', fractal: 'stone', dungeon: 'stone' };

export const textureFor = (id, g) => BY_ID[id] || BY_KIND[g?.kind] || 'stone';
