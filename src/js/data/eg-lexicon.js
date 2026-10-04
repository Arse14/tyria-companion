// Lexique refondu du End-Game (CDCF v2.0, § 5 — remplace END-13 et EVO-03).
// Une entrée : { term, variants: [...], cat, meaning: L, example: '…', go?: 'guide:id' | 'encounters#bit' | 'fractals' | 'raids' | 'prep' }
// Catégories : general | roles | raids | strikes | fractals | dungeons.
// Règle END-28 : « KP » n'existe qu'en raids / rencontres CM, « UFE » qu'en fractales ; les deux entrées se renvoient l'une à l'autre.
// Règle END-29 : une abréviation à plusieurs sens a une entrée par sens, avec le contexte qui tranche.

import { WINGS, BOSSES, ENCOUNTERS, EXPANSIONS } from './endgame.js';
import { ROLES2 } from './eg-roles.js';

const L = (fr, en) => ({ fr, en });
const E = (cat, term, variants, fr, en, example = '', go = null) => ({ cat, term, variants, meaning: L(fr, en), example, go });

export const LEX_CATS = [
  { id: 'general', fr: 'Général', en: 'General', col: '#e8c98a' },
  { id: 'roles', fr: 'Rôles et builds', en: 'Roles & builds', col: '#7fd18a' },
  { id: 'raids', fr: 'Raids', en: 'Raids', col: '#6bb4ff' },
  { id: 'strikes', fr: 'Rencontres de raid', en: 'Raid encounters', col: '#b48cff' },
  { id: 'fractals', fr: 'Fractales', en: 'Fractals', col: '#5fc9e6' },
  { id: 'dungeons', fr: 'Donjons', en: 'Dungeons', col: '#ff9a5c' },
];

// ---------------------------------------------------------------- général
const GENERAL = [
  E('general', 'LFG', ['Looking For Group'], 'Je cherche un groupe ; aussi le nom de la fenêtre « Recherche de groupe ».', 'I am looking for a group; also the name of the Group Finder window.', 'LFG W1 clean'),
  E('general', 'LFM', ['Looking For More'], 'Le groupe cherche encore des joueurs.', 'The group still needs players.', 'LFM 2 dps'),
  E('general', 'req', ['required', 'requis'], 'Condition obligatoire pour rejoindre.', 'Mandatory requirement to join.', '150 LI req'),
  E('general', 'exp', ['experienced', 'expérimenté'], 'Groupe qui ne veut pas expliquer : il faut connaître la rencontre.', 'Group that will not explain: you must know the encounter.', 'exp only'),
  E('general', 'training', ['train run', 'learning'], 'Groupe qui explique les mécaniques et accepte les wipes : idéal pour apprendre.', 'Group that explains mechanics and accepts wipes: ideal to learn.', 'W1 training all welcome'),
  E('general', 'chill', ['relax', 'semi-exp'], 'Groupe détendu : on connaît la rencontre mais sans exigence de performance.', 'Relaxed group: people know the encounter but performance is not demanded.', 'chill W3 run'),
  E('general', 'sell', ['selling', 'vente', 'achat de kill'], 'Groupe qui vend un kill ou un succès contre de l’or : vous ne jouez pas, vous payez.', 'Group selling a kill or achievement for gold: you pay, you do not play.', 'selling Dhuum CM 300g'),
  E('general', 'PUG', ['pick-up group', 'pugs'], 'Groupe formé d’inconnus via la Recherche de groupe.', 'Group of strangers from the Group Finder.', 'pug friendly'),
  E('general', 'static', ['statique', 'guild run'], 'Groupe fixe qui joue ensemble chaque semaine.', 'Fixed team playing together every week.', 'static recrute un heal'),
  E('general', 'train', ['raid train', 'full clear train'], 'Groupe qui enchaîne plusieurs ailes ou rencontres à la suite.', 'Group chaining several wings or encounters in a row.', 'train W1-W4'),
  E('general', 'full clear', ['FC', 'fullclear'], 'Toutes les ailes de raid de la semaine.', 'All raid wings of the week.', 'FC LFM heal'),
  E('general', 'clean', ['clear'], 'Toute l’aile, sans passer de boss.', 'The whole wing, no boss skipped.', 'W4 clean'),
  E('general', 'commander', ['comm', 'tag', 'commandant'], 'Le joueur qui porte le tag de commandant et dirige l’escouade.', 'The player wearing the commander tag who leads the squad.', 'suivez le tag'),
  E('general', 'sous-groupe', ['sub', 'subgroup', 'sub 1', 'sub 2'], 'Les 10 joueurs sont répartis en 2 groupes de 5 : la plupart des avantages ne touchent que son sous-groupe.', 'The 10 players are split into 2 groups of 5: most boons only reach your own subgroup.', 'sub 2 : qdps + heal alac', 'prep'),
  E('general', 'LI', ['Legendary Insight', 'Connaissance légendaire'], 'Monnaie de raid gagnée à chaque boss ; sert d’indicateur d’expérience dans les annonces.', 'Raid currency earned on each boss; used as an experience indicator in ads.', '50 LI'),
  E('general', 'LD', ['Legendary Divination', 'Divination légendaire'], 'Monnaie des modes défi de raid (ailes 5 à 7 CM) ; preuve d’expérience CM.', 'Currency from raid challenge modes (wings 5 to 7 CM); proof of CM experience.', '20 LD req'),
  E('general', 'KP', ['kill proof', 'killproof', 'kp.me'], 'Preuve d’avoir déjà vaincu la rencontre : aperçus légendaires (LI / LD), titres, succès CM, ou un lien kp.me. Terme de RAID et de rencontre CM : en fractales on parle d’UFE, jamais de KP.', 'Proof you already beat the encounter: legendary insights (LI / LD), titles, CM achievements, or a kp.me link. A RAID / CM-encounter term: in fractals people talk about UFE, never KP.', 'KP req, ping ou kp.me', 'prep'),
  E('general', 'ping', ['link', 'linker'], 'Afficher un objet, un titre ou un succès dans le chat pour prouver son expérience.', 'Show an item, title or achievement in chat to prove experience.', 'ping LI'),
  E('general', 'title', ['titre'], 'Titre obtenu par un succès de raid ou de fractale ; sert de preuve d’expérience.', 'Title from a raid or fractal achievement; used as proof of experience.', 'title req'),
  E('general', 'CC', ['crowd control', 'breakbar', 'barre', 'defiance'], 'Contrôle (étourdir, repousser, geler…) qui vide la barre de défiance du boss.', 'Control effects (stun, knockback, chill…) that break the boss’s defiance bar.', 'CC la barre à 50 %'),
  E('general', 'AoE', ['area of effect', 'zone'], 'Attaque ou cercle de zone au sol : on sort des orange / rouge, on entre dans les verts.', 'Area attack or ground circle: leave orange / red, enter green.', 'sortez de l’AoE'),
  E('general', 'aggro', ['agro', 'fixate'], 'Le joueur que le boss vise ; le tank la garde grâce à sa robustesse ou sa proximité.', 'The player the boss targets; the tank keeps it through toughness or proximity.', 'le tank a l’aggro'),
  E('general', 'cleave', ['cleaver'], 'Dégâts qui touchent plusieurs cibles à la fois (adds + boss).', 'Damage hitting several targets at once (adds + boss).', 'cleave les adds'),
  E('general', 'boon strip', ['boon rip', 'strip', 'retrait d’avantages', 'boon removal'], 'Retirer les avantages du boss (certains sont imbattables tant qu’ils en ont).', 'Removing the boss’s boons (some cannot be beaten while they have them).', 'need strip'),
  E('general', 'pre-stack', ['prestack', 'pre stack'], 'Se regrouper avant le combat pour partager les avantages (pouvoir, célérité…) dès la première seconde.', 'Grouping up before the fight to share boons (might, quickness…) from the first second.', 'prestack avant pull'),
  E('general', 'pull', ['pull le boss', 'engage'], 'Démarrer le combat ; aussi attirer un ennemi vers le groupe.', 'Start the fight; also pulling an enemy to the group.', 'pull dans 10 s'),
  E('general', 'wipe', ['wiper'], 'Tout le groupe est mort : on recommence.', 'The whole group died: restart.', 'wipe à 20 %'),
  E('general', 'DPS check', ['dps race'], 'Passage où seuls des dégâts suffisants permettent de continuer (seuil de PV à atteindre avant une attaque mortelle ou l’enrage).', 'A section where only enough damage lets you continue (HP threshold before a lethal attack or the enrage).', 'gros DPS check à 10 %'),
  E('general', 'enrage', ['enrage timer'], 'Minuteur au-delà duquel le boss devient quasi imbattable (dégâts multipliés ou mort instantanée).', 'Timer after which the boss becomes practically unbeatable (multiplied damage or instant death).', 'enrage 8:00'),
  E('general', 'burn', ['burn phase'], 'Phase où tout le monde met un maximum de dégâts.', 'Phase where everyone deals maximum damage.', 'burn après le CC'),
  E('general', 'stack', ['stacker'], 'Se regrouper sur un point pour partager soins et avantages.', 'Group up on one spot to share heals and boons.', 'stack sous le boss'),
  E('general', 'adds', ['mobs', 'sbires'], 'Monstres secondaires qui apparaissent pendant le combat.', 'Secondary enemies spawning during the fight.', 'tuez les adds'),
  E('general', 'res', ['rez', 'resurrect', 'relever'], 'Relever un allié à terre ou mort.', 'Revive a downed or dead ally.', 'res le heal'),
  E('general', 'greens', ['green', 'cercle vert'], 'Cercle vert à remplir à plusieurs joueurs avant son explosion.', 'Green circle to fill with several players before it bursts.', 'greens à 4'),
  E('general', 'split', ['split phase', 'séparation'], 'Phase où le boss disparaît ou se divise et où des adds prennent le relais.', 'Phase where the boss vanishes or splits and adds take over.', 'split à 66 %'),
  E('general', 'intermission', ['transition'], 'Passage entre deux phases (invulnérabilité, barre de défiance, déplacement).', 'Passage between two phases (invulnerability, defiance bar, movement).', 'intermission : CC'),
  E('general', 'mech', ['mécanique', 'mechanic'], 'Une attaque ou un événement à gérer d’une façon précise.', 'An attack or event that must be handled in a specific way.', 'connaître les mechs'),
  E('general', '/gg', ['gg', 'reset'], 'Commande qui tue tout le groupe pour recommencer plus vite.', 'Command that kills the whole group to restart faster.', '/gg et on repull'),
  E('general', 'lego', ['legendary', 'légendaire'], 'Objet légendaire ; en LFG, « lego armor » = joueur qui farme l’armure légendaire de raid.', 'Legendary item; in the LFG, “lego armor” means a player farming raid legendary armor.', 'farm lego armor'),
  E('general', 'emboldened', ['enhardi', 'embolden'], 'Bonus hebdomadaire sur une aile : jusqu’à 5 stacks de bonus de dégâts, PV et soins pour aider les débutants.', 'Weekly bonus on one wing: up to 5 stacks of damage, HP and healing bonus to help beginners.', 'W2 emboldened'),
  E('general', 'bounty', ['prime', 'primes du jour'], 'Prime de raid quotidienne : 4 boss ou rencontres récompensés en plus chaque jour.', 'Daily raid bounty: 4 bosses or encounters give extra rewards each day.', 'bounty run'),
  E('general', 'QP', ['quickplay', 'partie rapide'], 'La Recherche de groupe vous place sur une rencontre au hasard ; 10 par semaine récompensées.', 'The Group Finder queues you into a random encounter; 10 per week rewarded.', 'QP 3/10'),
  E('general', 'mote', ['challenge mote', 'mote de défi'], 'Objet dans l’instance qui active le mode défi.', 'Object in the instance that activates the challenge mode.', 'activer le mote'),
  E('general', 'vocal', ['voice', 'discord', 'TS'], 'Le groupe utilise un chat vocal pour annoncer les mécaniques.', 'The group uses voice chat to call mechanics.', 'vocal obligatoire'),
  E('general', 'all welcome', ['welcome', 'tous bienvenus'], 'Tout le monde est accepté, débutants compris.', 'Everyone is welcome, beginners included.', 'W1 all welcome'),
  E('general', 'only', ['uniquement'], 'Uniquement : marque une exigence.', 'Only: marks a requirement.', 'exp only'),
];

// ---------------------------------------------------------------- rôles et builds
const BUILD_ABBR = [
  ['HAM', 'Heal Alac Mechanist', 'Soigneur alacrité Mécaniste (Ingénieur) : le build de soigneur le plus répandu.', 'Heal Alacrity Mechanist (Engineer): the most common healer build.'],
  ['HFB', 'Heal Firebrand', 'Soigneur célérité Incendiaire (Gardien).', 'Heal Quickness Firebrand (Guardian).'],
  ['HAT', 'Heal Alac Tempest', 'Soigneur alacrité Cataclyste (Élémentaliste).', 'Heal Alacrity Tempest (Elementalist).'],
  ['HAD', 'Heal Alac Druid', 'Soigneur alacrité Druide (Rôdeur) : esprits et soins puissants.', 'Heal Alacrity Druid (Ranger): spirits and strong healing.'],
  ['HAS', 'Heal Alac Scourge', 'Soigneur alacrité Fléau (Nécromant) : barrière et relevés.', 'Heal Alacrity Scourge (Necromancer): barrier and revives.'],
  ['qFB', 'quick Firebrand', 'Incendiaire DPS célérité (souvent altérations : cqFB).', 'Quickness DPS Firebrand (often condition: cqFB).'],
  ['qHerald', 'quick Herald / qHer', 'Héraut DPS célérité (Revenant), puissance ou altérations.', 'Quickness DPS Herald (Revenant), power or condition.'],
  ['aRen', 'alac Renegade', 'Renégat DPS alacrité (Revenant).', 'Alacrity DPS Renegade (Revenant).'],
  ['cVirt', 'condi Virtuoso', 'Virtuose DPS altérations (Envoûteur) : à distance, très joué.', 'Condition DPS Virtuoso (Mesmer): ranged, very popular.'],
  ['pVirt', 'power Virtuoso', 'Virtuose DPS puissance (Envoûteur).', 'Power DPS Virtuoso (Mesmer).'],
  ['cMech', 'condi Mechanist', 'Mécaniste DPS altérations (Ingénieur) : simple à jouer.', 'Condition DPS Mechanist (Engineer): easy to play.'],
  ['aMech', 'alac Mechanist', 'Mécaniste DPS alacrité (Ingénieur).', 'Alacrity DPS Mechanist (Engineer).'],
  ['cScourge', 'condi Scourge / cScg', 'Fléau DPS altérations (Nécromant).', 'Condition DPS Scourge (Necromancer).'],
  ['pReaper', 'power Reaper', 'Faucheur DPS puissance (Nécromant).', 'Power DPS Reaper (Necromancer).'],
  ['cHarb', 'condi Harbinger', 'Augure DPS altérations (Nécromant).', 'Condition DPS Harbinger (Necromancer).'],
  ['DH', 'Dragonhunter', 'Draconnier DPS puissance (Gardien).', 'Power DPS Dragonhunter (Guardian).'],
  ['WB', 'Willbender', 'Ployeur DPS puissance ou alacrité (Gardien).', 'Willbender, power DPS or alacrity (Guardian).'],
  ['qScrapper', 'quick Scrapper', 'Mécatronicien célérité (Ingénieur), DPS ou soigneur.', 'Quickness Scrapper (Engineer), DPS or healer.'],
  ['aSpecter', 'alac Specter', 'Spectre alacrité (Voleur), DPS ou soigneur.', 'Alacrity Specter (Thief), DPS or healer.'],
  ['cSlb', 'condi Soulbeast', 'Âme-de-bête DPS altérations (Rôdeur).', 'Condition DPS Soulbeast (Ranger).'],
  ['qDeadeye', 'quick Deadeye', 'Sniper DPS célérité (Voleur).', 'Quickness DPS Deadeye (Thief).'],
  ['qCata', 'quick Catalyst', 'Catalyseur DPS célérité (Élémentaliste).', 'Quickness DPS Catalyst (Elementalist).'],
  ['cBers', 'condi Berserker', 'Berserker DPS altérations (Guerrier).', 'Condition DPS Berserker (Warrior).'],
  ['Bladesworn', 'alac Bladesworn', 'Lame-jurée alacrité (Guerrier), DPS ou soigneur.', 'Alacrity Bladesworn (Warrior), DPS or healer.'],
];
const ROLE_ENTRIES = Object.entries(ROLES2).map(([k, r]) => E('roles', r.fr, [r.en, ...r.abbr], r.def.fr, r.def.en, r.abbr[0] ? `need ${r.abbr[0]}` : '', 'prep'));
const ROLES_EXTRA = [
  E('roles', 'alac', ['alacrité', 'alacrity'], 'Avantage qui accélère la recharge des compétences ; un joueur par sous-groupe le fournit.', 'Boon that speeds up skill recharge; one player per subgroup provides it.', 'adps = DPS qui donne l’alac', 'prep'),
  E('roles', 'quick', ['célérité', 'quickness'], 'Avantage qui accélère les actions ; un joueur par sous-groupe le fournit.', 'Boon that speeds up actions; one player per subgroup provides it.', 'qheal = soigneur célérité', 'prep'),
  E('roles', 'Boon DPS', ['boon dps', 'boondps', 'support dps'], 'DPS hybride qui maintient la célérité ou l’alacrité à 100 % sur son sous-groupe.', 'Hybrid DPS keeping quickness or alacrity at 100% on its subgroup.', '1 heal + 1 boon dps + 3 dps', 'prep'),
  E('roles', 'soft-trinité', ['trinité', 'trinity', 'dps / boons / soins'], 'Les trois fonctions d’un groupe GW2 : dégâts, avantages, soins ; chaque joueur en couvre une ou deux.', 'The three functions of a GW2 group: damage, boons, healing; each player covers one or two.', '', 'prep'),
  ...BUILD_ABBR.map(([a, v, fr, en]) => E('roles', a, v.split(' / '), fr, en, `LFM ${a}`)),
];

// ---------------------------------------------------------------- raids
const RAID_TERMS = [
  E('raids', 'W1 … W8', ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'wing'], 'Aile de raid 1 à 8 ; « W1-4 » = les quatre premières.', 'Raid wing 1 to 8; “W1-4” = the first four.', 'LFM W1-4', 'raids'),
  E('raids', 'CM', ['challenge mode', 'mode défi'], 'Mode défi d’un boss de raid ou d’une rencontre : plus difficile, récompenses en plus. Hors contexte de donjon (où CM = Manoir de Caudecus).', 'Challenge mode of a raid boss or encounter: harder, extra rewards. Outside dungeon context (where CM = Caudecus’s Manor).', 'W4 CM'),
  E('raids', 'LCM', ['legendary challenge mode', 'mode défi légendaire'], 'Mode défi légendaire, encore plus dur, sur certaines rencontres (Cour du vieux Lion, Temple des moissons, Temple de Febe…).', 'Legendary challenge mode, even harder, on some encounters (Old Lion’s Court, Harvest Temple, Temple of Febe…).', 'OLC LCM exp'),
  E('raids', 'NM', ['normal mode', 'mode normal'], 'Mode normal.', 'Normal mode.', 'KO NM'),
  E('raids', 'checkpoint', ['étape', 'event'], 'Événement d’aile qui n’est pas un boss (escorte, Bois des esprits, Rivière, Château corrompu, Camp).', 'Wing event that is not a boss (escort, Spirit Woods, River, Twisted Castle, Camp).', 'skip le checkpoint'),
  E('raids', 'skip', ['skipper'], 'Passer un boss ou un événement d’aile sans le faire.', 'Skip a boss or wing event.', 'W3 skip escort'),
  E('raids', 'kite', ['kiter', 'handkite', 'flak kite'], 'Rôle qui promène une mécanique loin du groupe : flak kite (Sabetha), handkite (Deimos), kite des orbes (Qadim)…', 'Role dragging a mechanic away from the group: flak kite (Sabetha), handkite (Deimos), orb kite (Qadim)…', 'need handkite'),
  E('raids', 'Déité des raids', ['Raid God', 'god'], 'Titre obtenu après avoir vaincu tous les boss et rencontres ; preuve d’expérience maximale.', 'Title earned after beating every boss and encounter; top experience proof.', 'Raid God title'),
];
const WING_ENTRIES = Object.values(WINGS).map((w) => E('raids', `W${w.n}`, [`wing ${w.n}`, w.en], `Aile ${w.n} : ${w.fr}.`, `Wing ${w.n}: ${w.en}.`, `LFM W${w.n}`, 'raids'));
const BOSS_ENTRIES = Object.entries(BOSSES).flatMap(([id, b]) => b.nick.filter((n) => n.toLowerCase() !== b.en.toLowerCase()).map((n) => E('raids', n, [b.en], `${b.fr}${b.cm ? ' (mode défi disponible)' : ''}.`, `${b.en}${b.cm ? ' (challenge mode available)' : ''}.`, `LFM ${n}`, `guide:${id}`)));

// ---------------------------------------------------------------- rencontres de raid (ex-missions d'attaque)
const STRIKE_ENTRIES = ENCOUNTERS.flatMap((e) => e.nick.map((n) => E('strikes', n, [e.en], `${e.fr} — rencontre de raid ${EXPANSIONS.find((x) => x.id === e.x)?.fr}${e.cm ? ', mode défi disponible' : ''}.`, `${e.en} — ${EXPANSIONS.find((x) => x.id === e.x)?.en} raid encounter${e.cm ? ', challenge mode available' : ''}.`, `${n}${e.cm ? ' CM' : ''}`, `encounters#${e.bit}`)));
const STRIKE_TERMS = [
  E('strikes', 'rencontre de raid', ['strike', 'strike mission', 'mission d’attaque'], 'Combat de boss à 10 joueurs, plus court qu’une aile : les anciennes « missions d’attaque », intégrées aux raids depuis février 2026.', '10-player boss fight, shorter than a wing: the former “strike missions”, part of raids since February 2026.', 'strikes EoD'),
  E('strikes', 'IBS 5', ['ibs5', 'IBS 5'], 'Les cinq premières rencontres de la Saga de la Givreuse : Col des Cimefroides, Voix et Griffe, Fraenir, Désosseur, Murmure de Jormag (sans Guerre froide).', 'The first five Icebrood Saga encounters: Shiverpeaks Pass, Voice & Claw, Fraenir, Boneskinner, Whisper of Jormag (without Cold War).', 'IBS 5 LFM'),
  E('strikes', 'IBS 6', ['ibs6', 'IBS 6', 'IBS full'], 'Les six rencontres de la Saga de la Givreuse, Guerre froide comprise.', 'All six Icebrood Saga encounters, Cold War included.', 'IBS 6 chill'),
  E('strikes', 'EoD 4', ['eod4', 'EoD 4'], 'Les quatre rencontres d’End of Dragons : Cachette des Étherlames, Décharge de Xunlai Jade, Belvédère de Kaineng, Temple des moissons.', 'The four End of Dragons encounters: Aetherblade Hideout, Xunlai Jade Junkyard, Kaineng Overlook, Harvest Temple.', 'EoD 4 dailies'),
  E('strikes', 'EoD 5', ['eod5', 'EoD 5'], 'EoD 4 plus la Cour du vieux Lion.', 'EoD 4 plus Old Lion’s Court.', 'EoD 5 LFM heal'),
  E('strikes', 'SotO', ['soto strikes'], 'Les deux rencontres de Secrets of the Obscure : Observatoire cosmique et Temple de Febe.', 'The two Secrets of the Obscure encounters: Cosmic Observatory and Temple of Febe.', 'SotO CMs'),
  E('strikes', 'quickplay', ['QP strikes', 'partie rapide'], 'La file rapide tire une rencontre au hasard ; 10 par semaine donnent une récompense.', 'The quick queue picks a random encounter; 10 per week give a reward.', 'QP 10/10'),
  E('strikes', 'EoD CM', ['eod cm', 'eod cms'], 'Les modes défi d’End of Dragons : AH, XJJ, KO, HT (et OLC). KP = le succès CM ou le titre correspondant.', 'The End of Dragons challenge modes: AH, XJJ, KO, HT (and OLC). KP = the CM achievement or matching title.', 'EoD CM, KP req'),
];

// ---------------------------------------------------------------- fractales
const FRACTALS = [
  // [fr, en, surnoms, CM (échelle, table de septembre 2026), id du guide]
  ['Ruines aquatiques', 'Aquatic Ruins', ['Aquatic', 'Aqua'], '', 'aquatic_ruins'], ['Capitaine Mai Trin', 'Captain Mai Trin Boss', ['Mai Trin', 'Mai'], '', 'mai_trin'], ['Chaos', 'Chaos', ['Chaos', 'Isles'], '', 'chaos'],
  ['Falaise', 'Cliffside', ['Cliffside', 'Cliff'], '', 'cliffside'], ['Pierreprofonde', 'Deepstone', ['Deepstone', 'Deep'], '', 'deepstone'], ['Boss en fusion', 'Molten Boss', ['Molten Boss', 'MB'], '', 'molten_boss'],
  ['Fournaise en fusion', 'Molten Furnace', ['Molten Furnace', 'Furnace'], '', 'molten_furnace'], ['Cauchemar', 'Nightmare', ['Nightmare', '96'], '96 CM', 'nightmare_cm'], ['Observatoire brisé', 'Shattered Observatory', ['Shattered', 'SO', '97'], '97 CM', 'shattered_observatory_cm'],
  ['Récif des sirènes', 'Siren’s Reef', ['Siren’s Reef', 'Sirens', 'Reef'], '', 'sirens_reef'], ['Aveuglement des neiges', 'Snowblind', ['Snowblind', 'Snow'], '', 'snowblind'], ['Océan solide', 'Solid Ocean', ['Solid Ocean', 'Ocean'], '', 'solid_ocean'],
  ['Marécage', 'Swampland', ['Swamp', 'Swampland'], '', 'swampland'], ['Réacteur Thaumanova', 'Thaumanova Reactor', ['Thaumanova', 'Thauma'], '', 'thaumanova'], ['Oasis du crépuscule', 'Twilight Oasis', ['Twilight Oasis', 'Oasis', 'TO'], '', 'twilight_oasis'],
  ['Non classé', 'Uncategorized', ['Uncat', 'Uncategorized'], '', 'uncategorized'], ['Installation souterraine', 'Underground Facility', ['Underground', 'Dredge', 'UF'], '', 'underground_facility'], ['Champ de bataille urbain', 'Urban Battleground', ['Urban', 'UB'], '', 'urban_battleground'],
  ['Volcanique', 'Volcanic', ['Volcanic', 'Volc'], '', 'volcanic'], ['Pic de Sunqua', 'Sunqua Peak', ['Sunqua', '98', 'Ai'], '98 CM', 'sunqua_cm'], ['Surf silencieux', 'Silent Surf', ['Silent Surf', 'SS'], '99 CM', 'silent_surf_cm'],
  ['Tour solitaire', 'Lonely Tower', ['Lonely Tower', 'LT'], '100 CM', 'lonely_tower_cm'], ['Kinfall', 'Kinfall', ['Kinfall', 'Kin'], '95 CM', 'kinfall_cm'], ['Étherlame', 'Aetherblade', ['Aether', 'Aetherblade fractal'], '', 'aetherblade_fractal'],
  ['Trône solitaire', 'Solitary Throne', ['Solitary Throne', 'Throne', 'Isgarren'], '', 'solitary_throne'],
];
const FRACTAL_ENTRIES = FRACTALS.map(([fr, en, nicks, cm, gid]) => E('fractals', nicks[0], [en, fr, ...nicks.slice(1)], `Fractale « ${fr} »${cm ? ` — mode défi (${cm})` : ''}.`, `“${en}” fractal${cm ? ` — challenge mode (${cm})` : ''}.`, cm ? `${nicks[0]} CM` : `T4 ${nicks[0]}`, gid ? `guide:${gid}` : 'fractals'));
const INSTABILITIES = [
  ['Adrenaline Rush', 'Les ennemis font plus de dégâts et sont immunisés au contrôle à faible PV… ou l’inverse selon la version : lisez l’infobulle du jour.', 'Enemies deal more damage near death; read today’s tooltip.'],
  ['Afflicted', 'Les ennemis appliquent des altérations supplémentaires.', 'Enemies apply extra conditions.'],
  ['Boon Overload', 'Chaque avantage que vous portez augmente les dégâts subis.', 'Each boon you carry increases incoming damage.'],
  ['Flux Bomb', 'Une bombe apparaît régulièrement sur un joueur : s’écarter du groupe avant l’explosion.', 'A bomb regularly appears on a player: step away from the group before it blows.'],
  ['Fractal Vindicators', 'Des Vengeurs fractals apparaissent et doivent être tués vite.', 'Fractal Vindicators spawn and must be killed fast.'],
  ['Frailty', 'Santé réduite, mais plus de dégâts infligés.', 'Reduced health, but more damage dealt.'],
  ['Hamstrung', 'Vitesse de déplacement réduite quand la santé baisse.', 'Movement speed reduced as health drops.'],
  ['Last Laugh', 'Les ennemis explosent à leur mort : s’écarter ou interrompre.', 'Enemies explode on death: step away or interrupt.'],
  ['Mists Convergence', 'Des événements aléatoires des Brumes surgissent (tourelle, champion…).', 'Random Mists events pop up (turret, champion…).'],
  ['No Pain, No Gain', 'Les ennemis gagnent des avantages à intervalles : retrait d’avantages utile.', 'Enemies gain boons at intervals: boon removal helps.'],
  ['Outflanked', 'Dégâts très augmentés quand on frappe un ennemi dans le dos, et inversement.', 'Much more damage when hitting from behind, and vice versa.'],
  ['Social Awkwardness', 'Les joueurs trop proches les uns des autres subissent des dégâts.', 'Players standing too close to each other take damage.'],
  ['Stick Together', 'Les joueurs éloignés du groupe subissent plus de dégâts.', 'Players away from the group take more damage.'],
  ['Sugar Rush', 'Tout va plus vite : déplacement, attaques, recharges.', 'Everything is faster: movement, attacks, recharges.'],
  ['Toxic Trail', 'Les ennemis laissent une traînée toxique derrière eux.', 'Enemies leave a toxic trail behind them.'],
  ['Vengeance', 'Les ennemis gagnent des avantages quand un allié meurt près d’eux.', 'Enemies gain boons when an ally dies near them.'],
  ['We Bleed Fire', 'Les ennemis touchés projettent des flammes au sol.', 'Hit enemies spawn fire on the ground.'],
  ['Toxic Sickness', 'Les joueurs vomissent périodiquement une zone toxique devant eux : se tourner vers l’extérieur.', 'Players periodically vomit a toxic zone in front of them: face outwards.'],
  ['Slippery Slope', 'Le sol est glissant : les déplacements dérapent.', 'The floor is slippery: movement slides.'],
  ['Birds', 'Des oiseaux fixent des joueurs et les blessent : les tuer.', 'Birds fixate players and hurt them: kill them.'],
];
const INSTA_ENTRIES = INSTABILITIES.map(([en, fr, enm]) => E('fractals', en, ['instabilité', 'instability'], `Instabilité de la Brume : ${fr}`, `Mistlock Instability: ${enm}`, `instas : ${en}`, 'fractals'));
const FRACTAL_TERMS = [
  E('fractals', 'T1', ['tier 1', 'palier 1'], 'Niveaux 1 à 25 (Initié) : pas d’instabilité, agonie faible.', 'Scales 1 to 25 (Initiate): no instability, low agony.', 'daily T1', 'fractals'),
  E('fractals', 'T2', ['tier 2', 'palier 2'], 'Niveaux 26 à 50 (Adepte) : une instabilité.', 'Scales 26 to 50 (Adept): one instability.', 'T2 recs', 'fractals'),
  E('fractals', 'T3', ['tier 3', 'palier 3'], 'Niveaux 51 à 75 (Expert) : deux instabilités.', 'Scales 51 to 75 (Expert): two instabilities.', 'T3 dailies', 'fractals'),
  E('fractals', 'T4', ['tier 4', 'palier 4', 'T4s'], 'Niveaux 76 à 100 (Maître) : trois instabilités, 150 de résistance à l’agonie au niveau 100.', 'Scales 76 to 100 (Master): three instabilities, 150 agony resistance at scale 100.', 'T4s + recs', 'fractals'),
  E('fractals', 'échelle', ['scale', 'niveau', 'level'], 'Le niveau de la fractale (1 à 100) ; chaque fractale existe à quatre échelles, une par palier.', 'The fractal’s scale (1 to 100); each fractal exists at four scales, one per tier.', 'scale 100'),
  E('fractals', 'recs', ['recommended', 'recommandées'], 'Les trois fractales recommandées du jour : échelles précises, rapides, récompense en plus.', 'The three daily recommended fractals: set scales, quick, extra reward.', 'recs + T4s', 'fractals'),
  E('fractals', 'dailies', ['daily fractals', 'quotidiennes'], 'Les fractales quotidiennes d’un palier (souvent « T4s »).', 'The daily fractals of a tier (often “T4s”).', 'LFM T4 dailies', 'fractals'),
  E('fractals', 'AR', ['agony resistance', 'résistance à l’agonie', 'agonie'], 'Attribut apporté par les infusions ; réduit l’agonie, qui retire un pourcentage de santé par seconde. 150 AR au niveau 100.', 'Stat from infusions; reduces agony, which drains a percentage of health per second. 150 AR at scale 100.', '150 AR req', 'fractals'),
  E('fractals', 'UFE', ['Unstable Fractal Essence', 'essence de fractale instable'], 'Monnaie gagnée en fractales (surtout en CM) ; sert de preuve d’expérience en LFG de fractales. Terme de FRACTALE : en raid on parle de KP / LI, jamais d’UFE.', 'Currency earned in fractals (mostly CM); used as proof of experience in fractal LFGs. A FRACTAL term: in raids people talk about KP / LI, never UFE.', '500 UFE req', 'fractals'),
  E('fractals', 'CM', ['challenge mote', 'mode défi'], 'Mode défi d’une fractale, au dernier palier : Cauchemar (98), Observatoire brisé (99), Pic de Sunqua (100), Surf silencieux, Tour solitaire, Kinfall.', 'A fractal’s challenge mode, at the top scale: Nightmare (98), Shattered Observatory (99), Sunqua Peak (100), Silent Surf, Lonely Tower, Kinfall.', '98 99 100 CMs', 'fractals'),
  E('fractals', 'full CMs', ['all CMs', 'fullcms'], 'Toutes les fractales en mode défi, à la suite.', 'All fractal challenge modes in a row.', 'full CMs + T4', 'fractals'),
  E('fractals', '3 CMs + T4', ['3cm+t4', '98 99 100 + T4'], 'Les trois CM classiques (Cauchemar, Observatoire brisé, Pic de Sunqua) puis les quotidiennes T4.', 'The three classic CMs (Nightmare, Shattered Observatory, Sunqua Peak) then the T4 dailies.', '3 CMs + T4 LFM', 'fractals'),
  E('fractals', 'instas', ['instabilities', 'instabilités', 'Mistlock Instability'], 'Instabilités de la Brume : modificateurs du jour (1 dès le niveau 26, 2 dès le 51, 3 dès le 76).', 'Mistlock Instabilities: daily modifiers (1 from scale 26, 2 from 51, 3 from 76).', 'instas du jour', 'fractals'),
  E('fractals', 'singularité', ['singularity', 'Mistlock Singularity', 'singu'], 'Point de la Brume qui soigne et retire l’agonie ; à prendre avant chaque boss.', 'Mist point that heals and removes agony; take it before each boss.', 'singu avant le boss'),
  E('fractals', 'potions', ['potions de fractale', 'offensive', 'defensive', 'mobility'], 'Potions de fractale (offensive, défensive, mobilité) : bonus par palier, à garder actives.', 'Fractal potions (offensive, defensive, mobility): tier-based bonus, keep them up.', 'potions up'),
  E('fractals', 'Fractal God', ['Déité des fractales', 'god title'], 'Titre obtenu avec une grande quantité d’UFE et de mises à jour de la boîte des Brumes ; preuve d’expérience.', 'Title earned with a large amount of UFE and Mist attunement upgrades; proof of experience.', 'Fractal God req'),
  E('fractals', 'Défieur du doute', ['Defier of Doubt', 'Sunqua title'], 'Titre du mode défi du Pic de Sunqua ; preuve d’expérience fréquente en LFG.', 'Sunqua Peak challenge mode title; frequent proof of experience in LFGs.', 'title req', 'guide:sunqua_cm'),
  E('fractals', 'SS', ['Silent Surf', 'Surf silencieux'], 'Surf silencieux (fractale avec mode défi). Ne pas confondre avec « SO » (Observatoire brisé) ni avec Sunqua (« 100 »).', 'Silent Surf (fractal with challenge mode). Not to be confused with “SO” (Shattered Observatory) nor Sunqua (“100”).', 'SS CM', 'fractals'),
  E('fractals', 'HT', ['Harvest Temple'], 'Dans une annonce de raid, HT = Temple des moissons (rencontre EoD). Il n’existe pas de fractale « HT ».', 'In a raid ad, HT = Harvest Temple (EoD encounter). There is no “HT” fractal.', 'HT CM', 'encounters#9'),
];

// ---------------------------------------------------------------- donjons
const DUNGEONS = [
  ['AC', 'Catacombes d’Ascalon', 'Ascalonian Catacombs', '30 / 35', ['P1 Hodgins', 'P2 Detha', 'P3 Tzark']],
  ['CM', 'Manoir de Caudecus', 'Caudecus’s Manor', '40 / 45', ['P1 Majordome (Butler)', 'P2 Asura', 'P3 Noble (Nobleman)']],
  ['TA', 'Tonnelle du crépuscule', 'Twilight Arbor', '50 / 55', ['Up (Vevina)', 'Forward (Leurent)', 'Aetherpath']],
  ['SE', 'Éperon de Sorrow', 'Sorrow’s Embrace', '60 / 65', ['P1 Fergg', 'P2 Rasalov', 'P3 Koptev']],
  ['CoF', 'Citadelle de la Flamme', 'Citadel of Flame', '70 / 75', ['P1 Ferrah', 'P2 Magg', 'P3 Rhiannon']],
  ['HotW', 'Honneur des Vagues', 'Honor of the Waves', '76 / 80', ['P1 Boucher (Butcher)', 'P2 Pillard (Plunderer)', 'P3 Zélote (Zealot)']],
  ['CoE', 'Creuset de l’Éternité', 'Crucible of Eternity', '78 / 80', ['P1 Sous-marin', 'P2 Téléporteur', 'P3 Porte d’entrée']],
  ['Arah', 'Ruines d’Arah', 'The Ruined City of Arah', '80', ['P1 Jotun', 'P2 Mursaat', 'P3 Oubliés (Forgotten)', 'P4 Voyant (Seer)']],
];
const DUNGEON_ENTRIES = DUNGEONS.flatMap(([ab, fr, en, lvl, paths]) => [
  E('dungeons', ab, [en, fr], `Donjon « ${fr} » (niveau ${lvl}) : mode histoire puis chemins explorables ${paths.map((p) => p.split(' ')[0]).join(', ')}.${ab === 'CM' ? ' Dans une annonce de donjon, CM = ce manoir, pas le mode défi.' : ''}`, `“${en}” dungeon (level ${lvl}): story mode then explorable paths ${paths.map((p) => p.split(' ')[0]).join(', ')}.${ab === 'CM' ? ' In a dungeon ad, CM means this manor, not challenge mode.' : ''}`, `${ab} ${paths[0].split(' ')[0]}`),
  ...paths.map((p) => E('dungeons', `${ab} ${p.split(' ')[0]}`, [p], `${fr} — chemin ${p}.`, `${en} — path ${p}.`, `LFM ${ab} ${p.split(' ')[0]}`)),
]);
const DUNGEON_TERMS = [
  E('dungeons', 'story', ['mode histoire', 'story mode'], 'Le mode histoire d’un donjon, à faire une fois pour débloquer les chemins explorables.', 'A dungeon’s story mode, done once to unlock the explorable paths.', 'AC story'),
  E('dungeons', 'P1 / P2 / P3', ['path', 'chemin', 'explo'], 'Les chemins explorables d’un donjon ; chacun a ses boss et ses jetons.', 'A dungeon’s explorable paths; each has its bosses and tokens.', 'CoF P1 P2'),
  E('dungeons', 'jetons de donjon', ['dungeon tokens', 'tokens'], 'Monnaie propre à chaque donjon, échangée contre des armes et armures au Lion’s Arch.', 'Currency specific to each dungeon, traded for weapons and armour in Lion’s Arch.', 'farm tokens'),
  E('dungeons', 'Dungeon Master', ['Maître des donjons'], 'Titre obtenu en terminant tous les chemins de tous les donjons.', 'Title earned by completing every path of every dungeon.', ''),
  E('dungeons', 'Mid-Game', ['mid game'], 'Le contenu de groupe intermédiaire : donjons et fractales T1-T2, marche vers les raids.', 'Intermediate group content: dungeons and T1-T2 fractals, the step towards raids.', '', 'prep'),
];

export const LEXICON2 = [...GENERAL, ...ROLE_ENTRIES, ...ROLES_EXTRA, ...RAID_TERMS, ...WING_ENTRIES, ...BOSS_ENTRIES, ...STRIKE_TERMS, ...STRIKE_ENTRIES, ...FRACTAL_TERMS, ...FRACTAL_ENTRIES, ...INSTA_ENTRIES, ...DUNGEON_ENTRIES, ...DUNGEON_TERMS];

/** Annonces réelles pour la recette (CDCF § 8.2) et le décodeur. */
export const LFG_SAMPLES2 = [
  'W4 CM LFM qdps/heal alac, 50 LI, KP req',
  'W1 training all welcome',
  'OLC LCM exp only cDPS',
  'Raid train W1-W3 clean LFM pdps x2, 150 LI',
  '98 99 100 CMs + T4, 150 AR, 500 UFE',
  'EoD 4 dailies chill, need HAM + qdps',
  'IBS 5 quick run LFM 3 dps',
  'AC P1 P2 P3 lvl 80 only',
  'T4 dailies + recs, instas easy',
  'HT CM LFM, title req',
];
