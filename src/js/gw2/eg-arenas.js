// Arènes des rencontres (v0.80) — chaque boss a son arène dessinée vue de dessus, dans l'esprit des images Hardstuck :
// forme réelle de la plateforme, sol (texture), environnement autour (herbe, roche, neige, eau, lave, ciel, vide) et
// repères fixes (secteurs, pylônes, piliers, tremplins, bassins, torches, plateformes annexes). Les schémas de mécaniques
// se posent par-dessus. Clés de texture : voir TEXTURES dans eg-diagram.js (+ outside : grass, rock, snow, forest, water,
// lava, sky, void). Repère 0..100 ; centre (50, 50) ; rayon de l'arène ronde 46.
//
// Spécification : { shape: 'circle'|'square'|'rect', floor, outside, slabs?: { radial, rings }, grid?: n,
//   features: [ { t: 'sector', a0, a1, color } | { t: 'pylon', x, y, color } | { t: 'pillar', x, y, r } | { t: 'pad', x, y, r }
//              | { t: 'pool', x, y, r, kind: 'lava'|'water'|'poison'|'oil' } | { t: 'platform', x, y, r | w, h } | { t: 'torch', x, y }
//              | { t: 'hole', x, y, r } | { t: 'bush', x, y, r } | { t: 'marker', x, y, label } | { t: 'wall', x, y, len, angle }
//              | { t: 'conduit', x, y } | { t: 'stairs', x, y, w, h, angle } ] }

const deg = (a) => (a * Math.PI) / 180;
const onRing = (a, r = 46, cx = 50, cy = 50) => [cx + r * Math.cos(deg(a - 90)), cy + r * Math.sin(deg(a - 90))];
const ringOf = (n, r, t, extra = {}) => Array.from({ length: n }, (_, i) => { const [x, y] = onRing((360 / n) * i, r); return { t, x, y, ...extra }; });

const VG_SECTORS = [{ t: 'sector', a0: 300, a1: 60, color: 'green' }, { t: 'sector', a0: 60, a1: 180, color: 'red' }, { t: 'sector', a0: 180, a1: 300, color: 'blue' }];
const VG_PYLONS = [{ t: 'pylon', ...xy(onRing(0, 43)), color: 'green' }, { t: 'pylon', ...xy(onRing(120, 43)), color: 'red' }, { t: 'pylon', ...xy(onRing(240, 43)), color: 'blue' }];
function xy([x, y]) { return { x, y }; }

export const ARENAS = {
  // ===================================================================================================== Raids W1–W4
  vale_guardian: { shape: 'circle', floor: 'stone', outside: 'grass', slabs: { radial: 24, rings: 4 }, features: [...VG_SECTORS, ...VG_PYLONS] },
  spirit_woods: { shape: 'rect', floor: 'grass', outside: 'forest', features: [{ t: 'bush', x: 12, y: 24, r: 5 }, { t: 'bush', x: 84, y: 76, r: 6 }, { t: 'pillar', x: 90, y: 30, r: 3 }] },
  gorseval: { shape: 'circle', floor: 'stone', outside: 'sky', slabs: { radial: 16, rings: 3 }, features: ringOf(4, 49, 'pad', { r: 4 }) },
  sabetha: { shape: 'square', floor: 'wood', outside: 'sky', features: [{ t: 'platform', x: 8, y: 8, r: 6 }, { t: 'platform', x: 92, y: 8, r: 6 }, { t: 'platform', x: 8, y: 92, r: 6 }, { t: 'platform', x: 92, y: 92, r: 6 }, { t: 'pad', x: 14, y: 14, r: 3 }, { t: 'pad', x: 86, y: 14, r: 3 }, { t: 'pad', x: 14, y: 86, r: 3 }, { t: 'pad', x: 86, y: 86, r: 3 }] },
  slothasor: { shape: 'circle', floor: 'grass', outside: 'forest', features: [...ringOf(6, 40, 'bush', { r: 4 }), { t: 'pool', x: 50, y: 50, r: 8, kind: 'poison' }] },
  bandit_trio: { shape: 'rect', floor: 'sand', outside: 'sand', features: [{ t: 'wall', x: 50, y: 18, len: 92, angle: 0 }, { t: 'wall', x: 50, y: 82, len: 92, angle: 0 }, { t: 'pillar', x: 20, y: 50, r: 4 }, { t: 'pillar', x: 80, y: 50, r: 4 }, { t: 'marker', x: 50, y: 50, label: 'cage' }] },
  matthias: { shape: 'circle', floor: 'marble', outside: 'stone', slabs: { radial: 8, rings: 2 }, features: ringOf(4, 36, 'pool', { r: 5, kind: 'water' }) },
  escort: { shape: 'rect', floor: 'stone', outside: 'grass', features: [{ t: 'stairs', x: 50, y: 50, w: 92, h: 18, angle: 0 }, { t: 'pillar', x: 10, y: 30, r: 3 }, { t: 'pillar', x: 90, y: 70, r: 3 }] },
  keep_construct: { shape: 'circle', floor: 'marble', outside: 'void', slabs: { radial: 12, rings: 3 }, features: ringOf(6, 42, 'pillar', { r: 2.5 }) },
  twisted_castle: { shape: 'rect', floor: 'marble', outside: 'void', features: [{ t: 'pillar', x: 25, y: 35, r: 3 }, { t: 'pillar', x: 50, y: 65, r: 3 }, { t: 'pillar', x: 75, y: 35, r: 3 }] },
  xera: { shape: 'circle', floor: 'marble', outside: 'void', slabs: { radial: 8, rings: 2 }, features: ringOf(4, 56, 'platform', { r: 7 }) },
  cairn: { shape: 'circle', floor: 'sand', outside: 'sky', slabs: { radial: 12, rings: 3 }, features: [] },
  mursaat_overseer: { shape: 'square', floor: 'marble', outside: 'stone', grid: 5, features: [] },
  samarog: { shape: 'circle', floor: 'stone', outside: 'rock', slabs: { radial: 10, rings: 2 }, features: ringOf(4, 40, 'pillar', { r: 3 }) },
  deimos: { shape: 'circle', floor: 'marble', outside: 'void', slabs: { radial: 12, rings: 3 }, features: [{ t: 'pillar', x: 20, y: 24, r: 3 }, { t: 'pillar', x: 80, y: 24, r: 3 }, { t: 'pillar', x: 20, y: 76, r: 3 }, { t: 'pillar', x: 80, y: 76, r: 3 }] },
  // ===================================================================================================== Raids W5–W8
  soulless_horror: { shape: 'circle', floor: 'void', outside: 'void', slabs: { radial: 0, rings: 3 }, features: [] },
  river_of_souls: { shape: 'rect', floor: 'water', outside: 'void', features: [] },
  statues_of_grenth: { shape: 'circle', floor: 'ice', outside: 'void', features: [] },
  voice_in_the_void: { shape: 'circle', floor: 'void', outside: 'void', slabs: { radial: 14, rings: 2 }, features: ringOf(7, 44, 'marker', { label: '' }) },
  conjured_amalgamate: { shape: 'square', floor: 'metal', outside: 'void', grid: 2, features: [{ t: 'platform', x: 50, y: 4, w: 40, h: 8 }] },
  twin_largos: { shape: 'square', floor: 'stone', outside: 'water', grid: 4, features: [] },
  qadim: { shape: 'rect', floor: 'stone', outside: 'lava', features: [{ t: 'platform', x: 18, y: 50, r: 12 }, { t: 'platform', x: 82, y: 50, r: 12 }, { t: 'pool', x: 50, y: 50, r: 10, kind: 'lava' }] },
  gate: { shape: 'rect', floor: 'sand', outside: 'sand', features: [{ t: 'wall', x: 50, y: 18, len: 92, angle: 0 }, { t: 'pillar', x: 30, y: 50, r: 3 }, { t: 'pillar', x: 70, y: 50, r: 3 }] },
  adina: { shape: 'circle', floor: 'sand', outside: 'sand', features: [...ringOf(5, 30, 'pillar', { r: 3 })] },
  sabir: { shape: 'circle', floor: 'stone', outside: 'sky', slabs: { radial: 12, rings: 2 }, features: [{ t: 'platform', x: 50, y: -2, r: 8 }, { t: 'platform', x: 102, y: 50, r: 8 }] },
  qadim_the_peerless: { shape: 'circle', floor: 'stone', outside: 'lava', slabs: { radial: 12, rings: 3 }, features: [{ t: 'pylon', x: 50, y: 8, color: 'blue' }, { t: 'pylon', x: 14, y: 72, color: 'blue' }, { t: 'pylon', x: 86, y: 72, color: 'blue' }] },
  camp: { shape: 'rect', floor: 'stone', outside: 'snow', features: [{ t: 'bush', x: 20, y: 30, r: 4 }, { t: 'pillar', x: 80, y: 70, r: 3 }] },
  greer: { shape: 'circle', floor: 'grass', outside: 'forest', features: ringOf(5, 42, 'bush', { r: 4 }) },
  decima: { shape: 'circle', floor: 'stone', outside: 'rock', slabs: { radial: 8, rings: 2 }, features: ringOf(6, 34, 'conduit') },
  ura: { shape: 'circle', floor: 'stone', outside: 'lava', slabs: { radial: 10, rings: 2 }, features: [{ t: 'pool', x: 50, y: 50, r: 6, kind: 'lava' }] },
  // ===================================================================================================== Rencontres de raid
  shiverpeaks: { shape: 'circle', floor: 'ice', outside: 'snow', features: [{ t: 'pillar', x: 20, y: 30, r: 3 }, { t: 'pillar', x: 82, y: 70, r: 3 }] },
  fraenir: { shape: 'circle', floor: 'ice', outside: 'snow', features: [{ t: 'pylon', x: 50, y: 10, color: 'blue' }] },
  voice_claw: { shape: 'circle', floor: 'ice', outside: 'snow', slabs: { radial: 8, rings: 2 }, features: [] },
  whisper: { shape: 'circle', floor: 'ice', outside: 'snow', slabs: { radial: 12, rings: 2 }, features: [] },
  boneskinner: { shape: 'circle', floor: 'stone', outside: 'void', features: ringOf(6, 44, 'torch') },
  cold_war: { shape: 'circle', floor: 'ice', outside: 'snow', features: [{ t: 'wall', x: 50, y: 6, len: 60, angle: 0 }] },
  aetherblade: { shape: 'circle', floor: 'metal', outside: 'void', grid: 0, features: ringOf(4, 44, 'pillar', { r: 2.5 }) },
  aetherblade_cm: { shape: 'circle', floor: 'metal', outside: 'void', features: ringOf(4, 44, 'pillar', { r: 2.5 }) },
  xunlai: { shape: 'rect', floor: 'jade', outside: 'jade', features: [{ t: 'pillar', x: 12, y: 26, r: 4 }, { t: 'pillar', x: 88, y: 74, r: 4 }] },
  xunlai_cm: { shape: 'rect', floor: 'jade', outside: 'jade', features: [{ t: 'pillar', x: 12, y: 26, r: 4 }, { t: 'pillar', x: 88, y: 74, r: 4 }] },
  kaineng: { shape: 'square', floor: 'jade', outside: 'void', grid: 6, features: [{ t: 'platform', x: 50, y: 2, w: 50, h: 8 }] },
  kaineng_cm: { shape: 'square', floor: 'jade', outside: 'void', grid: 6, features: [{ t: 'platform', x: 50, y: 2, w: 50, h: 8 }] },
  harvest_temple: { shape: 'circle', floor: 'stone', outside: 'water', slabs: { radial: 16, rings: 3 }, features: [] },
  harvest_temple_cm: { shape: 'circle', floor: 'stone', outside: 'water', slabs: { radial: 16, rings: 3 }, features: [] },
  old_lions_court: { shape: 'circle', floor: 'stone', outside: 'stone', slabs: { radial: 12, rings: 3 }, features: ringOf(3, 40, 'pillar', { r: 3 }) },
  old_lions_court_cm: { shape: 'circle', floor: 'stone', outside: 'stone', slabs: { radial: 12, rings: 3 }, features: ringOf(3, 40, 'pillar', { r: 3 }) },
  cosmic_observatory: { shape: 'circle', floor: 'marble', outside: 'void', slabs: { radial: 12, rings: 3 }, features: [{ t: 'stairs', x: 50, y: 92, w: 24, h: 8, angle: 0 }, { t: 'stairs', x: 50, y: 8, w: 24, h: 8, angle: 0 }] },
  cosmic_observatory_cm: { shape: 'circle', floor: 'marble', outside: 'void', slabs: { radial: 12, rings: 3 }, features: [{ t: 'stairs', x: 50, y: 92, w: 24, h: 8, angle: 0 }, { t: 'stairs', x: 50, y: 8, w: 24, h: 8, angle: 0 }] },
  temple_of_febe: { shape: 'circle', floor: 'marble', outside: 'lava', slabs: { radial: 12, rings: 3 }, features: ringOf(6, 42, 'marker', { label: '' }) },
  temple_of_febe_cm: { shape: 'circle', floor: 'marble', outside: 'lava', slabs: { radial: 12, rings: 3 }, features: ringOf(6, 42, 'marker', { label: '' }) },
  guardians_glade: { shape: 'circle', floor: 'sand', outside: 'water', features: [{ t: 'bush', x: 16, y: 20, r: 4 }, { t: 'bush', x: 84, y: 24, r: 3 }] },
  // ===================================================================================================== Fractales
  aquatic_ruins: { shape: 'circle', floor: 'stone', outside: 'water', slabs: { radial: 8, rings: 2 }, features: ringOf(4, 40, 'pillar', { r: 3 }) },
  mai_trin: { shape: 'circle', floor: 'metal', outside: 'void', features: [{ t: 'platform', x: 50, y: 0, w: 30, h: 8 }] },
  chaos: { shape: 'square', floor: 'marble', outside: 'void', grid: 4, features: [] },
  cliffside: { shape: 'rect', floor: 'stone', outside: 'rock', features: [{ t: 'pillar', x: 50, y: 50, r: 6 }] },
  deepstone: { shape: 'square', floor: 'stone', outside: 'void', grid: 6, features: [] },
  molten_boss: { shape: 'circle', floor: 'stone', outside: 'lava', slabs: { radial: 12, rings: 2 }, features: [] },
  molten_furnace: { shape: 'square', floor: 'metal', outside: 'lava', grid: 2, features: ringOf(4, 52, 'pillar', { r: 3 }) },
  nightmare: { shape: 'circle', floor: 'jade', outside: 'void', features: [] },
  nightmare_cm: { shape: 'circle', floor: 'jade', outside: 'void', features: [] },
  shattered_observatory: { shape: 'square', floor: 'marble', outside: 'void', grid: 4, features: ringOf(4, 52, 'pad', { r: 4 }) },
  shattered_observatory_cm: { shape: 'square', floor: 'marble', outside: 'void', grid: 4, features: ringOf(4, 52, 'pad', { r: 4 }) },
  sirens_reef: { shape: 'rect', floor: 'wood', outside: 'water', features: [{ t: 'pillar', x: 30, y: 50, r: 2.5 }, { t: 'pillar', x: 70, y: 50, r: 2.5 }] },
  snowblind: { shape: 'circle', floor: 'ice', outside: 'snow', features: ringOf(5, 38, 'torch') },
  solid_ocean: { shape: 'circle', floor: 'jade', outside: 'jade', features: [] },
  swampland: { shape: 'circle', floor: 'grass', outside: 'forest', features: [...ringOf(4, 34, 'pool', { r: 6, kind: 'poison' })] },
  thaumanova: { shape: 'square', floor: 'metal', outside: 'void', grid: 5, features: [] },
  twilight_oasis: { shape: 'circle', floor: 'sand', outside: 'sand', features: [{ t: 'platform', x: 14, y: 14, r: 8 }, { t: 'platform', x: 86, y: 14, r: 8 }] },
  uncategorized: { shape: 'circle', floor: 'metal', outside: 'sky', features: [] },
  underground_facility: { shape: 'square', floor: 'stone', outside: 'rock', features: ringOf(4, 50, 'torch') },
  urban_battleground: { shape: 'circle', floor: 'stone', outside: 'stone', slabs: { radial: 12, rings: 2 }, features: [] },
  volcanic: { shape: 'circle', floor: 'stone', outside: 'lava', features: [{ t: 'pool', x: 30, y: 30, r: 7, kind: 'lava' }, { t: 'pool', x: 72, y: 70, r: 7, kind: 'lava' }, { t: 'pillar', x: 14, y: 14, r: 4 }, { t: 'pillar', x: 86, y: 14, r: 4 }] },
  sunqua_peak: { shape: 'circle', floor: 'stone', outside: 'sky', slabs: { radial: 12, rings: 3 }, features: [] },
  sunqua_cm: { shape: 'circle', floor: 'stone', outside: 'sky', slabs: { radial: 12, rings: 3 }, features: [] },
  silent_surf: { shape: 'circle', floor: 'wood', outside: 'water', features: ringOf(4, 58, 'platform', { r: 7 }) },
  silent_surf_cm: { shape: 'circle', floor: 'wood', outside: 'water', features: ringOf(4, 58, 'platform', { r: 7 }) },
  lonely_tower: { shape: 'circle', floor: 'marble', outside: 'void', slabs: { radial: 12, rings: 3 }, features: [] },
  lonely_tower_cm: { shape: 'circle', floor: 'marble', outside: 'void', slabs: { radial: 12, rings: 3 }, features: [] },
  kinfall: { shape: 'circle', floor: 'ice', outside: 'snow', features: ringOf(3, 40, 'torch') },
  kinfall_cm: { shape: 'circle', floor: 'ice', outside: 'snow', features: ringOf(3, 40, 'torch') },
  aetherblade_fractal: { shape: 'square', floor: 'metal', outside: 'void', grid: 4, features: [] },
  solitary_throne: { shape: 'circle', floor: 'marble', outside: 'void', slabs: { radial: 12, rings: 2 }, features: [{ t: 'pylon', x: 50, y: 8, color: 'red' }, { t: 'pylon', x: 92, y: 50, color: 'blue' }, { t: 'pylon', x: 50, y: 92, color: 'orange' }, { t: 'pylon', x: 8, y: 50, color: 'white' }] },
};

/** Arène d'une rencontre, avec repli par type de guide. */
export function arenaFor(id, g) {
  if (ARENAS[id]) return ARENAS[id];
  const k = g?.kind;
  return { shape: 'circle', floor: 'stone', outside: k === 'fractal' ? 'void' : 'rock', features: [] };
}
