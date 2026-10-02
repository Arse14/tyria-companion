// Guides de boss de raid (END-06 à END-10) — données locales bilingues, versionnées.
// Contenu vérifié sur le Guild Wars 2 Wiki (source de chaque guide : champ « wiki ») ; illustrations : GW2 Wiki ;
// vidéos : chaîne YouTube « MuklukYoutube » (série Get To The Point), identifiants vérifiés le 2026-09-29.
// Lot 1 : ailes 1 à 4. Lot 2 (v0.58, 2026-10-02) : ailes 5 à 8 (GW2 Wiki ; aile 8 complétée par metabattle/guides communautaires
// là où le wiki est incomplet). Pour ajouter un boss : même forme, clé = id de /v2/raids.
export const GUIDES_VERSION = '2026-09-29';
export const WING_IMAGES = {
  "spirit_vale": "https://wiki.guildwars2.com/images/9/97/Spirit_Vale_loading_screen.jpg",
  "salvation_pass": "https://wiki.guildwars2.com/images/2/23/Salvation_Pass_loading_screen.png",
  "stronghold_of_the_faithful": "https://wiki.guildwars2.com/images/8/87/Stronghold_of_the_Faithful_loading_screen.jpg",
  "bastion_of_the_penitent": "https://wiki.guildwars2.com/images/6/6c/Bastion_of_the_Penitent_map.jpg"
};
export const GUIDES = {
 "vale_guardian": {
  "wing": "spirit_vale",
  "nick": [
   "VG",
   "Vale"
  ],
  "hp": "22 021 440",
  "enrage": "8:00",
  "difficulty": 1,
  "cm": false,
  "comp": [
   [
    "tank",
    1,
    "robustesse la plus élevée",
    "highest toughness"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "pDps",
    4,
    "",
    ""
   ],
   [
    "cDps",
    3,
    "Gardien rouge : altérations uniquement",
    "Red Guardian: condition damage only"
   ]
  ],
  "fr": {
   "summary": "Le Gardien suit le joueur à la robustesse la plus élevée : le tank le maintient en place, dos au groupe. Remplissez chaque cercle vert à au moins 4, contrôlez les Chercheurs et ne restez pas sur les sections colorées du sol. À 66 % et 33 %, il se divise en trois gardiens de couleur.",
   "phases": [
    {
     "name": "100 % → 66 %",
     "text": "Phase normale : tank fixe, cercles verts, Chercheurs à ralentir/repousser, sections du sol qui s’illuminent (rotation horaire toutes les 20 s, en commençant par le vert)."
    },
    {
     "name": "Division (66 %)",
     "text": "Le Gardien devient invulnérable et fait apparaître les Gardiens rouge, vert et bleu. Chaque joueur prend l’harmonisation de la couleur de sa zone : restez dans votre couleur. Rouge : altérations uniquement. Bleu : retirez le Pouvoir du pylône bleu (vol/corruption d’avantages)."
    },
    {
     "name": "66 % → 33 % et 2e division",
     "text": "Même déroulement qu’en première phase, puis nouvelle division à 33 %."
    },
    {
     "name": "33 % → 0 %",
     "text": "Deux sections du sol sont allumées en même temps et un Chercheur supplémentaire apparaît au centre (4 au total). Restez groupés et brûlez le boss avant l’enrage."
    }
   ],
   "mechanics": [
    {
     "name": "Magie distribuée (cercle vert)",
     "text": "Au moins 4 joueurs debout dans le cercle avant l’explosion, sinon tout le groupe perd 80 % de ses PV.",
     "sev": "deadly"
    },
    {
     "name": "Pointe de magie instable",
     "text": "Zones électriques bleues : esquivez ou bloquez pour éviter dégâts lourds et téléportation aléatoire.",
     "sev": "major"
    },
    {
     "name": "Chercheurs",
     "text": "Adds qui dérivent vers les joueurs : repoussez-les/attirez-les ou ralentissez-les (givre, infirmité).",
     "sev": "major"
    },
    {
     "name": "Pylône instable (sol coloré)",
     "text": "Les sections allumées infligent des dégâts périodiques : ne restez pas dessus.",
     "sev": "major"
    },
    {
     "name": "Harmonisation de pylône",
     "text": "Pendant les divisions, se trouver dans une couleur différente de la sienne inflige de lourds dégâts.",
     "sev": "major"
    },
    {
     "name": "Tempête magique",
     "text": "Barre de défiance : brisez-la (CC) pour stopper les AoE à forts dégâts.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Avoir la robustesse la plus élevée, garder le boss immobile et tourné à l’opposé du groupe."
    },
    {
     "role": "Altérations",
     "text": "Se charger du Gardien rouge pendant les divisions (insensible aux dégâts directs)."
    },
    {
     "role": "Vol d’avantages",
     "text": "Retirer le Pouvoir du pylône bleu du Gardien bleu."
    }
   ],
   "calls": [
    {
     "k": "VERT",
     "v": "4 joueurs minimum dans le cercle avant l’explosion."
    },
    {
     "k": "BLEU AU SOL",
     "v": "Esquive ou blocage, sinon téléportation."
    },
    {
     "k": "CC",
     "v": "Tempête magique : cassez la barre."
    },
    {
     "k": "SPLIT",
     "v": "Restez dans votre couleur ; altés sur rouge, strip sur bleu."
    },
    {
     "k": "CHERCHEURS",
     "v": "Repoussez-les loin du groupe."
    }
   ],
   "brief": "VG : tank = + robustesse, boss dos au groupe. 4+ dans chaque cercle vert. Esquive le bleu au sol. CC tempête. Split 66/33 : reste dans ta couleur, altés rouge, strip bleu.",
   "cm": ""
  },
  "en": {
   "summary": "The Vale Guardian follows the player with the highest toughness: the tank keeps it in place, facing away from the squad. Fill every green circle with at least 4 players, control Seekers and stay off lit floor sections. At 66% and 33% it splits into three coloured Guardians.",
   "phases": [
    {
     "name": "100% → 66%",
     "text": "Normal phase: stationary tank, green circles, Seekers to push/slow, floor sections lighting up (rotating clockwise every 20 s, starting with green)."
    },
    {
     "name": "Split (66%)",
     "text": "The Vale Guardian becomes invulnerable and spawns the Red, Green and Blue Guardians. Each player gains the Pylon Attunement of their area: stay in your colour. Red: condition damage only. Blue: strip or corrupt Blue Pylon Power."
    },
    {
     "name": "66% → 33% and second split",
     "text": "Same as the first phase, then another split at 33%."
    },
    {
     "name": "33% → 0%",
     "text": "Two floor sections are lit at once and an extra Seeker spawns in the centre (four total). Stay together and burn the boss before enrage."
    }
   ],
   "mechanics": [
    {
     "name": "Distributed Magic",
     "text": "At least 4 players standing in the green circle before it detonates, otherwise everyone takes 80% of their health as damage.",
     "sev": "deadly"
    },
    {
     "name": "Unstable Magic Spike",
     "text": "Blue electric AoEs: dodge or block to avoid heavy damage and a random teleport.",
     "sev": "major"
    },
    {
     "name": "Seekers",
     "text": "Adds drifting toward players: push/pull them or slow them (chill, cripple).",
     "sev": "major"
    },
    {
     "name": "Unstable Pylon",
     "text": "Lit floor sections deal periodic damage: do not stand on them.",
     "sev": "major"
    },
    {
     "name": "Pylon Attunement",
     "text": "During splits, standing in a colour that is not your own deals heavy damage.",
     "sev": "major"
    },
    {
     "name": "Magic Storm",
     "text": "Defiance bar: break it (CC) to stop the high-damage AoEs.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Have the highest toughness, keep the boss still and facing away from the squad."
    },
    {
     "role": "Condition DPS",
     "text": "Handle the Red Guardian during splits (immune to direct damage in practice)."
    },
    {
     "role": "Boon strip",
     "text": "Remove Blue Pylon Power from the Blue Guardian."
    }
   ],
   "calls": [
    {
     "k": "GREEN",
     "v": "At least 4 players in the circle before it pops."
    },
    {
     "k": "BLUE FLOOR",
     "v": "Dodge or block, or get teleported."
    },
    {
     "k": "CC",
     "v": "Magic Storm: break the bar."
    },
    {
     "k": "SPLIT",
     "v": "Stay in your colour; condi on red, strip on blue."
    },
    {
     "k": "SEEKERS",
     "v": "Push them away from the group."
    }
   ],
   "brief": "VG: tank = highest toughness, boss faces away. 4+ in every green. Dodge blue floor AoEs. CC Magic Storm. Splits 66/33: stay in your colour, condi red, strip blue.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Vale_Guardian",
  "image": "https://wiki.guildwars2.com/images/d/d0/Vale_Guardian_portrait.png",
  "video": {
   "id": "qtzMDCVHlLg",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "spirit_woods": {
  "wing": "spirit_vale",
  "nick": [
   "Spirit Run",
   "Spirit Woods"
  ],
  "hp": "",
  "enrage": "",
  "difficulty": 1,
  "cm": false,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "pDps",
    8,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Événement entre le Gardien et Gorseval : fermez les failles spectrales, puis fuyez le mur d’esprits en franchissant les barrières jusqu’au cimetière, où 5 joueurs activent des plaques de pression pour ouvrir la porte. Vitesse et planeur indispensables.",
   "phases": [
    {
     "name": "Failles spectrales",
     "text": "Tenez-vous dans les failles qui apparaissent pour les fermer avant qu’elles n’explosent ; évitez les AoE orange qui renversent."
    },
    {
     "name": "Course et cimetière",
     "text": "Un mur de fantômes vous poursuit : fermez les failles et détruisez les barrières éthérées sans vous arrêter. Au cimetière, 5 joueurs activent en même temps les plaques de pression cachées."
    }
   ],
   "mechanics": [
    {
     "name": "Mur d’esprits",
     "text": "Ne vous laissez pas rattraper : avancez vite, utilisez planeur, champignons d’adrénaline et portails.",
     "sev": "deadly"
    },
    {
     "name": "Failles spectrales",
     "text": "À fermer en se tenant dedans avant qu’elles ne fassent de gros dégâts.",
     "sev": "major"
    },
    {
     "name": "Plaques de pression",
     "text": "5 joueurs doivent se tenir dessus simultanément pour ouvrir la porte.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Portail (mesmer)",
     "text": "Peut ramener les retardataires via un portail."
    }
   ],
   "calls": [
    {
     "k": "FAILLES",
     "v": "Tout le monde dedans pour les fermer."
    },
    {
     "k": "COURSE",
     "v": "Vitesse, planeur, on ne s’arrête pas."
    },
    {
     "k": "PLAQUES",
     "v": "5 joueurs dessus en même temps."
    }
   ],
   "brief": "Spirit run : fermez les failles, puis courez (vitesse + planeur), cassez les barrières. Cimetière : 5 sur les plaques.",
   "cm": ""
  },
  "en": {
   "summary": "Event between the Vale Guardian and Gorseval: close the spectral rifts, then run from the wall of spirits, breaking barriers up to the cemetery, where 5 players activate pressure plates to open the gate. Speed and gliding are essential.",
   "phases": [
    {
     "name": "Spectral rifts",
     "text": "Stand inside the rifts to close them before they erupt; avoid the orange AoEs that knock down."
    },
    {
     "name": "Run and cemetery",
     "text": "A wall of ghosts chases you: close rifts and destroy ethereal barriers without stopping. At the cemetery, 5 players activate the hidden pressure plates at the same time."
    }
   ],
   "mechanics": [
    {
     "name": "Spirit wall",
     "text": "Do not get caught: keep moving, use gliding, adrenal mushrooms and portals.",
     "sev": "deadly"
    },
    {
     "name": "Spectral rifts",
     "text": "Close them by standing inside before they deal massive damage.",
     "sev": "major"
    },
    {
     "name": "Pressure plates",
     "text": "5 players must stand on them simultaneously to open the gate.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Portal (mesmer)",
     "text": "Can bring stragglers forward with a portal."
    }
   ],
   "calls": [
    {
     "k": "RIFTS",
     "v": "Everyone inside to close them."
    },
    {
     "k": "RUN",
     "v": "Speed, glide, do not stop."
    },
    {
     "k": "PLATES",
     "v": "5 players on them at once."
    }
   ],
   "brief": "Spirit run: close rifts, then run (swiftness + glide), break barriers. Cemetery: 5 on the plates.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Spirit_Vale",
  "image": "https://wiki.guildwars2.com/images/3/3b/Spirit_Woods.jpg",
  "video": {
   "id": "Ni_-HkRtmm4",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "gorseval": {
  "wing": "spirit_vale",
  "nick": [
   "Gorse",
   "Gors"
  ],
  "hp": "21 628 200",
  "enrage": "7:00",
  "difficulty": 1,
  "cm": false,
  "comp": [
   [
    "tank",
    1,
    "robustesse la plus élevée",
    "highest toughness"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "pDps",
    7,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Gorseval suit le joueur à la robustesse la plus élevée. Brisez sa barre de défiance pendant Saccage spectral, détruisez les orbes de Ténèbres spectrales et tuez ou ralentissez les Âmes chargées lors des phases d’esprits à 66 % et 33 %. Si le Dévoreur de monde remplit la plateforme, tous ceux qui y restent meurent.",
   "phases": [
    {
     "name": "100 % → 66 %",
     "text": "Tank fixe, orbes à détruire, barre de défiance à briser pendant Saccage spectral."
    },
    {
     "name": "Phase d’esprits (66 %)",
     "text": "Gorseval devient invulnérable ; quatre Âmes chargées marchent vers lui. Elles sont insensibles au contrôle dur : utilisez immobilisation, givre, infirmité et tuez-les avant qu’elles ne l’atteignent."
    },
    {
     "name": "66 % → 33 %",
     "text": "Même phase qu’au début."
    },
    {
     "name": "Phase d’esprits (33 %) puis 33 % → 0 %",
     "text": "Nouvelle phase d’esprits identique, puis dernier burn avant l’enrage de 7 minutes."
    }
   ],
   "mechanics": [
    {
     "name": "Dévoreur de monde (World Eater)",
     "text": "Cercle rouge qui s’étend depuis le centre ; plateforme pleine = mort instantanée. Faites passer la phase ou planez dans un courant ascendant.",
     "sev": "deadly"
    },
    {
     "name": "Saccage spectral (Ghastly Rampage)",
     "text": "Brisez la barre de défiance pour l’interrompre ; sinon évitez les motifs noirs (gros dégâts + 25 vulnérabilités).",
     "sev": "major"
    },
    {
     "name": "Ténèbres spectrales",
     "text": "Détruisez les orbes ; leur zone donne 10 cumuls (-10 % de dégâts par cumul). Ramassez les orbes dorées pour retirer 5 cumuls.",
     "sev": "major"
    },
    {
     "name": "Prison spectrale (Ghastly Prison)",
     "text": "Cocon : utilisez la compétence spéciale « Rebelle », les alliés peuvent aussi frapper le cocon.",
     "sev": "minor"
    },
    {
     "name": "Écho vivace (Vivid Echo)",
     "text": "Renvoie les dégâts subis : cessez de frapper pendant qu’il est actif.",
     "sev": "major"
    },
    {
     "name": "Âmes chargées",
     "text": "Chaque esprit tué par le Dévoreur de monde donne un cumul de Fusion spirituelle (+10 % de dégâts).",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Robustesse la plus élevée, garder le boss en place, dos au groupe."
    },
    {
     "role": "Contrôle",
     "text": "Casser la barre pendant Saccage spectral et ralentir les Âmes chargées (contrôle doux uniquement)."
    }
   ],
   "calls": [
    {
     "k": "CC",
     "v": "Saccage spectral : barre de défiance à casser."
    },
    {
     "k": "ORBES",
     "v": "Détruisez-les, prenez l’or pour retirer les cumuls."
    },
    {
     "k": "ESPRITS",
     "v": "Givre/immobilisation et tuez les Âmes chargées."
    },
    {
     "k": "ÉCHO",
     "v": "Arrêtez de frapper, il renvoie les dégâts."
    },
    {
     "k": "COURANTS",
     "v": "Plateforme presque pleine : planez dans un courant."
    }
   ],
   "brief": "Gorse : tank + robustesse. CC le Saccage. Cassez les orbes, prenez l’or. 66/33 : ralentissez et tuez les 4 esprits. Pas de dégâts pendant Vivid Echo.",
   "cm": ""
  },
  "en": {
   "summary": "Gorseval follows the player with the highest toughness. Break his defiance bar during Ghastly Rampage, destroy the Spectral Darkness orbs, and kill or slow the Charged Souls during the spirit phases at 66% and 33%. If World Eater fills the platform, everyone still on it dies.",
   "phases": [
    {
     "name": "100% → 66%",
     "text": "Stationary tank, orbs to destroy, defiance bar to break during Ghastly Rampage."
    },
    {
     "name": "Spirit phase (66%)",
     "text": "Gorseval becomes invulnerable; four Charged Souls walk toward him. They ignore hard CC: use immobilize, chill, cripple and kill them before they reach him."
    },
    {
     "name": "66% → 33%",
     "text": "Same as the first phase."
    },
    {
     "name": "Spirit phase (33%) then 33% → 0%",
     "text": "Another identical spirit phase, then the final burn before the 7-minute enrage."
    }
   ],
   "mechanics": [
    {
     "name": "World Eater",
     "text": "Red circle expanding from the centre; once the platform is full, everyone on it dies. Phase him or glide into an updraft.",
     "sev": "deadly"
    },
    {
     "name": "Ghastly Rampage",
     "text": "Break the defiance bar to interrupt it; otherwise avoid the black patterns (heavy damage + 25 Vulnerability).",
     "sev": "major"
    },
    {
     "name": "Spectral Darkness",
     "text": "Destroy the orbs; their field applies 10 stacks (-10% damage per stack). Pick up golden orbs to remove 5 stacks.",
     "sev": "major"
    },
    {
     "name": "Ghastly Prison",
     "text": "Cocoon: use the special action skill Rebel; allies can also hit the cocoon.",
     "sev": "minor"
    },
    {
     "name": "Vivid Echo",
     "text": "Reflects incoming damage: stop attacking while it is up.",
     "sev": "major"
    },
    {
     "name": "Charged Souls",
     "text": "Each spirit killed by World Eater grants a stack of Spirited Fusion (+10% damage).",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Highest toughness, keep the boss in place facing away from the squad."
    },
    {
     "role": "Control",
     "text": "Break the bar during Ghastly Rampage and slow Charged Souls (soft CC only)."
    }
   ],
   "calls": [
    {
     "k": "CC",
     "v": "Ghastly Rampage: break the bar."
    },
    {
     "k": "ORBS",
     "v": "Destroy them, grab the gold to clear stacks."
    },
    {
     "k": "SPIRITS",
     "v": "Chill/immobilize and kill the Charged Souls."
    },
    {
     "k": "ECHO",
     "v": "Stop attacking, it reflects damage."
    },
    {
     "k": "UPDRAFTS",
     "v": "Platform almost full: glide into an updraft."
    }
   ],
   "brief": "Gorse: tank = highest toughness. CC Rampage. Break orbs, grab gold. 66/33: slow and kill the 4 spirits. No dmg during Vivid Echo.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Gorseval_the_Multifarious",
  "image": "https://wiki.guildwars2.com/images/8/83/Gorseval_the_Multifarious.jpg",
  "video": {
   "id": "B9qbuP9kv4Q",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "sabetha": {
  "wing": "spirit_vale",
  "nick": [
   "Sab",
   "Sabetha"
  ],
  "hp": "34 015 256",
  "enrage": "9:00",
  "difficulty": 2,
  "cm": false,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "kite",
    1,
    "kite du flak",
    "flak kite"
   ],
   [
    "pDps",
    5,
    "dont pousseurs de canons",
    "incl. cannon players"
   ],
   [
    "cDps",
    2,
    "Karde : sensible aux altérations",
    "Karde: takes extra condition damage"
   ]
  ],
  "fr": {
   "summary": "Des canons apparaissent toutes les 30 s et abîment la plateforme : lancez la bombe du Sapeur sur un tremplin pour propulser un joueur qui les détruit. Éloignez-vous avec la Bombe à retardement, ne touchez jamais le mur de flammes et tuez les champions à 75, 50 et 25 %.",
   "phases": [
    {
     "name": "100 % → 75 %",
     "text": "Burn du boss, canons gérés à chaque apparition (xx:25 / xx:55 sur le tremplin), kiteur du flak à distance."
    },
    {
     "name": "75 % / 50 % : champions",
     "text": "Sabetha se téléporte ; Kernan (75 %) puis « Knuckles » (50 %, barre de défiance à casser) apparaissent. À partir de 50 %, deux joueurs reçoivent la Bombe à retardement."
    },
    {
     "name": "25 % → 0 %",
     "text": "Karde apparaît (lance-flammes, tourelles ; sensible aux altérations) et des débris tombent en continu (Écrasement de plateforme). Dernier burn avant l’enrage."
    }
   ],
   "mechanics": [
    {
     "name": "Mur de flammes (Firestorm)",
     "text": "Toutes les 45 s, un mur tourne dans le sens antihoraire : le toucher tue instantanément.",
     "sev": "deadly"
    },
    {
     "name": "Bombe à retardement (Time Bomb)",
     "text": "Le joueur marqué s’éloigne du groupe : l’explosion est inesquivable pour les autres et achève les alliés à terre.",
     "sev": "deadly"
    },
    {
     "name": "Canons",
     "text": "Apparition toutes les 30 s (S → O → N → E, puis S → N → O → E). Non détruits, ils abîment la plateforme : à 0, échec.",
     "sev": "deadly"
    },
    {
     "name": "Bombe du Sapeur",
     "text": "Le joueur marqué la lance sur un tremplin d’angle pour envoyer le pousseur vers le canon.",
     "sev": "major"
    },
    {
     "name": "Tir de DCA (Flak Shot)",
     "text": "Vise le joueur le plus éloigné et laisse des champs de feu : le kiteur les place hors du groupe.",
     "sev": "major"
    },
    {
     "name": "Écrasement de plateforme",
     "text": "Sous 25 %, cercles orange sombre de débris : sortez-en.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Kiteur du flak",
     "text": "Reste le plus loin de Sabetha pour attirer le Tir de DCA et déposer les champs de feu à l’écart."
    },
    {
     "role": "Pousseurs de canons",
     "text": "Sur leur tremplin vers xx:25 et xx:55, se font propulser pour détruire le canon puis reviennent."
    }
   ],
   "calls": [
    {
     "k": "MUR",
     "v": "Mur de flammes : suivez-le, ne le touchez pas."
    },
    {
     "k": "BOMBE",
     "v": "Marqué : sortez du groupe."
    },
    {
     "k": "CANON",
     "v": "Pousseur sur son tremplin, sapeur lance la bombe."
    },
    {
     "k": "CC",
     "v": "« Knuckles » : cassez la barre."
    },
    {
     "k": "CHAMPION",
     "v": "Focus l’add avant de revenir sur Sabetha."
    }
   ],
   "brief": "Sab : canons toutes les 30 s (tremplin xx:25/xx:55), kiteur flak loin, bombe = sors du pack, ne touche pas le mur de feu, CC Knuckles, altés sur Karde.",
   "cm": ""
  },
  "en": {
   "summary": "Cannons spawn every 30 s and damage the platform: throw the Sapper Bomb onto a launch pad to send a player up to destroy them. Move away with Time Bomb, never touch the flamewall, and kill the champions at 75%, 50% and 25%.",
   "phases": [
    {
     "name": "100% → 75%",
     "text": "Burn the boss, handle each cannon (be on your pad at xx:25 / xx:55), flak kiter stays at range."
    },
    {
     "name": "75% / 50%: champions",
     "text": "Sabetha shadowsteps; Kernan (75%) then \"Knuckles\" (50%, breakable defiance bar) appear. From 50%, two players receive Time Bomb."
    },
    {
     "name": "25% → 0%",
     "text": "Karde appears (flamethrower, flame turrets; takes extra condition damage) and debris keeps falling (Platform Crush). Final burn before enrage."
    }
   ],
   "mechanics": [
    {
     "name": "Firestorm (flamewall)",
     "text": "Every 45 s, a wall rotates counter-clockwise around the platform: touching it kills instantly.",
     "sev": "deadly"
    },
    {
     "name": "Time Bomb",
     "text": "The marked player moves away from the group: the blast cannot be dodged by others and kills downed allies.",
     "sev": "deadly"
    },
    {
     "name": "Cannons",
     "text": "Spawn every 30 s (S → W → N → E, then S → N → W → E). Left alive they damage the platform: at zero, the encounter fails.",
     "sev": "deadly"
    },
    {
     "name": "Sapper Bomb",
     "text": "The marked player throws it onto a corner launch pad to launch the cannon player.",
     "sev": "major"
    },
    {
     "name": "Flak Shot",
     "text": "Targets the furthest player and leaves fire fields: the kiter drops them away from the squad.",
     "sev": "major"
    },
    {
     "name": "Platform Crush",
     "text": "Below 25%, dark orange debris circles: step out.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Flak kiter",
     "text": "Stays furthest from Sabetha to bait Flak Shot and drop fire fields away from the group."
    },
    {
     "role": "Cannon players",
     "text": "On their pad around xx:25 and xx:55, get launched to destroy the cannon, then return."
    }
   ],
   "calls": [
    {
     "k": "WALL",
     "v": "Flamewall: follow it, do not touch it."
    },
    {
     "k": "BOMB",
     "v": "Marked: leave the group."
    },
    {
     "k": "CANNON",
     "v": "Cannon player on pad, sapper throws the bomb."
    },
    {
     "k": "CC",
     "v": "\"Knuckles\": break the bar."
    },
    {
     "k": "CHAMPION",
     "v": "Focus the add before returning to Sabetha."
    }
   ],
   "brief": "Sab: cannons every 30 s (pad xx:25/xx:55), flak kiter far, bomb = leave stack, never touch flamewall, CC Knuckles, condi on Karde.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Sabetha_the_Saboteur",
  "image": "https://wiki.guildwars2.com/images/4/48/Sabetha_the_Saboteur.jpg",
  "video": {
   "id": "4bqwSrZ2Sr4",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "slothasor": {
  "wing": "salvation_pass",
  "nick": [
   "Sloth",
   "Slothasor"
  ],
  "hp": "18 973 828",
  "enrage": "7:00",
  "difficulty": 2,
  "cm": false,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    0,
    "",
    ""
   ],
   [
    "qDps",
    0,
    "",
    ""
   ],
   [
    "pDps",
    4,
    "",
    ""
   ],
   [
    "cDps",
    4,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Le sol est empoisonné : des joueurs mangent à tour de rôle des champignons imprégnés pour devenir des slublings et dégager un chemin. Restez derrière le boss, posez le poison volatil loin du groupe et brisez la barre de défiance à chaque Narcolepsie.",
   "phases": [
    {
     "name": "100 % → 50 %",
     "text": "Le joueur fixé guide Paressor le long du chemin dégagé (sens antihoraire). Esquivez le troisième cercle de Crise de colère et larguez le poison volatil au bout de la zone dégagée, derrière le groupe."
    },
    {
     "name": "50 % → 30 %",
     "text": "Relâchement de spores s’ajoute (toutes les 40 s) : bloquez, esquivez ou traversez la salve en esquivant vers le boss."
    },
    {
     "name": "30 % → 0 %",
     "text": "Des slublings évolués apparaissent, leurs projectiles ne peuvent pas être bloqués. Continuez la rotation des mangeurs de champignons jusqu’à la fin (dernière Narcolepsie à 10 %)."
    }
   ],
   "mechanics": [
    {
     "name": "Narcolepsie (Narcolepsy)",
     "text": "À 80, 60, 40, 20 et 10 % : le boss devient invulnérable avec une barre de défiance. Brisez-la vite ; à la rupture, toute l’escouade est apeurée 10 s — restez loin des zones empoisonnées.",
     "sev": "major"
    },
    {
     "name": "Poison volatil (Volatile Poison)",
     "text": "Toutes les 25 s, un joueur (crâne vert) doit aller au point dégagé le plus éloigné, derrière le groupe, et purger (touche d’action spéciale) ; sinon il tombe seul après 8 s. La flaque grandit jusqu’à 900 de rayon et dure 90 s.",
     "sev": "deadly"
    },
    {
     "name": "Crise de colère (Tantrum)",
     "text": "Toutes les 45 s, trois cercles consécutifs sous chaque joueur : restez immobile et esquivez le troisième. Être touché = renversement 5 s.",
     "sev": "major"
    },
    {
     "name": "Halitose (Halitosis)",
     "text": "Cône de flammes vers le joueur fixé (jusqu’à 8 Brûlure). Tous les autres se placent derrière le boss.",
     "sev": "major"
    },
    {
     "name": "Champignons imprégnés / slubling",
     "text": "Toutes les 50 s, un champignon imprégné apparaît (4 emplacements, rotation antihoraire). Le mangeur devient slubling 45 s et mange les champignons empoisonnés pour dégager le sol ; ensuite Nauséeux 4 min.",
     "sev": "deadly"
    },
    {
     "name": "Fixation",
     "text": "Losange violet : le boss suit ce joueur (change toutes les 30 s). Guidez-le sur le chemin dégagé, face à un mur si possible.",
     "sev": "minor"
    },
    {
     "name": "Slublings",
     "text": "Groupes de 5 toutes les 30 s : leurs projectiles infligent de lourdes altérations et corrompent les avantages. Regroupez-les, tuez-les, renvoyez ou détruisez les projectiles.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Mangeurs de champignons",
     "text": "À tour de rôle (Nauséeux 4 min), mangent le champignon imprégné et dégagent le chemin en mangeant les champignons empoisonnés pendant 45 s."
    },
    {
     "role": "Joueur fixé",
     "text": "Guide le boss le long de la zone dégagée, dos au groupe, pour que Halitose ne touche personne."
    }
   ],
   "calls": [
    {
     "k": "CHAMPI",
     "v": "Le mangeur suivant prend le champignon imprégné et dégage le chemin."
    },
    {
     "k": "POISON",
     "v": "Crâne vert : larguez au bout de la zone dégagée, derrière le groupe."
    },
    {
     "k": "SOMMEIL / CC",
     "v": "Narcolepsie : tout le monde casse la barre, puis attention à la peur 10 s."
    },
    {
     "k": "CRISE",
     "v": "Ne bougez pas, esquivez le 3e cercle."
    },
    {
     "k": "SPORES",
     "v": "Esquivez vers le boss ou bloquez la salve."
    }
   ],
   "brief": "Sloth : restez derrière le boss. Poison (crâne vert) = larguez au bout du chemin dégagé. Champi en rotation. CC à chaque sommeil. Esquivez 3e cercle Tantrum.",
   "cm": ""
  },
  "en": {
   "summary": "Most of the floor is poisoned: players take turns eating Imbued Mushrooms to become slublings and clear a path. Stay behind the boss, drop Volatile Poison away from the group and break the defiance bar at every Narcolepsy.",
   "phases": [
    {
     "name": "100% → 50%",
     "text": "The fixated player leads Slothasor along the cleared path (counter-clockwise). Dodge the third Tantrum circle and drop Volatile Poison at the far end of the cleared area, behind the group."
    },
    {
     "name": "50% → 30%",
     "text": "Spore Release is added (every 40 s): block, evade or dodge through the barrage toward the boss."
    },
    {
     "name": "30% → 0%",
     "text": "Evolved Slublings spawn; their projectiles cannot be blocked. Keep rotating mushroom eaters until the end (last Narcolepsy at 10%)."
    }
   ],
   "mechanics": [
    {
     "name": "Narcolepsy",
     "text": "At 80, 60, 40, 20 and 10%: the boss becomes immune and gains a defiance bar. Break it quickly; when it breaks the whole squad is feared for 10 s — stay away from poisoned ground.",
     "sev": "major"
    },
    {
     "name": "Volatile Poison",
     "text": "Every 25 s one player (green skull) must go to the furthest cleared spot behind the group and purge it (special action key); otherwise it drops after 8 s. The pool expands to 900 radius and lasts 90 s.",
     "sev": "deadly"
    },
    {
     "name": "Tantrum",
     "text": "Every 45 s, three consecutive circles under every player: stand still and dodge the third. Getting hit = 5 s knockdown.",
     "sev": "major"
    },
    {
     "name": "Halitosis",
     "text": "Flame cone toward the fixated player (up to 8 Burning). Everyone else stays behind the boss.",
     "sev": "major"
    },
    {
     "name": "Imbued Mushroom / Slubling",
     "text": "Every 50 s an Imbued Mushroom spawns (4 spots, counter-clockwise). The eater becomes a slubling for 45 s and eats Poison Mushrooms to clear the floor; then Nauseated for 4 min.",
     "sev": "deadly"
    },
    {
     "name": "Fixated",
     "text": "Purple diamond: the boss follows this player (changes every 30 s). Lead it along the cleared path, facing a wall if possible.",
     "sev": "minor"
    },
    {
     "name": "Slublings",
     "text": "Groups of 5 every 30 s: their projectiles apply heavy conditions and corrupt boons. Pull them together, kill them, reflect or destroy projectiles.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Mushroom eaters",
     "text": "Take turns (4 min Nauseated) eating the Imbued Mushroom and clear the path by eating Poison Mushrooms for 45 s."
    },
    {
     "role": "Fixated player",
     "text": "Leads the boss along the cleared area, facing away from the group so Halitosis hits nobody."
    }
   ],
   "calls": [
    {
     "k": "SHROOM",
     "v": "Next eater takes the Imbued Mushroom and clears the path."
    },
    {
     "k": "POISON",
     "v": "Green skull: drop it at the far end of the cleared path, behind the group."
    },
    {
     "k": "SLEEP / CC",
     "v": "Narcolepsy: everyone breaks the bar, then mind the 10 s fear."
    },
    {
     "k": "TANTRUM",
     "v": "Stand still, dodge the 3rd circle."
    },
    {
     "k": "SPORES",
     "v": "Dodge toward the boss or block the barrage."
    }
   ],
   "brief": "Sloth: stay behind boss. Poison (green skull) = drop at end of cleared path. Rotate shrooms. CC every sleep. Dodge 3rd Tantrum circle.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Slothasor",
  "image": "https://wiki.guildwars2.com/images/2/2a/Giant_Sloth.jpg",
  "video": {
   "id": "WIBTTAPd3ME",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "bandit_trio": {
  "wing": "salvation_pass",
  "nick": [
   "Trio",
   "Bandit Trio"
  ],
  "hp": "",
  "enrage": "9:00",
  "difficulty": 2,
  "cm": false,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    0,
    "",
    ""
   ],
   [
    "qDps",
    0,
    "",
    ""
   ],
   [
    "pDps",
    4,
    "",
    ""
   ],
   [
    "cDps",
    3,
    "",
    ""
   ],
   [
    "kite",
    1,
    "gère les bombardiers / mortiers",
    "handles bombardiers / mortars"
   ]
  ],
  "fr": {
   "summary": "Événement de défense : la cage des prisonniers doit survivre jusqu’à la mort des trois champions (Berg, Zane, Narella), en 9 minutes. Préparez ruches, wargs et barils d’huile, cassez la barre de chaque saboteur en moins de 10 s et empêchez les mortiers d’être construits.",
   "phases": [
    {
     "name": "Préparation",
     "text": "Deux groupes de 5 : l’un fait tomber les ruches et récupère les barils d’huile en hauteur, l’autre nettoie la cour. Deux ruches près de la porte est pour Berg, d’autres près de la cage pour Narella."
    },
    {
     "name": "Berg (≈ 6:50, porte est)",
     "text": "Groupez-vous près de son apparition, lancez-lui des ruches (« Not the Bees! ») et cassez sa barre pendant Frappe de Mordremoth."
    },
    {
     "name": "Zane (≈ 4:50, porte sud)",
     "text": "Éloignez-le de la cage, maintenez Saignement sur lui et libérez les wargs torturés (4 recommandés) qui lui infligent des dégâts bonus."
    },
    {
     "name": "Narella (≈ 2:47, porte ouest)",
     "text": "Lancez les barils d’huile un par un depuis la plateforme nord et enflammez les nappes ; gardez des ruches pour les saboteurs et arrêtez la dernière série de mortiers."
    }
   ],
   "mechanics": [
    {
     "name": "Saboteurs bandits",
     "text": "Invisibles (visibles avec la détection de furtivité Nuhoch), ils posent une bombe sur la cage : cassez leur barre de défiance (200) en moins de 10 s par CC ou ruche. Une bombe = 55 % des PV de la cage.",
     "sev": "deadly"
    },
    {
     "name": "Bombardiers / mortiers",
     "text": "Un groupe par minute à l’extérieur du fort ; ils mettent 20 s à se placer puis construisent un mortier. Contrôlez-les pendant la construction pour l’empêcher.",
     "sev": "major"
    },
    {
     "name": "Frappe de Mordremoth (Berg)",
     "text": "Coup de marteau canalisé en large arc frontal. Cassez sa barre pour l’hébéter 8 s ; les ruches allongent la fenêtre de défiance (2 → 4 s).",
     "sev": "major"
    },
    {
     "name": "Pluie de balles (Zane)",
     "text": "Triple cône, le 3e tir est très dangereux. Placez-le contre les murs sud/est pour que le cône ne touche pas la cage.",
     "sev": "major"
    },
    {
     "name": "Assaut implacable (Zane)",
     "text": "Toutes les 18 s, il se téléporte sur le joueur le plus éloigné (≤ 1000) et laisse un champ aveuglant.",
     "sev": "minor"
    },
    {
     "name": "Tir de DCA / Tornade enflammée (Narella)",
     "text": "Le Tir de DCA vise le joueur le plus éloigné — qu’il ne tombe pas sur la cage ; la tornade suit et projette les joueurs.",
     "sev": "minor"
    },
    {
     "name": "Vagues de bandits",
     "text": "Clercs, sapeurs, assassins… par 3 à 6 : tuez les clercs en priorité et groupez les ennemis près du champion, pas de la cage.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Gestionnaire des mortiers",
     "text": "Intercepte les bombardiers à l’extérieur et les contrôle pour empêcher chaque mortier ; libère aussi les 2 wargs de la plateforme nord."
    },
    {
     "role": "Lanceurs d’huile",
     "text": "Phase Narella : lancent les barils d’huile un par un depuis la plateforme nord."
    },
    {
     "role": "Défense de cage",
     "text": "Surveille les saboteurs (ruche ou CC) et place un mur de renvoi entre sapeurs et cage."
    }
   ],
   "calls": [
    {
     "k": "SABOTEUR",
     "v": "CC ou ruche sur le saboteur, moins de 10 s."
    },
    {
     "k": "MORTIER",
     "v": "Le gestionnaire va contrôler le bombardier avant la construction."
    },
    {
     "k": "WARGS",
     "v": "Libérez les wargs sur Zane, gardez du Saignement."
    },
    {
     "k": "HUILE",
     "v": "Un baril à la fois sur Narella, puis enflammez."
    }
   ],
   "brief": "Trio : protégez la cage ! CC saboteurs <10 s, ruches sur Berg, wargs + bleed sur Zane, huile sur Narella. 1 joueur sur les mortiers.",
   "cm": ""
  },
  "en": {
   "summary": "Defense event: the prisoner cage must survive until all three champions (Berg, Zane, Narella) die, within 9 minutes. Prepare beehives, wargs and oil kegs, break each saboteur's bar within 10 s and stop the mortars from being built.",
   "phases": [
    {
     "name": "Preparation",
     "text": "Two groups of 5: one knocks down beehives and gathers oil kegs up high, the other clears the courtyard. Two beehives near the east gate for Berg, more near the cage for Narella."
    },
    {
     "name": "Berg (~6:50, east gate)",
     "text": "Stack near his spawn, throw beehives at him (\"Not the Bees!\") and break his bar during Mordremoth's Smash."
    },
    {
     "name": "Zane (~4:50, south gate)",
     "text": "Keep him away from the cage, keep Bleeding on him and release the Tortured Wargs (4 recommended), which deal bonus damage to him."
    },
    {
     "name": "Narella (~2:47, west gate)",
     "text": "Throw oil kegs one at a time from the north platform and ignite the slicks; keep beehives for saboteurs and stop the last mortar set."
    }
   ],
   "mechanics": [
    {
     "name": "Bandit Saboteurs",
     "text": "Stealthed (visible with Nuhoch Stealth Detection), they plant a bomb on the cage: break their 200 defiance bar within 10 s with CC or a beehive. One bomb = 55% cage health.",
     "sev": "deadly"
    },
    {
     "name": "Bandit Bombardiers / mortars",
     "text": "One group per minute outside the fort; they take 20 s to get in place then build a mortar. CC them during the build to prevent it.",
     "sev": "major"
    },
    {
     "name": "Mordremoth's Smash (Berg)",
     "text": "Channeled hammer attack in a large frontal arc. Break his bar to daze him for 8 s; beehives extend the defiance window (2 → 4 s).",
     "sev": "major"
    },
    {
     "name": "Hail of Bullets (Zane)",
     "text": "Triple cone, the 3rd shot is very dangerous. Keep him against the south/east walls so the cone misses the cage.",
     "sev": "major"
    },
    {
     "name": "Unrelenting Assault (Zane)",
     "text": "Every 18 s he shadowsteps to the furthest player (≤ 1000) and leaves a blinding field.",
     "sev": "minor"
    },
    {
     "name": "Flak Shot / Fiery Tornado (Narella)",
     "text": "Flak Shot targets the furthest player — don't let it land on the cage; the tornado follows and tosses players.",
     "sev": "minor"
    },
    {
     "name": "Bandit waves",
     "text": "Clerics, Sappers, Assassins… in groups of 3–6: kill Clerics first and group enemies near the champion, not the cage.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Mortar handler",
     "text": "Intercepts bombardiers outside and CCs them to prevent every mortar; also frees the 2 wargs from the north platform."
    },
    {
     "role": "Oil throwers",
     "text": "Narella phase: throw oil kegs one at a time from the north platform."
    },
    {
     "role": "Cage defense",
     "text": "Watches for saboteurs (beehive or CC) and places a reflect wall between sappers and the cage."
    }
   ],
   "calls": [
    {
     "k": "SABOTEUR",
     "v": "CC or beehive the saboteur within 10 s."
    },
    {
     "k": "MORTAR",
     "v": "Handler goes to CC the bombardier before it builds."
    },
    {
     "k": "WARGS",
     "v": "Release wargs on Zane, keep Bleeding up."
    },
    {
     "k": "OIL",
     "v": "One keg at a time on Narella, then ignite."
    }
   ],
   "brief": "Trio: protect the cage! CC saboteurs <10s, bees on Berg, wargs + bleed on Zane, oil on Narella. 1 player on mortars.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Bandit_Trio",
  "image": "https://wiki.guildwars2.com/images/4/4a/Fort_Flamethrower_2.jpg",
  "video": {
   "id": "ncVYseut8ag",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "matthias": {
  "wing": "salvation_pass",
  "nick": [
   "Matt",
   "Matthias"
  ],
  "hp": "25 953 840",
  "enrage": "10:00",
  "difficulty": 2,
  "cm": false,
  "comp": [
   [
    "tank",
    1,
    "gère le Regard oppressant",
    "handles Oppressive Gaze"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    0,
    "",
    ""
   ],
   [
    "qDps",
    0,
    "",
    ""
   ],
   [
    "pDps",
    4,
    "",
    ""
   ],
   [
    "cDps",
    3,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Combat à météo changeante tous les 20 %. Renvoyez les Éclats de sang pour briser son bouclier, allez aux fontaines pour purifier la Corruption, déposez les puits en bordure de salle et brisez la barre de défiance du joueur sacrifié en moins de 10 s.",
   "phases": [
    {
     "name": "100 % → 80 % (glace)",
     "text": "Tempête de neige : des plaques de glace renversent — évitez-les ou faites-les fondre avec de la Brûlure."
    },
    {
     "name": "80 % → 60 % (feu)",
     "text": "Vague de chaleur : restez en mouvement. Tornades de feu qui attirent et puits de Magie du sang instable à déposer en bord de salle."
    },
    {
     "name": "60 % → 40 % (orage)",
     "text": "Averse : restez en mouvement (renversement à 10 cumuls). Nuage d’orage mobile et Bénédiction zélée : sortez des cercles orange des autres."
    },
    {
     "name": "40 % → 0 % (abomination)",
     "text": "Il devient abomination : toutes les météos alternent toutes les 30 s, plus puissantes. Des esprits traversent le centre (un de plus sous 20 %) : évitez leur trajectoire."
    }
   ],
   "mechanics": [
    {
     "name": "Bouclier de sang / Éclats de sang",
     "text": "Il devient invulnérable et tire des Éclats de sang : renvoyez-les pour retirer les 18 cumuls. N’utilisez pas de destruction de projectiles à ce moment.",
     "sev": "major"
    },
    {
     "name": "Regard oppressant (Oppressive Gaze)",
     "text": "Orbe à gros dégâts vers une même cible : écartez-vous latéralement ou restez derrière le boss.",
     "sev": "deadly"
    },
    {
     "name": "Corruption",
     "text": "Toutes les 30 s, un joueur a un cercle rouge qui blesse les alliés : allez à une fontaine libre pour la purifier (indisponible ensuite ~90 s ; maîtrise Eaux du Fourré Abandonné requise).",
     "sev": "major"
    },
    {
     "name": "Sacrifice de sang",
     "text": "Toutes les 45 s, un joueur est téléporté au centre avec une barre de défiance : tout le monde la casse en moins de 10 s, sinon il meurt.",
     "sev": "deadly"
    },
    {
     "name": "Magie du sang instable (Unstable Blood Magic)",
     "text": "En phase de chaleur, toutes les 10 s : allez au bord de la salle, entre deux fontaines, et purgez pour déposer le puits (dure 90 s).",
     "sev": "major"
    },
    {
     "name": "Bénédiction zélée (Zealous Benediction)",
     "text": "Cercle orange qui se remplit en 5 s : tout autre joueur dedans est mis à terre. Écartez-vous des autres.",
     "sev": "major"
    },
    {
     "name": "Tornades de feu / Nuage d’orage",
     "text": "Les tornades attirent : brise-étourdissement puis esquive. Ne restez pas immobile sous le nuage.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank / cible du Regard",
     "text": "Garde l’orientation du boss et fait dévier le Regard oppressant loin du groupe."
    },
    {
     "role": "Renvoyeurs",
     "text": "Placent des renvois (reflect) pendant chaque Bouclier de sang pour que les Éclats retirent les cumuls."
    }
   ],
   "calls": [
    {
     "k": "BOUCLIER",
     "v": "Renvois maintenant, pas de destruction de projectiles."
    },
    {
     "k": "SACRIFICE",
     "v": "Tout le monde au centre, CC sur la barre."
    },
    {
     "k": "CORRUPTION",
     "v": "Le joueur corrompu va à la prochaine fontaine libre."
    },
    {
     "k": "PUITS",
     "v": "Allez au bord, entre deux fontaines, et purgez."
    },
    {
     "k": "BOUGEZ",
     "v": "Chaleur/averse : restez en mouvement."
    }
   ],
   "brief": "Matt : reflect sur bouclier, corruption = fontaine libre, puits au bord entre fontaines, CC sacrifice au centre <10 s, sortez des cercles orange, bougez en chaleur/averse.",
   "cm": ""
  },
  "en": {
   "summary": "Weather changes every 20%. Reflect Blood Shards to break his shield, use fountains to cleanse Corruption, drop wells at the room's edge and break the sacrificed player's defiance bar within 10 s.",
   "phases": [
    {
     "name": "100% → 80% (Ice)",
     "text": "Snowstorm: Icy Patches knock you down — avoid them or melt them with Burning."
    },
    {
     "name": "80% → 60% (Fire)",
     "text": "Heat Wave: keep moving. Fire tornadoes pull players; Unstable Blood Magic wells must be dropped at the room's edge."
    },
    {
     "name": "60% → 40% (Storm)",
     "text": "Downpour: keep moving (knockdown at 10 stacks). A roaming Storm Cloud and Zealous Benediction: leave other players' orange circles."
    },
    {
     "name": "40% → 0% (Abomination)",
     "text": "He transforms into an Abomination: all weathers cycle every 30 s, stronger. Spirits cross the centre (one more below 20%): avoid their path."
    }
   ],
   "mechanics": [
    {
     "name": "Blood Shield / Blood Shards",
     "text": "He becomes invulnerable and fires Blood Shards: reflect them to remove the 18 stacks. Do not use projectile destruction at that time.",
     "sev": "major"
    },
    {
     "name": "Oppressive Gaze",
     "text": "High-damage orb at the same target: sidestep or stay behind the boss.",
     "sev": "deadly"
    },
    {
     "name": "Corruption",
     "text": "Every 30 s a player gets a red circle that hurts allies: go to a free fountain to cleanse (then unavailable ~90 s; Forsaken Thicket Waters mastery required).",
     "sev": "major"
    },
    {
     "name": "Blood Sacrifice",
     "text": "Every 45 s a player is teleported to the centre with a defiance bar: everyone breaks it within 10 s or they die.",
     "sev": "deadly"
    },
    {
     "name": "Unstable Blood Magic",
     "text": "In Heat Wave, every 10 s: go to the room's edge, between two fountains, and purge to drop the Well of the Profane (lasts 90 s).",
     "sev": "major"
    },
    {
     "name": "Zealous Benediction",
     "text": "Orange circle that fills in 5 s: any other player inside is downed. Spread out.",
     "sev": "major"
    },
    {
     "name": "Fire tornadoes / Storm Cloud",
     "text": "Tornadoes pull: stunbreak then dodge out. Don't stand still under the cloud.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank / Gaze target",
     "text": "Keeps the boss's facing and aims Oppressive Gaze away from the group."
    },
    {
     "role": "Reflectors",
     "text": "Put up reflects during each Blood Shield so the Shards strip the stacks."
    }
   ],
   "calls": [
    {
     "k": "SHIELD",
     "v": "Reflects now, no projectile destruction."
    },
    {
     "k": "SACRIFICE",
     "v": "Everyone to the centre, CC the bar."
    },
    {
     "k": "CORRUPTION",
     "v": "Corrupted player goes to the next free fountain."
    },
    {
     "k": "WELL",
     "v": "Go to the edge, between two fountains, and purge."
    },
    {
     "k": "MOVE",
     "v": "Heat Wave/Downpour: keep moving."
    }
   ],
   "brief": "Matt: reflect on shield, corruption = free fountain, wells at edge between fountains, CC sacrifice in middle <10s, leave orange circles, keep moving in heat/rain.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Matthias_Gabrel",
  "image": "https://wiki.guildwars2.com/images/2/28/Matthias_abomination.jpg",
  "video": {
   "id": "q99ocDpSnAI",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "escort": {
  "wing": "stronghold_of_the_faithful",
  "nick": [
   "Escort",
   "McLeod",
   "Glenna"
  ],
  "hp": "768 930",
  "enrage": "",
  "difficulty": 1,
  "cm": false,
  "comp": [
   [
    "tank",
    0,
    "pas de tank nécessaire",
    "no tank needed"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    5,
    "1 ou 2 joueurs prennent les tours",
    "1–2 players take the towers"
   ],
   [
    "cDps",
    1,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Escortez Glenna jusqu’à la cour en restant toujours près d’elle, capturez les cinq tours pour couper les tourelles et tuez les wargs avant qu’ils ne l’atteignent. Vainquez ensuite McLeod le Silencieux en frappant uniquement les clones de votre harmonisation.",
   "phases": [
    {
     "name": "Escorte et tours",
     "text": "Le groupe principal reste avec Glenna (effet « Surveillé ») pendant qu’un joueur ou un petit groupe capture les cinq tours. Après chaque tour, deux wargs limiers apparaissent : un à l’entrée (arrière) et un au bout du chemin (avant). Le tunnel inflige « Spores toxiques » (soins réduits, faibles dégâts)."
    },
    {
     "name": "McLeod le Silencieux",
     "text": "McLeod se téléporte régulièrement sur le joueur le plus éloigné et applique beaucoup de Confusion (attaque proche de Tourbillon d’épées/Blurred Frenzy). À 75 %, 50 % et 25 %, il disparaît et invoque deux clones, l’un Cramoisi, l’autre Radiant. Des wargs arrivent aussi par la porte."
    }
   ],
   "mechanics": [
    {
     "name": "Surveillé (Glenna)",
     "text": "Glenna perd une charge par seconde si personne n’est à portée (jusqu’à 15 charges, régénérées si un joueur est proche). À 0, cinq Chercheurs du Manteau blanc apparaissent et peuvent la tuer très vite : ne la laissez jamais seule.",
     "sev": "deadly"
    },
    {
     "name": "Wargs limiers",
     "text": "Ils ignorent les joueurs et foncent sur Glenna, qu’ils tuent en 1 ou 2 coups. Interceptez et tuez le warg avant et le warg arrière après chaque tour.",
     "sev": "deadly"
    },
    {
     "name": "Mines",
     "text": "Contour blanc : la mine est révélée et peut être ciblée — détruisez-la. Contour rouge : elle explose et tue instantanément les joueurs proches, Glenna comprise.",
     "sev": "deadly"
    },
    {
     "name": "Capture des tours",
     "text": "Il faut plus de joueurs que d’ennemis dans la zone de capture. Les cinq tours désactivent les tourelles ; un portail d’envoûteur peut faire monter toute l’escouade.",
     "sev": "major"
    },
    {
     "name": "Clones harmonisés (McLeod)",
     "text": "À 75/50/25 %, chaque joueur reçoit une harmonisation Cramoisie ou Radiante aléatoire et ne peut blesser que le clone de la même couleur.",
     "sev": "major"
    },
    {
     "name": "Confusion de McLeod",
     "text": "Son attaque de base empile rapidement la Confusion : purgez les altérations et évitez de spammer des compétences sous forte Confusion.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Preneur de tours",
     "text": "Capture les cinq tours (seul ou en petit groupe, ou via un portail d’envoûteur) pendant que le reste escorte Glenna."
    },
    {
     "role": "Gardien de Glenna",
     "text": "Reste à portée de Glenna en permanence et utilise « Par ici ! » (Over Here!) pour la faire avancer vers votre position."
    }
   ],
   "calls": [
    {
     "k": "WARG",
     "v": "Tuez le warg avant qu’il touche Glenna (un devant, un derrière)."
    },
    {
     "k": "MINE",
     "v": "Contour blanc : détruisez-la ; contour rouge : écartez-vous tout de suite."
    },
    {
     "k": "GLENNA SEULE",
     "v": "Quelqu’un revient à portée avant que Surveillé tombe à 0."
    },
    {
     "k": "CLONES",
     "v": "Frappez uniquement le clone de votre harmonisation."
    }
   ],
   "brief": "Escort : restez près de Glenna, 1-2 joueurs sur les 5 tours, tuez les wargs avant/arrière, détruisez les mines (contour blanc). McLeod : clones = frappez votre couleur.",
   "cm": ""
  },
  "en": {
   "summary": "Escort Glenna to the courtyard while always staying near her, capture the five towers to disable the turrets, and kill the Warg Bloodhounds before they reach her. Then defeat McLeod the Silent, hitting only the clones that match your attunement.",
   "phases": [
    {
     "name": "Escort and towers",
     "text": "The main group stays with Glenna (Surveilled) while one player or a small group captures the five towers. After each tower, two Warg Bloodhounds spawn: one at the entrance (back warg) and one at the far end of the path (front warg). The tunnel applies Toxic Spores (reduced healing, low damage)."
    },
    {
     "name": "McLeod the Silent",
     "text": "McLeod periodically teleports to the furthest player and stacks Confusion with a Blurred Frenzy-like attack. At 75%, 50% and 25% he disappears and summons two clones, one with Crimson Attunement and one with Radiant Attunement. Warg Bloodhounds also come through the gate."
    }
   ],
   "mechanics": [
    {
     "name": "Surveilled (Glenna)",
     "text": "Glenna loses one stack per second with no player in range (up to 15, regenerating when someone is near). At 0 stacks five White Mantle Seekers spawn and can quickly kill her — never leave her alone.",
     "sev": "deadly"
    },
    {
     "name": "Warg Bloodhounds",
     "text": "They ignore players and run straight at Glenna, killing her in 1–2 hits. Intercept and kill both the front and back warg after each tower.",
     "sev": "deadly"
    },
    {
     "name": "Mines",
     "text": "White outline: the mine is revealed and can be targeted — destroy it. Red outline: it detonates, instantly defeating nearby players, including Glenna.",
     "sev": "deadly"
    },
    {
     "name": "Tower capture",
     "text": "Players in the capture point must outnumber enemies. The five towers disable the turrets; a mesmer Portal Entre can bring the whole squad up.",
     "sev": "major"
    },
    {
     "name": "Attuned clones (McLeod)",
     "text": "At 75/50/25%, every player gets a random Crimson or Radiant Attunement and can only damage the clone of the same attunement.",
     "sev": "major"
    },
    {
     "name": "McLeod’s Confusion",
     "text": "His main attack rapidly applies Confusion: cleanse conditions and avoid spamming skills under heavy Confusion.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tower runner",
     "text": "Captures the five towers (solo, in a small group, or via mesmer portal) while the rest escorts Glenna."
    },
    {
     "role": "Glenna guard",
     "text": "Stays in range of Glenna at all times and uses Over Here! to direct her to your position."
    }
   ],
   "calls": [
    {
     "k": "WARG",
     "v": "Kill the warg before it reaches Glenna (one front, one back)."
    },
    {
     "k": "MINE",
     "v": "White outline: destroy it; red outline: get away now."
    },
    {
     "k": "GLENNA ALONE",
     "v": "Someone gets back in range before Surveilled hits 0."
    },
    {
     "k": "CLONES",
     "v": "Hit only the clone matching your attunement."
    }
   ],
   "brief": "Escort: stay near Glenna, 1-2 ppl take the 5 towers, kill front/back wargs, destroy mines (white outline). McLeod: clones = hit your own color.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Siege_the_Stronghold",
  "image": "https://wiki.guildwars2.com/images/8/87/Stronghold_of_the_Faithful_loading_screen.jpg",
  "video": {
   "id": "WFwcnj74lwU",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "keep_construct": {
  "wing": "stronghold_of_the_faithful",
  "nick": [
   "KC",
   "Keep Construct"
  ],
  "hp": "55 053 600",
  "enrage": "10:00",
  "difficulty": 2,
  "cm": true,
  "comp": [
   [
    "tank",
    1,
    "plus haute Robustesse",
    "highest toughness"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    4,
    "",
    ""
   ],
   [
    "cDps",
    1,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Retirez les deux charges d’Étreinte de Xera en tuant les projections, brisez la barre de défiance, tenez les cercles verts à deux joueurs minimum puis poussez le cœur dans les failles pour décupler les dégâts. À 66 % et 33 %, interceptez les orbes de votre couleur.",
   "phases": [
    {
     "name": "Projections → barre de défiance",
     "text": "Tuez les projections au-dessus du Titan pour retirer ses deux charges d’Étreinte de Xera. Il obtient alors une barre de défiance : brisez-la. Il s’élève et esquive tout pendant quelques secondes."
    },
    {
     "name": "Cœur exposé → failles",
     "text": "Trois fantasmes de Xera invulnérables créent chacun un cercle vert qui rétrécit : au moins deux joueurs par cercle, sinon le Titan revient invulnérable et tue toute l’escouade. Ensuite, poussez, tirez ou projetez le cœur dans les failles instables : chaque faille touchée donne une charge de Compromis (+75 % de dégâts subis, jusqu’à +375 % avec les cinq)."
    },
    {
     "name": "Cœur récupéré (burn)",
     "text": "Le Titan revient avec ses charges de Compromis : c’est la fenêtre de dégâts. Le cycle recommence ensuite."
    },
    {
     "name": "66 % et 33 % : Explosion magique",
     "text": "Le Titan devient invulnérable et attire des énergies cramoisies et radiantes (orbes rouges et blancs) depuis le bord. Chaque orbe absorbé ajoute une charge d’intensité (max 35) à l’explosion."
    }
   ],
   "mechanics": [
    {
     "name": "Cercles des fantasmes (cœur exposé)",
     "text": "Au moins deux joueurs dans chacun des trois cercles verts, sinon le Titan revient invulnérable et tue tout le monde (réinitialisation).",
     "sev": "deadly"
    },
    {
     "name": "Furie de Xera",
     "text": "Un grand cercle apparaît autour de chaque joueur et se remplit de rouge. Une fois plein, vous perdez 20 % de vos PV max par cercle dans lequel vous vous trouvez (le vôtre compris) : écartez-vous les uns des autres.",
     "sev": "major"
    },
    {
     "name": "Orbes (Explosion magique)",
     "text": "Interceptez les orbes de la même couleur que votre harmonisation : ils sont absorbés. Un orbe de la couleur opposée vous blesse et vous traverse. Chaque orbe qui atteint le Titan renforce l’explosion.",
     "sev": "major"
    },
    {
     "name": "Fantasmes radiants et cramoisis",
     "text": "Chaque joueur reçoit une harmonisation Radiante ou Cramoisie et doit tuer les fantasmes de sa couleur.",
     "sev": "major"
    },
    {
     "name": "Projections insidieuses",
     "text": "Deux fantasmes (blancs) qui fusionnent forment une projection insidieuse qui inflige de gros dégâts et corrompt les avantages en altérations : tuez les fantasmes avant la fusion.",
     "sev": "major"
    },
    {
     "name": "Chute de la tour / Grêle de furie",
     "text": "Le Titan saute et retombe : renversement de 3 s (Tower Drop) ou débris et étourdissement de 1 s (Hail of Fury). Esquivez ou gardez la stabilité.",
     "sev": "minor"
    },
    {
     "name": "Aura du Titan",
     "text": "Aura passive qui blesse tous les joueurs de l’arène : les soigneurs doivent maintenir la vie du groupe en continu.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Plus haute Robustesse : le Titan le suit et dirige ses attaques sur lui. Placez-le d’un côté de l’arène, sous la statue qui s’illumine."
    },
    {
     "role": "Pousseurs de cœur",
     "text": "Poussent, tirent ou projettent le cœur dans les cinq failles instables ; à défaut, frapper le cœur le déplace un peu."
    },
    {
     "role": "Tout le monde",
     "text": "Tuez les fantasmes de votre harmonisation et interceptez les orbes de votre couleur à 66 % et 33 %."
    }
   ],
   "calls": [
    {
     "k": "CERCLES",
     "v": "Deux joueurs minimum dans chaque cercle vert."
    },
    {
     "k": "CŒUR",
     "v": "Poussez le cœur dans le maximum de failles (5 = +375 %)."
    },
    {
     "k": "FURIE",
     "v": "Écartez-vous : ne partagez pas de cercle."
    },
    {
     "k": "ORBES",
     "v": "Interceptez votre couleur, ignorez l’autre."
    },
    {
     "k": "BREAK",
     "v": "Barre de défiance visible : tous les contrôles."
    }
   ],
   "brief": "KC : tuez les projections, break, 2+ joueurs/cercle vert, poussez le cœur dans les 5 failles puis burn. Furie = écartez-vous. 66/33 % : orbes de votre couleur.",
   "cm": "Seule différence : un anneau rouge sur le bord extérieur de l’arène inflige des dégâts en continu à ceux qui s’y trouvent et applique Déni spatial."
  },
  "en": {
   "summary": "Remove both stacks of Xera’s Embrace by killing the projections, break the defiance bar, keep at least two players in each green circle, then push the core into the rifts for a big damage boost. At 66% and 33%, intercept orbs of your own color.",
   "phases": [
    {
     "name": "Projections → defiance bar",
     "text": "Kill the projections on top of the Keep Construct to remove its two stacks of Xera’s Embrace. It then gains a defiance bar: break it. It rises into the air and evades all attacks for a few seconds."
    },
    {
     "name": "Core Exposed → Ley Rifts",
     "text": "Three invulnerable Xera’s Phantasms each create a shrinking green circle: at least two players per circle, or the Construct returns invulnerable and kills everyone. Then Push, Pull or Launch the core into the unstable rifts: each rift gives one stack of Compromised (+75% damage taken, up to +375% with all five)."
    },
    {
     "name": "Core Retrieved (burn)",
     "text": "The Construct returns carrying its Compromised stacks: this is the damage window. The cycle then repeats."
    },
    {
     "name": "66% and 33%: Magic Blast",
     "text": "The Construct becomes invulnerable and pulls Crimson and Radiant Energy (red and white orbs) from the edge. Each absorbed orb adds one stack of Magic Blast Intensity (max 35)."
    }
   ],
   "mechanics": [
    {
     "name": "Phantasm circles (Core Exposed)",
     "text": "At least two players in each of the three green circles, or the Construct returns invulnerable and kills all players (reset).",
     "sev": "deadly"
    },
    {
     "name": "Xera’s Fury",
     "text": "A large circle spawns around each player and fills with red. When full, each player loses 20% max health per circle they stand in (including their own): spread out.",
     "sev": "major"
    },
    {
     "name": "Crimson/Radiant Energy (Magic Blast)",
     "text": "Intercept orbs matching your attunement: they are absorbed. Opposite-color orbs damage you and pass through. Each orb that reaches the Construct strengthens Magic Blast.",
     "sev": "major"
    },
    {
     "name": "Radiant and Crimson Phantasms",
     "text": "Each player gets Radiant or Crimson Attunement and must kill the phantasms they are attuned to.",
     "sev": "major"
    },
    {
     "name": "Insidious Projections",
     "text": "Two merging (white) phantasms form an Insidious Projection that deals heavy damage and corrupts boons into conditions: kill phantasms before they merge.",
     "sev": "major"
    },
    {
     "name": "Tower Drop / Hail of Fury",
     "text": "The Construct leaps and lands: 3 s knockdown (Tower Drop) or falling debris with a 1 s stun (Hail of Fury). Dodge or keep stability.",
     "sev": "minor"
    },
    {
     "name": "Construct Aura",
     "text": "Passive aura damaging every player in the arena: healers must keep sustained group healing.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Highest toughness: the Construct follows and targets this player. Bring it to one side of the arena, under the statue that is lighting up."
    },
    {
     "role": "Core pushers",
     "text": "Push, Pull or Launch the core into the five unstable rifts; otherwise attacking the core moves it a short distance."
    },
    {
     "role": "Everyone",
     "text": "Kill phantasms of your attunement and intercept orbs of your color at 66% and 33%."
    }
   ],
   "calls": [
    {
     "k": "CIRCLES",
     "v": "Two players minimum in each green circle."
    },
    {
     "k": "CORE",
     "v": "Push the core into as many rifts as possible (5 = +375%)."
    },
    {
     "k": "FURY",
     "v": "Spread out: don’t share circles."
    },
    {
     "k": "ORBS",
     "v": "Intercept your color, ignore the other."
    },
    {
     "k": "BREAK",
     "v": "Defiance bar up: all CC."
    }
   ],
   "brief": "KC: kill projections, break, 2+ per green circle, push core into all 5 rifts then burn. Xera’s Fury = spread. 66/33%: intercept your color orbs.",
   "cm": "Only difference: a red ring on the outer edge of the arena constantly damages anyone standing on it and applies Spatial Denial."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Keep_Construct",
  "image": "https://wiki.guildwars2.com/images/e/e6/Keep_Construct.jpg",
  "video": {
   "id": "QIdzfDtxaFQ",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "twisted_castle": {
  "wing": "stronghold_of_the_faithful",
  "nick": [
   "TC",
   "Twisted Castle"
  ],
  "hp": "",
  "enrage": "",
  "difficulty": 1,
  "cm": false,
  "comp": [
   [
    "tank",
    0,
    "",
    ""
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    5,
    "",
    ""
   ],
   [
    "cDps",
    1,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Labyrinthe sans boss : au moins un joueur doit atteindre la cloche/porte au bout. La Folie monte d’une charge toutes les 5 s — utilisez les fontaines et regardez les statues hantées pour les figer.",
   "phases": [
    {
     "name": "Traversée du labyrinthe",
     "text": "Progressez à travers portails, faux sols, statues hantées et ennemis. Le vol plané est désactivé. À 99 charges de Folie, c’est la défaite instantanée."
    }
   ],
   "mechanics": [
    {
     "name": "Folie",
     "text": "+1 charge toutes les 5 s. 10 : Infirmité 5 s ; 20 : Infirmité 10 s ; 30 : 5 000 dégâts ; 40 : 5 charges de Tourment ; 99 : défaite instantanée.",
     "sev": "deadly"
    },
    {
     "name": "Statues hantées",
     "text": "Robustesse et PV énormes : ne les combattez pas. Une statue que vous regardez se fige et ne peut ni bouger ni attaquer.",
     "sev": "major"
    },
    {
     "name": "Fontaines",
     "text": "Interagissez (« Plongez les mains dans l’eau ») pour retirer 10 charges de Folie ; la fontaine est ensuite temporairement inutilisable.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tout le monde",
     "text": "Avancez ensemble, faites face aux statues et gérez votre Folie avec les fontaines."
    }
   ],
   "calls": [
    {
     "k": "STATUE",
     "v": "Regardez-la pour la figer, ne lui tournez pas le dos."
    },
    {
     "k": "FONTAINE",
     "v": "Folie élevée : allez retirer 10 charges."
    },
    {
     "k": "CLOCHE",
     "v": "Un joueur au bout suffit pour terminer."
    }
   ],
   "brief": "TC : suivez le groupe, regardez les statues pour les figer, fontaines = -10 Folie, 99 Folie = mort. Un joueur à la cloche suffit.",
   "cm": ""
  },
  "en": {
   "summary": "Bossless maze: at least one player must reach the bell/door at the end. Madness gains a stack every 5 s — use fountains and face Haunting Statues to freeze them.",
   "phases": [
    {
     "name": "Maze traversal",
     "text": "Move through portals, fake floors, Haunting Statues and enemies. Gliding is disabled. At 99 stacks of Madness you are instantly defeated."
    }
   ],
   "mechanics": [
    {
     "name": "Madness",
     "text": "+1 stack every 5 s. 10: Crippled 5 s; 20: Crippled 10 s; 30: 5,000 damage; 40: 5 stacks of Torment; 99: instant defeat.",
     "sev": "deadly"
    },
    {
     "name": "Haunting Statues",
     "text": "Extremely high toughness and health: don’t fight them. A statue you are facing freezes (Creeping Pursuit) and can neither move nor attack.",
     "sev": "major"
    },
    {
     "name": "Fountains",
     "text": "Interact (“Dip your hands into the water”) to remove 10 stacks of Madness; the fountain is then temporarily disabled (Still Waters).",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Everyone",
     "text": "Move together, face the statues and manage Madness with the fountains."
    }
   ],
   "calls": [
    {
     "k": "STATUE",
     "v": "Face it to freeze it, never turn your back."
    },
    {
     "k": "FOUNTAIN",
     "v": "High Madness: go remove 10 stacks."
    },
    {
     "k": "BELL",
     "v": "One player at the end is enough to finish."
    }
   ],
   "brief": "TC: follow the group, face statues to freeze them, fountain = -10 Madness, 99 Madness = death. One player at the bell is enough.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Traverse_the_Twisted_Castle",
  "image": "https://wiki.guildwars2.com/images/8/8d/Twisted_Castle.jpg",
  "video": {
   "id": "mRwLCQ7rUTw",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "xera": {
  "wing": "stronghold_of_the_faithful",
  "nick": [
   "Xera"
  ],
  "hp": "22 611 300",
  "enrage": "11:00",
  "difficulty": 2,
  "cm": false,
  "comp": [
   [
    "tank",
    1,
    "plus haute Robustesse, suit les fragments",
    "highest toughness, chases fragments"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    4,
    "",
    ""
   ],
   [
    "cDps",
    1,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Maîtrises Bases du vol plané et Vol plané sur ligne tellurique obligatoires. Détruisez les Fragments de pierre de sang pour limiter la Démence (99 = mort), brisez la barre de défiance vite, et entrez tous dans la bulle d’Intervention à 75 %.",
   "phases": [
    {
     "name": "Début : plateformes est/ouest",
     "text": "Détruisez l’illusion de Xera sur la plateforme inférieure. L’escouade se sépare sur deux plateformes : poussez les trois Conjonctions exquises dans les failles instables pour retirer le dôme du Fragment de pierre de sang, détruisez-le puis suivez la ligne tellurique."
    },
    {
     "name": "100 % → 50 % : phase humaine",
     "text": "Des Fragments de pierre de sang apparaissent dans les 12 segments dans le sens horaire. À 75 %, un joueur reçoit Intervention : toute l’escouade doit être dans la bulle. À 50 %, Xera disparaît : planez via la ligne tellurique vers la plateforme la plus au sud."
    },
    {
     "name": "Plateforme des plaques de pression",
     "text": "Trois plaques à tenir simultanément pour retirer le dôme. Chaque plaque empile un effet qui, à 11 charges, inflige 100 % des PV : changez de plaque à 9 charges. Détruisez le fragment puis suivez la ligne tellurique vers le sud."
    },
    {
     "name": "50 % → 0 % : phase humaine 2",
     "text": "Xera revient (PV totaux de 25 560 600). À 40 %, 5 joueurs aléatoires (hors tank) sont téléportés sur une tour flottante. À 20 %, nouvelle téléportation vers une plateforme avec le puzzle des plaques de pression."
    }
   ],
   "mechanics": [
    {
     "name": "Intervention",
     "text": "À 75 %, le joueur annoncé (« … has harnessed ambient magic ») reçoit une compétence à zone ciblée. L’attaque tombe 10 s après l’annonce, la bulle dure 5 s : tout joueur hors de la bulle est vaincu instantanément.",
     "sev": "deadly"
    },
    {
     "name": "Démence",
     "text": "Monte près de Xera et des fragments. Jusqu’à 99 charges (défaite instantanée ; icône blanche à 30, jaune à 60, rouge à 90). Rester dans la zone d’un fragment détruit retire 8 charges (avec la maîtrise Magie des Délaissés).",
     "sev": "deadly"
    },
    {
     "name": "Zone de soulèvement (demi-plateforme)",
     "text": "Toutes les 30 s, Xera couvre la moitié de la plateforme d’une zone rouge floue : ceux qui restent dedans sont soulevés, prennent de lourds dégâts et 25 charges de Démence. Changez de côté.",
     "sev": "major"
    },
    {
     "name": "Fragments de pierre de sang",
     "text": "Apparaissent dans le sens horaire. Si Xera est dans leur zone, elle convertit ses altérations en avantages : détruisez-les dès leur apparition.",
     "sev": "major"
    },
    {
     "name": "Barre de défiance",
     "text": "Xera a régulièrement une barre de défiance : elle subit alors des dégâts fortement réduits et lance des attaques aléatoires. Plus elle reste active, plus les fragments suivants arrivent vite.",
     "sev": "major"
    },
    {
     "name": "Rayon violet central",
     "text": "Un rayon au centre de l’arène tire des projectiles ; être touché crée une petite zone de soulèvement sous vous qui génère de la Démence.",
     "sev": "minor"
    },
    {
     "name": "Frénésie (Confusion)",
     "text": "En forme humaine, Xera utilise une attaque type Tourbillon d’épées qui empile énormément de Confusion : purgez.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Plus haute Robustesse (jamais téléporté à 40 %). Poursuit les fragments en formation en restant hors de leur zone pour que Xera ne s’y trouve pas."
    },
    {
     "role": "Porteur d’Intervention",
     "text": "Joueur désigné à 75 % : posez la bulle sur l’escouade avant l’impact (10 s après l’annonce)."
    },
    {
     "role": "Équipes de plateforme",
     "text": "Deux groupes équilibrés pour finir est et ouest en même temps ; sur les plaques, rotation à 9 charges."
    }
   ],
   "calls": [
    {
     "k": "BULLE",
     "v": "Intervention : tout le monde dans la bulle."
    },
    {
     "k": "CHANGEZ DE CÔTÉ",
     "v": "Zone rouge sur la moitié : sortez avant le soulèvement."
    },
    {
     "k": "FRAGMENT",
     "v": "Détruisez-le, restez dans sa zone pour -8 Démence."
    },
    {
     "k": "BREAK",
     "v": "Barre de défiance : tous les contrôles."
    },
    {
     "k": "PLAQUE 9",
     "v": "À 9 charges, changez de plaque."
    }
   ],
   "brief": "Xera : glide + ley line requis. Détruisez les fragments (-8 Démence), break vite, BULLE Intervention à 75 %, esquivez la zone rouge. Plaques : rotation à 9.",
   "cm": ""
  },
  "en": {
   "summary": "Glider Basics and Ley Line Gliding masteries are required. Destroy Bloodstone Fragments to keep Derangement down (99 = death), break the defiance bar quickly, and get everyone inside the Intervention bubble at 75%.",
   "phases": [
    {
     "name": "Start: east/west platforms",
     "text": "Destroy Xera’s illusion on the lower platform. The squad splits across two platforms: push the three Exquisite Conjunctions through the Unstable Rifts to remove the dome over the Bloodstone Fragment, destroy it and follow the ley line."
    },
    {
     "name": "100% → 50%: human phase",
     "text": "Bloodstone Fragments spawn in each of the 12 segments in clockwise order. At 75% a player receives Intervention: the whole squad must be inside the bubble. At 50% Xera vanishes: ley line glide to the southern-most platform."
    },
    {
     "name": "Pressure pad platform",
     "text": "Three pads must be held simultaneously to remove the dome. Each pad stacks an effect that deals 100% of your health at 11 stacks: rotate pads at 9 stacks. Destroy the fragment and follow the ley line south."
    },
    {
     "name": "50% → 0%: human phase 2",
     "text": "Xera returns (total health 25,560,600). At 40%, 5 random squad members (excluding the tank) are teleported to a floating tower. At 20%, players are teleported to another platform for the pressure-plate puzzle."
    }
   ],
   "mechanics": [
    {
     "name": "Intervention",
     "text": "At 75% the named player (“… has harnessed ambient magic”) gets a ground-targeted skill. The attack lands 10 s after the prompt and the bubble lasts 5 s: anyone outside is immediately defeated.",
     "sev": "deadly"
    },
    {
     "name": "Derangement",
     "text": "Builds near Xera and her shards. Up to 99 stacks (instant defeat; white icon at 30, yellow at 60, red at 90). Standing in a fragment’s AoE when it is destroyed removes 8 stacks (with the Forsaken Magic mastery).",
     "sev": "deadly"
    },
    {
     "name": "Half-platform lift (Gravity Well-like)",
     "text": "Every 30 s Xera covers half of the platform in a red blurry area: players still inside are lifted, take heavy damage and gain 25 stacks of Derangement. Switch sides.",
     "sev": "major"
    },
    {
     "name": "Bloodstone Fragments",
     "text": "Spawn clockwise. While Xera stands in a fragment’s AoE she converts conditions into boons: destroy them as they spawn.",
     "sev": "major"
    },
    {
     "name": "Breakbar",
     "text": "Xera regularly has an active breakbar: she takes greatly reduced damage and sends random attacks. The longer it stays up, the faster the next fragments spawn.",
     "sev": "major"
    },
    {
     "name": "Central purple beam",
     "text": "A beam in the arena center shoots projectiles; getting hit creates a small lifting AoE under you that generates Derangement.",
     "sev": "minor"
    },
    {
     "name": "Blurred Frenzy-like attack",
     "text": "In human form Xera uses a Blurred Frenzy-like attack that stacks very high Confusion: cleanse.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Highest toughness (never teleported at 40%). Chases the forming fragments while staying out of their AoE so Xera isn’t standing in them."
    },
    {
     "role": "Intervention holder",
     "text": "Player named at 75%: place the bubble on the squad before the hit (10 s after the prompt)."
    },
    {
     "role": "Platform teams",
     "text": "Two balanced groups finishing east and west at the same time; on pressure pads, rotate at 9 stacks."
    }
   ],
   "calls": [
    {
     "k": "BUBBLE",
     "v": "Intervention: everyone inside the bubble."
    },
    {
     "k": "SWITCH SIDES",
     "v": "Red area on half the platform: leave before the lift."
    },
    {
     "k": "SHARD",
     "v": "Destroy it, stand in its AoE for -8 Derangement."
    },
    {
     "k": "BREAK",
     "v": "Breakbar up: all CC."
    },
    {
     "k": "PAD 9",
     "v": "At 9 stacks, swap pads."
    }
   ],
   "brief": "Xera: glider + ley line mastery needed. Kill fragments (-8 Derangement), break fast, Intervention BUBBLE at 75%, dodge red half-platform. Pads: rotate at 9.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Xera",
  "image": "https://wiki.guildwars2.com/images/5/53/Xera_%28Illusion%29.jpg",
  "video": {
   "id": "Iggsq-f3yBw",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "cairn": {
  "wing": "bastion_of_the_penitent",
  "nick": [
   "Cairn"
  ],
  "hp": "19 999 998",
  "enrage": "8:00",
  "difficulty": 2,
  "cm": true,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Vous accumulez en permanence Fardeau invisible, qui vous ralentit : entrez dans les cercles verts pour le réduire. Utilisez la Ruée céleste (action spéciale) pour vous déplacer, évitez les cercles de téléportation près du boss et gérez l’Agonie partagée à distance du groupe.",
   "phases": [
    {
     "name": "Début du combat",
     "text": "Le boss enchaîne coups de bras et Nuée de météores (projectiles en arc de 120°). Soit un joueur kite les projectiles, soit le groupe se regroupe près du boss. Des cercles de téléportation apparaissent toutes les 4 s."
    },
    {
     "name": "Suite du combat",
     "text": "Balayage orbital : le bras devient une lame qui balaie l’arène. La position de l’épée tourne de 90° dans le sens antihoraire à chaque palier de 25 %, en commençant au sud. Des cercles verts apparaissent après ce balayage."
    },
    {
     "name": "25 % → 0 %",
     "text": "Onde de gravité s’ajoute : une vague d’énergie noire repousse les joueurs vers l’extérieur. Restez loin du bord et gardez des outils de mobilité."
    }
   ],
   "mechanics": [
    {
     "name": "Fardeau invisible (Unseen Burden)",
     "text": "1 cumul par seconde, −1 % de vitesse par cumul (max 99). Chaque cercle vert réussi retire 25 cumuls. Les esquives, compétences de mobilité et la Ruée céleste ne sont pas ralenties.",
     "sev": "major"
    },
    {
     "name": "Manipulation spatiale (cercles verts)",
     "text": "Le boss charge une attaque dévastatrice : soyez dans un cercle vert. Les étoiles (1, 1, 2, 2, 4) indiquent le nombre minimum de joueurs par cercle. Raté = gros dégâts, projection et +25 cumuls de Fardeau.",
     "sev": "deadly"
    },
    {
     "name": "Déplacement (cercles de téléportation)",
     "text": "Toutes les 4 s, des cercles près du boss téléportent au hasard au bord de l’arène. Joueurs au corps à corps : évitez-les ; si vous êtes téléporté, revenez avec une compétence de mobilité.",
     "sev": "major"
    },
    {
     "name": "Agonie partagée (Shared Agony)",
     "text": "Dès 7:37 puis toutes les 20 s, le joueur le plus éloigné sans l’effet la reçoit : 10 % de PV max toutes les ~3 s et une zone rouge. Maximum 3 joueurs. Éloignez-vous du groupe.",
     "sev": "major"
    },
    {
     "name": "Nuée de météores (Meteor Swarm)",
     "text": "9 projectiles en arc de 120° qui repoussent et ajoutent du Fardeau. Kitez-les avec un joueur dédié ou restez regroupés près du boss.",
     "sev": "minor"
    },
    {
     "name": "Balayage orbital (Orbital Sweep)",
     "text": "Lame qui balaie l’arène : gros dégâts et projection. Esquivez ou sautez au bon moment.",
     "sev": "major"
    },
    {
     "name": "Onde de gravité (Gravity Wave)",
     "text": "À partir de 25 % : repoussement longue distance en 3 vagues. Ne restez pas près du bord.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Porteurs d’Agonie",
     "text": "Le joueur le plus éloigné reçoit l’Agonie partagée : restez à l’écart du groupe pour que la zone rouge ne touche personne."
    },
    {
     "role": "Kite (optionnel)",
     "text": "Si la stratégie de kite est choisie, un joueur reste à distance pour attirer les projectiles de Nuée de météores."
    }
   ],
   "calls": [
    {
     "k": "VERTS",
     "v": "Rejoindre un cercle vert en respectant le nombre d’étoiles."
    },
    {
     "k": "RUÉE",
     "v": "Ruée céleste pour se déplacer malgré le Fardeau."
    },
    {
     "k": "AGONIE",
     "v": "Porteur d’Agonie : s’écarter du groupe."
    },
    {
     "k": "ÉPÉE",
     "v": "Balayage orbital : esquiver ou sauter la lame."
    },
    {
     "k": "ONDE",
     "v": "Sous 25 % : Onde de gravité, se tenir loin du bord."
    }
   ],
   "brief": "Cairn : cercles verts (respecter nb d’étoiles), Ruée céleste pour bouger, Agonie = s’écarter du groupe, éviter les cercles de TP au corps à corps. Enrage 8:00.",
   "cm": "Vous devez utiliser la Ruée céleste au moins toutes les 10 s (effet Compte à rebours), sinon elle se déclenche automatiquement à portée maximale dans la direction où vous regardez. À 99 cumuls de Fardeau invisible, vous êtes pétrifié et vos compétences sont bloquées, mais la Ruée céleste reste utilisable pour atteindre un cercle vert."
  },
  "en": {
   "summary": "You constantly gain Unseen Burden, which slows you down: step into green circles to reduce it. Use Celestial Dash (special action) to move around, avoid the Displacement circles near the boss and take Shared Agony away from the group.",
   "phases": [
    {
     "name": "Opening",
     "text": "Cairn uses two-part arm swings and Meteor Swarm (9 projectiles in a 120° arc). Either one player kites the projectiles or the squad stacks close to the boss. Teleport circles appear every 4 seconds."
    },
    {
     "name": "Later phases",
     "text": "Orbital Sweep: an arm extends into a sword blade and sweeps the arena. The sword position rotates 90° counter-clockwise at each 25% health threshold, starting from the south. Green circles spawn after the sweep."
    },
    {
     "name": "25% → 0%",
     "text": "Gravity Wave is added: a black tide of energy pushes players outward. Stay away from the edge and keep mobility ready."
    }
   ],
   "mechanics": [
    {
     "name": "Unseen Burden",
     "text": "1 stack per second, −1% movement speed per stack (max 99). Each successful green circle removes 25 stacks. Dodges, mobility skills and Celestial Dash are not slowed.",
     "sev": "major"
    },
    {
     "name": "Spatial Manipulation (green circles)",
     "text": "Cairn charges a devastating attack: be in a green circle. Stars (1, 1, 2, 2, 4) show the minimum number of players per circle. Failing = heavy damage, float and +25 Unseen Burden.",
     "sev": "deadly"
    },
    {
     "name": "Displacement",
     "text": "Every 4 seconds, swirling circles near the boss teleport players to a random arena edge. Melee players avoid them; if teleported, use mobility to get back.",
     "sev": "major"
    },
    {
     "name": "Shared Agony",
     "text": "From 7:37 and every 20 s, the furthest player without it gets it: 10% max HP every ~3 s and a red AoE. Max 3 players. Move away from the squad.",
     "sev": "major"
    },
    {
     "name": "Meteor Swarm",
     "text": "9 projectiles in a 120° arc that drag back and add Unseen Burden. Kite them with one player or stack close to the boss.",
     "sev": "minor"
    },
    {
     "name": "Orbital Sweep",
     "text": "Sword blade sweeping the arena: heavy damage and launch. Dodge or jump it.",
     "sev": "major"
    },
    {
     "name": "Gravity Wave",
     "text": "From 25%: long-range knockback in 3 waves. Do not stand near the edge.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Agony carriers",
     "text": "The furthest player receives Shared Agony: stay away from the squad so the red AoE hits nobody."
    },
    {
     "role": "Kiter (optional)",
     "text": "With the kiting strategy, one player stays at range to bait Meteor Swarm projectiles."
    }
   ],
   "calls": [
    {
     "k": "GREENS",
     "v": "Get into a green circle, respecting the star count."
    },
    {
     "k": "DASH",
     "v": "Celestial Dash to move despite Unseen Burden."
    },
    {
     "k": "AGONY",
     "v": "Agony carrier: move away from the squad."
    },
    {
     "k": "SWORD",
     "v": "Orbital Sweep: dodge or jump the blade."
    },
    {
     "k": "WAVE",
     "v": "Below 25%: Gravity Wave, stay away from the edge."
    }
   ],
   "brief": "Cairn: green circles (respect star count), Celestial Dash to move, Agony = move away from squad, melee avoid TP circles. Enrage 8:00.",
   "cm": "You must use Celestial Dash at least every 10 seconds (Countdown effect), otherwise it auto-activates at maximum range in the direction you face. At 99 Unseen Burden stacks you are petrified and skill-locked, but Celestial Dash can still be used to reach a green circle."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Cairn_the_Indomitable",
  "image": "https://wiki.guildwars2.com/images/8/8d/Cairn_the_Indomitable.jpg",
  "video": {
   "id": "zPfLE1wwWkw",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "mursaat_overseer": {
  "wing": "bastion_of_the_penitent",
  "nick": [
   "MO"
  ],
  "hp": "22 021 440",
  "enrage": "6:00",
  "difficulty": 1,
  "cm": true,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Le combat se déroule sur un plateau : restez sur les dalles brunes (alliées), les dalles orange infligent des dégâts continus. Trois joueurs prennent les actions spéciales Réclamer, Protéger et Dissiper ; les autres tuent les éclaireurs et soldats de jade puis frappent le boss.",
   "phases": [
    {
     "name": "100 % → 75 %",
     "text": "Quatre éclaireurs de jade traversent le plateau et rendent orange les dalles qu’ils franchissent. Dissipez leurs boucliers et tuez-les. Dès 5:44, des pics sortent du sol toutes les 10 s."
    },
    {
     "name": "75 % → 25 %",
     "text": "Le motif des pics change à 75 % et 50 %. Les éclaireurs qui atteignent le côté allié deviennent des soldats de jade : tuez-les à l’écart du groupe car ils explosent à leur mort."
    },
    {
     "name": "25 % → 0 %",
     "text": "Nouveau motif de pics à 25 %. Continuez de réclamer les dalles et finissez le boss avant l’enrage à 6:00."
    }
   ],
   "mechanics": [
    {
     "name": "Dalles ennemies (orange)",
     "text": "Dalles orange : 3 500 dégâts par seconde. Restez sur les dalles brunes ; le porteur de Réclamer les reconvertit.",
     "sev": "major"
    },
    {
     "name": "Pics du sol",
     "text": "Dès 5:44, des dalles prédéfinies brillent de pics verts ; 5 s plus tard, des lances tuent instantanément (sans état à terre). Quittez ces dalles. Seul Protéger annule ces dégâts.",
     "sev": "deadly"
    },
    {
     "name": "Éclaireurs de jade (Jade Scouts)",
     "text": "Ils rendent orange les dalles traversées et se protègent d’un bouclier orange que seul Dissiper retire. Tuez-les pour les arrêter temporairement.",
     "sev": "major"
    },
    {
     "name": "Soldats de jade (Jade Soldiers)",
     "text": "Fixent le porteur de Protéger, infligent des dégâts de zone (Empoisonnement, Tourment, Lenteur) et explosent à leur mort. Chaque soldat augmente les dégâts du boss de 25 % (Renforcé).",
     "sev": "major"
    },
    {
     "name": "Aura de châtiment (Punishment Aura)",
     "text": "Dégâts magiques à tout le groupe toutes les 3 s : maintenez les soins.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Réclamer (Claim)",
     "text": "Reconvertit les dalles orange en dalles brunes. Le boss vous fixe et vous suit sur le plateau. Soignez le timing près des bords de dalles."
    },
    {
     "role": "Protéger (Protect)",
     "text": "Bulle d’invulnérabilité de 180 de rayon pendant 5 s, recharge 180 s (environ une fois par combat). Gardez-la pour une vague de pics. Les soldats de jade vous fixent."
    },
    {
     "role": "Dissiper (Dispel)",
     "text": "Retire les boucliers orange des éclaireurs et soldats de jade. Utilisez-le dès qu’il est disponible, en priorité sur les menaces proches."
    }
   ],
   "calls": [
    {
     "k": "PICS",
     "v": "Quitter les dalles qui brillent en vert avant 5 s."
    },
    {
     "k": "DISPEL",
     "v": "Retirer le bouclier de l’éclaireur/soldat le plus proche."
    },
    {
     "k": "CLAIM",
     "v": "Reconvertir les dalles orange sous le groupe."
    },
    {
     "k": "PROTECT",
     "v": "Bulle d’invulnérabilité : tout le monde dedans."
    },
    {
     "k": "SOLDAT",
     "v": "Tuer le soldat à l’écart, il explose à sa mort."
    }
   ],
   "brief": "MO : 3 actions spé (Claim/Protect/Dispel), rester sur dalles brunes, fuir les dalles à pics verts, tuer éclaireurs/soldats (explosion à la mort). Enrage 6:00.",
   "cm": "Le boss passe à 30 000 000 PV et les soldats de jade ont 90 % de PV en plus. Toutes les 30 s environ, des dalles bleues s’allument selon un motif propre à chaque joueur : vous avez 4 s pour vous tenir sur une dalle bleue, sinon vous mourez. Chaque motif compte une dalle bleue par ligne, colonne et quadrant. Protéger n’empêche PAS la mort liée aux dalles bleues."
  },
  "en": {
   "summary": "The fight takes place on a game board: stay on brown (friendly) tiles, orange tiles deal constant damage. Three players take the Claim, Protect and Dispel special actions; everyone else kills Jade Scouts and Soldiers, then damages the boss.",
   "phases": [
    {
     "name": "100% → 75%",
     "text": "Four Jade Scouts cross the board and turn the tiles they pass orange. Dispel their shields and kill them. From 5:44, spikes erupt from the floor every 10 seconds."
    },
    {
     "name": "75% → 25%",
     "text": "The spike pattern changes at 75% and 50%. Scouts reaching the friendly side become Jade Soldiers: kill them away from the squad, they explode on death."
    },
    {
     "name": "25% → 0%",
     "text": "New spike pattern at 25%. Keep claiming tiles and finish the boss before the 6:00 enrage."
    }
   ],
   "mechanics": [
    {
     "name": "Enemy Tile (orange)",
     "text": "Orange tiles deal 3,500 damage per second. Stay on brown tiles; the Claim holder converts them back.",
     "sev": "major"
    },
    {
     "name": "Floor spikes",
     "text": "From 5:44, predefined tiles glow with green spikes; 5 s later spears instantly kill (no downed state). Get off those tiles. Only Protect negates this.",
     "sev": "deadly"
    },
    {
     "name": "Jade Scouts",
     "text": "They turn crossed tiles orange and gain an orange shield that only Dispel removes. Killing them stops them temporarily.",
     "sev": "major"
    },
    {
     "name": "Jade Soldiers",
     "text": "Fixate the Protect holder, deal AoE damage (Poisoned, Torment, Slow) and explode on death. Each soldier gives the boss +25% damage (Empowered).",
     "sev": "major"
    },
    {
     "name": "Punishment Aura",
     "text": "Magic damage to all players every 3 seconds: keep healing up.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Claim",
     "text": "Converts orange tiles into brown tiles. The boss fixates you and follows you across the board. Time it carefully near tile edges."
    },
    {
     "role": "Protect",
     "text": "180-radius invulnerability bubble for 5 s, 180 s cooldown (about once per fight). Save it for a spike wave. Jade Soldiers fixate you."
    },
    {
     "role": "Dispel",
     "text": "Removes the orange shields from Jade Scouts and Soldiers. Use it off cooldown, prioritising nearby threats."
    }
   ],
   "calls": [
    {
     "k": "SPIKES",
     "v": "Leave green-glowing tiles within 5 s."
    },
    {
     "k": "DISPEL",
     "v": "Remove the shield of the closest scout/soldier."
    },
    {
     "k": "CLAIM",
     "v": "Convert the orange tiles under the squad."
    },
    {
     "k": "PROTECT",
     "v": "Invulnerability bubble: everyone inside."
    },
    {
     "k": "SOLDIER",
     "v": "Kill the soldier away from the squad, it explodes on death."
    }
   ],
   "brief": "MO: 3 special actions (Claim/Protect/Dispel), stay on brown tiles, leave green spike tiles, kill scouts/soldiers (explode on death). Enrage 6:00.",
   "cm": "The boss has 30,000,000 HP and Jade Soldiers have 90% extra HP. Roughly every 30 s, blue tiles light up in a client-side pattern unique to each player: you have 4 s to stand on a blue tile or die. Each pattern has one blue tile per row, column and quadrant. Protect does NOT prevent death from missing blue tiles."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Mursaat_Overseer",
  "image": "https://wiki.guildwars2.com/images/9/96/Mursaat_Overseer.jpg",
  "video": {
   "id": "iHMzAPWoLDU",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "samarog": {
  "wing": "bastion_of_the_penitent",
  "nick": [
   "Sam",
   "Samarog"
  ],
  "hp": "29 493 000",
  "enrage": "11:00",
  "difficulty": 2,
  "cm": true,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Samarog fixe un joueur (le plus proche au début, puis le plus éloigné) et le plaque au sol avec Brutaliser à chaque palier de 10 % : cassez la barre de défiance vite. Évitez les lances, restez loin des bords piégés et, à 66 % et 33 %, gérez Guldhem et Rigom.",
   "phases": [
    {
     "name": "100 % → 66 %",
     "text": "Samarog seul. Il fixe d’abord le joueur le plus proche, puis le plus éloigné. À chaque palier de 10 %, il utilise Brutaliser sur le joueur fixé : cassez la barre de défiance."
    },
    {
     "name": "66 % : Guldhem et Rigom",
     "text": "Samarog se retire dans son alcôve et invoque Guldhem (jotun) et Rigom (humain). Guldhem redirige ses dégâts vers Rigom. À 1 % de PV, Rigom lance Plainte angoissée, qui rend Guldhem brièvement vulnérable puis soigne Rigom à 100 %. Tuez Guldhem, puis Rigom."
    },
    {
     "name": "66 % → 33 %",
     "text": "Samarog revient. Trahison inévitable (cercles vert/orange) s’ajoute. À 33 %, il retourne dans son alcôve et invoque à nouveau Guldhem et Rigom."
    },
    {
     "name": "33 % → 0 %",
     "text": "Samarog utilise Matraquage et des repoussements de plus en plus dangereux. Gardez vos stabilités et restez loin des bords. Enrage à 11:00."
    }
   ],
   "mechanics": [
    {
     "name": "Brutaliser (Brutalize)",
     "text": "À chaque palier de 10 %, Samarog bondit sur le joueur fixé et l’immobilise en infligeant des dégâts croissants. Il est à 100 % de réduction de dégâts pendant ce temps : cassez sa barre de défiance, sinon le joueur meurt.",
     "sev": "deadly"
    },
    {
     "name": "Impact de lance (Spear Impact)",
     "text": "Des cercles orange annoncent la chute de lances. Sortez-en : l’impact inflige de gros dégâts et les lances restent en place en pulsant des dégâts autour d’elles.",
     "sev": "major"
    },
    {
     "name": "Trahison inévitable (Inevitable Betrayal)",
     "text": "Deux joueurs sont ciblés : un grand cercle orange et un petit cercle vert. Le joueur au cercle vert doit se placer au centre du cercle orange avant qu’il se remplisse.",
     "sev": "deadly"
    },
    {
     "name": "Balayage de prisonnier / Onde de choc",
     "text": "Balayages de lance repoussant et onde de choc imblocable : esquivez ou sautez. Les murs de pics rendent chaque repoussement dangereux.",
     "sev": "major"
    },
    {
     "name": "Essaim d’âmes (Soul Swarm)",
     "text": "Dégâts passifs de 40 % des PV si vous vous tenez dans ou au-delà de l’anneau de lances qui borde l’arène.",
     "sev": "major"
    },
    {
     "name": "Retour des lances (Spear Return)",
     "text": "Toutes les lances reviennent vers le boss et infligent de gros dégâts sur leur trajectoire : ne restez pas entre une lance et Samarog.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Joueur fixé",
     "text": "Le joueur le plus éloigné prend la fixation à chaque palier de 10 % : positionnez le boss pour que les balayages ne frappent pas le groupe."
    },
    {
     "role": "Contrôle (CC)",
     "text": "Réservez vos compétences de contrôle pour casser la barre de défiance pendant Brutaliser."
    },
    {
     "role": "Séparation Guldhem/Rigom",
     "text": "Séparez les deux ennemis avec repoussements ou immobilisations pour empêcher la synergie de leurs boucliers."
    }
   ],
   "calls": [
    {
     "k": "CC",
     "v": "Brutaliser : casser la barre de défiance immédiatement."
    },
    {
     "k": "VERT DANS ORANGE",
     "v": "Le porteur du vert va au centre du cercle orange."
    },
    {
     "k": "LANCES",
     "v": "Sortir des cercles orange d’impact de lance."
    },
    {
     "k": "RETOUR",
     "v": "Retour des lances : ne pas rester entre lance et boss."
    },
    {
     "k": "GULDHEM",
     "v": "Rigom à 1 % : basculer sur Guldhem vulnérable."
    }
   ],
   "brief": "Sam : CC à chaque 10 % (Brutaliser), vert au centre de l’orange, sortir des impacts de lance, loin des bords. 66/33 % : Rigom à 1 % puis tuer Guldhem. Enrage 11:00.",
   "cm": "Le boss passe à 40 000 000 PV. Trahison inévitable commence dès la phase 1 et immobilise le joueur au grand cercle orange (le porteur du vert doit donc venir à lui). Les Impacts de lance suivent des motifs fixes et les 12 lances apparaissent avant d’être rappelées."
  },
  "en": {
   "summary": "Samarog fixates a player (closest at first, then furthest) and pins them with Brutalize at every 10% threshold: break the defiance bar fast. Avoid the spears, stay away from the spiked edges and handle Guldhem and Rigom at 66% and 33%.",
   "phases": [
    {
     "name": "100% → 66%",
     "text": "Samarog alone. He fixates the closest player first, then the furthest. At every 10% threshold he uses Brutalize on the fixated player: break the defiance bar."
    },
    {
     "name": "66%: Guldhem and Rigom",
     "text": "Samarog retreats to its alcove and summons Guldhem (jotun) and Rigom (human). Guldhem redirects all damage to Rigom. At 1% health, Rigom casts Anguished Wail, making Guldhem vulnerable for a short time, then Rigom heals to 100%. Kill Guldhem, then Rigom."
    },
    {
     "name": "66% → 33%",
     "text": "Samarog returns. Inevitable Betrayal (green/orange circles) is added. At 33% he retreats again and re-summons Guldhem and Rigom."
    },
    {
     "name": "33% → 0%",
     "text": "Samarog uses Bludgeon and increasingly dangerous knockbacks. Keep stability up and stay away from the edges. Enrage at 11:00."
    }
   ],
   "mechanics": [
    {
     "name": "Brutalize",
     "text": "At every 10% threshold, Samarog leaps to the fixated player and pins them with increasing damage. It has 100% damage reduction meanwhile (Fanatical Resilience): break its defiance bar or the player dies.",
     "sev": "deadly"
    },
    {
     "name": "Spear Impact",
     "text": "Orange circles telegraph falling spears. Get out: the impact deals heavy damage and spears stay in place, pulsing damage (Effigy Pulse).",
     "sev": "major"
    },
    {
     "name": "Inevitable Betrayal",
     "text": "Two players are targeted: one large orange circle and one small green circle. The green-circle player must stand in the centre of the orange circle before it fills.",
     "sev": "deadly"
    },
    {
     "name": "Prisoner Sweep / Shockwave",
     "text": "Knockback spear sweeps and an unblockable shockwave: dodge or jump. The spiked walls make every knockback dangerous.",
     "sev": "major"
    },
    {
     "name": "Soul Swarm",
     "text": "Passive damage of 40% health when standing in or beyond the ring of spears around the arena.",
     "sev": "major"
    },
    {
     "name": "Spear Return",
     "text": "All spears fly back to the boss, dealing massive damage along their path: do not stand between a spear and Samarog.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Fixated player",
     "text": "The furthest player gets fixation at every 10% threshold: position the boss so sweeps do not hit the squad."
    },
    {
     "role": "Crowd control",
     "text": "Save your CC skills to break the defiance bar during Brutalize."
    },
    {
     "role": "Guldhem/Rigom split",
     "text": "Separate the two enemies with knockbacks or immobilize to prevent their shield synergy."
    }
   ],
   "calls": [
    {
     "k": "CC",
     "v": "Brutalize: break the defiance bar now."
    },
    {
     "k": "GREEN IN ORANGE",
     "v": "Green carrier goes to the centre of the orange circle."
    },
    {
     "k": "SPEARS",
     "v": "Leave the orange Spear Impact circles."
    },
    {
     "k": "RETURN",
     "v": "Spear Return: do not stand between spear and boss."
    },
    {
     "k": "GULDHEM",
     "v": "Rigom at 1%: switch to vulnerable Guldhem."
    }
   ],
   "brief": "Sam: CC at every 10% (Brutalize), green into center of orange, leave spear circles, away from edges. 66/33%: Rigom to 1% then kill Guldhem. Enrage 11:00.",
   "cm": "Boss health rises to 40,000,000. Inevitable Betrayal starts in phase 1 and immobilizes the player with the large orange circle (so the green carrier must go to them). Spear Impact follows fixed patterns and all 12 spears spawn before being recalled."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Samarog",
  "image": "https://wiki.guildwars2.com/images/e/eb/Samarog.jpg",
  "video": {
   "id": "pLudL0RBgf0",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "deimos": {
  "wing": "bastion_of_the_penitent",
  "nick": [
   "Deimos",
   "Dei"
  ],
  "hp": "35 981 456",
  "enrage": "12:00",
  "difficulty": 3,
  "cm": true,
  "comp": [
   [
    "tank",
    1,
    "plus haute robustesse",
    "highest toughness"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    4,
    "dont le kite des flaques",
    "incl. oil kiter"
   ],
   [
    "kite",
    1,
    "kite des mains",
    "hand kiter"
   ]
  ],
  "fr": {
   "summary": "Protégez Saul D’Alessio pendant que vous combattez Deimos. Pendant Écrasement mental, tout le monde doit être dans la bulle de Saul (ou bloquer/être invulnérable). Un tank, un kiteur de mains et un kiteur de flaques ; les 7 autres gèrent les téléportations dans le royaume démoniaque.",
   "phases": [
    {
     "name": "Début",
     "text": "Avarice et Orgueil avancent vers Saul : ralentissez-les et tuez-les (Orgueil inflige 25 % des PV max). Un joueur reçoit un cercle vert qui se vide : entrez-y pour être téléporté dans le royaume démoniaque et brisez les chaînes au nord, à l’est, au sud et à l’ouest pendant que Deimos tente de vous faire tomber."
    },
    {
     "name": "90 % → 75 %",
     "text": "Écrasement mental commence (canalisé 5 s, mortel) : entrez dans la bulle de Saul. Saul lance une bannière de soin sur le joueur le plus éloigné et place Sceau contre-nature sur Deimos environ chaque minute. Anéantissement repousse en cascade vers l’avant."
    },
    {
     "name": "75 % → 50 %",
     "text": "Des déchirures démoniaques apparaissent toutes les 15 s : fermez-les en marchant dessus. Les flaques de Déclin rapide apparaissent : le kiteur les éloigne de la bulle. Nouvelle téléportation : cassez la barre du Saul « Voleur » pour empêcher le vol de faveurs."
    },
    {
     "name": "50 % → 10 %",
     "text": "Le Saul « Parieur » invoque trois clones : tuez celui qui porte le Bâton de Matthias. Dès 40 %, Avarice et Orgueil reviennent. À 25 %, cassez vite la barre du Saul « Ivrogne », sinon il téléporte des joueurs."
    },
    {
     "name": "10 % → 0 % (Deimos supérieur)",
     "text": "Deimos devient invulnérable et téléporte tout le monde dans le royaume démoniaque. Plus d’Anéantissement ni d’Écrasement mental, mais mains et flaques continuent. Ses coups au sol (gauche, droite, les deux) repoussent : bloquez ou utilisez Égide/Stabilité."
    }
   ],
   "mechanics": [
    {
     "name": "Écrasement mental (Mind Crush)",
     "text": "Canalisé 5 s puis dégâts mortels : placez-vous dans la bulle de Saul au centre, ou bloquez. Raté = Esprit affaibli (dégâts périodiques).",
     "sev": "deadly"
    },
    {
     "name": "Anéantissement (Annihilate)",
     "text": "Coups au sol en cascade vers l’avant qui repoussent. Seuls Égide, blocages, esquives ou invulnérabilité l’évitent. Ne restez pas devant le boss.",
     "sev": "major"
    },
    {
     "name": "Festin d’âmes (Soul Feast) — mains",
     "text": "Des mains apparaissent sous le joueur le plus éloigné. Si Deimos marche dessus, il gagne des cumuls de Dévorer (+2 % de dégâts par cumul). Le kiteur de mains les garde loin du boss.",
     "sev": "major"
    },
    {
     "name": "Déclin rapide (Rapid Decay) — flaques",
     "text": "Champ noir sur le joueur le plus proche (hors tank), qui s’agrandit à chaque touche jusqu’à couvrir ~80 % de la plateforme. Le kiteur de flaques les pose loin de la bulle de Saul.",
     "sev": "major"
    },
    {
     "name": "Déchirures démoniaques (Demonic Tears)",
     "text": "Toutes les 15 s, elles tirent des projectiles imblocables. Fermez-les en marchant dessus ; Instabilité de déchirure vous empêche d’en fermer une autre pendant 1 min.",
     "sev": "minor"
    },
    {
     "name": "Avarice et Orgueil (Greed, Pride)",
     "text": "Ils explosent en atteignant Saul (Orgueil : 25 % de PV max). Ralentissez-les et tuez-les avant.",
     "sev": "major"
    },
    {
     "name": "Téléportation (cercle vert)",
     "text": "Un joueur marqué a un cercle vert qui se vide : l’équipe de téléportation doit y entrer pour aller dans le royaume démoniaque.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Robustesse la plus élevée. Oriente Deimos pour que l’Anéantissement ne frappe pas le groupe."
    },
    {
     "role": "Kiteur de mains",
     "text": "Reste le plus éloigné pour attirer les mains de Festin d’âmes loin du boss ; profite de la bannière de soin de Saul."
    },
    {
     "role": "Kiteur de flaques",
     "text": "Étant le plus proche (hors tank), il place les flaques de Déclin rapide loin de la bulle de Saul."
    },
    {
     "role": "Équipe de téléportation",
     "text": "Les 7 autres joueurs rejoignent le cercle vert, brisent les chaînes et cassent les barres des copies de Saul."
    }
   ],
   "calls": [
    {
     "k": "BULLE",
     "v": "Écrasement mental : tout le monde dans la bulle de Saul."
    },
    {
     "k": "TP",
     "v": "Équipe de téléportation dans le cercle vert."
    },
    {
     "k": "CC",
     "v": "Casser la barre du Saul Voleur / Ivrogne."
    },
    {
     "k": "ADDS",
     "v": "Avarice/Orgueil : ralentir et tuer avant Saul."
    },
    {
     "k": "DÉCHIRURE",
     "v": "Fermer la déchirure si pas d’Instabilité."
    },
    {
     "k": "10 %",
     "v": "Deimos supérieur : bloquer/Égide sur les coups au sol."
    }
   ],
   "brief": "Deimos : tank + kite mains + kite flaques, 7 en TP (cercle vert). Écrasement mental = bulle de Saul. Tuer Avarice/Orgueil avant Saul. CC Voleur/Ivrogne. Enrage 12:00.",
   "cm": "Le boss passe à 42 000 000 PV et Saul ne participe plus au combat : pas de bulle au centre (bloquez Écrasement mental avec Égide ou d’autres blocages), pas de Sceau contre-nature sur Deimos (moins de dégâts), pas de bannière de soin (plus de pression sur le kiteur de mains). Saul ne peut pas être soigné : tuez un maximum d’Avarice et d’Orgueil avant qu’ils l’atteignent."
  },
  "en": {
   "summary": "Protect Saul D'Alessio while fighting Deimos. During Mind Crush everyone must be in Saul's bubble (or block). One tank, one hand kiter and one oil kiter; the other 7 handle the teleports to the demonic realm.",
   "phases": [
    {
     "name": "Opening",
     "text": "Greed and Pride advance on Saul: slow and kill them (Pride deals 25% max HP). A player gets a depleting green circle: step into it to be teleported to the demonic realm and break the chains to the north, east, south and west while Deimos tries to knock you off."
    },
    {
     "name": "90% → 75%",
     "text": "Mind Crush starts (5 s channel, lethal): get into Saul's bubble. Saul throws a healing banner on the furthest player and casts Unnatural Signet on Deimos roughly every minute. Annihilate cascades knockbacks forward."
    },
    {
     "name": "75% → 50%",
     "text": "Demonic Tears spawn every 15 s: close them by stepping on them. Rapid Decay oil fields appear: the oil kiter drops them away from the bubble. Another teleport: break the \"Thief\" Saul's bar to stop the boon theft."
    },
    {
     "name": "50% → 10%",
     "text": "The \"Gambler\" Saul summons three clones: kill the one wielding the Staff of Matthias. From 40%, Greed and Pride return. At 25%, quickly break the \"Drunkard\" Saul's bar or it teleports players."
    },
    {
     "name": "10% → 0% (Upper Deimos)",
     "text": "Deimos becomes invulnerable and teleports everyone to the demonic realm. No more Annihilate or Mind Crush, but hands and oils continue. His ground slams (left, right, both) knock back: block or use Aegis/Stability."
    }
   ],
   "mechanics": [
    {
     "name": "Mind Crush",
     "text": "5 s channel then lethal damage: stand in Saul's bubble in the centre, or block. Failing gives Weak Minded (periodic damage).",
     "sev": "deadly"
    },
    {
     "name": "Annihilate",
     "text": "Forward-cascading ground slams that knock back. Only Aegis, blocks, dodges or invulnerability prevent it. Do not stand in front of the boss.",
     "sev": "major"
    },
    {
     "name": "Soul Feast (hands)",
     "text": "Hands spawn under the furthest player. If Deimos walks over them he gains Devour stacks (+2% damage per stack). The hand kiter keeps them away from the boss.",
     "sev": "major"
    },
    {
     "name": "Rapid Decay (oils)",
     "text": "Black field on the closest player (excluding the tank), growing with each hit up to ~80% of the platform. The oil kiter drops them away from Saul's bubble.",
     "sev": "major"
    },
    {
     "name": "Demonic Tears",
     "text": "Every 15 s, they shoot unblockable projectiles. Close them by stepping on them; Tear Instability prevents closing another for 1 minute.",
     "sev": "minor"
    },
    {
     "name": "Greed and Pride",
     "text": "They explode when reaching Saul (Pride: 25% max HP). Slow and kill them first.",
     "sev": "major"
    },
    {
     "name": "Teleport (green circle)",
     "text": "A marked player has a depleting green circle: the teleport team must step in to go to the demonic realm.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Highest toughness. Faces Deimos so Annihilate does not hit the squad."
    },
    {
     "role": "Hand kiter",
     "text": "Stays furthest away to bait Soul Feast hands away from the boss; benefits from Saul's healing banner."
    },
    {
     "role": "Oil kiter",
     "text": "As the closest player (excluding the tank), drops Rapid Decay oils away from Saul's bubble."
    },
    {
     "role": "Teleport team",
     "text": "The other 7 players take the green circle, break the chains and break the Saul copies' bars."
    }
   ],
   "calls": [
    {
     "k": "BUBBLE",
     "v": "Mind Crush: everyone in Saul's bubble."
    },
    {
     "k": "TP",
     "v": "Teleport team into the green circle."
    },
    {
     "k": "CC",
     "v": "Break the Thief / Drunkard Saul bar."
    },
    {
     "k": "ADDS",
     "v": "Greed/Pride: slow and kill before Saul."
    },
    {
     "k": "TEAR",
     "v": "Close the tear if you have no Tear Instability."
    },
    {
     "k": "10%",
     "v": "Upper Deimos: block/Aegis the ground slams."
    }
   ],
   "brief": "Deimos: tank + hand kiter + oil kiter, 7 on TP (green circle). Mind Crush = Saul bubble. Kill Greed/Pride before Saul. CC Thief/Drunkard. Enrage 12:00.",
   "cm": "Boss health rises to 42,000,000 and Saul is no longer part of the fight: no bubble in the centre (block Mind Crush with Aegis or other means), no Unnatural Signet on Deimos (lower squad damage), no healing banner (extra pressure on the hand kiter). Saul cannot be healed: kill as many Greeds and Prides as possible before they reach him."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Deimos",
  "image": "https://wiki.guildwars2.com/images/7/7a/Deimos.jpg",
  "video": {
   "id": "gW5HH36X3zU",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-09-29"
 },
 "soulless_horror": {
  "wing": "hall_of_chains",
  "nick": [
   "SH",
   "Desmina",
   "Soulless Horror"
  ],
  "hp": "35 391 600",
  "enrage": "8:00",
  "difficulty": 2,
  "cm": true,
  "comp": [
   [
    "tank",
    2,
    "Rune rouge et rune verte : alternent la fixation (Issue Challenge) pour gérer la Nécrose",
    "Red and green runes: alternate fixation (Issue Challenge) to manage Necrosis"
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Combat sur une plateforme circulaire qui rétrécit à 90 %, 66 % et 33 %. Deux tanks récupèrent les runes rouge et verte pour se passer la fixation avec Issue Challenge et répartir les cumuls de Nécrose. Traversez les murs d’âmes par leur ouverture, évitez les attaques en cônes et, dès 66 %, cassez la barre de défiance pendant Howling Death.",
   "phases": [
    {
     "name": "100 % → 90 %",
     "text": "Les tanks prennent leurs runes et le boss est placé au bord de l’arène. Les murs d’âmes (Surging Souls) commencent à traverser la plateforme depuis l’extérieur."
    },
    {
     "name": "90 % → 66 %",
     "text": "Le premier anneau de la plateforme s’effondre : quiconque s’y trouve tombe et meurt. Les Morts tourmentés (Tormented Dead) apparaissent régulièrement à partir de ce moment."
    },
    {
     "name": "66 % → 33 %",
     "text": "Nouvel effondrement de l’arène. Howling Death s’ajoute au cycle du boss : gardez vos contrôles pour casser sa barre de défiance."
    },
    {
     "name": "33 % → 0 %",
     "text": "Dernier rétrécissement, l’espace devient étroit. Gérez murs, cônes et Morts tourmentés en restant serrés. Enrage à 8:00 (+200 % de dégâts infligés)."
    }
   ],
   "mechanics": [
    {
     "name": "Nécrose (Necrosis)",
     "text": "Chaque attaque du boss sur sa cible ajoute des cumuls qui augmentent fortement les dégâts subis. Les deux tanks doivent se relayer la fixation avec Issue Challenge avant que les cumuls ne deviennent mortels.",
     "sev": "deadly"
    },
    {
     "name": "Effondrement de la plateforme",
     "text": "À 90 %, 66 % et 33 %, l’anneau extérieur de l’arène s’effondre. Ne restez jamais sur le bord au moment du palier : la chute est mortelle.",
     "sev": "deadly"
    },
    {
     "name": "Murs d’âmes (Surging Souls)",
     "text": "Des murs d’âmes traversent l’arène depuis l’extérieur selon des motifs prédéfinis et tuent au contact. Passez par l’ouverture du mur, jamais au travers.",
     "sev": "deadly"
    },
    {
     "name": "Howling Death",
     "text": "Ajouté à partir de 66 %. Si la barre de défiance n’est pas cassée en quelques secondes, tout le groupe est terrorisé et fuit, ce qui provoque généralement un wipe.",
     "sev": "deadly"
    },
    {
     "name": "Vortex Slash",
     "text": "Cercle qui s’étend autour du boss et inflige des dégâts extrêmes : esquivez au bon moment ou sortez de sa trajectoire.",
     "sev": "major"
    },
    {
     "name": "Quad Slash / Death Bloom",
     "text": "Attaques en quatre puis huit cônes autour du boss. Placez-vous entre les cônes ; la rune réduit les dégâts de Quad Slash pour son porteur.",
     "sev": "major"
    },
    {
     "name": "Slice / Fingers of the Dead",
     "text": "Cône frontal sur la cible qui laisse des doigts de mort au sol : le tank oriente le boss loin du groupe.",
     "sev": "major"
    },
    {
     "name": "Faux tournoyantes (Spinning Scythes)",
     "text": "Des faux balaient l’arène et corrompent les avantages des joueurs touchés : évitez-les.",
     "sev": "minor"
    },
    {
     "name": "Morts tourmentés (Tormented Dead)",
     "text": "Adds qui apparaissent après 90 % et laissent une zone de dégâts à leur mort : tuez-les en bordure, loin du groupe.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tanks (runes)",
     "text": "Prenez chacun une rune, alternez Issue Challenge pour vous répartir la Nécrose et placez le boss pour que Slice ne vise pas le groupe."
    },
    {
     "role": "Contrôle (CC)",
     "text": "Gardez vos compétences de contrôle pour Howling Death à partir de 66 %."
    },
    {
     "role": "Gestion des adds",
     "text": "Tuez les Morts tourmentés en bordure de l’arène pour que leur zone ne gêne pas le groupe."
    }
   ],
   "calls": [
    {
     "k": "SWAP",
     "v": "Changement de tank : utiliser Issue Challenge."
    },
    {
     "k": "CC",
     "v": "Howling Death : casser la barre de défiance."
    },
    {
     "k": "MUR",
     "v": "Mur d’âmes : passer par l’ouverture."
    },
    {
     "k": "CENTRE",
     "v": "Palier imminent : quitter le bord de l’arène."
    },
    {
     "k": "ADD",
     "v": "Mort tourmenté : le tuer en bordure."
    }
   ],
   "brief": "SH : tanks alternent la fixation (Nécrose), passer les murs par l’ouverture, quitter le bord à 90/66/33 %, CC sur Howling Death dès 66 %. Enrage 8:00.",
   "cm": "Les PV du boss ne changent pas, mais la Nécrose se cumule plus vite, des Vers de chair d’élite réapparaissent régulièrement et la plateforme perd un anneau supplémentaire dès le début du combat."
  },
  "en": {
   "summary": "Fight on a circular platform that shrinks at 90%, 66% and 33%. Two tanks take the red and green runes to pass fixation with Issue Challenge and share Necrosis stacks. Cross the Surging Souls walls through their gap, avoid the cone attacks and, from 66%, break the defiance bar during Howling Death.",
   "phases": [
    {
     "name": "100% → 90%",
     "text": "Tanks grab their runes and the boss is positioned at the edge of the arena. Surging Souls walls start sweeping across the platform from outside."
    },
    {
     "name": "90% → 66%",
     "text": "The first ring of the platform collapses: anyone standing on it falls and dies. Tormented Dead start spawning regularly from now on."
    },
    {
     "name": "66% → 33%",
     "text": "The arena shrinks again. Howling Death joins the boss rotation: save your CC to break its defiance bar."
    },
    {
     "name": "33% → 0%",
     "text": "Final shrink, space gets tight. Handle walls, cones and Tormented Dead while staying stacked. Enrage at 8:00 (+200% damage dealt)."
    }
   ],
   "mechanics": [
    {
     "name": "Necrosis",
     "text": "Every boss hit on its target adds stacks that sharply increase damage taken. The two tanks must pass fixation with Issue Challenge before stacks become lethal.",
     "sev": "deadly"
    },
    {
     "name": "Platform collapse",
     "text": "At 90%, 66% and 33% the outer ring of the arena collapses. Never stand on the edge at a threshold: falling is lethal.",
     "sev": "deadly"
    },
    {
     "name": "Surging Souls",
     "text": "Soul walls sweep the arena from outside in predetermined patterns and kill on contact. Go through the wall's gap, never through the wall.",
     "sev": "deadly"
    },
    {
     "name": "Howling Death",
     "text": "Added from 66%. If the defiance bar is not broken within a few seconds, the whole squad is feared and flees, usually causing a wipe.",
     "sev": "deadly"
    },
    {
     "name": "Vortex Slash",
     "text": "An expanding circle around the boss dealing extreme damage: dodge it on time or get out of its path.",
     "sev": "major"
    },
    {
     "name": "Quad Slash / Death Bloom",
     "text": "Four-cone then eight-cone attacks around the boss. Stand between the cones; the rune reduces Quad Slash damage for its carrier.",
     "sev": "major"
    },
    {
     "name": "Slice / Fingers of the Dead",
     "text": "Frontal cone on the target leaving Fingers of the Dead on the ground: the tank faces the boss away from the squad.",
     "sev": "major"
    },
    {
     "name": "Spinning Scythes",
     "text": "Scythes sweep the arena and corrupt the boons of players they hit: avoid them.",
     "sev": "minor"
    },
    {
     "name": "Tormented Dead",
     "text": "Adds spawning after 90% that leave a damaging field when they die: kill them at the edge, away from the squad.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tanks (runes)",
     "text": "Each takes a rune, alternate Issue Challenge to share Necrosis and position the boss so Slice does not hit the squad."
    },
    {
     "role": "Crowd control",
     "text": "Save your CC skills for Howling Death from 66%."
    },
    {
     "role": "Add control",
     "text": "Kill Tormented Dead at the arena edge so their field does not bother the squad."
    }
   ],
   "calls": [
    {
     "k": "SWAP",
     "v": "Tank swap: use Issue Challenge."
    },
    {
     "k": "CC",
     "v": "Howling Death: break the defiance bar."
    },
    {
     "k": "WALL",
     "v": "Surging Souls: go through the gap."
    },
    {
     "k": "MIDDLE",
     "v": "Threshold incoming: leave the edge of the arena."
    },
    {
     "k": "ADD",
     "v": "Tormented Dead: kill it at the edge."
    }
   ],
   "brief": "SH: tanks swap fixation (Necrosis), cross walls through the gap, leave the edge at 90/66/33%, CC Howling Death from 66%. Enrage 8:00.",
   "cm": "Boss health is unchanged, but Necrosis stacks faster, Elite Flesh Wurms respawn periodically and the platform loses an extra ring at the start of the fight."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Soulless_Horror",
  "image": "https://wiki.guildwars2.com/images/2/2b/Soulless_Horror.jpg",
  "video": {
   "id": "Nw6D9_RcJhs",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-10-02"
 },
 "river_of_souls": {
  "wing": "hall_of_chains",
  "nick": [
   "River",
   "Rivière",
   "RoS"
  ],
  "hp": "",
  "enrage": "",
  "difficulty": 1,
  "cm": false,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "Quelques joueurs mobiles devant pour tuer les Bombardiers",
    "A few mobile players ahead to kill Bombers"
   ]
  ],
  "fr": {
   "summary": "Événement d’escorte, pas un boss : protégez Desmina pendant qu’elle descend la rivière vers les Statues de Grenth. Restez dans son dôme protecteur, tuez les Bombardiers évidés avant qu’ils n’explosent près d’elle et évitez les murs, bombes à retardement et failles.",
   "phases": [
    {
     "name": "Départ",
     "text": "Parlez à Desmina pour lancer l’escorte. Elle avance lentement et projette un dôme qui protège le groupe de l’aspiration d’âme de la rivière."
    },
    {
     "name": "Descente de la rivière",
     "text": "Des vagues d’ennemis (Bombardiers, Énervateurs, Hordes spirituelles) attaquent Desmina pendant que des murs d’âmes, des bombes à retardement et des failles spatiales traversent le chemin."
    },
    {
     "name": "Arrivée",
     "text": "Quand Desmina atteint la fin du parcours sans mourir, l’événement est réussi et l’accès aux Statues de Grenth s’ouvre."
    }
   ],
   "mechanics": [
    {
     "name": "Soul Siphon",
     "text": "Hors du dôme de Desmina, la rivière draine vos PV en continu. Restez à l’intérieur sauf pour intercepter un ennemi.",
     "sev": "major"
    },
    {
     "name": "Bombardiers évidés (Hollowed Bombers)",
     "text": "Ils foncent sur Desmina et explosent à son contact : tuez-les avant qu’ils ne l’atteignent, c’est la principale cause d’échec.",
     "sev": "deadly"
    },
    {
     "name": "Énervateurs (Enervators)",
     "text": "Ils désactivent le dôme de Desmina : éliminez-les en priorité pour rétablir la protection.",
     "sev": "major"
    },
    {
     "name": "Failles spatiales (Spatial Rifts)",
     "text": "Elles attirent les joueurs et font apparaître des Hordes spirituelles. Ne restez pas à proximité.",
     "sev": "minor"
    },
    {
     "name": "Bombes à retardement",
     "text": "Zones qui s’étendent puis se transforment en mines : contournez-les.",
     "sev": "major"
    },
    {
     "name": "Murs d’âmes",
     "text": "Ici, les murs mettent à terre au lieu de tuer. Un joueur vaincu devient un esprit et doit ramasser des orbes violettes pour revenir.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Éclaireurs",
     "text": "Quelques joueurs mobiles avancent devant Desmina pour tuer les Bombardiers et Énervateurs avant qu’ils n’arrivent."
    },
    {
     "role": "Groupe principal",
     "text": "Restez dans le dôme, nettoyez les Hordes et relevez rapidement les joueurs à terre."
    },
    {
     "role": "Soutien",
     "text": "Gardez avantages et vitesse sur le groupe ; préparez des compétences de déplacement pour rattraper les ennemis."
    }
   ],
   "calls": [
    {
     "k": "BOMBARDIER",
     "v": "Bombardier en approche : le tuer avant Desmina."
    },
    {
     "k": "DÔME",
     "v": "Énervateur : le tuer pour rétablir le dôme."
    },
    {
     "k": "MUR",
     "v": "Mur d’âmes : passer par l’ouverture."
    },
    {
     "k": "REZ",
     "v": "Joueur à terre : relever ou ramasser les orbes."
    }
   ],
   "brief": "Rivière : rester dans le dôme, tuer les Bombardiers avant Desmina, Énervateurs en priorité, éviter murs et bombes.",
   "cm": ""
  },
  "en": {
   "summary": "Escort event, not a boss: protect Desmina as she travels down the river towards the Statues of Grenth. Stay inside her protective dome, kill Hollowed Bombers before they explode near her and avoid walls, time bombs and rifts.",
   "phases": [
    {
     "name": "Start",
     "text": "Talk to Desmina to start the escort. She moves slowly and projects a dome that shields the squad from the river's Soul Siphon."
    },
    {
     "name": "River descent",
     "text": "Waves of enemies (Bombers, Enervators, Spirit Hordes) attack Desmina while soul walls, time bombs and Spatial Rifts cross the path."
    },
    {
     "name": "Arrival",
     "text": "Once Desmina reaches the end of the route alive, the event succeeds and the way to the Statues of Grenth opens."
    }
   ],
   "mechanics": [
    {
     "name": "Soul Siphon",
     "text": "Outside Desmina's dome the river constantly drains your health. Stay inside unless intercepting an enemy.",
     "sev": "major"
    },
    {
     "name": "Hollowed Bombers",
     "text": "They rush Desmina and explode on contact: kill them before they reach her; this is the main cause of failure.",
     "sev": "deadly"
    },
    {
     "name": "Enervators",
     "text": "They disable Desmina's dome: kill them first to restore protection.",
     "sev": "major"
    },
    {
     "name": "Spatial Rifts",
     "text": "They pull players in and spawn Spirit Hordes. Do not stay nearby.",
     "sev": "minor"
    },
    {
     "name": "Time bombs",
     "text": "Expanding fields that turn into mines: walk around them.",
     "sev": "major"
    },
    {
     "name": "Soul walls",
     "text": "Here walls down players instead of killing them. A defeated player becomes a spirit and must collect purple orbs to come back.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Scouts",
     "text": "A few mobile players move ahead of Desmina to kill Bombers and Enervators before they arrive."
    },
    {
     "role": "Main group",
     "text": "Stay in the dome, clear Hordes and quickly revive downed players."
    },
    {
     "role": "Support",
     "text": "Keep boons and speed on the squad; save movement skills to catch enemies."
    }
   ],
   "calls": [
    {
     "k": "BOMBER",
     "v": "Bomber incoming: kill it before Desmina."
    },
    {
     "k": "DOME",
     "v": "Enervator: kill it to restore the dome."
    },
    {
     "k": "WALL",
     "v": "Soul wall: go through the gap."
    },
    {
     "k": "REZ",
     "v": "Player down: revive or collect the orbs."
    }
   ],
   "brief": "River: stay in the dome, kill Bombers before Desmina, Enervators first, avoid walls and bombs.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Hall_of_Chains",
  "image": "https://wiki.guildwars2.com/images/e/e8/River_of_Souls_Mechanics.jpg",
  "video": {
   "id": "-84PZQGCmyI",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-10-02"
 },
 "statues_of_grenth": {
  "wing": "hall_of_chains",
  "nick": [
   "Statues",
   "Broken King",
   "Eater",
   "Eyes"
  ],
  "hp": "",
  "enrage": "",
  "difficulty": 2,
  "cm": false,
  "comp": [
   [
    "tank",
    1,
    "Plus forte robustesse : Roi brisé et Mangeur d’âmes",
    "Highest toughness: Broken King and Eater of Souls"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    7,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Trois statues corrompues à purifier dans l’ordre de votre choix. Statue de glace : tuez le Roi brisé en 3:30 en absorbant ses cercles verts. Statue de la mort : faites brûler les torches en récoltant les orbes du Mangeur d’âmes. Statue des ténèbres : tuez les deux Yeux à moins de 15 secondes d’écart grâce aux orbes de lumière.",
   "phases": [
    {
     "name": "Statue de glace (Roi brisé)",
     "text": "Le Roi brisé (9 831 000 PV) vise le joueur à plus forte robustesse et doit mourir en 3:30, sinon tout le groupe est tué. Tous les 2 % de PV, un cercle vert apparaît : des joueurs doivent s’y trouver quand le glaçon tombe."
    },
    {
     "name": "Statue de la mort (Mangeur d’âmes)",
     "text": "Le Mangeur d’âmes se soigne tant que les six torches au-dessus du portail ne brûlent pas. Tuez les Esprits tordus, lancez leurs orbes dorées sur les dominos, puis récupérez les 20 orbes rouges pour allumer les torches et tuer le boss."
    },
    {
     "name": "Statue des ténèbres (Œil du Jugement et Œil du Destin)",
     "text": "Deux Yeux dans des labyrinthes séparés. Prenez les orbes de lumière sur la plateforme centrale pour les rendre vulnérables, puis tuez-les à moins de 15 secondes l’un de l’autre."
    },
    {
     "name": "Fin",
     "text": "Une fois les trois statues purifiées, un coffre apparaît et le chemin vers Dhuum s’ouvre."
    }
   ],
   "mechanics": [
    {
     "name": "Hailstorm (Roi brisé)",
     "text": "Un cercle vert qui rétrécit annonce la chute d’un glaçon. Placez-y des joueurs : sinon Ice Breaker inflige de lourds dégâts à toute l’arène. Chaque absorption donne un cumul de Frozen Wind ; au-delà de 3 cumuls, le joueur est gelé (Glaciate).",
     "sev": "deadly"
    },
    {
     "name": "Enrage du Roi brisé",
     "text": "3:30 pour tuer le boss, sinon tout le groupe meurt. Un DPS trop élevé peut cependant faire apparaître trop de cercles verts en même temps : surveillez la rotation des absorbeurs.",
     "sev": "deadly"
    },
    {
     "name": "Numbing Breach / King’s Wrath",
     "text": "Fissures glacées et cônes de glaçons infligeant de gros dégâts et du givre : sortez des fissures bleues.",
     "sev": "major"
    },
    {
     "name": "Torches et soins du Mangeur d’âmes",
     "text": "Tant que les torches ne brûlent pas, le Mangeur d’âmes se régénère. Chargez les dominos avec les orbes dorées des Esprits tordus et récupérez les orbes rouges pour les allumer.",
     "sev": "major"
    },
    {
     "name": "Cercle vert (Mangeur d’âmes)",
     "text": "Le joueur qui prend le vert est projeté en l’air et doit récolter 5 orbes rouges en 30 secondes, sinon il meurt. Il ne peut pas reprendre de vert pendant 90 secondes ; cassez la barre de défiance qui apparaît.",
     "sev": "deadly"
    },
    {
     "name": "Lumière et Exposé (Yeux)",
     "text": "Les Yeux ne sont vulnérables que s’ils sont exposés à la lumière. Les porteurs lancent la lumière (Throw Light) et étourdissent avec Flare pour bloquer téléportations et invocations.",
     "sev": "major"
    },
    {
     "name": "Despairing Darkness (Yeux)",
     "text": "Sans lumière, un Œil inflige de forts dégâts dans son labyrinthe. Les Voleurs de lumière (Light Thieves) tentent de vous prendre vos orbes : tuez-les.",
     "sev": "major"
    },
    {
     "name": "Mort synchronisée des Yeux",
     "text": "Si un Œil meurt et que l’autre survit plus de 15 secondes, le premier revient à 10 % de PV. Équilibrez les dégâts entre les deux groupes.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Le joueur à plus forte robustesse tient le Roi brisé et le Mangeur d’âmes et les oriente loin du groupe."
    },
    {
     "role": "Absorbeurs de verts",
     "text": "Organisez une rotation pour les cercles verts du Roi brisé afin qu’aucun joueur ne dépasse 3 cumuls de Frozen Wind."
    },
    {
     "role": "Porteurs de lumière",
     "text": "Sur les Yeux, un ou deux joueurs par labyrinthe gardent la lumière, étourdissent l’Œil et tuent les Voleurs de lumière."
    }
   ],
   "calls": [
    {
     "k": "VERT",
     "v": "Cercle vert : absorbeurs dans le cercle."
    },
    {
     "k": "ORBES",
     "v": "Récupérer les orbes et les lancer sur le domino."
    },
    {
     "k": "CC",
     "v": "Casser la barre de défiance."
    },
    {
     "k": "LUMIÈRE",
     "v": "Porteurs de lumière : exposer l’Œil."
    },
    {
     "k": "STOP DPS",
     "v": "Équilibrer les Yeux : attendre l’autre groupe."
    }
   ],
   "brief": "Statues : Roi brisé en 3:30 avec rotation des verts, torches allumées sur le Mangeur d’âmes, Yeux exposés à la lumière et tués à moins de 15 s d’écart.",
   "cm": ""
  },
  "en": {
   "summary": "Three corrupted statues to cleanse in any order. Statue of Ice: kill the Broken King within 3:30 while soaking its green circles. Statue of Death: light the torches by collecting orbs at the Eater of Souls. Statue of Darkness: kill both Eyes within 15 seconds of each other using light orbs.",
   "phases": [
    {
     "name": "Statue of Ice (Broken King)",
     "text": "The Broken King (9,831,000 HP) targets the highest-toughness player and must die within 3:30, or the whole squad is killed. Every 2% health a green circle appears: players must stand in it when the ice shard lands."
    },
    {
     "name": "Statue of Death (Eater of Souls)",
     "text": "The Eater of Souls heals as long as the six torches above the portal are not lit. Kill Twisted Spirits, throw their golden orbs at the dominoes, then collect the 20 red orbs to light the torches and kill the boss."
    },
    {
     "name": "Statue of Darkness (Eye of Judgment and Eye of Fate)",
     "text": "Two Eyes in separate labyrinths. Take light orbs from the central platform to make them vulnerable, then kill them within 15 seconds of each other."
    },
    {
     "name": "End",
     "text": "Once all three statues are cleansed, a chest spawns and the way to Dhuum opens."
    }
   ],
   "mechanics": [
    {
     "name": "Hailstorm (Broken King)",
     "text": "A shrinking green circle telegraphs a falling ice shard. Put players in it, or Ice Breaker deals heavy arena-wide damage. Each soak gives a Frozen Wind stack; past 3 stacks the player is frozen (Glaciate).",
     "sev": "deadly"
    },
    {
     "name": "Broken King enrage",
     "text": "3:30 to kill the boss or the whole squad dies. Very high DPS can however spawn too many green circles at once: watch the soaker rotation.",
     "sev": "deadly"
    },
    {
     "name": "Numbing Breach / King's Wrath",
     "text": "Frozen fissures and icicle cones dealing heavy damage and chill: get out of the blue cracks.",
     "sev": "major"
    },
    {
     "name": "Eater of Souls torches and healing",
     "text": "While the torches are unlit, the Eater of Souls regenerates. Charge the dominoes with golden orbs from Twisted Spirits and collect the red orbs to light them.",
     "sev": "major"
    },
    {
     "name": "Green circle (Eater of Souls)",
     "text": "The player taking the green is launched into the air and must collect 5 red orbs within 30 seconds or die. They cannot take another green for 90 seconds; break the defiance bar that appears.",
     "sev": "deadly"
    },
    {
     "name": "Light and Exposed (Eyes)",
     "text": "Eyes are only vulnerable while exposed to light. Carriers use Throw Light and stun with Flare to stop teleports and summons.",
     "sev": "major"
    },
    {
     "name": "Despairing Darkness (Eyes)",
     "text": "Without light, an Eye deals heavy damage in its labyrinth. Light Thieves try to steal your orbs: kill them.",
     "sev": "major"
    },
    {
     "name": "Synchronized Eye kill",
     "text": "If one Eye dies and the other survives more than 15 seconds, the first comes back at 10% health. Balance damage between the two groups.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "The highest-toughness player holds the Broken King and the Eater of Souls and faces them away from the squad."
    },
    {
     "role": "Green soakers",
     "text": "Set up a rotation for the Broken King's green circles so nobody exceeds 3 Frozen Wind stacks."
    },
    {
     "role": "Light carriers",
     "text": "On the Eyes, one or two players per labyrinth keep light up, stun the Eye and kill Light Thieves."
    }
   ],
   "calls": [
    {
     "k": "GREEN",
     "v": "Green circle: soakers in the circle."
    },
    {
     "k": "ORBS",
     "v": "Collect orbs and throw them at the domino."
    },
    {
     "k": "CC",
     "v": "Break the defiance bar."
    },
    {
     "k": "LIGHT",
     "v": "Light carriers: expose the Eye."
    },
    {
     "k": "STOP DPS",
     "v": "Balance the Eyes: wait for the other group."
    }
   ],
   "brief": "Statues: Broken King in 3:30 with green rotation, torches lit at the Eater of Souls, Eyes exposed to light and killed within 15 s of each other.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Restore_the_three_statues_of_Grenth",
  "image": "https://wiki.guildwars2.com/images/f/ff/Statue_of_Ice.jpg",
  "video": {
   "id": "cKUcf_ez9Ec",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-10-02"
 },
 "voice_in_the_void": {
  "wing": "hall_of_chains",
  "nick": [
   "Dhuum",
   "Voice in the Void"
  ],
  "hp": "32 000 000",
  "enrage": "10:00",
  "difficulty": 3,
  "cm": true,
  "comp": [
   [
    "tank",
    1,
    "Plus forte robustesse, souvent heal",
    "Highest toughness, often a healer"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "kite",
    1,
    "Kite des Messagers",
    "Kites the Messengers"
   ],
   [
    "pDps",
    6,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Dhuum vise le joueur à plus forte robustesse pendant que sept Faucheurs accomplissent un rituel pour l’emprisonner. Protégez les Faucheurs des adds, prenez les cercles verts à tour de rôle, gérez bombes, chaînes et Death Mark, puis terminez le rituel des sceaux à 10 %.",
   "phases": [
    {
     "name": "Début (trône)",
     "text": "Dhuum commence sur son trône. Messagers et Enforcers apparaissent déjà : tuez-les et protégez les Faucheurs. Les bombes (Arcing Affliction) commencent à 9:00 restantes."
    },
    {
     "name": "Combat principal (100 % → 10 %)",
     "text": "Dhuum descend dans l’arène. Death Mark arrive vers 7:05 restantes, puis Greater Death Mark toutes les 80 secondes dès 6:25. Les chaînes (Soul Shackle) s’ajoutent à 60 %, le coup de cône aspirant à 30 %. Enrage à 10:00 (+500 % de dégâts)."
    },
    {
     "name": "Rituel final (10 % → 0 %)",
     "text": "Le chrono passe à 1:45. Dhuum devient invulnérable et soulève tout le groupe : chacun récolte 5 orbes en 30 secondes. Ensuite, activez les sept sceaux aux emplacements des Faucheurs (10 secondes entre le premier et les autres), puis infligez un maximum de dégâts pendant 20 secondes. Répétez jusqu’à la mort de Dhuum."
    }
   ],
   "mechanics": [
    {
     "name": "Cercle vert (sacrifice)",
     "text": "Toutes les 30 secondes, un joueur doit se sacrifier dans le vert pour protéger un Faucheur. Il est soulevé et doit récolter 5 orbes rouges en 15 secondes (30 en phase finale), sinon il meurt. Établissez un ordre de passage.",
     "sev": "deadly"
    },
    {
     "name": "Greater Death Mark",
     "text": "Toutes les 80 secondes, Dhuum surgit au centre et sépare l’âme de chaque joueur (perte d’avantages, 20 % des PV, Tourment). Rejoignez votre âme au plus vite, puis sortez de l’attraction vers la zone orange centrale.",
     "sev": "deadly"
    },
    {
     "name": "Death Mark",
     "text": "Dhuum plonge puis ressort à un endroit ciblé en laissant une grande zone verte qui finit par infliger de lourds dégâts : quittez-la à temps.",
     "sev": "major"
    },
    {
     "name": "Bombe (Arcing Affliction)",
     "text": "Un joueur reçoit une bombe qui explose après 13 secondes ou manuellement via une action spéciale. Faites-la sauter à l’écart du groupe et des Faucheurs.",
     "sev": "major"
    },
    {
     "name": "Chaînes (Soul Shackle)",
     "text": "Dès 60 %, deux joueurs (hors tank) sont liés toutes les 30 secondes : éloignez-vous d’environ 1200 de portée en 4 secondes, sinon vous êtes mis à terre.",
     "sev": "major"
    },
    {
     "name": "Scythe Slash / fissures",
     "text": "Dès 90 %, zone orange qui s’étend et fissures explosives toutes les 30 secondes environ : sortez-en.",
     "sev": "major"
    },
    {
     "name": "Cône aspirant (Slash)",
     "text": "Dès 30 %, cône qui attire les joueurs, retire les avantages et inflige des dégâts : restez hors de l’axe du tank.",
     "sev": "major"
    },
    {
     "name": "Messagers, Enforcers et Deathlings",
     "text": "Les grosses et moyennes orbes qui tombent peuvent être interceptées en l’air pour empêcher l’apparition d’Enforcers et de Messagers. Les Deathlings attaquent les Faucheurs : nettoyez-les.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Le joueur à plus forte robustesse garde Dhuum orienté loin du groupe et des Faucheurs."
    },
    {
     "role": "Kite",
     "text": "Prend l’aggro des Messagers et les promène autour de l’arène, loin du groupe, jusqu’à leur disparition."
    },
    {
     "role": "Ordre des verts",
     "text": "Chaque joueur connaît son tour pour le cercle vert ; l’Enforcer qui en résulte apparaît dans le sens horaire."
    },
    {
     "role": "Rituel",
     "text": "À 10 %, utilisez la Célérité pour activer les sceaux rapidement."
    }
   ],
   "calls": [
    {
     "k": "VERT",
     "v": "Joueur suivant dans le cercle vert."
    },
    {
     "k": "ÂME",
     "v": "Greater Death Mark : rejoindre son âme."
    },
    {
     "k": "BOMBE",
     "v": "Faire exploser la bombe à l’écart."
    },
    {
     "k": "CHAÎNE",
     "v": "Joueurs enchaînés : s’éloigner."
    },
    {
     "k": "SCEAUX",
     "v": "Phase finale : activer les sept sceaux."
    }
   ],
   "brief": "Dhuum : rotation des verts toutes les 30 s, rejoindre son âme sur Greater Death Mark, bombes à l’écart, chaînes séparées, sceaux à 10 %. Enrage 10:00, puis 1:45.",
   "cm": "Dhuum passe à 40 000 000 PV et les Faucheurs perdent leur bonus de soins reçus. Un Écho d’Ender (Ender's Echo) charge les joueurs en ligne droite, rebondit sur les murs et entraîne les joueurs capturés ; ses dégâts ignorent l’état à terre si sa barre de défiance n’est pas cassée. Il revient à sa position à chaque Greater Death Mark."
  },
  "en": {
   "summary": "Dhuum targets the highest-toughness player while seven Reapers perform a ritual to imprison him. Protect the Reapers from adds, take green circles in turn, handle bombs, shackles and Death Mark, then complete the seal ritual at 10%.",
   "phases": [
    {
     "name": "Start (throne)",
     "text": "Dhuum starts on his throne. Messengers and Enforcers already spawn: kill them and protect the Reapers. Bombs (Arcing Affliction) start at 9:00 remaining."
    },
    {
     "name": "Main fight (100% → 10%)",
     "text": "Dhuum descends into the arena. Death Mark comes around 7:05 remaining, then Greater Death Mark every 80 seconds from 6:25. Soul Shackle joins at 60%, the pulling cone at 30%. Enrage at 10:00 (+500% damage)."
    },
    {
     "name": "Final ritual (10% → 0%)",
     "text": "The timer resets to 1:45. Dhuum becomes invulnerable and lifts the whole squad: everyone collects 5 orbs within 30 seconds. Then interact with the seven seals at the Reaper locations (10 seconds between the first and the others) and deal maximum damage for 20 seconds. Repeat until Dhuum dies."
    }
   ],
   "mechanics": [
    {
     "name": "Green circle (sacrifice)",
     "text": "Every 30 seconds a player must sacrifice themselves in the green to protect a Reaper. They are lifted and must collect 5 red orbs within 15 seconds (30 in the final phase) or die. Set a rotation order.",
     "sev": "deadly"
    },
    {
     "name": "Greater Death Mark",
     "text": "Every 80 seconds Dhuum emerges in the centre and splits every player's soul (boon strip, 20% health, Torment). Rejoin your soul quickly, then escape the pull towards the central orange field.",
     "sev": "deadly"
    },
    {
     "name": "Death Mark",
     "text": "Dhuum dives and emerges at a targeted spot, leaving a large green field that eventually deals heavy damage: leave it in time.",
     "sev": "major"
    },
    {
     "name": "Bomb (Arcing Affliction)",
     "text": "One player gets a bomb that detonates after 13 seconds or manually via a special action. Detonate it away from the squad and the Reapers.",
     "sev": "major"
    },
    {
     "name": "Soul Shackle",
     "text": "From 60%, two non-tank players are linked every 30 seconds: move about 1200 range apart within 4 seconds or get downed.",
     "sev": "major"
    },
    {
     "name": "Scythe Slash / cracks",
     "text": "From 90%, an expanding orange field and explosive cracks roughly every 30 seconds: get out.",
     "sev": "major"
    },
    {
     "name": "Pulling cone (Slash)",
     "text": "From 30%, a cone that pulls players, strips boons and deals damage: stay out of the tank's line.",
     "sev": "major"
    },
    {
     "name": "Messengers, Enforcers and Deathlings",
     "text": "Large and medium falling orbs can be caught mid-air to prevent Enforcer and Messenger spawns. Deathlings attack the Reapers: clean them up.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "The highest-toughness player keeps Dhuum facing away from the squad and Reapers."
    },
    {
     "role": "Kiter",
     "text": "Takes aggro of the Messengers and kites them around the arena, away from the squad, until they expire."
    },
    {
     "role": "Green order",
     "text": "Every player knows their turn for the green circle; the resulting Enforcer spawns clockwise."
    },
    {
     "role": "Ritual",
     "text": "At 10%, use Quickness to interact with the seals faster."
    }
   ],
   "calls": [
    {
     "k": "GREEN",
     "v": "Next player into the green circle."
    },
    {
     "k": "SOUL",
     "v": "Greater Death Mark: rejoin your soul."
    },
    {
     "k": "BOMB",
     "v": "Detonate the bomb away from the squad."
    },
    {
     "k": "SHACKLE",
     "v": "Shackled players: separate."
    },
    {
     "k": "SEALS",
     "v": "Final phase: interact with the seven seals."
    }
   ],
   "brief": "Dhuum: green rotation every 30 s, rejoin your soul on Greater Death Mark, bombs away from the squad, separate shackles, seals at 10%. Enrage 10:00, then 1:45.",
   "cm": "Dhuum's health rises to 40,000,000 and Reapers lose their incoming healing bonus. Ender's Echo charges players in a straight line, bounces off walls and drags captured players; its damage bypasses the downed state if its defiance bar is not broken. It returns to its spot on every Greater Death Mark."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Dhuum",
  "image": "https://wiki.guildwars2.com/images/d/d9/Dhuum.jpg",
  "video": null,
  "rev": "2026-10-02"
 },
 "conjured_amalgamate": {
  "wing": "mythwright_gambit",
  "nick": [
   "CA",
   "Conjured Amalgamate"
  ],
  "hp": "52 290 000",
  "enrage": "8:00",
  "difficulty": 2,
  "cm": true,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "Dégâts de zone ; 1-2 joueurs par quadrant éloigné pour les orbes",
    "AoE damage; 1-2 players per far quadrant for orbs"
   ]
  ],
  "fr": {
   "summary": "L’Amalgame est protégé : tuez les Épées et Boucliers conjurés qui apparaissent à chaque frappe de bras pour récupérer leurs actions spéciales. Détruisez un bras avec les épées, interceptez les orbes, survivez à Thunderclap avec un bouclier, puis frappez la tête posée au sol pendant 20 secondes.",
   "phases": [
    {
     "name": "100 % → 25 %",
     "text": "Un seul bras frappe à la fois la section où se trouvent le plus de joueurs (Pulverize) et fait apparaître des Épées ou Boucliers conjurés. Tuez-les, utilisez Conjured Slash sur le bras ; quand il meurt, le boss lance Junk Wall et des vagues d’orbes, puis pose sa tête au sol 20 s : tout le monde frappe. Thunderclap tombe après la 3e Pulverize. Plus de Junk Wall sous 50 %."
    },
    {
     "name": "25 % → 0 %",
     "text": "Les deux bras frappent en même temps, chacun avec son propre temps de recharge, et réapparaissent 1 minute après leur destruction. Un Thunderclap supplémentaire suit le passage à 25 %. Enrage à 8:00."
    }
   ],
   "mechanics": [
    {
     "name": "Shielded",
     "text": "Le boss est immunisé aux dégâts tant qu’il n’a pas perdu son bouclier : ne gaspillez pas votre DPS sur lui, concentrez-vous sur les adds et les bras.",
     "sev": "minor"
    },
    {
     "name": "Pulverize",
     "text": "Le bras frappe la section de la plateforme qui contient le plus de joueurs : dégâts énormes et renversement. Sortez de la zone ciblée. Le choc retire aussi les altérations du boss.",
     "sev": "major"
    },
    {
     "name": "Thunderclap",
     "text": "Si les deux bras sont présents, il les frappe l’un contre l’autre : dégâts mortels pour tout le monde. Activez Conjured Protection (au moins 1 cumul, chaque cumul réduit les dégâts de 10 %).",
     "sev": "deadly"
    },
    {
     "name": "Conjured Slash / Conjured Protection",
     "text": "Les Épées conjurées vaincues donnent l’action spéciale épée (affaiblit le bras, cumul de 10 % jusqu’à 10). Les Boucliers conjurés ont une barre de défiance : cassez-la, tuez-les, et gardez leur bouclier pour Thunderclap.",
     "sev": "major"
    },
    {
     "name": "Orbes (Junk Absorption)",
     "text": "À la mort d’un bras, des orbes convergent vers le boss : vertes (épée), grandes à anneau (bouclier) et violettes (dégâts). Chaque orbe qui l’atteint lui donne bouclier ou dégâts (Augmented Power, +10 % par cumul) : interceptez-les.",
     "sev": "major"
    },
    {
     "name": "Junk Wall",
     "text": "Après l’absorption, un laser balaie l’arène pendant 15 s et laisse un sol endommagé (Ruptured Ground). Regroupez-vous et évitez le faisceau.",
     "sev": "major"
    },
    {
     "name": "Junk Fall",
     "text": "Après deux Pulverize avec un seul bras, des débris tombent dans des cercles orange : être touché retire tous vos cumuls d’épée et de bouclier.",
     "sev": "minor"
    },
    {
     "name": "Sword Spin / Frigid Aura",
     "text": "Les Épées conjurées appliquent Fractured (+50 % de dégâts subis par cumul) ; les Boucliers appliquent givre et lenteur. Tuez-les vite.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Collecteurs d’orbes",
     "text": "1-2 joueurs par quadrant éloigné interceptent les orbes d’épée et de bouclier ; le reste gère les adds et les dégâts."
    },
    {
     "role": "Contrôle (CC)",
     "text": "Cassez rapidement la barre de défiance des Boucliers conjurés."
    },
    {
     "role": "DPS",
     "text": "Privilégiez les dégâts directs : le boss purge les altérations à chaque frappe. Gardez vos cumuls d’épée pour le bras et un bouclier pour Thunderclap."
    }
   ],
   "calls": [
    {
     "k": "BOUCLIER",
     "v": "Thunderclap : activer Conjured Protection maintenant."
    },
    {
     "k": "ÉPÉES SUR LE BRAS",
     "v": "Utiliser Conjured Slash sur le bras actif."
    },
    {
     "k": "ORBES",
     "v": "Intercepter les orbes avant qu’elles atteignent le boss."
    },
    {
     "k": "LASER",
     "v": "Junk Wall : se regrouper et éviter le faisceau."
    },
    {
     "k": "BURN",
     "v": "Tête au sol : tout le DPS sur le boss 20 s."
    }
   ],
   "brief": "CA : tuer épées/boucliers, Conjured Slash sur le bras, intercepter les orbes, bouclier pour Thunderclap, burn de 20 s sur la tête. Enrage 8:00.",
   "cm": "PV inchangés. Les bras ne restent vulnérables que 8 s après chaque frappe (au lieu de 10). Trois épées ou boucliers apparaissent d’un coup à chaque frappe. Après le premier burn, quatre Sceptres conjurés apparaissent (toutes les 28-30 s) et visent un joueur marqué avec un laser qui met à terre : impossible à esquiver, renvoyer ou ignorer en invulnérabilité, mais il peut être bloqué ou intercepté par un autre joueur."
  },
  "en": {
   "summary": "The Amalgamate is shielded: kill the Conjured Swords and Shields spawned by each arm slam to grab their special actions. Destroy an arm with the swords, intercept the orbs, survive Thunderclap with a shield, then burn the head while it rests on the platform for 20 seconds.",
   "phases": [
    {
     "name": "100% → 25%",
     "text": "One arm at a time slams the section with the most players (Pulverize) and spawns Conjured Swords or Shields. Kill them and use Conjured Slash on the arm; when it dies the boss casts Junk Wall and orb waves, then drops its head for 20 s: everyone burns. Thunderclap comes after the 3rd Pulverize. No more Junk Wall below 50%."
    },
    {
     "name": "25% → 0%",
     "text": "Both arms attack at once on independent cooldowns and respawn 1 minute after being destroyed. An extra Thunderclap follows the 25% threshold. Enrage at 8:00."
    }
   ],
   "mechanics": [
    {
     "name": "Shielded",
     "text": "The boss is immune to damage until its shielding drops: do not waste DPS on it, focus adds and arms.",
     "sev": "minor"
    },
    {
     "name": "Pulverize",
     "text": "The arm slams the platform section holding the most players: massive damage and knockdown. Leave the targeted section. Slams also clear conditions from the boss.",
     "sev": "major"
    },
    {
     "name": "Thunderclap",
     "text": "If both arms are present, it claps them together for fatal damage to everyone. Use Conjured Protection (at least 1 stack, each stack reduces damage by 10%).",
     "sev": "deadly"
    },
    {
     "name": "Conjured Slash / Conjured Protection",
     "text": "Defeated Conjured Swords grant the sword special action (weakens the arm, 10% debuff stacking up to 10). Conjured Shields have a defiance bar: break it, kill them and keep their shield for Thunderclap.",
     "sev": "major"
    },
    {
     "name": "Orbs (Junk Absorption)",
     "text": "When an arm dies, orbs fly to the boss: green (sword), large ringed (shield) and purple (damage). Each orb that reaches it grants shielding or damage (Augmented Power, +10% per stack): intercept them.",
     "sev": "major"
    },
    {
     "name": "Junk Wall",
     "text": "After absorption, a laser sweeps the arena for 15 s, leaving damaging Ruptured Ground. Stack and avoid the beam.",
     "sev": "major"
    },
    {
     "name": "Junk Fall",
     "text": "After two Pulverizes with a single arm, debris rains in orange circles: getting hit removes all your sword and shield stacks.",
     "sev": "minor"
    },
    {
     "name": "Sword Spin / Frigid Aura",
     "text": "Conjured Swords apply Fractured (+50% damage taken per stack); Shields apply chill and slow. Kill them fast.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Orb catchers",
     "text": "1-2 players per far quadrant intercept sword and shield orbs; the rest handle adds and damage."
    },
    {
     "role": "Crowd control",
     "text": "Break the Conjured Shields' defiance bars quickly."
    },
    {
     "role": "DPS",
     "text": "Favour direct damage: the boss cleanses conditions with each slam. Save sword stacks for the arm and a shield for Thunderclap."
    }
   ],
   "calls": [
    {
     "k": "SHIELD",
     "v": "Thunderclap: use Conjured Protection now."
    },
    {
     "k": "SWORDS ON ARM",
     "v": "Use Conjured Slash on the active arm."
    },
    {
     "k": "ORBS",
     "v": "Intercept the orbs before they reach the boss."
    },
    {
     "k": "LASER",
     "v": "Junk Wall: stack and avoid the beam."
    },
    {
     "k": "BURN",
     "v": "Head down: all DPS on the boss for 20 s."
    }
   ],
   "brief": "CA: kill swords/shields, Conjured Slash on the arm, intercept orbs, shield for Thunderclap, 20 s burn on the head. Enrage 8:00.",
   "cm": "Health unchanged. Arms are only vulnerable for 8 s after each slam (instead of 10). Three swords or shields spawn at once per slam. After the first burn, four Conjured Scepters appear (every 28-30 s) and target a marked player with a downing laser: it cannot be evaded, reflected or ignored with invulnerability, but it can be blocked or body-blocked."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Conjured_Amalgamate",
  "image": "https://wiki.guildwars2.com/images/6/68/Conjured_Amalgamate.jpg",
  "video": {
   "id": "B7VQAZuV-6o",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-10-02"
 },
 "twin_largos": {
  "wing": "mythwright_gambit",
  "nick": [
   "Largos",
   "Twins",
   "Twin Largos"
  ],
  "hp": "17 548 336 / 15 877 066",
  "enrage": "",
  "difficulty": 3,
  "cm": true,
  "comp": [
   [
    "hAlac",
    1,
    "Tank (robustesse) d’un groupe en split",
    "Tank (toughness) for one split group"
   ],
   [
    "hQuick",
    1,
    "Tank (robustesse) de l’autre groupe",
    "Tank (toughness) for the other group"
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "cDps",
    6,
    "Split 5/5 : équilibrez les dégâts entre les deux groupes",
    "5/5 split: balance damage between both groups"
   ]
  ],
  "fr": {
   "summary": "Deux largos, Nikare (17,5 M PV) et Kenut (15,9 M PV), sur des plateformes qui sombrent en 2 minutes : si une plateforme est submergée, c’est la défaite. Descendez Nikare puis Kenut à 50 %, changez de plateforme, puis tuez-les quasiment en même temps, car le survivant devient enragé.",
   "phases": [
    {
     "name": "Plateforme 1 : Nikare 100 % → 50 %",
     "text": "Nikare seule. Le tank (plus haute robustesse) la tourne dos au groupe. Placez les Tidal Pools en bord de plateforme."
    },
    {
     "name": "Plateforme 2 : Kenut 100 % → 50 %",
     "text": "Kenut seul. Esquivez l’onde de choc et l’attaque en horloge, évitez les trombes d’eau."
    },
    {
     "name": "50 % → 25 %",
     "text": "Chaque boss passe sur une nouvelle plateforme. Sous 50 %, ils gagnent parfois une barre de défiance à casser."
    },
    {
     "name": "25 % → 0 %",
     "text": "Plateformes finales, les deux boss en même temps. Split 5/5 ou stratégie du portail (mesmer). Tuez-les ensemble : le survivant inflige le double de dégâts."
    }
   ],
   "mechanics": [
    {
     "name": "Submersion de la plateforme",
     "text": "Chaque plateforme sombre au bout de 2 minutes : si elle est entièrement submergée, toute l’escouade meurt. Gardez un DPS suffisant.",
     "sev": "deadly"
    },
    {
     "name": "Waterlogged",
     "text": "Toucher l’eau (bassins, trombes) donne des cumuls ; à 10 cumuls, mort instantanée.",
     "sev": "deadly"
    },
    {
     "name": "Tidal Pool (Nikare)",
     "text": "Toutes les 14 s, un joueur (hors tank) est marqué ; 5 s plus tard, une flaque grandissante tombe à ses pieds. Allez la déposer au bord de la plateforme.",
     "sev": "major"
    },
    {
     "name": "Ruées de Nikare",
     "text": "Trois ruées rapides toutes les ~22 s : deux sur le joueur le plus éloigné, la troisième sur la plus haute robustesse. Esquivez ou ne restez pas dans l’axe.",
     "sev": "major"
    },
    {
     "name": "Bulles de Nikare (Float)",
     "text": "Toutes les ~13 s, petits cercles sous chaque joueur : sortez-en en 2 s, sinon Float pendant 5 s avec dégâts. Ses attaques appliquent givre et lenteur.",
     "sev": "minor"
    },
    {
     "name": "Trombes d’eau (Kenut)",
     "text": "Trois trombes avancent en ligne droite et rebondissent : givre et Waterlogged au contact. Très dangereuses, surveillez-les en permanence.",
     "sev": "deadly"
    },
    {
     "name": "Onde de choc (Kenut)",
     "text": "Toutes les ~22 s, cercle d’1 s puis onde qui s’étend pendant 3 s, à coups multiples : sautez ou esquivez plutôt que bloquer. Kenut gagne Protection par joueur touché.",
     "sev": "major"
    },
    {
     "name": "Horloge (Kenut)",
     "text": "Toutes les ~12 s, trois cônes en alternance : 5 cumuls de Tourment et Pouvoir pour Kenut par joueur touché. Changez de section.",
     "sev": "major"
    },
    {
     "name": "Furtivité et vol de faveurs (Kenut)",
     "text": "Toutes les ~25 s (~21 s sous 50 %), Kenut devient furtif, vole des faveurs et frappe le joueur le plus éloigné.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "La plus haute robustesse fixe le boss : se placer au plus près et le tourner dos au groupe. Un tank par groupe en split."
    },
    {
     "role": "Groupes du split",
     "text": "Chaque groupe de 5 doit avoir dégâts, faveurs, soins, contrôle et tank, avec des dégâts équilibrés pour tuer en même temps."
    },
    {
     "role": "Mesmer (portail)",
     "text": "Stratégie du portail : pose Portal Entre pour faire passer l’escouade d’une plateforme à l’autre."
    }
   ],
   "calls": [
    {
     "k": "FLAQUE AU BORD",
     "v": "Tidal Pool : déposer la flaque au bord."
    },
    {
     "k": "TROMBES",
     "v": "Surveiller et éviter les trombes de Kenut."
    },
    {
     "k": "SAUT",
     "v": "Onde de choc de Kenut : sauter ou esquiver."
    },
    {
     "k": "CC",
     "v": "Barre de défiance : casser maintenant."
    },
    {
     "k": "SPLIT",
     "v": "Séparer l’escouade 5/5 sur les deux plateformes."
    }
   ],
   "brief": "Largos : Nikare puis Kenut à 50 %, plateformes de 2 min, flaques au bord, éviter trombes et ondes, 10 Waterlogged = mort, tuer les deux ensemble.",
   "cm": "Nikare passe à 19 219 604 PV et Kenut à 17 548 336. Les boss gagnent une énorme barrière tous les 20 % de PV et déclenchent un effacement de plateforme (comme le World Eater de Gorseval) : sautez sur les fontaines autour, puis revenez sur la plateforme principale. La barrière tombe une fois la mécanique terminée."
  },
  "en": {
   "summary": "Two largos, Nikare (17.5M HP) and Kenut (15.9M HP), on platforms that sink within 2 minutes: if a platform fully submerges, the squad wipes. Bring Nikare then Kenut to 50%, move platforms, then kill both at roughly the same time because the survivor enrages.",
   "phases": [
    {
     "name": "Platform 1: Nikare 100% → 50%",
     "text": "Nikare alone. The tank (highest toughness) faces her away from the squad. Drop Tidal Pools at the platform edge."
    },
    {
     "name": "Platform 2: Kenut 100% → 50%",
     "text": "Kenut alone. Dodge the shockwave and clock attack, avoid the waterspouts."
    },
    {
     "name": "50% → 25%",
     "text": "Each boss moves to a new platform. Below 50% they occasionally gain a defiance bar to break."
    },
    {
     "name": "25% → 0%",
     "text": "Final platforms, both bosses at once. 5/5 split or portal strategy (mesmer). Kill them together: the survivor deals double damage."
    }
   ],
   "mechanics": [
    {
     "name": "Platform submerging",
     "text": "Each platform sinks after 2 minutes: if it fully submerges, the whole squad dies. Keep DPS high enough.",
     "sev": "deadly"
    },
    {
     "name": "Waterlogged",
     "text": "Touching water (pools, waterspouts) gives stacks; at 10 stacks you die instantly.",
     "sev": "deadly"
    },
    {
     "name": "Tidal Pool (Nikare)",
     "text": "Every 14 s a non-tank player is marked; 5 s later an expanding pool drops at their feet. Place it at the platform edge.",
     "sev": "major"
    },
    {
     "name": "Nikare dashes",
     "text": "Three quick dashes every ~22 s: two on the furthest player, the third on the highest toughness. Dodge or stay out of the line.",
     "sev": "major"
    },
    {
     "name": "Nikare bubbles (Float)",
     "text": "Every ~13 s, small circles under each player: leave within 2 s or get Floated for 5 s with damage. Her attacks apply chill and slow.",
     "sev": "minor"
    },
    {
     "name": "Waterspouts (Kenut)",
     "text": "Three waterspouts travel in straight lines and bounce: chill and Waterlogged on contact. Very dangerous, track them constantly.",
     "sev": "deadly"
    },
    {
     "name": "Shockwave (Kenut)",
     "text": "Every ~22 s, a 1 s circle then a wave expanding for 3 s that multi-hits: jump or dodge instead of blocking. Kenut gains Protection per player hit.",
     "sev": "major"
    },
    {
     "name": "Clock attack (Kenut)",
     "text": "Every ~12 s, three alternating cones: 5 Torment stacks and Might for Kenut per player hit. Change section.",
     "sev": "major"
    },
    {
     "name": "Stealth and boon steal (Kenut)",
     "text": "Every ~25 s (~21 s below 50%), Kenut stealths, steals boons and strikes the furthest player.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Highest toughness gets fixation: stand closest and face the boss away from the squad. One tank per group when splitting."
    },
    {
     "role": "Split groups",
     "text": "Each group of 5 needs damage, boons, heals, CC and a tank, with balanced damage to kill simultaneously."
    },
    {
     "role": "Mesmer (portal)",
     "text": "Portal strategy: uses Portal Entre to move the squad between platforms."
    }
   ],
   "calls": [
    {
     "k": "POOL TO EDGE",
     "v": "Tidal Pool: drop the pool at the edge."
    },
    {
     "k": "SPOUTS",
     "v": "Track and avoid Kenut's waterspouts."
    },
    {
     "k": "JUMP",
     "v": "Kenut shockwave: jump or dodge."
    },
    {
     "k": "CC",
     "v": "Defiance bar: break it now."
    },
    {
     "k": "SPLIT",
     "v": "Split the squad 5/5 across both platforms."
    }
   ],
   "brief": "Largos: Nikare then Kenut to 50%, 2-min platforms, pools to the edge, avoid spouts and waves, 10 Waterlogged = death, kill both together.",
   "cm": "Nikare rises to 19,219,604 HP and Kenut to 17,548,336. The bosses gain a massive barrier every 20% health and trigger a platform wipe (like Gorseval's World Eater): jump to the surrounding fountains, then return to the main platform. The barrier drops once the mechanic ends."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Mythwright_Gambit#Twin_Largos:_Nikare_and_Kenut",
  "image": "https://wiki.guildwars2.com/images/9/96/Kenut.jpg",
  "video": {
   "id": "RUQQhyE_YiA",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-10-02"
 },
 "qadim": {
  "wing": "mythwright_gambit",
  "nick": [
   "Q1",
   "Qadim"
  ],
  "hp": "19 268 760",
  "enrage": "13:00",
  "difficulty": 3,
  "cm": true,
  "comp": [
   [
    "hAlac",
    1,
    "Souvent tank des créatures (robustesse)",
    "Often tanks the creatures (toughness)"
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "kite",
    2,
    "1 kiteur de Qadim (élémentaires de lave) + 1 joueur lampe",
    "1 Qadim kiter (lava elementals) + 1 lamp player"
   ],
   [
    "cDps",
    4,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Qadim invoque une créature légendaire par phase (Hydre, Apocalypse Bringer, puis Wyvernes). Un kiteur garde Qadim sur sa plateforme et tue les élémentaires de lave, l’escouade tue la créature, et un ou plusieurs joueurs passent par la lampe pour ramener un allié. Finissez par un petit parcours de sauts et le burn de Qadim.",
   "phases": [
    {
     "name": "100 % → 66 % : Hydre",
     "text": "L’Ancient Invoked Hydra attaque l’escouade (saignement, poison, givre, souffle de feu) et avance d’une plateforme après sa 3e série d’attaques. Après sa mort, trois Greater Magma Elementals apparaissent, et trois Pyre Guardians donnent stabilité, résolution et protection à Qadim : tuez-les."
    },
    {
     "name": "66 % → 33 % : Apocalypse Bringer",
     "text": "Il commence avec une barre de défiance et invoque des Reapers of Flesh. Évitez son balayage de la main droite et sautez par-dessus son onde de choc."
    },
    {
     "name": "33 % → 0 % : Wyvernes",
     "text": "Patriarche et Matriarche attaquent ensemble. Le Patriarche a une barre de défiance pendant qu’il tente de détruire la plateforme ; la Matriarche essaie de souffler les joueurs hors de la plateforme. Au retour de l’équipe de la lampe, Zommoros inflige 3 × 25 % de PV à chaque wyverne."
    },
    {
     "name": "Phase finale",
     "text": "Parcours de sauts sur des plateformes triangulaires tournantes, deux Pyre Guardians à tuer, puis burn de Qadim qui change de coin régulièrement et s’installe à sa position finale à 15 %. Enrage à 13:00."
    }
   ],
   "mechanics": [
    {
     "name": "Fiery Surge",
     "text": "Chaque élémentaire de lave qui atteint Qadim lui donne un cumul : +20 % de dégâts et +2 % de vitesse pendant 120 s. Le kiteur doit les tuer avant.",
     "sev": "deadly"
    },
    {
     "name": "Lampe (Lamp Bond)",
     "text": "Un ou plusieurs joueurs se laissent capturer, traversent l’intérieur de la lampe jusqu’au coin opposé et ramènent une créature alliée. Quand l’escouade détruit la lampe, ils sont libérés avec Power of the Lamp et l’action Drop pour revenir où ils veulent.",
     "sev": "major"
    },
    {
     "name": "Big Hit / Fire Wave",
     "text": "Frappe de masse qui crée des dégâts en cascade et mur de feu qui repousse et inflige des altérations : sautez ou esquivez.",
     "sev": "major"
    },
    {
     "name": "Meteor",
     "text": "Qadim se téléporte et détruit une plateforme : quittez-la.",
     "sev": "deadly"
    },
    {
     "name": "Swap",
     "text": "Téléporte les joueurs entre les colonnes de flammes : esquivable, imblocable.",
     "sev": "minor"
    },
    {
     "name": "Riposte",
     "text": "Quand sa barre de défiance est ouverte, Qadim pare et emmagasine l’énergie : cassez-la vite, sinon il contre-attaque violemment.",
     "sev": "major"
    },
    {
     "name": "Burning Crucible / Fire Dance",
     "text": "Aura de chaleur sur toute la salle et dégâts le long des surfaces métalliques : gardez les soins et ne restez pas sur le métal.",
     "sev": "minor"
    },
    {
     "name": "Djinn’s Gaze",
     "text": "Qadim se téléporte sur la plateforme du joueur le plus proche si elle est inoccupée : le kiteur doit rester sur sa plateforme.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Kiteur de Qadim",
     "text": "Reste sur la plateforme de Qadim, tue les élémentaires de lave aux coins. Assis vers un coin, ses attaques automatiques passent à gauche et à droite."
    },
    {
     "role": "Tank",
     "text": "Se place au plus près de la créature et la tourne dos au groupe."
    },
    {
     "role": "Lampe",
     "text": "Joueur(s) capturé(s) : traversent la lampe, ramènent l’allié et redescendent avec Drop. Changez de joueur à chaque lampe si possible."
    },
    {
     "role": "Contrôle (CC)",
     "text": "Barres de défiance : Apocalypse Bringer, Patriarche et Qadim (Riposte)."
    }
   ],
   "calls": [
    {
     "k": "LAMPE",
     "v": "Détruire la lampe pour libérer l’équipe."
    },
    {
     "k": "ÉLÉMENTAIRES",
     "v": "Kiteur : tuer les élémentaires avant qu’ils atteignent Qadim."
    },
    {
     "k": "SAUT",
     "v": "Onde de choc : sauter ou esquiver."
    },
    {
     "k": "CC",
     "v": "Casser la barre de défiance maintenant."
    },
    {
     "k": "PYRES",
     "v": "Tuer les Pyre Guardians."
    }
   ],
   "brief": "Q1 : kiteur sur Qadim (pas d’élémentaire au boss), tank face à la créature, lampe pour l’allié, CC les barres, sauter les ondes, tuer les Pyres. Enrage 13:00.",
   "cm": "Qadim passe à 21 195 636 PV. Une grosse boule de feu rebondit dans le sens antihoraire sur toutes les plateformes et met à terre au contact ; une chute est mortelle. Qadim gagne une barre de défiance après chaque onde de choc. Les zones grandissantes détruisent les plateformes au lieu de les couvrir de lave, les Pyre Guardians pulsent des zones de brûlure et les ennemis de la lampe ont 10 cumuls de Fiery Surge au lieu de 5."
  },
  "en": {
   "summary": "Qadim summons one legendary creature per phase (Hydra, Apocalypse Bringer, then Wyverns). A kiter keeps Qadim on his platform and kills lava elementals, the squad kills the creature, and one or more players go through the lamp to bring back an ally. Finish with a short jumping puzzle and the Qadim burn.",
   "phases": [
    {
     "name": "100% → 66%: Hydra",
     "text": "The Ancient Invoked Hydra attacks the squad (bleeding, poison, chill, flame breath) and moves one platform forward after its 3rd attack chain. After it dies, three Greater Magma Elementals spawn, and three Pyre Guardians grant Qadim stability, resolution and protection: kill them."
    },
    {
     "name": "66% → 33%: Apocalypse Bringer",
     "text": "Starts with a defiance bar and summons Reapers of Flesh. Avoid its right-hand swipe and jump over its shockwave."
    },
    {
     "name": "33% → 0%: Wyverns",
     "text": "Patriarch and Matriarch attack together. The Patriarch gets a defiance bar while trying to destroy the platform; the Matriarch tries to gust players off. When the lamp team returns, Zommoros deals 3 × 25% health to each wyvern."
    },
    {
     "name": "Final phase",
     "text": "Jumping puzzle over rotating triangular platforms, two Pyre Guardians to kill, then burn Qadim, who moves to corners periodically and settles in his final spot at 15%. Enrage at 13:00."
    }
   ],
   "mechanics": [
    {
     "name": "Fiery Surge",
     "text": "Each lava elemental reaching Qadim grants a stack: +20% damage and +2% attack speed for 120 s. The kiter must kill them first.",
     "sev": "deadly"
    },
    {
     "name": "Lamp (Lamp Bond)",
     "text": "One or more players get captured, fight through the lamp to the opposite corner and bring back an allied creature. When the squad destroys the lamp, they are freed with Power of the Lamp and the Drop action to return wherever they want.",
     "sev": "major"
    },
    {
     "name": "Big Hit / Fire Wave",
     "text": "Mace slam creating cascading damage and a wall of fire that knocks back and applies conditions: jump or dodge.",
     "sev": "major"
    },
    {
     "name": "Meteor",
     "text": "Qadim teleports and destroys a platform: get off it.",
     "sev": "deadly"
    },
    {
     "name": "Swap",
     "text": "Teleports players between flame columns: evadable, unblockable.",
     "sev": "minor"
    },
    {
     "name": "Riposte",
     "text": "When his defiance bar is up, Qadim parries and stores energy: break it fast or he counterattacks hard.",
     "sev": "major"
    },
    {
     "name": "Burning Crucible / Fire Dance",
     "text": "Room-wide heat aura and damage along metal surfaces: keep healing up and stay off the metal.",
     "sev": "minor"
    },
    {
     "name": "Djinn's Gaze",
     "text": "Qadim teleports to the nearest player's platform if it is unoccupied: the kiter must stay on his platform.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Qadim kiter",
     "text": "Stays on Qadim's platform and kills lava elementals at the corners. Sitting toward a corner, his autoattacks pass left and right."
    },
    {
     "role": "Tank",
     "text": "Stands closest to the creature and faces it away from the squad."
    },
    {
     "role": "Lamp",
     "text": "Captured player(s): cross the lamp, bring the ally and come back down with Drop. Rotate players between lamps if possible."
    },
    {
     "role": "Crowd control",
     "text": "Defiance bars: Apocalypse Bringer, Patriarch and Qadim (Riposte)."
    }
   ],
   "calls": [
    {
     "k": "LAMP",
     "v": "Destroy the lamp to free the team."
    },
    {
     "k": "ELEMENTALS",
     "v": "Kiter: kill elementals before they reach Qadim."
    },
    {
     "k": "JUMP",
     "v": "Shockwave: jump or dodge."
    },
    {
     "k": "CC",
     "v": "Break the defiance bar now."
    },
    {
     "k": "PYRES",
     "v": "Kill the Pyre Guardians."
    }
   ],
   "brief": "Q1: kiter on Qadim (no elementals reaching him), tank faces the creature, lamp for the ally, CC the bars, jump the waves, kill the Pyres. Enrage 13:00.",
   "cm": "Qadim rises to 21,195,636 HP. A large fireball bounces anticlockwise across all platforms and downs on contact; falling is instant death. Qadim gains a defiance bar after every shockwave. Expanding AoEs destroy platforms instead of covering them in lava, Pyre Guardians pulse burning AoEs and lamp enemies have 10 Fiery Surge stacks instead of 5."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Qadim",
  "image": "https://wiki.guildwars2.com/images/8/8e/Qadim.jpg",
  "video": null,
  "rev": "2026-10-02"
 },
 "gate": {
  "wing": "the_key_of_ahdashim",
  "nick": [
   "Gate",
   "Porte",
   "Glenna"
  ],
  "hp": "",
  "enrage": "",
  "difficulty": 1,
  "cm": false,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Événement d'ouverture : escortez Scholar Glenna et la Clé d'Ahdashim à travers la cour en sécurisant quatre zones tenues par les Branded, puis protégez Glenna pendant qu'elle déverrouille la porte (5:00), ou tuez tous les champions Branded.",
   "phases": [
    {
     "name": "Capture de la cour",
     "text": "Nettoyez les Branded vétérans et élites sur chaque point (cour sud, sud-ouest, nord-ouest puis nord) pour ouvrir la voie à Glenna et à la Clé."
    },
    {
     "name": "Déverrouillage de la porte",
     "text": "Un compteur « Gate unlocked in: 5:00 » apparaît. Protégez Glenna jusqu'à la fin du compteur, ou éliminez les trois Branded Djinn champions qui circulent entre les zones."
    }
   ],
   "mechanics": [
    {
     "name": "Branded Djinn (champions)",
     "text": "Trois Djinns champions patrouillent entre les zones. Les tuer termine l'événement plus tôt ; sinon, contrôlez-les loin de Glenna.",
     "sev": "major"
    },
    {
     "name": "Protection de Glenna",
     "text": "Glenna doit survivre pendant le déverrouillage : gardez les ennemis focalisés sur le groupe et non sur elle.",
     "sev": "major"
    },
    {
     "name": "Points de capture",
     "text": "Chaque zone doit être vidée de ses Branded pour être capturée ; ne laissez pas d'ennemis derrière vous.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Groupe",
     "text": "Restez groupés pour tuer vite les packs sur chaque point de capture."
    },
    {
     "role": "Soutien",
     "text": "Gardez Glenna en vie pendant le compteur de 5:00."
    }
   ],
   "calls": [
    {
     "k": "POINT SUIVANT",
     "v": "Point capturé : on avance vers la zone suivante."
    },
    {
     "k": "DJINN",
     "v": "Champion Branded Djinn en approche : focus dessus."
    },
    {
     "k": "GLENNA",
     "v": "Protéger Glenna pendant le déverrouillage."
    }
   ],
   "brief": "Porte : capturer les 4 zones de la cour, puis protéger Glenna 5:00 ou tuer les 3 Djinns champions.",
   "cm": ""
  },
  "en": {
   "summary": "Opening event: escort Scholar Glenna and the Key of Ahdashim through the courtyard by securing four areas held by the Branded, then protect Glenna while she unlocks the gate (5:00), or kill all the Branded champions.",
   "phases": [
    {
     "name": "Courtyard capture",
     "text": "Clear the Branded veterans and elites on each point (South, Southwest, Northwest then North Courtyard) to open the way for Glenna and the Key."
    },
    {
     "name": "Gate unlock",
     "text": "A \"Gate unlocked in: 5:00\" timer appears. Protect Glenna until it ends, or kill the three champion Branded Djinn roaming between the areas."
    }
   ],
   "mechanics": [
    {
     "name": "Branded Djinn (champions)",
     "text": "Three champion Djinn roam between the areas. Killing them ends the event early; otherwise keep them away from Glenna.",
     "sev": "major"
    },
    {
     "name": "Protect Glenna",
     "text": "Glenna must survive the unlock: keep enemies focused on the squad, not on her.",
     "sev": "major"
    },
    {
     "name": "Capture points",
     "text": "Each area must be cleared of Branded to be captured; do not leave enemies behind.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Squad",
     "text": "Stay stacked to kill the packs on each capture point quickly."
    },
    {
     "role": "Support",
     "text": "Keep Glenna alive during the 5:00 timer."
    }
   ],
   "calls": [
    {
     "k": "NEXT POINT",
     "v": "Point captured: move to the next area."
    },
    {
     "k": "DJINN",
     "v": "Champion Branded Djinn incoming: focus it."
    },
    {
     "k": "GLENNA",
     "v": "Protect Glenna during the unlock."
    }
   ],
   "brief": "Gate: capture the 4 courtyard areas, then protect Glenna for 5:00 or kill the 3 champion Djinn.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Get_Glenna_and_the_Key_to_Ahdashim's_front_gate",
  "image": "https://wiki.guildwars2.com/images/5/52/The_Key_of_Ahdashim_map.jpg",
  "video": null,
  "rev": "2026-10-02"
 },
 "adina": {
  "wing": "the_key_of_ahdashim",
  "nick": [
   "Adina"
  ],
  "hp": "22 611 300",
  "enrage": "8:00",
  "difficulty": 2,
  "cm": true,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "Souvent tank (robustesse la plus élevée)",
    "Often tank (highest toughness)"
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "Power ou condi à montée rapide",
    "Power or fast-ramping condi"
   ]
  ],
  "fr": {
   "summary": "Djinn de terre qui cible le joueur à la plus haute robustesse. Tournez-lui le dos pendant Diamond Palisade, protégez les piliers (chaque pilier détruit la renforce de 20 %), évitez les murs de sable de Quantum Quake et tuez les Mains à 75, 50 et 25 %.",
   "phases": [
    {
     "name": "100 % → 75 %",
     "text": "Phase de dégâts : Tectonic Upheaval fait surgir un pilier sous les cinq joueurs les plus éloignés, Stalagmites pose des mines et Boulder Barrage bombarde des joueurs au hasard."
    },
    {
     "name": "75 % : Mains",
     "text": "Adina devient intouchable et lance Quantum Quake (murs de sable mortels en rotation). Deux Mains apparaissent : tuez d'abord la Hand of Erosion, puis la Hand of Eruption."
    },
    {
     "name": "75 % → 50 %",
     "text": "Mêmes mécaniques que la phase 1 sur une arène remodelée par Terraform."
    },
    {
     "name": "50 % : 4 Mains",
     "text": "Quatre Mains apparaissent (deux par coin). Tuez-les dans le sens horaire en commençant par le sud-est."
    },
    {
     "name": "50 % → 25 %",
     "text": "Nouvelle phase de dégâts."
    },
    {
     "name": "25 % : 4 Mains",
     "text": "Quatre Mains réapparaissent ; même routine."
    },
    {
     "name": "25 % → 0 %",
     "text": "Phase finale. Des Mains surgissent aussi à 20 % et 10 %, généralement ignorées. Enrage à 8:00."
    }
   ],
   "mechanics": [
    {
     "name": "Diamond Palisade",
     "text": "Adina durcit sa peau (renvoi des projectiles, avantages). Après deux secondes, tout joueur qui lui fait face reçoit Radiant Blindness : tournez-lui le dos.",
     "sev": "major"
    },
    {
     "name": "Radiant Blindness",
     "text": "Aveuglement impossible à purifier : toutes vos attaques ratent. Causé par Diamond Palisade, Boulder Barrage, les sables mouvants ou un pilier qui la touche.",
     "sev": "major"
    },
    {
     "name": "Pillar Pandemonium",
     "text": "Chaque pilier endommagé donne une charge : +20 % de dégâts infligés et -20 % de dégâts subis pour Adina. Ne détruisez pas les piliers inutilement.",
     "sev": "major"
    },
    {
     "name": "Stalagmites",
     "text": "Mines imblocables et inesquivables qui explosent quand on s'en approche, infligent de lourds dégâts et détruisent le pilier dessous : contournez-les.",
     "sev": "major"
    },
    {
     "name": "Boulder Barrage",
     "text": "Rochers sur des cibles au hasard (dégâts, saignement, aveuglement). Les piliers bloquent les rochers mais en sont endommagés.",
     "sev": "minor"
    },
    {
     "name": "Tectonic Upheaval",
     "text": "Fait surgir un pilier et une onde de choc : sautez par-dessus pour éviter infirmité et immobilisation.",
     "sev": "minor"
    },
    {
     "name": "Quantum Quake",
     "text": "Murs de sable mortels qui tournent autour de l'arène pendant les phases de Mains : suivez les zones sûres.",
     "sev": "deadly"
    },
    {
     "name": "Perilous Pulse",
     "text": "Tremblement qui assomme les joueurs et détruit les piliers dressés dans la zone.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Joueur à la plus haute robustesse : encaisse les attaques automatiques et Perilous Pulse, garde Adina orientée loin du groupe."
    },
    {
     "role": "Soigneurs",
     "text": "Quickness et alacrité constantes ; gardez une bulle ou un renvoi en réserve pour Boulder Barrage."
    },
    {
     "role": "DPS",
     "text": "Phases courtes : privilégiez le burst. Tuez Hand of Erosion en premier aux phases de Mains."
    }
   ],
   "calls": [
    {
     "k": "DOS",
     "v": "Diamond Palisade : tourner le dos à Adina."
    },
    {
     "k": "MAINS",
     "v": "Phase de Mains : Erosion d'abord."
    },
    {
     "k": "SENS HORAIRE",
     "v": "Mains à 50/25 % : sens horaire depuis le sud-est."
    },
    {
     "k": "MURS",
     "v": "Quantum Quake : suivre la zone sûre."
    },
    {
     "k": "MINES",
     "v": "Ne pas marcher sur les stalagmites."
    }
   ],
   "brief": "Adina : dos au boss sur Diamond Palisade, ne pas casser les piliers, éviter les stalagmites, Mains à 75/50/25 % (Erosion d'abord, puis sens horaire). Enrage 8:00.",
   "cm": "Le boss passe à 24 872 430 PV. Tomber dans les sables mouvants tue instantanément. Trois murs de sable apparaissent au lieu de deux et les piliers détruits laissent des trous mortels."
  },
  "en": {
   "summary": "Earth djinn that targets the player with the highest toughness. Face away during Diamond Palisade, protect the pillars (each destroyed pillar empowers her by 20%), avoid Quantum Quake sand walls and kill the Hands at 75, 50 and 25%.",
   "phases": [
    {
     "name": "100% → 75%",
     "text": "Damage phase: Tectonic Upheaval raises a pillar under the five furthest players, Stalagmites drops mines and Boulder Barrage hits random players."
    },
    {
     "name": "75%: Hands",
     "text": "Adina becomes untargetable and casts Quantum Quake (rotating lethal sand walls). Two Hands spawn: kill the Hand of Erosion first, then the Hand of Eruption."
    },
    {
     "name": "75% → 50%",
     "text": "Same mechanics as phase 1 on an arena reshaped by Terraform."
    },
    {
     "name": "50%: 4 Hands",
     "text": "Four Hands spawn (two per corner). Kill them clockwise starting south-east."
    },
    {
     "name": "50% → 25%",
     "text": "Another damage phase."
    },
    {
     "name": "25%: 4 Hands",
     "text": "Four Hands spawn again; same routine."
    },
    {
     "name": "25% → 0%",
     "text": "Final phase. Hands also spawn at 20% and 10%, usually ignored. Enrage at 8:00."
    }
   ],
   "mechanics": [
    {
     "name": "Diamond Palisade",
     "text": "Adina hardens her skin (reflects projectiles, gains boons). After two seconds, anyone facing her gets Radiant Blindness: turn your back.",
     "sev": "major"
    },
    {
     "name": "Radiant Blindness",
     "text": "Uncleansable blind: all your attacks miss. Caused by Diamond Palisade, Boulder Barrage, quicksand or a pillar shockwave hitting her.",
     "sev": "major"
    },
    {
     "name": "Pillar Pandemonium",
     "text": "Each damaged pillar gives a stack: +20% outgoing and -20% incoming damage for Adina. Do not destroy pillars needlessly.",
     "sev": "major"
    },
    {
     "name": "Stalagmites",
     "text": "Unblockable, unevadable mines that detonate when approached, deal heavy damage and destroy the pillar beneath: walk around them.",
     "sev": "major"
    },
    {
     "name": "Boulder Barrage",
     "text": "Boulders on random targets (damage, bleeding, blind). Pillars block them but get damaged.",
     "sev": "minor"
    },
    {
     "name": "Tectonic Upheaval",
     "text": "Raises a pillar and a shockwave: jump over it to avoid cripple and immobilize.",
     "sev": "minor"
    },
    {
     "name": "Quantum Quake",
     "text": "Lethal sand walls rotating around the arena during Hand phases: follow the safe spots.",
     "sev": "deadly"
    },
    {
     "name": "Perilous Pulse",
     "text": "Tremor that knocks out players and destroys raised pillars in its area.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Highest-toughness player: takes the autoattacks and Perilous Pulse, keeps Adina facing away from the squad."
    },
    {
     "role": "Healers",
     "text": "Constant quickness and alacrity; keep a bubble or reflect ready for Boulder Barrage."
    },
    {
     "role": "DPS",
     "text": "Short phases: favour burst. Kill Hand of Erosion first during Hand phases."
    }
   ],
   "calls": [
    {
     "k": "BACK",
     "v": "Diamond Palisade: turn your back to Adina."
    },
    {
     "k": "HANDS",
     "v": "Hand phase: Erosion first."
    },
    {
     "k": "CLOCKWISE",
     "v": "Hands at 50/25%: clockwise from south-east."
    },
    {
     "k": "WALLS",
     "v": "Quantum Quake: follow the safe spot."
    },
    {
     "k": "MINES",
     "v": "Do not walk into the stalagmites."
    }
   ],
   "brief": "Adina: back to boss on Diamond Palisade, keep pillars intact, avoid stalagmites, Hands at 75/50/25% (Erosion first, then clockwise). Enrage 8:00.",
   "cm": "Boss health rises to 24,872,430. Falling into quicksand is instant death. Three sand walls spawn instead of two and destroyed pillars leave lethal holes."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Cardinal_Adina",
  "image": "https://wiki.guildwars2.com/images/5/53/Earth_Djinn.jpg",
  "video": null,
  "rev": "2026-10-02"
 },
 "sabir": {
  "wing": "the_key_of_ahdashim",
  "nick": [
   "Sabir"
  ],
  "hp": "29 493 000",
  "enrage": "9:00",
  "difficulty": 2,
  "cm": true,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "Beaucoup de CC (ex. guerrier power)",
    "Heavy CC (e.g. power warrior)"
   ]
  ],
  "fr": {
   "summary": "Djinn de l'air sur trois plateformes reliées par des passages à feux follets. Restez devant lui pour cumuler Violent Currents et débloquer Flash Discharge, cassez ses barres de défiance, montez dans une tornade pendant Unbridled Tempest et fuyez les tornades orange.",
   "phases": [
    {
     "name": "100 % → 80 %",
     "text": "Restez groupés devant Sabir. À 90 %, barre de défiance ; Electrical Repulsion vous repousse en continu et Dynamic Deterrent trace des lignes orange qui repoussent. Après la casse, écartez-vous pour Bolt Break."
    },
    {
     "name": "80 % : transition",
     "text": "Walloping Wind vous projette. Feux follets Voltaic et Paralyzing sur de petites plateformes : tuez-en un par plateforme pour avancer. Le passage en tornades contient une tornade orange mortelle."
    },
    {
     "name": "80 % → 60 %",
     "text": "Petites tornades blanches sur la plateforme. À 75 % et 65 %, Unbridled Tempest : montez dans une tornade. À 70 %, barre Ion Shield qui se recharge vite."
    },
    {
     "name": "60 % : transition",
     "text": "Deuxième passage à feux follets, avec deux tornades orange mortelles sur la longue plateforme."
    },
    {
     "name": "60 % → 40 %",
     "text": "Unbridled Tempest 17 s après l'arrivée, puis barre Ion Shield : attendez que 6+ joueurs aient Flash Discharge. À 50 %, Titanic Twister orange tourne dans le sens horaire ; sur Fury of the Storm, entrez dans l'une des deux bulles sûres."
    },
    {
     "name": "40 % → 0 %",
     "text": "Paralyzing Wisps sur les plateformes ouest (40 %), nord (30 %) et est (20 %), réapparaissant toutes les 40 s. À 30 %, Unbridled Tempest avec barre Electrical Repulsion. Enrage à 9:00."
    }
   ],
   "mechanics": [
    {
     "name": "Unbridled Tempest",
     "text": "Onde électrique qui part du centre et met à terre. Montez dans une tornade, téléportez-vous ou utilisez une invulnérabilité.",
     "sev": "deadly"
    },
    {
     "name": "Titanic Twister (Dire Drafts)",
     "text": "Tornade orange qui soulève et inflige des dégâts massifs jusqu'à la mort : ne la touchez jamais.",
     "sev": "deadly"
    },
    {
     "name": "Violent Currents / Flash Discharge",
     "text": "Cumul de +5 % de dégâts infligés et subis en restant devant Sabir ; il débloque Flash Discharge (étourdissement 5 s) pour casser les barres. Les tornades blanches retirent les charges.",
     "sev": "major"
    },
    {
     "name": "Ion Shield",
     "text": "Barre de défiance qui se recharge vite : lancez Flash Discharge ensemble avec le CC du groupe.",
     "sev": "major"
    },
    {
     "name": "Dynamic Deterrent",
     "text": "Lignes orange en rotation qui repoussent : esquivez-les pour ne pas tomber.",
     "sev": "major"
    },
    {
     "name": "Fury of the Storm",
     "text": "Bombardement de foudre hors de la zone sûre : entrez dans une des deux bulles opposées.",
     "sev": "deadly"
    },
    {
     "name": "Voltaic / Paralyzing Wisp",
     "text": "Electrospark explose à retardement ; Venomous Voltage paralyse. Tuez-les vite, bloquez ou renvoyez leurs projectiles.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "DPS à fort CC",
     "text": "Gardez votre CC pour les barres de défiance et pour tuer les feux follets."
    },
    {
     "role": "Soigneurs",
     "text": "Deux soigneurs recommandés : dégâts constants modérés à élevés."
    },
    {
     "role": "Feux follets",
     "text": "Joueurs mobiles à distance pour les plateformes de feux follets, avec blocages ou renvois."
    }
   ],
   "calls": [
    {
     "k": "TORNADE",
     "v": "Unbridled Tempest : monter dans une tornade."
    },
    {
     "k": "FLASH",
     "v": "Tous Flash Discharge ensemble sur la barre."
    },
    {
     "k": "ÉCARTEZ",
     "v": "Bolt Break : s'écarter après la casse."
    },
    {
     "k": "BULLE",
     "v": "Fury of the Storm : entrer dans une bulle sûre."
    },
    {
     "k": "ORANGE",
     "v": "Tornade orange : ne pas la toucher."
    }
   ],
   "brief": "Sabir : rester devant pour Violent Currents, Flash Discharge ensemble sur les barres, tornade sur Unbridled Tempest, jamais de tornade orange. Enrage 9:00.",
   "cm": "Le boss passe à 32 442 300 PV. Cinq lignes de Dynamic Deterrent au lieu de trois et barre de CC coordonnée plus grande. Les joueurs à terre reçoivent Stasis Cage (6 s) et des Paralyzing Wisps apparaissent parfois sur les plateformes principales."
  },
  "en": {
   "summary": "Air djinn fought across three platforms linked by wisp sections. Stay in front of him to stack Violent Currents and unlock Flash Discharge, break his defiance bars, ride a tornado during Unbridled Tempest and stay clear of orange tornadoes.",
   "phases": [
    {
     "name": "100% → 80%",
     "text": "Stack in front of Sabir. At 90%, defiance bar; Electrical Repulsion pushes you back constantly and Dynamic Deterrent draws orange knockback lines. After the break, spread for Bolt Break."
    },
    {
     "name": "80%: transition",
     "text": "Walloping Wind knocks you back. Voltaic and Paralyzing Wisps on small platforms: kill one per platform to progress. The tornado section includes one lethal orange tornado."
    },
    {
     "name": "80% → 60%",
     "text": "Small white tornadoes on the platform. At 75% and 65%, Unbridled Tempest: get into a tornado. At 70%, a fast-refilling Ion Shield bar."
    },
    {
     "name": "60%: transition",
     "text": "Second wisp section, with two lethal orange tornadoes on the long platform."
    },
    {
     "name": "60% → 40%",
     "text": "Unbridled Tempest 17 s after arrival, then an Ion Shield bar: wait until 6+ players have Flash Discharge. At 50%, the orange Titanic Twister rotates clockwise; on Fury of the Storm, enter one of the two safe bubbles."
    },
    {
     "name": "40% → 0%",
     "text": "Paralyzing Wisps on the west (40%), north (30%) and east (20%) platforms, respawning every 40 s. At 30%, Unbridled Tempest uses an Electrical Repulsion bar. Enrage at 9:00."
    }
   ],
   "mechanics": [
    {
     "name": "Unbridled Tempest",
     "text": "Electric wave expanding from the centre that downs players. Ride a tornado, teleport or use an invulnerability.",
     "sev": "deadly"
    },
    {
     "name": "Titanic Twister (Dire Drafts)",
     "text": "Orange tornado that lifts and deals massive damage until death: never touch it.",
     "sev": "deadly"
    },
    {
     "name": "Violent Currents / Flash Discharge",
     "text": "Stacks +5% outgoing and incoming damage while in front of Sabir; unlocks Flash Discharge (5 s stun) for breakbars. White tornadoes remove the stacks.",
     "sev": "major"
    },
    {
     "name": "Ion Shield",
     "text": "Fast-refilling defiance bar: use Flash Discharge together with the squad's CC.",
     "sev": "major"
    },
    {
     "name": "Dynamic Deterrent",
     "text": "Rotating orange knockback lines: dodge them to avoid falling.",
     "sev": "major"
    },
    {
     "name": "Fury of the Storm",
     "text": "Lightning bombardment outside the safe zone: get into one of the two opposite bubbles.",
     "sev": "deadly"
    },
    {
     "name": "Voltaic / Paralyzing Wisp",
     "text": "Electrospark explodes on a delay; Venomous Voltage paralyses. Kill them fast, block or reflect their projectiles.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "High-CC DPS",
     "text": "Save your CC for defiance bars and to kill the wisps."
    },
    {
     "role": "Healers",
     "text": "Two healers recommended: moderate to high constant damage."
    },
    {
     "role": "Wisps",
     "text": "Mobile ranged players for the wisp platforms, with blocks or reflects."
    }
   ],
   "calls": [
    {
     "k": "TORNADO",
     "v": "Unbridled Tempest: get into a tornado."
    },
    {
     "k": "FLASH",
     "v": "Everyone Flash Discharge together on the bar."
    },
    {
     "k": "SPREAD",
     "v": "Bolt Break: spread after the break."
    },
    {
     "k": "BUBBLE",
     "v": "Fury of the Storm: get into a safe bubble."
    },
    {
     "k": "ORANGE",
     "v": "Orange tornado: do not touch it."
    }
   ],
   "brief": "Sabir: stay in front for Violent Currents, Flash Discharge together on bars, tornado on Unbridled Tempest, never touch orange tornadoes. Enrage 9:00.",
   "cm": "Boss health rises to 32,442,300. Five Dynamic Deterrent lines instead of three and a larger coordinated CC bar. Downed players get Stasis Cage (6 s) and Paralyzing Wisps occasionally spawn on the main platforms."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Cardinal_Sabir",
  "image": "https://wiki.guildwars2.com/images/8/8d/Cardinal_Sabir.jpg",
  "video": {
   "id": "jwjqrsBQhEo",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-10-02"
 },
 "qadim_the_peerless": {
  "wing": "the_key_of_ahdashim",
  "nick": [
   "QTP",
   "Q2",
   "Qadim the Peerless"
  ],
  "hp": "47 188 800",
  "enrage": "12:00",
  "difficulty": 3,
  "cm": true,
  "comp": [
   [
    "tank",
    1,
    "Place Force of Havoc",
    "Places Force of Havoc"
   ],
   [
    "kite",
    3,
    "Kiteurs de pylônes (ex. Deadeye fusil, Scourge condi)",
    "Pylon kiters (e.g. rifle Deadeye, condi Scourge)"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "cDps",
    4,
    "Condi efficace ; retrait d'avantages utile sous 30 %",
    "Condi works well; boon strip helps below 30%"
   ]
  ],
  "fr": {
   "summary": "Combat autour de trois pylônes : capturez-les (barre de défiance de 1000), reliez-vous à eux pour vos avantages et la vulnérabilité Erratic Energy du boss, attrapez les orbes de Shower of Chaos, contrôlez les anomalies et placez les zones de lave des largages à 80 % et 60 %.",
   "phases": [
    {
     "name": "100 % → 80 %",
     "text": "Capturez les trois pylônes. Tous les 5 % (sauf 80 et 60 %), Shower of Chaos lance des orbes : attrapez-les et ramenez-les aux pylônes."
    },
    {
     "name": "80 % : largage de feu",
     "text": "Les joueurs sont soulevés puis lâchés ; une grande zone de lave apparaît quelques secondes après et reste tout le combat. Placez-la entre pylônes et points d'orbes."
    },
    {
     "name": "80 % → 60 %",
     "text": "Dès 75 %, des Entropic Distortions apparaissent toutes les 40 s et marchent vers les pylônes : cassez leur barre (400) et tuez-les."
    },
    {
     "name": "60 % : largage de feu",
     "text": "Deuxième largage. À partir de 60 %, Caustic Chaos (flèche suivie de trois frappes électriques) s'ajoute."
    },
    {
     "name": "60 % → 40 %",
     "text": "Même routine : orbes, anomalies, placement de Force of Havoc par le tank."
    },
    {
     "name": "40 % → 0 %",
     "text": "Qadim charge le pylône nord avec Battering Blitz (renverse tout sur son passage) et le détruit ; une grande zone de lave le remplace. Anomalies toutes les 30 s. Enrage à 12:00."
    }
   ],
   "mechanics": [
    {
     "name": "Pylônes / Kinetic Abundance",
     "text": "Reliez-vous à un pylône capturé : might, quickness, fury et alacrité chaque seconde, et charges Erratic Energy (+5 % de dégâts subis) sur Qadim.",
     "sev": "major"
    },
    {
     "name": "Shower of Chaos / Chaotic Surcharge",
     "text": "Orbes lancés à des emplacements fixes. Un orbe non attrapé rejoint Qadim, qui déclenche Chaotic Surcharge : dégâts extrêmes sur tout le groupe.",
     "sev": "deadly"
    },
    {
     "name": "Entropic Distortion",
     "text": "Anomalie qui charge un pylône ; à 10 charges de Flare-Up, Eclipsed Backlash inflige des dégâts massifs. Cassez sa barre de 400 et tuez-la.",
     "sev": "deadly"
    },
    {
     "name": "Force of Havoc",
     "text": "Route électrique violette vers le tank, dégâts lourds persistants ; elle reprend instantanément un pylône qu'elle traverse.",
     "sev": "major"
    },
    {
     "name": "Ether Strikes",
     "text": "Grand cône orange vers le tank, suivi d'un barrage qui applique de la vulnérabilité.",
     "sev": "major"
    },
    {
     "name": "Rain of Chaos",
     "text": "Triple frappe de foudre sur un joueur : éloignez-vous du groupe.",
     "sev": "major"
    },
    {
     "name": "Caustic Chaos",
     "text": "Dès 60 % : flèche ciblée puis trois frappes électriques ; explose en grande zone à l'impact.",
     "sev": "major"
    },
    {
     "name": "Chaos Called",
     "text": "Courant électrique qui parcourt les lignes blanches de l'arène (brûlure, faiblesse).",
     "sev": "minor"
    },
    {
     "name": "Brandstorm Lightning",
     "text": "Zones orange à bord épais aléatoires dans l'arène, dégâts modérés quelques secondes après.",
     "sev": "minor"
    },
    {
     "name": "Largages de feu (Fire drops)",
     "text": "À 80 % et 60 %, les joueurs lâchés laissent une lave aux dégâts extrêmes qui reste jusqu'à la fin : placez-la de façon coordonnée.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Kiteurs de pylônes",
     "text": "Un par pylône : tenez le pylône, gérez orbes et anomalies. Mobilité et autonomie indispensables."
    },
    {
     "role": "Tank",
     "text": "Encaisse les attaques et oriente Force of Havoc loin des pylônes et du groupe."
    },
    {
     "role": "DPS",
     "text": "Restez reliés aux pylônes, cassez les barres des anomalies et retirez les avantages sous 30 %."
    }
   ],
   "calls": [
    {
     "k": "ORBES",
     "v": "Shower of Chaos : attraper les orbes."
    },
    {
     "k": "ANOMALIE",
     "v": "Entropic Distortion : CC et tuer avant le pylône."
    },
    {
     "k": "LARGAGE",
     "v": "Largage de feu : placer la lave au point prévu."
    },
    {
     "k": "PLUIE",
     "v": "Rain of Chaos : sortir du groupe."
    },
    {
     "k": "NORD",
     "v": "40 % : Battering Blitz sur le pylône nord, dégager la trajectoire."
    }
   ],
   "brief": "QTP : 3 kiteurs sur les pylônes, attraper les orbes, CC et tuer les anomalies, lave placée à 80/60 %, pylône nord détruit à 40 %. Enrage 12:00.",
   "cm": "Le boss passe à 51 000 000 PV."
  },
  "en": {
   "summary": "Fight around three pylons: capture them (1000 defiance bar), tether to them for boons and the Erratic Energy vulnerability on the boss, catch Shower of Chaos orbs, control the anomalies and place the fire drops at 80% and 60%.",
   "phases": [
    {
     "name": "100% → 80%",
     "text": "Capture the three pylons. Every 5% (except 80 and 60%), Shower of Chaos launches orbs: catch them and bring them to the pylons."
    },
    {
     "name": "80%: fire drop",
     "text": "Players are lifted then dropped; a large lava field spawns a few seconds later and stays for the whole fight. Place it between pylons and orb spots."
    },
    {
     "name": "80% → 60%",
     "text": "From 75%, Entropic Distortions spawn every 40 s and walk to the pylons: break their bar (400) and kill them."
    },
    {
     "name": "60%: fire drop",
     "text": "Second drop. From 60%, Caustic Chaos (arrow followed by three electric strikes) is added."
    },
    {
     "name": "60% → 40%",
     "text": "Same routine: orbs, anomalies, tank placing Force of Havoc."
    },
    {
     "name": "40% → 0%",
     "text": "Qadim rushes the north pylon with Battering Blitz (knocks down everyone in his path) and destroys it; a large lava field replaces it. Anomalies every 30 s. Enrage at 12:00."
    }
   ],
   "mechanics": [
    {
     "name": "Pylons / Kinetic Abundance",
     "text": "Tether to a captured pylon: might, quickness, fury and alacrity every second, and Erratic Energy stacks (+5% damage taken) on Qadim.",
     "sev": "major"
    },
    {
     "name": "Shower of Chaos / Chaotic Surcharge",
     "text": "Orbs launched at fixed spots. An uncaught orb reaches Qadim, who casts Chaotic Surcharge: extreme damage to the whole squad.",
     "sev": "deadly"
    },
    {
     "name": "Entropic Distortion",
     "text": "Anomaly that charges a pylon; at 10 Flare-Up stacks, Eclipsed Backlash deals massive damage. Break its 400 bar and kill it.",
     "sev": "deadly"
    },
    {
     "name": "Force of Havoc",
     "text": "Purple electric road toward the tank, heavy persistent damage; it instantly recaptures any pylon it crosses.",
     "sev": "major"
    },
    {
     "name": "Ether Strikes",
     "text": "Huge orange cone toward the tank, followed by a barrage applying vulnerability.",
     "sev": "major"
    },
    {
     "name": "Rain of Chaos",
     "text": "Triple lightning strike on one player: move away from the squad.",
     "sev": "major"
    },
    {
     "name": "Caustic Chaos",
     "text": "From 60%: tracked arrow then three electric strikes; explodes in a large radius on impact.",
     "sev": "major"
    },
    {
     "name": "Chaos Called",
     "text": "Electric current running along the arena's white lines (burning, weakness).",
     "sev": "minor"
    },
    {
     "name": "Brandstorm Lightning",
     "text": "Random thick-bordered orange circles across the arena, moderate damage a few seconds later.",
     "sev": "minor"
    },
    {
     "name": "Fire drops",
     "text": "At 80% and 60%, dropped players leave extreme-damage lava that lasts the whole fight: place it in a coordinated way.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Pylon kiters",
     "text": "One per pylon: hold the pylon, handle orbs and anomalies. Mobility and self-sustain are essential."
    },
    {
     "role": "Tank",
     "text": "Takes the hits and aims Force of Havoc away from pylons and the squad."
    },
    {
     "role": "DPS",
     "text": "Stay tethered to pylons, break anomaly bars and strip boons below 30%."
    }
   ],
   "calls": [
    {
     "k": "ORBS",
     "v": "Shower of Chaos: catch the orbs."
    },
    {
     "k": "ANOMALY",
     "v": "Entropic Distortion: CC and kill before the pylon."
    },
    {
     "k": "DROP",
     "v": "Fire drop: place the lava on the planned spot."
    },
    {
     "k": "RAIN",
     "v": "Rain of Chaos: leave the squad."
    },
    {
     "k": "NORTH",
     "v": "40%: Battering Blitz on the north pylon, clear the path."
    }
   ],
   "brief": "QTP: 3 kiters on pylons, catch orbs, CC and kill anomalies, place lava at 80/60%, north pylon destroyed at 40%. Enrage 12:00.",
   "cm": "Boss health rises to 51,000,000."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Qadim_the_Peerless",
  "image": "https://wiki.guildwars2.com/images/9/98/Qadim_the_Peerless.jpg",
  "video": null,
  "rev": "2026-10-02"
 },
 "camp": {
  "wing": "mount_balrior",
  "nick": [
   "Camp",
   "Camp W8"
  ],
  "hp": "",
  "enrage": "",
  "difficulty": 1,
  "cm": false,
  "comp": [
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "",
    ""
   ]
  ],
  "fr": {
   "summary": "Événement d’entrée « Cleanse the Camp » : aidez Scholar Glenna à nettoyer le campement des rejetons de Titan. Vaincre les ennemis débloque le point de passage du camp en ruine et l’accès aux chemins ouest (Decima) et est (Greer).",
   "phases": [
    {
     "name": "Montée",
     "text": "Utilisez vos montures pour escalader la montagne et contourner les ennemis de l’entrée."
    },
    {
     "name": "Nettoyage du camp",
     "text": "Éliminez les sept rejetons de Titan du camp : un Lucid Boulder champion (5 112 120 PV, barre de défiance de 1000) et des élites (Blighted Beast, Lucid Boulder, Sentient Conduit, 471 888 PV, défiance 500)."
    },
    {
     "name": "Fin",
     "text": "Le point de passage du camp en ruine se débloque : choisissez le chemin ouest (Decima) ou est (Greer). Ura (nord) vient après."
    }
   ],
   "mechanics": [
    {
     "name": "Lucid Boulder (champion)",
     "text": "Gros sac à PV avec une barre de défiance de 1000 : gardez vos contrôles pour la casser et ouvrir une fenêtre de dégâts.",
     "sev": "minor"
    },
    {
     "name": "Élites rejetons de Titan",
     "text": "Blighted Beast, Lucid Boulder et Sentient Conduit élites : regroupez-les et tuez-les en cleave, cassez leur défiance (500) si besoin.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Escouade",
     "text": "Restez groupés derrière les soutiens et nettoyez les ennemis un paquet à la fois."
    }
   ],
   "calls": [
    {
     "k": "CC",
     "v": "Casser la défiance du Lucid Boulder."
    },
    {
     "k": "CAMP",
     "v": "Tout le monde au camp, on nettoie les rejetons."
    }
   ],
   "brief": "Camp W8 : montez en monture, tuez les 7 rejetons (Lucid Boulder champion + élites), CC le champion, puis checkpoint.",
   "cm": ""
  },
  "en": {
   "summary": "Entry event “Cleanse the Camp”: help Scholar Glenna clear the campsite of titanspawn. Defeating them unlocks the ruined camp checkpoint and access to the western (Decima) and eastern (Greer) paths.",
   "phases": [
    {
     "name": "Climb",
     "text": "Use your mounts to scale the mountain and bypass the entrance enemies."
    },
    {
     "name": "Clearing the camp",
     "text": "Kill the seven titanspawn in the camp: one Champion Lucid Boulder (5,112,120 HP, 1000 defiance) and elites (Blighted Beast, Lucid Boulder, Sentient Conduit, 471,888 HP, 500 defiance)."
    },
    {
     "name": "End",
     "text": "The ruined camp checkpoint unlocks: take the western (Decima) or eastern (Greer) path. Ura (north) comes after."
    }
   ],
   "mechanics": [
    {
     "name": "Lucid Boulder (champion)",
     "text": "Large health pool with a 1000 defiance bar: save your CC to break it and open a damage window.",
     "sev": "minor"
    },
    {
     "name": "Elite titanspawn",
     "text": "Elite Blighted Beast, Lucid Boulder and Sentient Conduit: group them up and cleave, break their defiance (500) when needed.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Squad",
     "text": "Stay grouped behind the supports and clear one pack at a time."
    }
   ],
   "calls": [
    {
     "k": "CC",
     "v": "Break the Lucid Boulder defiance bar."
    },
    {
     "k": "CAMP",
     "v": "Everyone to the camp, clear the titanspawn."
    }
   ],
   "brief": "W8 camp: climb on mounts, kill the 7 titanspawn (champion Lucid Boulder + elites), CC the champion, then checkpoint.",
   "cm": ""
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Mount_Balrior",
  "image": "https://wiki.guildwars2.com/images/e/eb/Mount_Balrior_map.jpg",
  "video": null,
  "rev": "2026-10-02"
 },
 "greer": {
  "wing": "mount_balrior",
  "nick": [
   "Greer"
  ],
  "hp": "42 469 920",
  "enrage": "10:00",
  "difficulty": 2,
  "cm": true,
  "comp": [
   [
    "hQuick",
    1,
    "Tanke souvent le boss, dos au groupe",
    "Often tanks the boss, facing away from the squad"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "Prévoir réflexion/destruction de projectiles",
    "Bring projectile reflect/destruction"
   ]
  ],
  "fr": {
   "summary": "Greer fixe le joueur le plus proche devant lui et accumule des cumuls d’Empowered (+5 % de dégâts chacun). Cassez sa défiance à 80, 50 et 20 %, tuez les Elite Empowering Beasts, gérez Gree et Reeg en phase de séparation, remplissez les cercles verts et bloquez ou renvoyez les projectiles.",
   "phases": [
    {
     "name": "100 % → 65 %",
     "text": "Greer seul. Le tank le garde dos au groupe. À 80 %, il devient invulnérable et sa barre de défiance s’ouvre : cassez-la, puis tuez les 2 Elite Empowering Beasts qui apparaissent."
    },
    {
     "name": "65 % : séparation",
     "text": "Gree et Reeg entrent en jeu. Répartissez l’escouade sur les titans mineurs ; ils s’enfuient en atteignant un seuil de PV. Bloquez leurs Empowering Blast pour éviter qu’ils renforcent les titans."
    },
    {
     "name": "65 % → 35 %",
     "text": "Retour sur Greer. À 50 % : nouvelle barre de défiance, puis 3 Elite Empowering Beasts. À 35 % : seconde séparation avec Gree et Reeg."
    },
    {
     "name": "35 % → 0 %",
     "text": "À 20 % : dernière barre de défiance et 4 Elite Empowering Beasts. Toutes les mécaniques s’enchaînent : gardez stabilité et purges. Enrage à 10:00 (The World Ends in Decay)."
    }
   ],
   "mechanics": [
    {
     "name": "Ripples of Rot",
     "text": "Si personne n’est à portée devant lui, Greer bondit sur le joueur le plus proche : le centre tue instantanément, l’anneau extérieur repousse et applique Infectious Rot (20 s). Laisse des murs de végétation qui repoussent au contact.",
     "sev": "deadly"
    },
    {
     "name": "Eruption of Rot",
     "text": "Cercles verts sur des joueurs : il faut assez de joueurs dedans (au moins 2 par cercle, sans superposer les cercles). Un échec crée une flaque Noxious Blight et donne +2 Empowered au lanceur.",
     "sev": "major"
    },
    {
     "name": "Blob of Blight",
     "text": "Grosse orbe qui suit jusqu’à 3 joueurs (les plus éloignés) pendant 12 s en tirant des projectiles. Esquivez à travers ou utilisez une invulnérabilité pour la dissiper ; un blocage la fait aussi disparaître.",
     "sev": "major"
    },
    {
     "name": "Empowered",
     "text": "+5 % de dégâts par cumul pour les titans, jusqu’à 99 cumuls où toutes leurs attaques deviennent imblocables. Gagné via les Empowering Blast et les cercles verts ratés : renvoyez les orbes et cassez la défiance pour les retirer.",
     "sev": "major"
    },
    {
     "name": "Infectious Rot",
     "text": "Zone rouge autour du joueur atteint qui corrompt les avantages et empoisonne, et se propage au contact. Écartez-vous du groupe jusqu’à expiration.",
     "sev": "major"
    },
    {
     "name": "Rain of Spores / Scattering Sporeblast",
     "text": "Barrages de projectiles (poison, confusion) sur le joueur éloigné ou devant le boss : bloquez ou renvoyez-les.",
     "sev": "minor"
    },
    {
     "name": "Enfeebling Miasma",
     "text": "Trois cônes de miasme qui corrompent les avantages et empoisonnent : placez-vous entre les cônes ou esquivez à travers le boss.",
     "sev": "minor"
    },
    {
     "name": "Stomp the Growth / Sweep the Mold",
     "text": "Coups au corps à corps et onde finale imblocable qui corrompt la stabilité et repousse : très dangereux avec beaucoup d’Empowered.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Restez devant Greer, à portée, et orientez-le dos au groupe pour éviter les Ripples of Rot sur l’escouade."
    },
    {
     "role": "Réflexion",
     "text": "Couvrez les Empowering Blast et barrages avec des réflexions/destructions de projectiles."
    },
    {
     "role": "Contrôle (CC)",
     "text": "Gardez vos contrôles pour les barres de défiance à 80, 50 et 20 %."
    },
    {
     "role": "Soins",
     "text": "Purgez le poison en continu et relevez à distance."
    }
   ],
   "calls": [
    {
     "k": "VERTS",
     "v": "Au moins 2 par cercle vert, ne pas superposer."
    },
    {
     "k": "ORBE",
     "v": "Blob of Blight : esquiver à travers."
    },
    {
     "k": "CC",
     "v": "Barre de défiance ouverte : tout le contrôle."
    },
    {
     "k": "BÊTES",
     "v": "Tuer les Elite Empowering Beasts."
    },
    {
     "k": "SPLIT",
     "v": "Séparation : groupes sur Gree et Reeg."
    },
    {
     "k": "RÉFLEXION",
     "v": "Renvoyer les projectiles maintenant."
    }
   ],
   "brief": "Greer : tank dos au groupe, 2+ par vert, esquiver à travers l’orbe, CC à 80/50/20 % puis tuer les bêtes, split sur Gree/Reeg, réflexion en continu. Enrage 10:00.",
   "cm": "Mode défi « Godspoil Greer ». Un troisième titan mineur, Ereg, the Enabler, rejoint le combat ; l’épargner donne le succès « Spare the Ereg ». À 10 %, des Champion Proto-Greerlings apparaissent pendant que Greer reste actif."
  },
  "en": {
   "summary": "Greer fixates the closest player in front of him and builds Empowered stacks (+5% damage each). Break his defiance bar at 80, 50 and 20%, kill the Elite Empowering Beasts, handle Gree and Reeg during split phases, fill the green circles and block or reflect projectiles.",
   "phases": [
    {
     "name": "100% → 65%",
     "text": "Greer alone. The tank keeps him facing away from the squad. At 80% he becomes invulnerable and his defiance bar unlocks: break it, then kill the 2 Elite Empowering Beasts that spawn."
    },
    {
     "name": "65%: split",
     "text": "Gree and Reeg join. Split the squad on the lesser titans; they flee at a health threshold. Block their Empowering Blast so they do not empower the titans."
    },
    {
     "name": "65% → 35%",
     "text": "Back on Greer. At 50%: new defiance bar, then 3 Elite Empowering Beasts. At 35%: second split with Gree and Reeg."
    },
    {
     "name": "35% → 0%",
     "text": "At 20%: last defiance bar and 4 Elite Empowering Beasts. All mechanics overlap: keep stability and cleanses up. Enrage at 10:00 (The World Ends in Decay)."
    }
   ],
   "mechanics": [
    {
     "name": "Ripples of Rot",
     "text": "If nobody is in range in front of him, Greer leaps to the closest player: the centre kills instantly, the outer ring knocks back and applies Infectious Rot (20 s). Leaves vine walls that knock back on contact.",
     "sev": "deadly"
    },
    {
     "name": "Eruption of Rot",
     "text": "Green circles on players: enough players must stand inside (at least 2 per circle, never overlap circles). Failing spawns a Noxious Blight pool and gives the caster +2 Empowered.",
     "sev": "major"
    },
    {
     "name": "Blob of Blight",
     "text": "Large orb following up to 3 players (furthest first) for 12 s while firing projectiles. Dodge through it or use invulnerability to dissipate it; blocking also removes it.",
     "sev": "major"
    },
    {
     "name": "Empowered",
     "text": "+5% damage per stack for the titans, up to 99 stacks where all their attacks become unblockable. Gained from Empowering Blast and failed greens: reflect the orbs and break the defiance bar to remove them.",
     "sev": "major"
    },
    {
     "name": "Infectious Rot",
     "text": "Red area around the affected player that corrupts boons, poisons and spreads on contact. Move away from the squad until it expires.",
     "sev": "major"
    },
    {
     "name": "Rain of Spores / Scattering Sporeblast",
     "text": "Projectile barrages (poison, confusion) on the far player or in front of the boss: block or reflect them.",
     "sev": "minor"
    },
    {
     "name": "Enfeebling Miasma",
     "text": "Three miasma cones that corrupt boons and poison: stand between the cones or dodge through the boss.",
     "sev": "minor"
    },
    {
     "name": "Stomp the Growth / Sweep the Mold",
     "text": "Melee hits and an unblockable final wave that corrupts stability and knocks back: very dangerous with many Empowered stacks.",
     "sev": "major"
    }
   ],
   "roles": [
    {
     "role": "Tank",
     "text": "Stay in front of Greer, within range, and face him away from the squad so Ripples of Rot never hits the group."
    },
    {
     "role": "Reflect",
     "text": "Cover Empowering Blast and barrages with projectile reflects/destruction."
    },
    {
     "role": "Crowd control",
     "text": "Save your CC for the defiance bars at 80, 50 and 20%."
    },
    {
     "role": "Healers",
     "text": "Cleanse poison constantly and revive from range."
    }
   ],
   "calls": [
    {
     "k": "GREENS",
     "v": "At least 2 per green circle, do not overlap."
    },
    {
     "k": "ORB",
     "v": "Blob of Blight: dodge through it."
    },
    {
     "k": "CC",
     "v": "Defiance bar up: all CC now."
    },
    {
     "k": "BEASTS",
     "v": "Kill the Elite Empowering Beasts."
    },
    {
     "k": "SPLIT",
     "v": "Split: groups on Gree and Reeg."
    },
    {
     "k": "REFLECT",
     "v": "Reflect projectiles now."
    }
   ],
   "brief": "Greer: tank facing away, 2+ per green, dodge through the orb, CC at 80/50/20% then kill the beasts, split on Gree/Reeg, keep reflects up. Enrage 10:00.",
   "cm": "Challenge mode “Godspoil Greer”. A third lesser titan, Ereg, the Enabler, joins the fight; sparing him grants the “Spare the Ereg” achievement. At 10%, Champion Proto-Greerlings spawn while Greer stays active."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Greer,_the_Blightbringer",
  "image": "https://wiki.guildwars2.com/images/8/8d/Greer%2C_the_Blightbringer.jpg",
  "video": {
   "id": "A6FJfTURwsw",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-10-02"
 },
 "decima": {
  "wing": "mount_balrior",
  "nick": [
   "Deci",
   "Decima"
  ],
  "hp": "60 165 720",
  "enrage": "10:00",
  "difficulty": 3,
  "cm": true,
  "comp": [
   [
    "kite",
    1,
    "Prend les flèches rouges derrière un conducteur non chargé",
    "Takes red arrows behind an uncharged conduit"
   ],
   [
    "hAlac",
    1,
    "",
    ""
   ],
   [
    "hQuick",
    1,
    "",
    ""
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    5,
    "Groupe mêlée + groupe distance",
    "Melee group + ranged group"
   ]
  ],
  "fr": {
   "summary": "Decima gagne des cumuls de Charge quand des étincelles des conducteurs chargés l’atteignent : à 10 cumuls, c’est le wipe. Absorbez les cercles verts, cachez les flèches rouges derrière un conducteur non chargé, éloignez les flèches orange des conducteurs et cassez la défiance à 75 % et 40 %.",
   "phases": [
    {
     "name": "100 % → 75 %",
     "text": "Decima commence avec 5 Peal of Harmony. Le kiteur gère les flèches (Fluxlance) ; mêlée et distance restent en place. À 75 %, Nova Shield : elle devient invulnérable et sa barre de défiance s’ouvre."
    },
    {
     "name": "75 % → 40 %",
     "text": "Fluxlance Fusillade : 5 joueurs les plus éloignés ciblés à la suite par des flèches orange, plus une rouge. Le groupe distance s’éloigne des conducteurs pour les flèches orange. À 40 % : nouvelle barre de défiance et nouveaux conducteurs."
    },
    {
     "name": "40 % → 0 %",
     "text": "Fluxlance Salvo : toutes les flèches partent en même temps. Les flèches vertes (Focused Fluxlance) demandent 3 joueurs pour partager les dégâts. Enrage à 10:00."
    }
   ],
   "mechanics": [
    {
     "name": "Fluxlance (flèche rouge)",
     "text": "Mortelle sauf si elle est bloquée par un conducteur non chargé : le kiteur se place derrière un conducteur.",
     "sev": "deadly"
    },
    {
     "name": "Fluxlance (flèche orange)",
     "text": "Vise le joueur le plus éloigné et applique Galvanic Sensitivity (dégâts accrus des cercles verts). Prenez-la loin des conducteurs et du groupe, sinon elle les charge.",
     "sev": "major"
    },
    {
     "name": "Sparking Aura / Charge",
     "text": "Les conducteurs chargés libèrent des étincelles (cercles verts) qui avancent vers Decima. Assez de joueurs doivent se tenir dedans pour les arrêter ; chaque étincelle qui l’atteint donne 1 Charge, 10 = wipe.",
     "sev": "deadly"
    },
    {
     "name": "Chorus of Thunder",
     "text": "Consomme les Peal : cercles orange sur les joueurs non ciblés les plus proches, qui chargent les conducteurs voisins. Écartez-vous des conducteurs.",
     "sev": "major"
    },
    {
     "name": "Thrumming Presence",
     "text": "Zone rouge autour du boss dont les dégâts augmentent avec chaque cumul de Charge.",
     "sev": "major"
    },
    {
     "name": "Earthrend / Seismic Crash / Mainshock",
     "text": "Attaques de zone qui repoussent ou projettent : gardez la stabilité pour ne pas être projeté dans les barrières électrifiées.",
     "sev": "major"
    },
    {
     "name": "Flux Nova",
     "text": "Pendant Nova Shield, elle charge une orbe instable : cassez la défiance pour l’étourdir et l’exposer 10 s. Si elle atteint 10 Charges pendant l’incantation, les dégâts sont insurvivables.",
     "sev": "deadly"
    }
   ],
   "roles": [
    {
     "role": "Kiteur",
     "text": "Le joueur le plus éloigné : flèches rouges derrière un conducteur non chargé, flèches orange en terrain dégagé ; une téléportation aide."
    },
    {
     "role": "Groupe mêlée",
     "text": "Collé au boss : absorbe les cercles verts (1 à 3 joueurs selon la taille) et gère les flèches vertes en phase 3."
    },
    {
     "role": "Groupe distance",
     "text": "Toujours les mêmes 5 joueurs : éloignent les flèches orange des conducteurs pendant Fusillade et Salvo."
    },
    {
     "role": "Contrôle (CC)",
     "text": "Gardez un gros contrôle pour chaque barre de défiance (75 % et 40 %)."
    }
   ],
   "calls": [
    {
     "k": "ROUGE",
     "v": "Flèche rouge : derrière un conducteur non chargé."
    },
    {
     "k": "VERTS",
     "v": "Absorber les étincelles vertes."
    },
    {
     "k": "ORANGE",
     "v": "Flèches orange loin des conducteurs."
    },
    {
     "k": "SPREAD",
     "v": "S’écarter des conducteurs pour Chorus of Thunder."
    },
    {
     "k": "CC",
     "v": "Nova Shield : casser la défiance."
    },
    {
     "k": "STAB",
     "v": "Stabilité avant le repoussement."
    }
   ],
   "brief": "Decima : rouge derrière un conducteur non chargé, absorber les verts (10 Charges = wipe), orange loin des conducteurs, CC à 75 % et 40 %. Enrage 10:00.",
   "cm": "Mode défi « Godsquall Decima » : 87 318 152 PV. Elle commence avec 5 Peal of Discord et ajoute Discordant Thunder, Seismic Reposition (bond vers une nouvelle position qui change les conducteurs), Seismoelectricity (arcs qui retirent les avantages) et Sparking Reverberation (à interrompre sous 19,75 s, sinon Debilitated : −25 % de dégâts par cumul). Des Transcendent Boulders liés apparaissent à 80, 50 et 30 % et doivent mourir en même temps. Nova Shield arrive à 70 % au lieu de 75 %."
  },
  "en": {
   "summary": "Decima gains Charge stacks when sparks from charged conduits reach her: 10 stacks means a wipe. Soak the green circles, hide red arrows behind an uncharged conduit, take orange arrows away from conduits and break the defiance bar at 75% and 40%.",
   "phases": [
    {
     "name": "100% → 75%",
     "text": "Decima starts with 5 Peal of Harmony. The kiter handles the arrows (Fluxlance); melee and ranged hold position. At 75%, Nova Shield: she becomes invulnerable and her defiance bar unlocks."
    },
    {
     "name": "75% → 40%",
     "text": "Fluxlance Fusillade: the 5 furthest players are targeted in sequence by orange arrows, plus one red. The ranged group takes orange arrows away from conduits. At 40%: another defiance bar and new conduits."
    },
    {
     "name": "40% → 0%",
     "text": "Fluxlance Salvo: all arrows fire at once. Green arrows (Focused Fluxlance) need 3 players to share the damage. Enrage at 10:00."
    }
   ],
   "mechanics": [
    {
     "name": "Fluxlance (red arrow)",
     "text": "Lethal unless blocked by an uncharged conduit: the kiter stands behind a conduit.",
     "sev": "deadly"
    },
    {
     "name": "Fluxlance (orange arrow)",
     "text": "Targets the furthest player and applies Galvanic Sensitivity (more damage from green circles). Take it away from conduits and the squad, or it charges them.",
     "sev": "major"
    },
    {
     "name": "Sparking Aura / Charge",
     "text": "Charged conduits release sparks (green circles) moving toward Decima. Enough players must stand in them to stop them; each spark reaching her grants 1 Charge, 10 = wipe.",
     "sev": "deadly"
    },
    {
     "name": "Chorus of Thunder",
     "text": "Consumes Peal stacks: orange circles on the closest untargeted players that charge nearby conduits. Move away from conduits.",
     "sev": "major"
    },
    {
     "name": "Thrumming Presence",
     "text": "Red area around the boss whose damage scales with each Charge stack.",
     "sev": "major"
    },
    {
     "name": "Earthrend / Seismic Crash / Mainshock",
     "text": "AoE attacks that knock back or away: keep stability so you are not thrown into the electrified fences.",
     "sev": "major"
    },
    {
     "name": "Flux Nova",
     "text": "During Nova Shield she charges an unstable orb: break the defiance bar to stun and expose her for 10 s. If she reaches 10 Charge during the cast, the damage is unsurvivable.",
     "sev": "deadly"
    }
   ],
   "roles": [
    {
     "role": "Kiter",
     "text": "The furthest player: red arrows behind an uncharged conduit, orange arrows in the open; a teleport helps."
    },
    {
     "role": "Melee group",
     "text": "Stacked on the boss: soaks green circles (1 to 3 players depending on size) and handles green arrows in phase 3."
    },
    {
     "role": "Ranged group",
     "text": "Always the same 5 players: take orange arrows away from conduits during Fusillade and Salvo."
    },
    {
     "role": "Crowd control",
     "text": "Save a heavy CC for each defiance bar (75% and 40%)."
    }
   ],
   "calls": [
    {
     "k": "RED",
     "v": "Red arrow: behind an uncharged conduit."
    },
    {
     "k": "GREENS",
     "v": "Soak the green sparks."
    },
    {
     "k": "ORANGE",
     "v": "Orange arrows away from conduits."
    },
    {
     "k": "SPREAD",
     "v": "Move away from conduits for Chorus of Thunder."
    },
    {
     "k": "CC",
     "v": "Nova Shield: break the bar."
    },
    {
     "k": "STAB",
     "v": "Stability before the knockback."
    }
   ],
   "brief": "Decima: red behind an uncharged conduit, soak greens (10 Charge = wipe), orange away from conduits, CC at 75% and 40%. Enrage 10:00.",
   "cm": "Challenge mode “Godsquall Decima”: 87,318,152 HP. She starts with 5 Peal of Discord and adds Discordant Thunder, Seismic Reposition (leaps to a new spot, reshuffling the conduits), Seismoelectricity (boon-stripping arcs) and Sparking Reverberation (interrupt within 19.75 s or get Debilitated: −25% damage per stack). Linked Transcendent Boulders spawn at 80, 50 and 30% and must die together. Nova Shield comes at 70% instead of 75%."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Decima,_the_Stormsinger",
  "image": "https://wiki.guildwars2.com/images/b/bd/Decima%2C_the_Stormsinger.jpg",
  "video": null,
  "rev": "2026-10-02"
 },
 "ura": {
  "wing": "mount_balrior",
  "nick": [
   "Ura"
  ],
  "hp": "61 345 440",
  "enrage": "10:00",
  "difficulty": 2,
  "cm": true,
  "comp": [
   [
    "hAlac",
    1,
    "CC sur les geysers",
    "CC on geysers"
   ],
   [
    "hQuick",
    1,
    "CC sur les geysers",
    "CC on geysers"
   ],
   [
    "aDps",
    1,
    "",
    ""
   ],
   [
    "qDps",
    1,
    "",
    ""
   ],
   [
    "pDps",
    6,
    "Dont 2 porteurs d’éclats en rotation",
    "Including 2 rotating shard carriers"
   ]
  ],
  "fr": {
   "summary": "Deux joueurs ramassent les éclats de bloodstone au centre pour lancer le combat ; ils servent à dissiper les bulles et à retirer la carapace des geysers sulfuriques. Ura gagne 1 Rising Pressure toutes les 10 s : cassez sa défiance régulièrement pour les retirer, contrôlez les geysers et alternez les porteurs.",
   "phases": [
    {
     "name": "100 % → 70 %",
     "text": "Deux joueurs prennent les Bloodstone Shards pour démarrer. Ura utilise Acid Spray, Propel (charge sur le plus éloigné) et Pressure Blast ; des geysers toxiques apparaissent (Sulfuric Froth)."
    },
    {
     "name": "70 % : Return",
     "text": "Un tourbillon attire tout le monde vers Ura et la téléporte au centre. Utilisez un éclat comme prévu, sinon l’escouade tombe."
    },
    {
     "name": "70 % → 40 %",
     "text": "Propel est remplacé par Create Titanspawn Geyser (geyser + Elite Fumaroller), Eruption Vent (geyser sulfurique sur un joueur) et Steam Prison."
    },
    {
     "name": "40 % → 0 %",
     "text": "Dernière phase : les mécaniques s’intensifient. Continuez à casser la défiance pour contenir Rising Pressure. Enrage à 10:00."
    }
   ],
   "mechanics": [
    {
     "name": "Bloodstone Shards",
     "text": "Les porteurs reçoivent Deterrence et une compétence spéciale de dissipation qui pose l’éclat au sol puis applique Bloodstone Saturation. Reprendre un éclat avec Saturation fait mal : faites tourner les porteurs.",
     "sev": "major"
    },
    {
     "name": "Pressure Blast",
     "text": "Cercle orange sur deux joueurs qui les enferme dans une bulle montante. Les porteurs d’éclats dissipent la bulle.",
     "sev": "deadly"
    },
    {
     "name": "Rising Pressure",
     "text": "Ura gagne 1 cumul toutes les 10 s (+5 % de dégâts et de réduction de dégâts par cumul). Casser sa barre de défiance retire des cumuls.",
     "sev": "major"
    },
    {
     "name": "Sulfuric Geyser (Eruption Vent)",
     "text": "Geyser sur un joueur qui inflige poison, Sulfuric Acid et Exposed autour de lui. Impossible à contrôler : posez un éclat dessus pour retirer sa carapace, puis détruisez-le.",
     "sev": "major"
    },
    {
     "name": "Titanspawn Geyser",
     "text": "Create Titanspawn Geyser : grand cercle puis saut qui fait apparaître un geyser (448 200 PV, défiance ~800) et un Elite Fumaroller. Contrôlez le geyser puis tuez l’ajout en cleave.",
     "sev": "major"
    },
    {
     "name": "Steam Prison",
     "text": "Anneau qui crée un mur circulaire autour d’un joueur, empêche de sortir et renvoie les projectiles : placez-le au centre du groupe.",
     "sev": "minor"
    },
    {
     "name": "Propel",
     "text": "Ura charge le joueur le plus éloigné et frappe fort à l’atterrissage : esquivez l’impact.",
     "sev": "major"
    },
    {
     "name": "Scalding Aura / Bloodstone Radiation",
     "text": "Aura brûlante près d’Ura et impulsion qui touche toute l’arène toutes les 3 s : pression de soins constante.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Porteurs d’éclats",
     "text": "Deux joueurs : dissipent les bulles de Pressure Blast et retirent la carapace des geysers sulfuriques ; alternez à cause de Bloodstone Saturation."
    },
    {
     "role": "Contrôle (CC)",
     "text": "Les soutiens cassent la défiance des Titanspawn Geysers (moindre perte de DPS) ; tout le monde participe sur la barre d’Ura."
    },
    {
     "role": "Soins",
     "text": "Gardez le groupe serré et soigné face à la radiation constante, avec stabilité et égide."
    }
   ],
   "calls": [
    {
     "k": "BULLE",
     "v": "Pressure Blast : porteur d’éclat, dissiper."
    },
    {
     "k": "CC",
     "v": "Barre d’Ura : casser pour retirer Rising Pressure."
    },
    {
     "k": "GEYSER",
     "v": "Contrôler le Titanspawn Geyser, puis cleave."
    },
    {
     "k": "ÉCLAT GEYSER",
     "v": "Poser un éclat sur le geyser sulfurique."
    },
    {
     "k": "RETURN",
     "v": "70 % : tourbillon, éclat prêt."
    },
    {
     "k": "PRISON",
     "v": "Steam Prison : au centre du groupe."
    }
   ],
   "brief": "Ura : 2 porteurs d’éclats qui alternent, dissiper les bulles, éclat sur les geysers sulfuriques, CC les Titanspawn Geysers et la barre d’Ura (Rising Pressure). Enrage 10:00.",
   "cm": "Mode défi légendaire « Godscream Ura ». Quitter l’arène applique une pluie acide, même à terre. À 1 %, l’armure d’Ura se brise et le chronomètre gagne du temps supplémentaire pour l’achever."
  },
  "en": {
   "summary": "Two players pick up the bloodstone shards in the centre to start the fight; they dispel bubbles and strip the crust from sulfuric geysers. Ura gains 1 Rising Pressure every 10 s: break her defiance bar regularly to remove stacks, CC the geysers and rotate carriers.",
   "phases": [
    {
     "name": "100% → 70%",
     "text": "Two players take the Bloodstone Shards to start. Ura uses Acid Spray, Propel (charge on the furthest player) and Pressure Blast; toxic geysers spawn (Sulfuric Froth)."
    },
    {
     "name": "70%: Return",
     "text": "A whirlpool pulls everyone to Ura and teleports her to the centre. Use a shard as planned or the squad goes down."
    },
    {
     "name": "70% → 40%",
     "text": "Propel is replaced by Create Titanspawn Geyser (geyser + Elite Fumaroller), Eruption Vent (sulfuric geyser on a player) and Steam Prison."
    },
    {
     "name": "40% → 0%",
     "text": "Final phase: mechanics intensify. Keep breaking the defiance bar to contain Rising Pressure. Enrage at 10:00."
    }
   ],
   "mechanics": [
    {
     "name": "Bloodstone Shards",
     "text": "Carriers get Deterrence and a dispel special action skill that drops the shard below them, then applies Bloodstone Saturation. Picking up a shard with Saturation hurts: rotate carriers.",
     "sev": "major"
    },
    {
     "name": "Pressure Blast",
     "text": "Orange circle on two players that traps them in a rising bubble. Shard carriers dispel the bubble.",
     "sev": "deadly"
    },
    {
     "name": "Rising Pressure",
     "text": "Ura gains 1 stack every 10 s (+5% damage and damage reduction per stack). Breaking her defiance bar removes stacks.",
     "sev": "major"
    },
    {
     "name": "Sulfuric Geyser (Eruption Vent)",
     "text": "Geyser on a player that inflicts poison, Sulfuric Acid and Exposed around it. Cannot be CC'd: drop a shard on it to strip its crust, then destroy it.",
     "sev": "major"
    },
    {
     "name": "Titanspawn Geyser",
     "text": "Create Titanspawn Geyser: large circle then a leap that spawns a geyser (448,200 HP, ~800 defiance) and an Elite Fumaroller. CC the geyser, then cleave the add.",
     "sev": "major"
    },
    {
     "name": "Steam Prison",
     "text": "Ring that creates a circular wall around a player, prevents escape and reflects projectiles: bring it to the centre of the squad.",
     "sev": "minor"
    },
    {
     "name": "Propel",
     "text": "Ura charges the furthest player and hits hard on landing: dodge the impact.",
     "sev": "major"
    },
    {
     "name": "Scalding Aura / Bloodstone Radiation",
     "text": "Scalding aura near Ura and an arena-wide pulse every 3 s: constant healing pressure.",
     "sev": "minor"
    }
   ],
   "roles": [
    {
     "role": "Shard carriers",
     "text": "Two players: dispel Pressure Blast bubbles and strip the crust from sulfuric geysers; rotate because of Bloodstone Saturation."
    },
    {
     "role": "Crowd control",
     "text": "Supports break the Titanspawn Geyser defiance bars (smaller DPS loss); everyone joins on Ura's bar."
    },
    {
     "role": "Healers",
     "text": "Keep the squad tight and topped up against constant radiation, with stability and aegis."
    }
   ],
   "calls": [
    {
     "k": "BUBBLE",
     "v": "Pressure Blast: shard carrier, dispel."
    },
    {
     "k": "CC",
     "v": "Ura's bar: break it to remove Rising Pressure."
    },
    {
     "k": "GEYSER",
     "v": "CC the Titanspawn Geyser, then cleave."
    },
    {
     "k": "SHARD GEYSER",
     "v": "Drop a shard on the sulfuric geyser."
    },
    {
     "k": "RETURN",
     "v": "70%: whirlpool, shard ready."
    },
    {
     "k": "PRISON",
     "v": "Steam Prison: to the centre of the squad."
    }
   ],
   "brief": "Ura: 2 rotating shard carriers, dispel bubbles, shard on sulfuric geysers, CC Titanspawn Geysers and Ura's bar (Rising Pressure). Enrage 10:00.",
   "cm": "Legendary challenge mode “Godscream Ura”. Leaving the arena applies an acid rain debuff, even while downed. At 1%, Ura's armor shatters and the timer gains extra time to finish her."
  },
  "wiki": "https://wiki.guildwars2.com/wiki/Ura,_the_Steamshrieker",
  "image": "https://wiki.guildwars2.com/images/0/05/Ura.jpg",
  "video": {
   "id": "zu2ps3YZtpE",
   "channel": "MuklukYoutube",
   "title": "Get To The Point"
  },
  "rev": "2026-10-02"
 }
};
