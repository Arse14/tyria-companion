// Taxonomie des rôles de groupe (CDCF End-Game v2.0, § 4.1) — vocabulaire des annonces LFG, repris tel quel
// dans les guides, le lexique, la page « Rôles et composition », le décodeur et les liens vers Snow Crows.
//   key      identifiant utilisé par les guides (comp.roles[].role)
//   fr / en  nom affiché
//   abbr     abréviations rencontrées en LFG (toutes graphies utiles au décodeur)
//   def      définition courte
//   per5     nombre par sous-groupe de 5 (texte)
//   sc       étiquette du catalogue Snow Crows (filtre « rôle » du module Builds) ; '' = pas de build dédié
//   col      couleur du rôle (schémas, badges)
//   boon     'quick' | 'alac' quand le rôle fournit un avantage
const L = (fr, en) => ({ fr, en });

export const ROLE_GROUPS = [
  { id: 'core', name: L('Rôles de base', 'Core roles') },
  { id: 'boss', name: L('Rôles propres au boss', 'Boss-specific roles') },
];

export const ROLES2 = {
  heal: { group: 'core', fr: 'Soigneur', en: 'Healer', abbr: ['heal', 'healer', 'HAM', 'HFB', 'heal alac', 'heal quick', 'halac', 'hquick', 'aheal', 'qheal', 'alacheal', 'quickheal', 'alac heal', 'quick heal'],
    def: L('Maintient le groupe en vie et apporte les avantages défensifs ; fournit en plus la célérité (quickness) ou l’alacrité à son sous-groupe.', 'Keeps the group alive and provides defensive boons; also gives quickness or alacrity to its subgroup.'),
    per5: L('1', '1'), sc: 'Healer', col: '#7fd18a' },
  healAlac: { group: 'core', fr: 'Soigneur alacrité', en: 'Heal Alacrity', abbr: ['heal alac', 'halac', 'aheal', 'alac heal', 'alacheal', 'HAM'], boon: 'alac',
    def: L('Soigneur qui fournit l’alacrité à son sous-groupe.', 'Healer providing alacrity to its subgroup.'), per5: L('1 (alac ou quick)', '1 (alac or quick)'), sc: 'Healer', col: '#7fd18a' },
  healQuick: { group: 'core', fr: 'Soigneur célérité', en: 'Heal Quickness', abbr: ['heal quick', 'hquick', 'qheal', 'quick heal', 'quickheal', 'HFB'], boon: 'quick',
    def: L('Soigneur qui fournit la célérité (quickness) à son sous-groupe.', 'Healer providing quickness to its subgroup.'), per5: L('1 (alac ou quick)', '1 (alac or quick)'), sc: 'Healer', col: '#7fd18a' },
  qdps: { group: 'core', fr: 'Boon DPS célérité', en: 'Quickness DPS', abbr: ['qdps', 'quick dps', 'quick', 'quickness dps', 'qDPS'], boon: 'quick',
    def: L('DPS hybride qui maintient la célérité (quickness) à 100 % sur son sous-groupe.', 'Hybrid DPS keeping quickness at 100% on its subgroup.'), per5: L('1 (quick ou alac)', '1 (quick or alac)'), sc: 'Quickness', col: '#e8c98a' },
  adps: { group: 'core', fr: 'Boon DPS alacrité', en: 'Alacrity DPS', abbr: ['adps', 'alac dps', 'alac', 'alacrity dps', 'aDPS'], boon: 'alac',
    def: L('DPS hybride qui maintient l’alacrité à 100 % sur son sous-groupe.', 'Hybrid DPS keeping alacrity at 100% on its subgroup.'), per5: L('1 (quick ou alac)', '1 (quick or alac)'), sc: 'Alacrity', col: '#e8c98a' },
  dps: { group: 'core', fr: 'DPS', en: 'DPS', abbr: ['dps', 'pure dps'],
    def: L('Source principale de dégâts ; apporte retrait d’avantages, cleave ou contrôle selon le boss.', 'Main damage source; brings boon removal, cleave or control depending on the boss.'), per5: L('3', '3'), sc: 'Power', col: '#ff9a5c' },
  pdps: { group: 'core', fr: 'DPS puissance', en: 'Power DPS', abbr: ['pdps', 'power dps', 'power', 'pDPS'],
    def: L('DPS à dégâts directs (puissance).', 'Direct-damage (power) DPS.'), per5: L('— (parmi les 3 DPS)', '— (among the 3 DPS)'), sc: 'Power', col: '#ff9a5c' },
  cdps: { group: 'core', fr: 'DPS altérations', en: 'Condition DPS', abbr: ['cdps', 'condi dps', 'condi', 'condition dps', 'cDPS'],
    def: L('DPS par altérations (brûlure, saignement, tourment…).', 'Condition-damage DPS (burning, bleeding, torment…).'), per5: L('— (parmi les 3 DPS)', '— (among the 3 DPS)'), sc: 'Condition', col: '#c58cff' },
  offheal: { group: 'core', fr: 'Soins bonus (off-heal)', en: 'Off-heal', abbr: ['off-heal', 'offheal', 'off heal', 'bonus heal'],
    def: L('Joueur, souvent un Boon DPS, qui ajoute des soins quand la pression du combat le justifie ; les guides disent quand et pourquoi.', 'A player, often a Boon DPS, adding healing when the fight’s pressure calls for it; guides say when and why.'), per5: L('selon le boss', 'depends on the boss'), sc: 'Healer', col: '#9fe0b0' },
  // rôles propres au boss
  tank: { group: 'boss', fr: 'Tank', en: 'Tank', abbr: ['tank'], def: L('Garde l’attention du boss (robustesse la plus élevée ou proximité selon le boss) et le place dos au groupe.', 'Holds the boss’s attention (highest toughness or proximity, depending on the boss) and positions it away from the group.'), per5: L('1 par escouade', '1 per squad'), sc: 'Tank', col: '#8fb6ff' },
  kite: { group: 'boss', fr: 'Kiteur', en: 'Kiter', abbr: ['kite', 'kiter', 'handkite', 'hand kite', 'handkiter', 'flak kite'], def: L('Promène une attaque, un adversaire ou une mécanique loin du groupe.', 'Drags an attack, an enemy or a mechanic away from the group.'), per5: L('selon le boss', 'depends on the boss'), sc: '', col: '#6bd6d0' },
  pusher: { group: 'boss', fr: 'Pousseur', en: 'Pusher', abbr: ['pusher', 'push'], def: L('Repousse ou déplace un adversaire ou un objet (orbes, adds) avec des compétences de contrôle.', 'Knocks back or moves an enemy or an object (orbs, adds) with control skills.'), per5: L('selon le boss', 'depends on the boss'), sc: '', col: '#6bd6d0' },
  special: { group: 'boss', fr: 'Rôle spécial', en: 'Special role', abbr: ['canons', 'cannons', 'pylônes', 'pylons', 'orbes', 'orbs', 'lamp', 'portal', 'bomb'], def: L('Canons, pylônes, orbes, lampe, bombes… : attribué à un joueur en plus de son rôle de base, décrit dans le guide avec la mécanique concernée.', 'Cannons, pylons, orbs, lamp, bombs…: given to a player on top of their core role, described in the guide with the mechanic.'), per5: L('selon le boss', 'depends on the boss'), sc: '', col: '#d9a441' },
};

/** Compositions standard (END-26). */
export const COMPOSITIONS = [
  { id: 'raid10', name: L('Raid à 10 : 2 sous-groupes de 5', '10-player raid: 2 subgroups of 5'), per: L('1 soigneur + 1 Boon DPS + 3 DPS par sous-groupe ; un soigneur en alac, l’autre en quick, et les Boon DPS en miroir, pour que chaque sous-groupe ait les deux avantages.', '1 healer + 1 Boon DPS + 3 DPS per subgroup; one healer brings alac, the other quick, Boon DPS mirrored, so each subgroup has both boons.'),
    slots: [['healAlac', 1], ['qdps', 1], ['dps', 3], ['healQuick', 1], ['adps', 1], ['dps', 3]] },
  { id: 'frac5', name: L('Fractale à 5', '5-player fractal'), per: L('1 soigneur + 1 Boon DPS + 3 DPS ; le soigneur apporte un avantage, le Boon DPS l’autre.', '1 healer + 1 Boon DPS + 3 DPS; the healer brings one boon, the Boon DPS the other.'),
    slots: [['healAlac', 1], ['qdps', 1], ['dps', 3]] },
  { id: 'frac5nh', name: L('Fractale CM sans soigneur', 'Fractal CM without healer'), per: L('2 Boon DPS (quick + alac) + 3 DPS : réservé aux groupes expérimentés qui connaissent chaque mécanique ; aucune marge d’erreur.', '2 Boon DPS (quick + alac) + 3 DPS: for experienced groups who know every mechanic; no margin for error.'),
    slots: [['qdps', 1], ['adps', 1], ['dps', 3]] },
];

/** Exemples d'annonces pour la page Rôles (lecture guidée). */
export const ROLE_AD_EXAMPLES = [
  { ad: 'need qdps + heal alac', fr: 'Il manque un Boon DPS célérité et un soigneur alacrité.', en: 'Missing a quickness Boon DPS and an alacrity healer.' },
  { ad: 'LFM 2 dps, 1 HAM', fr: 'Deux DPS et un soigneur alacrité (« HAM » : Heal Alac Mechanist, le build de soigneur le plus courant).', en: 'Two DPS and one alacrity healer (“HAM”: Heal Alac Mechanist, the most common healer build).' },
  { ad: 'tank hquick, 50 LI', fr: 'Le tank est aussi le soigneur célérité ; 50 Connaissances légendaires demandées.', en: 'The tank is also the quickness healer; 50 Legendary Insights required.' },
];

export const roleName = (key, lang) => { const r = ROLES2[key]; return r ? (lang === 'en' ? r.en : r.fr) : key; };
