// Guild Wars Afterlife — extension de Guild Wars (Reforged), annoncée le 3 novembre 2026, sortie le 13 janvier 2027.
// Contenu de l'onglet « Afterlife » : ce qu'ArenaNet a annoncé, ce qui reste à confirmer, et le lore qui l'entoure.
// Sources : annonce officielle (guildwars2.com, 3/11/2026), Guild Wars Wiki (pages Guild Wars Afterlife, Lord Odran,
// The Mists, Xotecha, Cult of Odran, consultées le 13/11/2026), Guild Wars 2 Wiki (The Mists), page Steam de l'extension,
// et parties d'essai de décembre 2026 (aperçu de Hack the Minotaur, images des vidéos de créateurs invités par ArenaNet).
// Règle du projet (comme pour GW3) : le confirmé, le rappel des jeux précédents et les théories restent distincts.
// Noms français officiels (annonce française d'ArenaNet, 3/11/2026) : l'Ordre de la nuit sans lune, l'Informe,
// les Cauchemars, le Culte d'Odran. « Fils du destin » (Threads of Fate) reste une traduction de l'appli.

const L = (fr, en) => ({ fr, en });

export const RELEASE = '2027-01-13';
export const TRAILER = { id: 'yaHUtkayKzk', title: 'Guild Wars Afterlife — bande-annonce officielle' };
export const SOURCE_URL = 'https://www.guildwars2.com/news/announcing-guild-wars-afterlife-prepurchase-available-now';
const ART = 'assets/gw1/afterlife/';
/** Images officielles d'ArenaNet (annonce du 3/11/2026), embarquées : art('golem') en grand, art('golem', true) en vignette. */
export const art = (k, small = false) => `${ART}${k}${small ? '-s' : ''}.webp`;
/** Pour un fond CSS : adresse complète, sinon url() se résout depuis le dossier de la feuille de style. */
export const artUrl = (k, small) => new URL(art(k, small), document.baseURI).href;
export const GAMEPLAY = { id: 'YAPJU1H86PQ', title: 'Guild Wars Afterlife — bande-annonce de jeu (PC Gaming Show, décembre 2026)' };

export const FACTS = [
  { k: L('Sortie', 'Release'), v: L('13 janvier 2027', 'January 13, 2027') },
  { k: L('Plateformes', 'Platforms'), v: L('PC (boutique Guild Wars), Steam, App Store, Google Play', 'PC (Guild Wars store), Steam, App Store, Google Play') },
  { k: L('Prix', 'Price'), v: L('23,99 € en précommande, puis 29,99 € à la sortie', '23.99 USD/EUR pre-purchase, then 29.99 at launch') },
  { k: L('Il faut', 'Requires'), v: L('Guild Wars Reforged', 'Guild Wars Reforged') },
  { k: L('Bonus de précommande', 'Pre-purchase bonus'), v: L('Costume « Vestments of the Order » (habit de l’Ordre), sur le thème des ancêtres', 'Ancestral-themed “Vestments of the Order” costume') },
];

// Ce qu'ArenaNet a annoncé (statut « Confirmé »)
export const ANNOUNCED = [
  { t: L('Un voyage dans les Brumes', 'A journey into the Mists'), d: L('On part pour l’île de Xotecha, au cœur des Brumes, rejoindre l’Ordre de la nuit sans lune (Order of the Moonless Night), qui guide les esprits égarés.', 'You travel to the isle of Xotecha, deep within the Mists, to join the Order of the Moonless Night, shepherds for wayward spirits.') },
  { t: L('L’Informe, un donjon qui change', 'The Unformed, an ever-changing dungeon'), d: L('L’Informe (the Unformed) est une jungle de rêves partagés où la mémoire prend forme. Chaque partie part d’un équipement de départ choisi, puis enchaîne des cartes, des rencontres et des boss différents : jungles, cénotes, ruines flottantes. Deux parties ne se ressemblent jamais.', 'The Unformed is a jungle of shared dreams where memory is made manifest. Each run starts from a chosen loadout, then strings together different maps, encounters and bosses: jungles, cenotes, floating ruins. No two runs are alike.') },
  { t: L('Choisir ses compétences en route', 'Skill drafting'), d: L('Après chaque affrontement réussi, on choisit de nouvelles compétences parmi celles qui sont proposées. Elles ne se limitent pas à vos professions principale et secondaire, et on peut réunir plusieurs compétences d’élite.', 'After each successful encounter, you pick new skills from those offered. They are not limited to your primary and secondary professions, and you can hold several elite skills at once.') },
  { t: L('Des récompenses qui restent', 'Rewards that stay'), d: L('Les parties débloquent des récompenses qui aident aux parties suivantes, et des récompenses permanentes utilisables en dehors de Xotecha.', 'Runs unlock rewards that help future runs, and permanent rewards usable outside Xotecha.') },
  { t: L('Une histoire inédite', 'An all-new story'), d: L('L’histoire de Xotecha se découvre partie après partie, là où souvenirs et rêves débordent sur la réalité. Un aîné de l’Ordre a disparu, et une secte mystérieuse se mêle des affaires de l’au-delà.', 'Xotecha’s history unfolds run after run, where memories and dreams bleed into reality. An elder of the Order is missing, and a mysterious cult is meddling in the affairs of the afterlife.') },
  { t: L('Alliés et ennemis', 'Allies and foes'), d: L('Golems anciens, Cauchemars (Nightmares) et le Culte d’Odran. À jouer entre amis ou avec des hommes de main.', 'Ancient Golems, Nightmares and the Cult of Odran. Play with friends or with henchmen.') },
];

// Pas encore annoncé (statut « À confirmer »)
export const UNKNOWN = [
  L('Une nouvelle profession, un niveau maximal plus haut ou de nouveaux héros : rien n’est annoncé.', 'A new profession, a higher level cap or new heroes: nothing announced.'),
  L('De nouveaux titres, et s’ils comptent pour le Panthéon des Hauts Faits de Guild Wars 2.', 'New titles, and whether they count for the Guild Wars 2 Hall of Monuments.'),
  L('La liste exacte des compétences proposées dans l’Informe, et s’il y en a de nouvelles.', 'The exact list of skills offered in the Unformed, and whether any are new.'),
  L('Le nom des boss, la liste des récompenses et le nombre de manches d’une partie complète.', 'Boss names, the list of rewards and how many rounds a full run has.'),
  L('Du JcJ, et le nom de « l’adversaire inattendu qui revient de l’ombre » cité par la boutique.', 'Any PvP, and who the “unexpected adversary returning from the shadows” mentioned by the store is.'),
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
    img: art('portails', true),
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
    id: 'xotecha', nature: 'mixed', title: L('Xotecha', 'Xotecha'), img: art('iles', true),
    text: L('Annoncée comme le cadre d’Afterlife, l’île n’est pas tout à fait nouvelle : c’était le décor d’Utopia, la quatrième campagne, jamais sortie. Ce que le wiki en a retrouvé (projet abandonné, donc susceptible de changer) : une île des Brumes que ses habitants appelaient « l’Informe », une cité ancienne en son cœur, une grande roue qui marque le temps, un sanctuaire créé par les Dieux anciens, des Xotéchans (âmes perdues du passé et de l’avenir de la Tyrie) protégés par la Garde de l’Aigle, des golems façonnés par les Dieux anciens, et deux professions prévues : le chronomancien et l’invocateur.',
      'Announced as Afterlife’s setting, the island is not quite new: it was the setting of Utopia, the fourth campaign that never shipped. What the wiki recovered (a cancelled project, so subject to change): an island of the Mists its people called “the Unformed”, an ancient city at its heart, a great wheel marking time, a sanctuary made by the Old Gods, Xotechans (lost souls from Tyria’s past and future) guarded by the Eagle Guard, golems made by the Old Gods, and two planned professions: chronomancer and summoner.'),
  },
  {
    id: 'order', nature: 'confirmed', title: L('L’Ordre de la nuit sans lune', 'The Order of the Moonless Night'), img: art('gardienne', true),
    text: L('Les « bergers des esprits égarés » (Order of the Moonless Night). L’Ordre veille sur l’Informe et guide les âmes qui s’y perdent. Le joueur le rejoint, et l’un de ses aînés a disparu.', 'The “shepherds for wayward spirits”. The Order watches over the Unformed and guides the souls lost in it. The player joins it, and one of its elders is missing.'),
  },
  {
    id: 'nightmares', nature: 'confirmed', title: L('Les Cauchemars', 'Nightmares'),
    text: L('Les esprits qui s’attardent dans l’angoisse subissent une terrible transformation : ils deviennent des êtres de rage pure, les Cauchemars (Nightmares). Ce sont les adversaires que l’Ordre doit apaiser ou combattre.', 'Spirits who linger in anguish undergo a terrible transformation into beings of pure rage: Nightmares. They are the foes the Order must soothe or fight.'),
  },
  {
    id: 'cult', nature: 'mixed', title: L('Le Culte d’Odran', 'The Cult of Odran'),
    text: L('Une secte mystérieuse qui se mêle des affaires de l’au-delà (annonce officielle). D’après le wiki, elle sévit à Xotecha, s’oppose à l’Ordre de la nuit sans lune et tient son nom de Lord Odran, le premier mortel à avoir ouvert un portail vers les Brumes.', 'A mysterious cult meddling in the affairs of the afterlife (official announcement). According to the wiki, it operates on Xotecha, opposes the Order of the Moonless Night and is named after Lord Odran, the first mortal to open a portal to the Mists.'),
  },
  {
    id: 'golems', nature: 'mixed', title: L('Les golems anciens', 'Ancient Golems'), img: art('golem', true),
    text: L('Annoncés parmi les nouveaux alliés et ennemis, avec un combat contre un golem de la jungle dans les images officielles. Dans le projet Utopia, des golems façonnés par les Dieux anciens gardaient déjà l’île.', 'Announced among the new allies and foes, with a fight against a jungle golem in the official images. In the Utopia project, golems made by the Old Gods already guarded the island.'),
  },
];

export const THEORIES = [
  L('Le chronomancien d’Utopia est devenu une spécialisation d’élite de l’envoûteur dans Guild Wars 2 ; Odran étudiait justement les distorsions temporelles. Afterlife pourrait raconter l’origine de ce savoir.', 'Utopia’s chronomancer became a mesmer elite specialization in Guild Wars 2, and Odran studied temporal distortions. Afterlife might tell where that knowledge came from.'),
  L('« L’adversaire qui revient de l’ombre » : ArenaNet ne l’a pas nommé. Un lien avec Odran ou avec les Dieux anciens de Xotecha est possible, rien ne le confirme.', 'The “adversary returning from the shadows” is unnamed. A link with Odran or with Xotecha’s Old Gods is possible; nothing confirms it.'),
];

// ------------------------------------------------------------------ L'Informe (le donjon)
// st : 'confirmed' (annonce, page Steam ou communiqué d'ArenaNet) ou 'demo' (vu dans les parties d'essai de décembre
// 2026, peut encore changer). À revoir le jour de la sortie.
export const RUN_STEPS = [
  { st: 'demo', t: L('Choisir son départ', 'Pick your start'), d: L('Dix professions au choix. On part avec deux compétences de base, un équipement simple et de quoi ressusciter un allié.', 'Ten professions to choose from. You start with two basic skills, simple gear and a way to resurrect an ally.') },
  { st: 'confirmed', t: L('Laisser son inventaire dehors', 'Leave your inventory behind'), d: L('On entre avec son personnage habituel, mais sa progression et son inventaire ne comptent pas dans l’Informe.', 'You enter with your usual character, but its progression and inventory do not count inside the Unformed.') },
  { st: 'demo', t: L('Nettoyer la manche', 'Clear the round'), d: L('Chaque manche se joue dans une arène avec des groupes d’ennemis venus de tout Guild Wars et des ennemis nommés à abattre.', 'Each round is an arena with packs of enemies from all over Guild Wars and named foes to hunt down.') },
  { st: 'demo', t: L('Prendre une compétence sur trois', 'Take one skill out of three'), d: L('Après la manche : de l’or, parfois un objet, et trois compétences tirées au hasard. On en garde une, on relance le tirage, ou on prend de l’or à la place.', 'After the round: gold, sometimes an item, and three random skills. Keep one, reroll, or take gold instead.') },
  { st: 'demo', t: L('Vaincre un boss', 'Beat a boss'), d: L('Une manche de boss réussie donne le choix parmi des compétences plus puissantes.', 'Surviving a boss round offers a choice of stronger skills.') },
  { st: 'demo', t: L('Surveiller les Fils du destin', 'Watch the Threads of Fate'), d: L('Ce compteur est commun à l’équipe : 4 au départ dans la démo. Il semble baisser à chaque mort. Si toute l’équipe tombe, la partie s’arrête.', 'This counter is shared by the team: 4 at the start in the demo. It appears to drop with each death. If the whole team falls, the run ends.') },
  { st: 'confirmed', t: L('Garder ses récompenses', 'Keep your rewards'), d: L('Certaines aident les parties suivantes, d’autres sont permanentes et servent dans le reste du jeu. La barre de compétences, elle, reste dans le donjon.', 'Some help later runs, others are permanent and work in the rest of the game. The skill bar itself stays in the dungeon.') },
];

export const RUN_FACTS = [
  { st: 'demo', v: '1 à 4', vEn: '1 to 4', k: L('joueurs ; les personnages du jeu complètent l’équipe', 'players; henchmen fill the team') },
  { st: 'demo', v: '20', k: L('niveau du personnage dans l’Informe', 'character level inside the Unformed') },
  { st: 'demo', v: '1 000+', vEn: '1,000+', k: L('compétences dans le tirage', 'skills in the draw') },
  { st: 'demo', v: '3', k: L('compétences proposées à chaque manche', 'skills offered each round') },
  { st: 'demo', v: '4', k: L('Fils du destin au départ', 'Threads of Fate at the start') },
];

export const DWELLERS = [
  { img: 'golem', st: 'demo', t: L('Le golem gardien', 'Golem Guardian'), d: L('Boss de niveau 29 vu dans les parties d’essai. La quête « Clast’s Eye » demande de vaincre un gardien pour récupérer l’œil de Clast, un golem rencontré en chemin.', 'Level 29 boss seen in the test runs. The quest “Clast’s Eye” asks you to defeat a Guardian to retrieve the eye of Clast, a golem met along the way.') },
  { img: 'cenote', st: 'confirmed', t: L('Les golems anciens', 'Ancient Golems'), d: L('Faits de blocs de pierre sculptés, ils hantent les cénotes et les temples de Xotecha.', 'Built from carved stone blocks, they haunt the cenotes and temples of Xotecha.') },
  { img: 'guerriers', st: 'confirmed', t: L('Guerriers à plumes', 'Feathered warriors'), d: L('Visibles sur deux images officielles, aux côtés d’un personnage joueur. ArenaNet n’a pas encore donné leur nom ni leur camp.', 'Shown in two official images next to a player character. ArenaNet has not given their name or side yet.') },
  { img: 'portails', st: 'confirmed', t: L('Les Cauchemars et le Culte d’Odran', 'Nightmares and the Cult of Odran'), d: L('Esprits devenus rage pure d’un côté, secte qui se mêle de l’au-delà de l’autre. Leur apparence n’est pas encore détaillée.', 'Spirits turned to pure rage on one side, a cult meddling with the afterlife on the other. Their looks are not detailed yet.') },
];

export const LAUNCH_TODO = [
  L('La liste des boss, avec leurs compétences et comment les battre', 'The boss list, with their skills and how to beat them'),
  L('Les compétences qu’on peut tirer, filtrables par profession', 'The skills you can draw, filtered by profession'),
  L('Les améliorations achetées avec l’or pendant une partie', 'The upgrades bought with gold during a run'),
  L('Les récompenses permanentes, à cocher', 'Permanent rewards, as a checklist'),
];

// ------------------------------------------------------------------ Xotecha : lieux visibles sur les images officielles
// Aucun nom de lieu n'est annoncé : les titres sont des descriptions de l'appli, signalées comme telles à l'écran.
export const PLACES = [
  { img: 'iles', t: L('Les îles suspendues', 'The hanging isles'), d: L('Des îlots de jungle flottent dans le ciel des Brumes, sous une masse rocheuse renversée. Une allée d’arches dorées mène à un bâtiment perché.', 'Jungle islets float in the sky of the Mists beneath an upturned mass of rock. A path of golden arches leads to a perched building.') },
  { img: 'portails', t: L('La place des portails', 'The portal court'), d: L('Quatre portails alignés sous deux colosses ailés armés de lances, face à une lune noire. Dans Utopia, la Garde de l’Aigle veillait déjà sur l’île.', 'Four portals in a row beneath two winged colossi holding spears, facing a dark moon. In Utopia, the Eagle Guard already watched over the island.') },
  { img: 'jungle', t: L('La jungle aux ponts de corde', 'The rope-bridge jungle'), d: L('Des passerelles tendues entre les arbres au-dessus d’un cours d’eau encaissé.', 'Walkways strung between the trees above a deep stream.') },
  { img: 'tetes', t: L('La vallée des têtes géantes', 'The valley of giant heads'), d: L('Des visages de pierre colossaux, à moitié avalés par la végétation, autour d’un monument doré.', 'Colossal stone faces half swallowed by vegetation, around a golden monument.') },
  { img: 'cenote', t: L('Le temple inondé', 'The flooded temple'), d: L('Une salle aux murs gravés, les pieds dans l’eau, où des golems anciens montent la garde.', 'A hall with carved walls, knee-deep in water, where ancient golems stand guard.') },
  { img: 'golem', t: L('L’arène du golem', 'The golem’s arena'), d: L('Un temple envahi par les bambous. C’est ici que l’on affronte le golem gardien.', 'A temple overrun by bamboo. This is where you fight the Golem Guardian.') },
];
