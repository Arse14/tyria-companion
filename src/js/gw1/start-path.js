// v0.37 (EVO-07) — Parcours de démarrage Guild Wars 1 (« fil rouge »), bilingue.
// Sources : Guild Wars Wiki (Profession § Secondary profession ; Pre-Searing ; Guild Wars Eye of the North § Access ;
// Hero ; Max armor ; Droknar's Forge) et gwiki.fr. Noms de lieux de la carte = ceux de assets/gw1/map.json (anglais).
// Chaque étape : quoi faire, où aller (lien vers la carte ou une section), pourquoi, comment savoir que c'est fait.

const W = (p) => `https://wiki.guildwars.com/wiki/${p}`;

/** Campagnes de départ (comparatif du début du parcours). Prophecies est recommandée par défaut. */
export const CAMPAIGNS = [
  {
    id: 'prophecies', name: 'Prophecies', region: { fr: 'Tyrie', en: 'Tyria' }, recommended: true,
    pitch: {
      fr: 'L’histoire d’origine : Ascalon avant la Fournaise, puis tout le continent de Tyrie. Rythme posé, idéal pour apprendre le jeu, et l’accès à Eye of the North se fait naturellement depuis l’Arche du Lion.',
      en: 'The original story: Ascalon before the Searing, then the whole continent of Tyria. A steady pace, ideal to learn the game, and Eye of the North is a natural next step from Lion’s Arch.',
    },
    profs: { fr: '6 professions de base', en: '6 core professions' },
  },
  {
    id: 'factions', name: 'Factions', region: { fr: 'Cantha', en: 'Cantha' },
    pitch: {
      fr: 'Cantha et le conflit Kurzicks / Luxons. Campagne plus courte, niveau 20 atteint vite ; seule campagne où l’on peut créer un Assassin ou un Ritualiste.',
      en: 'Cantha and the Kurzick / Luxon conflict. A shorter campaign that reaches level 20 fast; the only place to create an Assassin or a Ritualist.',
    },
    profs: { fr: 'Assassin, Ritualiste + base', en: 'Assassin, Ritualist + core' },
  },
  {
    id: 'nightfall', name: 'Nightfall', region: { fr: 'Elona', en: 'Elona' },
    pitch: {
      fr: 'Elona et les Lanciers du soleil. Les héros arrivent dès le début de la campagne : la plus confortable pour jouer seul ; seule campagne où l’on peut créer un Parangon ou un Derviche.',
      en: 'Elona and the Sunspears. Heroes join early in the campaign: the most comfortable one to play solo; the only place to create a Paragon or a Dervish.',
    },
    profs: { fr: 'Parangon, Derviche + base', en: 'Paragon, Dervish + core' },
  },
];

// Étapes propres à la campagne choisie
const EARLY = {
  prophecies: [
    {
      id: 'p-presearing',
      title: { fr: 'Découvrir Ascalon avant la Fournaise', en: 'Explore Ascalon before the Searing' },
      what: { fr: 'Faites les quêtes de la ville d’Ascalon et des environs (Ashford, Lakeside County) : elles apprennent les bases et donnent vos premières compétences.', en: 'Do the quests in Ascalon City and nearby (Ashford, Lakeside County): they teach the basics and give your first skills.' },
      where: { map: { c: 0, name: 'Ascalon City' }, fr: 'Ville d’Ascalon', en: 'Ascalon City' },
      why: { fr: 'C’est le tutoriel du jeu, et cette version d’Ascalon disparaît après la Fournaise.', en: 'It is the game’s tutorial, and this version of Ascalon is gone after the Searing.' },
      done: { fr: 'Vous avez fait les quêtes d’Ascalon et d’Ashford.', en: 'You have done the Ascalon and Ashford quests.' },
    },
    {
      id: 'p-second',
      title: { fr: 'Choisir sa profession secondaire', en: 'Choose a secondary profession' },
      what: { fr: 'Prenez la quête « A Second Profession » auprès d’Armin Saberlin, puis celle de la profession qui vous tente.', en: 'Take “A Second Profession” from Armin Saberlin, then the quest of the profession you want.' },
      where: { map: { c: 0, name: 'Ascalon City' }, fr: 'Ascalon avant la Fournaise', en: 'Pre-Searing Ascalon' },
      why: { fr: 'La profession secondaire double les compétences disponibles pour vos builds.', en: 'A secondary profession doubles the skills available for your builds.' },
      done: { fr: 'Les attributs de votre seconde profession apparaissent dans la fenêtre des compétences.', en: 'Your second profession’s attributes show in the skills window.' },
      link: { url: W('Profession#Secondary_profession'), fr: 'Profession secondaire (wiki)', en: 'Secondary profession (wiki)' },
    },
    {
      id: 'p-searing',
      title: { fr: 'Déclencher la Fournaise', en: 'Trigger the Searing' },
      what: { fr: 'Quand vous êtes prêt, rendez-vous à l’Académie d’Ascalon : la cinématique de la Fournaise vous emmène dans l’Ascalon dévastée.', en: 'When ready, go to the Ascalon Academy: the Searing cinematic takes you to the devastated Ascalon.' },
      where: { map: { c: 0, name: 'Ascalon City' }, fr: 'Académie d’Ascalon', en: 'Ascalon Academy' },
      why: { fr: 'L’histoire principale commence ici. Attention : impossible de revenir ensuite dans l’Ascalon d’avant.', en: 'The main story starts here. Careful: you can never go back to the old Ascalon afterwards.' },
      done: { fr: 'Vous êtes dans l’Ascalon en ruines.', en: 'You are in ruined Ascalon.' },
      warn: true,
    },
    {
      id: 'p-missions',
      title: { fr: 'Suivre les missions jusqu’à l’Arche du Lion', en: 'Follow the missions to Lion’s Arch' },
      what: { fr: 'Enchaînez les missions de la campagne, à commencer par « La Grande Muraille du Nord », puis traversez les Cimefroides jusqu’à la Kryte.', en: 'Play the campaign missions, starting with “The Great Northern Wall”, then cross the Shiverpeaks to Kryta.' },
      where: { map: { c: 1, name: 'The Great Northern Wall' }, fr: 'La Grande Muraille du Nord', en: 'The Great Northern Wall' },
      why: { fr: 'Les missions font avancer l’histoire et ouvrent les avant-postes, dont l’Arche du Lion, la grande ville de Tyrie.', en: 'Missions move the story and unlock outposts, including Lion’s Arch, Tyria’s main city.' },
      done: { fr: 'Vous pouvez vous rendre à l’Arche du Lion depuis la carte.', en: 'You can map-travel to Lion’s Arch.' },
    },
  ],
  factions: [
    {
      id: 'f-shingjea',
      title: { fr: 'Apprendre les bases à Shing Jea', en: 'Learn the basics on Shing Jea' },
      what: { fr: 'Faites les quêtes du monastère de Shing Jea et des villages de l’île.', en: 'Do the quests of Shing Jea Monastery and the island villages.' },
      where: { map: { c: 2, name: 'Shing Jea Monastery' }, fr: 'Monastère de Shing Jea', en: 'Shing Jea Monastery' },
      why: { fr: 'C’est le tutoriel de Factions : premières compétences et premiers niveaux.', en: 'It is Factions’ tutorial: first skills and levels.' },
      done: { fr: 'Les quêtes du monastère sont terminées.', en: 'The monastery quests are done.' },
    },
    {
      id: 'f-second',
      title: { fr: 'Choisir sa profession secondaire', en: 'Choose a secondary profession' },
      what: { fr: 'Prenez la quête « Choose Your Secondary Profession » auprès de Maître Togo.', en: 'Take “Choose Your Secondary Profession” from Master Togo.' },
      where: { map: { c: 2, name: 'Shing Jea Monastery' }, fr: 'Monastère de Shing Jea', en: 'Shing Jea Monastery' },
      why: { fr: 'La profession secondaire double les compétences disponibles pour vos builds.', en: 'A secondary profession doubles the skills available for your builds.' },
      done: { fr: 'Les attributs de votre seconde profession apparaissent dans la fenêtre des compétences.', en: 'Your second profession’s attributes show in the skills window.' },
      link: { url: W('Profession#Secondary_profession'), fr: 'Profession secondaire (wiki)', en: 'Secondary profession (wiki)' },
    },
    {
      id: 'f-missions',
      title: { fr: 'Suivre les missions jusqu’à Kaineng', en: 'Follow the missions to Kaineng' },
      what: { fr: 'Terminez les missions de Shing Jea (Domaine du ministre Cho, Zen Daijun) puis gagnez le continent.', en: 'Finish the Shing Jea missions (Minister Cho’s Estate, Zen Daijun) then reach the mainland.' },
      where: { map: { c: 2, name: 'Kaineng Center' }, fr: 'Centre de Kaineng', en: 'Kaineng Center' },
      why: { fr: 'Kaineng est la grande ville de Cantha, d’où partent la suite de l’histoire et l’accès à Eye of the North.', en: 'Kaineng is Cantha’s main city, where the story continues and Eye of the North access starts.' },
      done: { fr: 'Vous pouvez vous rendre au Centre de Kaineng depuis la carte.', en: 'You can map-travel to Kaineng Center.' },
    },
  ],
  nightfall: [
    {
      id: 'n-istan',
      title: { fr: 'Rejoindre les Lanciers du soleil à Istan', en: 'Join the Sunspears on Istan' },
      what: { fr: 'Suivez les premières quêtes d’Istan autour de Kamadan et du Grand Hall des Lanciers du soleil.', en: 'Follow the first Istan quests around Kamadan and the Sunspear Great Hall.' },
      where: { map: { c: 3, name: 'Kamadan, Jewel of Istan' }, fr: 'Kamadan', en: 'Kamadan' },
      why: { fr: 'C’est le tutoriel de Nightfall, et vos premiers héros vous y rejoignent.', en: 'It is Nightfall’s tutorial, and your first heroes join you there.' },
      done: { fr: 'Vous avez vos premiers héros dans la fenêtre de groupe.', en: 'Your first heroes are in the party window.' },
    },
    {
      id: 'n-second',
      title: { fr: 'Choisir sa profession secondaire', en: 'Choose a secondary profession' },
      what: { fr: 'Prenez la quête « Choose Your Secondary Profession » auprès du Premier Lancier Dehvad.', en: 'Take “Choose Your Secondary Profession” from First Spear Dehvad.' },
      where: { map: { c: 3, name: 'Sunspear Great Hall' }, fr: 'Grand Hall des Lanciers du soleil', en: 'Sunspear Great Hall' },
      why: { fr: 'La profession secondaire double les compétences disponibles pour vos builds.', en: 'A secondary profession doubles the skills available for your builds.' },
      done: { fr: 'Les attributs de votre seconde profession apparaissent dans la fenêtre des compétences.', en: 'Your second profession’s attributes show in the skills window.' },
      link: { url: W('Profession#Secondary_profession'), fr: 'Profession secondaire (wiki)', en: 'Secondary profession (wiki)' },
    },
    {
      id: 'n-missions',
      title: { fr: 'Suivre les missions d’Istan', en: 'Follow the Istan missions' },
      what: { fr: 'Enchaînez les missions, à commencer par le village de Chahbek, puis quittez Istan pour la Kourna.', en: 'Play the missions, starting with Chahbek Village, then leave Istan for Kourna.' },
      where: { map: { c: 3, name: 'Chahbek Village' }, fr: 'Village de Chahbek', en: 'Chahbek Village' },
      why: { fr: 'Les missions font avancer l’histoire et ouvrent les avant-postes.', en: 'Missions move the story and unlock outposts.' },
      done: { fr: 'Vous êtes arrivé en Kourna.', en: 'You have reached Kourna.' },
    },
  ],
};

const EOTN_NPC = {
  prophecies: { fr: 'Len Caldoron, à l’Arche du Lion', en: 'Len Caldoron, in Lion’s Arch', map: { c: 1, name: "Lion's Arch" } },
  factions: { fr: 'le Ministre de l’entretien Raiugyon, au Centre de Kaineng', en: 'Minister of Maintenance Raiugyon, in Kaineng Center', map: { c: 2, name: 'Kaineng Center' } },
  nightfall: { fr: 'Bendah, à Kamadan', en: 'Bendah, in Kamadan', map: { c: 3, name: 'Kamadan, Jewel of Istan' } },
};

/** Étapes communes, après celles de la campagne. */
function common(camp) {
  const npc = EOTN_NPC[camp] || EOTN_NPC.prophecies;
  return [
    {
      id: 'lvl20',
      title: { fr: 'Atteindre le niveau 20', en: 'Reach level 20' },
      what: { fr: 'Continuez l’histoire, les quêtes et les bonus de mission : le niveau 20 est le maximum.', en: 'Keep going with the story, quests and mission bonuses: level 20 is the cap.' },
      why: { fr: 'Au niveau 20 vous avez tous vos points d’attributs ; le reste du jeu est pensé pour ce niveau.', en: 'At level 20 you have all your attribute points; the rest of the game is balanced for it.' },
      done: { fr: 'Votre personnage affiche le niveau 20.', en: 'Your character shows level 20.' },
    },
    {
      id: 'eotn',
      title: { fr: 'Ouvrir l’accès à Eye of the North', en: 'Unlock Eye of the North' },
      what: { fr: `Dès le niveau 10, prenez la quête d’accès auprès de ${npc.fr}, puis suivez-la jusqu’aux Cimefroides lointaines.`, en: `From level 10, take the access quest from ${npc.en}, then follow it to the Far Shiverpeaks.` },
      where: { map: npc.map, fr: npc.fr.replace(/^le /, ''), en: npc.en },
      why: { fr: 'L’extension ouvre de nouveaux héros, les donjons, les compétences de l’Œil du Nord et le Panthéon des héros.', en: 'The expansion brings new heroes, dungeons, Eye of the North skills and the Hall of Monuments.' },
      done: { fr: 'Vous pouvez vous rendre à l’avant-poste de l’Œil du Nord depuis la carte.', en: 'You can map-travel to the Eye of the North outpost.' },
      link: { url: W('Guild_Wars_Eye_of_the_North#Access'), fr: 'Accès (wiki)', en: 'Access (wiki)' },
    },
    {
      id: 'heroes',
      title: { fr: 'Recruter ses premiers héros', en: 'Recruit your first heroes' },
      what: { fr: 'Les héros se recrutent au fil des quêtes et missions, surtout dans Nightfall et Eye of the North. L’onglet Héros liste chacun avec sa quête d’obtention.', en: 'Heroes are recruited through quests and missions, mostly in Nightfall and Eye of the North. The Heroes tab lists each one with its recruitment quest.' },
      where: { route: 'gw1-heroes', fr: 'Onglet Héros', en: 'Heroes tab' },
      why: { fr: 'Contrairement aux hommes de main, vous choisissez leurs compétences et leur équipement : un groupe de héros bien réglé permet de jouer presque tout le jeu seul.', en: 'Unlike henchmen, you pick their skills and gear: a well-tuned hero team lets you play almost the whole game solo.' },
      done: { fr: 'Vous avez au moins trois héros dans la fenêtre de groupe.', en: 'You have at least three heroes in the party window.' },
    },
    {
      id: 'armor',
      title: { fr: 'Obtenir une armure au maximum', en: 'Get max armor' },
      what: camp === 'prophecies'
        ? { fr: 'À la Forge de Droknar, les armuriers fabriquent l’armure au niveau d’armure maximal de votre profession.', en: 'In Droknar’s Forge, the armorers craft armor at your profession’s maximum armor rating.' }
        : { fr: 'Chaque campagne a ses armuriers d’armure maximale dans ses villes de milieu et fin d’histoire ; le wiki donne la liste par campagne.', en: 'Each campaign has max-armor crafters in its mid- and late-story cities; the wiki lists them per campaign.' },
      where: camp === 'prophecies' ? { map: { c: 1, name: "Droknar's Forge" }, fr: 'Forge de Droknar', en: 'Droknar’s Forge' } : null,
      why: { fr: 'L’armure maximale (80 pour les guerriers et parangons, 70 pour les rôdeurs, assassins et derviches, 60 pour les autres) est le seuil attendu partout en fin de jeu ; au-delà, seule l’apparence change.', en: 'Max armor (80 for warriors and paragons, 70 for rangers, assassins and dervishes, 60 for the others) is the expected baseline at endgame; beyond it, only looks change.' },
      done: { fr: 'Le niveau d’armure de chaque pièce est au maximum de votre profession.', en: 'Each armor piece shows your profession’s maximum rating.' },
      link: { url: W('Max_armor'), fr: 'Armure maximale (wiki)', en: 'Max armor (wiki)' },
    },
    {
      id: 'hom',
      title: { fr: 'Commencer le Panthéon des héros', en: 'Start the Hall of Monuments' },
      what: { fr: 'Depuis l’avant-poste de l’Œil du Nord, entrez dans le Panthéon et placez vos premiers trophées (héros, armures, titres…).', en: 'From the Eye of the North outpost, enter the Hall of Monuments and place your first tributes (heroes, armor, titles…).' },
      where: { route: 'gw1-hom', fr: 'Onglet Panthéon', en: 'Hall of Monuments tab' },
      why: { fr: 'Les points du Panthéon débloquent des récompenses sur les comptes Guild Wars 2 liés.', en: 'Hall of Monuments points unlock rewards on linked Guild Wars 2 accounts.' },
      done: { fr: 'Au moins un monument est rempli.', en: 'At least one monument is filled.' },
    },
    {
      id: 'titles',
      title: { fr: 'Viser ses premiers titres', en: 'Aim for your first titles' },
      what: { fr: 'Choisissez un ou deux titres faciles à faire en jouant normalement (exploration, missions de la campagne, cartographe) et suivez-les dans l’onglet Titres.', en: 'Pick one or two titles that come naturally while playing (exploration, campaign missions, cartographer) and track them in the Titles tab.' },
      where: { route: 'gw1-titles', fr: 'Onglet Titres', en: 'Titles tab' },
      why: { fr: 'Les titres donnent un fil conducteur une fois l’histoire finie et comptent pour le Panthéon.', en: 'Titles give you a goal once the story is done and count toward the Hall of Monuments.' },
      done: { fr: 'Votre premier titre est au rang 1.', en: 'Your first title reaches rank 1.' },
    },
  ];
}

/** Parcours complet d'une campagne : choix de la campagne, étapes propres, étapes communes. */
export function pathFor(camp) {
  const c = CAMPAIGNS.find((x) => x.id === camp) || CAMPAIGNS[0];
  return [
    {
      id: 'choose',
      title: { fr: 'Choisir sa campagne de départ', en: 'Choose a starting campaign' },
      what: { fr: `Créez votre personnage dans la campagne choisie ci-dessus (${c.name}). Vous pourrez visiter les autres continents plus tard.`, en: `Create your character in the campaign chosen above (${c.name}). You can visit the other continents later.` },
      why: { fr: 'La campagne de départ fixe le tutoriel, les premières missions et les professions proposées à la création.', en: 'The starting campaign sets the tutorial, the first missions and the professions offered at creation.' },
      done: { fr: 'Votre personnage est créé et apparaît sur l’écran de sélection.', en: 'Your character is created and shows on the selection screen.' },
    },
    ...EARLY[c.id],
    ...common(c.id),
  ];
}
