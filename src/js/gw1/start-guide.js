// v0.41 — Guild Wars 1 : « Guide du débutant » de l'onglet Bien démarrer, bilingue.
// Chiffres vérifiés sur le Guild Wars Wiki (Rune, Insignia, Attribute point, Requirement, Rarity, Elite skill,
// Signet of Capture, Vault box, Gold, Backpack, Belt Pouch, Bag, Equipment Pack, Sword Pommel, Sword Hilt,
// Inscription, Weapon upgrade, Death Penalty, Hard mode, Salvage/Identification Kit, Max armor).
// Illustrations : icônes de compétences et de professions embarquées (assets/gw1), icônes d'objets du
// Guild Wars Wiki officiel (© ArenaNet), affichées en ligne.

const W = 'https://wiki.guildwars.com/images/';
const SK = (id) => `assets/gw1/skills/${id}.webp`;
const PR = (k) => `assets/gw1/professions/${k}.webp`;
const UI = (k) => `assets/gw1/ui/${k}.png`;
const I = {
  runeMin: `${W}f/fb/Rune_All_Minor.png`, runeMaj: `${W}f/f6/Rune_All_Major.png`, runeSup: `${W}9/9e/Rune_All_Sup.png`,
  runeWar: `${W}3/31/Rune_Warrior_Sup.png`, runeMes: `${W}0/08/Rune_Mesmer_Sup.png`, insignia: `${W}b/b7/Survivor_Insignia.png`,
  pommel: `${W}f/f7/Sword_Pommel.png`, hilt: `${W}8/8e/Sword_Hilt.png`, axeGrip: `${W}6/66/Axe_Grip.png`, bowGrip: `${W}c/c4/Bow_Grip.png`,
  staffHead: `${W}0/0b/Staff_Head.png`, staffWrap: `${W}b/b4/Staff_Wrapping.png`, shieldHandle: `${W}5/53/Shield_Handle.png`, inscription: `${W}2/22/Inscription_weapons.png`,
  idKit: `${W}4/4b/Identification_Kit.png`, salvage: `${W}3/38/Salvage_Kit.png`, expert: `${W}5/50/Expert_Salvage_Kit.png`, superior: `${W}d/d8/Superior_Salvage_Kit.png`,
  backpack: `${W}b/b1/Backpack.png`, belt: `${W}0/00/Belt_Pouch.png`, bag: `${W}d/d4/Bag.png`, equip: `${W}e/ec/Light_Equipment_Pack.png`,
  vault: `${W}4/4d/Items_vault_box.jpg`, vaultMat: `${W}e/e6/Materials_vault_box.jpg`, gold: `${W}1/10/Gold.png`, plat: `${W}a/ac/Platinum.png`,
  tome: `${W}d/d0/Warrior_Tome.png`, eliteTome: `${W}2/2a/Elite_Warrior_Tome.png`, capture: SK(3),
  dp: `${W}6/64/Death_Penalty.jpg`, morale: `${W}3/35/Morale_Boost.jpg`, hardmode: `${W}7/71/HardModePartyPanel.jpg`, ecto: `${W}9/9b/Glob_of_Ectoplasm.png`, iron: `${W}0/0a/Iron_Ingot.png`,
  req: `${W}6/69/Req7Shield.jpg`, heroes: `${W}e/e4/Hero_Commander.png`,
};

const t = (fr, en) => ({ fr, en });

export const CHAPTERS = [
  // ------------------------------------------------------------------ 1. Professions
  {
    id: 'professions', icon: PR('warrior'), title: t('Les professions', 'Professions'),
    intro: t('Guild Wars compte dix professions. Vous en choisissez une à la création (la profession principale), puis une seconde au début de l’aventure. Seule la profession principale donne accès à sa caractéristique « maîtresse » et à son armure.',
      'Guild Wars has ten professions. You pick one when creating your character (primary profession), then a second one early in the adventure. Only the primary profession gives its signature attribute and its armor.'),
    blocks: [
      { type: 'profs', items: [
        { k: 'warrior', name: t('Guerrier', 'Warrior'), role: t('Combattant au corps à corps, encaisse les coups (hache, épée, marteau + bouclier).', 'Melee fighter who takes the hits (axe, sword, hammer + shield).'), attr: t('Force', 'Strength'), armor: 80, skills: [346, 381] },
        { k: 'ranger', name: t('Rôdeur', 'Ranger'), role: t('Archer, pièges et familier ; très autonome.', 'Archer with traps and a pet; very self-sufficient.'), attr: t('Expertise', 'Expertise'), armor: 70, skills: [446, 395] },
        { k: 'monk', name: t('Moine', 'Monk'), role: t('Soigne et protège le groupe : indispensable en équipe.', 'Heals and protects the party: essential in a team.'), attr: t('Faveur divine', 'Divine Favor'), armor: 60, skills: [288, 282] },
        { k: 'necromancer', name: t('Nécromant', 'Necromancer'), role: t('Maléfices, serviteurs morts-vivants, magie du sang.', 'Hexes, undead minions, blood magic.'), attr: t('Moisson des âmes', 'Soul Reaping'), armor: 60, skills: [83, 121] },
        { k: 'mesmer', name: t('Envoûteur', 'Mesmer'), role: t('Interrompt, vole l’énergie, punit les lanceurs de sorts.', 'Interrupts, drains energy, punishes spellcasters.'), attr: t('Incantation rapide', 'Fast Casting'), armor: 60, skills: [57, 39] },
        { k: 'elementalist', name: t('Élémentaliste', 'Elementalist'), role: t('Gros dégâts de zone : feu, eau, air, terre.', 'Big area damage: fire, water, air, earth.'), attr: t('Conservation d’énergie', 'Energy Storage'), armor: 60, skills: [186, 884] },
        { k: 'assassin', name: t('Assassin', 'Assassin'), role: t('Enchaînements rapides aux dagues, téléportations.', 'Fast dagger combos, shadow steps.'), attr: t('Attaques critiques', 'Critical Strikes'), armor: 70, skills: [775, 1652], camp: 'Factions' },
        { k: 'ritualist', name: t('Ritualiste', 'Ritualist'), role: t('Invoque des esprits, soutien et dégâts.', 'Summons spirits, support and damage.'), attr: t('Puissance de l’Invocation', 'Spawning Power'), armor: 60, skills: [910, 1217], camp: 'Factions' },
        { k: 'paragon', name: t('Parangon', 'Paragon'), role: t('Chef de guerre : cris et chants pour tout le groupe, javelot.', 'Warleader: shouts and chants for the whole party, spear.'), attr: t('Charisme', 'Leadership'), armor: 80, skills: [1774, 1773], camp: 'Nightfall' },
        { k: 'dervish', name: t('Derviche', 'Dervish'), role: t('Faux et enchantements, frappe plusieurs ennemis.', 'Scythe and enchantments, hits several foes.'), attr: t('Mysticisme', 'Mysticism'), armor: 70, skills: [1484, 1759], camp: 'Nightfall' },
      ] },
      { type: 'tip', text: t('Pour débuter en solo avec des héros, le Rôdeur, le Guerrier et le Derviche pardonnent beaucoup ; le Moine est très recherché en groupe.',
        'To start solo with heroes, Ranger, Warrior and Dervish are forgiving; Monks are always wanted in groups.') },
      { type: 'links', items: [{ route: 'gw1-skills', label: t('Voir toutes les compétences dans le Grimoire', 'Browse every skill in the Grimoire') }] },
    ],
  },

  // ------------------------------------------------------------------ 2. Builds
  {
    id: 'builds', icon: UI('energy'), title: t('Le principe du build', 'How builds work'),
    intro: t('Un build, c’est la combinaison de vos deux professions, de vos 8 compétences et de la répartition de vos points de caractéristique. On le change librement en ville ou en avant-poste.',
      'A build is the combination of your two professions, your 8 skills and how you spend your attribute points. You can change it freely in towns and outposts.'),
    blocks: [
      { type: 'cards', items: [
        { img: SK(1), title: t('8 compétences', '8 skills'), text: t('Votre barre contient 8 emplacements, dont une seule compétence d’élite (cadre doré). Les compétences viennent de vos deux professions.', 'Your bar has 8 slots, with at most one elite skill (gold frame). Skills come from both your professions.') },
        { img: UI('energy'), title: t('Énergie', 'Energy'), text: t('La plupart des sorts coûtent de l’énergie, qui se régénère avec le temps.', 'Most spells cost energy, which regenerates over time.') },
        { img: UI('adrenaline'), title: t('Adrénaline', 'Adrenaline'), text: t('Les attaques des guerriers, parangons… se chargent en frappant au lieu de coûter de l’énergie.', 'Warrior, paragon… attacks charge up by hitting instead of costing energy.') },
        { img: UI('activation'), title: t('Temps d’incantation', 'Activation time'), text: t('Durée pendant laquelle la compétence se lance (peut être interrompue).', 'How long the skill takes to use (it can be interrupted).') },
        { img: UI('recharge'), title: t('Recharge', 'Recharge'), text: t('Délai avant de pouvoir la réutiliser.', 'Delay before you can use it again.') },
        { img: UI('upkeep'), title: t('Entretien', 'Upkeep'), text: t('Certains enchantements réduisent votre régénération d’énergie tant qu’ils sont maintenus.', 'Some enchantments lower your energy regeneration while you maintain them.') },
      ] },
      { type: 'list', title: t('Les points de caractéristique', 'Attribute points'), items: [
        t('Au niveau 20 : 170 points, plus 30 grâce à deux quêtes de caractéristique par campagne, soit <b>200 points</b>.', 'At level 20: 170 points, plus 30 from two attribute quests per campaign: <b>200 points</b>.'),
        t('Monter une caractéristique au rang 12 (le maximum avec des points) coûte 97 points : on en pousse en général une à 12 et une deuxième autour de 10.', 'Raising an attribute to rank 12 (the maximum with points) costs 97: typically one at 12 and a second around 10.'),
        t('Au-delà de 12 : +1 avec un casque, +1 à +3 avec une rune (voir le chapitre Runes). Maximum courant : 12 + 1 + 3 = <b>16</b>.', 'Beyond 12: +1 from headgear, +1 to +3 from a rune (see Runes). Usual maximum: 12 + 1 + 3 = <b>16</b>.'),
        t('Points redistribuables gratuitement en ville ou en avant-poste ; en zone de combat on peut seulement dépenser les points libres.', 'Points can be reassigned for free in towns and outposts; in combat areas you can only spend unused points.'),
      ] },
      { type: 'tip', text: t('Un build se partage avec un « code de modèle » (template code) : collez-le dans l’onglet Builds pour l’afficher et l’enregistrer, ou partez d’un build éprouvé de PvXwiki.', 'Builds are shared as a template code: paste it in the Builds tab to view and save it, or start from a proven PvXwiki build.') },
      { type: 'links', items: [{ route: 'gw1-builds', label: t('Ouvrir l’onglet Builds', 'Open the Builds tab') }] },
    ],
  },

  // ------------------------------------------------------------------ 3. Elites
  {
    id: 'elites', icon: I.capture, title: t('Les compétences d’élite', 'Elite skills'),
    intro: t('Les compétences d’élite sont les plus puissantes du jeu ; un build est souvent construit autour de l’une d’elles. Une seule par barre.',
      'Elite skills are the strongest in the game; builds are often built around one. Only one per bar.'),
    blocks: [
      { type: 'cards', items: [
        { img: I.capture, title: t('Sceau de capture', 'Signet of Capture'), text: t('Achetez-le chez un entraîneur de compétences. Tuez un boss (monstre entouré d’une aura colorée) qui utilise l’élite voulue, puis activez le sceau près de son corps : il est remplacé définitivement par la compétence.', 'Buy it from a skill trainer. Kill a boss (monster with a coloured aura) that uses the elite you want, then use the signet near its body: it is permanently replaced by that skill.') },
        { img: SK(381), title: t('Profession du boss', 'Boss profession'), text: t('On ne capture que les compétences de ses propres professions (principale ou secondaire). La couleur de l’aura du boss indique sa profession.', 'You can only capture skills of your own professions (primary or secondary). The aura colour shows the boss’s profession.') },
        { img: I.eliteTome, title: t('Tomes d’élite', 'Elite tomes'), text: t('Lâchés par les boss en mode difficile et dans les zones d’élite : ils apprennent une élite déjà débloquée sur le compte (pratique pour les héros).', 'Dropped by hard mode bosses and in elite areas: they teach an elite already unlocked on the account (handy for heroes).') },
        { img: I.tome, title: t('Prêtres de Balthazar', 'Priests of Balthazar'), text: t('Débloquent aussi des compétences pour le compte avec la faveur de Balthazar (surtout utile pour le JcJ et les héros).', 'Also unlock skills for the account with Balthazar faction (mostly useful for PvP and heroes).') },
      ] },
      { type: 'tip', text: t('La carte de l’application affiche les boss et leur élite : activez le calque « Boss d’élite ».', 'The app map shows bosses and their elite: turn on the “Elite bosses” layer.') },
      { type: 'links', items: [{ route: 'gw1-map', label: t('Trouver un boss sur la carte', 'Find a boss on the map') }] },
    ],
  },

  // ------------------------------------------------------------------ 4. Armor
  {
    id: 'armor', icon: I.insignia, title: t('Le système d’armure', 'Armor'),
    intro: t('Une armure complète compte 5 pièces (tête, torse, mains, jambes, pieds). Chaque coup frappe une partie du corps : c’est la pièce touchée qui protège.',
      'A full set has 5 pieces (head, chest, hands, legs, feet). Each hit strikes one body part: that piece is what protects you.'),
    blocks: [
      { type: 'table', head: [t('Profession', 'Profession'), t('Armure maximale', 'Max armor')], rows: [
        [t('Guerrier, Parangon', 'Warrior, Paragon'), '80'],
        [t('Rôdeur, Assassin, Derviche', 'Ranger, Assassin, Dervish'), '70'],
        [t('Moine, Nécromant, Envoûteur, Élémentaliste, Ritualiste', 'Monk, Necromancer, Mesmer, Elementalist, Ritualist'), '60'],
      ] },
      { type: 'list', items: [
        t('Tous les armuriers d’armure maximale donnent la même protection : les armures chères (« de prestige ») ne changent que l’apparence.', 'All max-armor crafters give the same protection: expensive “prestige” armor only changes the look.'),
        t('40 points d’armure en plus divisent par deux les dégâts reçus.', 'Every 40 extra armor points halves the damage you take.'),
        t('Le casque donne en plus +1 à une caractéristique de votre profession principale.', 'Headgear also gives +1 to an attribute of your primary profession.'),
        t('Chaque pièce accepte un <b>insigne</b> (préfixe) et une <b>rune</b> (suffixe).', 'Each piece takes an <b>insignia</b> (prefix) and a <b>rune</b> (suffix).'),
      ] },
      { type: 'cards', items: [
        { img: I.insignia, title: t('Insignes', 'Insignias'), text: t('Bonus de l’armure elle-même. Ex. : Survivant (santé +15 sur le torse, +10 jambes, +5 ailleurs), Rayonnement (énergie), Robuste (+10 contre les dégâts physiques). Certains sont propres à une profession.', 'Bonus on the armor itself. E.g. Survivor (health +15 on chest, +10 legs, +5 others), Radiant (energy), Stalwart (+10 vs physical). Some are profession-specific.') },
      ] },
    ],
  },

  // ------------------------------------------------------------------ 5. Runes
  {
    id: 'runes', icon: I.runeSup, title: t('Les runes (bonus et malus)', 'Runes (bonus and drawback)'),
    intro: t('Les runes se placent sur l’armure. Celles d’une profession augmentent une caractéristique ; les plus fortes réduisent votre santé maximale en contrepartie.',
      'Runes go on armor. Profession runes raise an attribute; the strongest ones lower your maximum health in return.'),
    blocks: [
      { type: 'table', head: [t('Rune de caractéristique', 'Attribute rune'), t('Bonus', 'Bonus'), t('Malus', 'Drawback')], rows: [
        [{ img: I.runeMin, text: t('Mineure (bleue)', 'Minor (blue)') }, '+1', '—'],
        [{ img: I.runeMaj, text: t('Majeure (violette)', 'Major (purple)') }, '+2', t('santé −35', 'health −35')],
        [{ img: I.runeSup, text: t('Supérieure (dorée)', 'Superior (gold)') }, '+3', t('santé −75', 'health −75')],
      ] },
      { type: 'list', items: [
        t('Les bonus d’une même caractéristique <b>ne se cumulent pas</b> : seul le plus fort compte… mais les malus, eux, s’additionnent. Une seule rune par caractéristique !', 'Bonuses for the same attribute <b>do not stack</b>: only the highest counts… but drawbacks do add up. One rune per attribute!'),
        t('On ne peut poser que des runes de sa profession principale (celles de l’armure qu’on porte).', 'You can only use runes of your primary profession (the armor you wear).'),
        t('Runes pour tous : Vigueur (santé +30 / +41 / +50, non cumulable), de la vie (santé +10, cumulable), d’affinité (énergie +2, cumulable) ; et pour le guerrier, Absorption (dégâts physiques −1 à −3).', 'Runes for everyone: Vigor (health +30 / +41 / +50, non-stacking), Vitae (health +10, stacks), Attunement (energy +2, stacks), Absorption for warriors (physical damage −1 to −3).'),
        t('Où les trouver : en récupérant l’armure des monstres (objets de récupération) ou chez un marchand de runes.', 'Where to get them: by salvaging monster armor drops (salvage items) or from a Rune Trader.'),
      ] },
      { type: 'tip', text: t('Montage classique : une rune supérieure dans votre caractéristique principale, des mineures ailleurs, une Vigueur supérieure et des insignes Survivant ou adaptés à votre rôle.', 'Classic setup: one superior rune in your main attribute, minors elsewhere, a Superior Vigor and Survivor or role-specific insignias.') },
    ],
  },

  // ------------------------------------------------------------------ 6. Rarity
  {
    id: 'rarity', icon: I.idKit, title: t('La rareté des armes', 'Weapon rarity'),
    intro: t('La couleur du nom d’un objet indique sa rareté, donc surtout ses améliorations et sa valeur.', 'The colour of an item’s name shows its rarity, mostly meaning its upgrades and value.'),
    blocks: [
      { type: 'rarity', items: [
        { c: '#e8e8e8', name: t('Blanc — commun', 'White — common'), text: t('Sans amélioration.', 'No upgrades.') },
        { c: '#79b6ff', name: t('Bleu — magique', 'Blue — magical'), text: t('Améliorations modestes.', 'Low-range upgrades.') },
        { c: '#b67cff', name: t('Violet — peu commun', 'Purple — uncommon'), text: t('Améliorations moyennes.', 'Mid-range upgrades.') },
        { c: '#f2c14e', name: t('Or — rare', 'Gold — rare'), text: t('Améliorations maximales ou presque ; à identifier avant usage.', 'Max or near-max upgrades; needs identifying.') },
        { c: '#52d273', name: t('Vert — unique', 'Green — unique'), text: t('Objet fixe et parfait (boss, coffres de donjon, collectionneurs), non modifiable.', 'Fixed, perfect item (bosses, dungeon chests, collectors), cannot be upgraded.') },
      ] },
      { type: 'list', items: [
        t('Les dégâts de base ne dépendent pas de la couleur : une arme blanche « max » tape aussi fort qu’une dorée. Les armes max de collectionneur sont une excellente affaire pour débuter.', 'Base damage does not depend on colour: a “max” white weapon hits as hard as a gold one. Max collector weapons are a great deal early on.'),
        t('Les objets or doivent être identifiés (kit d’identification) pour révéler leurs bonus et être améliorés ou récupérés.', 'Gold items must be identified (Identification Kit) to reveal bonuses and be upgraded or salvaged.'),
      ] },
      { type: 'cards', items: [
        { img: I.idKit, title: t('Kit d’identification', 'Identification Kit'), text: t('Révèle les propriétés d’un objet. 100 or les 25 utilisations chez un marchand.', 'Reveals an item’s properties. 100 gold for 25 uses at a merchant.') },
      ] },
    ],
  },

  // ------------------------------------------------------------------ 7. Requirement
  {
    id: 'req', icon: I.req, title: t('Le niveau requis sur les armes', 'Weapon requirements'),
    intro: t('Les armes, boucliers et focus indiquent une exigence, par exemple « Requiert 9 en Maîtrise de l’épée ».', 'Weapons, shields and focus items show a requirement, e.g. “Requires 9 Swordsmanship”.'),
    blocks: [
      { type: 'figure', img: I.req, caption: t('Exemple d’infobulle : un bouclier « Requiert 7 ».', 'Tooltip example: a shield “Requires 7”.') },
      { type: 'list', items: [
        t('Si votre rang dans la caractéristique est <b>inférieur</b> à l’exigence, les statistiques de base chutent : environ <b>deux tiers de dégâts en moins</b> pour une arme, 8 d’armure pour un bouclier, énergie réduite pour un focus.', 'If your rank in the attribute is <b>below</b> the requirement, base stats drop: about <b>two thirds less damage</b> for a weapon, 8 armor for a shield, reduced energy for a focus.'),
        t('Les bonus des améliorations (poignée, pommeau, inscription…) restent, eux, toujours actifs.', 'Upgrade bonuses (hilt, pommel, inscription…) still always apply.'),
        t('Une exigence de 9 est la norme pour une arme au maximum ; 8 ou moins sur une arme max est rare et recherché.', 'Requirement 9 is standard for a max weapon; 8 or lower on a max weapon is rare and sought after.'),
        t('Choisissez une arme dont la caractéristique est celle que vous montez dans votre build.', 'Pick a weapon whose attribute is one you raise in your build.'),
      ] },
    ],
  },

  // ------------------------------------------------------------------ 8. Storage
  {
    id: 'storage', icon: I.bag, title: t('L’espace de stockage', 'Storage'),
    intro: t('Chaque personnage a son inventaire, et tous partagent un coffre Xunlai.', 'Each character has an inventory, and all of them share a Xunlai vault.'),
    blocks: [
      { type: 'cards', items: [
        { img: I.backpack, title: t('Sac à dos', 'Backpack'), text: t('20 emplacements, fixe.', '20 slots, always there.') },
        { img: I.belt, title: t('Bourse de ceinture', 'Belt Pouch'), text: t('5 emplacements (10 avec une rune de « Belt Holding »).', '5 slots (10 with a Rune of Belt Holding).') },
        { img: I.bag, title: t('Sacs', 'Bags'), text: t('Jusqu’à 2 sacs de 5 emplacements (100 or chez un marchand), 10 ou 15 avec des runes de « Holding ».', 'Up to 2 bags of 5 slots (100 gold from a merchant), 10 or 15 with Runes of Holding.') },
        { img: I.equip, title: t('Sac d’équipement', 'Equipment Pack'), text: t('5 à 20 emplacements réservés aux armes, armures et costumes.', '5 to 20 slots for weapons, armor and costumes only.') },
        { img: I.vault, title: t('Coffre Xunlai', 'Xunlai vault'), text: t('Partagé par tous vos personnages, accessible par les agents et coffres Xunlai des villes et avant-postes (pas avant la Fournaise). Ouverture : 50 or. 4 onglets de 25 emplacements au départ.', 'Shared by all your characters, reached through Xunlai agents and chests in towns and outposts (not in pre-Searing). Opening: 50 gold. 4 panes of 25 slots to start.') },
        { img: I.vaultMat, title: t('Onglet des matériaux', 'Materials tab'), text: t('Pour 50 or de plus : une pile de 250 de chaque matériau, sans prendre d’emplacement.', 'For 50 more gold: one stack of 250 of each material, without using slots.') },
        { img: I.plat, title: t('Argent', 'Money'), text: t('1 platine = 1 000 or. Un personnage porte au plus 100 platine, le coffre en garde 1 000.', '1 platinum = 1,000 gold. A character carries up to 100 platinum, the vault holds 1,000.') },
      ] },
      { type: 'tip', text: t('Vendez ou récupérez régulièrement les objets blancs et bleus : l’inventaire se remplit vite en exploration.', 'Sell or salvage white and blue items often: your inventory fills up fast while exploring.') },
    ],
  },

  // ------------------------------------------------------------------ 9. Weapon upgrades
  {
    id: 'upgrades', icon: I.pommel, title: t('Les améliorations d’armes', 'Weapon upgrades'),
    intro: t('Une arme peut recevoir un préfixe (poignée, tête de bâton, corde…), un suffixe (pommeau, prise, emballage…) et, pour les armes de Nightfall et Eye of the North, une inscription.',
      'A weapon can take a prefix (hilt, staff head, string…), a suffix (pommel, grip, wrapping…) and, on Nightfall and Eye of the North weapons, an inscription.'),
    blocks: [
      { type: 'cards', items: [
        { img: I.pommel, title: t('Pommeau (suffixe)', 'Pommel (suffix)'), text: t('« de Courage » : santé +20 à +30 · « d’Enchantement » : enchantements 10 à 20 % plus longs · « de Refuge » : armure +4 à +7 contre les dégâts physiques.', '“of Fortitude”: health +20 to +30 · “of Enchanting”: enchantments last 10–20% longer · “of Shelter”: armor +4 to +7 vs physical.') },
        { img: I.hilt, title: t('Poignée (préfixe)', 'Hilt (prefix)'), text: t('« de fureur » : chance de doubler l’adrénaline · « de fractionnement » : pénétration d’armure 20 % · « vampirique » : vol de vie mais régénération de santé −1 · « de zèle » : énergie à chaque coup mais régénération d’énergie −1.', '“Furious”: chance of double adrenaline · “Sundering”: 20% armor penetration · “Vampiric”: life steal but −1 regeneration · “Zealous”: energy on hit but −1 energy regeneration.') },
        { img: I.inscription, title: t('Inscriptions', 'Inscriptions'), text: t('Devises gravées sur l’arme, le focus ou le bouclier (dégâts +15 % sous condition, énergie, réduction de recharge…).', 'Mottos inscribed on weapons, focus items or shields (+15% damage under a condition, energy, recharge reduction…).') },
        { img: I.staffWrap, title: t('Autres armes', 'Other weapons'), text: t('Même principe pour chaque type : poignée de hache, corde et poignée d’arc, tête et gaine de bâton, poignée de bouclier…', 'Same idea for every type: axe grip, bow string and grip, staff head and wrapping, shield handle…') },
      ] },
      { type: 'cards', items: [
        { img: I.expert, title: t('Kit de récupération expert', 'Expert Salvage Kit'), text: t('Extrait une amélioration d’un objet identifié (l’objet est détruit). Le kit de base ne donne que des matériaux.', 'Extracts an upgrade from an identified item (the item is destroyed). The basic kit only gives materials.') },
        { img: I.superior, title: t('Kit supérieur', 'Superior Salvage Kit'), text: t('Idem, avec plus de chances d’obtenir des matériaux rares.', 'Same, with better odds of rare materials.') },
      ] },
      { type: 'tip', text: t('Un bon réflexe : pommeau ou gaine « de Courage » (+30 santé) et une amélioration adaptée à votre build ; en lanceur de sorts, un bâton ou une baguette + focus « Requiert 9 » dans votre caractéristique.', 'Good habit: a “of Fortitude” pommel/wrapping (+30 health) and an upgrade suited to your build; for casters, a staff or wand + focus “Requires 9” in your attribute.') },
    ],
  },

  // ------------------------------------------------------------------ 10. Also useful
  {
    id: 'misc', icon: I.dp, title: t('Aussi utile', 'Also useful'),
    intro: t('Quelques mécaniques qui surprennent souvent les nouveaux joueurs.', 'A few mechanics that often surprise new players.'),
    blocks: [
      { type: 'cards', items: [
        { img: I.dp, title: t('Malus de mort', 'Death Penalty'), text: t('Chaque mort retire 15 % de santé et d’énergie maximales, jusqu’à −60 %. Il s’efface en gagnant de l’expérience, avec un bonus de moral, ou en retournant en ville.', 'Each death removes 15% of max health and energy, up to −60%. It fades as you earn experience, with a morale boost, or by returning to town.') },
        { img: I.morale, title: t('Bonus de moral', 'Morale Boost'), text: t('Gagné en réussissant certains objectifs ou avec des consommables ; il compense le malus de mort (jusqu’à +10 %).', 'Earned from some objectives or consumables; it offsets the Death Penalty (up to +10%).') },
        { img: I.heroes, title: t('Héros ou hommes de main', 'Heroes or henchmen'), text: t('Les hommes de main sont des alliés fixes ; les héros se règlent (compétences, équipement, comportement). Avec 7 héros, on joue presque tout le jeu seul.', 'Henchmen are fixed allies; heroes are customizable (skills, gear, behaviour). With 7 heroes you can play almost the whole game solo.'), route: 'gw1-heroes' },
        { img: I.hardmode, title: t('Mode difficile', 'Hard mode'), text: t('Débloqué pour une campagne quand un personnage la termine : ennemis plus forts, meilleures récompenses, titres dédiés.', 'Unlocked for a campaign when a character completes it: stronger foes, better rewards, dedicated titles.') },
        { img: I.ecto, title: t('Commerce et matériaux', 'Trading and materials'), text: t('Les marchands de matériaux achètent et vendent les matériaux ; les échanges entre joueurs se font surtout à Kamadan.', 'Material traders buy and sell materials; player trading mostly happens in Kamadan.'), route: 'gw1-trade' },
        { img: I.salvage, title: t('Kits', 'Kits'), text: t('Gardez toujours un kit d’identification et un kit de récupération sur vous : ce sont les outils de base du joueur.', 'Always carry an Identification Kit and a Salvage Kit: they are every player’s basic tools.') },
      ] },
    ],
  },

  // ------------------------------------------------------------------ 11. Nouveautés de Reforged (août à novembre 2026)
  {
    id: 'news2026', icon: SK(1500), title: t('Quoi de neuf dans Reforged', 'What’s new in Reforged'),
    intro: t('Les changements du jeu depuis la fin de l’été 2026, d’après les notes de mise à jour officielles (Guild Wars Wiki).', 'Game changes since late summer 2026, from the official update notes (Guild Wars Wiki).'),
    blocks: [
      { type: 'cards', items: [
        { img: I.gold, title: t('Le Purveyor (26 août)', 'The Purveyor (Aug 26)'), text: t('Nouveau marchand bonus à Ascalon, l’Arche du Lion, le centre de Kaineng, Kamadan et au Grand temple de Balthazar. Il achète et vend des objets courants et donne accès aux améliorations de compte de la boutique. Avec la « Purveyor’s Bell » (boutique), on l’appelle dans n’importe quelle zone explorable, sauf s’il y a des ennemis proches, et il garde une pièce Reforged par jour, jusqu’à trois jours.', 'New bonus merchant in Ascalon City, Lion’s Arch, Kaineng Center, Kamadan and the Great Temple of Balthazar. Buys and sells common items and gives access to the store’s account upgrades. With the Purveyor’s Bell (store), you can summon him in any explorable area, unless enemies are nearby, and he holds one Reforged Coin per day, for up to three days.') },
        { img: SK(1500), title: t('Grand équilibrage (26 août)', 'Big balance update (Aug 26)'), text: t('Plus de 150 compétences modifiées dans les dix professions, pour élargir les builds viables en JcE. Le Grimoire et les infobulles de l’appli en tiennent compte (ex. : Manteau de mirage, Frénésie passée en Force, Ruée en Arts des ombres, Maelström moins cher). Nouvelle compétence d’élémentaliste : « Soul Ignition » (Conservation d’énergie, JcE ; nom français pas encore connu), auprès de Dakk, Zenaida ou Zendeht.', 'Over 150 skills changed across all ten professions to widen viable PvE builds. The app’s Grimoire and tooltips include them (e.g. Mirage Cloak, Frenzy moved to Strength, Dash to Shadow Arts, cheaper Maelstrom). New Elementalist skill: Soul Ignition (Energy Storage, PvE), from Dakk, Zenaida or Zendeht.') },
        { img: 'assets/gw1/nav/map.webp', title: t('Titres de cartographe', 'Cartographer titles'), text: t('Le pourcentage d’exploration tient maintenant compte des parcelles de carte presque impossibles à révéler : finir Tyrie, Cantha et Elona demande moins d’acharnement le long des bords.', 'Exploration now accounts for map tiles that were nearly impossible to uncover: completing Tyria, Cantha and Elona needs less edge-hugging.') },
        { img: I.idKit, title: t('Confort de compte', 'Account comfort'), text: t('La boutique propose des kits d’identification et de récupération infinis, deux emplacements de personnage avec deux onglets Xunlai, et (30 septembre) une « Infinite Stalker’s Ration » et une « Infinite Bird’s Eye Compass ». Tout reste facultatif : les versions en jeu existent toujours.', 'The store sells infinite identification and salvage kits, two character slots with two Xunlai panes, and (September 30) an infinite Stalker’s Ration and Bird’s Eye Compass. All optional: the in-game versions still exist.') },
        { img: I.heroes, title: t('Manette et mobile', 'Controller and mobile'), text: t('Le ciblage automatique privilégie les ennemis proches et les attaques automatiques sont beaucoup moins souvent annulées (30 septembre) ; le déplacement au joystick est plus fiable, sur mobile comme sur Steam Deck (22 octobre). Clavier et souris ne changent pas.', 'Auto-targeting favors closer foes and auto-attacks are cancelled far less often (September 30); joystick movement is more reliable on mobile and Steam Deck (October 22). Mouse and keyboard are unchanged.') },
        { img: I.req, title: t('Windows 7, 8 et 8.1', 'Windows 7, 8 and 8.1'), text: t('ArenaNet arrête le support de ces versions le 18 novembre 2026, pour Reforged comme pour Guild Wars 2 : le jeu peut ne plus s’y lancer correctement. Il faut Windows 10 ou 11.', 'ArenaNet ends support for these versions on November 18, 2026, for Reforged and Guild Wars 2: the game may no longer launch properly there. Windows 10 or 11 is required.') },
        { img: I.capture, title: t('Guild Wars Afterlife (13 janvier 2027)', 'Guild Wars Afterlife (January 13, 2027)'), text: t('Première extension depuis près de 20 ans, annoncée le 3 novembre : l’île de Xotecha dans les Brumes, un donjon qui change à chaque partie et des compétences à choisir parmi toutes les professions. Elle demande Guild Wars Reforged et se joue avec vos personnages existants.', 'First expansion in almost 20 years, announced November 3: the isle of Xotecha in the Mists, a dungeon that changes every run and skills drafted from every profession. It requires Guild Wars Reforged and is played with your existing characters.'), route: 'gw1-afterlife' },
      ] },
    ],
  },
];
