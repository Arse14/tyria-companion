// Métiers et artisanat (ART-02, ART-03, ART-04) — référentiel interne.
// Descriptions : synthèse du wiki officiel (wiki-fr.guildwars2.com). Guides de montée : gw2crafts.net
// (guides mis à jour toutes les heures avec les prix du comptoir, lus et affichés dans l'application).

const L = (fr, en) => ({ fr, en });

export const DISCIPLINES = [
  { id: 'Armorsmith', max: 500, gw2crafts: 'armorcraft', wiki: 'Forgeron_d%27armures', icon: '⛨',
    makes: L('Armures lourdes (guerrier, gardien, revenant), insignes, sacs, armures élevées.', 'Heavy armor (warrior, guardian, revenant), insignias, bags, ascended armor.'),
    tip: L('Indispensable pour fabriquer soi-même une armure élevée lourde. Partage les insignes avec le Tailleur et le Travailleur du cuir.', 'Needed to craft ascended heavy armor yourself. Shares insignias with Tailor and Leatherworker.') },
  { id: 'Leatherworker', max: 500, gw2crafts: 'leatherworking', wiki: 'Travailleur_du_cuir', icon: '🧥',
    makes: L('Armures intermédiaires (rôdeur, voleur, ingénieur), insignes, sacs, armures élevées.', 'Medium armor (ranger, thief, engineer), insignias, bags, ascended armor.'),
    tip: L('Le moins cher des trois métiers d’armure à monter. Utile pour les armures élevées intermédiaires.', 'Cheapest of the three armor crafts to level. Needed for ascended medium armor.') },
  { id: 'Tailor', max: 500, gw2crafts: 'tailor', wiki: 'Tailleur', icon: '🧵',
    makes: L('Armures légères (élémentaliste, envoûteur, nécromancien), insignes, sacs, armures élevées.', 'Light armor (elementalist, mesmer, necromancer), insignias, bags, ascended armor.'),
    tip: L('Pour les armures élevées légères. Les rouleaux de tissu damassé (élevé) se fabriquent une fois par jour.', 'For ascended light armor. Bolts of Damask (ascended) can be made once per day.') },
  { id: 'Weaponsmith', max: 500, gw2crafts: 'weaponcraft', wiki: 'Forgeron_d%27armes', icon: '⚔',
    makes: L('Épées, espadons, haches, masses, marteaux, dagues, lances ; inscriptions ; armes élevées.', 'Swords, greatswords, axes, maces, hammers, daggers, spears; inscriptions; ascended weapons.'),
    tip: L('Le plus demandé pour les armes élevées de corps à corps. Inscriptions partagées avec le Chasseur et l’Artificier.', 'Most requested for ascended melee weapons. Shares inscriptions with Huntsman and Artificer.') },
  { id: 'Huntsman', max: 500, gw2crafts: 'huntsman', wiki: 'Chasseur', icon: '🏹',
    makes: L('Arcs longs et courts, fusils, pistolets, cors, torches, fusils-harpons ; inscriptions ; armes élevées ; objets de conquête.', 'Longbows, shortbows, rifles, pistols, warhorns, torches, harpoon guns; inscriptions; ascended weapons.'),
    tip: L('Pour les armes à distance élevées. Également utile pour certains objets de la Forge mystique.', 'For ascended ranged weapons. Also used for some Mystic Forge items.') },
  { id: 'Artificer', max: 500, gw2crafts: 'artificing', wiki: 'Artificier', icon: '🔮',
    makes: L('Bâtons, sceptres, focus, tridents ; inscriptions ; potions et toniques ; armes élevées.', 'Staves, scepters, foci, tridents; inscriptions; potions and tonics; ascended weapons.'),
    tip: L('Pour les armes magiques élevées et les potions de massacre utilisées en raid et en fractale.', 'For ascended magic weapons and slaying potions used in raids and fractals.') },
  { id: 'Jeweler', max: 400, gw2crafts: 'jewelcraft', wiki: 'Bijoutier', icon: '💍',
    makes: L('Anneaux, accessoires et amulettes (jusqu’à exotique), joyaux et orbes d’amélioration.', 'Rings, accessories and amulets (up to exotic), jewels and upgrade orbs.'),
    tip: L('Plafonne à 400 : il ne fabrique pas de colifichets élevés. Le moins cher à monter, pratique pour l’expérience.', 'Caps at 400: no ascended trinkets. Cheapest to level, handy for experience.') },
  { id: 'Chef', max: 500, gw2crafts: 'cooking', wiki: 'Ma%C3%AEtre-queux', icon: '🍲',
    makes: L('Nourriture (bonus de 30 min à 1 h), ingrédients, colorants ; plats élevés utilisés en endgame.', 'Food (30 min–1 h buffs), ingredients, dyes; endgame feasts.'),
    tip: L('Utile pour produire soi-même la nourriture des raids et fractales. Plusieurs recettes exigent des cœurs de karma.', 'Handy to make your own raid and fractal food. Many recipes need karma hearts.') },
  { id: 'Scribe', max: 500, gw2crafts: 'scribe', wiki: 'Illustrateur', icon: '📜',
    makes: L('Décorations et améliorations de hall de guilde, parchemins, sceaux et runes de guilde, livres de spécialisation.', 'Guild hall decorations and upgrades, guild sigils and runes, schematics.'),
    tip: L('Surtout utile aux guildes. De loin le plus coûteux à monter.', 'Mostly for guilds. By far the most expensive to level.') },
];

export const RULES = [
  L('Chaque personnage peut avoir 2 métiers actifs à la fois (4 avec les emplacements supplémentaires de la boutique) ; un métier désactivé garde son niveau.', 'Each character can have 2 active disciplines (more with extra slots); a deactivated one keeps its level.'),
  L('Les paliers vont de 0 à 400 (exotique), puis de 400 à 500 pour l’équipement élevé (sauf Bijoutier, plafonné à 400).', 'Tiers go 0–400 (exotic), then 400–500 for ascended gear (Jeweler caps at 400).'),
  L('Monter un métier rapporte de l’expérience : jusqu’à 10 niveaux de personnage pour 0 à 400 dans un métier.', 'Levelling a discipline grants experience: up to 10 character levels for 0–400.'),
  L('Les matériaux élevés raffinés (acier de Deldrimor, planche de boisesprit, cuir élonien, damas) ne se fabriquent qu’une fois par jour et par compte.', 'Ascended refined materials (Deldrimor steel, spiritwood, Elonian leather, damask) are time-gated to once per day per account.'),
];

// Guides gw2crafts.net (ART-03) : clé → chemin relatif (version française sous /fr/).
export const GUIDE_VARIANTS = [
  { id: 'normal', name: L('Normal (0-400, économique)', 'Normal (0-400, cheapest)'), suffix: '' },
  { id: 'fast', name: L('Rapide (0-400, moins d’étapes)', 'Fast (0-400, fewer steps)'), suffix: '_fast' },
  { id: '400', name: L('400 → 500 (élevé)', '400 → 500 (ascended)'), suffix: '_400' },
  { id: '450', name: L('400 → 450', '400 → 450'), suffix: '_450' },
];
export const COOKING_GUIDES = [
  { slug: 'cooking', name: L('Sans cœurs de karma', 'No hearts') },
  { slug: 'cooking_karma_light', name: L('5 cœurs de karma', 'Top 5 hearts') },
  { slug: 'cooking_karma', name: L('Tous les cœurs', 'All hearts') },
  { slug: 'cooking_fast', name: L('Rapide, sans cœurs', 'Fast, no hearts') },
  { slug: 'cooking_450', name: L('400 → 450, sans cœurs', '400 → 450, no hearts') },
];
export function guideSlug(disc, variant) {
  const d = DISCIPLINES.find((x) => x.id === disc);
  if (!d) return null;
  if (d.id === 'Scribe') return variant === 'normal' ? 'scribe' : null;
  if (d.id === 'Jeweler') return variant === 'normal' ? 'jewelcraft' : variant === 'fast' ? 'jewelcraft_fast' : null;
  return `${d.gw2crafts}${GUIDE_VARIANTS.find((v) => v.id === variant)?.suffix ?? ''}`;
}

// Assistant par rôle (ART-04) : combinaisons de statistiques recommandées par rôle.
// Les identifiants /v2/itemstats et les objets élevés fabricables sont dans data/ascended.js.
export const ROLES = [
  { id: 'power', name: L('DPS puissance', 'Power DPS'), stats: ['Berserker', 'Assassin', 'Dragon'],
    why: L('Puissance, précision et férocité : le standard des builds de dégâts directs.', 'Power, precision and ferocity: the standard for direct damage builds.') },
  { id: 'condi', name: L('DPS altérations', 'Condition DPS'), stats: ['Viper', 'Grieving', 'Sinister'],
    why: L('Dégâts par altération et durée d’altération : saignement, brûlure, poison, tourment.', 'Condition damage and duration: bleeding, burning, poison, torment.') },
  { id: 'heal', name: L('Soigneur', 'Healer'), stats: ['Harrier', 'Minstrel', 'Magi'],
    why: L('Puissance de guérison et durée des avantages, avec un peu de dégâts (Busard) ou de résistance (Ménestrel).', 'Healing power and boon duration, with some damage (Harrier) or toughness (Minstrel).') },
  { id: 'boonPower', name: L('Soutien d’avantages (puissance)', 'Boon support (power)'), stats: ['Diviner', 'Berserker'],
    why: L('Devin : puissance, durée des avantages et férocité pour fournir célérité ou alacrité tout en frappant.', 'Diviner: power, boon duration and ferocity to provide quickness or alacrity while dealing damage.') },
  { id: 'boonCondi', name: L('Soutien d’avantages (altérations)', 'Boon support (condition)'), stats: ['Ritualist', 'Viper'],
    why: L('Ritualiste : altérations, durée d’altération et durée des avantages.', 'Ritualist: condition damage and duration plus boon duration.') },
  { id: 'tank', name: L('Tank', 'Tank'), stats: ['Minstrel', 'Trailblazer'],
    why: L('Robustesse et vitalité pour tenir l’aggro, avec soins (Ménestrel) ou altérations (Pionnier).', 'Toughness and vitality to hold aggro, with healing (Minstrel) or conditions (Trailblazer).') },
];
