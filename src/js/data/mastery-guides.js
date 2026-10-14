// v0.92 — Points de maîtrise : de quoi guider le joueur au-delà de la simple liste.
//  - REGION_GUIDES : bloc « Comment s'y prendre » en tête de chaque région (lignes de maîtrise et ce
//    qu'elles débloquent, ordre conseillé, gain d'expérience, points disponibles / nécessaires), rédigé
//    en FR + EN d'après les pages du Bus Magique intégrées à l'appli (listes des points de maîtrise,
//    pages des lignes, « Augmenter l'expérience reçue », « Les Maîtrises qu'est-ce que c'est ? ») et
//    l'API officielle (/v2/masteries : coût en points de chaque niveau, relevé le 2026-10-14).
//    `pages` : pages intégrées à ouvrir dans l'appli ; `insightPages` : pages où chercher un succès par son
//    nom quand elles n'ont pas de repère de succès (anciennes pages de sources de connaissance).
//  - CUSTOM_GUIDES : guides rédigés pour l'appli quand le Bus Magique n'a pas (encore) de page intégrée
//    (contenus de « Code of Creation », sorti le 15/09/2026). {a:ID} est remplacé par le nom du succès
//    dans la langue de l'appli (API) ; [&…] devient un code de discussion à copier.

const P = (p) => `/pages/${p}`;
export const COMMON_PAGES = [
  { p: P('guides/tutobus/les-maitrises-qu-est-ce-que-c-est.html'), t: { fr: 'Les maîtrises, qu’est-ce que c’est ?', en: 'What are masteries? (French)' } },
  { p: P('guides/maitrises/augmenter-son-experience-recue.html'), t: { fr: 'Augmenter l’expérience reçue', en: 'Boosting the experience you earn (French)' } },
];

// Conseils communs d'expérience (page « Augmenter l'expérience reçue » du Bus Magique)
export const XP_BOOSTS = {
  fr: [
    'L’expérience de maîtrise va à la région de la carte où vous jouez : Tyrie centrale (cartes de base et Saison 2), Cœur de Maguuma (HoT, Saison 3), Désert de cristal (PoF, Saison 4), Épopée du givre, Cantha, Secrets of the Obscure, Janthir Wilds, Visions of Eternity. Choisissez la ligne à entraîner dans la fenêtre du héros (H › Maîtrises) : sans ligne choisie, l’expérience est perdue.',
    'Cumulez les bonus : augmentation d’expérience (+50 %, jusqu’à +100 % en combo), nourriture et utilitaires (+10 à +15 % sur les ennemis), bannières et taverne de guilde, augmentation d’anniversaire / de célébration (+100 %), enrichissement « expérimenté » sur une amulette élevée (+20 %), bonus de compte lié aux points de succès.',
    'L’expérience reposée (déconnexion dans une ville ou au pavillon) double une partie des gains : pensez-y avant une grosse session.',
  ],
  en: [
    'Mastery experience goes to the region of the map you are playing: Central Tyria (core maps, Season 2), Heart of Maguuma (HoT, Season 3), Crystal Desert (PoF, Season 4), Icebrood Saga, Cantha, Secrets of the Obscure, Janthir Wilds, Visions of Eternity. Pick the track to train in the Hero panel (H › Masteries): without a selected track, the experience is lost.',
    'Stack the boosts: experience booster (+50%, up to +100% with the kill combo), food and utilities (+10 to +15% on kills), guild banners and tavern, birthday / celebration booster (+100%), “Experienced” enrichment on an ascended amulet (+20%), account bonus from achievement points.',
    'Rested experience (log out in a city or in your homestead) doubles part of what you earn: use it before a long session.',
  ],
};

/*
 * Par région : unlock / order / xp = listes de phrases (fr, en) ; tracks = { id API : { n: noms, fr, en } }
 * (à quoi sert la ligne, en complément des niveaux lus dans /v2/masteries) ; available = points disponibles
 * selon la liste du Bus Magique (+ ajouts postérieurs, voir commentaire).
 */
export const REGION_GUIDES = {
  Tyria: {
    available: 83,
    pages: [
      { p: P('guides/maitrises/liste-des-maitrises-tyrie-centrale.html'), t: { fr: 'Maîtrises de Tyrie centrale', en: 'Central Tyria masteries' } },
      { p: P('guides/maitrises/liste-des-points-de-maitrise/tyrie-centrale.html'), t: { fr: 'Liste des points de maîtrise', en: 'Mastery point list' } },
    ],
    insightPages: [P('succes/general/connaissances-des-points-de-maitrise/'), P('guides/maitrises/liste-des-points-de-maitrise/tyrie-centrale.html')],
    tracks: {
      5: { n: { fr: 'Affinité fractale', en: 'Fractal Attunement' }, fr: 'Bonus dans les fractales des Brumes : conseils, canalisation d’agonie, ressources supplémentaires, singularités de Mistlock.', en: 'Fractal bonuses: advice, agony channeling, extra resources, Mistlock Singularities.' },
      6: { n: { fr: 'Artisanat légendaire', en: 'Legendary Crafting' }, fr: 'Indispensable pour fabriquer les précurseurs et les armes légendaires de première génération.', en: 'Required to craft first-generation precursors and legendary weapons.' },
      4: { n: { fr: 'Commandant du Pacte', en: 'Pact Commander' }, fr: 'Bonus d’entraide et de logistique : mentorat, récompenses en groupe, accès étendu aux agents du réseau de ravitaillement du Pacte.', en: 'Group and logistics perks: mentoring, group rewards, wider access to the Pact Supply Network agents.' },
    },
    unlock: {
      fr: ['Niveau 80 et n’importe quelle extension : les trois lignes sont ouvertes d’emblée.'],
      en: ['Level 80 and any expansion: all three tracks are open from the start.'],
    },
    order: {
      fr: ['Affinité fractale si vous jouez les fractales, sinon Artisanat légendaire dès que vous visez une légendaire de 1re génération.', 'Les points viennent surtout de la Saison 2 (2 par épisode), des fractales, des collections et des 9 sources de connaissance : commencez par les sources de connaissance et la Saison 2, les plus rapides.'],
      en: ['Fractal Attunement if you run fractals, otherwise Legendary Crafting as soon as you aim for a first-generation legendary.', 'Points mostly come from Season 2 (2 per episode), fractals, collections and the 9 insights: start with the insights and Season 2, the quickest.'],
    },
    xp: {
      fr: ['Trains d’événements des cartes d’Orr (Rivage maudit, Saut de Malchor) et des Hinterlands Haratis (vers Ulgoth).', 'Fractales et événements de boss de monde.'],
      en: ['Event trains in the Orr maps (Cursed Shore, Malchor’s Leap) and Harathi Hinterlands (towards Ulgoth).', 'Fractals and world boss events.'],
    },
  },
  Maguuma: {
    available: 198,
    pages: [
      { p: P('extension/gw2-hot/maitrises-hot/'), t: { fr: 'Maîtrises HoT', en: 'HoT masteries' } },
      { p: P('extension/gw2-hot/maitrises-hot/liste-des-maitrises.html'), t: { fr: 'Vol en deltaplane', en: 'Gliding' } },
      { p: P('extension/gw2-hot/maitrises-hot/ethnologie-des-nuhochs.html'), t: { fr: 'Ethnologie des Nuhochs', en: 'Nuhoch Lore' } },
      { p: P('extension/gw2-hot/maitrises-hot/magie-ancienne.html'), t: { fr: 'Magie ancienne', en: 'Ancient Magics' } },
      { p: P('guides/maitrises/liste-des-points-de-maitrise/coeur-de-maguuma.html'), t: { fr: 'Liste des points de maîtrise', en: 'Mastery point list' } },
    ],
    insightPages: [
      P('extension/gw2-hot/oree-d-emeraude/oree-d-emeraude-points-de-maitrise.html'), P('gw2-hearth-of-thorns/bassin-aurique/bassin-aurique-points-de-maitrise.html'),
      P('extension/gw2-hot/profondeurs-verdoyantes/profondeurs-verdoyantes-points-de-maitrise.html'), P('extension/gw2-hot/repli-du-dragon/repli-du-dragon-points-de-maitrise.html'),
      P('guides/maitrises/liste-des-points-de-maitrise/coeur-de-maguuma.html'),
    ],
    tracks: {
      8: { n: { fr: 'Vol en deltaplane', en: 'Gliding' }, fr: 'Courants ascendants, inclinaison, vol furtif et vol sur les lignes de force : la clé de toutes les cartes de HoT.', en: 'Updrafts, lean, stealth gliding and ley-line gliding: the key to every HoT map.' },
      2: { n: { fr: 'Ethnologie des Itzels', en: 'Itzel Lore' }, fr: 'Champignons rebondissants et de vitesse, langue des Itzels, poisons : traversée de l’Orée d’émeraude.', en: 'Bouncing and speed mushrooms, Itzel language, poisons: getting around Verdant Brink.' },
      1: { n: { fr: 'Ethnologie des Exaltés', en: 'Exalted Lore' }, fr: 'Marques et portails exaltés, récolte : déplacements dans le Bassin aurique.', en: 'Exalted markings and portals, gathering: moving around Auric Basin.' },
      3: { n: { fr: 'Ethnologie des Nuhochs', en: 'Nuhoch Lore' }, fr: 'Bauges, détection de la furtivité, alchimie : progression dans les Profondeurs verdoyantes.', en: 'Wallows, stealth detection, alchemy: getting through Tangled Depths.' },
      13: { n: { fr: 'Magie ancienne', en: 'Ancient Magics' }, fr: 'Capacités propres aux cartes de la Saison 3 (Marais de la pierre de sang, Baie des Braises, Lac Doric…).', en: 'Abilities specific to the Season 3 maps (Bloodstone Fen, Ember Bay, Lake Doric…).' },
      12: { n: { fr: 'Raids', en: 'Raids' }, fr: 'Mécaniques des raids du Taillis abandonné ; seulement si vous faites ces raids.', en: 'Forsaken Thicket raid mechanics; only if you play those raids.' },
    },
    unlock: {
      fr: ['Les deux premières lignes (Deltaplane, Itzels) s’ouvrent au chapitre « Arraché du ciel » de l’acte 1 de HoT ; les autres en arrivant dans leur carte.'],
      en: ['The first two tracks (Gliding, Itzel Lore) open with the “Torn from the Sky” chapter of HoT Act 1; the others when you reach their map.'],
    },
    order: {
      fr: ['Vol en deltaplane jusqu’aux courants ascendants et à l’inclinaison, puis les champignons des Itzels : vous pourrez alors explorer l’Orée d’émeraude et y prendre ses points.', 'Exaltés en arrivant au Bassin aurique, Nuhochs pour les Profondeurs verdoyantes, puis le vol sur les lignes de force (Repli du dragon).', 'Magie ancienne pour les cartes de la Saison 3 ; Raids en dernier.', '198 points disponibles pour 144 requis : les 4 cartes de HoT et leurs sources de connaissance en donnent la plus grande partie.'],
      en: ['Gliding up to updrafts and lean, then the Itzel mushrooms: you can then explore Verdant Brink and collect its points.', 'Exalted Lore when you reach Auric Basin, Nuhoch Lore for Tangled Depths, then ley-line gliding (Dragon’s Stand).', 'Ancient Magics for the Season 3 maps; Raids last.', '198 points available for 144 needed: the 4 HoT maps and their insights provide most of them.'],
    },
    xp: {
      fr: ['Méta-événements (surtout les dernières cartes), aventures au moins en argent chaque jour, chroniques de HoT et de la Saison 3 avec plusieurs personnages.', 'Coffres de succès quotidiens des cartes de la Saison 3.'],
      en: ['Meta events (especially the later maps), adventures at least to silver every day, HoT and Season 3 story with several characters.', 'Daily achievement chests of the Season 3 maps.'],
    },
  },
  Desert: {
    available: 130,
    pages: [
      { p: P('extension/gw2-pof/maitrises-pof/griffon.html'), t: { fr: 'Monture griffon', en: 'Griffon mount' } },
      { p: P('extension/gw2-pof/maitrises-pof/frappesol.html'), t: { fr: 'Monture frappesol', en: 'Springer mount' } },
      { p: P('extension/gw2-pof/maitrises-pof/voldecume.html'), t: { fr: 'Monture voldécume', en: 'Skimmer mount' } },
      { p: P('gw2-pof/maitrises-pof/raptor.html'), t: { fr: 'Monture raptor', en: 'Raptor mount' } },
      { p: P('gw2-pof/maitrises-pof/chacal.html'), t: { fr: 'Monture chacal', en: 'Jackal mount' } },
      { p: P('extension/gw2-pof/maitrises-pof/scaraboule.html'), t: { fr: 'Monture scaraboule', en: 'Roller beetle' } },
      { p: P('extension/gw2-pof/maitrises-pof/dracaille.html'), t: { fr: 'Monture dracaille', en: 'Skyscale' } },
      { p: P('guides/maitrises/liste-des-points-de-maitrise/desert-de-cristal.html'), t: { fr: 'Liste des points de maîtrise', en: 'Mastery point list' } },
    ],
    insightPages: [
      P('extension/gw2-pof/oasis-de-cristal/points-de-maitrise.html'), P('gw2-pof/hautes-terres-du-desert/points-de-maitrise.html'),
      P('extension/gw2-pof/rives-de-l-elon/points-de-maitrise-des-rives-de-l-elon.html'), P('extension/gw2-pof/la-desolation/points-de-maitrise-de-la-desolation.html'),
      P('extension/gw2-pof/domaine-de-vabbi/points-de-maitrise-du-domaine-de-vabbi.html'), P('guides/maitrises/liste-des-points-de-maitrise/desert-de-cristal.html'),
    ],
    tracks: {
      14: { n: { fr: 'Monture raptor', en: 'Raptor Mount' }, fr: 'Saut de canyon (franchir les gouffres) et attaques montées.', en: 'Canyon jumping (cross chasms) and mounted attacks.' },
      17: { n: { fr: 'Monture frappesol', en: 'Springer Mount' }, fr: 'Grand saut chargé : atteindre les plateaux et les corniches.', en: 'Charged high jump: reach plateaus and ledges.' },
      15: { n: { fr: 'Monture voldécume', en: 'Skimmer Mount' }, fr: 'Survol de l’eau et du sable mouvant, puis plongée sous l’eau (« Plongée en profondeur »).', en: 'Hover over water and quicksand, then dive underwater (“Skimming the Depths”).' },
      18: { n: { fr: 'Monture chacal', en: 'Jackal Mount' }, fr: 'Portails de sable et téléportation : passages de la Désolation.', en: 'Sand portals and teleport: Desolation passages.' },
      16: { n: { fr: 'Monture griffon', en: 'Griffon Mount' }, fr: 'Vol plané rapide et piqué (monture obtenue par une collection).', en: 'Fast gliding and dives (mount earned through a collection).' },
      19: { n: { fr: 'Champion des cristaux', en: 'Crystal Champion' }, fr: 'Lien de foi, résonance de magie volatile : cartes de la Saison 4.', en: 'Bond of Faith, volatile magic resonance: Season 4 maps.' },
      20: { n: { fr: 'Monture scaraboule', en: 'Roller Beetle Mount' }, fr: 'Briser les barrières, grands sauts (monture de la Saison 4).', en: 'Break barriers, big air (Season 4 mount).' },
      21: { n: { fr: 'Monture dracaille', en: 'Skyscale Mount' }, fr: 'Sauvetage aérien, réparation des failles, saut mural (monture de la Saison 4).', en: 'Air rescue, rift repair, wall launch (Season 4 mount).' },
    },
    unlock: {
      fr: ['Chaque ligne s’ouvre avec sa monture : raptor dès le début de PoF, frappesol, voldécume et chacal au fil de l’histoire, griffon, scaraboule et dracaille par leurs collections.'],
      en: ['Each track opens with its mount: raptor at the start of PoF, springer, skimmer and jackal along the story, griffon, roller beetle and skyscale through their collections.'],
    },
    order: {
      fr: ['Raptor (Saut de canyon) et frappesol (grand saut) d’abord : ils ouvrent la plupart des sources de connaissance.', 'Chacal niveau 3 et voldécume ensuite (portails de sable, eau), puis le griffon.', 'Les 40 sources de connaissance des 5 cartes de PoF sont la plus grosse réserve : 130 points disponibles pour 110 requis.'],
      en: ['Raptor (Canyon Jumping) and springer (High Vault) first: they open most of the insights.', 'Jackal tier 3 and skimmer next (sand portals, water), then the griffon.', 'The 40 insights across the 5 PoF maps are the largest pool: 130 points available for 110 needed.'],
    },
    xp: {
      fr: ['Méta-événements de la Saison 4, aventures en argent, chroniques de PoF et de la Saison 4 avec plusieurs personnages.', 'Friandises pour montures achetées chaque jour à certains cœurs de renommée : beaucoup d’expérience d’un coup.'],
      en: ['Season 4 meta events, adventures to silver, PoF and Season 4 story with several characters.', 'Mount treats bought daily from some renown hearts: a lot of experience at once.'],
    },
  },
  Tundra: {
    available: 76,
    pages: [
      { p: P('guides/maitrises/maitrises-de-l-epopee-du-givre.html'), t: { fr: 'Maîtrises : Givre', en: 'Icebrood Saga masteries' } },
      { p: P('extension/l-epopee-du-givre/maitrises-givre/synchronisation-de-depot-des-legions-unies.html'), t: { fr: 'Synchronisation de dépôt des Légions unies', en: 'United Legions Waystation Synchronization' } },
      { p: P('guides/maitrises/liste-des-points-de-maitrise/epopee-du-givre.html'), t: { fr: 'Liste des points de maîtrise', en: 'Mastery point list' } },
    ],
    insightPages: [P('guides/maitrises/liste-des-points-de-maitrise/epopee-du-givre.html')],
    tracks: {
      23: { n: { fr: 'Affinité du Corbeau', en: 'Raven Attunement' }, fr: 'Lumière du corbeau et vol du corbeau : indispensables à la Frontière de Bjora.', en: 'Raven’s Light and Raven’s Flight: essential in Bjora Marches.' },
      22: { n: { fr: 'Manipulation d’essence de résilience', en: 'Resilience Essence Manipulation' }, fr: 'Essences des cartes de Bjora (bonus de défense).', en: 'Bjora essences (defensive bonus).' },
      24: { n: { fr: 'Manipulation d’essence de vigilance', en: 'Vigilance Essence Manipulation' }, fr: 'Essences des cartes de Bjora (bonus de vigilance).', en: 'Bjora essences (vigilance bonus).' },
      25: { n: { fr: 'Manipulation d’essence de bravoure', en: 'Valor Essence Manipulation' }, fr: 'Essences des cartes de Bjora (bonus offensif).', en: 'Bjora essences (offensive bonus).' },
      26: { n: { fr: 'Synchronisation de dépôt des Légions unies', en: 'United Legions Waystation Synchronization' }, fr: 'Dépôts de la Côte de Bruinebois : impulsion, charge à distance, dépôt portatif.', en: 'Drizzlewood Coast waystations: pulse, remote charge, portable waystation.' },
      27: { n: { fr: 'Pourfendeur de dragons', en: 'Dragon Slayer' }, fr: 'Faveurs et armes du chapitre Champions et de la Tempête de dragons.', en: 'Boons and weapons of the Champions chapters and Dragonstorm.' },
    },
    unlock: {
      fr: ['Il faut Path of Fire. Affinité du Corbeau s’ouvre en arrivant à la Frontière de Bjora, les essences après la Lumière du corbeau, la Synchronisation à la Côte de Bruinebois.'],
      en: ['Requires Path of Fire. Raven Attunement opens when you reach Bjora Marches, the essences after Raven’s Light, Synchronization in Drizzlewood Coast.'],
    },
    order: {
      fr: ['Affinité du Corbeau d’abord, puis les essences au fil des épisodes de Bjora, la Synchronisation pour Bruinebois et Pourfendeur de dragons pour les Champions.', 'Les lignes sont bon marché : 76 points disponibles pour 63 requis.'],
      en: ['Raven Attunement first, then the essences along the Bjora episodes, Synchronization for Drizzlewood and Dragon Slayer for Champions.', 'The tracks are cheap: 76 points available for 63 needed.'],
    },
    xp: {
      fr: ['Méta-événements de l’Épopée du givre, aventures en argent, exploration, coffres de succès quotidiens.', 'Parcours de dracaille de la Frontière de Bjora : environ 2 000 points par orbe et 12 000 à l’arrivée.'],
      en: ['Icebrood Saga meta events, adventures to silver, exploration, daily achievement chests.', 'Bjora Marches skyscale courses: about 2,000 per orb and 12,000 at the finish.'],
    },
  },
  Jade: {
    available: 115,
    pages: [
      { p: P('extension/gw2-eod/maitrises-eod/maitrises-end-of-dragons-drones-de-jade.html'), t: { fr: 'Drones de jade', en: 'Jade Bots' } },
      { p: P('extension/gw2-eod/maitrises-eod/maitrises-end-of-dragons-esquif.html'), t: { fr: 'Pilotage d’esquif', en: 'Skiff Piloting' } },
      { p: P('extension/gw2-eod/maitrises-eod/maitrises-end-of-dragons-peche.html'), t: { fr: 'Pêche', en: 'Fishing' } },
      { p: P('extension/gw2-eod/maitrises-eod/maitrises-end-of-dragons-revitalisation-de-pierre-arborea.html'), t: { fr: 'Revitalisation de Pierre Arborea', en: 'Arborstone Revitalization' } },
      { p: P('extension/gw2-eod/maitrises-eod/maitrises-end-of-dragons-tortue-de-siege.html'), t: { fr: 'Tortue de siège', en: 'Siege Turtle' } },
      { p: P('guides/maitrises/liste-des-points-de-maitrise/points-de-maitrise-de-end-of-dragons.html'), t: { fr: 'Liste des points de maîtrise', en: 'Mastery point list' } },
    ],
    insightPages: [
      P('extension/gw2-eod/province-de-seitung/points-de-maitrise.html'), P('extension/gw2-eod/neo-kaineng/points-de-maitrise.html'),
      P('extension/gw2-eod/terres-sauvages-d-echovald/points-de-maitrise.html'), P('extension/gw2-eod/trepas-du-dragon/points-de-maitrise.html'),
    ],
    tracks: {
      33: { n: { fr: 'Drones de jade', en: 'Jade Bots' }, fr: 'Accélération du deltaplane, points de passage de technologie de jade, sauvetage : la ligne la plus utile au quotidien.', en: 'Gliding booster, jade tech waypoints, rescue protocol: the most useful track day to day.' },
      29: { n: { fr: 'Pilotage d’esquif', en: 'Skiff Piloting' }, fr: 'Vitesse et charges de profondeur de l’esquif, pêche en groupe.', en: 'Skiff speed and depth charges, group fishing.' },
      31: { n: { fr: 'Pêche', en: 'Fishing' }, fr: 'Trous de pêche, sens du pêcheur, poissons rares : collections et succès de pêche.', en: 'Fishing holes, angler sense, rare fish: fishing collections and achievements.' },
      32: { n: { fr: 'Revitalisation de Pierre Arborea', en: 'Arborstone Revitalization' }, fr: 'Ouvre peu à peu les marchands et services de Pierre Arborea.', en: 'Gradually opens the vendors and services of Arborstone.' },
      30: { n: { fr: 'Monture tortue', en: 'Turtle Mount' }, fr: 'Tortue de siège (obtenue par collection) : santé, saut, carapace, partage.', en: 'Siege turtle (collection mount): health, jump, shell, sharing.' },
    },
    unlock: {
      fr: ['Pêche au chapitre « De vieux amis », Drones de jade à « La route panoramique », Revitalisation à « Retombées », Esquif avec un cœur de renommée (condition exacte affichée sous la ligne), Tortue par sa collection.'],
      en: ['Fishing with “Old Friends”, Jade Bots with “The Scenic Route”, Revitalization with “Fallout”, Skiff with a renown heart (exact requirement shown under the track), Turtle through its collection.'],
    },
    order: {
      fr: ['Drones de jade en priorité (points de passage de technologie de jade au niveau 3), puis Revitalisation de Pierre Arborea pour ses marchands.', 'Esquif et Pêche selon vos envies ; la Tortue de siège une fois la collection faite.', '115 points disponibles pour 89 requis ; les sources de connaissance des 4 cartes en donnent 40 environ.'],
      en: ['Jade Bots first (jade tech waypoints at tier 3), then Arborstone Revitalization for its vendors.', 'Skiff and Fishing as you like; Siege Turtle once its collection is done.', '115 points available for 89 needed; the insights of the 4 maps give about 40.'],
    },
    xp: {
      fr: ['Méta-événements de Cantha (Trépas du dragon en particulier), aventures, exploration, missions d’attaque.'],
      en: ['Cantha meta events (Dragon’s End above all), adventures, exploration, strike missions.'],
    },
  },
  Sky: {
    available: 103,
    pages: [
      { p: P('extension/gw2-soto/maitrises-soto/'), t: { fr: 'Maîtrises SotO', en: 'SotO masteries' } },
      { p: P('extension/gw2-soto/maitrises-soto/maitrises-soto-entrainement-au-vol.html'), t: { fr: 'Entraînement au vol', en: 'Flight Training' } },
      { p: P('extension/gw2-soto/maitrises-soto/maitrises-soto-recherche-sur-le-coeur-de-l-obscur.html'), t: { fr: 'Recherche sur le Cœur de l’Obscur', en: 'Heart of the Obscure Research' } },
      { p: P('extension/gw2-soto/maitrises-soto/maitrises-soto-garde-astrale.html'), t: { fr: 'Garde astrale', en: 'Astral Ward' } },
      { p: P('extension/gw2-soto/maitrises-soto/maitrises-soto-nayos-interieur.html'), t: { fr: 'Nayos intérieur', en: 'Inner Nayos' } },
      { p: P('guides/maitrises/liste-des-points-de-maitrise/points-de-maitrise-de-secrets-of-the-obscure.html'), t: { fr: 'Liste des points de maîtrise', en: 'Mastery point list' } },
    ],
    insightPages: [
      P('extension/gw2-soto/archipel-de-l-observatoire-celeste/points-de-maitrise.html'), P('extension/gw2-soto/amnytas/points-de-maitrise.html'),
      P('extension/gw2-soto/la-tour-du-sorcier/points-de-maitrise.html'), P('extension/gw2-soto/nayos-interieur/points-de-maitrise.html'),
    ],
    tracks: {
      36: { n: { fr: 'Entraînement au vol', en: 'Flight Training' }, fr: 'Capacités de vol de la dracaille et du griffon (sauvetage, saut mural, courants ascendants, lignes de force).', en: 'Skyscale and griffon flight abilities (rescue, wall spring, updrafts, ley lines).' },
      38: { n: { fr: 'Recherche sur le Cœur de l’Obscur', en: 'Heart of the Obscure Research' }, fr: 'Guide vers les brèches, générateurs de courants ascendants, trésors arcaniques, métiers à tisser les lignes de force.', en: 'Rift guidance, updraft generators, arcane treasures, ley-looms.' },
      37: { n: { fr: 'Garde astrale', en: 'Astral Ward' }, fr: 'Chasse aux brèches de niveau supérieur, fabrication astrale et armure d’obsidienne.', en: 'Higher-tier rift hunting, astral crafting and obsidian armor.' },
      39: { n: { fr: 'Nayos intérieur', en: 'Inner Nayos' }, fr: 'Capacités propres à Nayos intérieur et maîtrise des convergences.', en: 'Inner Nayos abilities and convergence mastery.' },
    },
    unlock: {
      fr: ['Entraînement au vol et Recherche sur le Cœur de l’Obscur au chapitre « L’enfer déchaîné », Garde astrale à « La facette manquante », Nayos intérieur à « Contrainte ».'],
      en: ['Flight Training and Heart of the Obscure Research with “Hell Breaks Loose”, Astral Ward with “The Missing Facet”, Inner Nayos with “Duress”.'],
    },
    order: {
      fr: ['Entraînement au vol (la dracaille est donnée dès le début) et Recherche sur le Cœur de l’Obscur (générateurs de courants ascendants) pour explorer.', 'Garde astrale pour la chasse aux brèches et l’armure d’obsidienne, Nayos intérieur pour les dernières cartes.', '103 points disponibles pour 88 requis.'],
      en: ['Flight Training (you get the skyscale early) and Heart of the Obscure Research (updraft generators) to explore.', 'Astral Ward for rift hunting and obsidian armor, Inner Nayos for the last maps.', '103 points available for 88 needed.'],
    },
    xp: {
      fr: ['Méta-événements, aventures en argent, exploration, événements de brèches kryptis et convergences.', 'Nourriture pour montures du maître d’écurie au pavillon : environ 38 000 points (3 par jour), pour l’extension du pavillon visité.'],
      en: ['Meta events, adventures to silver, exploration, Kryptis rift events and convergences.', 'Mount food from the stable master in your homestead: about 38,000 each (3 per day), for the expansion of the homestead you visit.'],
    },
  },
  Wild: {
    available: 99,
    pages: [
      { p: P('extension/gw2-jw/maitrises-jw/'), t: { fr: 'Maîtrises JW', en: 'JW masteries' } },
      { p: P('extension/gw2-jw/maitrises-jw/maitrises-jw-kodan-des-basses-terres.html'), t: { fr: 'Kodan des basses terres', en: 'Lowland Kodan' } },
      { p: P('extension/gw2-jw/maitrises-jw/razziafelis.html'), t: { fr: 'Monture razziafelis', en: 'Warclaw' } },
      { p: P('extension/gw2-jw/maitrises-jw/maitrises-jw-amenagement-de-pavillon.html'), t: { fr: 'Aménagement de pavillon', en: 'Homesteading' } },
      { p: P('extension/gw2-jw/maitrises-jw/maitrises-jw-controle-des-ombres-mursaat.html'), t: { fr: 'Contrôle des ombres mursaat', en: 'Mursaat Shadowcraft' } },
      { p: P('extension/gw2-jw/maitrises-jw/points-de-maitrise-de-janthir-wilds.html'), t: { fr: 'Liste des points de maîtrise', en: 'Mastery point list' } },
    ],
    insightPages: [
      P('extension/gw2-jw/sources-de-connaissance-de-maitrise/points-de-maitrise-cote-des-basses-terres.html'), P('extension/gw2-jw/sources-de-connaissance-de-maitrise/points-de-maitrise-syntri-de-janthir.html'),
      P('extension/gw2-jw/sources-de-connaissance-de-maitrise/points-de-maitrise-landes-de-feu-de-brume.html'), P('extension/gw2-jw/sources-de-connaissance-de-maitrise/points-de-maitrise-bava-nisos.html'),
    ],
    tracks: {
      42: { n: { fr: 'Kodan des basses terres', en: 'Lowland Kodan' }, fr: 'Maniement de la lance sur la terre ferme dès le niveau 1, ruches, récolte et monnaies supplémentaires à Janthir.', en: 'Land spear from tier 1, beehives, extra gathering and currency in Janthir.' },
      43: { n: { fr: 'Monture razziafelis', en: 'Warclaw Mount' }, fr: 'Le razziafelis en monde ouvert : chute amortie, double saut, attaques, endurance de toutes les montures.', en: 'Open-world warclaw: reduced falling damage, double jump, attacks, endurance for all mounts.' },
      44: { n: { fr: 'Contrôle des ombres mursaat', en: 'Mursaat Shadowcraft' }, fr: 'Miroirs mursaats pour traverser les Landes de Feu-de-Brume, récompenses des ruines et des ruches.', en: 'Mursaat mirrors to cross Mistburned Barrens, ruin and beehive rewards.' },
      40: { n: { fr: 'Aménagement de pavillon', en: 'Homesteading' }, fr: 'Artisanat d’ouvrage manuel (décorations du pavillon), caisses de collection, composants légendaires.', en: 'Handiworker crafting (homestead decorations), collection boxes, legendary components.' },
    },
    unlock: {
      fr: ['Razziafelis au chapitre « Territoire inconnu », Kodan des basses terres à « Diplomatie et découverte », Aménagement de pavillon en obtenant votre pavillon, Contrôle des ombres mursaat à « Dans la vallée des ombres ».'],
      en: ['Warclaw with “Unknown Territory”, Lowland Kodan with “Diplomacy and Discovery”, Homesteading when you get your homestead, Mursaat Shadowcraft with “Into the Valley of Shadow”.'],
    },
    order: {
      fr: ['Kodan des basses terres niveau 1 tout de suite (lance terrestre pour toutes les professions), puis le razziafelis (double saut).', 'Contrôle des ombres mursaat pour les Landes de Feu-de-Brume, Aménagement de pavillon quand vous décorez.', 'Le total des lignes (API officielle) est de 90 points ; la liste du Bus Magique en recense 99.'],
      en: ['Lowland Kodan tier 1 right away (land spear for every profession), then the warclaw (double jump).', 'Mursaat Shadowcraft for Mistburned Barrens, Homesteading when you decorate.', 'The tracks cost 90 points in total (official API); Le Bus Magique lists 99 points.'],
    },
    xp: {
      fr: ['Méta-événements, aventures en argent, exploration, convergences et brèches.', 'Nourriture pour montures du maître d’écurie au pavillon (environ 38 000 points, 3 par jour).'],
      en: ['Meta events, adventures to silver, exploration, convergences and rifts.', 'Mount food from the stable master in your homestead (about 38,000 each, 3 per day).'],
    },
  },
  Magic: {
    // 63 d'après la page du Bus Magique (avant « Code of Creation ») + 15 succès ajoutés par Code of Creation
    // (API officielle /v2/achievements, récompense Mastery « Magic ») = 78.
    available: 78,
    pages: [
      { p: P('extension/gw2-voe/maitrises-voe/maitrises-voe-survivant-de-castora.html'), t: { fr: 'Survivant de Castora', en: 'Castoran Survivalist' } },
      { p: P('extension/gw2-voe/maitrises-voe/maitrises-voe-adaptation-des-voldecumes.html'), t: { fr: 'Adaptation des voldécumes', en: 'Skimmer Adaptation' } },
      { p: P('extension/gw2-voe/maitrises-voe/maitrises-voe-magie-sauvage-de-castora.html'), t: { fr: 'Magie sauvage de Castora', en: 'Wild Castoran Magic' } },
      { p: P('extension/gw2-voe/maitrises-voe/points-de-maitrise-de-visions-of-eternity.html'), t: { fr: 'Liste des points de maîtrise', en: 'Mastery point list' } },
    ],
    insightPages: [
      P('extension/gw2-voe/sources-de-connaissance-de-maitrise/points-de-maitrise-rive-aux-epaves.html'), P('extension/gw2-voe/sources-de-connaissance-de-maitrise/points-de-maitrise-bois-etoile.html'),
      P('extension/gw2-voe/sources-de-connaissance-de-maitrise/points-de-maitrise-jardin-de-l-eternite.html'),
    ],
    tracks: {
      45: { n: { fr: 'Survivant de Castora', en: 'Castoran Survivalist' }, fr: 'Furtivité aux réserves de survivant, ressources de carte à la récolte, bouclier de chance, coffres en plus sur les événements.', en: 'Stealth at survivalist supplies, map resources when gathering, lucky shield, extra chests from events.' },
      47: { n: { fr: 'Adaptation des voldécumes', en: 'Skimmer Adaptation' }, fr: 'Plongée, étherlocalisation (F2), accélération de courant marin, puis lignes de force et courants ascendants avec le voldécume.', en: 'Diving, aetherlocation (F2), slipstream boost, then ley lines and updrafts with the skimmer.' },
      46: { n: { fr: 'Magie sauvage de Castora', en: 'Wild Castoran Magic' }, fr: 'Miroirs magiques et coffres obscurcis, charges de clé, renommée et récompenses supplémentaires.', en: 'Magic mirrors and obscured chests, key charges, extra renown and rewards.' },
      48: { n: { fr: 'Amplification de brèche', en: 'Rift Amplification' }, fr: 'Ajout de « Code of Creation » : déchirures de brèche (téléportation vers la brèche active), brèches surchargées (boss plus durs, meilleures récompenses), puis les deux à travers toute la Tyrie.', en: 'Added by “Code of Creation”: rift tears (teleport to the active rift), overcharged rifts (harder boss, better rewards), then both across all of Tyria.' },
    },
    unlock: {
      fr: ['Survivant de Castora au chapitre « Embarquements imprévus », Adaptation des voldécumes à « Terre ferme », Magie sauvage de Castora à « Vérités exhumées ».', 'Amplification de brèche : parler à Vanak Marchefoi à la Rive aux épaves ou aux Crevasses aux sources des lignes de force (API officielle).'],
      en: ['Castoran Survivalist with “Unscheduled Departures”, Skimmer Adaptation with “Solid Ground”, Wild Castoran Magic with “Truths Unearthed”.', 'Rift Amplification: talk to Vanak Faithwalker in Shipwreck Strand or Leyspring Hollows (official API).'],
    },
    order: {
      fr: ['Adaptation des voldécumes jusqu’à « Chevauche de contre-courant » : plongée et lignes de force ouvrent l’exploration (et des sources de connaissance).', 'Survivant de Castora puis Magie sauvage de Castora pour les récompenses ; Amplification de brèche si vous chassez les brèches (14 points).', 'Lignes : Survivant 21 + Magie sauvage 22 + Adaptation 10 + Amplification 14 = 67 points (API officielle /v2/masteries).'],
      en: ['Skimmer Adaptation up to “Riptide Rider”: diving and ley lines open exploration (and some insights).', 'Castoran Survivalist then Wild Castoran Magic for the rewards; Rift Amplification if you hunt rifts (14 points).', 'Tracks: Survivalist 21 + Wild Magic 22 + Skimmer 10 + Rift Amplification 14 = 67 points (official API /v2/masteries).'],
    },
    xp: {
      fr: ['Méta-événements de Castora, aventures en argent, exploration, brèches et convergences.', 'Nourriture pour montures au pavillon de Visions of Eternity (environ 38 000 points, 3 par jour).'],
      en: ['Castora meta events, adventures to silver, exploration, rifts and convergences.', 'Mount food in the Visions of Eternity homestead (about 38,000 each, 3 per day).'],
    },
  },
};

// ---------------------------------------------------------------- guides rédigés (Code of Creation)
// Sources : API officielle (/v2/achievements, noms FR et EN, objectifs), wiki officiel anglais
// (« Code of Creation (achievements) »), GuildJen (« Leyspring Hollows Achievements Guide »,
// « Code of Creation Story Achievements Guide »), relevés le 2026-10-14.
const SRC_API = { t: 'API officielle GW2', u: 'https://api.guildwars2.com/v2/achievements?ids=9354,9359,9364,9376,9381,9391,9392,9400,9406,9417,9421,9436,9441,9465,9468' };
const SRC_WIKI = { t: 'Guild Wars 2 Wiki — Code of Creation (achievements)', u: 'https://wiki.guildwars2.com/wiki/Code_of_Creation_(achievements)' };
const SRC_JEN_STORY = { t: 'GuildJen — Code of Creation Story Achievements', u: 'https://guildjen.com/code-of-creation-story-achievements-guide/' };
const SRC_JEN_MAP = { t: 'GuildJen — Leyspring Hollows Achievements', u: 'https://guildjen.com/leyspring-hollows-achievements-guide/' };
const SRC_BUS_COC = { t: 'Le Bus Magique — Code de la création', u: 'https://www.lebusmagique.fr/pages/extension/gw2-voe/chroniques/visions-of-eternity-code-de-la-creation.html' };

const STORY = {
  fr: 'Chapitres de « Code de la création » dans l’ordre : {a:9292}, {a:9463}, {a:9380}, {a:9386}, {a:9421}, {a:9400}. Ils se lancent depuis le journal d’histoire (H › Histoire › Visions of Eternity) ; un chapitre déjà fait se rejoue depuis le même journal.',
  en: 'Chapters of “Code of Creation” in order: {a:9292}, {a:9463}, {a:9380}, {a:9386}, {a:9421}, {a:9400}. Start them from the story journal (H › Story › Visions of Eternity); a finished chapter can be replayed from the same journal.',
};
const INSIGHT = {
  fr: [
    'Source de connaissance de la nouvelle carte de « Code of Creation » : les Crevasses aux sources des lignes de force, ouverte par le premier chapitre ({a:9292}). Il y en a 7, chacune vaut 1 point de maîtrise.',
    'Le secteur, la carte et le point de passage le plus proche sont donnés ci-dessus (données officielles de la carte) ; le bouton « Voir sur la carte » ouvre la carte de l’appli avec le calque des points de maîtrise.',
    'D’après GuildJen, trois des sept sources sont à l’intérieur de contenus à part : le puzzle de saut de la caverne aux coléoptères (départ [&BDMQAAA=]), le puzzle de saut « Cache de l’Enqueste » (départ [&BCQQAAA=]) et le mini-donjon « From Ruins to Riches » (départ [&BCoQAAA=], parler à Dougal Keane).',
    'La carte est en plusieurs étages : débloquez d’abord les points de passage voisins et suivez les galeries plutôt que d’aller droit vers l’icône.',
  ],
  en: [
    'Insight of the new “Code of Creation” map, Leyspring Hollows, opened by the first chapter ({a:9292}). There are 7, each worth 1 mastery point.',
    'The sector, map and nearest waypoint are shown above (official map data); “Show on the map” opens the app map with the mastery point layer.',
    'According to GuildJen, three of the seven are inside separate content: the Coleopteran Cavern jumping puzzle (start [&BDMQAAA=]), the Inquest Cache jumping puzzle (start [&BCQQAAA=]) and the “From Ruins to Riches” mini-dungeon (Sealed Vault [&BCoQAAA=], talk to Dougal Keane).',
    'The map is layered: unlock the nearby waypoints first and follow the tunnels instead of heading straight for the icon.',
  ],
};
const insight = { steps: INSIGHT, src: [SRC_API, SRC_JEN_MAP] };

export const CUSTOM_GUIDES = {
  9354: {
    steps: {
      fr: ['Méta-succès de l’acte 4 : terminer 25 succès de la catégorie « Visions of Eternity : Code de la création » (1 point de maîtrise, 10 points de succès et une relique).', STORY.fr, 'Les succès de chapitre se font pendant l’histoire : parler à tous vos alliés, trouver les indices et notes cachés (étherlocalisation du voldécume pour les notes de terrain chaks), réussir les épreuves chronométrées, accuser seulement les coupables, deviner le mot de passe du premier coup… Ratés ? Rejouez le chapitre.', 'La catégorie compte 27 succès : vous pouvez en manquer deux.'],
      en: ['Act 4 meta achievement: complete 25 achievements of the “Visions of Eternity: Code of Creation” category (1 mastery point, 10 achievement points and a relic).', STORY.en, 'Chapter achievements are done during the story: talk to all your allies, find the hidden clues and notes (skimmer aetherlocation for the chak field notes), beat the timed trials, accuse only the guilty, guess the password on the first try… Missed one? Replay the chapter.', 'The category has 27 achievements: you can skip two.'],
    },
    src: [SRC_API, SRC_WIKI, SRC_JEN_STORY, SRC_BUS_COC],
  },
  9421: {
    steps: {
      fr: ['Terminer le chapitre 5 de « Code de la création », {a:9421} : « Vous opposer une dernière fois à votre adversaire ».', STORY.fr, 'Combat final : utilisez votre compétence d’ascension dès qu’elle est prête (8 fois pour le succès {a:9371}).'],
      en: ['Finish chapter 5 of “Code of Creation”, {a:9421}: “Make a final stand against your adversary”.', STORY.en, 'Final fight: use your ascension skill whenever it is ready (8 times for the {a:9371} achievement).'],
    },
    src: [SRC_API, SRC_WIKI, SRC_JEN_STORY, SRC_BUS_COC],
  },
  9400: {
    steps: {
      fr: ['Terminer le chapitre 6, épilogue de « Code de la création », {a:9400} : « Clore ce chapitre et trouver un nouveau sens à votre destinée ».', STORY.fr, 'Ensuite, rendez visite à un vieil ami dans votre instance personnelle pour le succès {a:9395}.'],
      en: ['Finish chapter 6, the epilogue of “Code of Creation”, {a:9400}: “Close this chapter and find a renewed sense of purpose”.', STORY.en, 'Afterwards, visit an old friend in your home instance for the {a:9395} achievement.'],
    },
    src: [SRC_API, SRC_WIKI, SRC_JEN_STORY, SRC_BUS_COC],
  },
  9417: {
    steps: {
      fr: ['Méta-succès de la carte : terminer 36 succès de carte des Crevasses aux sources des lignes de force (1 point de maîtrise, 10 points de succès).', 'Les plus rentables : les deux puzzles de saut ({a:9468}, {a:9441}), les aventures ({a:9392}, {a:9465}, en argent puis en or), le mini-donjon « From Ruins to Riches » et les succès du méta-événement de la carte.', 'Les sources de connaissance et les aventures en argent rapportent aussi chacune un point de maîtrise : faites-les en même temps.'],
      en: ['Map meta achievement: complete 36 Leyspring Hollows map achievements (1 mastery point, 10 achievement points).', 'Best value: both jumping puzzles ({a:9468}, {a:9441}), the adventures ({a:9392}, {a:9465}, silver then gold), the “From Ruins to Riches” mini-dungeon and the map meta event achievements.', 'Insights and silver adventures also give one mastery point each: do them along the way.'],
    },
    src: [SRC_API, SRC_JEN_MAP],
  },
  9468: {
    steps: {
      fr: ['Rendez-vous au point [&BDMQAAA=] (« Hidden Burrow » en anglais) et parlez à Narcisse : il vous transforme en cavaleur de cristal (objectif 1).', 'Utilisez la compétence 1 pour entrer dans le terrier, puis progressez de point de contrôle en point de contrôle (objectifs 2 et 3).', 'Au fond de la caverne aux coléoptères, ramassez le cristal des lignes de force étrange (objectif 4) et rapportez-le à Narcisse.', 'Une source de connaissance se trouve aussi dans ce puzzle. Les succès annexes (« Completionist », « Natural-Born Beetle ») demandent le chemin le plus dur vers les coffres, sans téléportation ni point de contrôle.'],
      en: ['Go to Hidden Burrow [&BDMQAAA=] and talk to Narcisse: he turns you into a crystal scuttler (objective 1).', 'Use skill 1 to enter the burrow, then move from checkpoint to checkpoint (objectives 2 and 3).', 'Deep in Coleopteran Cavern, pick up the curious ley crystal (objective 4) for Narcisse.', 'A mastery insight is also inside this puzzle. The side achievements (Completionist, Natural-Born Beetle) require the hardest route to the chests, without teleporting or checkpoints.'],
    },
    src: [SRC_API, SRC_JEN_MAP],
  },
  9441: {
    steps: {
      fr: ['Rendez-vous au point [&BCQQAAA=] (« Attuning Chamber » en anglais) et prenez la carte magnétique sur la console déverrouillée (objectif 1) : elle garde les indices du mot de passe et ouvre le coffre final.', 'Parcourez le puzzle pour trouver les trois couleurs du mot de passe (objectifs 2 à 4). Si vous tombez, la compétence 1 vous ramène en arrière.', 'Déverrouillez la cache de l’Enqueste avec les trois couleurs (objectif 5).', 'Une source de connaissance se trouve aussi dans ce puzzle. Pour « No Teleportation Needed », ne jamais utiliser la compétence 1 ; « Above and Beyond Security » (caché) est dans une zone au-dessus du coffre final.'],
      en: ['Go to Attuning Chamber [&BCQQAAA=] and take the keycard from the unlocked console (objective 1): it stores the password hints and opens the final chest.', 'Climb through the puzzle to find the three passcode colors (objectives 2 to 4). If you fall, skill 1 teleports you back.', 'Unlock the Inquest cache with the three colors (objective 5).', 'A mastery insight is also inside this puzzle. For “No Teleportation Needed”, never use skill 1; “Above and Beyond Security” (hidden) is in an area above the final chest.'],
    },
    src: [SRC_API, SRC_JEN_MAP],
  },
  9465: {
    steps: {
      fr: ['Aventure « Détective par étherlocalisation » : départ au nord du point de passage du Vestibule scellé [&BBYQAAA=].', 'Il faut le voldécume avec l’étherlocalisation (F2), apprise au niveau « Intuition de Castora » de la ligne Adaptation des voldécumes.', 'Ramassez 12 orbes en 2 min 30 pour l’argent (le point de maîtrise), 20 pour l’or. Lancez l’étherlocalisation souvent pour repérer les orbes suivants.'],
      en: ['“Aetherlocation Detective” adventure: start north of Sealed Vestibule Waypoint [&BBYQAAA=].', 'You need the skimmer with aetherlocation (F2), learned with the “Castoran Intuition” tier of the Skimmer Adaptation track.', 'Collect 12 orbs in 2 min 30 s for silver (the mastery point), 20 for gold. Pulse aetherlocation often to spot the next orbs.'],
    },
    src: [SRC_API, SRC_JEN_MAP],
  },
  9392: {
    steps: {
      fr: ['Aventure « Simulateur de serpent » : prenez un déguisement au point [&BCUQAAA=] (« Storage Cellar » en anglais), puis allez au nord jusqu’à la console à côté de l’ingénieur de simulation (« Simulation Engineer »).', 'C’est un jeu du serpent : dirigez-le avec ZQSD/WASD et mangez les nœuds nutritifs blancs pour grandir, sans toucher les murs ni votre queue.', '25 nœuds pour l’argent (le point de maîtrise), 38 pour l’or, en 12 minutes au plus. Le succès caché « The Tail End » (81 nœuds) donne le titre « Longest Serpent ».'],
      en: ['“Serpent Simulator” adventure: pick up a disguise at Storage Cellar [&BCUQAAA=], then head north to the console next to the Simulation Engineer.', 'It is a snake game: steer with WASD and eat the white nutrition nodes to grow, without hitting the walls or your tail.', '25 nodes for silver (the mastery point), 38 for gold, within 12 minutes. The hidden “The Tail End” achievement (81 nodes) grants the “Longest Serpent” title.'],
    },
    src: [SRC_API, SRC_JEN_MAP],
  },
  9391: insight, 9364: insight, 9376: insight, 9406: insight, 9359: insight, 9381: insight, 9436: insight,
};
