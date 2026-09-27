// Guild Wars 1 — les 31 héros (BLD-04).
// Sources : GWiki (https://www.gwiki.fr/wiki/Héros) pour les noms et textes français,
// Guild Wars Wiki (https://wiki.guildwars.com/wiki/Hero et /wiki/Hero_armor) pour la liste à jour
// (héros ajoutés par Guild Wars Reforged) et les sources d'armures.
// prof : identifiant de profession (1 Guerrier … 10 Derviche) ; armor : groupe d'armures de prestige.

export const ARMOR_SETS = {
  sunspear: {
    name: { fr: 'Armure de Lancier d’élite', en: 'Elite Sunspear armor' },
    item: { fr: 'Armure des Lanciers volée', en: 'Stolen Sunspear Armor' },
    where: { fr: 'Mission défi de la Crique de Dajkah — Bahldasareh (avant-poste de la Crique de Dajkah)', en: 'Dajkah Inlet challenge mission — Bahldasareh (Dajkah Inlet outpost)' },
  },
  ancient: {
    name: { fr: 'Armure ancienne', en: 'Ancient armor' },
    item: { fr: 'Restes d’armure antique', en: 'Ancient Armor Remnant' },
    where: { fr: 'Mission défi des Ruines de Sahlahja — Johe (avant-poste des Ruines de Sahlahja)', en: 'Remains of Sahlahja challenge mission — Johe (Remains of Sahlahja outpost)' },
  },
  mysterious: {
    name: { fr: 'Armure mystérieuse', en: 'Mysterious armor' },
    item: { fr: 'Pièces d’armure mystérieuses', en: 'Mysterious Armor Piece' },
    where: { fr: 'Mission défi du Nexus de l’ombre — Mureh (avant-poste du Nexus de l’ombre)', en: 'The Shadow Nexus challenge mission — Mureh (The Shadow Nexus outpost)' },
  },
  primeval: {
    name: { fr: 'Armure primitive', en: 'Primeval armor' },
    item: { fr: 'Restes d’armure primitive', en: 'Primeval Armor Remnant' },
    where: { fr: 'Zone élite du Domaine de l’angoisse — Armurier des Soupirs (Porte de l’angoisse)', en: 'Domain of Anguish elite area — Armorsmith of Whispers (Gate of Anguish)' },
  },
  brotherhood: {
    name: { fr: 'Armure de la Confrérie', en: 'Brotherhood armor' },
    item: { fr: 'Étoffe de la confrérie', en: 'Cloth of the Brotherhood' },
    where: { fr: 'Mission défi de Glint — Maître armurier Kor (Chambre de transfert principale)', en: 'Glint’s Challenge mission — Master Armorer Kor (Central Transfer Chamber)' },
  },
  deldrimor: {
    name: { fr: 'Armure de Deldrimor', en: 'Deldrimor armor' },
    item: { fr: 'Restes d’armure de Deldrimor', en: 'Deldrimor Armor Remnant' },
    where: { fr: 'Coffre du donjon du Bagne des esclavagistes — Gunnar Massepoing (Campement de Gunnar)', en: 'Slavers’ Exile dungeon chest — Gunnar Poundfist (Gunnar’s Hold)' },
  },
};

// Modèles d'armure par famille de héros : [2e modèle, 3e modèle]
export const ARMOR_BY_GROUP = {
  sunspear: ['sunspear', 'primeval'],
  ancient: ['ancient', 'primeval'],
  mysterious: ['mysterious', 'primeval'],
  eotn: ['brotherhood', 'deldrimor'],
  none: [],
};

const q = (s) => `« ${s} »`;

export const HEROES = [
  // ------------------------------------------------ Nightfall
  { key: 'koss', fr: 'Koss', en: 'Koss', prof: 1, camp: 'nf', region: 'Istan', armor: 'sunspear',
    how: { fr: `Personnage d’Elona : rejoint le groupe au village de Chahbek (Kormir). Autres campagnes : quête ${q('Préparatifs de bataille')} (Maréchal de la flotte Bendro, Embarcadère du Soleil).`,
      en: 'Nightfall characters: Into Chahbek Village. Others: talk to Kormir during “Battle Preparations”.' } },
  { key: 'dunkoro', fr: 'Dunkoro', en: 'Dunkoro', prof: 3, camp: 'nf', region: 'Istan', armor: 'sunspear',
    how: { fr: `Personnage d’Elona : quête ${q('Entrer dans l’histoire')} après la première mission. Autres campagnes : ${q('Préparatifs de bataille')}.`,
      en: 'Nightfall characters: “Leaving a Legacy”. Others: “Battle Preparations”.' } },
  { key: 'melonni', fr: 'Melonni', en: 'Melonni', prof: 10, camp: 'nf', region: 'Istan', armor: 'sunspear',
    how: { fr: `Personnage d’Elona : quête ${q('Signes et présages')}. Autres campagnes : ${q('Préparatifs de bataille')}.`,
      en: 'Nightfall characters: “Signs and Portents”. Others: “Battle Preparations”.' } },
  { key: 'tahlkora', fr: 'Tahlkora', en: 'Tahlkora', prof: 3, camp: 'nf', region: 'Istan', armor: 'ancient',
    how: { fr: `Personnage d’Elona : quête ${q('Grande nouvelle, petit résultat')} (Châtelain Puuba). Autres campagnes : ${q('Préparatifs de bataille')}.`,
      en: 'Nightfall characters: “Big News, Small Package”. Others: “Battle Preparations”.' } },
  { key: 'jin', fr: 'Acolyte Jin', en: 'Acolyte Jin', prof: 2, camp: 'nf', region: 'Istan', armor: 'sunspear',
    how: { fr: `Après ${q('Élite zaishen')}, quête ${q('Élève Jin')} (Embarcadère du Soleil). Exclusive avec Sousuke ; l’autre s’obtient après la campagne (${q('S’assurer le soutien de Jin')}).`,
      en: '“Student Jin” (mutually exclusive with Sousuke); the other one via “Gain Jin” after the campaign.' } },
  { key: 'sousuke', fr: 'Acolyte Sousuke', en: 'Acolyte Sousuke', prof: 6, camp: 'nf', region: 'Istan', armor: 'sunspear',
    how: { fr: `Après ${q('Élite zaishen')}, quête ${q('Élève Sousuke')} (Embarcadère du Soleil). Exclusive avec Jin ; l’autre après la campagne (${q('S’assurer le soutien de Sousuke')}).`,
      en: '“Student Sousuke” (mutually exclusive with Jin); the other one via “Gain Sousuke” after the campaign.' } },
  { key: 'zhed', fr: 'Zhed Pattesombre', en: 'Zhed Shadowhoof', prof: 6, camp: 'nf', region: 'Kourna', armor: 'ancient',
    how: { fr: `Quête ${q('Chantage centaure')}.`, en: '“Centaur Blackmail”.' } },
  { key: 'margrid', fr: 'Margrid la sournoise', en: 'Margrid the Sly', prof: 2, camp: 'nf', region: 'Kourna', armor: 'ancient',
    how: { fr: `Quête ${q('Sans moi, pas de Kormir')} (exclusive avec le Maître des Soupirs). Sinon après la campagne : ${q('Obtenir la compagnie de Margrid')}.`,
      en: '“No Me, No Kormir” (mutually exclusive with Master of Whispers); otherwise “Gain Margrid” after the campaign.' } },
  { key: 'mow', fr: 'Maître des Soupirs', en: 'Master of Whispers', prof: 4, camp: 'nf', region: 'Kourna', armor: 'ancient',
    how: { fr: `Quête ${q('Tuer un démon')} (exclusive avec Margrid). Sinon après la campagne : ${q('S’assurer le soutien du Maître des Soupirs')}.`,
      en: '“To Kill a Demon” (mutually exclusive with Margrid); otherwise “Gain Master of Whispers” after the campaign.' } },
  { key: 'goren', fr: 'Goren', en: 'Goren', prof: 1, camp: 'nf', region: 'Vabbi', armor: 'mysterious',
    how: { fr: 'Après le Vestibule de Dasha ou le Bastion de Dzagonur : quête « Brains or Brawn » puis « Goren’s Stuff: Part 1 » (exclusif avec Norgu). Sinon après la campagne (« Gain Goren »).',
      en: 'Dasha Vestibule or Dzagonur Bastion → “Brains or Brawn” → “Goren’s Stuff: Part 1” (exclusive with Norgu); otherwise “Gain Goren”.' } },
  { key: 'norgu', fr: 'Norgu', en: 'Norgu', prof: 5, camp: 'nf', region: 'Vabbi', armor: 'mysterious',
    how: { fr: `Après « Brains or Brawn » : quête ${q('Le rôle d’une vie')} (exclusif avec Goren). Sinon après la campagne : ${q('S’assurer le soutien de Norgu')}.`,
      en: '“Brains or Brawn” → “The Role of a Lifetime” (exclusive with Goren); otherwise “Gain Norgu”.' } },
  { key: 'morgahn', fr: 'Général Morgahn', en: 'General Morgahn', prof: 9, camp: 'nf', region: 'Vabbi', armor: 'mysterious',
    how: { fr: 'À la fin de la mission coopérative de la Grand-cour de Sebelkeh.', en: 'Grand Court of Sebelkeh mission.' } },
  { key: 'razah', fr: 'Razah', en: 'Razah', prof: 8, camp: 'nf', region: { fr: 'Royaume du tourment', en: 'Realm of Torment' }, armor: 'ancient',
    how: { fr: `Après la fin de Nightfall : quête ${q('Trouver un sens')}. Razah peut changer de profession.`, en: 'After completing Nightfall: “Finding a Purpose”. Razah can change profession.' } },
  { key: 'zenmai', fr: 'Zenmai', en: 'Zenmai', prof: 7, camp: 'fnf', region: { fr: 'Cité de Kaineng', en: 'Kaineng City' }, armor: 'mysterious',
    how: { fr: `Quête ${q('Chasser Zenmai')} (Embarcadère du consulat). Nécessite Factions et Nightfall.`, en: '“Chasing Zenmai” (requires Factions and Nightfall).' } },
  { key: 'olias', fr: 'Olias', en: 'Olias', prof: 4, camp: 'pnf', region: { fr: 'Kryte', en: 'Kryta' }, armor: 'mysterious',
    how: { fr: `Quête ${q('Un pour tous, tous pour un')} (Dinja, Embarcadère du consulat ; se déroule depuis l’Arche du Lion). Nécessite Prophecies et Nightfall.`, en: '“All for One and One for Justice” (requires Prophecies and Nightfall).' } },
  // ------------------------------------------------ Eye of the North
  { key: 'ogden', fr: 'Ogden Guéripierre', en: 'Ogden Stonehealer', prof: 3, camp: 'eotn', region: { fr: 'Lointaines Cimefroides', en: 'Far Shiverpeaks' }, armor: 'eotn',
    how: { fr: `Dès l’arrivée à la Station boréale : quête ${q('Le début de la fin')}.`, en: '“The Beginning of the End”.' } },
  { key: 'vekk', fr: 'Vekk', en: 'Vekk', prof: 6, camp: 'eotn', region: { fr: 'Lointaines Cimefroides', en: 'Far Shiverpeaks' }, armor: 'eotn',
    how: { fr: `Dès l’arrivée à la Station boréale : quête ${q('Le début de la fin')}.`, en: '“The Beginning of the End”.' } },
  { key: 'gwen', fr: 'Gwen', en: 'Gwen', prof: 5, camp: 'eotn', region: { fr: 'Lointaines Cimefroides', en: 'Far Shiverpeaks' }, armor: 'eotn',
    how: { fr: `Après la première vision du Bassin de divination (Panthéon des Hauts Faits), quête ${q('Contre les Destructeurs')}.`, en: 'After watching The First Vision.' } },
  { key: 'jora', fr: 'Jora', en: 'Jora', prof: 1, camp: 'eotn', region: { fr: 'Lointaines Cimefroides', en: 'Far Shiverpeaks' }, armor: 'eotn',
    how: { fr: `Quête principale ${q('La malédiction de l’ours norn')}.`, en: '“Curse of the Nornbear”.' } },
  { key: 'xandra', fr: 'Xandra', en: 'Xandra', prof: 8, camp: 'eotn', region: { fr: 'Lointaines Cimefroides', en: 'Far Shiverpeaks' }, armor: 'eotn',
    how: { fr: 'En la battant (au hasard) au tournoi de combat norn, Campement de Gunnar.', en: 'Defeat her randomly during the Norn Fighting Tournament.' } },
  { key: 'kahmu', fr: 'Kahmu', en: 'Kahmu', prof: 10, camp: 'eotn', region: { fr: 'Lointaines Cimefroides', en: 'Far Shiverpeaks' }, armor: 'eotn',
    how: { fr: 'En le battant (au hasard) au tournoi de combat norn, Campement de Gunnar.', en: 'Defeat him randomly during the Norn Fighting Tournament.' } },
  { key: 'pyre', fr: 'Pyre Fiertir', en: 'Pyre Fierceshot', prof: 2, camp: 'eotn', region: { fr: 'Terres natales des Charr', en: 'Charr Homelands' }, armor: 'eotn',
    how: { fr: `Mission ${q('Frères d’armes')}.`, en: '“Warband of Brothers”.' } },
  { key: 'anton', fr: 'Anton', en: 'Anton', prof: 7, camp: 'eotn', region: { fr: 'Terres natales des Charr', en: 'Charr Homelands' }, armor: 'eotn',
    how: { fr: `Chaîne de quêtes de l’Avant-garde d’Ebon (« The Missing Vanguard » …) jusqu’à ${q('La Vengeance de l’Assassin')}.`, en: '“The Missing Vanguard” → … → “The Assassin’s Revenge”.' } },
  { key: 'hayda', fr: 'Hayda', en: 'Hayda', prof: 9, camp: 'eotn', region: { fr: 'Côte ternie', en: 'Tarnished Coast' }, armor: 'eotn',
    how: { fr: `Quête ${q('Donner une chance à la paix')} (Bartholos, Campement de Gadd ; Marais de la lumillule).`, en: '“Frogstomp” → “Give Peace a Chance”.' } },
  { key: 'livia', fr: 'Livia', en: 'Livia', prof: 4, camp: 'eotn', region: { fr: 'Côte ternie', en: 'Tarnished Coast' }, armor: 'eotn',
    how: { fr: `Quête principale ${q('À la recherche de la Pierre de Sang')}.`, en: '“Finding the Bloodstone”.' } },
  // ------------------------------------------------ Autres (Beyond, Reforged, M.O.X.)
  { key: 'keiran', fr: 'Keiran Thackeray', en: 'Keiran Thackeray', prof: 9, camp: 'peotn', region: { fr: 'Lointaines Cimefroides', en: 'Far Shiverpeaks' }, armor: 'none', noMonument: true,
    how: { fr: `Après « War in Kryta » et ${q('Les Cœurs du Nord')} (Prophecies + Eye of the North).`, en: 'Complete “War in Kryta” and “Hearts of the North”.' } },
  { key: 'miku', fr: 'Miku', en: 'Miku', prof: 7, camp: 'f', region: { fr: 'Cité de Kaineng', en: 'Kaineng City' }, armor: 'none', noMonument: true,
    how: { fr: `Terminer ${q('Vents du changement')} en mode normal (la confrontation finale).`, en: 'Complete Winds of Change (Normal Mode).' } },
  { key: 'zeiri', fr: 'Zei Ri', en: 'Zei Ri', prof: 8, camp: 'f', region: { fr: 'Cité de Kaineng', en: 'Kaineng City' }, armor: 'none', noMonument: true,
    how: { fr: `Terminer ${q('Vents du changement')} en mode difficile.`, en: 'Complete Winds of Change (Hard Mode).' } },
  { key: 'devona', fr: 'Devona', en: 'Devona', prof: 1, camp: 'p', region: { fr: 'Ascalon / Kryte', en: 'Ascalon / Kryta' }, armor: 'none', noMonument: true, reforged: true,
    how: { fr: `Mode Reforgé : quête ${q('Le Fléau en deçà')} (Ascalon d’avant la Fournaise, au bout d’une chaîne commençant par « Across the Wall ») ou ${q('La figure héroïque d’Ascalon')} (Arche du Lion).`,
      en: 'Reforged Mode: “The Scourge Beneath” (pre-Searing chain) or “The Hero From Ascalon” (Kryta).' } },
  { key: 'althea', fr: 'Fantôme d’Althéa', en: 'Ghost of Althea', prof: 5, camp: 'p', region: { fr: 'Ascalon', en: 'Ascalon' }, armor: 'none', noMonument: true, reforged: true,
    how: { fr: `Mode Reforgé : chaîne de quêtes ${q('La fille du duc')} → ${q('Les cendres d’Althéa')} → … → ${q('Le prix de la survie')} → « The Dreamer and the Zealot ».`,
      en: 'Reforged Mode: “The Duke’s Daughter” → “Althea’s Ashes” → … → “The Dreamer and the Zealot”.' } },
  { key: 'mox', fr: 'M.O.X.', en: 'M.O.X.', prof: 10, camp: 'pfn', region: { fr: 'Kryte, Cité de Kaineng ou Istan', en: 'Kryta, Kaineng City or Istan' }, armor: 'none',
    how: { fr: 'Posséder les 3 campagnes et être au moins niveau 10 : parler à M.O.X. dans la province de Kryte du Nord (sortie de l’Arche du Lion), sur le Chemin de Bukdek (Centre de Kaineng) ou dans les Plaines de Jarin (Kamadan).',
      en: 'Own all three campaigns (level 10+): talk to M.O.X. in North Kryta Province, Bukdek Byway or Plains of Jarin.' } },
];

export const CAMPAIGN_LABEL = {
  nf: { fr: 'Nightfall', en: 'Nightfall' },
  eotn: { fr: 'Eye of the North', en: 'Eye of the North' },
  fnf: { fr: 'Factions + Nightfall', en: 'Factions + Nightfall' },
  pnf: { fr: 'Prophecies + Nightfall', en: 'Prophecies + Nightfall' },
  peotn: { fr: 'Prophecies + Eye of the North', en: 'Prophecies + Eye of the North' },
  f: { fr: 'Factions (Beyond)', en: 'Factions (Beyond)' },
  p: { fr: 'Prophecies (Reforged)', en: 'Prophecies (Reforged)' },
  pfn: { fr: 'Prophecies + Factions + Nightfall', en: 'Prophecies + Factions + Nightfall' },
};
