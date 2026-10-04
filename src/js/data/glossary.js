// v0.65 (CDCF v2.0, lot 3 — DEB-21) : glossaire commun. Une seule base de termes, alimentée par les lexiques existants
// (End game GW2 : LFG, rôles, mécaniques, raids, fractales ; Kamadan GW1) et par Bien débuter (combat, général).
// Chaque terme : { id, term, long, def: [fr, en], ex: [fr, en], cat, game, icon?, source }. Aucun terme défini en double :
// les modules End game et Kamadan continuent d'utiliser leurs propres tables, importées ici.
// v0.71 — lexique End-Game refondu (par contenu) : eg-lexicon.js
import { LEXICON2, LEX_CATS } from './eg-lexicon.js';
import { LEXICON as KAMADAN } from './gw1-trade-lexicon.js';
import { LEXICON as COMBAT } from '../gw2/start/lexicon.js';

export const GLOSSARY_CATS = [
  ['combat', 'Combat', 'Combat'], ['general', 'Général', 'General'], ['lfg', 'Recherche de groupe', 'Group finder'], ['roles', 'Rôles', 'Roles'],
  ['raids', 'Raids', 'Raids'], ['fractals', 'Fractales', 'Fractals'], ['dungeons', 'Donjons', 'Dungeons'], ['economy', 'Économie', 'Economy'], ['kamadan', 'Commerce Kamadan (GW1)', 'Kamadan trade (GW1)'],
];

/** Termes généraux rédigés pour Bien débuter (DEB-15 à DEB-20). */
const GENERAL = [
  ['Waypoint', ['Point de passage', 'Waypoint'], ['Téléporteur de carte ; se déverrouille en s’en approchant, coûte quelques pièces d’argent selon la distance.', 'Map teleporter; unlocked by approaching it, costs a few silver depending on distance.'], 'general'],
  ['Downscaling', ['Mise à niveau (downscaling)', 'Downscaling'], ['Votre niveau est abaissé à celui de la zone : une carte de bas niveau reste un défi (léger) et rapporte des récompenses de votre niveau.', 'Your level is scaled down to the zone: a low-level map stays a (mild) challenge and rewards at your level.'], 'general'],
  ['Meta', ['Méta-événement', 'Meta event'], ['Chaîne d’événements d’une carte qui culmine sur un boss ou une phase finale, souvent à heure fixe (voir Timers).', 'Map-wide chain of events culminating in a boss or final phase, often at fixed times (see Timers).'], 'general'],
  ['Tome', ['Tome de connaissance', 'Tome of Knowledge'], ['Objet qui donne un niveau entier ; gagné via la Chambre des Sorciers, le McM, les connexions quotidiennes.', 'Item granting one full level; earned from the Wizard’s Vault, WvW, daily login.'], 'general'],
  ['Boost80', ['Boost niveau 80', 'Level-80 boost'], ['Objet d’extension qui monte un personnage au 80 avec un équipement exotique de base. À utiliser plutôt sur un second personnage.', 'Expansion item raising a character to 80 with basic exotic gear. Better used on a second character.'], 'general'],
  ['Mastery', ['Maîtrise', 'Mastery'], ['Progression de compte après le niveau 80 : points de maîtrise + expérience → planeur, montures, mécaniques des cartes.', 'Account progression after level 80: mastery points + experience → gliding, mounts, map mechanics.'], 'general'],
  ['HeroPoint', ['Point de héros', 'Hero point'], ['Monnaie d’entraînement des compétences et spécialisations : 1 par niveau, 1 par défi en Tyrie centrale, 10 par défi d’extension.', 'Currency to train skills and specializations: 1 per level, 1 per core Tyria challenge, 10 per expansion challenge.'], 'general'],
  ['Karma', ['Karma', 'Karma'], ['Monnaie liée au compte, gagnée en événements ; dépensée chez les marchands de cœur et aux temples d’Orr (exotiques).', 'Account-bound currency earned from events; spent at heart vendors and Orr temples (exotics).'], 'economy'],
  ['Gems', ['Gemmes', 'Gems'], ['Monnaie premium, achetable en argent réel ou convertible depuis l’or du jeu (et inversement) dans l’échange de monnaie.', 'Premium currency, bought with real money or converted from in-game gold (and back) in the currency exchange.'], 'economy'],
  ['SpiritShard', ['Éclat d’esprit', 'Spirit Shard'], ['Gagné à chaque « niveau » après le 80 ; sert à la Forge mystique et à la fabrication légendaire.', 'Earned at each “level” past 80; used at the Mystic Forge and for legendary crafting.'], 'economy'],
  ['Laurel', ['Laurier', 'Laurel'], ['Monnaie des connexions et de la Chambre des Sorciers : bijoux élevés, infusions, sacs de matériaux.', 'Login and Wizard’s Vault currency: ascended trinkets, infusions, material bags.'], 'economy'],
  ['TP', ['Comptoir (Hôtel des ventes)', 'Trading Post'], ['Marché des joueurs : vendre à l’offre d’achat (immédiat) ou lister au prix voulu ; 5 % de frais de mise en vente + 10 % à la vente.', 'Player market: sell to buy orders (instant) or list at your price; 5% listing fee + 10% sale tax.'], 'economy'],
  ['Ecto', ['Boule d’ectoplasme', 'Glob of Ectoplasm'], ['Matériau de référence du niveau 80, obtenu en recyclant les objets rares avec un kit de maître ou mieux.', 'Reference level-80 material, salvaged from rare items with a master’s kit or better.'], 'economy'],
  ['Salvage', ['Recyclage', 'Salvage'], ['Détruire un objet pour récupérer des matériaux (et parfois l’amélioration). Le kit choisi décide des chances.', 'Destroy an item to recover materials (and sometimes the upgrade). The kit used decides the odds.'], 'economy'],
  ['MaterialStorage', ['Stockage de matériaux', 'Material storage'], ['Onglet de la banque qui range automatiquement les matériaux d’artisanat (bouton « Déposer les matériaux » dans l’inventaire).', 'Bank tab that automatically stores crafting materials (“Deposit materials” button in the inventory).'], 'economy'],
  ['Commander', ['Tag de commandant / mentor', 'Commander / mentor tag'], ['Icône au-dessus d’un joueur qui mène un groupe public (méta, McM). Le tag de mentor (pomme) signale quelqu’un qui aide les nouveaux.', 'Icon above a player leading a public group (meta, WvW). The mentor tag (apple) marks someone helping newcomers.'], 'general'],
  ['Squad', ['Escouade', 'Squad'], ['Groupe jusqu’à 50 joueurs, mené par un commandant ; les méta-événements et le McM se jouent en escouade.', 'Group of up to 50 players, led by a commander; metas and WvW are played in squads.'], 'general'],
  ['LFGPanel', ['Recherche de groupe (panneau)', 'Looking For Group panel'], ['Panneau (touche Y) listant les groupes ouverts par catégorie : monde ouvert, donjons, fractales, raids…', 'Panel (Y key) listing open groups by category: open world, dungeons, fractals, raids…'], 'lfg'],
  ['WvW', ['McM (Monde contre Monde)', 'WvW (World versus World)'], ['Guerre à grande échelle entre trois serveurs sur quatre cartes : sièges, forts, escouades.', 'Large-scale war between three servers on four maps: sieges, keeps, squads.'], 'general'],
  ['sPvP', ['JcJ structuré', 'Structured PvP'], ['Arènes 5 contre 5 à équipement égalisé : tout le monde est niveau 80 avec les mêmes statistiques disponibles.', '5v5 arenas with equalized gear: everyone is level 80 with the same available stats.'], 'general'],
  ['Fractal', ['Fractale', 'Fractal'], ['Donjon court à 5 joueurs, 100 niveaux de difficulté ; au-delà du 20, il faut de la résistance à l’agonie.', 'Short 5-player dungeon, 100 difficulty tiers; past 20 you need agony resistance.'], 'fractals'],
  ['Strike', ['Rencontre (Strike mission)', 'Strike mission'], ['Combat de boss unique à 10 joueurs, porte d’entrée vers les raids.', 'Single 10-player boss fight, the gateway to raids.'], 'raids'],
  ['Dungeon', ['Donjon', 'Dungeon'], ['Instance à 5 joueurs de l’époque du jeu de base (niveaux 30 à 80) : histoire puis chemins explorables.', '5-player instance from the base game era (levels 30 to 80): story then explorable paths.'], 'general'],
  ['Festival', ['Festival', 'Festival'], ['Événements saisonniers (Fête du Dragon, Halloween, Hivernel, Super Adventure Box…) avec récompenses dédiées.', 'Seasonal events (Dragon Bash, Halloween, Wintersday, Super Adventure Box…) with dedicated rewards.'], 'general'],
  ['WizardsVault', ['Chambre des Sorciers', 'Wizard’s Vault'], ['Système d’objectifs quotidiens, hebdomadaires et de saison qui remplace les anciens quotidiens ; récompenses en acclamations astrales.', 'Daily, weekly and seasonal objective system replacing the old dailies; rewards in Astral Acclaim.'], 'general'],
  ['Mounts', ['Montures', 'Mounts'], ['Raptor, sauteur, skimmer, griffon, scarabée… chacune a une capacité de déplacement propre (Path of Fire et suivants).', 'Raptor, springer, skimmer, griffon, beetle… each has its own movement ability (Path of Fire onward).'], 'general'],
  ['Glider', ['Planeur', 'Glider'], ['Première maîtrise de Heart of Thorns : planer depuis n’importe quelle hauteur.', 'First Heart of Thorns mastery: glide from any height.'], 'general'],
  ['Relic', ['Relique', 'Relic'], ['Emplacement d’équipement (Secrets of the Obscure) qui porte un effet autrefois donné par le 6e bonus de rune.', 'Gear slot (Secrets of the Obscure) carrying an effect formerly given by the 6th rune bonus.'], 'general'],
  ['AgonyResistance', ['Résistance à l’agonie', 'Agony Resistance'], ['Statistique des infusions nécessaire dans les fractales de niveau 20 et plus.', 'Infusion stat required in fractals tier 20 and above.'], 'fractals'],
  ['BuildTemplate', ['Modèle de build', 'Build template'], ['Code [&DQ…] qui enregistre spécialisations, aptitudes et compétences ; se colle dans le panneau Héros → Build.', '[&DQ…] code storing specializations, traits and skills; paste it in Hero panel → Build.'], 'general'],
];

function fromEndgame() {
  const CAT = { general: 'lfg', roles: 'roles', raids: 'raids', strikes: 'raids', fractals: 'fractals', dungeons: 'dungeons' };
  return LEXICON2.map((e) => { const c = LEX_CATS.find((x) => x.id === e.cat);
    return { id: `eg:${e.cat}:${e.term}`, term: e.term, long: e.variants.join(' · '), def: [e.meaning.fr, e.meaning.en], ex: e.example ? [e.example, e.example] : null, cat: CAT[e.cat] || 'general', game: 'gw2', group: [c.fr, c.en], source: 'endgame', go: e.go }; });
}
function fromKamadan() { return KAMADAN.map(([term, v]) => ({ id: `kam:${term}`, term, long: '', def: [v.fr, v.en], ex: null, cat: 'kamadan', game: 'gw1', source: 'kamadan' })); }
function fromCombat() { return COMBAT.map((t) => ({ id: `combat:${t.id}`, term: t.fr, termEn: t.en, long: '', def: [t.effect[0], t.effect[1]], ex: [t.more[0], t.more[1]], cat: 'combat', game: 'gw2', icon: t.icon, source: 'start' })); }
function fromGeneral() { return GENERAL.map(([id, name, def, cat]) => ({ id: `gen:${id}`, term: name[0], termEn: name[1], long: '', def, ex: null, cat, game: 'gw2', source: 'start' })); }

let cache = null;
/** Tous les termes, sans doublon (clé : terme normalisé + jeu). */
export function glossary() {
  if (cache) return cache;
  const all = [...fromCombat(), ...fromGeneral(), ...fromEndgame(), ...fromKamadan()];
  const seen = new Set(); cache = [];
  for (const t of all) { const k = `${t.game}:${String(t.term).toLowerCase()}`; if (seen.has(k)) continue; seen.add(k); cache.push(t); }
  return cache;
}
export const EG_CATS = LEX_CATS.map((c) => [c.id, c.fr, c.en]);
