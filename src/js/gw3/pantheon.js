// Guild Wars 3 — Panthéon (Hall of Monuments) étendu, ouvert dans Guild Wars 2 le 8 décembre 2026.
// Relevé le 01/12/2026. Chaque information porte un niveau de certitude :
//   official  écrit par ArenaNet (site guildwars2.com / guildwars3.com, comptes officiels)
//   reported  rapporté par la presse ou un site de fans d'après un aperçu ou une annonce d'ArenaNet
//              que nous n'avons pas pu lire nous-mêmes
//   unknown   pas encore annoncé
// Les théories sont à part et toujours présentées comme telles.

const L = (fr, en) => ({ fr, en });

export const OPENS = '2026-12-08';

// ---------------------------------------------------------------- sources
export const PSRC = {
  future: { name: L('ArenaNet — « The Future of the Guild Wars Franchise »', 'ArenaNet — “The Future of the Guild Wars Franchise”'), date: '2026-06-06', url: 'https://www.guildwars2.com/en/news/future-of-the-guild-wars-franchise/', official: true },
  philo: { name: L('ArenaNet — « Our Guild Wars Philosophy »', 'ArenaNet — “Our Guild Wars Philosophy”'), date: '2026-06-16', url: 'https://www.guildwars3.com/en/news/our-guild-wars-philosophy', official: true },
  roadmap: { name: L('ArenaNet — feuille de route « Code of Creation »', 'ArenaNet — “Code of Creation” roadmap'), date: '2026-09-08', url: 'https://www.guildwars2.com/en/news/code-of-creation-concludes-visions-of-eternity-on-september-15/', official: true },
  social: { name: L('Comptes officiels Guild Wars 2 (X, Facebook, Instagram)', 'Official Guild Wars 2 accounts (X, Facebook, Instagram)'), date: '2026-11-25', url: 'https://gw3info.com/hall-of-monuments/', official: true, relayed: true },
  pcgames: { name: L('PC Games — premiers succès qualifiants', 'PC Games — first qualifying achievements'), date: '2026-11-26', url: 'https://www.pcgames.de/Guild-Wars-3-Spiel-78202/News/Guild-Wars-3-rewards-your-hard-work-in-GW2-first-qualifying-achievements-revealed-1561169/' },
  happy: { name: L('HappyGamer — le Panthéon étendu ouvre le 8 décembre', 'HappyGamer — expanded Hall of Monuments opens December 8'), date: '2026-11-25', url: 'https://happygamer.com/guild-wars-2-expanded-hall-of-monuments-december-8-183385/' },
  gw3info: { name: L('GW3info — suivi du Panthéon (site de fans)', 'GW3info — Hall of Monuments tracker (fan site)'), date: '2026-12-01', url: 'https://gw3info.com/hall-of-monuments/' },
  celebrate: { name: L('ArenaNet — « Celebrating the Announcement of Guild Wars 3 »', 'ArenaNet — “Celebrating the Announcement of Guild Wars 3”'), date: '2026-06-05', url: 'https://www.guildwars2.com/en/news/celebrating-the-announcement-of-guild-wars-3/', official: true },
  davis: { name: L('ArenaNet (Josh Davis) — « GW2’s December Update and 2027 Plans »', 'ArenaNet (Josh Davis) — “GW2’s December Update and 2027 Plans”'), date: '2026-12-01', url: 'https://en-forum.guildwars2.com/topic/178849-gw2s-december-update-and-2027-plans/', official: true, relayed: true },
};

// ---------------------------------------------------------------- l'essentiel
const K = (level, fr, en, ...src) => ({ level, text: L(fr, en), src });
export const KEY_FACTS = [
  K('official', 'Le « Panthéon » est le nom français du Hall of Monuments. Sa version étendue arrive dans Guild Wars 2 avec la mise à jour du 8 décembre 2026, le jour où commence la Fête de l’Hiver.', 'The expanded Hall of Monuments arrives in Guild Wars 2 with the December 8, 2026 update, the day Wintersday begins.', 'roadmap', 'social', 'happy'),
  K('official', 'Il permet de « commencer à gagner des récompenses pour Guild Wars 3 » en jouant à Guild Wars 2.', 'It lets players “start earning rewards for Guild Wars 3” by playing Guild Wars 2.', 'roadmap'),
  K('official', 'C’est le début d’un chantier de près d’un an : ArenaNet repasse sur chaque époque de Guild Wars 2 et ajoute des objectifs au fur et à mesure.', 'It starts a project of nearly a year: ArenaNet goes back through each era of Guild Wars 2 and adds objectives as it goes.', 'future'),
  K('reported', 'Les progrès déjà faits dans Guild Wars 2 comptent : rien n’est à refaire pour ce qui est déjà acquis.', 'Progress you already made in Guild Wars 2 counts: nothing you already have needs redoing.', 'social'),
  K('reported', 'Le Panthéon est une fenêtre de Guild Wars 2 (raccourci Maj + G), organisée en ensembles de récompenses. Le premier, « Fondamentaux », donne une récompense par lot de 7 objectifs remplis.', 'The Hall is a Guild Wars 2 window (Shift + G), organised into reward sets. The first one, “Fundamentals”, gives a reward for every 7 objectives completed.', 'social', 'gw3info'),
  K('reported', 'ArenaNet a montré des concepts d’armures (un chevalier noir et or, un mage de bataille au plastron à tête de lion) et un tatouage de visage, sans dire lesquels seront des récompenses de Guild Wars 3.', 'ArenaNet showed armour concepts (a black-and-gold knight, a battlemage with a lion breastplate) and a facial tattoo, without saying which will be Guild Wars 3 rewards.', 'pcgames', 'gw3info'),
  K('unknown', 'Les récompenses exactes dans Guild Wars 3, leur nombre et la façon de relier les comptes ne sont pas encore annoncés.', 'The exact Guild Wars 3 rewards, how many there are and how accounts are linked are not announced yet.', 'gw3info', 'pcgames'),
  K('unknown', 'Rien n’indique pour l’instant que le Panthéon de Guild Wars 1 compte pour Guild Wars 3.', 'Nothing says so far that the Guild Wars 1 Hall of Monuments counts for Guild Wars 3.', 'gw3info'),
];

// ---------------------------------------------------------------- ensembles de récompenses
// state : open (ouvert le 8/12) | next (prochain, date rapportée) | later (à venir, ordre chronologique des époques)
const S = (id, state, fr, en, whenFr = '', whenEn = '') => ({ id, state, name: L(fr, en), when: whenFr ? L(whenFr, whenEn) : null });
export const SETS = [
  S('fundamentals', 'open', 'Fondamentaux', 'Fundamentals', '8 décembre 2026', 'December 8, 2026'),
  S('pvp', 'shown', 'JcJ', 'PvP'),
  S('wvw', 'shown', 'McM', 'WvW'),
  S('central', 'next', 'Tyrie centrale', 'Central Tyria', 'février 2027', 'February 2027'),
  S('hot', 'later', 'Heart of Thorns', 'Heart of Thorns'),
  S('pof', 'later', 'Path of Fire', 'Path of Fire'),
  S('eod', 'later', 'End of Dragons', 'End of Dragons'),
  S('soto', 'later', 'Secrets of the Obscure', 'Secrets of the Obscure'),
  S('jw', 'later', 'Janthir Wilds', 'Janthir Wilds'),
  S('voe', 'later', 'Visions of Eternity', 'Visions of Eternity'),
];

// ---------------------------------------------------------------- objectifs connus
// check : nom de la vérification faite avec la clé API (voir gw3-legacy.js) ; null = à vérifier en jeu.
const O = (id, set, check, fr, en, dfr, den, ...src) => ({ id, set, check, name: L(fr, en), desc: L(dfr, den), src });
export const OBJECTIVES = [
  O('lvl80', 'fundamentals', 'lvl80', 'Maître de l’héroïsme', 'Master of Heroics', 'Monter un personnage au niveau 80.', 'Reach level 80 on one character.', 'social', 'gw3info'),
  O('map', 'fundamentals', null, 'Déjà vu, déjà fait', 'Been There, Done That', 'Terminer la carte de la Tyrie centrale avec un même personnage.', 'Complete the core Tyria map on one character.', 'social', 'gw3info', 'pcgames'),
  O('vistas', 'fundamentals', null, 'Panoramas découverts', 'Map Completion: Vistas Discovered', 'Voir 100 panoramas avec un même personnage.', 'View 100 vistas on one character.', 'social', 'gw3info'),
  O('ap5k', 'fundamentals', 'ap5000', 'Respected Achiever', 'Respected Achiever', 'Atteindre 5 000 points de succès sur le compte.', 'Earn 5,000 achievement points on the account.', 'social', 'gw3info'),
  O('ap10k', 'fundamentals', 'ap10000', 'Acclaimed Achiever', 'Acclaimed Achiever', 'Montré dans l’aperçu, condition coupée sur l’image. Le titre du même nom demande 10 000 points de succès.', 'Shown in the preview, requirement cut off in the image. The title of the same name takes 10,000 achievement points.', 'social', 'pcgames'),
  O('leg3', 'fundamentals', 'leg3', 'Triple menace légendaire', 'Legendary Weapon Triple Threat', 'Lier trois armes légendaires différentes.', 'Bind three unique legendary weapons.', 'social', 'gw3info'),
  O('incursion', 'fundamentals', null, 'Enquête incursive', 'Incursive Investigation', 'Terminer cinq succès d’Incursion fractale (disponibles toute l’année). Rapporte les gants Eikasia, Mists-Grasper.', 'Finish five Fractal Incursion achievements (available year-round). Awards the Eikasia, Mists-Grasper gloves.', 'gw3info', 'pcgames'),
  O('wardrobe', 'fundamentals', 'skins', 'Garde-robe', 'Wardrobe', 'Débloquer des apparences d’armes et d’armures. Le nombre demandé n’est pas connu.', 'Unlock weapon and armour skins. The target count is not known.', 'gw3info'),
];

// ---------------------------------------------------------------- calendrier du Panthéon
const C = (date, level, fr, en, src) => ({ date, level, text: L(fr, en), src });
export const CALENDAR = [
  C('2026-06-06', 'official', 'ArenaNet annonce une première mise à jour du Panthéon « plus tard dans l’année », puis près d’un an de retour sur chaque époque de GW2.', 'ArenaNet announces a first Hall of Monuments update “later this year”, then nearly a year revisiting each era of GW2.', 'future'),
  C('2026-06-16', 'official', '« Our Guild Wars Philosophy » : le Panthéon reliera les comptes GW2 à GW3 et récompensera l’investissement passé.', '“Our Guild Wars Philosophy”: the Hall will connect GW2 accounts to GW3 and reward past investment.', 'philo'),
  C('2026-09-08', 'official', 'La feuille de route place « Le Panthéon commence » en décembre, date à annoncer.', 'The roadmap lists “Hall of Monuments Begins” in December, date to be announced.', 'roadmap'),
  C('2026-11-19', 'reported', 'Teaser sur X avec des titres de l’ancien Panthéon, dont « God Walking Amongst Mere Mortals ».', 'X teaser featuring titles from the original Hall, including “God Walking Amongst Mere Mortals”.', 'gw3info'),
  C('2026-11-25', 'official', 'Date fixée : le Panthéon étendu ouvre le 8 décembre 2026. Les progrès existants comptent.', 'Date set: the expanded Hall opens on December 8, 2026. Existing progress counts.', 'social'),
  C('2026-12-01', 'reported', 'Aperçu de l’objectif « 100 panoramas » ; ArenaNet détaille le rythme 2027.', 'Preview of the “100 vistas” objective; ArenaNet details the 2027 pace.', 'davis'),
  C('2026-12-08', 'official', 'Ouverture dans Guild Wars 2 avec l’ensemble « Fondamentaux ».', 'Opens in Guild Wars 2 with the “Fundamentals” set.', 'social'),
  C('2027-02', 'reported', 'Ensemble « Tyrie centrale », puis un ajout environ tous les deux mois, extension par extension dans l’ordre chronologique.', '“Central Tyria” set, then an addition about every other month, expansion by expansion in chronological order.', 'davis'),
  C('2027-09', 'official', 'Première bêta de Guild Wars 3 (automne 2027).', 'First Guild Wars 3 beta (fall 2027).', 'celebrate'),
];

// ---------------------------------------------------------------- théories (jamais présentées comme des faits)
export const THEORIES = [
  { text: L('Le teaser du 19 novembre montrait « God Walking Amongst Mere Mortals », titre de Guild Wars 1 : le Panthéon de GW1 pourrait compter à son tour. ArenaNet ne l’a pas dit.', 'The November 19 teaser showed “God Walking Amongst Mere Mortals”, a Guild Wars 1 title: the GW1 Hall might count as well. ArenaNet has not said so.') },
  { text: L('Les concepts d’armures montrés (chevalier noir et or, mage de bataille au lion) seraient les apparences offertes dans Guild Wars 3, comme les armures « héritage » de 2012. La presse le pense, ArenaNet ne l’a pas confirmé.', 'The armour concepts shown (black-and-gold knight, lion battlemage) could be the skins granted in Guild Wars 3, like the 2012 “heritage” armours. The press thinks so; ArenaNet has not confirmed it.') },
  { text: L('Les cadenas sur les ensembles d’extensions suggèrent qu’il faudra posséder l’extension pour remplir ses objectifs. Ce n’est pas expliqué officiellement.', 'The padlocks on the expansion sets suggest you will need to own the expansion to complete its objectives. This is not officially explained.') },
];
