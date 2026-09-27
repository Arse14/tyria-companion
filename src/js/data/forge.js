// Référentiel interne des recettes de la Forge mystique (non fournies par l'API /v2/recipes).
//
// Les recettes sont indexées par le NOM ANGLAIS de l'objet produit (nom stable dans l'API avec lang=en),
// ce qui évite de dépendre d'identifiants à vérifier. Les ingrédients sont :
//   { id, count }            objet de l'API (identifiant d'objet)
//   { forge: 'Nom', count }  autre recette de ce référentiel (sous-ensemble virtuel)
//   { label: {fr,en}, count, source } élément non échangeable obtenu en jeu (ex. Don d'exploration)
//
// Identifiants d'objets : matériaux T6, ectoplasme, trèfle, pièce mystique, éclat d'obsidienne,
// éclat de pierre de sang. À compléter au fil des besoins.

export const ITEM = {
  VIAL_POWERFUL_BLOOD: 24295,
  POWERFUL_VENOM_SAC: 24283,
  ELABORATE_TOTEM: 24300,
  PILE_CRYSTALLINE_DUST: 24277,
  VICIOUS_CLAW: 24351,
  ARMORED_SCALE: 24289,
  ANCIENT_BONE: 24358,
  VICIOUS_FANG: 24357,
  GLOB_ECTOPLASM: 19721,
  MYSTIC_CLOVER: 19675,
  MYSTIC_COIN: 19976,
  OBSIDIAN_SHARD: 19925,
  BLOODSTONE_SHARD: 20797,
};

export const FORGE = {
  'Gift of Magic': {
    name: { fr: 'Don de magie', en: 'Gift of Magic' },
    ingredients: [
      { id: ITEM.VIAL_POWERFUL_BLOOD, count: 250 },
      { id: ITEM.POWERFUL_VENOM_SAC, count: 250 },
      { id: ITEM.ELABORATE_TOTEM, count: 250 },
      { id: ITEM.PILE_CRYSTALLINE_DUST, count: 250 },
    ],
  },
  'Gift of Might': {
    name: { fr: 'Don de puissance', en: 'Gift of Might' },
    ingredients: [
      { id: ITEM.VICIOUS_FANG, count: 250 },
      { id: ITEM.ARMORED_SCALE, count: 250 },
      { id: ITEM.VICIOUS_CLAW, count: 250 },
      { id: ITEM.ANCIENT_BONE, count: 250 },
    ],
  },
  'Gift of Fortune': {
    name: { fr: 'Don de fortune', en: 'Gift of Fortune' },
    ingredients: [
      { id: ITEM.MYSTIC_CLOVER, count: 77 },
      { id: ITEM.GLOB_ECTOPLASM, count: 250 },
      { forge: 'Gift of Might', count: 1 },
      { forge: 'Gift of Magic', count: 1 },
    ],
  },
  'Gift of Mastery': {
    name: { fr: 'Don de maîtrise', en: 'Gift of Mastery' },
    ingredients: [
      { label: { fr: "Don d'exploration", en: 'Gift of Exploration' }, count: 1, source: { fr: 'Complétion de la carte du monde', en: 'World map completion' } },
      { label: { fr: 'Don de bataille', en: 'Gift of Battle' }, count: 1, source: { fr: 'Piste de récompenses McM', en: 'WvW reward track' } },
      { id: ITEM.BLOODSTONE_SHARD, count: 1 },
      { id: ITEM.OBSIDIAN_SHARD, count: 250 },
    ],
  },
};

/**
 * Recette générique d'une arme légendaire de 1re génération (Forge mystique) :
 * précurseur + Don de maîtrise + Don de fortune + Don propre à l'arme.
 */
export function gen1Recipe(itemName) {
  return {
    name: { fr: itemName, en: itemName },
    ingredients: [
      { label: { fr: 'Précurseur', en: 'Precursor' }, count: 1, source: { fr: 'Comptoir, fabrication ou collection', en: 'Trading Post, crafting or collection' } },
      { forge: 'Gift of Mastery', count: 1 },
      { forge: 'Gift of Fortune', count: 1 },
      { label: { fr: `Don propre à l'arme (${itemName})`, en: `Weapon gift (${itemName})` }, count: 1, source: { fr: 'Fabrication', en: 'Crafting' } },
    ],
  };
}

// Armes légendaires de 2e génération (noms anglais), pour le classement du catalogue (ARM-01).
export const GEN2_WEAPONS = [
  'Astralaria', 'Nevermore', 'H.O.P.E.', 'Chuka and Champawat', 'Shooshadoo', 'The Binding of Ipos',
  'Eureka', 'Xiuquatl', 'Sharur', 'Claw of the Khan-Ur', 'Flames of War', 'Pharus', 'Exordium',
  'Verdarach',
];
