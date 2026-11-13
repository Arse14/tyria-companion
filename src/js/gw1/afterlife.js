// Guild Wars Afterlife — extension de Guild Wars (Reforged), annoncée le 3 novembre 2026, sortie le 13 janvier 2027.
// Contenu de l'onglet « Afterlife » : ce qu'ArenaNet a annoncé, ce qui reste à confirmer, et le lore qui l'entoure.
// Sources : annonce officielle (guildwars2.com, 3/11/2026), Guild Wars Wiki (pages Guild Wars Afterlife, Lord Odran,
// The Mists, Xotecha, Cult of Odran, consultées le 13/11/2026), Guild Wars 2 Wiki (The Mists).
// Règle du projet (comme pour GW3) : le confirmé, le rappel des jeux précédents et les théories restent distincts.
// Noms français : pas encore de traduction officielle pour l'Ordre, l'Informe et les Cauchemars ; les noms anglais
// sont donnés à côté et la traduction de l'appli est signalée.

const L = (fr, en) => ({ fr, en });

export const RELEASE = '2027-01-13';
export const TRAILER = { id: 'yaHUtkayKzk', title: 'Guild Wars Afterlife — bande-annonce officielle' };
export const SOURCE_URL = 'https://www.guildwars2.com/news/announcing-guild-wars-afterlife-prepurchase-available-now';
// Fond : fond d'écran officiel « Hall of Heroes concept » (ArenaNet), hébergé sur le Guild Wars Wiki
export const HERO_ART = 'https://wiki.guildwars.com/images/thumb/9/96/%22Hall_of_Heroes_concept%22_wallpaper.jpg/1280px-%22Hall_of_Heroes_concept%22_wallpaper.jpg';

export const FACTS = [
  { k: L('Sortie', 'Release'), v: L('13 janvier 2027', 'January 13, 2027') },
  { k: L('Plateformes', 'Platforms'), v: L('PC (boutique Guild Wars), Steam, App Store, Google Play', 'PC (Guild Wars store), Steam, App Store, Google Play') },
  { k: L('Prix', 'Price'), v: L('23,99 € en précommande, puis 29,99 € à la sortie', '23.99 USD/EUR pre-purchase, then 29.99 at launch') },
  { k: L('Il faut', 'Requires'), v: L('Guild Wars Reforged', 'Guild Wars Reforged') },
  { k: L('Bonus de précommande', 'Pre-purchase bonus'), v: L('Costume « Vestments of the Order », sur le thème des ancêtres', 'Ancestral-themed “Vestments of the Order” costume') },
];

// Ce qu'ArenaNet a annoncé (statut « Confirmé »)
export const ANNOUNCED = [
  { t: L('Un voyage dans les Brumes', 'A journey into the Mists'), d: L('On part pour l’île de Xotecha, au cœur des Brumes, rejoindre l’Ordre de la Nuit sans lune (Order of the Moonless Night), qui guide les esprits égarés.', 'You travel to the isle of Xotecha, deep within the Mists, to join the Order of the Moonless Night, shepherds for wayward spirits.') },
  { t: L('L’Informe, un donjon qui change', 'The Unformed, an ever-changing dungeon'), d: L('L’Informe (the Unformed) est une jungle de rêves partagés où la mémoire prend forme. Chaque partie part d’un équipement de départ choisi, puis enchaîne des cartes, des rencontres et des boss différents : jungles, cénotes, ruines flottantes. Deux parties ne se ressemblent jamais.', 'The Unformed is a jungle of shared dreams where memory is made manifest. Each run starts from a chosen loadout, then strings together different maps, encounters and bosses: jungles, cenotes, floating ruins. No two runs are alike.') },
  { t: L('Choisir ses compétences en route', 'Skill drafting'), d: L('Au fil de la partie, on choisit de nouvelles compétences parmi celles qui sont proposées, et elles ne se limitent pas à vos professions principale et secondaire.', 'As the run goes on, you pick new skills from those offered, and they are not limited to your primary and secondary professions.') },
  { t: L('Des récompenses qui restent', 'Rewards that stay'), d: L('Les parties débloquent des récompenses qui aident aux parties suivantes, et des récompenses permanentes utilisables en dehors de Xotecha.', 'Runs unlock rewards that help future runs, and permanent rewards usable outside Xotecha.') },
  { t: L('Une histoire inédite', 'An all-new story'), d: L('L’histoire de Xotecha se découvre partie après partie, là où souvenirs et rêves débordent sur la réalité. Un aîné de l’Ordre a disparu, et une secte mystérieuse se mêle des affaires de l’au-delà.', 'Xotecha’s history unfolds run after run, where memories and dreams bleed into reality. An elder of the Order is missing, and a mysterious cult is meddling in the affairs of the afterlife.') },
  { t: L('Alliés et ennemis', 'Allies and foes'), d: L('Golems anciens, Cauchemars (Nightmares) et le Culte d’Odran. À jouer entre amis ou avec des hommes de main.', 'Ancient Golems, Nightmares and the Cult of Odran. Play with friends or with henchmen.') },
];

// Pas encore annoncé (statut « À confirmer »)
export const UNKNOWN = [
  L('Une nouvelle profession, un niveau maximal plus haut ou de nouveaux héros : rien n’est annoncé.', 'A new profession, a higher level cap or new heroes: nothing announced.'),
  L('De nouveaux titres, et s’ils comptent pour le Panthéon des Hauts Faits de Guild Wars 2.', 'New titles, and whether they count for the Guild Wars 2 Hall of Monuments.'),
  L('Les compétences proposées dans l’Informe : nouvelles, ou tirées des compétences existantes.', 'The skills offered in the Unformed: new ones, or drawn from existing skills.'),
  L('Du JcJ, et le nom de « l’adversaire inattendu qui revient de l’ombre » cité par la boutique.', 'Any PvP, and who the “unexpected adversary returning from the shadows” mentioned by the store is.'),
  L('Les noms français officiels (Ordre, Informe, Cauchemars…) : ceux de l’appli sont provisoires.', 'Official French names (Order, Unformed, Nightmares…): the app’s are provisional.'),
];

export const PREPARE = [
  L('Passer son compte à Guild Wars Reforged : l’extension en a besoin et se joue avec vos personnages existants.', 'Upgrade your account to Guild Wars Reforged: the expansion needs it and is played with your existing characters.'),
  L('Jouer sous Windows 10 ou 11 : ArenaNet arrête le support de Windows 7, 8 et 8.1 le 18 novembre 2026.', 'Play on Windows 10 or 11: ArenaNet ends Windows 7, 8 and 8.1 support on November 18, 2026.'),
  L('Revoir les compétences d’autres professions dans le Grimoire : l’Informe en proposera hors de vos deux professions.', 'Browse other professions’ skills in the Skill book: the Unformed will offer skills beyond your two professions.'),
  L('Sur mobile ou à la manette, les mises à jour de septembre et d’octobre ont amélioré le ciblage et le déplacement.', 'On mobile or with a controller, the September and October updates improved targeting and movement.'),
];

// ------------------------------------------------------------------ Lore
// nature : 'confirmed' (annonce officielle), 'recall' (lore des jeux précédents), 'mixed' (les deux)
export const LORE = [
  {
    id: 'mists', nature: 'recall', title: L('Les Brumes', 'The Mists'),
    img: 'https://wiki.guildwars.com/images/thumb/9/96/%22Hall_of_Heroes_concept%22_wallpaper.jpg/480px-%22Hall_of_Heroes_concept%22_wallpaper.jpg',
    text: L('Le royaume de l’au-delà, la « proto-réalité » qui existe entre les mondes ; la Tyrie n’y est qu’une île parmi d’autres. En leur centre se trouve la Faille, et dans la Faille le Hall des Héros, dernière demeure des âmes valeureuses. Grenth et ses serviteurs jugent les esprits humains : l’Outre-Monde est la demeure des morts, les fidèles de Balthazar rejoignent la Bataille éternelle de la Fissure du Malheur, ceux de Kormir le Sanctuaire du Royaume du tourment. Les joueurs de Guild Wars connaissent déjà ces lieux : ce sont des zones d’élite.',
      'The realm of the afterlife, the proto-reality between worlds; Tyria is only one island in it. At its centre lies the Rift, and within the Rift the Hall of Heroes, final resting place of virtuous souls. Grenth and his servants judge human spirits: the Underworld is the home of the dead, Balthazar’s faithful join the Eternal Battle in the Fissure of Woe, Kormir’s the Sanctum in the Realm of Torment. Guild Wars players already know these places: they are elite areas.'),
    route: 'gw1-endgame', routeLabel: L('Voir les zones d’élite', 'See the elite areas'),
  },
  {
    id: 'odran', nature: 'recall', title: L('Lord Odran', 'Lord Odran'),
    text: L('Puissant arcaniste spécialiste des distorsions temporelles, Odran est le premier mortel connu à avoir ouvert un portail de la Tyrie vers les Brumes, puis vers la Faille, en 851 AE d’après le manuel de Prophecies. Il parcourait librement le Hall des Héros, jusqu’à ce que ses esprits trouvent le moyen d’agir sur le monde physique ; son dernier passage par la Faille le tua. Ses portails cachés furent alors découverts et les portes du Hall des Héros s’ouvrirent aux intrus. L’effet de Flux « Odran’s Razor » porte son nom, et Guild Wars 2 garde la trace de ses portails, dont celui du Tombeau des Rois primordiaux.',
      'A powerful arcanist who studied temporal distortions, Odran was the first known mortal to open a portal from Tyria to the Mists, then to the Rift, in 851 AE according to the Prophecies manual. He walked the Hall of Heroes freely until its spirits found a way to act in the physical world; his last trip through the Rift killed him. His hidden portals were then exposed and the Hall of Heroes was opened to intruders. The “Odran’s Razor” Flux is named after him, and Guild Wars 2 still records his portals, including the one in the Tomb of the Primeval Kings.'),
  },
  {
    id: 'xotecha', nature: 'mixed', title: L('Xotecha', 'Xotecha'),
    text: L('Annoncée comme le cadre d’Afterlife, l’île n’est pas tout à fait nouvelle : c’était le décor d’Utopia, la quatrième campagne, jamais sortie. Ce que le wiki en a retrouvé (projet abandonné, donc susceptible de changer) : une île des Brumes que ses habitants appelaient « l’Informe », une cité ancienne en son cœur, une grande roue qui marque le temps, un sanctuaire créé par les Dieux anciens, des Xotéchans (âmes perdues du passé et de l’avenir de la Tyrie) protégés par la Garde de l’Aigle, des golems façonnés par les Dieux anciens, et deux professions prévues : le chronomancien et l’invocateur.',
      'Announced as Afterlife’s setting, the island is not quite new: it was the setting of Utopia, the fourth campaign that never shipped. What the wiki recovered (a cancelled project, so subject to change): an island of the Mists its people called “the Unformed”, an ancient city at its heart, a great wheel marking time, a sanctuary made by the Old Gods, Xotechans (lost souls from Tyria’s past and future) guarded by the Eagle Guard, golems made by the Old Gods, and two planned professions: chronomancer and summoner.'),
  },
  {
    id: 'order', nature: 'confirmed', title: L('L’Ordre de la Nuit sans lune', 'The Order of the Moonless Night'),
    text: L('Les « bergers des esprits égarés » (Order of the Moonless Night ; nom français provisoire). L’Ordre veille sur l’Informe et guide les âmes qui s’y perdent. Le joueur le rejoint, et l’un de ses aînés a disparu.', 'The “shepherds for wayward spirits”. The Order watches over the Unformed and guides the souls lost in it. The player joins it, and one of its elders is missing.'),
  },
  {
    id: 'nightmares', nature: 'confirmed', title: L('Les Cauchemars', 'Nightmares'),
    text: L('Les esprits qui s’attardent dans l’angoisse subissent une terrible transformation : ils deviennent des êtres de rage pure, les Cauchemars (Nightmares). Ce sont les adversaires que l’Ordre doit apaiser ou combattre.', 'Spirits who linger in anguish undergo a terrible transformation into beings of pure rage: Nightmares. They are the foes the Order must soothe or fight.'),
  },
  {
    id: 'cult', nature: 'mixed', title: L('Le Culte d’Odran', 'The Cult of Odran'),
    text: L('Une secte mystérieuse qui se mêle des affaires de l’au-delà (annonce officielle). D’après le wiki, elle sévit à Xotecha, s’oppose à l’Ordre de la Nuit sans lune et tient son nom de Lord Odran, le premier mortel à avoir ouvert un portail vers les Brumes.', 'A mysterious cult meddling in the affairs of the afterlife (official announcement). According to the wiki, it operates on Xotecha, opposes the Order of the Moonless Night and is named after Lord Odran, the first mortal to open a portal to the Mists.'),
  },
  {
    id: 'golems', nature: 'mixed', title: L('Les golems anciens', 'Ancient Golems'),
    text: L('Annoncés parmi les nouveaux alliés et ennemis, avec un combat contre un golem de la jungle dans les images officielles. Dans le projet Utopia, des golems façonnés par les Dieux anciens gardaient déjà l’île.', 'Announced among the new allies and foes, with a fight against a jungle golem in the official images. In the Utopia project, golems made by the Old Gods already guarded the island.'),
  },
];

export const THEORIES = [
  L('Le chronomancien d’Utopia est devenu une spécialisation d’élite de l’envoûteur dans Guild Wars 2 ; Odran étudiait justement les distorsions temporelles. Afterlife pourrait raconter l’origine de ce savoir.', 'Utopia’s chronomancer became a mesmer elite specialization in Guild Wars 2, and Odran studied temporal distortions. Afterlife might tell where that knowledge came from.'),
  L('« L’adversaire qui revient de l’ombre » : ArenaNet ne l’a pas nommé. Un lien avec Odran ou avec les Dieux anciens de Xotecha est possible, rien ne le confirme.', 'The “adversary returning from the shadows” is unnamed. A link with Odran or with Xotecha’s Old Gods is possible; nothing confirms it.'),
];
