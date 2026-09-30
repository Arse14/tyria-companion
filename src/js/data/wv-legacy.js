// v0.47 — Chambre forte du sorcier : saisons des récompenses d'héritage (page « Wizard's Vault/Legacy Rewards »
// du GW2 Wiki, 30/09/2026). L'API ne dit pas de quelle saison vient un objet : on le retrouve par son nom anglais.
// [extension, saison, [noms anglais des objets]] — du plus récent au plus ancien, comme en jeu.
export const LEGACY_SEASONS = [
  ['Visions of Eternity', 'The Only Way', ['Enchanted Springer Skin', '"/Flex" Emote Tome', "Gwyl Monarch's Selection Box", "Ward Hunter's Shoulder Skin", "Ward Hunter's Gloves Skin", "Ward Hunter's Boots Skin"]],
  ['Visions of Eternity', 'Visions of Eternity Spring', ['Castoran Coral Quest License', 'Toxinshell Selection Box', 'Tropical Leaf Cape Set', "Seaside Scholar's Sash Skin", "Seaside Scholar's Bracelets Skin", "Seaside Scholar's Robes Skin"]],
  ['Visions of Eternity', 'Visions of Eternity', ['Enchanted Jackal Skin', '"/drink" Emote Tome', 'Pearlshell Selection Box', "Seaside Scholar's Hat Skin", "Seaside Scholar's Shorts Skin", "Seaside Scholar's Sandals Skin"]],
  ['Janthir Wilds', 'Absolution', ['Enchanted Roller Beetle Skin', 'Stone-Growth Selection Box', "Ward Knight's Helm Skin", "Ward Knight's Coat Skin", "Ward Knight's Leggings Skin", "Ward Knight's Cape Skin"]],
  ['Janthir Wilds', 'Repentance', ['Wayward Wisp Quest License', 'Old-Growth Selection Box', "Ward Knight's Gloves Skin", "Ward Knight's Shoulder Skin", "Ward Knight's Boots Skin", "Skysage's Throne"]],
  ['Janthir Wilds', 'Godspawn', ['Enchanted Warclaw Skin', 'Dog Bench Chair', "Alabaster Spider's Selection Box", 'Rot Stalker Coat Skin', 'Rot Stalker Leggings Skin', 'Rot Stalker Boots Skin']],
  ['Janthir Wilds', 'Janthir Wilds', ['Falling Star Quest License', "Onyx Spider's Selection Box", 'Rot Stalker Helm Skin', 'Rot Stalker Shoulder Skin', 'Rot Stalker Gloves Skin']],
  ['Secrets of the Obscure', 'The Midnight King', ['Enchanted Skimmer Skin', 'Lunar Astrolabe Selection Box', "Skysage's Coat Skin", "Skysage's Leggings Skin", "Skysage's Shoulder Skin", "Skysage's Cape Skin"]],
  ['Secrets of the Obscure', 'The Realm of Dreams', ['Cat Tree Chair', 'Leaf Glider', 'Solar Astrolabe Selection Box', "Skysage's Helm Skin", "Skysage's Boots Skin", "Skysage's Gloves Skin"]],
  ['Secrets of the Obscure', 'Through the Veil', ['Arcane Flow Infusion', 'Dark Sanctified Weapon Skin Selection Box', 'Sanctified Coat Skin', 'Sanctified Helm Skin', 'Sanctified Leggings Skin', 'Sanctified Cape Skin']],
  ['Secrets of the Obscure', 'Secrets of the Obscure', ['Enchanted Owl Griffon Skin', '"/bless" Emote Tome', 'Sanctified Weapon Skin Selection Box', 'Sanctified Shoulder Skin', 'Sanctified Boots Skin', 'Sanctified Gloves Skin']],
];
