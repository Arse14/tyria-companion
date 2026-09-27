// Montures (MNT-01 à MNT-05) — fiches, obtention, coûts, étapes et suivi.
//
//  - Identifiants de montures, apparences par défaut, maîtrises : API officielle (/v2/mounts/types,
//    /v2/mounts/skins, /v2/masteries), noms localisés chargés à l'exécution.
//  - Miniatures officielles : icône d'apparence par défaut (render.guildwars2.com, API) et illustration
//    officielle ArenaNet hébergée par le wiki officiel (wiki.guildwars2.com).
//  - Étapes d'obtention : succès officiels (/v2/achievements) vérifiés le 2026-09-27, suivis avec
//    /v2/account/achievements ; guides du Bus Magique et du wiki officiel.
//  - Coûts en or : estimations indicatives (hors temps de jeu), à vérifier dans les guides liés.

const BUS = 'https://www.lebusmagique.fr/pages/';
const WIKI = 'https://wiki.guildwars2.com/images/';

export const MOUNTS = [
  {
    id: 'raptor', order: 1, exp: 'pof', masteryLine: 14, color: '#d0773a',
    icon: 'https://render.guildwars2.com/file/2F4AAA52F573C5425BFCD7525FB70C9E6DCAD791/1766903.png',
    art: `${WIKI}thumb/0/08/Raptor.png/480px-Raptor.png`,
    wiki: 'Raptor', bus: `${BUS}extension/gw2-pof/maitrises-pof/raptor.html`,
    role: { fr: 'Monture terrestre polyvalente : rapide, robuste et capable de longs sauts horizontaux par-dessus les ravins.', en: 'All-round ground mount: fast, sturdy and able to make long horizontal jumps across canyons.' },
    use: { fr: ['Traverser les ravins et grands écarts horizontaux (maîtrise de saut de canyon).', 'Engager un combat : l’attaque 1 frappe en zone à l’arrivée.', 'Monture de déplacement par défaut sur terrain plat.'], en: ['Crossing canyons and wide horizontal gaps (Canyon Jumping).', 'Opening a fight: skill 1 hits an area on landing.', 'Default travel mount on flat ground.'] },
    how: { fr: 'Offert automatiquement au tout début de l’histoire de Path of Fire (Oasis de cristal).', en: 'Given automatically at the very start of the Path of Fire story (Crystal Oasis).' },
    cost: { gold: 0, note: { fr: 'Gratuit avec Path of Fire.', en: 'Free with Path of Fire.' } },
    steps: { fr: ['Posséder Path of Fire.', 'Lancer le premier chapitre de l’histoire personnelle de PoF à l’Oasis de cristal : le raptor est débloqué pendant la mission.', 'Investir des points de maîtrise du Désert de cristal dans la ligne « Raptor ».', 'Facultatif : collection « Rênes du raptor » (point de maîtrise).'], en: ['Own Path of Fire.', 'Start the first Path of Fire story chapter in Crystal Oasis: the raptor is unlocked during the mission.', 'Spend Crystal Desert mastery points in the “Raptor” line.', 'Optional: “Reins of the Raptor” collection (mastery point).'] },
    ach: [3570],
  },
  {
    id: 'springer', order: 2, exp: 'pof', masteryLine: 17, color: '#6e9c3f',
    icon: 'https://render.guildwars2.com/file/EAD3540691D702A52E617140055725DF41BBBA49/1766899.png',
    art: `${WIKI}thumb/5/5a/Springer_%28concept_art%29.png/480px-Springer_%28concept_art%29.png`,
    wiki: 'Springer', bus: `${BUS}extension/gw2-pof/maitrises-pof/frappesol.html`,
    role: { fr: 'Spécialiste du saut vertical : maintenir la touche de saut pour bondir très haut.', en: 'Vertical jump specialist: hold jump to leap very high.' },
    use: { fr: ['Atteindre les corniches, toits et falaises.', 'Monter rapidement avant de passer au griffon ou à la dracaille.', 'Dernier palier de maîtrise : planer brièvement en fin de saut.'], en: ['Reaching ledges, rooftops and cliffs.', 'Gaining height quickly before switching to griffon or skyscale.', 'Last mastery tier: brief glide at the end of the jump.'] },
    how: { fr: 'Obtenu pendant l’histoire de Path of Fire, dans les Hautes-terres du désert.', en: 'Obtained during the Path of Fire story in the Desert Highlands.' },
    cost: { gold: 0, note: { fr: 'Gratuit avec Path of Fire.', en: 'Free with Path of Fire.' } },
    steps: { fr: ['Poursuivre l’histoire de Path of Fire jusqu’aux Hautes-terres du désert.', 'Le frappesol est débloqué au cours du chapitre correspondant.', 'Monter la ligne de maîtrise « Frappesol ».', 'Facultatif : collection « Randonnée à dos de frappesol ».'], en: ['Progress the Path of Fire story to the Desert Highlands.', 'The springer is unlocked during that chapter.', 'Train the “Springer” mastery line.', 'Optional: “Springer Backpacking” collection.'] },
    ach: [3884],
  },
  {
    id: 'skimmer', order: 3, exp: 'pof', masteryLine: 15, color: '#3f9ec0',
    icon: 'https://render.guildwars2.com/file/BD357CB6A25EEFA961B974B6E980DFB0A396A5A4/1766901.png',
    art: `${WIKI}thumb/d/de/Skimmer.png/480px-Skimmer.png`,
    wiki: 'Skimmer', bus: `${BUS}extension/gw2-pof/maitrises-pof/voldecume.html`,
    role: { fr: 'Survole l’eau, les sables mouvants et les terrains dangereux ; peut plonger sous l’eau avec la maîtrise adéquate.', en: 'Hovers over water, quicksand and hazardous ground; can dive underwater with the right mastery.' },
    use: { fr: ['Traverser lacs, mers et rivières sans nager.', 'Ignorer les sols toxiques ou brûlants.', 'Explorer sous l’eau (dernier palier de sa ligne de maîtrise).'], en: ['Crossing lakes, seas and rivers without swimming.', 'Ignoring toxic or burning ground.', 'Underwater exploration (“Skimming the Depths” mastery).'] },
    how: { fr: 'Obtenu pendant l’histoire de Path of Fire, aux Rives de l’Elon.', en: 'Obtained during the Path of Fire story in the Elon Riverlands.' },
    cost: { gold: 0, note: { fr: 'Gratuit avec Path of Fire.', en: 'Free with Path of Fire.' } },
    steps: { fr: ['Poursuivre l’histoire de Path of Fire jusqu’aux Rives de l’Elon.', 'Le voldécume est débloqué au cours du chapitre correspondant.', 'Monter la ligne de maîtrise « Voldécume » (plongée sous-marine en dernier palier).', 'Facultatif : « Chasse au voldécume », puis la ligne « Adaptation des voldécumes » de Visions of Eternity.'], en: ['Progress the Path of Fire story to the Elon Riverlands.', 'The skimmer is unlocked during that chapter.', 'Train the “Skimmer” mastery line (diving is the last tier).', 'Optional: “Skimmer Search”, then the Visions of Eternity “Skimmer Adaptation” line.'] },
    ach: [3707],
  },
  {
    id: 'jackal', order: 4, exp: 'pof', masteryLine: 18, color: '#c9a24a',
    icon: 'https://render.guildwars2.com/file/01D6BF672FDBC1A22D11CF1090BCAE7A05372B65/1766897.png',
    art: `${WIKI}thumb/7/70/Jackal.png/396px-Jackal.png`,
    wiki: 'Jackal', bus: `${BUS}extension/gw2-pof/maitrises-pof/chacal.html`,
    role: { fr: 'Monture agile : esquive en déplacement et utilisation des portails de sable.', en: 'Agile mount: mobile evades and use of sand portals.' },
    use: { fr: ['Emprunter les portails de sable pour franchir des passages (maîtrise dédiée).', 'Traverser des zones hostiles grâce aux esquives.', 'Une maîtrise ajoute des avantages pour le groupe à l’arrivée.'], en: ['Using sand portals (Shifting Sands) to cross passages.', 'Crossing hostile zones thanks to evades.', '“Bolster Allies” mastery: group boon on landing.'] },
    how: { fr: 'Obtenu pendant l’histoire de Path of Fire, dans la Désolation.', en: 'Obtained during the Path of Fire story in the Desolation.' },
    cost: { gold: 0, note: { fr: 'Gratuit avec Path of Fire.', en: 'Free with Path of Fire.' } },
    steps: { fr: ['Poursuivre l’histoire de Path of Fire jusqu’à la Désolation.', 'Le chacal est débloqué au cours du chapitre correspondant.', 'Monter la ligne de maîtrise « Chacal » (portails de sable).', 'Facultatif : collection « Reconnaissance des chacals ».'], en: ['Progress the Path of Fire story to the Desolation.', 'The jackal is unlocked during that chapter.', 'Train the “Jackal” mastery line (sand portals).', 'Optional: “Jackal Reconnaissance” collection.'] },
    ach: [3871],
  },
  {
    id: 'griffon', order: 5, exp: 'pof', masteryLine: 16, color: '#8f6bd6',
    icon: 'https://render.guildwars2.com/file/0307F624D93C09236934C3CEE63063CD1C96ACAB/1822130.png',
    art: `${WIKI}thumb/1/16/Griffon_%28art%29.png/480px-Griffon_%28art%29.png`,
    wiki: 'Griffon', bus: `${BUS}extension/gw2-pof/maitrises-pof/griffon.html`,
    role: { fr: 'Monture aérienne la plus rapide en piqué : plane, prend de la vitesse en descendant et la reconvertit en altitude.', en: 'The fastest diving flyer: glides, builds speed while diving and converts it back into height.' },
    use: { fr: ['Voyager très vite sur de longues distances en descente.', 'Traverser des cartes entières depuis un point haut.', 'Courses de griffon et vols de précision.'], en: ['Travelling very fast over long distances while descending.', 'Crossing whole maps from a high point.', 'Griffon races and precision flying.'] },
    how: { fr: 'Collection « Ciel ouvert » de Path of Fire : reliques des Lanciers du soleil dans les cinq cartes, puis 250 pièces d’or pour le griffon.', en: 'Path of Fire “Open Skies” collection: Sunspear relics across the five maps, then 250 gold for the griffon.' },
    cost: { gold: 250, note: { fr: '250 po à payer + quelques objets de collection (≈ 5 à 20 po selon le marché).', en: '250 gold fee + a few collection items (≈ 5–20 gold depending on the market).' } },
    steps: { fr: ['Terminer l’histoire de Path of Fire jusqu’au Domaine de Vabbi et posséder raptor, frappesol et voldécume.', 'Faire les collections « Ciel ouvert » des cinq cartes (Oasis de cristal, Hautes-terres du désert, Rives de l’Elon, Désolation, Domaine de Vabbi).', '« Ciel ouvert : sagesse des Lanciers du soleil » et « Ciel ouvert : sanctuaire des Lanciers du soleil » (l’une des étapes demande de payer 250 po).', 'Terminer « Ciel ouvert : des ailes et une prière » au sanctuaire des Lanciers du soleil (Hautes-terres) pour recevoir le griffon.', 'Monter la ligne de maîtrise « Griffon ».'], en: ['Complete the Path of Fire story up to the Domain of Vabbi and own raptor, springer and skimmer.', 'Complete the five “Open Skies” map collections (Crystal Oasis, Desert Highlands, Elon Riverlands, Desolation, Domain of Vabbi).', '“Open Skies: Sunspear Wisdom” and “Open Skies: Sunspear Sanctuary” (one step requires paying 250 gold).', 'Finish “Open Skies: On Wings and a Prayer” at the Sunspear Sanctuary (Highlands) to receive the griffon.', 'Train the “Griffon” mastery line.'] },
    ach: [3634, 3686, 3834, 3856, 3758, 3662, 3736, 3867],
  },
  {
    id: 'roller_beetle', order: 6, exp: 'lw4', masteryLine: 20, color: '#c14b3c',
    icon: 'https://render.guildwars2.com/file/9E4E086CC9EE03D0F196A1FAE30AFF9123A8A0A6/1998894.png',
    art: `${WIKI}thumb/3/3f/Roller_Beetle.png/480px-Roller_Beetle.png`,
    wiki: 'Roller Beetle', bus: `${BUS}extension/s4/acquisition-du-scaraboule/`,
    role: { fr: 'Monture terrestre la plus rapide en ligne droite : accélère en roulant et défonce certains obstacles.', en: 'Fastest ground mount on straights: builds speed while rolling and smashes some obstacles.' },
    use: { fr: ['Longs trajets sur terrain plat ou routes.', 'Briser certains murs et barrières (maîtrise dédiée).', 'Courses de scarabée.'], en: ['Long trips on flat ground or roads.', 'Breaking crystal walls and barriers (“Barrier Smash” mastery).', 'Beetle races.'] },
    how: { fr: 'Monde vivant saison 4, épisode 3 « Longue vie à la liche » (Domaine de Kourna) : trois collections pour Petey.', en: 'Living World Season 4 episode 3 “Long Live the Lich” (Domain of Kourna): three collections for Petey.' },
    cost: { gold: 20, note: { fr: '≈ 10 à 30 po en matériaux et objets achetés aux marchands (+ épisode LW4 si non débloqué).', en: '≈ 10–30 gold in materials and vendor items (+ the LW4 episode if not unlocked).' } },
    steps: { fr: ['Posséder Path of Fire et l’épisode « Longue vie à la liche » (Monde vivant 4).', 'Terminer l’histoire de l’épisode jusqu’au Domaine de Kourna.', 'Collection « Nourriture pour scarabée ».', 'Collection « Jus de scarabée ».', 'Collection « Selle de scarabée » : Petey devient votre scaraboule.', 'Monter la ligne de maîtrise « Scaraboule ».'], en: ['Own Path of Fire and the “Long Live the Lich” episode (Living World 4).', 'Finish the episode story up to the Domain of Kourna.', '“Beetle Feed” collection.', '“Beetle Juice” collection.', '“Beetle Saddle” collection: Petey becomes your roller beetle.', 'Train the “Roller Beetle” mastery line.'] },
    ach: [4270, 4265, 4205],
  },
  {
    id: 'warclaw', order: 7, exp: 'wvw', masteryLine: 43, color: '#7a8a99',
    icon: 'https://render.guildwars2.com/file/3E1C0A4FB27ED0CCAB304A13AAF16AA24F37D606/2109664.png',
    art: `${WIKI}thumb/d/d9/Warclaw.png/361px-Warclaw.png`,
    wiki: 'Warclaw', bus: `${BUS}guides/mcm/razziafelis-en-monde-contre-monde.html`,
    role: { fr: 'Monture de Monde contre Monde : seule monture utilisable en McM ; tire les portes avec sa chaîne et marque les ennemis.', en: 'World vs. World mount: the only mount allowed in WvW; pulls gates with its chain and marks enemies.' },
    use: { fr: ['Tous les déplacements en McM.', 'Sa chaîne tire les portes et abîme les structures.', 'En Janthir Wilds : utilisable en JcE avec la ligne de maîtrise « Razziafelis ».'], en: ['All travel in WvW.', '“Chain Pull” against gates and structures.', 'In Janthir Wilds: usable in PvE with the “Warclaw” mastery line.'] },
    how: { fr: 'Piste de récompenses McM « Razziafelis » : terminer la piste et le succès « Razziafelis de compagnie ».', en: 'WvW “Warclaw” reward track: finish the track and the “Warclaw Companion” achievement.' },
    cost: { gold: 0, note: { fr: 'Aucun or : jouer en McM (la piste se remplit en jouant).', en: 'No gold: play WvW (the track fills while playing).' } },
    steps: { fr: ['Posséder Path of Fire (ou une extension plus récente).', 'Entrer en Monde contre Monde et sélectionner la piste de récompenses « Razziafelis ».', 'Jouer en McM jusqu’à terminer la piste et valider « Razziafelis de compagnie ».', 'Dépenser des points de capacité McM dans la maîtrise du razziafelis (compétences de combat).', 'Janthir Wilds : la ligne de maîtrise « Razziafelis » débloque son usage en JcE.'], en: ['Own Path of Fire (or a newer expansion).', 'Enter World vs. World and select the “Warclaw” reward track.', 'Play WvW until the track and “Warclaw Companion” are complete.', 'Spend WvW ability points in “Warclaw Mastery” (combat skills).', 'Janthir Wilds: the “Warclaw” mastery line unlocks its use in PvE.'] },
    ach: [4642],
  },
  {
    id: 'skyscale', order: 8, exp: 'lw4', masteryLine: 21, color: '#3aa0a8',
    icon: 'https://render.guildwars2.com/file/461C02AE745D07C69EC2FBC1AE10E140D8E3E96B/2140530.png',
    art: `${WIKI}thumb/b/bd/Skyscale.png/480px-Skyscale.png`,
    wiki: 'Skyscale', bus: `${BUS}extension/s4/acquisition-du-dracaille/`,
    role: { fr: 'Vol stationnaire, montée verticale et accroche aux parois : la monture d’exploration aérienne la plus polyvalente.', en: 'Hovering, vertical climbing and wall-clinging: the most versatile aerial exploration mount.' },
    use: { fr: ['Atteindre n’importe quel point en hauteur (vol stationnaire).', 'S’accrocher aux parois puis se relancer (maîtrise dédiée).', 'Réparer les failles célestes (maîtrise dédiée).'], en: ['Reaching any high point (hovering).', 'Clinging to walls and relaunching (“Wall Launch” mastery).', 'Repairing sky rifts (“Rift Repair”).'] },
    how: { fr: 'Deux voies : la longue suite de collections du Monde vivant 4 (épisode « Guerre éternelle », Chute draconique), ou la voie Secrets of the Obscure (Tour du Sorcier) plus courte.', en: 'Two paths: the long Living World 4 collection chain (“War Eternal”, Dragonfall), or the shorter Secrets of the Obscure path (Wizard’s Tower).' },
    cost: { gold: 250, note: { fr: '≈ 150 à 400 po selon la voie et les objets achetés au comptoir (friandises, jouets, matériaux).', en: '≈ 150–400 gold depending on the path and Trading Post items (treats, toys, materials).' } },
    steps: { fr: ['Voie Monde vivant 4 : terminer l’épisode « Guerre éternelle » et ouvrir la Chute draconique.', 'Sauvetage de dracailles → Dracailles pénibles → Élevage de dracailles.', 'Dracaille perdu, Œufs, Écailles, Friandises, Jouets, Remède, Soins, Fièvre de dracaille (une quinzaine de collections).', 'Selle de dracaille puis « Vol de dracaille » : la dracaille est adulte.', 'Voie Secrets of the Obscure : suivre l’histoire jusqu’à la Tour du Sorcier puis les collections « Infusions d’œuf », « Conforts de croissance » et « Matériaux pour selle ».', 'Monter la ligne de maîtrise « Dracaille » (et « Entraînement au vol » dans SotO).'], en: ['Living World 4 path: finish “War Eternal” and open Dragonfall.', 'Saving Skyscales → Troublesome Skyscales → Raising Skyscales.', 'Skyscale Lost, Eggs, Scales, Treats, Toys, Medicine, Care, Skyscale Fever (about fifteen collections).', 'Skyscale Saddle then “Skyscale Flight”: the skyscale is grown.', 'Secrets of the Obscure path: follow the story to the Wizard’s Tower, then “Skyscale Egg Infusions”, “Skyscale Growing Comforts” and “Skyscale Saddle Materials”.', 'Train the “Skyscale” mastery line (and “Flight Training” in SotO).'] },
    ach: [4712, 4675, 4693, 4692, 4666, 4707, 4725, 4733, 4719, 4671, 4667, 4714, 4709, 4668, 4745],
    altAch: [6984, 6993, 7134],
  },
  {
    id: 'turtle', order: 9, exp: 'eod', masteryLine: 30, color: '#4f9a6a',
    icon: 'https://render.guildwars2.com/file/91080E41EE1CEBDBE4056D54F1217835FCF8BCC0/2565493.png',
    art: `${WIKI}thumb/e/e1/Siege_Turtle.png/480px-Siege_Turtle.png`,
    wiki: 'Siege Turtle', bus: `${BUS}extension/gw2-eod/maitrises-eod/maitrises-end-of-dragons-tortue-de-siege.html`,
    role: { fr: 'Monture de combat à deux places : un conducteur et un artilleur, très résistante.', en: 'Two-seat combat mount: a driver and a gunner, very tough.' },
    use: { fr: ['Méta-événements et combats de groupe (canons, bouclier).', 'Transporter un allié.', 'Aventures de tortue de siège (Cantha).'], en: ['Meta-events and group fights (cannons, shield).', 'Carrying an ally.', 'Siege turtle adventures (Cantha).'] },
    how: { fr: 'End of Dragons : après l’histoire, trois collections « Déverrouillage de tortue » puis « Piétinement ».', en: 'End of Dragons: after the story, three “Turtle Unlock” collections then “Stomping Around”.' },
    cost: { gold: 10, note: { fr: '≈ 5 à 20 po en matériaux (+ temps de jeu à Cantha).', en: '≈ 5–20 gold in materials (+ play time in Cantha).' } },
    steps: { fr: ['Posséder End of Dragons et terminer son histoire.', 'Collection « Déverrouillage de tortue : débuts modestes ».', 'Collection « Déverrouillage de tortue : renforcement ».', 'Collection « Déverrouillage de tortue : équipement ».', '« Piétinement » : la tortue de siège est débloquée.', 'Monter la ligne de maîtrise « Tortue ».'], en: ['Own End of Dragons and finish its story.', '“Turtle Unlock: Starting Small” collection.', '“Turtle Unlock: Getting Stronger” collection.', '“Turtle Unlock: Suiting Up” collection.', '“Stomping Around”: the siege turtle is unlocked.', 'Train the “Turtle” mastery line.'] },
    ach: [6408, 6066, 6099, 6176],
  },
];

export const EXPANSIONS = {
  pof: { fr: 'Path of Fire', en: 'Path of Fire' },
  lw4: { fr: 'Monde vivant 4 (+ Path of Fire)', en: 'Living World 4 (+ Path of Fire)' },
  wvw: { fr: 'Monde contre Monde (Path of Fire requis)', en: 'World vs. World (Path of Fire required)' },
  eod: { fr: 'End of Dragons', en: 'End of Dragons' },
};

// Guides communs
export const MOUNT_GUIDES = [
  { fr: 'Comparatif des montures (Bus Magique)', en: 'Mount comparison (Bus Magique)', url: `${BUS}guides/maitrises/comparatif-des-5-montures.html` },
  { fr: '5 astuces pour mieux profiter des montures', en: '5 tips to get more out of mounts', url: `${BUS}guides/maitrises/5-astuces-pour-mieux-profiter-des-montures.html` },
  { fr: 'Galerie des apparences de montures', en: 'Mount skin gallery', url: `${BUS}outils-gw2/galerie-des-montures.html` },
];

export const wikiUrl = (m, lang) => (lang === 'en'
  ? `https://wiki.guildwars2.com/wiki/${encodeURIComponent(m.wiki.replace(/ /g, '_'))}`
  : `https://wiki-fr.guildwars2.com/index.php?search=${encodeURIComponent(m.wiki)}`);
