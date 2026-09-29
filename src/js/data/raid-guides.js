// Guides de boss de raid (END-06 à END-10) — données locales bilingues, versionnées.
// Contenu vérifié sur le Guild Wars 2 Wiki (source de chaque guide : champ « wiki ») ; illustrations : GW2 Wiki ;
// vidéos : chaîne YouTube « MuklukYoutube » (série Get To The Point), identifiants vérifiés le 2026-09-29.
// Lot 1 : ailes 1 à 4. Pour ajouter un boss : même forme, clé = id de /v2/raids.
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
 }
};
