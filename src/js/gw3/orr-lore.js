// Guild Wars 3 — « Orr à travers les âges » (v0.94) : la chronique d'Orr sur les trois jeux.
// Huit époques, l'essentiel des jeux précédents, les fils rouges, des fiches, la carte en trois époques
// et les questions ouvertes. Trois natures restent toujours distinctes :
//   confirmed  publié par ArenaNet pour Guild Wars 3
//   recall     rappel de l'histoire de Guild Wars et Guild Wars 2 (wikis officiels)
//   theory     question ou hypothèse, jamais présentée comme un fait
// Dates : calendrier mouvelien (AE = après l'Exode), d'après la chronologie du wiki officiel GW2 (relevée le 17/10/2026).

import { img } from './data.js';

const L = (fr, en) => ({ fr, en });
const W1 = (p) => `https://wiki-fr.guildwars.com/wiki/${p}`;
const W2 = (p) => `https://wiki-fr.guildwars2.com/wiki/${p}`;

// ---------------------------------------------------------------- vidéos de lore (v0.95)
// Vidéos de créateurs qui ont donné leur accord, lues dans l'appli (bureau et Android ; en jeu, simple mention).
// Pour en ajouter une : `videos: [{ id: '<identifiant YouTube>', by: '<clé de CREATORS>', title: '…' }]`
// sur une époque (ERAS) ou une fiche (CARDS).
export const CREATORS = {
  atis: { name: 'Historien Atis', url: 'https://www.youtube.com/channel/UC5r2e4w4t33hZegluRdPvEw' }, // accord le 18/10/2026
};

// ---------------------------------------------------------------- les huit époques
export const ERAS = [
  {
    id: 'golden', game: 'gw3', tone: '#3f8a5a', nature: 'confirmed',
    short: L('Âge d’or', 'Golden Age'),
    when: L('Plus de mille ans avant Guild Wars', 'Over a thousand years before Guild Wars'),
    title: L('L’Âge d’or', 'The Golden Age'),
    sub: L('Guild Wars 3 — ce qu’ArenaNet a confirmé', 'Guild Wars 3 — what ArenaNet has confirmed'),
    image: img('b4nxr3xgnqawjjsx1vbb3fj3-farmartboard.full.jpg', 'two-thirds'),
    body: [
      L('Les Dragons anciens dorment profondément et la magie s’épanouit librement : des esprits de la nature, les vaels, peuplent les terres sauvages d’Orr.', 'The Elder Dragons sleep deeply and magic blooms freely: nature spirits, the Vael, inhabit Orr’s magical wilds.'),
      L('Orr est une frontière sauvage et inachevée, dominée par Arah, la cité des dieux. Les humains, arrivés en Tyrie 700 ans plus tôt, y fondent leurs premières colonies ; Cantha, Elona et Ascalon existent déjà.', 'Orr is a wild, unfinished frontier overlooked by Arah, city of the gods. Humans, who reached Tyria 700 years earlier, found their first settlements there; Cantha, Elona and Ascalon already exist.'),
      L('L’Ordre des vaels, plus ancienne guilde d’Orr, protège les esprits avec l’aval de Melandru et de Dwayna, grâce aux signets, premier accès des mortels à la magie. Face à lui, les Maîtres-Bâtisseurs veulent capturer cette magie pour « le progrès ».', 'The Order of the Vael, Orr’s oldest guild, protects the spirits with Melandru’s and Dwayna’s blessing, using signets, mortals’ first access to magic. Against it, the Mavenwrights want to harness that magic for “progress”.'),
      L('Les Kodans se sont installés au nord-ouest d’Orr, les Asuras ont fondé Rata Pten en surface. ArenaNet annonce que le jeu éclairera l’Exode des dieux et d’autres mystères des jeux suivants.', 'The Kodan settled north-west Orr, the Asura founded Rata Pten on the surface. ArenaNet says the game will shed light on the Exodus of the gods and other mysteries of the later games.'),
    ],
    cards: ['arah', 'wardens-watch', 'vaelwardens', 'ricken', 'six-gods'],
    links: [['https://www.guildwars3.com/en/news/guild-wars-3-stepping-into-ancient-orr', L('Stepping into Ancient Orr', 'Stepping into Ancient Orr')], ['#/gw3-lore', L('Lore officiel', 'Official lore')], ['#/gw3-known', L('Registre « Monde et histoire »', '“World & story” register')]],
  },
  {
    id: 'exodus', game: 'gw1', tone: '#b08a3e', nature: 'recall',
    short: L('Exode', 'Exodus'),
    when: L('205 av. E. → 0 AE', '205 BE → 0 AE'),
    title: L('Le don de la magie et l’Exode', 'The gift of magic and the Exodus'),
    sub: L('Guild Wars — ce que le premier jeu raconte des origines', 'Guild Wars — what the first game tells of the origins'),
    image: 'orr-gw1-abaddon', fit: 'contain',
    body: [
      L('Selon le calendrier des premiers jeux, les humains débarquent à Orr, à Istan et dans le sud d’Elona vers 205 av. E. Sous le roi Doric, ils bâtissent un empire autour d’Arah, la cité que les Six Dieux ont élevée au-dessus d’une rivière souterraine.', 'In the earlier games’ calendar, humans land in Orr, Istan and southern Elona around 205 BE. Under King Doric they build an empire around Arah, the city the Six Gods raised above an underground river.'),
      L('En 1 av. E., Abaddon, dieu des secrets et de l’eau, offre la magie à toutes les races de Tyrie. Les guerres qui suivent sont si violentes que les autres dieux reprennent cette magie et la scellent dans la Pierre de sang, avec le sang de Doric.', 'In 1 BE Abaddon, god of secrets and water, gives magic to all of Tyria’s races. The wars that follow are so violent that the other gods take the magic back and seal it in the Bloodstone, with Doric’s blood.'),
      L('Abaddon se rebelle ; vaincu, il est emprisonné dans le Royaume des Tourments et son temple sombre sous les flots. Puis les dieux quittent la Tyrie depuis Arah : c’est l’Exode, l’an 0 du calendrier (AE, « après l’Exode »).', 'Abaddon rebels; defeated, he is imprisoned in the Realm of Torment and his temple sinks beneath the waves. The gods then leave Tyria from Arah: this is the Exodus, year 0 of the calendar (AE, “after Exodus”).'),
      L('Point d’attention : ArenaNet place les premières colonies humaines de Guild Wars 3 700 ans après l’arrivée des humains, avant le don de la magie. Pourtant l’article « Discover Warden’s Watch » (15 octobre 2026) garde bien 205 av. E. pour l’arrivée de l’humanité à Orr : les « 700 ans » restent à expliquer.', 'Note: ArenaNet places Guild Wars 3’s first human settlements 700 years after humans arrived, before magic was given. Yet the “Discover Warden’s Watch” article (October 15, 2026) keeps 205 BE for humanity’s arrival in Orr: the “700 years” remain to be explained.'),
    ],
    cards: ['six-gods', 'abaddon', 'doric', 'arah'],
    videos: [{ id: '5w2CWsG5PEU', by: 'atis', title: 'History of Tyria #5 : The Exodus' }],
    links: [[W1('Abaddon'), L('Abaddon sur le wiki Guild Wars', 'Abaddon on the Guild Wars wiki')]],
  },
  {
    id: 'kingdom', game: 'gw1', tone: '#8a6b3a', nature: 'recall',
    short: L('Royaume', 'Kingdom'),
    when: L('0 → 1070 AE', '0 → 1070 AE'),
    title: L('Le royaume d’Orr', 'The kingdom of Orr'),
    sub: L('Guild Wars — mille ans de royaumes humains', 'Guild Wars — a thousand years of human kingdoms'),
    image: null,
    body: [
      L('Après l’Exode, les Orriens deviennent les gardiens d’Arah, devenue la cité sainte des humains. L’empire de Doric se divise en trois royaumes : Ascalon au nord, Kryte à l’ouest et Orr, indépendant dès 2 AE.', 'After the Exodus the Orrians become the keepers of Arah, now the humans’ holy city. Doric’s empire splits into three kingdoms: Ascalon in the north, Kryta in the west and Orr, independent from 2 AE.'),
      L('Les Pierres de sang, éclats de la magie scellée, attisent les convoitises. À partir de 100 AE, trois grandes guerres entre guildes et royaumes humains se succèdent : ce sont elles qui donnent leur nom à la licence, Guild Wars.', 'The Bloodstones, shards of the sealed magic, stir up greed. From 100 AE, three great wars between human guilds and kingdoms follow one another: they give the franchise its name, Guild Wars.'),
      L('La troisième guerre des guildes commence en 1013 AE en Ascalon. Orr y envoie une grande partie de son armée hors de ses frontières, ce qui la laisse sans défense le jour où les Charrs attaquent.', 'The Third Guild War starts in 1013 AE in Ascalon. Orr sends much of its army abroad, which leaves it defenceless on the day the Charr strike.'),
    ],
    cards: ['arah', 'doric'],
    videos: [{ id: 'sS_Ez5J6byA', by: 'atis', title: 'History of Tyria #12 : Ascalon, Orr & Kryta' }],
    links: [[W1('Orr'), L('Orr sur le wiki Guild Wars', 'Orr on the Guild Wars wiki')]],
  },
  {
    id: 'cataclysm', game: 'gw1', tone: '#a8431f', nature: 'recall',
    short: L('Fournaise et Cataclysme', 'Searing and Cataclysm'),
    when: L('1070 → 1072 AE — Guild Wars Prophecies', '1070 → 1072 AE — Guild Wars Prophecies'),
    title: L('La Fournaise et le Cataclysme', 'The Searing and the Cataclysm'),
    sub: L('Guild Wars Prophecies — la fin d’Orr', 'Guild Wars Prophecies — the end of Orr'),
    image: 'orr-gw1-khilbron', fit: 'contain',
    body: [
      L('En 1070 AE, les Charrs envahissent Ascalon et déclenchent la Fournaise : leurs chamans, au nom des Titans qu’ils vénèrent, font pleuvoir des cristaux de feu sur tout le royaume. Les villes tombent en ruine, la terre devient stérile et le Grand Mur du Nord ne protège plus rien. C’est le début de Guild Wars Prophecies.', 'In 1070 AE the Charr invade Ascalon and unleash the Searing: in the name of the Titans they worship, their shamans rain burning crystals over the whole kingdom. Cities fall to ruin, the land turns barren and the Great Northern Wall no longer protects anything. This is where Guild Wars Prophecies begins.'),
      L('La Fournaise ouvre aux Charrs la route du sud : ils traversent Ascalon en direction d’Orr et d’Arah. C’est cette marche qui pousse Orr à la décision désespérée de l’année suivante. La fiche « La Fournaise » raconte l’événement en détail.', 'The Searing opens the road south to the Charr: they cross Ascalon towards Orr and Arah. This march is what drives Orr to its desperate choice the following year. The “The Searing” profile tells the event in detail.'),
      L('En 1071 AE, les Charrs marchent sur Orr. Pour sauver le royaume, le vizir Khilbron lit un parchemin interdit : le Cataclysme engloutit Orr tout entier sous la mer. Les Orriens partis à l’étranger survivent et doivent trouver une nouvelle patrie.', 'In 1071 AE the Charr march on Orr. To save the realm, Vizier Khilbron reads a forbidden scroll: the Cataclysm sinks all of Orr beneath the sea. The Orrians abroad survive and must find a new homeland.'),
      L('Khilbron, maudit, revient sous la forme de la Liche. Il se sert du héros de Prophecies et de la prophétie des Chercheurs de Flammes pour tenter d’ouvrir la Porte de Komalie, à la Bouche d’Abaddon, en 1072 AE ; le héros finit par le vaincre.', 'Khilbron, cursed, returns as the Lich. He uses the Prophecies hero and the Flameseekers’ prophecy to try to open the Door of Komalie at Abaddon’s Mouth in 1072 AE; the hero eventually defeats him.'),
      L('Dans Guild Wars, Orr n’est jamais explorable : on ne la connaît que par ses ruines englouties, ses survivants dispersés et l’ombre de la Liche.', 'In Guild Wars, Orr is never explorable: it is known only through its sunken ruins, scattered survivors and the Lich’s shadow.'),
    ],
    cards: ['searing', 'khilbron', 'abaddons-mouth', 'arah'],
    links: [['#/gw1-map', L('Carte Guild Wars', 'Guild Wars map')], [W1('Orr'), L('Orr sur le wiki Guild Wars', 'Orr on the Guild Wars wiki')]],
  },
  {
    id: 'gw1', game: 'gw1', tone: '#7a4a8a', nature: 'recall',
    short: L('Suite de Guild Wars', 'Rest of Guild Wars'),
    when: L('1072 → 1080 AE — Factions, Nightfall, Eye of the North', '1072 → 1080 AE — Factions, Nightfall, Eye of the North'),
    title: L('Cantha, Elona et le Nord', 'Cantha, Elona and the North'),
    sub: L('Guild Wars — trois campagnes qui préparent Guild Wars 2', 'Guild Wars — three campaigns that set up Guild Wars 2'),
    image: 'orr-gw1-abaddon_gate', fit: 'contain',
    body: [
      L('Factions (1072 AE) se passe à Cantha, l’empire du Dragon, face à Shiro Tagachi, le garde du corps qui avait assassiné son empereur. Nightfall (1075 AE) mène en Elona, où Abaddon tente de s’échapper du Royaume des Tourments.', 'Factions (1072 AE) is set in Cantha, the Dragon Empire, against Shiro Tagachi, the bodyguard who had murdered his emperor. Nightfall (1075 AE) leads to Elona, where Abaddon tries to escape the Realm of Torment.'),
      L('À la fin de Nightfall, Abaddon meurt et l’Elonienne Kormir prend sa place parmi les dieux : elle devient la déesse de la Vérité, sixième des Six Dieux humains.', 'At the end of Nightfall Abaddon dies and the Elonian Kormir takes his place among the gods: she becomes the goddess of Truth, the sixth of the Six Human Gods.'),
      L('Eye of the North (vers 1078 AE) annonce Guild Wars 2 : les Destructeurs, créatures de Primordus, remontent des profondeurs. Les Asuras sont chassés vers la surface et s’allient aux Norns, aux Charrs et aux Nains contre le Grand Destructeur.', 'Eye of the North (around 1078 AE) sets up Guild Wars 2: the Destroyers, Primordus’ creatures, rise from the depths. The Asura are driven to the surface and ally with the Norn, the Charr and the Dwarves against the Great Destroyer.'),
    ],
    cards: ['abaddon', 'kormir', 'six-gods'],
    links: [['#/gw1-start', L('Bien débuter sur Guild Wars', 'Getting started in Guild Wars')], ['#/gw1-grimoire', L('Grimoire Guild Wars', 'Guild Wars skill book')]],
  },
  {
    id: 'dragons', game: 'gw2', tone: '#3e5f8a', nature: 'recall',
    short: L('Éveil des Dragons', 'Dragons rise'),
    when: L('1120 → 1219 AE', '1120 → 1219 AE'),
    title: L('L’éveil des Dragons anciens', 'The Elder Dragons awaken'),
    sub: L('Entre les deux jeux — le monde de Guild Wars 2 se met en place', 'Between the two games — the world of Guild Wars 2 takes shape'),
    image: 'orr-gw2-zhaitan', fit: 'contain',
    body: [
      L('Primordus s’éveille en 1120 AE et pousse les dernières races souterraines vers la surface. Jormag suit en 1165 AE dans les Cimefroides, chassant les Norns vers le sud.', 'Primordus awakens in 1120 AE and drives the last underground races to the surface. Jormag follows in 1165 AE in the Shiverpeaks, pushing the Norn south.'),
      L('En 1219 AE, Zhaitan, le Dragon ancien de la mort, s’éveille sous Orr et soulève le royaume englouti hors des flots. Le grand tsunami qui en résulte noie l’Arche du Lion, l’ancienne capitale de Kryte.', 'In 1219 AE Zhaitan, the Elder Dragon of death, awakens beneath Orr and raises the sunken kingdom from the sea. The great tsunami that follows floods Lion’s Arch, Kryta’s old capital.'),
      L('Les morts d’Orr se relèvent : ce sont les Revenants, l’armée de Zhaitan. Pendant un siècle, ils ravagent les côtes de Kryte, tandis que des descendants d’Orriens vivent en minorité à la Promesse du Divin.', 'Orr’s dead rise again: these are the Risen, Zhaitan’s army. For a century they raid Kryta’s coasts, while descendants of Orrians live as a minority in Divinity’s Reach.'),
    ],
    cards: ['zhaitan', 'arah'],
    links: [[W2('Zhaitan'), L('Zhaitan sur le wiki Guild Wars 2', 'Zhaitan on the Guild Wars 2 wiki')]],
  },
  {
    id: 'pact', game: 'gw2', tone: '#2f7f8a', nature: 'recall',
    short: L('Guerre contre Zhaitan', 'War on Zhaitan'),
    when: L('1325 → 1326 AE — Guild Wars 2', '1325 → 1326 AE — Guild Wars 2'),
    title: L('La guerre contre Zhaitan', 'The war against Zhaitan'),
    sub: L('Guild Wars 2 — l’histoire personnelle', 'Guild Wars 2 — the personal story'),
    image: 'orr-gw2-cursed_shore',
    body: [
      L('En 1325 AE, l’armée de Zhaitan attaque l’île de la Griffe, au large de l’Arche du Lion. Le sylvari Trahearne, qui étudie Orr depuis des années, rassemble les trois grands ordres (la Veille, le Prieuré de Durmand et l’Ordre des Soupirs) dans le Pacte.', 'In 1325 AE Zhaitan’s army attacks Claw Island, off Lion’s Arch. The sylvari Trahearne, who has studied Orr for years, unites the three great orders (the Vigil, the Durmand Priory and the Order of Whispers) into the Pact.'),
      L('Le Pacte débarque à Orr : le Détroit de la Dévastation, le Saut de Malchor et le Rivage maudit sont ses trois cartes de reconquête. Il libère les anciens rois d’Orr que Zhaitan avait asservis et purifie les Eaux artésiennes, source de l’eau et de la magie du pays.', 'The Pact lands in Orr: Straits of Devastation, Malchor’s Leap and Cursed Shore are its three reconquest maps. It frees the old kings of Orr that Zhaitan had enslaved and cleanses the Artesian Waters, the source of the land’s water and magic.'),
      L('En 1326 AE, le Commandant du Pacte et Trahearne abattent Zhaitan dans le ciel d’Arah. Le Commandant est proclamé champion d’Orr.', 'In 1326 AE the Pact Commander and Trahearne bring Zhaitan down in the skies above Arah. The Commander is proclaimed Champion of Orr.'),
    ],
    cards: ['trahearne', 'zhaitan', 'cursed-shore', 'claw-island', 'arah'],
    links: [['#/map', L('Carte Guild Wars 2', 'Guild Wars 2 map')], [W2('Orr'), L('Orr sur le wiki Guild Wars 2', 'Orr on the Guild Wars 2 wiki')]],
  },
  {
    id: 'healing', game: 'gw2', tone: '#4f8a7a', nature: 'mixed',
    short: L('Orr guérit', 'Orr heals'),
    when: L('1326 AE → aujourd’hui', '1326 AE → today'),
    title: L('Orr guérit', 'Orr heals'),
    sub: L('Guild Wars 2 et ses extensions — et le pont vers Guild Wars 3', 'Guild Wars 2 and its expansions — and the bridge to Guild Wars 3'),
    image: 'orr-gw2-siren',
    body: [
      L('Après Zhaitan, Orr reste un pays détrempé et ruiné, mais sa purification avance. Le Dragon de la jungle Mordremoth s’éveille en 1327 AE ; dans Heart of Thorns, Trahearne, corrompu par lui, meurt de la main du Commandant.', 'After Zhaitan, Orr remains a waterlogged ruin, but its cleansing goes on. The jungle dragon Mordremoth awakens in 1327 AE; in Heart of Thorns, Trahearne, corrupted by him, dies by the Commander’s hand.'),
      L('À la fin de la saison 3 du Monde vivant, le Mouillage de la Sirène s’ouvre sur la côte d’Orr : fantômes orriens, sylvaris et autres y restaurent les reliquaires des dieux. Balthazar, revenu en Tyrie, y cherche son reliquaire et celui d’Abaddon.', 'At the end of Living World Season 3, Siren’s Landing opens on Orr’s coast: Orrian ghosts, sylvari and others restore the gods’ reliquaries there. Balthazar, back in Tyria, seeks his own reliquary and Abaddon’s.'),
      L('Dans Path of Fire (1330 AE), Balthazar mène sa guerre dans le désert de Cristal pour tuer les Dragons ; le Commandant l’arrête.', 'In Path of Fire (1330 AE), Balthazar wages war in the Crystal Desert to kill the Dragons; the Commander stops him.'),
      L('Confirmé par ArenaNet : Guild Wars 2 recevra une nouvelle zone d’Orr qui « fait le lien » avec Guild Wars 3, en plus de mises à jour de confort et d’une nouvelle carte de Monde contre Monde.', 'Confirmed by ArenaNet: Guild Wars 2 will get a new Orr zone that “bridges” to Guild Wars 3, alongside quality-of-life updates and a new World versus World map.'),
    ],
    cards: ['sirens-landing', 'balthazar', 'trahearne'],
    links: [[W2('Mouillage_de_la_Sirène'), L('Le Mouillage de la Sirène sur le wiki', 'Siren’s Landing on the wiki')]],
  },
];

// ---------------------------------------------------------------- l'essentiel avant GW3
export const PRIMERS = [
  { game: 'gw1', title: L('Guild Wars Prophecies', 'Guild Wars Prophecies'), camp: 'prophecies', when: L('2005 · 1070 → 1072 AE', '2005 · 1070 → 1072 AE'), era: 'cataclysm',
    text: L('Ascalon tombe sous la Fournaise des Charrs, et le héros fuit vers Kryte, où le Manteau blanc sert en secret les Mursaats. Devenu l’Élu des Chercheurs de Flammes, il est manipulé par la Liche, l’ancien vizir d’Orr. La campagne se termine dans l’Anneau de Feu, à la Bouche d’Abaddon, où la Liche est vaincue.',
      'Ascalon falls to the Charr’s Searing and the hero flees to Kryta, where the White Mantle secretly serves the Mursaat. Chosen by the Flameseekers, the hero is manipulated by the Lich, Orr’s former vizier. The campaign ends in the Ring of Fire, at Abaddon’s Mouth, where the Lich is defeated.') },
  { game: 'gw1', title: L('Guild Wars Factions', 'Guild Wars Factions'), camp: 'factions', when: L('2006 · 1072 AE', '2006 · 1072 AE'), era: 'gw1',
    text: L('À Cantha, l’assassin Shiro Tagachi revient d’entre les morts pour se venger de l’empire. Les Kurzicks et les Luxons, rivaux depuis que le Vent de jade a pétrifié forêt et mer, doivent s’entendre pour l’arrêter. Le lien avec Orr est faible, mais la campagne fixe l’histoire de Cantha que reprendra End of Dragons.',
      'In Cantha the assassin Shiro Tagachi returns from the dead to take revenge on the empire. The Kurzicks and Luxons, rivals since the Jade Wind petrified forest and sea, must work together to stop him. The link to Orr is slim, but the campaign sets the Canthan history that End of Dragons picks up.') },
  { game: 'gw1', title: L('Guild Wars Nightfall', 'Guild Wars Nightfall'), camp: 'nightfall', when: L('2006 · 1075 AE', '2006 · 1075 AE'), era: 'gw1',
    text: L('En Elona, les Lanciers du soleil affrontent Varesh Ossa, qui veut faire tomber la Nuit pour libérer Abaddon. Le héros entre dans le Royaume des Tourments ; Abaddon meurt et Kormir devient déesse. C’est la campagne qui explique le mieux les dieux humains, au cœur de Guild Wars 3.',
      'In Elona the Sunspears fight Varesh Ossa, who wants to bring about Nightfall and free Abaddon. The hero enters the Realm of Torment; Abaddon dies and Kormir becomes a goddess. It is the campaign that best explains the human gods, central to Guild Wars 3.') },
  { game: 'gw1', title: L('Eye of the North', 'Eye of the North'), camp: 'eotn', when: L('2007 · vers 1078 AE', '2007 · around 1078 AE'), era: 'gw1',
    text: L('Les Destructeurs surgissent du sol et l’on découvre les Asuras, les Norns et le Grand Destructeur, champion de Primordus. Les Nains se sacrifient pour l’arrêter. La campagne présente les peuples jouables de Guild Wars 2 et annonce les Dragons anciens.',
      'The Destroyers burst from the ground and we meet the Asura, the Norn and the Great Destroyer, Primordus’ champion. The Dwarves sacrifice themselves to stop it. The campaign introduces Guild Wars 2’s playable peoples and heralds the Elder Dragons.') },
  { game: 'gw2', title: L('Guild Wars 2 : l’histoire personnelle', 'Guild Wars 2: the personal story'), camp: 'gw2-story', when: L('2012 · 1325 → 1326 AE', '2012 · 1325 → 1326 AE'), era: 'pact',
    text: L('Le héros, devenu Commandant, rejoint le Pacte formé par Trahearne contre Zhaitan, qui a soulevé Orr un siècle plus tôt. L’histoire mène pas à pas à Orr puis à Arah, où le Dragon tombe. C’est la grande histoire d’Orr dans Guild Wars 2.',
      'The hero, now Commander, joins the Pact formed by Trahearne against Zhaitan, who raised Orr a century earlier. The story leads step by step to Orr and then Arah, where the Dragon falls. It is Guild Wars 2’s great Orr story.') },
  { game: 'gw2', title: L('Heart of Thorns', 'Heart of Thorns'), when: L('2015 · 1327 → 1328 AE', '2015 · 1327 → 1328 AE'), era: 'healing',
    text: L('Le Dragon de la jungle Mordremoth abat la flotte du Pacte au-dessus de la Jungle de Maguuma. Trahearne, corrompu, meurt ; le Commandant prend sa place à la tête du Pacte. On y apprend que les sylvaris sont liés à Mordremoth.',
      'The jungle dragon Mordremoth downs the Pact fleet over the Maguuma Jungle. Trahearne, corrupted, dies; the Commander takes his place at the head of the Pact. We learn that the sylvari are tied to Mordremoth.') },
  { game: 'gw2', title: L('Path of Fire', 'Path of Fire'), when: L('2017 · 1330 AE', '2017 · 1330 AE'), era: 'healing',
    text: L('Balthazar, dieu de la guerre, revient en Tyrie pour tuer les Dragons et prendre leur magie, au risque de détruire le monde. Le Commandant l’affronte dans le désert de Cristal et en Elona. Cette extension montre les dieux humains de près, comme Guild Wars 3.',
      'Balthazar, god of war, returns to Tyria to kill the Dragons and take their magic, at the risk of destroying the world. The Commander faces him in the Crystal Desert and Elona. This expansion shows the human gods up close, as Guild Wars 3 does.') },
  { game: 'gw2', title: L('Après Path of Fire', 'After Path of Fire'), when: L('2019 → 2026', '2019 → 2026'), era: 'healing',
    text: L('La saga des Givrenfants (Jormag et Primordus), End of Dragons (retour à Cantha), Secrets of the Obscure et Janthir Wilds referment le cycle des Dragons et ouvrent celui des dieux et de la magie. La nouvelle zone d’Orr annoncée fera le lien avec Guild Wars 3.',
      'The Icebrood Saga (Jormag and Primordus), End of Dragons (back to Cantha), Secrets of the Obscure and Janthir Wilds close the Dragon cycle and open one about gods and magic. The announced new Orr zone will bridge to Guild Wars 3.') },
];

// ---------------------------------------------------------------- les campagnes, jeu par jeu (v0.95)
// Une présentation par campagne de Guild Wars, puis par grande partie de Guild Wars 2 (`game`, `tab` = libellé court) : l'époque, les enjeux, le lien avec Orr et Guild Wars 3,
// et les vidéos d'Historien Atis. Dates : chronologie du wiki officiel GW2 (relevée le 18/10/2026).
const V = (id, title) => ({ id, by: 'atis', title });
export const CAMPAIGNS = [
  {
    id: 'prophecies', tone: '#a8431f', released: '2005', era: 'cataclysm', image: 'orr-gw1-lich', fit: 'contain',
    title: L('Guild Wars Prophecies', 'Guild Wars Prophecies'),
    when: L('1070 → 1072 AE', '1070 → 1072 AE'),
    where: L('Ascalon, Kryte, les Cimefroides, le désert de Cristal, l’Anneau de Feu', 'Ascalon, Kryta, the Shiverpeaks, the Crystal Desert, the Ring of Fire'),
    tagline: L('La chute d’Ascalon et la prophétie des Chercheurs de flammes', 'The fall of Ascalon and the Flameseeker Prophecies'),
    era_txt: [
      L('Ascalon, royaume humain du nord, tient depuis des générations la frontière face aux Charrs derrière le Grand Mur du Nord. Le héros y fait ses premières armes, dans un pays encore verdoyant.', 'Ascalon, the northern human kingdom, has held the border against the Charr behind the Great Northern Wall for generations. The hero starts out there, in a land that is still green.'),
      L('En 1070 AE, les chamans charrs, qui vénèrent les Titans, déclenchent la Fournaise : une pluie de cristaux de feu ravage Ascalon. L’année suivante, en 1071 AE, le Cataclysme engloutit Orr. Deux ans plus tard, le prince Rurik conduit les réfugiés ascaloniens à travers les Cimefroides jusqu’en Kryte.', 'In 1070 AE the Charr shamans, who worship the Titans, unleash the Searing: a rain of fiery crystals ravages Ascalon. The next year, in 1071 AE, the Cataclysm sinks Orr. Two years later Prince Rurik leads the Ascalonian refugees across the Shiverpeaks to Kryta.'),
      L('En Kryte, le Manteau blanc protège le pays mais livre des « Élus » en sacrifice aux Invisibles, qui sont en réalité les Mursaats. Le dragon Glint a écrit les Prophéties des Chercheurs de flammes ; le héros, guidé par le vizir Khilbron, s’élève dans le désert de Cristal et peut enfin voir les Mursaats.', 'In Kryta the White Mantle protects the land but hands “Chosen” over as sacrifices to the Unseen, who are in fact the Mursaat. The dragon Glint wrote the Flameseeker Prophecies; guided by Vizier Khilbron, the hero ascends in the Crystal Desert and can finally see the Mursaat.'),
      L('Khilbron se révèle : c’est la Liche, qui veut ouvrir la Porte de Komalie et commander aux Titans, serviteurs d’Abaddon. Le héros le poursuit jusqu’à l’Anneau de Feu et l’abat à la Bouche d’Abaddon en 1072 AE ; les Mursaats sont presque anéantis.', 'Khilbron reveals himself: he is the Lich, who wants to open the Door of Komalie and command the Titans, Abaddon’s servants. The hero chases him to the Ring of Fire and kills him at Abaddon’s Mouth in 1072 AE; the Mursaat are nearly wiped out.'),
    ],
    stakes: [
      L('Survivre : Ascalon est en ruines et son peuple doit fuir ou résister aux Charrs.', 'Survival: Ascalon lies in ruins and its people must flee or hold out against the Charr.'),
      L('La vérité : le Manteau blanc que la Kryte croit protecteur sert des maîtres cachés.', 'The truth: the White Mantle that Kryta trusts serves hidden masters.'),
      L('La prophétie : qui se sert du héros ? La Liche l’utilise pour libérer les Titans.', 'The prophecy: who is using the hero? The Lich uses them to free the Titans.'),
    ],
    orr: L('La Liche est Khilbron, le vizir d’Orr dont le parchemin a provoqué le Cataclysme. Les Titans servent Abaddon, le dieu dont le temple a sombré sous les flots lors de l’Exode : la campagne relie directement les deux grandes tragédies d’Orr.', 'The Lich is Khilbron, the vizier of Orr whose scroll caused the Cataclysm. The Titans serve Abaddon, the god whose temple sank beneath the waves at the Exodus: the campaign ties Orr’s two great tragedies together.'),
    cards: ['searing', 'khilbron', 'abaddons-mouth', 'abaddon'],
    videos: [V('cAw8h4v41AM', 'History of Tyria #17 : The refugees of Ascalon'), V('i2O0_cly9tU', 'History of Tyria #18 : The Flameseeker — part 1'), V('vbDY_mynv2s', 'History of Tyria #18 : The Flameseeker — part 2')],
  },
  {
    id: 'factions', tone: '#2f7f6a', released: '2006', era: 'gw1', image: 'orr-gw1-shiro', fit: 'contain',
    title: L('Guild Wars Factions', 'Guild Wars Factions'),
    when: L('1072 AE', '1072 AE'),
    where: L('Cantha : l’île de Shing Jea, la cité de Kaineng, la forêt d’Echovald, la mer de Jade', 'Cantha: Shing Jea Island, Kaineng City, the Echovald Forest, the Jade Sea'),
    tagline: L('Le retour de Shiro et la guerre des Kurzicks et des Luxons', 'Shiro’s return and the Kurzick–Luxon war'),
    era_txt: [
      L('Cantha est l’empire du Dragon, au sud de la Tyrie, gouverné par l’empereur Kisu. En 872 AE, Shiro Tagachi, garde du corps de l’empereur Angsiyan, l’a assassiné au temple des Moissons. Tué à son tour par saint Viktor, Archemorus et Vizu, il a poussé un cri de mort, le Vent de jade.', 'Cantha is the Dragon Empire, south of Tyria, ruled by Emperor Kisu. In 872 AE Shiro Tagachi, Emperor Angsiyan’s bodyguard, murdered him at the Harvest Temple. Slain in turn by Saint Viktor, Archemorus and Vizu, he let out a death cry, the Jade Wind.'),
      L('Le Vent de jade a changé la forêt d’Echovald en pierre et la mer en jade solide. Deux peuples en sont nés : les Kurzicks, maisons pieuses de la forêt pétrifiée, et les Luxons, clans fiers de la mer de Jade. Ils se font la guerre depuis deux siècles.', 'The Jade Wind turned the Echovald Forest to stone and the sea into solid jade. Two peoples came of it: the Kurzicks, devout houses of the petrified forest, and the Luxons, proud clans of the Jade Sea. They have been at war for two centuries.'),
      L('En 1072 AE, une peste, l’Affliction, transforme les habitants de Kaineng en Affligés. Le héros, élève de maître Togo à Shing Jea, découvre que Shiro en est la source et qu’il a été trompé pour l’aider à revenir d’entre les morts.', 'In 1072 AE a plague, the Affliction, turns Kaineng’s people into the Afflicted. The hero, Master Togo’s pupil on Shing Jea, discovers that Shiro is behind it and that they were tricked into helping him return from the dead.'),
      L('Pour l’arrêter, il faut gagner l’appui des Kurzicks et des Luxons, puis affronter Shiro dans le Sanctuaire impérial. Maître Togo tombe en chemin ; Shiro est vaincu.', 'To stop him, the hero must win over the Kurzicks and the Luxons, then face Shiro in the Imperial Sanctum. Master Togo falls along the way; Shiro is defeated.'),
    ],
    stakes: [
      L('Sauver l’empire : l’Affliction et Shiro menacent l’empereur et tout Cantha.', 'Save the empire: the Affliction and Shiro threaten the emperor and all of Cantha.'),
      L('Unir des ennemis : Kurzicks et Luxons doivent cesser de se battre assez longtemps pour aider.', 'Unite enemies: Kurzicks and Luxons must stop fighting long enough to help.'),
      L('Choisir son camp : en jeu, la rivalité des deux factions continue en joueur contre joueur.', 'Pick a side: in game, the rivalry of the two factions goes on in player versus player.'),
    ],
    orr: L('Factions ne passe pas par Orr. Mais Cantha existe déjà à l’Âge d’or de Guild Wars 3, et End of Dragons revient à Cantha deux siècles plus tard, avec les traces du Vent de jade et de Shiro.', 'Factions does not go through Orr. But Cantha already exists in Guild Wars 3’s Golden Age, and End of Dragons returns to Cantha two centuries later, with traces of the Jade Wind and Shiro.'),
    cards: [],
    videos: [V('MFdw8YLYgyo', 'L’histoire de Guild Wars Factions — Le retour de Shiro — partie 1'), V('tzy6GxKglQQ', 'L’histoire de Guild Wars Factions — Le retour de Shiro — partie 2'), V('J6CmsPs16lQ', 'L’histoire de Guild Wars Factions — Le retour de Shiro — partie 3')],
  },
  {
    id: 'nightfall', tone: '#b07a2e', released: '2006', era: 'gw1', image: 'orr-gw1-kormir', fit: 'contain',
    title: L('Guild Wars Nightfall', 'Guild Wars Nightfall'),
    when: L('1072 → 1075 AE', '1072 → 1075 AE'),
    where: L('Elona : Istan, Kourna, Vabbi, la Désolation, le Royaume des Tourments', 'Elona: Istan, Kourna, Vabbi, the Desolation, the Realm of Torment'),
    tagline: L('Le Crépuscule : Abaddon tente de s’échapper', 'Nightfall: Abaddon tries to break free'),
    era_txt: [
      L('Elona s’étend au sud, au-delà du désert de Cristal. Les Lanciers du soleil y protègent la province d’Istan. Le pays garde le souvenir de Palawa Joko, liche qui conquit Vabbi en 860 AE avant d’être vaincu par Turai Ossa en 862 AE et scellé.', 'Elona lies to the south, beyond the Crystal Desert. The Sunspears protect the province of Istan there. The land remembers Palawa Joko, the lich who conquered Vabbi in 860 AE before Turai Ossa defeated him in 862 AE and he was sealed away.'),
      L('Varesh Ossa, maréchale de Kourna et descendante de Turai, est la servante d’Abaddon. Elle veut provoquer le Crépuscule : une ombre qui unirait le Royaume des Tourments à la Tyrie et libérerait le dieu déchu.', 'Varesh Ossa, Warmarshal of Kourna and Turai’s descendant, serves Abaddon. She wants to bring about Nightfall: a darkness that would merge the Realm of Torment with Tyria and free the fallen god.'),
      L('Avec Kormir, commandante des Lanciers du soleil, le héros traverse l’Elona. Pour franchir la Désolation, il doit libérer Palawa Joko. En 1075 AE, Varesh déclenche le Crépuscule malgré tout.', 'With Kormir, Spearmarshal of the Sunspears, the hero crosses Elona. To cross the Desolation they must free Palawa Joko. In 1075 AE Varesh brings about Nightfall all the same.'),
      L('Le héros descend dans le Royaume des Tourments et affronte Abaddon. Le dieu meurt ; Kormir absorbe son pouvoir pour contenir la magie libérée et devient la déesse de la Vérité.', 'The hero descends into the Realm of Torment and faces Abaddon. The god dies; Kormir absorbs his power to contain the released magic and becomes the goddess of Truth.'),
    ],
    stakes: [
      L('Empêcher le Crépuscule : la Tyrie risque de tomber sous l’ombre du Royaume des Tourments.', 'Stop Nightfall: Tyria risks falling under the shadow of the Realm of Torment.'),
      L('Le prix de la victoire : Palawa Joko libéré, un tyran pour les siècles suivants.', 'The price of victory: Palawa Joko set free, a tyrant for the centuries to come.'),
      L('Un nouveau panthéon : la mort d’Abaddon et l’ascension de Kormir changent les Six Dieux.', 'A new pantheon: Abaddon’s death and Kormir’s ascension change the Six Gods.'),
    ],
    orr: L('Nightfall ferme le fil ouvert à l’Exode : Abaddon, qui avait offert la magie et dont le temple a sombré près d’Orr, meurt enfin. Les dieux humains sont au cœur de Guild Wars 3, et Path of Fire reprendra Joko et l’héritage de Kormir.', 'Nightfall closes the thread opened at the Exodus: Abaddon, who gave magic away and whose temple sank near Orr, finally dies. The human gods are central to Guild Wars 3, and Path of Fire picks up Joko and Kormir’s legacy.'),
    cards: ['abaddon', 'kormir', 'six-gods'],
    videos: [V('mJUitEbSunk', 'L’histoire de Guild Wars Nightfall — Le Crépuscule — partie 1'), V('aZz4eaqSqb4', 'L’histoire de Guild Wars Nightfall — Le Crépuscule — partie 2'), V('XorTNXfxeRQ', 'L’histoire de Guild Wars Nightfall — Le Crépuscule — partie 3')],
  },
  {
    id: 'eotn', tone: '#3e6a8a', released: '2007', era: 'gw1', image: 'orr-gw1-destroyer', fit: 'contain',
    title: L('Guild Wars Eye of the North', 'Guild Wars Eye of the North'),
    when: L('1077 → 1078 AE', '1077 → 1078 AE'),
    where: L('Les Lointaines Cimefroides, les terres des Charrs, la Côte ternie, les Profondeurs de Tyrie', 'The Far Shiverpeaks, the Charr Homelands, the Tarnished Coast, the Depths of Tyria'),
    tagline: L('Contre les Destructeurs, à l’aube de Guild Wars 2', 'Against the Destroyers, on the eve of Guild Wars 2'),
    era_txt: [
      L('Des séismes secouent la Tyrie : les Destructeurs, créatures de lave et de pierre, remontent des profondeurs. Depuis l’Œil du Nord, une tour des Lointaines Cimefroides, le héros rassemble des alliés de tous les peuples.', 'Earthquakes shake Tyria: the Destroyers, creatures of lava and stone, rise from the depths. From the Eye of the North, a tower in the Far Shiverpeaks, the hero gathers allies from every people.'),
      L('Les Asuras, chassés de leurs cités souterraines, arrivent en surface. Les Norns chassent dans les montagnes, des Charrs dissidents défient leurs chamans, l’Avant-garde d’ébène d’Ascalon tient bon, et les Nains d’Ogden cherchent à arrêter le Grand Destructeur.', 'The Asura, driven from their underground cities, reach the surface. The Norn hunt in the mountains, dissident Charr defy their shamans, Ascalon’s Ebon Vanguard holds on, and Ogden Stonehealer’s Dwarves seek to stop the Great Destroyer.'),
      L('En 1078 AE, les Nains accomplissent le Rite du Grand Nain : changés en pierre, ils descendent dans les profondeurs et, avec le héros, abattent le Grand Destructeur. Primordus s’agite sans se réveiller.', 'In 1078 AE the Dwarves perform the Rite of the Great Dwarf: turned to stone, they go down into the depths and, with the hero, bring down the Great Destroyer. Primordus stirs without waking.'),
    ],
    stakes: [
      L('Contenir les Destructeurs avant qu’ils n’atteignent la surface.', 'Hold back the Destroyers before they reach the surface.'),
      L('Unir des peuples qui se méfient : Asuras, Norns, Charrs, Nains et humains.', 'Unite peoples who distrust each other: Asura, Norn, Charr, Dwarves and humans.'),
      L('Préparer l’avenir : le Hall des Monuments laisse un héritage pour Guild Wars 2.', 'Prepare the future: the Hall of Monuments leaves a legacy for Guild Wars 2.'),
    ],
    orr: L('Eye of the North annonce les Dragons anciens. Le premier réveil, celui de Primordus, est contenu ; un siècle et demi plus tard, Zhaitan soulèvera Orr des flots et ouvrira l’histoire de Guild Wars 2.', 'Eye of the North heralds the Elder Dragons. The first stirring, Primordus’, is held back; a century and a half later Zhaitan will raise Orr from the sea and open Guild Wars 2’s story.'),
    cards: ['zhaitan'],
    videos: [V('8_J9YTVBt5E', 'L’histoire de Guild Wars Eye of the North — Contre les Destructeurs')],
  },
  {
    id: 'gw2-story', game: 'gw2', tab: L('Histoire personnelle', 'Personal story'), tone: '#2f7f8a', released: '2012', era: 'pact', image: 'orr-gw2-zhaitan', fit: 'contain',
    title: L('Guild Wars 2 : l’histoire personnelle', 'Guild Wars 2: the personal story'),
    when: L('1325 → 1326 AE', '1325 → 1326 AE'),
    where: L('La Kryte, l’Arche du Lion, l’île de la Griffe, le Fort Trinité, Orr et Arah', 'Kryta, Lion’s Arch, Claw Island, Fort Trinity, Orr and Arah'),
    tagline: L('Le Pacte contre Zhaitan, le Dragon mort-vivant', 'The Pact against Zhaitan, the undead Dragon'),
    era_txt: [
      L('Deux siècles et demi ont passé depuis Guild Wars. Les Dragons anciens se réveillent l’un après l’autre : Primordus en 1120 AE, Jormag en 1165 AE, puis Zhaitan en 1219 AE. Son réveil fait surgir Orr des flots ; la vague engloutit l’Arche du Lion, et les morts-vivants d’Orr envahissent les côtes.', 'Two and a half centuries have passed since Guild Wars. The Elder Dragons wake one after another: Primordus in 1120 AE, Jormag in 1165 AE, then Zhaitan in 1219 AE. Its rising brings Orr up from the sea; the wave swallows Lion’s Arch and Orr’s undead overrun the coasts.'),
      L('Cinq peuples vivent désormais en Tyrie : les humains de Kryte, derniers royaumes humains, les Charrs de la Citadelle noire, les Norns de Hoelbrak, les Asuras de Rata Sum et les Sylvaris, nés de l’Arbre pâle. Le groupe de héros Destiny’s Edge s’est brisé face au Dragon Kralkatorrik, réveillé en 1320 AE.', 'Five peoples now live in Tyria: the humans of Kryta, the last human kingdom, the Charr of the Black Citadel, the Norn of Hoelbrak, the Asura of Rata Sum and the Sylvari, born of the Pale Tree. The heroes of Destiny’s Edge broke apart against the Dragon Kralkatorrik, awakened in 1320 AE.'),
      L('Le héros commence par l’histoire de son peuple, puis rejoint l’un des trois ordres : la Veille, le Prieuré de Durmand ou l’Ordre des Soupirs. En 1325 AE, la bataille de l’île de la Griffe coûte la vie à son mentor ; le sylvari Trahearne réunit les trois ordres dans le Pacte.', 'The hero first follows their people’s story, then joins one of the three orders: the Vigil, the Durmand Priory or the Order of Whispers. In 1325 AE the battle of Claw Island costs their mentor’s life; the sylvari Trahearne unites the three orders into the Pact.'),
      L('Depuis le Fort Trinité, le Pacte reconquiert Orr pas à pas. En 1326 AE, le Commandant et Trahearne mènent l’assaut sur Arah et abattent Zhaitan dans le ciel de la cité des dieux.', 'From Fort Trinity the Pact retakes Orr step by step. In 1326 AE the Commander and Trahearne lead the assault on Arah and bring Zhaitan down in the skies over the city of the gods.'),
    ],
    stakes: [
      L('Survivre aux Dragons : leurs serviteurs corrompent la terre, la mer et les morts.', 'Survive the Dragons: their minions corrupt the land, the sea and the dead.'),
      L('Unir les peuples : cinq races et trois ordres doivent combattre ensemble pour la première fois.', 'Unite the peoples: five races and three orders must fight together for the first time.'),
      L('Reprendre Orr : il faut percer jusqu’à Arah pour frapper Zhaitan au cœur de son domaine.', 'Retake Orr: the Pact must break through to Arah to strike Zhaitan at the heart of its domain.'),
    ],
    orr: L('C’est la grande histoire d’Orr dans Guild Wars 2 : le royaume englouti au Cataclysme ressort des flots, peuplé de ses propres morts, et Arah redevient le centre du monde. Guild Wars 3 montrera ces mêmes lieux plus de mille ans plus tôt, à leur Âge d’or.', 'This is Guild Wars 2’s great Orr story: the kingdom sunk in the Cataclysm rises from the sea, peopled by its own dead, and Arah becomes the centre of the world again. Guild Wars 3 will show the same places over a thousand years earlier, in their Golden Age.'),
    cards: ['zhaitan', 'trahearne', 'claw-island', 'cursed-shore', 'arah'],
    videos: [V('iiFdf9KX-Xg', 'L’HISTOIRE de GUILD WARS 2')],
  },
];

// ---------------------------------------------------------------- ce qui relie les jeux
// n : nature de la case GW3 (confirmed) et du rapprochement (link : fait par la page, pas par ArenaNet)
export const THREADS = [
  { title: L('Arah', 'Arah'), card: 'arah',
    gw3: L('Cité des dieux qui domine Orr.', 'City of the gods overlooking Orr.'),
    gw1: L('Capitale sacrée, lieu de l’Exode, engloutie au Cataclysme.', 'Sacred capital, site of the Exodus, sunk in the Cataclysm.'),
    gw2: L('Ruines et repaire de Zhaitan, donjon final de l’histoire.', 'Ruins and Zhaitan’s lair, the story’s final dungeon.'),
    link: null },
  { title: L('Les dieux', 'The gods'), card: 'six-gods',
    gw3: L('Melandru et Dwayna bénissent l’Ordre des vaels ; une illustration officielle s’intitule « statue de Balthazar ».', 'Melandru and Dwayna bless the Order of the Vael; one official artwork is titled “Balthazar statue”.'),
    gw1: L('Les Six Dieux, la guerre contre Abaddon, l’Exode, Kormir.', 'The Six Gods, the war against Abaddon, the Exodus, Kormir.'),
    gw2: L('Dieux absents ; Balthazar revient en ennemi dans Path of Fire.', 'Absent gods; Balthazar returns as an enemy in Path of Fire.'),
    link: null },
  { title: L('Les Dragons anciens', 'The Elder Dragons'), card: 'zhaitan',
    gw3: L('Ils dorment profondément ; une illustration officielle s’intitule « Zhaitan ».', 'They sleep deeply; one official artwork is titled “Zhaitan”.'),
    gw1: L('Le Grand Destructeur, champion de Primordus.', 'The Great Destroyer, Primordus’ champion.'),
    gw2: L('Leur éveil ; Zhaitan soulève Orr.', 'Their awakening; Zhaitan raises Orr.'),
    link: null },
  { title: L('La magie', 'Magic'), card: 'vaelwardens',
    gw3: L('Les signets, gemmes de magie fixe : premier accès des mortels à la magie.', 'Signets, gems of fixed magic: mortals’ first access to magic.'),
    gw1: L('Abaddon offre la magie, les dieux la scellent dans la Pierre de sang. « Signet » est aussi un type de compétence.', 'Abaddon gives magic, the gods seal it in the Bloodstone. “Signet” is also a skill type.'),
    gw2: L('La magie circule dans le monde et nourrit les Dragons ; « signet » reste un type de compétence.', 'Magic flows through the world and feeds the Dragons; “signet” is still a skill type.'),
    link: L('Aucun lien officiel entre les signets de GW3 et le type de compétence du même nom.', 'No official link between GW3 signets and the skill type of the same name.') },
  { title: L('Les Asuras', 'The Asura'), card: null,
    gw3: L('Ont fondé Rata Pten en surface.', 'Founded Rata Pten on the surface.'),
    gw1: L('Vivent sous terre et remontent à la surface, chassés par les Destructeurs.', 'Live underground and come up to the surface, driven out by the Destroyers.'),
    gw2: L('Rata Sum, leur cité de la Jungle de Maguuma.', 'Rata Sum, their city in the Maguuma Jungle.'),
    link: L('GW3 montre des Asuras en surface bien avant leur « arrivée » de Eye of the North.', 'GW3 shows Asura on the surface long before their Eye of the North “arrival”.') },
  { title: L('Les Kodans', 'The Kodan'), card: null,
    gw3: L('Installés au nord-ouest d’Orr.', 'Settled in north-west Orr.'),
    gw1: L('Absents.', 'Absent.'),
    gw2: L('Le Détroit de Givrecroc et leurs sanctuaires-icebergs.', 'Frostgorge Sound and their iceberg sanctuaries.'),
    link: L('Leur présence à Orr à l’Âge d’or est nouvelle.', 'Their presence in Orr during the Golden Age is new.') },
  { title: L('L’arrivée des humains', 'The arrival of humans'), card: 'doric',
    gw3: L('Arrivés 700 ans avant l’Âge d’or ; l’article du 15 octobre 2026 situe la mort de l’esprit Orr Thulon en 205 av. E., « peu après l’arrivée de l’humanité à Orr ».', 'Arrived 700 years before the Golden Age; the October 15, 2026 article dates the death of the spirit Orr Thulon to 205 BE, “shortly after humanity’s arrival in Orr”.'),
    gw1: L('Ils débarquent à Orr vers 205 av. E., sous le roi Doric.', 'They land in Orr around 205 BE, under King Doric.'),
    gw2: L('Même date reprise par la chronologie officielle.', 'Same date kept by the official timeline.'),
    link: L('ArenaNet garde 205 av. E. ; les « 700 ans » restent à expliquer.', 'ArenaNet keeps 205 BE; the “700 years” remain to be explained.') },
];

// ---------------------------------------------------------------- fiches
// cat : place | person | god ; games : jeux où l'élément apparaît ; eras : époques liées
export const CARDS = [
  { id: 'arah', cat: 'place', games: ['gw3', 'gw1', 'gw2'], eras: ['golden', 'exodus', 'kingdom', 'cataclysm', 'pact'], image: 'orr-gw2-arah',
    title: L('Arah', 'Arah'),
    body: [L('La cité des dieux, bâtie par les Six Dieux au-dessus d’une rivière souterraine, sur un site rituel bien plus ancien. C’est d’Arah que les dieux quittent la Tyrie lors de l’Exode.', 'The city of the gods, built by the Six Gods above an underground river, on a much older ritual site. It is from Arah that the gods leave Tyria at the Exodus.'),
      L('Capitale sacrée d’Orr pendant mille ans, elle sombre avec le royaume au Cataclysme. Dans Guild Wars 2, Zhaitan en fait son repaire, et la Cité en ruine d’Arah est le donjon final de l’histoire personnelle. Dans Guild Wars 3, elle domine une Orr encore sauvage.', 'Orr’s sacred capital for a thousand years, it sinks with the kingdom in the Cataclysm. In Guild Wars 2 Zhaitan makes it his lair, and the Ruined City of Arah is the personal story’s final dungeon. In Guild Wars 3 it overlooks a still-wild Orr.')] },
  { id: 'wardens-watch', cat: 'place', games: ['gw3'], eras: ['golden'], image: img('jbtdlzmbkba491wpw65iwcfn-gw3-wardens-watch-blog-inline-1920x1080.full.jpg', 'two-thirds'),
    title: L('Warden’s Watch', 'Warden’s Watch'),
    body: [L('Le premier grand lieu de rencontre des joueurs de Guild Wars 3, et l’une des plus anciennes colonies d’Orr : le siège des Gardevaels dans le Bassin de Tughra, un arrière-pays rural loin du regard d’Arah. La ville est bâtie dans et autour des ossements d’une tour des Oubliés endormie, dont les bâtisseurs restent un mystère.', 'Guild Wars 3’s first major social hub and one of Orr’s oldest settlements: the Vaelwardens’ seat in Tughra Basin, a rural backwater far from Arah’s gaze. The town is built in and around the bones of a dormant Forgotten tower whose builders remain a mystery.'),
      L('En 205 av. E., peu après l’arrivée de l’humanité à Orr, un affrontement cataclysmique tue Orr Thulon, l’esprit aérien colossal qui régnait sur la région depuis des millénaires : première grande blessure des vaels. L’Ordre naissant s’installe à l’ouest du lieu de sa chute. Autour de la tour : le quartier général, les ateliers d’artificiers, la taverne, un four des Maîtres-Bâtisseurs abandonné et un temple récent de l’Église des Six (article « Discover Warden’s Watch », 15 octobre 2026).', 'In 205 BE, shortly after humanity’s arrival in Orr, a cataclysmic clash kills Orr Thulon, the colossal aerial spirit that had held the region for millennia: the Vael’s first great wound. The fledgling Order settles just west of where the spirit fell. Around the tower: the headquarters, the artificing stations, the tavern, an abandoned Mavenwright kiln and a recent temple of the Church of the Six (“Discover Warden’s Watch” article, October 15, 2026).')] },
  { id: 'searing', cat: 'event', games: ['gw1', 'gw2'], eras: ['cataclysm'], image: null,
    title: L('La Fournaise', 'The Searing'),
    body: [
      L('La Fournaise (en anglais « The Searing ») est la catastrophe qui détruit le royaume humain d’Ascalon en 1070 AE. Depuis des générations, Ascalon tenait les Charrs à distance derrière le Grand Mur du Nord, sous le règne du roi Adelbern ; le prince Rurik venait encore de repousser une attaque.', 'The Searing is the catastrophe that destroys the human kingdom of Ascalon in 1070 AE. For generations Ascalon had held the Charr back behind the Great Northern Wall, under King Adelbern; Prince Rurik had just driven back yet another attack.'),
      L('Le chaman charr Bonfaaz se sert d’un chaudron rituel et du pouvoir des Titans, les « dieux » des Charrs, pour invoquer une pluie de cristaux brûlants. Elle frappe bien au-delà des frontières d’Ascalon et change même le climat d’une partie des Cimefroides. La cité d’Ascalon, Rin et Surmia sont les plus touchées.', 'Charr shaman Bonfaaz Burntfur uses the Cauldron of Cataclysm and the power of the Titans, the Charr’s “gods”, to summon a rain of burning crystals. It strikes from Ascalon to the Blazeridge Mountains and even changes the climate of part of the Shiverpeaks. Ascalon City, Rin and Surmia are hit hardest.'),
      L('Le royaume est changé en désert : les villes sont en ruine, les villages presque anéantis, les rivières et les lacs s’assèchent ou tournent au goudron. Dans le jeu, on joue Ascalon avant la Fournaise, verdoyante, puis on la retrouve dévastée.', 'The kingdom becomes a wasteland: cities in ruins, villages nearly wiped out, rivers and lakes drying up or turning to tar. In the game you first play Ascalon before the Searing, green and alive, then find it devastated.'),
      L('Les suites : Adelbern reste pour se battre, tandis que Rurik conduit en 1072 AE une partie des survivants vers la Kryte à travers les Cimefroides. Les Charrs, eux, poursuivent vers le sud jusqu’à Orr, ce qui mène au Cataclysme de 1071 AE. En 1090 AE, Adelbern déclenche le Feu ennemi (« Foefire ») qui tue les Charrs de la capitale et change les Ascaloniens en fantômes, ceux que l’on croise encore dans Guild Wars 2.', 'Aftermath: Adelbern stays to fight, while in 1072 AE Rurik leads part of the survivors across the Shiverpeaks to Kryta. The Charr push on south to Orr, which leads to the Cataclysm of 1071 AE. In 1090 AE Adelbern unleashes the Foefire, which kills the Charr in the capital and turns the Ascalonians into ghosts, the ones still met in Guild Wars 2.'),
      L('À ne pas confondre : la Fournaise frappe Ascalon (1070 AE) ; le Cataclysme engloutit Orr (1071 AE).', 'Not to be confused: the Searing strikes Ascalon (1070 AE); the Cataclysm sinks Orr (1071 AE).'),
    ] },
  { id: 'abaddons-mouth', cat: 'place', games: ['gw1'], eras: ['cataclysm'], image: 'orr-gw1-abaddon_early',
    title: L('La Bouche d’Abaddon', 'Abaddon’s Mouth'),
    body: [L('Le volcan de l’Anneau de Feu où les dieux ont caché la Pierre de sang. La Liche y attire le héros de Prophecies pour ouvrir la Porte de Komalie, qui mène au Royaume des Tourments ; c’est là qu’elle est vaincue.', 'The Ring of Fire volcano where the gods hid the Bloodstone. The Lich lures the Prophecies hero there to open the Door of Komalie, which leads to the Realm of Torment; it is defeated there.')] },
  { id: 'cursed-shore', cat: 'place', games: ['gw2'], eras: ['pact'], image: 'orr-gw2-cursed_shore',
    title: L('Le Rivage maudit', 'Cursed Shore'),
    body: [L('La dernière des trois cartes d’Orr de Guild Wars 2, aux portes d’Arah. Le Pacte y installe ses bases avant l’assaut final ; les ruines orriennes, tordues par la magie de Zhaitan, y gardent les traces de l’ancien royaume.', 'The last of Guild Wars 2’s three Orr maps, at the gates of Arah. The Pact sets up its bases there before the final assault; Orrian ruins, twisted by Zhaitan’s magic, still bear the marks of the old kingdom.')] },
  { id: 'claw-island', cat: 'place', games: ['gw2'], eras: ['pact'], image: 'orr-gw2-claw',
    title: L('L’île de la Griffe', 'Claw Island'),
    body: [L('Une île au large de l’Arche du Lion. En 1325 AE, l’attaque de Zhaitan contre l’île révèle la menace d’Orr ; sa reconquête est l’un des premiers faits d’armes du Pacte.', 'An island off Lion’s Arch. In 1325 AE Zhaitan’s attack on the island reveals the threat from Orr; retaking it is one of the Pact’s first feats.')] },
  { id: 'sirens-landing', cat: 'place', games: ['gw2'], eras: ['healing'], image: 'orr-gw2-siren',
    title: L('Le Mouillage de la Sirène', 'Siren’s Landing'),
    body: [L('Une côte d’Orr ouverte à la fin de la saison 3 du Monde vivant. Fantômes orriens, sylvaris et autres y restaurent les reliquaires des Six Dieux pour aider Orr à guérir. Balthazar y passe à la recherche de son reliquaire et de celui d’Abaddon.', 'A stretch of Orr’s coast opened at the end of Living World Season 3. Orrian ghosts, sylvari and others restore the Six Gods’ reliquaries there to help Orr heal. Balthazar comes looking for his reliquary and Abaddon’s.')] },
  { id: 'vaelwardens', cat: 'person', games: ['gw3'], eras: ['golden'], image: null,
    title: L('Les Gardevaels', 'The Vaelwardens'),
    body: [L('Chaque joueur de Guild Wars 3 est un Gardevael, membre de l’Ordre des vaels, la plus ancienne guilde d’Orr, créée avec l’aval de Melandru et de Dwayna pour protéger les esprits vaels et les terres magiques. Après plus de 150 ans de veille, l’Ordre décline. Ses membres utilisent des signets, gemmes qui enferment une expression magique fixe.', 'Every Guild Wars 3 player is a Vaelwarden, a member of the Order of the Vael, Orr’s oldest guild, founded with Melandru’s and Dwayna’s blessing to protect the Vael spirits and the magical wilds. After over 150 years of vigil, the Order is in decline. Its members use signets, gems holding a fixed magical expression.')] },
  { id: 'ricken', cat: 'person', games: ['gw3'], eras: ['golden'], image: null,
    title: L('Ricken « le Marteau » Oberon', 'Ricken “the Hammer” Oberon'),
    body: [L('Fondateur des Maîtres-Bâtisseurs, une guilde humaine de bâtisseurs et d’industriels créée vingt ans avant le jeu. Ils capturent des vaels pour alimenter leurs armes, comme des lance-flammes, et ne savent fabriquer que des armes à signet unique.', 'Founder of the Mavenwrights, a human guild of builders and industrialists formed twenty years before the game. They capture Vael to power their weapons, such as flamethrowers, and can only make single-signet weapons.')] },
  { id: 'doric', cat: 'person', games: ['gw1'], eras: ['exodus', 'kingdom'], image: 'orr-gw1-doric',
    title: L('Le roi Doric', 'King Doric'),
    body: [L('Le roi qui mène les humains à Orr et fonde leur premier empire. Son sang sert à sceller la magie dans la Pierre de sang. Après lui, l’empire se divise en Ascalon, Kryte et Orr.', 'The king who leads humans to Orr and founds their first empire. His blood is used to seal magic into the Bloodstone. After him, the empire splits into Ascalon, Kryta and Orr.')] },
  { id: 'khilbron', cat: 'person', games: ['gw1'], eras: ['cataclysm'], image: 'orr-gw1-khilbron',
    title: L('Le vizir Khilbron, la Liche', 'Vizier Khilbron, the Lich'),
    body: [L('Vizir d’Orr, il lit en 1071 AE le parchemin interdit qui repousse les Charrs mais engloutit le royaume : c’est le Cataclysme. Maudit, il devient la Liche, qui manipule le héros de Prophecies pour ouvrir la Porte de Komalie avant d’être vaincue à la Bouche d’Abaddon.', 'Vizier of Orr, in 1071 AE he reads the forbidden scroll that drives the Charr back but sinks the kingdom: the Cataclysm. Cursed, he becomes the Lich, who manipulates the Prophecies hero to open the Door of Komalie before being defeated at Abaddon’s Mouth.')] },
  { id: 'zhaitan', cat: 'person', games: ['gw2'], eras: ['dragons', 'pact'], image: 'orr-gw2-zhaitan',
    title: L('Zhaitan', 'Zhaitan'),
    body: [L('Le Dragon ancien de la mort, endormi sous Orr depuis des millénaires. Éveillé en 1219 AE, il soulève Orr des flots et relève ses morts en Revenants. Le Pacte l’abat au-dessus d’Arah en 1326 AE.', 'The Elder Dragon of death, asleep beneath Orr for millennia. Awakened in 1219 AE, he raises Orr from the sea and turns its dead into the Risen. The Pact brings him down above Arah in 1326 AE.'),
      L('Dans Guild Wars 3, les Dragons dorment ; une illustration officielle du jeu porte pourtant son nom.', 'In Guild Wars 3 the Dragons sleep; one official artwork of the game is nonetheless named after him.')] },
  { id: 'trahearne', cat: 'person', games: ['gw2'], eras: ['pact', 'healing'], image: 'orr-gw2-trahearne',
    title: L('Trahearne', 'Trahearne'),
    body: [L('Sylvari de la Première Floraison, nécromant et savant, dont la quête est de purifier Orr. Il fonde le Pacte et mène la guerre contre Zhaitan aux côtés du Commandant. Corrompu par Mordremoth, il meurt dans Heart of Thorns ; la purification d’Orr se poursuit en son honneur.', 'A Firstborn sylvari, necromancer and scholar whose quest is to cleanse Orr. He founds the Pact and leads the war against Zhaitan alongside the Commander. Corrupted by Mordremoth, he dies in Heart of Thorns; Orr’s cleansing goes on in his honour.')] },
  { id: 'six-gods', cat: 'god', games: ['gw3', 'gw1', 'gw2'], eras: ['golden', 'exodus', 'gw1'], image: null,
    title: L('Les Six Dieux', 'The Six Gods'),
    body: [L('Les dieux des humains : Balthazar (guerre), Dwayna (vie), Grenth (mort), Lyssa (beauté et illusion), Melandru (nature) et, à l’origine, Abaddon (secrets et eau), remplacé par Kormir (vérité) après Nightfall. Ils bâtissent Arah et quittent la Tyrie lors de l’Exode.', 'The humans’ gods: Balthazar (war), Dwayna (life), Grenth (death), Lyssa (beauty and illusion), Melandru (nature) and, originally, Abaddon (secrets and water), replaced by Kormir (truth) after Nightfall. They build Arah and leave Tyria at the Exodus.'),
      L('Dans Guild Wars 3, Melandru et Dwayna ont béni l’Ordre des vaels : les dieux sont encore là.', 'In Guild Wars 3 Melandru and Dwayna blessed the Order of the Vael: the gods are still present.')] },
  { id: 'abaddon', cat: 'god', games: ['gw1'], eras: ['exodus', 'gw1'], image: 'orr-gw1-abaddon',
    title: L('Abaddon', 'Abaddon'),
    body: [L('Dieu des secrets et de l’eau, il offre la magie aux races de Tyrie, ce qui déclenche des guerres sans fin. Vaincu par les autres dieux, il est enfermé dans le Royaume des Tourments et son temple sombre au large d’Orr. Il meurt à la fin de Nightfall.', 'God of secrets and water, he gives magic to Tyria’s races, which sparks endless wars. Defeated by the other gods, he is locked in the Realm of Torment and his temple sinks off Orr. He dies at the end of Nightfall.')] },
  { id: 'kormir', cat: 'god', games: ['gw1', 'gw2'], eras: ['gw1'], image: 'orr-gw1-kormir',
    title: L('Kormir', 'Kormir'),
    body: [L('Ancienne commandante des Lanciers du soleil d’Elona. À la mort d’Abaddon, elle absorbe son pouvoir et devient la déesse de la Vérité, la plus jeune des Six Dieux.', 'Former commander of Elona’s Sunspears. When Abaddon dies, she absorbs his power and becomes the goddess of Truth, the youngest of the Six Gods.')] },
  { id: 'balthazar', cat: 'god', games: ['gw1', 'gw2'], eras: ['healing'], image: 'orr-gw2-balthazar',
    title: L('Balthazar', 'Balthazar'),
    body: [L('Dieu de la guerre et du feu. Dans Guild Wars 2, il revient en Tyrie, passe par le Mouillage de la Sirène, puis veut tuer les Dragons pour prendre leur magie ; le Commandant l’arrête dans Path of Fire (1330 AE).', 'God of war and fire. In Guild Wars 2 he returns to Tyria, passes through Siren’s Landing, then seeks to kill the Dragons to take their magic; the Commander stops him in Path of Fire (1330 AE).'),
      L('Une illustration officielle de Guild Wars 3 s’intitule « statue de Balthazar ».', 'One official Guild Wars 3 artwork is titled “Balthazar statue”.')] },
];

// ---------------------------------------------------------------- la même carte, trois époques
export const PLACES = [
  { name: L('Arah', 'Arah'), card: 'arah',
    gw3: L('Cité des dieux, au sommet d’une Orr sauvage.', 'City of the gods, atop a wild Orr.'),
    gw1: L('Capitale sacrée, engloutie en 1071 AE.', 'Sacred capital, sunk in 1071 AE.'),
    gw2: L('Ruines, repaire de Zhaitan, donjon.', 'Ruins, Zhaitan’s lair, dungeon.') },
  { name: L('Les côtes d’Orr', 'Orr’s coasts'), card: 'cursed-shore',
    gw3: L('Frontière inachevée où naissent les premières colonies humaines.', 'Unfinished frontier where the first human settlements rise.'),
    gw1: L('Sous la mer après le Cataclysme.', 'Beneath the sea after the Cataclysm.'),
    gw2: L('Détroit de la Dévastation, Saut de Malchor, Rivage maudit.', 'Straits of Devastation, Malchor’s Leap, Cursed Shore.') },
  { name: L('Le temple d’Abaddon', 'Abaddon’s temple'), card: 'sirens-landing',
    gw3: L('Pas encore montré.', 'Not shown yet.'),
    gw1: L('Englouti à l’Exode, après la défaite d’Abaddon.', 'Sunk at the Exodus, after Abaddon’s defeat.'),
    gw2: L('Ses ruines au Mouillage de la Sirène, avec les reliquaires des dieux.', 'Its ruins at Siren’s Landing, with the gods’ reliquaries.') },
  { name: L('Le Bassin de Tughra', 'Tughra Basin'), card: 'wardens-watch',
    gw3: L('Warden’s Watch, siège des Gardevaels, autour d’une tour des Oubliés.', 'Warden’s Watch, seat of the Vaelwardens, around a Forgotten tower.'),
    gw1: L('Jamais nommé.', 'Never named.'),
    gw2: L('Jamais nommé.', 'Never named.') },
  { name: L('Le nord-ouest d’Orr', 'North-west Orr'), card: null,
    gw3: L('Terres des Kodans.', 'Kodan lands.'),
    gw1: L('Royaume d’Orr, puis englouti.', 'Kingdom of Orr, then sunk.'),
    gw2: L('Détroit de la Dévastation.', 'Straits of Devastation.') },
];

// ---------------------------------------------------------------- questions ouvertes (théories)
export const THEORIES = [
  L('Les Gardevaels sont-ils les ancêtres d’un ordre connu des jeux suivants ? ArenaNet n’a fait aucun lien.', 'Are the Vaelwardens the forerunners of an order known from the later games? ArenaNet has made no such link.'),
  L('Qui est la quatrième espèce jouable ? ArenaNet a seulement dit qu’elle est nouvelle et liée au passé oublié d’Orr.', 'Who is the fourth playable species? ArenaNet only said it is new and tied to Orr’s forgotten past.'),
  L('Les signets de Guild Wars 3 sont-ils l’origine des compétences « signet » de GW1 et GW2 ?', 'Are Guild Wars 3’s signets the origin of the “signet” skills in GW1 and GW2?'),
  L('Verra-t-on Abaddon et le don de la magie ? ArenaNet promet d’éclairer l’Exode des dieux.', 'Will we see Abaddon and the gift of magic? ArenaNet promises to shed light on the Exodus of the gods.'),
  L('Que montrent les illustrations officielles « Zhaitan » et « statue de Balthazar » ? Un Dragon endormi, un culte, ou un lieu ?', 'What do the official “Zhaitan” and “Balthazar statue” artworks show? A sleeping Dragon, a cult, or a place?'),
  L('Comment concilier les 700 ans de présence humaine annoncés pour GW3 avec l’arrivée des humains en 205 av. E., date qu’ArenaNet vient de reprendre pour la mort d’Orr Thulon ?', 'How to reconcile the 700 years of human presence announced for GW3 with humans arriving in 205 BE, a date ArenaNet has just reused for the death of Orr Thulon?'),
];

