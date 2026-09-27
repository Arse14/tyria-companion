// Guild Wars 1 — Panthéon des Hauts Faits (Hall of Monuments).
// Données et règles reprises du calculateur officiel d'ArenaNet (https://hom.guildwars2.com, FR et EN) :
// - listes des statues de chaque monument, dans l'ordre des bits du code « legacy_bits » ;
// - barème des 50 points (Honneur 18, Dévouement 8, Fraternité 8, Résistance 8, Courage 8) ;
// - récompenses Guild Wars 2 : 1 objet par point de 1 à 30, 1 titre tous les 5 points.
// Le total de points du compte est aussi lisible par l'API GW2 : succès « Hall of Monuments »
// (ids 111 à 120, un palier tous les 5 points ; 141 = « Dieu parmi les Hommes »).

const L = (fr, en) => ({ fr, en });
const split = (s) => s.split('|');

// Ordre exact du calculateur (un nom vide = bit inutilisé).
export const MONUMENT_ITEMS = {
  resilience: {
    fr: split("Armure de Canthien d'élite|Armure exotique d'élite|Armure de Kurzick d'élite|Armure luxonne d'élite|Armure impériale élevée|Armure ancienne|Armure de Lancier d'élite|Armure vabbiane|Armure primitive|Armure asura|Armure norne|Armure de l'aigle argenté|Armure du Monument|Armure d'obsidienne|Armure élite de la Citadelle de Granite|Armure exclusive de la Citadelle de Granite|Armure élevée de la Citadelle de Granite|Armure élite de la Caverne de Marhan|Armure exclusive de la Caverne de Marhan|Armure élevée de la Caverne de Marhan"),
    en: split("Elite Canthan Armor|Elite Exotic Armor|Elite Kurzick Armor|Elite Luxon Armor|Imperial Ascended Armor|Ancient Armor|Elite Sunspear Armor|Vabbian Armor|Primeval Armor|Asuran Armor|Norn Armor|Silver Eagle Armor|Monument Armor|Obsidian Armor|Granite Citadel Elite Armor|Granite Citadel Exclusive Armor|Granite Citadel Ascended Armor|Marhan's Grotto Elite Armor|Marhan's Grotto Exclusive Armor|Marhan's Grotto Ascended Armor"),
  },
  fellowship: {
    fr: split("Zenmai|Norgu|Goren|Zhed Pattesombre|Général Morgahn|Margrid la Sournoise|Tahlkora|Razah|Maître des Soupirs|Koss|Dunkoro|Melonni|Acolyte Jin|Acolyte Sousuke|Vekk|Livia|Hayda|Ogden Guéripierre|Pyre Fiertir|Jora|Kahmu|Xandra|Anton|Gwen|Familier|Moa noir|Phénix impérial|Veuve noire|Olias|M.O.X."),
    en: split("Zenmai|Norgu|Goren|Zhed Shadowhoof|General Morgahn|Margrid the Sly|Tahlkora|Razah|Master of Whispers|Koss|Dunkoro|Melonni|Acolyte Jin|Acolyte Sousuke|Vekk|Livia|Hayda|Ogden Stonehealer|Pyre Fierceshot|Jora|Kahmu|Xandra|Anton|Gwen|Animal Companion|Black Moa|Imperial Phoenix|Black Widow Spider|Olias|M.O.X."),
  },
  honor: {
    fr: split("Champion éternel|Commandant éternel|Skillz éternel|Gladiateur éternel|Héros éternel|Porteur de lumière éternel|Bookah éternel|Fouisseur éternel|Assassin éternel|Agent de l'Avant-garde d'Ebon éternel|Défenseur éternel d'Ascalon|Cartographe éternel de Tyrie|Gardien éternel de Tyrie|Protecteur éternel de Tyrie|Chasseur de compétences éternel de Tyrie|Vainqueur éternel de Tyrie|Cartographe éternel de Cantha|Gardien éternel de Cantha|Protecteur éternel de Cantha|Chasseur de compétences éternel de Cantha|Vainqueur éternel de Cantha|Sauveur éternel des Kurzicks|Sauveur éternel des Luxons|Cartographe éternel d'Elona|Gardien éternel d'Elona|Protecteur éternel d'Elona|Chasseur de compétences éternel d'Elona|Vainqueur éternel d'Elona|Eternel boit-sans-soif|Eternel fêtard|Maître éternel du Nord|Cartographe légendaire éternel|Gardien légendaire éternel|Chasseur de compétences légendaire éternel|Vainqueur légendaire éternel|Fortune éternelle|Gourmand éternel|Maréchal des Lanciers éternel|Survivant éternel||Chasseur de trésor éternel|Malchance éternelle|Source de sagesse éternelle|Héros éternel de Tyrie|Héros éternel de Cantha|Héros éternel d'Elona|Conquérant éternel de la Fournaise des Lamentations|Conquérant éternel des Profondeurs|Conquérant éternel du Labyrinthe d'Urgoz|Conquérant éternel de la Fissure du Malheur|Conquérant éternel de l'Outre-Monde|Conquérant éternel du Domaine de l'Angoisse|Partisan zaishen éternel|Disciple du Codex éternel"),
    en: split("Eternal Champion|Eternal Commander|Eternal Skillz|Eternal Gladiator|Eternal Hero|Eternal Lightbringer|Eternal Bookah|Eternal Delver|Eternal Slayer|Eternal Ebon Vanguard Agent|Eternal Defender of Ascalon|Eternal Tyrian Cartographer|Eternal Guardian of Tyria|Eternal Protector of Tyria|Eternal Tyrian Skill Hunter|Eternal Tyrian Vanquisher|Eternal Canthan Cartographer|Eternal Guardian of Cantha|Eternal Protector of Cantha|Eternal Canthan Skill Hunter|Eternal Canthan Vanquisher|Eternal Savior of the Kurzicks|Eternal Savior of the Luxons|Eternal Elonian Cartographer|Eternal Guardian of Elona|Eternal Protector of Elona|Eternal Elonian Skill Hunter|Eternal Elonian Vanquisher|Eternal Ale-Hound|Eternal Party Animal|Eternal Master of the North|Eternal Legendary Cartographer|Eternal Legendary Guardian|Eternal Legendary Skill Hunter|Eternal Legendary Vanquisher|Eternal Fortune|Eternal Sweet Tooth|Eternal Spearmarshal|Eternal Survivor||Eternal Treasure Hunter|Eternal Misfortune|Eternal Source of Wisdom|Eternal Hero of Tyria|Eternal Hero of Cantha|Eternal Hero of Elona|Eternal Conqueror of Sorrow's Furnace|Eternal Conqueror of the Deep|Eternal Conqueror of Urgoz's Warren|Eternal Conqueror of the Fissure of Woe|Eternal Conqueror of the Underworld|Eternal Conqueror of the Domain of Anguish|Eternal Zaishen Supporter|Eternal Codex Disciple"),
  },
  valor: {
    fr: split("Hache de Destructeur|Arc de Destructeur|Dagues de Destructeur|Focus de Destructeur|Maillet de Destructeur|Sceptre de Destructeur|Faux de Destructeur|Bouclier de Destructeur|Javelot de Destructeur|Bâton de Destructeur|Épée de Destructeur|Hache tourmentée|Arc tourmenté|Dagues tourmentées|Focus tourmenté|Maillet tourmenté|Sceptre tourmenté|Faux tourmentée|Bouclier tourmenté|Javelot tourmenté|Bâton tourmenté|Épée tourmentée|Hache d'Oppresseur|Arc d'Oppresseur|Dagues d'Oppresseur|Focus d'Oppresseur|Maillet d'Oppresseur|Sceptre d'Oppresseur|Faux d'Oppresseur|Bouclier d'Oppresseur|Javelot d'Oppresseur|Bâton d'Oppresseur|Épée d'Oppresseur"),
    en: split("Destroyer Axe|Destroyer Bow|Destroyer Daggers|Destroyer Focus|Destroyer Maul|Destroyer Scepter|Destroyer Scythe|Destroyer Shield|Destroyer Spear|Destroyer Staff|Destroyer Sword|Tormented Axe|Tormented Bow|Tormented Daggers|Tormented Focus|Tormented Maul|Tormented Scepter|Tormented Scythe|Tormented Shield|Tormented Spear|Tormented Staff|Tormented Sword|Oppressor Axe|Oppressor Bow|Oppressor Daggers|Oppressor Focus|Oppressor Maul|Oppressor Scepter|Oppressor Scythe|Oppressor Shield|Oppressor Spear|Oppressor Staff|Oppressor Sword"),
  },
};
export const DEVOTION_KINDS = ['common', 'uncommon', 'rare', 'unique'];
export const DEVOTION_LABEL = { common: L('commune', 'common'), uncommon: L('peu commune', 'uncommon'), rare: L('rare', 'rare'), unique: L('unique', 'unique') };

// Indices particuliers (ordre ci-dessus)
const PET = 24, RARE_PETS = [25, 26, 27];
const HONOR_PVP = [0, 3, 4, 52]; // Champion, Gladiateur, Héros, Partisan zaishen
const HONOR_CODEX_COMMANDER = [1, 53];
const RES_KURZICK_LUXON = [2, 3], RES_VABBIAN = [7], RES_OBSIDIAN = [13];
const VAL_DESTROYER = [0, 11], VAL_TORMENTED = [11, 22], VAL_OPPRESSOR = [22, 33];

export const MONUMENTS = [
  { id: 'honor', name: L('Monument d’Honneur', 'Monument of Honor'), max: 18,
    what: L('Statues des titres portés au rang maximal (et du titre « Défenseur d’Ascalon » dès son obtention). On les place avec les tapisseries du Panthéon.', 'Statues of maxed titles. Placed with the Hall of Monuments tapestries.') },
  { id: 'devotion', name: L('Monument du Dévouement', 'Monument of Devotion'), max: 8,
    what: L('Miniatures dédiées (une miniature dédiée ne peut plus être échangée). La rareté compte : rare (or) et unique (vert).', 'Dedicated miniatures (a dedicated miniature becomes account-bound). Rare (gold) and unique (green) give extra points.') },
  { id: 'fellowship', name: L('Monument de la Fraternité', 'Monument of Fellowship'), max: 8,
    what: L('Héros dont l’armure a été améliorée (M.O.X. : dès le recrutement), familier animal, et familiers rares : moa noir, phénix impérial, veuve noire.', 'Heroes with upgraded armor (M.O.X.: on recruitment), your animal companion and rare pets: Black Moa, Imperial Phoenix, Black Widow Spider.') },
  { id: 'resilience', name: L('Monument de la Résistance', 'Monument of Resilience'), max: 8,
    what: L('Armures d’élite portées par le personnage (5 pièces du même ensemble, tête comprise).', 'Elite armor sets worn by the character (all 5 pieces).') },
  { id: 'valor', name: L('Monument du Courage', 'Monument of Valor'), max: 8,
    what: L('Armes de Destructeur (fabriquées en Tyrie après Eye of the North), tourmentées (Domaine de l’angoisse) et d’Oppresseur (fabriquées à la Chambre de transfert principale).', 'Destroyer, Tormented and Oppressor weapons.') },
];

// Règles de points (reprises du calculateur officiel), dans l'ordre d'affichage.
// need(s) renvoie une progression 0..1 ; count permet d'afficher « x / y ».
export const RULES = {
  honor: [
    { pts: 3, label: L('Comptes Guild Wars et Guild Wars 2 liés', 'Accounts linked'), test: () => [1, 1] },
    { pts: 2, label: L('Une statue quelconque', 'Any statue'), test: (s) => [s.count, 1] },
    { pts: 3, label: L('Une statue de titre JcJ (Champion, Gladiateur, Héros, Zaishen) ou Commandant / Codex', '1 PvP statue'), test: (s) => [s.pvp, 1] },
    { pts: 3, label: L('5 statues (monument complet)', '5 statues (full display)'), test: (s) => [s.count, 5] },
    ...[10, 15, 20, 25, 30, 35, 40].map((n) => ({ pts: 1, label: L(`${n} statues`, `${n} statues`), test: (s) => [s.count, n] })),
  ],
  devotion: [
    { pts: 1, label: L('Une miniature quelconque', 'Any miniature statue'), test: (s) => [s.count, 1] },
    { pts: 1, label: L('Une miniature rare (or)', 'Rare miniature statue'), test: (s) => [s.rare, 1] },
    { pts: 1, label: L('Une miniature unique (verte)', 'Unique miniature statue'), test: (s) => [s.unique, 1] },
    { pts: 2, label: L('20 miniatures', '20 miniature statues'), test: (s) => [s.count, 20] },
    { pts: 1, label: L('30 miniatures', '30 miniature statues'), test: (s) => [s.count, 30] },
    { pts: 1, label: L('40 miniatures', '40 miniature statues'), test: (s) => [s.count, 40] },
    { pts: 1, label: L('50 miniatures', '50 miniature statues'), test: (s) => [s.count, 50] },
  ],
  fellowship: [
    { pts: 1, label: L('Une statue de héros', 'Any hero statue'), test: (s) => [s.heroes, 1] },
    { pts: 1, label: L('Une statue de familier', 'Any pet statue'), test: (s) => [s.pets, 1] },
    { pts: 1, label: L('Un familier rare (moa noir, phénix impérial ou veuve noire)', 'Any rare pet statue'), test: (s) => [s.rare, 1] },
    { pts: 2, label: L('5 compagnons (monument complet)', '5 companion statues (full display)'), test: (s) => [s.count, 5] },
    { pts: 1, label: L('10 compagnons', '10 companion statues'), test: (s) => [s.count, 10] },
    { pts: 1, label: L('20 compagnons', '20 companion statues'), test: (s) => [s.count, 20] },
    { pts: 1, label: L('30 compagnons', '30 companion statues'), test: (s) => [s.count, 30] },
  ],
  resilience: [
    { pts: 1, label: L('Une armure quelconque', 'Any armor statue'), test: (s) => [s.count, 1] },
    { pts: 1, label: L('3 armures', '3 armor statues'), test: (s) => [s.count, 3] },
    { pts: 2, label: L('5 armures (monument complet)', '5 armor statues (full display)'), test: (s) => [s.count, 5] },
    { pts: 1, label: L('7 armures', '7 armor statues'), test: (s) => [s.count, 7] },
    { pts: 1, label: L('Armure de Kurzick ou luxonne d’élite', 'Kurzick or Luxon armor statue'), test: (s) => [s.kurzickLuxon, 1] },
    { pts: 1, label: L('Armure vabbiane', 'Vabbian armor statue'), test: (s) => [s.vabbian, 1] },
    { pts: 1, label: L('Armure d’obsidienne', 'Obsidian armor statue'), test: (s) => [s.obsidian, 1] },
  ],
  valor: [
    { pts: 1, label: L('Une arme quelconque', 'Any weapon statue'), test: (s) => [s.count, 1] },
    { pts: 1, label: L('Une arme de Destructeur', 'Destroyer weapon statue'), test: (s) => [s.destroyer, 1] },
    { pts: 1, label: L('Une arme tourmentée', 'Tormented weapon statue'), test: (s) => [s.tormented, 1] },
    { pts: 1, label: L('Une arme d’Oppresseur', 'Oppressor weapon statue'), test: (s) => [s.oppressor, 1] },
    { pts: 1, label: L('5 armes', '5 weapon statues'), test: (s) => [s.count, 5] },
    { pts: 2, label: L('11 armes (monument complet)', '11 weapon statues (full display)'), test: (s) => [s.count, 11] },
    { pts: 1, label: L('15 armes', '15 weapon statues'), test: (s) => [s.count, 15] },
  ],
};

const inRange = (i, [a, b]) => i >= a && i < b;
/** Statistiques d'un monument à partir des statues cochées (tableau de booléens) ou des miniatures. */
export function monumentStats(id, data) {
  if (id === 'devotion') {
    const d = data || {};
    const count = DEVOTION_KINDS.reduce((a, k) => a + (Number(d[k]) || 0), 0);
    return { count, rare: Number(d.rare) || 0, unique: Number(d.unique) || 0 };
  }
  const on = (data || []).map(Boolean);
  const idx = on.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  const count = idx.length;
  if (id === 'honor') return { count, pvp: idx.some((i) => HONOR_PVP.includes(i) || HONOR_CODEX_COMMANDER.includes(i)) ? 1 : 0 };
  if (id === 'fellowship') {
    const pets = idx.filter((i) => i === PET || RARE_PETS.includes(i)).length;
    return { count, pets, heroes: count - pets, rare: idx.some((i) => RARE_PETS.includes(i)) ? 1 : 0 };
  }
  if (id === 'resilience') {
    return { count, kurzickLuxon: idx.some((i) => RES_KURZICK_LUXON.includes(i)) ? 1 : 0, vabbian: idx.some((i) => RES_VABBIAN.includes(i)) ? 1 : 0, obsidian: idx.some((i) => RES_OBSIDIAN.includes(i)) ? 1 : 0 };
  }
  if (id === 'valor') {
    return { count, destroyer: idx.filter((i) => inRange(i, VAL_DESTROYER)).length, tormented: idx.filter((i) => inRange(i, VAL_TORMENTED)).length, oppressor: idx.filter((i) => inRange(i, VAL_OPPRESSOR)).length };
  }
  return { count };
}
/** Points d'un monument et détail de chaque règle : { total, rules: [{ pts, label, have, need, done }] }. */
export function monumentPoints(id, data) {
  const s = monumentStats(id, data);
  const rules = RULES[id].map((r) => { const [have, need] = r.test(s); return { ...r, have, need, done: have >= need }; });
  return { stats: s, total: rules.reduce((a, r) => a + (r.done ? r.pts : 0), 0), rules };
}

// ---------------------------------------------------------------- récompenses Guild Wars 2
export const REWARD_TITLES = {
  5: L('Voyageur', 'Traveler'), 10: L('Combattant de guilde', 'Guild Warrior'), 15: L('Gardien de la brèche', 'Rift Warden'),
  20: L('Élu', 'Chosen'), 25: L('Ascendant', 'Ascendant'), 30: L('Plus près des étoiles', 'Closer to the Stars'),
  35: L('Héros spectral', 'Ghostly Hero'), 40: L('Chercheur de flamme', 'Flameseeker'), 45: L('Légende des Brumes', 'Legend of the Mists'),
  50: L('Champion des dieux', 'Champion of the Gods'),
};
// Succès GW2 correspondant à chaque titre (progression = points du Panthéon)
export const HOM_ACHIEVEMENTS = { 5: 111, 10: 112, 15: 113, 20: 114, 25: 115, 30: 116, 35: 117, 40: 118, 45: 119, 50: 120 };
export const GWAMM_ACHIEVEMENT = 141;

const RW_FR = split("Chaussures, bottes et solerets d'héritage|Pantalon, cuissardes et jambières de plates d'héritage|Manteau, pourpoint, haubert d'héritage|Gants, garde-bras et gantelets d'héritage|Mantelets, protège-épaules et spallières d'héritage|Masque, bandana et heaume d'héritage|Canne noueuse|Arc court animé|Chat tigré orange|Épée de dragon de feu|Égide de diamant|Masque baroque|Griffe de centurion|Mousquet|Poussin orrien / Moa noir|Baguette obstinée|Pistolet du tonnerre marin|Couvre-mains divins|Maillet de Deldrimor|Prisme chimérique / Méduse arc-en-ciel|Raton laveur brun|Arc long d'Ithas|Épée damnée|Diadème du seigneur de glace|Brise-glace / Corbeau albinos|Fanal|Serviteur golem rouge|Hache des ténèbres|Cor de l'appel des cimes|Brassards du dieu du feu / Veuve noire");
const RW_EN = split("Heritage Shoes, Boots, Warboots|Heritage Pants, Legguards, Legplates|Heritage Great Coat, Jerkin, Warplate|Heritage Gloves, Armguards, Gauntlets|Heritage Mantle, Shoulderpads, Pauldrons|Heritage Masque, Bandana, Warhelm|Gnarled Walking Stick|Living Shortbow|Orange Tabby Cat|Fiery Dragon Sword|Diamond Aegis|Baroque Mask|Centurion's Claw|Wheelock Rifle|Orrian Baby Chicken / Black Moa|Wayward Wand|Seathunder Pistol|Heavenly Bracers|Deldrimor Mace|Chimeric Prism / Rainbow Jellyfish|Rockfur Raccoon|Ithas Longbow|Fellblade|Icelord's Diadem|Ice Breaker / White Raven Skin|Flaming Beacon|Red Servitor Golem|Stygian Reaver|Mountaincall Warhorn|Fire God's Vambraces / Black Widow Spider");
/** Récompense GW2 débloquée au point n (1 à 30). */
export const rewardAt = (n) => (n >= 1 && n <= 30 ? L(RW_FR[n - 1], RW_EN[n - 1]) : null);

// ---------------------------------------------------------------- code « legacy_bits » du calculateur
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** Décode la chaîne renvoyée par hom.guildwars2.com/character/<nom> en statues cochées par monument. */
export function parseLegacyBits(str) {
  const bits = [];
  for (const ch of String(str)) { const v = B64.indexOf(ch); if (v < 0) continue; for (let i = 0; i < 6; i++) bits.push((v >> i) & 1); }
  let pos = 0;
  const get = (n) => { let v = 0; for (let i = 0; i < n; i++) v += (bits[pos++] || 0) * 2 ** i; return v; };
  const block = (id, size) => { const n = MONUMENT_ITEMS[id].fr.length; const out = []; for (let i = 0; i < n; i++) out.push(get(1) === 1); get(size - n); return out; };
  const res = {};
  res.resilience = block('resilience', 32);
  res.fellowship = block('fellowship', 32);
  res.honor = block('honor', 64);
  res.valor = block('valor', 64);
  res.devotion = { common: get(7), uncommon: get(7), rare: get(7), unique: get(7) };
  return res;
}
