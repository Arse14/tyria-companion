// Armurerie légendaire — référentiel (LEG-01, LEG-05, LEG-06).
//
//  - Classement du catalogue : générations d'armes, sources et poids des armures (noms anglais de l'API).
//  - Collections liées à chaque légendaire : identifiants de succès officiels (catégories « Armes
//    légendaires », « Armure légendaire », « Colifichets légendaires », « Sacs à dos légendaires »,
//    « Les facettes légendaires d'Aurene », « Lance légendaire : Klobjarne Geirr »… de /v2/achievements),
//    extraits de l'API GW2 le 2026-09-27. La progression du compte vient de /v2/account/achievements.
//  - Guides : pages du Bus Magique (lebusmagique.fr) correspondant à chaque succès / objet, rapprochées
//    par leur titre français ; à défaut, recherche sur le wiki officiel.

// ---------------------------------------------------------------- classement (LEG-01)
export const GEN2_WEAPONS = [
  'Astralaria', 'Nevermore', 'HOPE', 'H.O.P.E.', 'Chuka and Champawat', 'Shooshadoo', 'The Binding of Ipos',
  'Eureka', 'Xiuquatl', 'Sharur', 'Claw of the Khan-Ur', 'Flames of War', 'Pharus', 'Exordium', 'Verdarach',
];
// Légendaires récentes / hors générations (Janthir Wilds, Visions of Eternity, spéciales)
export const OTHER_WEAPONS = ['Klobjarne Geirr', 'Wages of Stars', 'Ancora Pax', 'Ancora Bellum', 'The HMS Divinity', 'The Shining Blade'];

/** Sous-catégorie d'une légendaire à partir de son nom anglais (et de sa fiche API). */
export function classifyLegendary(item, en) {
  const n = en?.name || item?.name || '';
  switch (item.type) {
    case 'Weapon':
      return { cat: 'weapon', sub: n.startsWith("Aurene's") ? 'gen3' : GEN2_WEAPONS.includes(n) ? 'gen2' : OTHER_WEAPONS.includes(n) ? 'recent' : 'gen1' };
    case 'Armor': {
      const w = item.details?.weight_class;
      if (/Envoy/.test(n)) return { cat: 'armor', sub: 'pve', src: 'raid', weight: w };
      if (/Obsidian/.test(n)) return { cat: 'armor', sub: 'pve', src: 'obsidian', weight: w };
      if (/Selachimorpha|Eikasia/.test(n)) return { cat: 'armor', sub: 'pve', src: 'story', weight: w };
      if (/Triumphant/.test(n)) return { cat: 'armor', sub: 'wvw', weight: w };
      if (/Glorious/.test(n)) return { cat: 'armor', sub: 'pvp', weight: w };
      return { cat: 'armor', sub: 'pve', src: 'story', weight: w };
    }
    case 'Trinket': return { cat: 'trinket', sub: item.details?.type || 'Accessory' };
    case 'Back': return { cat: 'back' };
    case 'Relic': return { cat: 'relic' };
    case 'UpgradeComponent':
      return { cat: item.details?.type === 'Rune' ? 'rune' : item.details?.type === 'Sigil' ? 'sigil' : 'other' };
    default: return { cat: 'other' };
  }
}

// ---------------------------------------------------------------- collections (LEG-05)
// Clé = nom anglais de la légendaire, ou @groupe partagé.
const COLL = {
  HOPE: [2450, 2354, 2556, 2250],
  'The Bifrost': [2530, 2500, 2187, 7101],
  'The Dreamer': [2481, 2610, 2428, 7063],
  Howler: [2270, 2588, 2260, 7189],
  Frostfang: [2478, 2606, 2393, 6980],
  Frenzy: [2637, 2232, 2409, 7226],
  Kraitkin: [2483, 2522, 2296, 7198],
  'The Juggernaut': [2438, 2241, 2468, 7113],
  Rodgort: [2180, 2596, 2388, 7071],
  'The Moot': [2177, 2291, 2374, 6967],
  'The Predator': [2534, 2503, 2280, 6968],
  Quip: [2389, 2498, 2524, 7161],
  Incinerator: [2564, 2458, 2502, 7056],
  Twilight: [2420, 2184, 2183, 7183],
  'Wages of Stars': [9416],
  Eternity: [7250],
  'The Flameseeker Prophecies': [2479, 2390, 2536, 7069],
  'The Minstrel': [2313, 2213, 2242, 7174],
  Nevermore: [2528, 2288, 2336, 2550],
  'Chuka and Champawat': [2920, 2990, 2921, 2946, 2951, 2974, 2913, 2933, 2943],
  Kudzu: [2193, 2311, 2383, 7186],
  "Kamohoali'i Kotaki": [2642, 2306, 2535, 7149],
  Astralaria: [2571, 2447, 2433, 2268],
  Sunrise: [2253, 2278, 2630, 7084],
  Bolt: [2355, 2356, 2480, 7233],
  Meteorlogicus: [2441, 2391, 2449, 7190],
  Aurora: [3522, 3489, 3491, 3495, 3499, 3500, 3529, 3547],
  Vision: [4762, 4771, 4757, 4760, 4764, 4765, 4770, 4774],
  Coalescence: [4035, 4412, 4805],
  'Klobjarne Geirr': [8444, 8449, 8505, 8442, 8278, 8447],
  'Orrax Manifested': [8723, 8743, 8750, 8761, 8730, 8714],
  'Endless Summer': [9180, 9183],
  'Legendary Relic': [7829, 7792],
  'Ad Infinitum': [2351, 2557, 2368, 2295],
  '@gen3': [6573, 6576, 6590, 6633, 6658, 6562, 6558, 6698, 6699, 6702, 6771, 6772, 6773, 6813, 6814, 6815, 6848, 6866, 6878, 6851],
  '@envoy': [2646, 3012],
  '@obsidian': [7128, 7051, 7096, 7098, 7214, 7219, 7240, 8064, 7802, 8093],
  '@selachimorpha': [8869],
  '@rune': [7796],
  '@sigil': [7788],
};
COLL['H.O.P.E.'] = COLL.HOPE;

/** Succès (collections) à suivre pour une entrée du catalogue. */
export function collectionsFor(entry) {
  const n = entry.en?.name || '';
  if (COLL[n]) return COLL[n];
  if (entry.sub === 'gen3') return COLL['@gen3'];
  if (entry.cat === 'armor') {
    if (/Envoy/.test(n)) return COLL['@envoy'];
    if (/Obsidian/.test(n)) return COLL['@obsidian'];
    if (/Selachimorpha/.test(n)) return COLL['@selachimorpha'];
  }
  if (entry.cat === 'rune') return COLL['@rune'];
  if (entry.cat === 'sigil') return COLL['@sigil'];
  if (entry.cat === 'relic') return COLL['Legendary Relic'];
  return [];
}

// ---------------------------------------------------------------- guides (LEG-06)
const BUS = 'https://www.lebusmagique.fr/pages/';
// ~ = succes/les-collections/   ! = extension/
const ACH_GUIDE_RAW = `
2177 ~armes-legendaires/la-herse-i-la-masse-experimentale.html
2180 ~armes-legendaires/rodgort-i.html
2183 ~armes-legendaires/crepuscule-iii-demi-jour.html
2184 ~armes-legendaires/crepuscule-ii-l-epee-nocturne-perfectionnee.html
2187 ~armes-legendaires/bifrost-iii-la-legende.html
2193 ~armes-legendaires/kudzu-i-l-arc-long-experimental.html
2213 ~armes-legendaires/le-menestrel-ii-le-focus-perfectionne.html
2232 ~armes-legendaires/frenesie-ii-le-fusil-harpon-perfectionne.html
2241 ~armes-legendaires/le-mastodonte-ii-le-marteau-perfectionnee.html
2242 ~armes-legendaires/le-menestrel-iii-le-barde.html
2250 ~armes-legendaires/espoir-iv-le-catalyseur.html
2253 ~armes-legendaires/aurore-i-l-epee-diurne-experimentale.html
2260 ~armes-legendaires/brame-iii-hurlement.html
2268 ~armes-legendaires/astralaria-iv-le-cosmos.html
2270 ~armes-legendaires/brame-i-le-cor-de-guerre-experimental.html
2278 ~armes-legendaires/aurore-ii-l-epee-diurne-perfectionnee.html
2280 ~armes-legendaires/predateur-iii-le-chasseur.html
2288 ~armes-legendaires/jamais-plus-ii-baton-de-bois-corbeau.html
2291 ~armes-legendaires/la-herse-ii-masse-perfectionnee.html
2295 ~sacs-a-dos-legendaires/sac-a-dos-legendaire-ad-infinitum.html
2296 ~armes-legendaires/sandekrait-iii-poison.html
2306 ~armes-legendaires/kamohoali-i-kotaki-ii-la-lance-perfectionnee.html
2311 ~armes-legendaires/kudzu-ii-l-arc-long-perfectionne.html
2313 ~armes-legendaires/le-menestrel-i-le-focus-experimental.html
2336 ~armes-legendaires/jamais-plus-iii-le-baton-corbeau.html
2351 ~sacs-a-dos-legendaires/ad-infinitum-i-limite-finie.html
2354 ~armes-legendaires/espoir-ii-developpement.html
2355 ~armes-legendaires/eclair-i-l-epee-experimentale.html
2356 ~armes-legendaires/eclair-ii-l-epee-perfectionnee.html
2368 ~sacs-a-dos-legendaires/ad-infinitum-iii-sans-limite.html
2383 ~armes-legendaires/kudzu-iii-feuille-de-kudzu.html
2389 ~armes-legendaires/repartie-i-le-pistolet-experimental.html
2390 ~armes-legendaires/les-propheties-du-chercheur-de-la-flamme-ii-le-bouclier-perfectionne.html
2391 ~armes-legendaires/meteorologicus-ii-le-sceptre-perfectionne.html
2393 ~armes-legendaires/givrecroc-iii-dent-de-givrecroc.html
2409 ~armes-legendaires/frenesie-ii-rage.html
2420 ~armes-legendaires/crepuscule-i-l-epee-nocturne-experimentale.html
2428 ~armes-legendaires/reveur-iii-l-amant.html
2433 ~armes-legendaires/astralaria-iii-le-mechanisme.html
2438 ~armes-legendaires/mastodonte-i-le-marteau-experimental.html
2441 ~armes-legendaires/meteorologicus-i-le-sceptre-experimental.html
2447 ~armes-legendaires/astralaria-ii.html
2449 ~armes-legendaires/meteorologicus-iii-tempete.html
2450 ~armes-legendaires/espoir-i-recherche.html
2458 ~armes-legendaires/incineratrice-ii-la-dague-perfectionnee.html
2468 ~armes-legendaires/le-mastodonte-iii-le-colosse.html
2478 ~armes-legendaires/givrecroc-i-la-hache-experimentale.html
2479 ~armes-legendaires/les-propheties-du-chercheur-de-la-flamme-i-le-bouclier-experimental.html
2480 ~armes-legendaires/eclair-iii-atomisation.html
2481 ~armes-legendaires/reveur-i-l-arc-court-experimental.html
2483 ~armes-legendaires/sandekrait-i-le-trident-experimental.html
2498 ~armes-legendaires/repartie-ii-le-pistolet-perfectionne.html
2500 ~armes-legendaires/bifrost-ii-le-baton-perfectionne.html
2502 ~armes-legendaires/incineratrice-iii-etincelle.html
2503 ~armes-legendaires/le-predateur-ii-le-fusil-perfectionne.html
2522 ~armes-legendaires/sandekrait-ii-le-trident-perfectionne.html
2524 ~armes-legendaires/repartie-iii-fusil-du-chaos.html
2528 ~armes-legendaires/jamais-plus-i-branche-de-bois-corbeau.html
2530 ~armes-legendaires/le-bifrost-i-le-baton-experimental.html
2534 ~armes-legendaires/predateur-i-le-fusil-experimental.html
2535 ~armes-legendaires/kamohoali-i-kotaki-iii-carcharias.html
2536 ~armes-legendaires/les-propheties-du-chercheur-de-la-flamme-iii-l-elu.html
2550 ~armes-legendaires/jamais-plus-iv-esprit-du-corbeau.html
2556 ~armes-legendaires/espoir-iii-prototype.html
2557 ~sacs-a-dos-legendaires/ad-infinitum-ii-limite-superieure.html
2564 ~armes-legendaires/incineratrice-i-la-dague-experimentale.html
2571 ~armes-legendaires/astralaria-i-la-machine.html
2588 ~armes-legendaires/brame-ii-le-cor-de-guerre-perfectionne.html
2596 ~armes-legendaires/rodgort-ii-la-torche-perfectionnee.html
2606 ~armes-legendaires/givrecroc-ii-hache-perfectionnee.html
2610 ~armes-legendaires/reveur-ii-l-arc-court-perfectionne.html
2630 ~armes-legendaires/aurore-iii-aube.html
2637 ~armes-legendaires/frenesie-i-le-fusil-harpon-experimental.html
2642 ~armes-legendaires/kamohoali-i-kotaki-i-la-lance-experimentale.html
2646 ~armure-legendaire/armure-d-emissaire-i-l-armure-experimentale.html
2913 ~armes-legendaires/chuka-et-champawat-iv-livre-infantile.html
2920 ~armes-legendaires/chuka-et-champawat-i-journal-du-chasseur.html
2921 ~armes-legendaires/chuka-et-champawat-ii-l-embuscade.html
2933 ~armes-legendaires/chuka-et-champawat-iv-promenade-isolee.html
2943 ~armes-legendaires/chuka-et-champawat-iv-guide-d-entrainement-du-tigre.html
2946 ~armes-legendaires/chuka-et-champawat-iii-journal-du-naturaliste.html
2951 ~armes-legendaires/chuka-et-champawat-iii-tigris.html
2974 ~armes-legendaires/chuka-et-champawat-iv-une-famille-originale.html
2990 ~armes-legendaires/chuka-et-champawat-i-la-chasse.html
3012 ~armure-legendaire/
3489 ~colifichets-legendaires/aurora-ii-renforcement.html
3522 ~colifichets-legendaires/aurora-eveil/
3707 !gw2-pof/rives-de-l-elon/succes-chasse-au-voldecume.html
4035 ~colifichets-legendaires/coalescence-i-illimitee.html
4205 !s4/domaine-de-kourna/acquisition-du-scaraboule/selle-de-scarabee.html
4265 !s4/domaine-de-kourna/acquisition-du-scaraboule/jus-de-scarabe.html
4270 !s4/domaine-de-kourna/acquisition-du-scaraboule/nourriture-de-scarabee.html
4412 ~colifichets-legendaires/coalescence-ii-le-cadeau.html
4667 !s4/chute-draconique/acquisition-du-dracaille/fievre-de-dracaille.html
4675 !s4/chute-draconique/acquisition-du-dracaille/dracailles-penibles.html
4693 !s4/chute-draconique/acquisition-du-dracaille/elevage-de-dracailles.html
4707 !s4/chute-draconique/acquisition-du-dracaille/ecailles-de-dracaille.html
4712 !s4/chute-draconique/acquisition-du-dracaille/sauvetage-de-dracailles.html
4714 !s4/chute-draconique/acquisition-du-dracaille/dracailles-nouveau-nes.html
4719 !s4/chute-draconique/acquisition-du-dracaille/remede-de-dracaille.html
4745 !s4/chute-draconique/acquisition-du-dracaille/a-dos-de-dracaille.html
4762 ~colifichets-legendaires/vision-i-eveil/
4771 ~colifichets-legendaires/vision-ii-prevoyance.html
4805 ~colifichets-legendaires/coalescence-iii-apogee.html
6558 !gw2-eod/les-facettes-legendaires-d-aurene/la-facette-de-l-ombre-et-de-la-mort.html
6633 !gw2-eod/les-facettes-legendaires-d-aurene/la-facette-de-la-flore-et-de-l-esprit.html
6698 !gw2-eod/les-facettes-legendaires-d-aurene/la-facette-du-cristal-et-de-la-furie-kralkatorrik.html
6773 !gw2-eod/les-facettes-legendaires-d-aurene/la-facette-de-la-glace-et-de-la-persuasion-jormag.html
6815 !gw2-eod/les-facettes-legendaires-d-aurene/la-facette-du-feu-et-de-la-desolation-primordius.html
6866 !gw2-eod/les-facettes-legendaires-d-aurene/la-facette-de-l-eau-et-de-la-vie-soo-won.html
7051 ~armure-legendaire/empreintres-astrales.html
7096 ~armure-legendaire/pulsation-astrale.html
7098 ~armure-legendaire/allure-astrale.html
7128 ~armure-legendaire/une-voie-legendaire-dons-astraux.html
7214 ~armure-legendaire/pensee-astrale.html
7219 ~armure-legendaire/etreinte-astrale.html
7240 ~armure-legendaire/foulee-astrale.html
7792 guides/armurerie-legendaire/colifichets-legendaires/relique-legendaire.html
7829 guides/armurerie-legendaire/colifichets-legendaires/relique-legendaire.html
8064 guides/armurerie-legendaire/armures-legendaires/armure-legendaire-d-obsidienne/armure-legendaire-d-obsidienne-impregnee-t2.html
8093 guides/armurerie-legendaire/armures-legendaires/armure-legendaire-d-obsidienne/armure-legendaire-d-obsidienne-impregnee-t2.html
7802 guides/armurerie-legendaire/armures-legendaires/armure-legendaire-d-obsidienne/armure-legendaire-d-obsidienne-t1.html
8714 !gw2-jw/sacs-a-dos-legendaires/orrax-conjure.html
8723 !gw2-jw/sacs-a-dos-legendaires/cauchemars-innommes.html
8730 !gw2-jw/sacs-a-dos-legendaires/cauchemars-innommes.html
8743 !gw2-jw/sacs-a-dos-legendaires/cauchemars-innommes.html
8750 !gw2-jw/sacs-a-dos-legendaires/cauchemars-innommes.html
8761 !gw2-jw/sacs-a-dos-legendaires/cauchemars-innommes.html
8442 !gw2-jw/lance-legendaire-klobjarne-geirr/
8444 !gw2-jw/lance-legendaire-klobjarne-geirr/
8449 !gw2-jw/lance-legendaire-klobjarne-geirr/
8505 !gw2-jw/lance-legendaire-klobjarne-geirr/
8278 !gw2-jw/lance-legendaire-klobjarne-geirr/
8447 !gw2-jw/lance-legendaire-klobjarne-geirr/
8869 ~armure-legendaire/clvoe-obtention-d-agaleus.html
9180 guides/armurerie-legendaire/colifichets-legendaires/ete-infini.html
9183 ~colifichets-legendaires/rayonnement-du-dieu-soleil.html
7796 guides/armurerie-legendaire/runes-et-cachets-legendaires/
7788 guides/armurerie-legendaire/runes-et-cachets-legendaires/les-cachets-d-armes.html
`;
const expand = (p) => BUS + p.replace(/^~/, 'succes/les-collections/').replace(/^!/, 'extension/');
export const ACH_GUIDE = Object.fromEntries(ACH_GUIDE_RAW.trim().split('\n').map((l) => { const [id, p] = l.trim().split(/\s+/); return [Number(id), expand(p)]; }));

/** Guide général (Bus Magique) d'une entrée du catalogue. */
export function guideFor(entry) {
  const n = entry.en?.name || '';
  const G = 'guides/armurerie-legendaire/';
  if (entry.cat === 'weapon') {
    if (entry.sub === 'gen3') return BUS + `${G}armes-legendaires/armes-legendaires-end-of-dragons.html`;
    if (entry.sub === 'gen2') return BUS + (['Astralaria', 'Nevermore', 'HOPE', 'H.O.P.E.', 'Chuka and Champawat'].includes(n)
      ? `${G}armes-legendaires/armes-legendaires-d-heart-of-thorns-et-du-monde-vivant-gen2.html`
      : `${G}armes-legendaires/precurseurs-saison-3.html`);
    if (entry.sub === 'recent') return BUS + (n === 'Klobjarne Geirr' ? 'extension/gw2-jw/lance-legendaire-klobjarne-geirr/' : `${G}armes-legendaires/armes-legendaires-janthir-wilds.html`);
    return BUS + `${G}armes-legendaires/les-armes-legendaires.html`;
  }
  if (entry.cat === 'armor') {
    if (entry.src === 'obsidian') return BUS + `${G}armures-legendaires/armure-legendaire-d-obsidienne/armure-legendaire-d-obsidienne-t1.html`;
    if (entry.src === 'raid') return BUS + `${G}armure-legendaire.html`;
    if (/Selachimorpha/.test(n)) return BUS + `${G}armures-legendaires/selachimorphe.html`;
    if (entry.sub === 'wvw') return BUS + 'guides/mcm/l-armure-legendaire-en-mcm.html';
    if (entry.sub === 'pvp') return BUS + 'guides/jcj/l-armure-legendaire-jcj.html';
    return BUS + `${G}armures-legendaires/`;
  }
  if (entry.cat === 'trinket') {
    const t = { Conflux: 'confluence.html', Transcendence: 'transcendance.html', 'Endless Summer': 'ete-infini.html' }[n];
    return BUS + `${G}colifichets-legendaires/${t || ''}`;
  }
  if (entry.cat === 'back') {
    const b = { 'The Ascension': 'guides/jcj/odd-legendaire-l-ascension.html', Warbringer: 'guides/mcm/porteguerre-dorsale-legendaire.html', 'Ad Infinitum': 'succes/les-collections/sacs-a-dos-legendaires/sac-a-dos-legendaire-ad-infinitum.html', 'Orrax Manifested': 'extension/gw2-jw/sacs-a-dos-legendaires/orrax-conjure.html' }[n];
    return BUS + (b || `${G}objets-de-dos-legendaires/`);
  }
  if (entry.cat === 'relic') return BUS + `${G}colifichets-legendaires/relique-legendaire.html`;
  if (entry.cat === 'rune' || entry.cat === 'sigil') return BUS + `${G}runes-et-cachets-legendaires/`;
  return BUS + G;
}

export const wikiFr = (q) => `https://wiki-fr.guildwars2.com/index.php?search=${encodeURIComponent(q)}`;
export const wikiEn = (q) => `https://wiki.guildwars2.com/index.php?search=${encodeURIComponent(q)}`;
