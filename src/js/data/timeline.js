// Référentiel des cycles d'événements, carte par carte.
//
// Source : données du timer officiel du wiki Guild Wars 2 (Widget:Event_timer/data.json, v5.4),
// noms français repris du timer du Bus Magique (lebusmagique.fr). Récupéré le 27/09/2026.
//
// Format :
//   segs     { clé : [nom anglais, nom français, code point de passage, couleur] }
//            couleur "#a>#b" = dégradé (aube / crépuscule). Nom vide = temps mort entre deux événements.
//   partial  suite "clé:durée" jouée à partir de 00:00 UTC (fin du cycle de la veille)
//   pattern  suite "clé:durée" qui se répète ensuite en boucle (durées en minutes)
//
// Pour corriger un horaire : modifier partial/pattern en s'aidant de la page
// https://wiki.guildwars2.com/wiki/Event_timers

export const REGIONS = [
  { key: 'core', fr: 'Tyrie centrale', en: 'Core Tyria', color: '#b7502f' },
  { key: 'public', fr: 'Instances publiques', en: 'Public instances', color: '#a33a4a' },
  { key: 'lw23', fr: 'Monde vivant 2 & 3', en: 'Living World 2 & 3', color: '#8a7a1f' },
  { key: 'hot', fr: 'Heart of Thorns', en: 'Heart of Thorns', color: '#5f7d16' },
  { key: 'pof', fr: 'Path of Fire', en: 'Path of Fire', color: '#8c3a6c' },
  { key: 'lw4', fr: 'Monde vivant 4', en: 'Living World 4', color: '#6a4f94' },
  { key: 'ibs', fr: 'Saga Icebrood', en: 'Icebrood Saga', color: '#2f6fa8' },
  { key: 'eod', fr: 'End of Dragons', en: 'End of Dragons', color: '#1f8593' },
  { key: 'soto', fr: 'Secrets of the Obscure', en: 'Secrets of the Obscure', color: '#a8741c' },
  { key: 'jw', fr: 'Janthir Wilds', en: 'Janthir Wilds', color: '#4c63a8' },
  { key: 'voe', fr: 'Visions of Eternity', en: 'Visions of Eternity', color: '#b8552e' },
];

const DN = { 1: ['Day', 'Jour', '', '#ffffff'], 2: ['Dusk', 'Crépuscule', '', '#ffffff>#7a86ab'], 3: ['Night', 'Nuit', '', '#7a86ab'], 4: ['Dawn', 'Aube', '', '#7a86ab>#ffffff'] };

// type : 'daynight' (cycle jour/nuit), 'boss', 'hardcore', 'meta', 'other'
export const MAPS = [
  // ------------------------------------------------------------------ Tyrie centrale
  { key: 'core-dn', region: 'core', type: 'daynight', name: { en: 'Day and night', fr: 'Cycle jour / nuit' }, segs: DN, partial: '3:25 4:5', pattern: '1:70 2:5 3:40 4:5' },
  { key: 'core-wb', region: 'core', type: 'boss', name: { en: 'World bosses', fr: 'World Boss' }, segs: {
    1: ['Admiral Taidha Covington', 'Amirale Taidha Covington', '[&BKgBAAA=]', '#d76464'],
    2: ['Svanir Shaman Chief', 'Chamane-chef de Svanir', '[&BMIDAAA=]', '#ec8080'],
    3: ['Megadestroyer', 'Mégadestructeur', '[&BM0CAAA=]', '#d76464'],
    4: ['Fire Elemental', 'Élémentaire de feu', '[&BEcAAAA=]', '#ec8080'],
    5: ['The Shatterer', 'Le Destructeur', '[&BE4DAAA=]', '#d76464'],
    6: ['Great Jungle Wurm', 'Grande guivre de la jungle', '[&BEEFAAA=]', '#ec8080'],
    7: ['Modniir Ulgoth', 'Ulgoth le Modniir', '[&BLAAAAA=]', '#d76464'],
    8: ['Shadow Behemoth', 'Béhémoth des ombres', '[&BPcAAAA=]', '#ec8080'],
    9: ['Claw of Jormag', 'Griffe de Jormag', '[&BHoCAAA=]', '#d76464'],
    10: ['Golem Mark II', 'Golem Marque II', '[&BNQCAAA=]', '#d76464'],
  }, partial: '', pattern: '1:15 2:15 3:15 4:15 5:15 6:15 7:15 8:15 10:15 2:15 9:15 4:15 1:15 6:15 3:15 8:15 5:15 2:15 7:15 4:15 10:15 6:15 9:15 8:15' },
  { key: 'core-hwb', region: 'core', type: 'hardcore', name: { en: 'Hard world bosses', fr: 'World Boss difficiles' }, segs: {
    0: ['', '', '', '#f99b9b'],
    1: ['Triple Trouble', 'Triple Terreur', '[&BKoBAAA=]', '#d76464'],
    2: ['Karka Queen', 'Reine karka', '[&BNUGAAA=]', '#d76464'],
    3: ['Tequatl the Sunless', 'Tequatl le Sans-Soleil', '[&BNABAAA=]', '#d76464'],
  }, partial: '3:30 0:30 1:30 0:30 2:30 0:30 3:30 0:30 1:30 0:90 2:30 0:30 3:30 0:30 1:30 0:120 2:30 0:30 3:30 0:30 1:30 0:120 2:30 0:30 3:30 0:30 1:30 0:30 2:30 0:30 3:30 0:30 1:30 0:150 2:30 0:30 3:30 0:30 1:30', pattern: '' },
  { key: 'core-la', region: 'core', type: 'other', name: { en: 'Ley-Line Anomaly', fr: 'Anomalie des lignes de force' }, segs: {
    0: ['', '', '', '#f99b9b'],
    1: ['Timberline Falls', 'Chutes de la Canopée', '[&BEwCAAA=]', '#d76464'],
    2: ['Iron Marches', 'Marches de Fer', '[&BOcBAAA=]', '#d76464'],
    3: ['Gendarran Fields', 'Champs de Gendarran', '[&BOQAAAA=]', '#d76464'],
  }, partial: '0:20 1:20 0:100 2:20 0:100 3:20', pattern: '0:100 1:20 0:100 2:20 0:100 3:20' },
  { key: 'core-in', region: 'core', type: 'other', name: { en: 'Invasions', fr: 'Invasions' }, segs: {
    0: ['', '', '', '#f99b9b'],
    1: ['Awakened Invasion', 'Invasion des Éveillés', '', '#ec8080'],
    2: ["Defeat Scarlet's minions", 'Sbires de Scarlet', '[&BOQAAAA=]', '#d76464'],
  }, partial: '0:30', pattern: '1:15 0:15 2:15 0:15 1:15 0:45' },
  { key: 'core-fi', region: 'core', type: 'other', name: { en: 'Fractal Incursions', fr: 'Invasions des fractales' }, segs: {
    0: ['', '', '', '#f99b9b'],
    1: ['Diessa Plateau', 'Plateau de Diessa', '[&BN0AAAA=]', '#d76464'],
    2: ['Brisban Wildlands', 'Terres sauvages de Brisban', '[&BHUAAAA=]', '#d76464'],
    3: ['Snowden Drifts', "Congères d'Antreneige", '[&BLQAAAA=]', '#d76464'],
    4: ['Kessex Hills', 'Collines de Kessex', '[&BBIAAAA=]', '#d76464'],
  }, partial: '', pattern: '4:15 0:45 1:15 0:45 2:15 0:45 3:15 0:45' },

  // ------------------------------------------------------------------ Instances publiques
  { key: 'public-eotn', region: 'public', type: 'meta', name: { en: 'Eye of the North', fr: 'Œil du Nord' }, segs: {
    0: ['', '', '', '#f99b9b'],
    1: ['Twisted Marionette', 'Marionnette détraquée', '[&BAkMAAA=]', '#d76464'],
    2: ["Battle For Lion's Arch", "Bataille pour l'Arche du Lion", '[&BAkMAAA=]', '#d76464'],
    3: ['Dragonstorm', 'Tempête de dragons', '[&BAkMAAA=]', '#d76464'],
    4: ['Tower of Nightmares', 'Tour des Cauchemars', '[&BAkMAAA=]', '#d76464'],
  }, partial: '', pattern: '1:20 0:10 2:15 0:15 3:20 0:10 4:15 0:15' },
  { key: 'public-con', region: 'public', type: 'meta', name: { en: 'Convergences', fr: 'Convergences' }, segs: {
    0: ['', '', '', '#f99b9b'],
    1: ['Mount Balrior', 'Mont Balrior', '[&BK4OAAA=]', '#d76464'],
    2: ['Outer Nayos', 'Nayos extérieur', '[&BB8OAAA=]', '#d76464'],
    3: ['Nexus of Eternity', "Nexus d'éternité", '[&BDYQAAA=]', '#d76464'],
  }, partial: '', pattern: '1:10 0:50 3:10 0:20 2:10 0:80' },

  // ------------------------------------------------------------------ Monde vivant 2 & 3
  { key: 'lws2-dt', region: 'lw23', type: 'meta', name: { en: 'Dry Top', fr: 'Cimesèche' }, segs: {
    0: ['Crash Site', 'Site du crash', '', '#fbe384'],
    1: ['Sandstorm', 'Tempête de sable', '[&BIAHAAA=]', '#d7b942'],
  }, partial: '', pattern: '0:40 1:20' },
  { key: 'lws3-ld', region: 'lw23', type: 'meta', name: { en: 'Lake Doric', fr: 'Lac Doric' }, segs: {
    1: ["Saidra's Haven", 'Refuge de Saidra', '[&BK0JAAA=]', '#79b56c'],
    2: ['New Loamhurst', 'Sylveglèbe-la-neuve', '[&BLQJAAA=]', '#5e9f50'],
    3: ["Noran's Homestead", 'Demeure de Noran', '[&BK8JAAA=]', '#9fd993'],
  }, partial: '2:30', pattern: '3:30 1:45 2:45' },

  // ------------------------------------------------------------------ Heart of Thorns
  { key: 'hot-vb', region: 'hot', type: 'meta', name: { en: 'Verdant Brink', fr: "Orée d'émeraude" }, segs: {
    0: ['Day: Securing Verdant Brink', "Jour : sécuriser l'Orée", '', '#e7fb84'],
    1: ['Night: Night and the Enemy', "Nuit : la nuit et l'ennemi", '', '#d3ea62'],
    2: ['Night Bosses', 'Boss de la nuit', '[&BAgIAAA=]', '#bed742'],
  }, partial: '1:10 2:20', pattern: '0:75 1:25 2:20' },
  { key: 'hot-ab', region: 'hot', type: 'meta', name: { en: 'Auric Basin', fr: 'Bassin aurique' }, segs: {
    0: ['Defending Tarir (Pylons)', 'Défense de Tarir (piliers)', '[&BN0HAAA=]', '#e7fb84'],
    1: ['Challenges', 'Défis', '[&BGwIAAA=]', '#d3ea62'],
    2: ['Battle in Tarir (Octovine)', 'Bataille de Tarir (Octoliane)', '[&BAIIAAA=]', '#bed742'],
    3: ['Reset', 'Pause', '', '#d3ea62'],
  }, partial: '0:45 1:15 2:20 3:10', pattern: '0:75 1:15 2:20 3:10' },
  { key: 'hot-td', region: 'hot', type: 'meta', name: { en: 'Tangled Depths', fr: 'Profondeurs verdoyantes' }, segs: {
    0: ['Advancing Across Tangled Roots (Outposts)', 'Avant-postes', '', '#e7fb84'],
    1: ['Prep', 'Préparation', '', '#d3ea62'],
    2: ['King of the Jungle (Chak Gerent)', 'Régent chak', '[&BPUHAAA=]', '#bed742'],
  }, partial: '0:25 1:5 2:20', pattern: '0:95 1:5 2:20' },
  { key: 'hot-ds', region: 'hot', type: 'meta', name: { en: "Dragon's Stand", fr: 'Repli du Dragon' }, segs: {
    0: ['(continued)', '(suite)', '', '#bed742'],
    1: ['Start advancing on the Blighting Towers', 'Assaut des tours de corruption', '[&BBAIAAA=]', '#bed742'],
  }, partial: '0:90', pattern: '1:120' },

  // ------------------------------------------------------------------ Path of Fire
  { key: 'pof-co', region: 'pof', type: 'meta', name: { en: 'Crystal Oasis', fr: 'Oasis de cristal' }, segs: {
    0: ['', '', '', '#e0a4c5'],
    1: ['Casino Blitz (rounds 1 to 3)', 'Casino express (manches 1 à 3)', '[&BLsKAAA=]', '#d48ab3'],
    2: ['Piñata / Reset', 'Piñata / fin', '[&BLsKAAA=]', '#cd79aa'],
  }, partial: '0:5 1:16 2:9', pattern: '0:95 1:16 2:9' },
  { key: 'pof-dh', region: 'pof', type: 'meta', name: { en: 'Desert Highlands', fr: 'Hautes-terres du désert' }, segs: {
    0: ['', '', '', '#e0a4c5'],
    1: ['Buried Treasure', 'Trésor enfoui', '[&BGsKAAA=]', '#d48ab3'],
  }, partial: '0:60 1:20', pattern: '0:100 1:20' },
  { key: 'pof-er', region: 'pof', type: 'meta', name: { en: 'Elon Riverlands', fr: "Rives de l'Elon" }, segs: {
    0: ['', '', '', '#e0a4c5'],
    1: ['The Path to Ascension: Augury Rock', "Chemin de l'Ascension : Rocher de l'augure", '[&BFMKAAA=]', '#d48ab3'],
    2: ['Doppelganger', 'Sosie', '[&BFMKAAA=]', '#cd79aa'],
  }, partial: '2:15', pattern: '0:75 1:25 2:20' },
  { key: 'pof-td', region: 'pof', type: 'meta', name: { en: 'The Desolation', fr: 'La Désolation' }, segs: {
    0: ['', '', '', '#e0a4c5'],
    1: ['Maws of Torment', 'Gueules des tourments', '[&BKMKAAA=]', '#d48ab3'],
    2: ['Junundu Rising', 'Le soulèvement des junundus', '[&BMEKAAA=]', '#cd79aa'],
  }, partial: '0:30 2:20 0:10', pattern: '1:20 0:10 2:20 0:40 2:20 0:10' },
  { key: 'pof-dv', region: 'pof', type: 'meta', name: { en: 'Domain of Vabbi', fr: 'Domaine de Vabbi' }, segs: {
    0: ['', '', '', '#e0a4c5'],
    1: ["Serpents' Ire", 'Le courroux des serpents', '[&BHQKAAA=]', '#d48ab3'],
    2: ['Forged with Fire', 'Forgé par le feu', '[&BO0KAAA=]', '#cd79aa'],
  }, partial: '2:30', pattern: '1:30 2:30 0:30 2:30' },

  // ------------------------------------------------------------------ Monde vivant 4
  { key: 'lws4-di', region: 'lw4', type: 'meta', name: { en: 'Domain of Istan', fr: "Domaine d'Istan" }, segs: {
    0: ['', '', '', '#c6b0d4'],
    1: ['Palawadan', 'Palawadan', '[&BAkLAAA=]', '#aa96d1'],
  }, partial: '1:15', pattern: '0:90 1:30' },
  { key: 'lws4-jb', region: 'lw4', type: 'meta', name: { en: 'Jahai Bluffs', fr: 'Promontoire de Jahai' }, segs: {
    0: ['', '', '', '#c6b0d4'],
    1: ['Escorts', 'Escortes', '[&BIMLAAA=]', '#aa96d1'],
    2: ['Death-Branded Shatterer', 'Destructeur stigmatisé', '[&BJMLAAA=]', '#a087d4'],
  }, partial: '0:60 1:15 2:15', pattern: '0:90 1:15 2:15' },
  { key: 'lws4-tp', region: 'lw4', type: 'meta', name: { en: 'Thunderhead Peaks', fr: 'Pics de Chef-Tonnerre' }, segs: {
    0: ['', '', '', '#c6b0d4'],
    1: ['Thunderhead Keep', 'Donjon de Chef-Tonnerre', '[&BLsLAAA=]', '#aa96d1'],
    2: ['The Oil Floes', "Les flaques d'huile", '[&BKYLAAA=]', '#a087d4'],
  }, partial: '1:5 0:40 2:15', pattern: '0:45 1:20 0:40 2:15' },

  // ------------------------------------------------------------------ Saga Icebrood
  { key: 'lws5-gv', region: 'ibs', type: 'meta', name: { en: 'Grothmar Valley', fr: 'Vallée de Grothmar' }, segs: {
    0: ['', '', '', '#91cffb'],
    1: ['Effigy', 'Effigie', '[&BA4MAAA=]', '#62b1ea'],
    2: ['Doomlore Shrine', 'Sanctuaire de la légende funeste', '[&BA4MAAA=]', '#4299d7'],
    3: ['Ooze Pits', 'Fosse à limons', '[&BPgLAAA=]', '#62b1ea'],
    4: ['Metal Concert', 'Concert de Metal Legion', '[&BPgLAAA=]', '#4299d7'],
  }, partial: '0:10', pattern: '1:15 0:13 2:22 0:5 3:20 0:15 4:15 0:15' },
  { key: 'lws5-bm', region: 'ibs', type: 'meta', name: { en: 'Bjora Marches', fr: 'Marches de Bjora' }, segs: {
    0: ['', '', '', '#91cffb'],
    1: ['Drakkar and Spirits of the Wild', 'Drakkar et esprits de la nature', '[&BDkMAAA=]', '#4299d7'],
    2: ["Defend Jora's Keep", 'Défendre le donjon de Jora', '[&BCcMAAA=]', '#62b1ea'],
    3: ['Shards and Construct', 'Éclats et créature artificielle', '[&BCcMAAA=]', '#4299d7'],
    4: ['Icebrood Champions', 'Champions de la Couvée', '[&BCcMAAA=]', '#62b1ea'],
  }, partial: '3:5 4:15', pattern: '0:45 1:35 0:5 2:15 3:5 4:15' },

  // ------------------------------------------------------------------ End of Dragons
  { key: 'eod-dn', region: 'eod', type: 'daynight', name: { en: 'Cantha: day and night', fr: 'Cantha : jour / nuit' }, segs: DN, partial: '3:35 4:5', pattern: '1:55 2:5 3:55 4:5' },
  { key: 'eod-sp', region: 'eod', type: 'meta', name: { en: 'Seitung Province', fr: 'Province de Seitung' }, segs: {
    0: ['', '', '', '#9ff2fb'],
    1: ['Aetherblade Assault', 'Assaut étherlame', '[&BGUNAAA=]', '#42c8d7'],
  }, partial: '0:90', pattern: '1:30 0:90' },
  { key: 'eod-nkc', region: 'eod', type: 'meta', name: { en: 'New Kaineng City', fr: 'Néo-Kaineng' }, segs: {
    0: ['', '', '', '#9ff2fb'],
    1: ['Kaineng Blackout', 'Panne totale à Kaineng', '[&BBkNAAA=]', '#42c8d7'],
  }, partial: '', pattern: '1:40 0:80' },
  { key: 'eod-ew', region: 'eod', type: 'meta', name: { en: 'The Echovald Wilds', fr: "Terres sauvages d'Echovald" }, segs: {
    0: ['', '', '', '#9ff2fb'],
    1: ['Gang War', 'Guerre des gangs', '[&BMwMAAA=]', '#42c8d7'],
    2: ['Aspenwood', 'Fort de Trembleforêt', '[&BPkMAAA=]', '#60dceb'],
  }, partial: '', pattern: '0:30 1:35 0:35 2:20' },
  { key: 'eod-de', region: 'eod', type: 'meta', name: { en: "Dragon's End", fr: 'Trépas du dragon' }, segs: {
    1: ['Preparations', 'Préparation', '[&BKIMAAA=]', '#8aeaf4'],
    2: ['Jade Maw', 'Abîme de jade', '[&BKIMAAA=]', '#42c8d7'],
    3: ['The Battle for the Jade Sea', 'Bataille de la mer de Jade', '[&BKIMAAA=]', '#42c8d7'],
  }, partial: '', pattern: '1:5 2:8 1:32 2:8 1:7 3:60' },

  // ------------------------------------------------------------------ Secrets of the Obscure
  { key: 'soto-sa', region: 'soto', type: 'meta', name: { en: 'Skywatch Archipelago', fr: "Archipel de l'observatoire céleste" }, segs: {
    0: ['', '', '', '#f6c264'],
    1: ["Unlocking the Wizard's Tower", 'Déverrouiller la Tour du sorcier', '[&BL4NAAA=]', '#e2ab49'],
  }, partial: '0:60', pattern: '1:25 0:95' },
  { key: 'soto-wt', region: 'soto', type: 'meta', name: { en: "Wizard's Tower", fr: 'Tour du sorcier' }, segs: {
    0: ['', '', '', '#f6c264'],
    1: ['Target Practice', 'Cible de dracaille', '[&BB8OAAA=]', '#e2ab49'],
    2: ['Fly by Night', 'Vol de nuit', '[&BB8OAAA=]', '#e2ab49'],
    3: ['Target Practice & Fly by Night', 'Cible & Vol de nuit', '[&BB8OAAA=]', '#c88836'],
  }, partial: '2:20 0:40', pattern: '1:40 3:15 2:25 0:40' },
  { key: 'soto-am', region: 'soto', type: 'meta', name: { en: 'Amnytas', fr: 'Amnytas' }, segs: {
    0: ['', '', '', '#f6c264'],
    1: ['Defense of Amnytas', "La défense d'Amnytas", '[&BDQOAAA=]', '#e2ab49'],
  }, partial: '', pattern: '1:25 0:95' },

  // ------------------------------------------------------------------ Janthir Wilds
  { key: 'jw-js', region: 'jw', type: 'meta', name: { en: 'Janthir Syntri', fr: 'Syntri de Janthir' }, segs: {
    0: ['', '', '', '#abbff4'],
    1: ['Of Mists and Monsters', 'Brume et monstres', '[&BCoPAAA=]', '#92aaeb'],
  }, partial: '0:30', pattern: '1:25 0:95' },
  { key: 'jw-bn', region: 'jw', type: 'meta', name: { en: 'Bava Nisos', fr: 'Bava Nisos' }, segs: {
    0: ['', '', '', '#abbff4'],
    1: ['A Titanic Voyage', 'Un voyage titanesque', '[&BGEPAAA=]', '#92aaeb'],
  }, partial: '0:80', pattern: '1:25 0:95' },

  // ------------------------------------------------------------------ Visions of Eternity
  { key: 'voe-dn', region: 'voe', type: 'daynight', name: { en: 'Castora: day and night', fr: 'Castora : jour / nuit' }, segs: DN, partial: '3:35 4:5', pattern: '1:55 2:5 3:55 4:5' },
  { key: 'voe-ss', region: 'voe', type: 'meta', name: { en: 'Shipwreck Strand', fr: 'Rive aux épaves' }, segs: {
    0: ['', '', '', '#faa07d'],
    1: ['Hammerhart Rumble!', 'Bagarre des Cerf-Marteau !', '[&BJEPAAA=]', '#f27e54'],
  }, partial: '0:40', pattern: '1:20 0:100' },
  { key: 'voe-sw', region: 'voe', type: 'meta', name: { en: 'Starlit Weald', fr: 'Bois étoilé' }, segs: {
    0: ['', '', '', '#faa07d'],
    1: ['Secrets of the Weald', 'Secrets du Bois', '[&BJ4PAAA=]', '#f27e54'],
  }, partial: '1:15 0:85', pattern: '1:35 0:85' },
  { key: 'voe-eg', region: 'voe', type: 'meta', name: { en: "Eternity's Garden", fr: "Jardin d'éternité" }, segs: {
    0: ['', '', '', '#faa07d'],
    1: ['Shackles of the Ancients', 'Entraves des anciens', '[&BPwPAAA=]', '#f27e54'],
  }, partial: '0:75', pattern: '1:25 0:95' },
  { key: 'voe-lh', region: 'voe', type: 'meta', name: { en: 'Leyspring Hollows', fr: 'Crevasses aux sources' }, segs: {
    0: ['', '', '', '#faa07d'],
    1: ['Depths of Cruelty', 'Profondeurs de la cruauté', '[&BDYQAAA=]', '#f27e54'],
  }, partial: '0:120', pattern: '1:30 0:150' },
];

// Identifiants /v2/account/worldbosses (pour cocher les boss faits aujourd'hui)
export const WORLDBOSS_API_IDS = {
  'Admiral Taidha Covington': 'admiral_taidha_covington', 'Svanir Shaman Chief': 'svanir_shaman_chief',
  Megadestroyer: 'megadestroyer', 'Fire Elemental': 'fire_elemental', 'The Shatterer': 'the_shatterer',
  'Great Jungle Wurm': 'great_jungle_wurm', 'Modniir Ulgoth': 'modniir_ulgoth', 'Shadow Behemoth': 'shadow_behemoth',
  'Claw of Jormag': 'claw_of_jormag', 'Golem Mark II': 'inquest_golem_mark_ii', 'Triple Trouble': 'triple_trouble_wurm',
  'Karka Queen': 'karka_queen', 'Tequatl the Sunless': 'tequatl_the_sunless', 'Drakkar and Spirits of the Wild': 'drakkar',
};

// ---------------------------------------------------------------- calcul des créneaux
const parseSeq = (s) => (s ? s.trim().split(/\s+/).map((p) => { const [r, d] = p.split(':').map(Number); return { r, d }; }) : []);
MAPS.forEach((m) => {
  m.partialSeq = parseSeq(m.partial);
  m.patternSeq = parseSeq(m.pattern);
  m.patternLen = m.patternSeq.reduce((a, x) => a + x.d, 0);
});

const dayCache = new Map();
/** Créneaux d'une carte pour le jour UTC qui commence à dayStart (ms).  */
export function daySlots(map, dayStart) {
  const key = `${map.key}@${dayStart}`;
  if (dayCache.has(key)) return dayCache.get(key);
  const out = [];
  let t = 0;
  // Pas de fusion : deux cycles consécutifs d'un même événement (ex. Repli du Dragon) restent distincts.
  const push = (r, d) => {
    const start = dayStart + t * 60000;
    out.push({ r, start, end: start + d * 60000 });
    t += d;
  };
  map.partialSeq.forEach((x) => { if (t < 1440) push(x.r, Math.min(x.d, 1440 - t)); });
  if (map.patternLen > 0) {
    while (t < 1440) {
      for (const x of map.patternSeq) { if (t >= 1440) break; push(x.r, Math.min(x.d, 1440 - t)); }
    }
  } else if (t < 1440) {
    const idle = map.segs[0] ? 0 : Number(Object.keys(map.segs)[0]);
    push(idle, 1440 - t);
  }
  if (dayCache.size > 400) dayCache.clear();
  dayCache.set(key, out);
  return out;
}

/** Créneaux d'une carte entre from et to (ms), en recollant les jours. */
export function slots(map, from, to) {
  const out = [];
  const DAY = 86400000;
  for (let d = Math.floor(from / DAY) * DAY; d < to; d += DAY) {
    daySlots(map, d).forEach((s) => {
      if (s.end <= from || s.start >= to) return;
      // Recolle seulement ce qui est coupé artificiellement à minuit UTC
      const last = out[out.length - 1];
      if (last && last.r === s.r && last.end === s.start && s.start % DAY === 0) last.end = s.end;
      else out.push({ ...s });
    });
  }
  return out;
}
