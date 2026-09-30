// v0.40 — Illustrations des notes de mise à jour Guild Wars 2 (forum officiel, sans image).
// Le texte de la note est analysé à sa sortie : le sujet dominant (festival, McM, JcJ, fractales, raids,
// extension…) choisit un écran de chargement officiel (© ArenaNet, via le Guild Wars 2 Wiki), et les grandes
// rubriques deviennent des étiquettes. Sans sujet reconnu : une illustration de Tyrie choisie selon la note
// (toujours la même pour une note donnée).

const W = 'https://wiki.guildwars2.com/images/';
const ART = {
  halloween: '3/32/Mad_King%27s_Labyrinth_loading_screen.jpg',
  wintersday: '7/7e/Divinity%27s_Reach_loading_screen.jpg',
  lunar: '7/7e/Divinity%27s_Reach_loading_screen.jpg',
  sab: 'f/f9/Super_Adventure_Box_loading_screen.jpg',
  dragonbash: 'a/ae/Hoelbrak_loading_screen.jpg',
  fourwinds: '9/91/Labyrinthine_Cliffs_loading_screen.jpg',
  wvw: '7/7b/Eternal_Battlegrounds_loading_screen.jpg',
  pvp: '4/44/Heart_of_the_Mists_loading_screen.jpg',
  fractals: '9/93/Fractals_of_the_Mists_loading_screen.jpg',
  raids: '9/97/Spirit_Vale_loading_screen.jpg',
  strikes: '6/6d/Cold_War_loading_screen.jpg',
  voe: '0/09/Shipwreck_Strand_loading_screen.png',
  janthir: 'e/e3/Lowland_Shore_loading_screen.png',
  eod: '9/9a/Shing_Jea_concept_art.jpg',
  pof: '4/49/Crystal_Oasis_loading_screen.jpg',
  hot: '4/42/Verdant_Brink_loading_screen.jpg',
  vault: 'e/ef/Lion%27s_Arch_loading_screen.jpg',
};
const DEFAULTS = ['e/ef/Lion%27s_Arch_loading_screen.jpg', '7/7e/Divinity%27s_Reach_loading_screen.jpg', 'd/de/Queensdale_loading_screen.jpg',
  '3/35/Rata_Sum_loading_screen.jpg', 'a/ae/Hoelbrak_loading_screen.jpg', '3/30/The_Grove_loading_screen.jpg', '4/43/Dragonfall_loading_screen.jpg'];

// Sujets : motif (texte anglais du forum), poids (les festivals et extensions sont très distinctifs)
const TOPICS = [
  ['halloween', /Halloween|Mad King|Lunatic Inquisition|Mad King's Labyrinth/gi, 3],
  ['wintersday', /Wintersday|Toypocalypse|Snowball Mayhem|Tixx/gi, 3],
  ['lunar', /Lunar New Year|Dragon Ball|Celestial Challenge/gi, 3],
  ['sab', /Super Adventure/gi, 3],
  ['dragonbash', /Dragon Bash|Hologram Stampede|Moa Racing/gi, 3],
  ['fourwinds', /Four Winds|Labyrinthine Cliffs|Crown Pavilion|Queen's Gauntlet/gi, 3],
  ['voe', /Visions of Eternity|Shipwreck Strand|Starlit Weald|Castora/gi, 2],
  ['janthir', /Janthir|Lowland Shore|Mistburned Barrens|Bava Nisos|Homestead/gi, 2],
  ['eod', /End of Dragons|Cantha|Seitung|Echovald|Dragon's End|Jade Bot|Skiff/gi, 2],
  ['pof', /Path of Fire|Crystal Oasis|Elona|Desert Highlands/gi, 2],
  ['hot', /Heart of Thorns|Verdant Brink|Maguuma|Auric Basin/gi, 2],
  ['wvw', /World vs\.? World|\bWvW\b|Eternal Battlegrounds|Borderlands|Edge of the Mists/gi, 1],
  ['pvp', /Structured PvP|\bsPvP\b|PvP League|Ranked Arena|Conquest|Automated Tournament/gi, 1],
  ['fractals', /Fractal/gi, 1],
  ['raids', /\bRaids?\b|Spirit Vale|Salvation Pass|Stronghold of the Faithful|Bastion of the Penitent/gi, 1],
  ['strikes', /Strike Missions?|Convergences?|Raid Encounter/gi, 1],
  ['vault', /Wizard's Vault|Astral Acclaim/gi, 1],
];
// Rubriques affichées en étiquettes (ordre d'affichage)
const SECTIONS = [
  [/Wintersday|Halloween|Lunar New Year|Super Adventure|Dragon Bash|Four Winds|Festival/i, { fr: 'Festival', en: 'Festival' }],
  [/Profession|Skills?\b|Traits?\b|Balance/i, { fr: 'Compétences', en: 'Skills' }],
  [/World vs\.? World|\bWvW\b/i, { fr: 'McM', en: 'WvW' }],
  [/Structured PvP|\bsPvP\b|PvP League/i, { fr: 'JcJ', en: 'PvP' }],
  [/Fractal/i, { fr: 'Fractales', en: 'Fractals' }],
  [/\bRaids?\b|Strike Missions?|Convergences?/i, { fr: 'Raids & rencontres', en: 'Raids & encounters' }],
  [/Wizard's Vault/i, { fr: 'Chambre des Sorciers', en: 'Wizard’s Vault' }],
  [/Bug Fix|Fixed an issue|Fixed a bug/i, { fr: 'Correctifs', en: 'Bug fixes' }],
];

const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Complète une note de mise à jour (sans image) : sujet, illustration, rubriques. */
export function illustrateNotes(item, text, lang = 'fr') {
  let best = null, bestScore = 0;
  for (const [key, rx, w] of TOPICS) {
    const n = (text.match(rx) || []).length;
    const score = Math.min(n, 6) * w;
    if (score > bestScore) { best = key; bestScore = score; }
  }
  const topic = bestScore >= 2 ? best : null;
  const sections = SECTIONS.filter(([rx]) => rx.test(text)).map(([, l]) => (lang === 'en' ? l.en : l.fr)).slice(0, 5);
  return {
    ...item,
    topic,
    sections: sections.length ? sections : item.sections,
    img: item.img || `${W}${topic ? ART[topic] : DEFAULTS[hash(item.id) % DEFAULTS.length]}`,
    imgAuto: !item.img,
  };
}

/** Illustration de repli pour une note déjà en mémoire sans image (anciennes versions). */
export const fallbackArt = (id) => `${W}${DEFAULTS[hash(id) % DEFAULTS.length]}`;
