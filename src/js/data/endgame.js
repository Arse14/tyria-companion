// Données locales du module Endgame (CDCF End Game v1.1) : noms officiels FR/EN, surnoms communautaires,
// rencontres de raid (ex-missions d'attaque) et lexique. Table éditable : ajoutez un surnom dans `nick`
// et il est aussitôt reconnu par la recherche et le décodeur d'annonces.
// Noms FR : textes officiels de l'API (succès « … hebdomadaire », « Combats de raid hebdomadaires », primes).

export const DATA_VERSION = '2026-09-29';

// Ailes : n° d'aile utilisé dans les annonces (W1…W8), nom FR/EN officiels.
export const WINGS = {
  spirit_vale: { n: 1, fr: 'Vallée des esprits', en: 'Spirit Vale' },
  salvation_pass: { n: 2, fr: 'Passage de la rédemption', en: 'Salvation Pass' },
  stronghold_of_the_faithful: { n: 3, fr: 'Forteresse des Fidèles', en: 'Stronghold of the Faithful' },
  bastion_of_the_penitent: { n: 4, fr: 'Bastion du pénitent', en: 'Bastion of the Penitent' },
  hall_of_chains: { n: 5, fr: 'Salle des chaînes', en: 'Hall of Chains' },
  mythwright_gambit: { n: 6, fr: 'Gambit de forgeconte', en: 'Mythwright Gambit' },
  the_key_of_ahdashim: { n: 7, fr: 'Clé d’Ahdashim', en: 'The Key of Ahdashim' },
  mount_balrior: { n: 8, fr: 'Mont Balrior', en: 'Mount Balrior' },
};

// Boss et étapes (clé = id de /v2/raids). cm = mode défi existant.
export const BOSSES = {
  vale_guardian: { fr: 'Gardien de la Vallée', en: 'Vale Guardian', nick: ['VG'] },
  spirit_woods: { fr: 'Bois des esprits', en: 'Spirit Woods', nick: ['Spirit Run'] },
  gorseval: { fr: 'Gorseval le Disparate', en: 'Gorseval the Multifarious', nick: ['Gorse'] },
  sabetha: { fr: 'Sabetha la saboteuse', en: 'Sabetha the Saboteur', nick: ['Sab'] },
  slothasor: { fr: 'Paressor', en: 'Slothasor', nick: ['Sloth'] },
  bandit_trio: { fr: 'Trio de bandits', en: 'Bandit Trio', nick: ['Trio'] },
  matthias: { fr: 'Matthias Gabrel', en: 'Matthias Gabrel', nick: ['Matt'] },
  escort: { fr: 'Escorte de Glenna', en: 'Siege the Stronghold', nick: ['Escort', 'McLeod'] },
  keep_construct: { fr: 'Titan du fort', en: 'Keep Construct', nick: ['KC'], cm: true },
  twisted_castle: { fr: 'Château corrompu', en: 'Twisted Castle', nick: ['TC'] },
  xera: { fr: 'Xera', en: 'Xera', nick: ['Xera'] },
  cairn: { fr: 'Cairn l’Indomptable', en: 'Cairn the Indomitable', nick: ['Cairn'], cm: true },
  mursaat_overseer: { fr: 'Surveillant mursaat', en: 'Mursaat Overseer', nick: ['MO'], cm: true },
  samarog: { fr: 'Samarog', en: 'Samarog', nick: ['Sam', 'Sama'], cm: true },
  deimos: { fr: 'Deimos', en: 'Deimos', nick: ['Deimos', 'Dei'], cm: true },
  soulless_horror: { fr: 'Horreur sans âme', en: 'Soulless Horror', nick: ['SH', 'Desmina'], cm: true },
  river_of_souls: { fr: 'Rivière des âmes', en: 'River of Souls', nick: ['River'] },
  statues_of_grenth: { fr: 'Statues de Grenth', en: 'Statues of Grenth', nick: ['Statues', 'Eyes', 'Broken King'] },
  voice_in_the_void: { fr: 'Dhuum', en: 'Dhuum', nick: ['Dhuum'], cm: true },
  conjured_amalgamate: { fr: 'Amalgame conjuré', en: 'Conjured Amalgamate', nick: ['CA'], cm: true },
  twin_largos: { fr: 'Jumeaux largos', en: 'Twin Largos', nick: ['Largos', 'Twins'], cm: true },
  qadim: { fr: 'Qadim', en: 'Qadim', nick: ['Q1', 'Qadim'], cm: true },
  gate: { fr: 'Porte d’Ahdashim', en: 'Gate of Ahdashim', nick: ['Gate'] },
  adina: { fr: 'Cardinale Adina', en: 'Cardinal Adina', nick: ['Adina'], cm: true },
  sabir: { fr: 'Cardinal Sabir', en: 'Cardinal Sabir', nick: ['Sabir'], cm: true },
  qadim_the_peerless: { fr: 'Qadim l’Inégalé', en: 'Qadim the Peerless', nick: ['QTP', 'Q2'], cm: true },
  camp: { fr: 'Camp des rejetons de Titan', en: 'Titanspawn camp', nick: ['Camp'] },
  greer: { fr: 'Greer', en: 'Greer, the Blightbringer', nick: ['Greer'], cm: true },
  decima: { fr: 'Decima', en: 'Decima, the Stormsinger', nick: ['Deci', 'Decima'], cm: true },
  ura: { fr: 'Ura', en: 'Ura, the Steamshrieker', nick: ['Ura'], cm: true },
};

// Rencontres de raid (anciennes missions d'attaque). L'ordre suit exactement les « bits » du succès
// 9125 « Combats de raid hebdomadaires » : l'index sert au suivi automatique.
export const ENCOUNTER_ACH = 9125;      // 14 rencontres, validé à 13
export const QUICKPLAY_ACH = 9123;      // 10 rencontres en partie rapide par semaine
export const BOUNTY_CAT = 475;          // primes de raid quotidiennes
export const RAID_GOD_KILLS = 9114;     // « Déité des raids : élimination de boss »
export const EXPANSIONS = [
  { id: 'ibs', fr: 'Saga de la Givreuse', en: 'Icebrood Saga', col: '#6bb4ff' },
  { id: 'eod', fr: 'End of Dragons', en: 'End of Dragons', col: '#7fd18a' },
  { id: 'soto', fr: 'Secrets of the Obscure', en: 'Secrets of the Obscure', col: '#b48cff' },
  { id: 'voe', fr: 'Visions of Eternity', en: 'Visions of Eternity', col: '#f0c060' },
];
export const ENCOUNTERS = [
  { bit: 0, x: 'ibs', fr: 'Col des Cimefroides', en: 'Shiverpeaks Pass', nick: ['SP', 'Shiverpeaks'], wiki: 'Shiverpeaks_Pass' },
  { bit: 1, x: 'ibs', fr: 'Fraenir de Jormag', en: 'Fraenir of Jormag', nick: ['Fraenir'], wiki: 'Fraenir_of_Jormag' },
  { bit: 2, x: 'ibs', fr: 'Voix et Griffe des déchus', en: 'Voice of the Fallen and Claw of the Fallen', nick: ['V&C', 'VC', 'Voice and Claw'], wiki: 'Voice_of_the_Fallen_and_Claw_of_the_Fallen' },
  { bit: 3, x: 'ibs', fr: 'Murmure de Jormag', en: 'Whisper of Jormag', nick: ['WoJ', 'Whisper'], wiki: 'Whisper_of_Jormag' },
  { bit: 4, x: 'ibs', fr: 'Désosseur', en: 'Boneskinner', nick: ['BS', 'Boneskinner'], wiki: 'Boneskinner' },
  { bit: 5, x: 'ibs', fr: 'Guerre froide', en: 'Cold War', nick: ['CW'], wiki: 'Cold_War' },
  { bit: 6, x: 'eod', fr: 'Cachette des Étherlames', en: 'Aetherblade Hideout', nick: ['AH'], cm: true, wiki: 'Aetherblade_Hideout' },
  { bit: 7, x: 'eod', fr: 'Décharge de Xunlai Jade', en: 'Xunlai Jade Junkyard', nick: ['XJJ', 'Junkyard'], cm: true, wiki: 'Xunlai_Jade_Junkyard' },
  { bit: 8, x: 'eod', fr: 'Belvédère de Kaineng', en: 'Kaineng Overlook', nick: ['KO'], cm: true, wiki: 'Kaineng_Overlook' },
  { bit: 9, x: 'eod', fr: 'Temple des moissons', en: 'Harvest Temple', nick: ['HT'], cm: true, wiki: 'Harvest_Temple' },
  { bit: 10, x: 'soto', fr: 'Observatoire cosmique', en: 'Cosmic Observatory', nick: ['CO', 'Dagda'], cm: true, wiki: 'Cosmic_Observatory' },
  { bit: 11, x: 'soto', fr: 'Temple de Febe', en: 'Temple of Febe', nick: ['ToF', 'Cerus'], cm: true, wiki: 'Temple_of_Febe' },
  { bit: 12, x: 'eod', fr: 'Cour du vieux Lion', en: 'Old Lion’s Court', nick: ['OLC'], cm: true, wiki: 'Old_Lion%27s_Court' },
  { bit: 13, x: 'voe', fr: 'Clairière du Gardien', en: 'Guardian’s Glade', nick: ['GG', 'Kela'], wiki: 'Guardian%27s_Glade' },
];

// Rôles LFG (END-09) → étiquette SnowCrows pour le lien vers les builds méta (BLD-04).
export const ROLES = {
  tank: { fr: 'Tank', en: 'Tank', sc: 'Tank', col: '#8fb6ff' },
  hAlac: { fr: 'Soin alacrité', en: 'Heal Alac', sc: 'Healer', col: '#7fd18a' },
  hQuick: { fr: 'Soin célérité', en: 'Heal Quick', sc: 'Healer', col: '#7fd18a' },
  aDps: { fr: 'DPS alacrité', en: 'Alac DPS', sc: 'Alacrity', col: '#e8c98a' },
  qDps: { fr: 'DPS célérité', en: 'Quick DPS', sc: 'Quickness', col: '#e8c98a' },
  pDps: { fr: 'DPS puissance', en: 'Power DPS', sc: 'Power', col: '#ff9a5c' },
  cDps: { fr: 'DPS altérations', en: 'Condi DPS', sc: 'Condition', col: '#c58cff' },
  kite: { fr: 'Kiteur', en: 'Kite', sc: '', col: '#6bd6d0' },
};

// Lexique (END-13) : [terme, forme longue, définition FR, exemple FR, définition EN, exemple EN]
// v0.34 (EVO-03) — chaque thème appartient à une catégorie : general | raids | fractals
export const LEXICON_CATS = [['general', 'Général', 'General'], ['raids', 'Raids', 'Raids'], ['fractals', 'Fractales', 'Fractals']];
export const LEXICON = {
  ads: { cat: 'general', fr: 'Annonces', en: 'Group ads', col: '#e8c98a', list: [
    ['LFG', 'Looking For Group', 'Je cherche un groupe.', 'LFG W1 clean', 'I am looking for a group.', 'LFG W1 clean'],
    ['LFM', 'Looking For More', 'Le groupe cherche des joueurs.', 'LFM qdps W2', 'The group needs more players.', 'LFM qdps W2'],
    ['KP', 'Kill proof', 'Preuve d’avoir déjà vaincu le boss (succès, objet lié, site de kill proof).', 'KP req : montrez votre succès', 'Proof you already killed the boss (achievement, linked item, kill proof site).', 'KP req: show your achievement'],
    ['LI', 'Legendary Insight', 'Connaissance légendaire : monnaie de raid, utilisée comme indicateur d’expérience.', '50 LI : expérience de base', 'Raid currency, used as an experience indicator.', '50 LI = basic experience'],
    ['req', 'required', 'Condition obligatoire pour rejoindre.', '150 LI req', 'Mandatory requirement to join.', '150 LI req'],
    ['clean', '', 'Toute l’aile, sans passer de boss.', 'W4 clean', 'Full wing, no boss skipped.', 'W4 clean'],
    ['train', '', 'Groupe qui enchaîne plusieurs ailes ou rencontres.', 'Raid train W1-W7', 'Group that chains several wings or encounters.', 'Raid train W1-W7'],
    ['exp', 'experienced', 'Groupe rapide : pas d’explications.', 'exp only', 'Fast group, no explanations.', 'exp only'],
    ['training', '', 'Groupe qui explique les mécaniques : idéal pour débuter.', 'W1 training, all welcome', 'Group that explains mechanics: ideal to start.', 'W1 training, all welcome'],
    ['sell', '', 'Groupe qui vend un kill ou un succès contre de l’or : ce n’est pas un groupe d’apprentissage.', 'selling W5 CM', 'Group selling a kill or achievement for gold: not a learning group.', 'selling W5 CM'],
    ['PUG', 'Pick-Up Group', 'Groupe formé d’inconnus via la Recherche de groupe.', 'PUG friendly', 'Group of strangers from the LFG.', 'PUG friendly'],
    ['static', '', 'Groupe fixe qui raid ensemble chaque semaine.', 'static recrute un healer', 'Fixed team that raids together every week.', 'static recruiting a healer'],
  ] },
  roles: { cat: 'general', fr: 'Rôles', en: 'Roles', col: '#7fd18a', list: [
    ['alac', 'alacrité', 'Avantage qui accélère la recharge des compétences ; un joueur l’apporte à son sous-groupe.', 'aDPS = DPS qui donne l’alac', 'Boon that speeds up skill recharge; one player provides it to the subgroup.', 'aDPS = DPS giving alac'],
    ['quick', 'célérité', 'Avantage qui accélère les actions ; un joueur l’apporte à son sous-groupe.', 'qHeal = soigneur célérité', 'Boon that speeds up actions; one player provides it to the subgroup.', 'qHeal = quickness healer'],
    ['heal', 'soigneur', 'Soigne son sous-groupe et fournit souvent un avantage (alac ou quick).', 'HAlac, HQuick', 'Heals the subgroup and usually provides a boon.', 'HAlac, HQuick'],
    ['tank', '', 'Garde l’attention (aggro) du boss grâce à sa robustesse élevée.', 'chrono tank', 'Holds the boss’s attention (aggro) thanks to high toughness.', 'chrono tank'],
    ['pDPS', 'power DPS', 'Dégâts directs (puissance).', 'LFM pDPS', 'Direct damage (power).', 'LFM pDPS'],
    ['cDPS', 'condi DPS', 'Dégâts par altérations (brûlure, saignement…).', 'LFM cDPS', 'Condition damage (burning, bleeding…).', 'LFM cDPS'],
    ['kite', '', 'Rôle qui promène un adversaire ou une attaque loin du groupe.', 'flak kite (Sabetha)', 'Role that drags an enemy or attack away from the group.', 'flak kite (Sabetha)'],
    ['subgroup', 'sous-groupe', 'Les 10 joueurs sont répartis en 2 groupes de 5 : les avantages ne touchent que son groupe.', 'sub 2 : qheal + adps', 'The 10 players are split into 2 groups of 5; boons only reach your own group.', 'sub 2: qheal + adps'],
  ] },
  mech: { cat: 'general', fr: 'Mécaniques', en: 'Mechanics', col: '#ff9a5c', list: [
    ['CC', 'crowd control', 'Contrôle (étourdir, repousser…) qui vide la barre de défiance du boss.', 'CC la barre à 50 %', 'Control effects (stun, knockback…) that break the boss’s defiance bar.', 'CC the bar at 50%'],
    ['stack', '', 'Se regrouper sur un point pour partager soins et avantages.', 'stack sous le boss', 'Group up on one spot to share heals and boons.', 'stack under boss'],
    ['AoE', 'area of effect', 'Attaque ou cercle de zone au sol.', 'sortez de l’AoE', 'Area attack or ground circle.', 'get out of the AoE'],
    ['aggro', '', 'Le joueur que le boss vise.', 'le tank prend l’aggro', 'Who the boss is targeting.', 'tank takes aggro'],
    ['enrage', '', 'Minuteur au-delà duquel le boss devient quasi imbattable.', 'enrage 9:00', 'Timer after which the boss becomes practically unbeatable.', 'enrage 9:00'],
    ['wipe', '', 'Tout le groupe est mort : on recommence.', 'wipe à 20 %', 'The whole group died: restart.', 'wipe at 20%'],
    ['burn', '', 'Phase où tout le monde met un maximum de dégâts.', 'burn à la sortie du CC', 'Phase where everyone deals maximum damage.', 'burn after CC'],
    ['cleave', '', 'Dégâts qui touchent plusieurs cibles à la fois.', 'cleave les adds', 'Damage hitting several targets at once.', 'cleave the adds'],
    ['adds', '', 'Monstres secondaires qui apparaissent pendant le combat.', 'tuez les adds', 'Secondary enemies spawning during the fight.', 'kill the adds'],
    ['res', 'resurrect', 'Relever un allié à terre ou mort.', 'res le heal', 'Revive a downed or dead ally.', 'res the healer'],
  ] },
  modes: { cat: 'raids', fr: 'Modes de raid', en: 'Raid modes', col: '#b48cff', list: [
    ['NM', 'normal mode', 'Mode normal.', 'KO NM', 'Normal mode.', 'KO NM'],
    ['CM', 'challenge mode', 'Mode défi : plus difficile, récompenses en plus.', 'W4 CM', 'Challenge mode: harder, extra rewards.', 'W4 CM'],
    ['LCM', 'legendary challenge mode', 'Mode défi légendaire (certaines rencontres).', 'OLC LCM', 'Legendary challenge mode (some encounters).', 'OLC LCM'],
    ['QP', 'quickplay', 'Partie rapide : la Recherche de groupe vous place sur une rencontre au hasard.', 'QP 3/10', 'Quickplay: the LFG queues you into a random encounter.', 'QP 3/10'],
    ['bounty', 'prime', 'Prime de raid quotidienne : 4 boss ou rencontres récompensés en plus chaque jour.', 'bounty run', 'Daily raid bounty: 4 bosses or encounters give extra rewards each day.', 'bounty run'],
  ] },
  // v0.34 (EVO-03) — termes propres aux fractales
  frac: { cat: 'fractals', fr: 'Fractales', en: 'Fractals', col: '#5fc9e6', list: [
    ['T1', 'tier 1', 'Palier 1 : niveaux de fractale 1 à 25 (Initié). Pas d’instabilité, agonie faible.', 'daily T1', 'Tier 1: fractal scales 1 to 25 (Initiate). No instability, low agony.', 'daily T1'],
    ['T2', 'tier 2', 'Palier 2 : niveaux 26 à 50 (Adepte). Une instabilité active.', 'T2 recs + dailies', 'Tier 2: scales 26 to 50 (Adept). One instability active.', 'T2 recs + dailies'],
    ['T3', 'tier 3', 'Palier 3 : niveaux 51 à 75 (Expert). Deux instabilités actives.', 'LFM T3 dailies', 'Tier 3: scales 51 to 75 (Expert). Two instabilities active.', 'LFM T3 dailies'],
    ['T4', 'tier 4', 'Palier 4 : niveaux 76 à 100 (Maître). Trois instabilités ; il faut une bonne résistance à l’agonie (150 AR au niveau 100).', 'T4s + recs, 150 AR', 'Tier 4: scales 76 to 100 (Master). Three instabilities; you need solid agony resistance (150 AR at scale 100).', 'T4s + recs, 150 AR'],
    ['recs', 'recommended', 'Les fractales recommandées du jour : trois niveaux précis, rapides et faciles, avec une récompense en plus.', 'recs + T4s', 'The daily recommended fractals: three set scales, quick and easy, with an extra reward.', 'recs + T4s'],
    ['dailies', 'daily fractals', 'Les fractales quotidiennes d’un palier (souvent « T4s » ou « dailies T4 ») : récompenses du jour à récupérer.', 'LFM T4 dailies', 'The daily fractals of a tier (often “T4s”): daily rewards to collect.', 'LFM T4 dailies'],
    ['CM', 'challenge mote', 'Mode défi des fractales, activé au dernier palier de certaines fractales (Nightmare, Shattered Observatory, Sunqua Peak, Silent Surf, Lonely Tower…).', 'CMs 97-100, KP req', 'Fractal challenge mode, enabled at the top scales of some fractals (Nightmare, Shattered Observatory, Sunqua Peak, Silent Surf, Lonely Tower…).', 'CMs 97-100, KP req'],
    ['UFE', 'Unstable Fractal Essence', 'Essence de fractale instable : monnaie gagnée en fractales, échangée contre des infusions, des matrices et d’autres objets.', 'farm d’UFE en T4', 'Currency earned in fractals, traded for infusions, matrices and other items.', 'UFE farm in T4s'],
    ['AR', 'agony resistance', 'Résistance à l’agonie : attribut apporté par les infusions ; il réduit l’agonie, qui retire un pourcentage de santé par seconde. 150 AR recommandés au niveau 100.', '150 AR req', 'Attribute granted by infusions; it reduces agony, which removes a percentage of health per second. 150 AR recommended at scale 100.', '150 AR req'],
    ['KP', 'kill proof', 'En fractales : preuve d’expérience pour les modes défi (succès ou titre de mode défi, comme « Fractal God »).', 'CMs, KP req', 'In fractals: proof of experience for challenge modes (CM achievements or titles, such as “Fractal God”).', 'CMs, KP req'],
    ['instas', 'instabilities', 'Instabilités de la Brume : modificateurs du jour (1 dès le niveau 26, 2 dès le 51, 3 dès le 76), tirés au hasard chaque jour.', 'instas du jour : Flux Bomb', 'Mistlock Instabilities: daily modifiers (1 from scale 26, 2 from 51, 3 from 76), randomly assigned every day.', 'today’s instas: Flux Bomb'],
  ] },
};

// Exemples d'annonces pour le décodeur (END-17)
export const LFG_SAMPLES = [
  'W4 CM LFM qdps/alac heal, 50 LI, KP req',
  'W1 training all welcome',
  'OLC LCM exp only cDPS',
  'Raid train W1-W3 clean LFM pdps x2, 150 LI',
];

// Illustrations (END-08) — Guild Wars 2 Wiki (image principale de chaque page). Complètent celles des guides.
const WK = 'https://wiki.guildwars2.com/images/';
export const EXTRA_WING_IMAGES = {
  hall_of_chains: `${WK}6/63/Hall_of_Chains_map.jpg`, mythwright_gambit: `${WK}9/93/Mythwright_Gambit_map.jpg`,
  the_key_of_ahdashim: `${WK}5/52/The_Key_of_Ahdashim_map.jpg`, mount_balrior: `${WK}e/eb/Mount_Balrior_map.jpg`,
};
export const BOSS_IMAGES = {
  soulless_horror: `${WK}2/2b/Soulless_Horror.jpg`, voice_in_the_void: `${WK}d/d9/Dhuum.jpg`, conjured_amalgamate: `${WK}6/68/Conjured_Amalgamate.jpg`,
  qadim: `${WK}8/8e/Qadim.jpg`, adina: `${WK}5/53/Earth_Djinn.jpg`, sabir: `${WK}8/8d/Cardinal_Sabir.jpg`, qadim_the_peerless: `${WK}9/98/Qadim_the_Peerless.jpg`,
  greer: `${WK}8/8d/Greer%2C_the_Blightbringer.jpg`, decima: `${WK}b/bd/Decima%2C_the_Stormsinger.jpg`, ura: `${WK}0/05/Ura.jpg`,
};
export const ENCOUNTER_IMAGES = {
  0: `${WK}4/4c/A_Race_to_Arms_loading_screen.jpg`, 1: `${WK}e/ec/The_Invitation_loading_screen.jpg`, 2: `${WK}e/ec/The_Invitation_loading_screen.jpg`,
  3: `${WK}d/d4/Voice_in_the_Deep_loading_screen.jpg`, 4: `${WK}e/ec/The_Invitation_loading_screen.jpg`, 5: `${WK}6/6d/Cold_War_loading_screen.jpg`,
  6: `${WK}d/d3/Strike_Mission-_Aetherblade_Hideout_loading_screen.png`, 7: `${WK}e/e9/Empty_loading_screen.png`,
  8: `${WK}2/2d/Ministry_of_Security-_Main_Headquarters_loading_screen.png`, 9: `${WK}c/ce/The_Only_One_loading_screen.png`,
  10: `${WK}f/f9/Cosmic_Observatory_map.jpg`, 11: `${WK}a/ab/Temple_of_Febe_arena_map.jpg`, 12: `${WK}2/27/Old_Lion%27s_Court_map.jpg`,
  13: `${WK}0/09/Shipwreck_Strand_loading_screen.png`,
};
