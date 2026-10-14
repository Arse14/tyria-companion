// Succès qui rapportent un point de maîtrise (récompense « Mastery » de /v2/achievements).
// Liste officielle extraite de l'API GW2 le 2026-09-27 (909 succès), organisée selon les pages
// « Liste des points de maîtrise » du Bus Magique (lebusmagique.fr), avec le lien de leur guide.
// Format : #Région  @Section  >chemin du guide (relatif à https://www.lebusmagique.fr/pages/)  puis les ids.
//          %Région ids… : succès à maîtrise non référencés par le Bus Magique (groupés par catégorie API).
// v0.92 — les 15 succès de « Code of Creation » (15/09/2026), jusque-là non classés, sont rangés dans la
// région Magic (ids et noms vérifiés sur l'API officielle /v2/achievements ; guides rédigés dans
// data/mastery-guides.js tant que le Bus Magique n'a pas de page intégrée).

export const BUS_BASE = 'https://www.lebusmagique.fr/pages/';

// Régions de maîtrise (codes de l'API) → extension, icône officielle, pages du Bus Magique.
// total/requis : points disponibles / nécessaires pour tout débloquer (d'après le Bus Magique).
// v0.92 — « need » vérifié avec l'API officielle (/v2/masteries, somme des point_cost des lignes de la région,
// relevé le 2026-10-14) : Janthir Wilds 90 (et non 77 : lignes Contrôle des ombres mursaat et niveaux 6-7
// d'Aménagement de pavillon ajoutés depuis la page du Bus) ; Visions of Eternity 67 = 53 + 14 de la ligne
// « Amplification de brèche » (Rift Amplification, id 48) ajoutée par Code of Creation le 15/09/2026.
export const MASTERY_REGIONS = [
  { id: 'Tyria', exp: 'Central Tyria', name: { fr: 'Tyrie centrale', en: 'Central Tyria' }, color: '#d9432e', need: 49, bus: 'guides/maitrises/liste-des-points-de-maitrise/tyrie-centrale.html' },
  { id: 'Maguuma', exp: 'Heart of Thorns', name: { fr: 'Cœur de Maguuma', en: 'Heart of Maguuma' }, color: '#3fbf4a', need: 144, bus: 'guides/maitrises/liste-des-points-de-maitrise/coeur-de-maguuma.html' },
  { id: 'Desert', exp: 'Path of Fire', name: { fr: 'Désert de cristal', en: 'Crystal Desert' }, color: '#a24bd1', need: 110, bus: 'guides/maitrises/liste-des-points-de-maitrise/desert-de-cristal.html' },
  { id: 'Tundra', exp: 'Icebrood Saga', name: { fr: 'Épopée du givre', en: 'Icebrood Saga' }, color: '#3aa3c9', need: 63, bus: 'guides/maitrises/liste-des-points-de-maitrise/epopee-du-givre.html' },
  { id: 'Jade', exp: 'End of Dragons', name: { fr: 'Cantha (End of Dragons)', en: 'Cantha (End of Dragons)' }, color: '#2fd0c4', need: 89, bus: 'guides/maitrises/liste-des-points-de-maitrise/points-de-maitrise-de-end-of-dragons.html' },
  { id: 'Sky', exp: 'Secrets of the Obscure', name: { fr: 'Secrets of the Obscure', en: 'Secrets of the Obscure' }, color: '#e0a526', need: 88, bus: 'guides/maitrises/liste-des-points-de-maitrise/points-de-maitrise-de-secrets-of-the-obscure.html' },
  { id: 'Wild', exp: 'Janthir Wilds', name: { fr: 'Janthir Wilds', en: 'Janthir Wilds' }, color: '#4a6fe0', need: 90, bus: 'extension/gw2-jw/maitrises-jw/points-de-maitrise-de-janthir-wilds.html' },
  { id: 'Magic', exp: 'Visions of Eternity', name: { fr: 'Visions of Eternity', en: 'Visions of Eternity' }, color: '#ec6a3c', need: 67, bus: 'extension/gw2-voe/maitrises-voe/points-de-maitrise-de-visions-of-eternity.html' },
];
export const REGION_BY_ID = Object.fromEntries(MASTERY_REGIONS.map((r) => [r.id, r]));
export const masteryIcon = (region) => `assets/map/mastery-${String(region || 'tyria').toLowerCase()}.png`;

export const busUrl = (path) => (!path ? '' : /^https?:/.test(path) ? path : path.startsWith('/') ? `https://www.lebusmagique.fr${path}` : BUS_BASE + path);

const RAW = `
#Tyria
@Chroniques : Saison vivante 2
>mises-a-jour-passees/chroniques/journal-d-histoire-a-l-oree-de-maguuma.html
1641 1796
>mises-a-jour-passees/chroniques/journal-d-histoire-emprise-malefique.html
1659 1795
>mises-a-jour-passees/chroniques/journal-d-histoire-l-ombre-du-dragon-1-partie.html
1674 1784
>mises-a-jour-passees/chroniques/journal-d-histoire-l-ombre-du-dragon-2-partie.html
1700 1790
>mises-a-jour-passees/chroniques/journal-d-histoire-le-spectre-du-temps.html
1783 1785
>mises-a-jour-passees/chroniques/journal-d-histoire-la-voie-des-ronces.html
1822 1816
>mises-a-jour-passees/chroniques/journal-d-histoire-les-graines-de-la-verite.html
1826 1827
>mises-a-jour-passees/chroniques/journal-d-histoire-le-point-de-non-retour.html
2060 2054
@Contrées sauvages d'argent
>mises-a-jour-passees/les-contrees-sauvages-d-argent/les-contrees-sauvages-d-argent-les-succes.html
1801 1802 1803 1799 1804 1835
>mises-a-jour-passees/les-contrees-sauvages-d-argent/puzzle-de-saut-caverne-de-la-dune-de-sable.html
1834
@Cimesèche
>mises-a-jour-passees/col-aride/col-aride-zone-2-les-succes.html
1654
@Héros
>
690
>expeditions/donjons/
121
>
137
@Explorateur
>/cartelbm
335
>mises-a-jour-passees/reconstruction-arche/exterminateur-de-l-arche-du-lion.html
2128
@Mode
>
223
@Puzzle de sauts
>expeditions/puzzle-jump.html#ma8
367
@Boss
>
2202
>succes/general/succes-triple-terreur.html
2474 2169 2620 1342 1459
>succes/general/succes-boss-tequatl.html
910
>mises-a-jour-passees/semaine-du-boss/succes-boss-tequatl.html
900
@Histoires secondaires
>succes/histoires-annexes/preservation-de-la-magie.html
3712
>succes/histoires-annexes/justice-de-la-lame.html
3575
>succes/histoires-annexes/chasseur-de-transferts.html
3099
@Fractales des Brumes
>expeditions/fractales-des-brumes/fractale-volcanique.html
391
>expeditions/fractales-des-brumes/le-complexe-souterrain.html
392
>expeditions/fractales-des-brumes/ocean-solide.html
393
>expeditions/fractales-des-brumes/fractale-du-marais.html
394
>expeditions/fractales-des-brumes/flanc-de-falaise.html
395
>expeditions/fractales-des-brumes/non-classee.html
396
>expeditions/fractales-des-brumes/fractale-aveugleneige.html
397
>expeditions/fractales-des-brumes/fractale-des-ruines-aquatiques.html
398
>expeditions/fractales-des-brumes/fractale-du-champ-de-bataille-urbain.html
399
>expeditions/fractales-des-brumes/fractale-etherlame.html
1189
>expeditions/fractales-des-brumes/capitaine-mai-trin-second-horrik.html
1191
>expeditions/fractales-des-brumes/le-reacteur-thaumanova.html
1190
>expeditions/fractales-des-brumes/fractale-de-l-alliance-de-la-fournaise.html
1193
>expeditions/fractales-des-brumes/boss-de-la-fusion.html
1192
>
4024
>expeditions/fractales-des-brumes/fractale-de-l-observatoire-detruit.html
3513
>expeditions/fractales-des-brumes/fractale-des-cauchemars.html
3209
@Collections basiques
>
1754
@Collections rares
>succes/les-collections/collections-rares/collection-armes-ambrite.html
1749
>succes/les-collections/collections-rares/collection-rare-vetements-eleves.html
1734
>succes/les-collections/collections-rares/collection-rare-bioluminescence.html
1782
>succes/les-collections/collections-rares/collection-rare-specialiste-des-fractales.html
1712
>succes/les-collections/collections-rares/collection-rare-specialiste-des-fractales-dorees.html
2279
@Sources de connaissance
>succes/general/connaissances-des-points-de-maitrise/
3501 3530 3504 3534 3539 3543 3526 3531 3476
#Maguuma
@Chroniques : Histoire d'Heart of Thorns
>gw2-hearth-of-thorns/oree-d-emeraude/acte-1-succes.html
2314 2264 2440 2315 2178 2201
>gw2-hearth-of-thorns/bassin-aurique/acte-2-succes.html
2509 2320 2627 2527 2501
>gw2-hearth-of-thorns/profondeurs-verdoyantes/acte-3-succes.html
2364 2531 2581 2443 2392
>gw2-hearth-of-thorns/repli-du-dragon/acte-4-succes.html
2397 2577 2472
@Exploration
>gw2-hearth-of-thorns/oree-d-emeraude/oree-d-emeraude-succes-explo.html
2281 2566 2343
>gw2-hearth-of-thorns/oree-d-emeraude/succes-chasseur-de-totems-de-la-jungle.html
2489 2573
>gw2-hearth-of-thorns/bassin-aurique/bassin-aurique-succes-explo.html
2634 2417 2194 2614 2568
>gw2-hearth-of-thorns/profondeurs-verdoyantes/profondeurs-verdoyantes-succes-explo.html
2613 2625 2615 2237 2371 2155 2579 2286 2299 2436 2172 2321
@Marais de la pierre de sang
>mises-a-jour-passees/chroniques-s3/hors-des-ombres.html
3065
@Exploration
>gw2-heart-of-thorns/marais-de-la-pierre-de-sang/hors-des-ombres.html
3081 3073 3049
@Sources de connaissance de maîtrise
>gw2-heart-of-thorns/marais-de-la-pierre-de-sang/hors-des-ombres.html#maitrise
3061 3078
@Baie des braises
>gw2-hearth-of-thorns/baie-des-braises/l-embrasement-baie-des-braises.html
3122 3136
@Exploration
>gw2-hearth-of-thorns/baie-des-braises/puzzle-jump-saut-de-volcan.html
3119
>gw2-hearth-of-thorns/baie-des-braises/l-embrasement-baie-des-braises.html
3133 3104
@Sources de connaissance de maîtrise
>gw2-hearth-of-thorns/baie-des-braises/l-embrasement-baie-des-braises.html
3116 3103
@Confins de Givramer
>gw2-hearth-of-thorns/fissure-dans-la-glace/fissure-dans-la-glace.html
3224
@Exploration
>gw2-hearth-of-thorns/fissure-dans-la-glace/fissure-dans-la-glace.html#quaggan
3214
@Sources de connaissance de maîtrise
>gw2-hearth-of-thorns/fissure-dans-la-glace/fissure-dans-la-glace.html#maitrise
3174 3217 3240
@Lac Doric
>gw2-hearth-of-thorns/lac-doric/la-tete-du-serpent.html
3340
@Exploration
>gw2-hearth-of-thorns/lac-doric/puzzle-c-est-un-piege-labyrinthe-secret-piege-de-noran.html
3288
>gw2-hearth-of-thorns/lac-doric/la-tete-du-serpent.html
3344 3333 3365
@Sources de connaissance de maîtrise
>gw2-hearth-of-thorns/lac-doric/la-tete-du-serpent.html#maitrise
3358 3377 3284 3350
@Mont Draconis
>gw2-hearth-of-thorns/mont-draconis/point-d-ignition.html
3422
@Exploration
>gw2-hearth-of-thorns/mont-draconis/puzzle-de-saut-ascension-brulante.html
3412
>gw2-hearth-of-thorns/mont-draconis/des-yeux-scrutateurs.html
3420
>gw2-hearth-of-thorns/mont-draconis/point-d-ignition.html
3424 3428
@Sources de connaissance de maîtrise
>gw2-hearth-of-thorns/mont-draconis/point-d-ignition.html#maitrise
3418 3404 3431
@Plage des Sirènes
>gw2-heart-of-thorns/plage-des-sirenes/le-bout-du-chemin.html#chronique
3516 3507 3485 3470
@Exploration
>gw2-heart-of-thorns/plage-des-sirenes/le-bout-du-chemin.html
3546 3521
>gw2-heart-of-thorns/plage-des-sirenes/maitre-conteur.html
3487
>gw2-heart-of-thorns/plage-des-sirenes/le-bout-du-chemin.html
3473
@Sources de connaissance de maîtrise
>gw2-heart-of-thorns/plage-des-sirenes/le-bout-du-chemin.html#maitrises
3506 3490 3475 3508 3477
@4 - Vallée des esprits
>succes/raids/vallee-des-esprits-succes.html
2654 2667 2659 2653
@6 - Passage de la rédemption
>succes/raids/passage-de-la-redemption-succes.html
2824 2826 2835 2830 2836 2821
@4 - Forteresse des Fidèles
>succes/raids/forteresse-des-fideles-succes.html
3024 3014 3019 3017
@4 - Bastion du pénitent
>succes/raids/bastion-du-penitent-succes.html
3321 3349 3364 3347
#Desert
@Acte 1
>gw2-pof/oasis-de-cristal/path-of-fire-acte-1.html
3808 3730 3622
@Acte 2
>gw2-pof/hautes-terres-du-desert/path-of-fire-acte-2.html
3566 3580 3733 3664
@Acte 3
>gw2-pof/rives-de-l-elon/path-of-fire-acte-3.html
3588 3673 3581 3672 3631
@Oasis de cristal
>gw2-pof/oasis-de-cristal/l-oasis-de-cristal.html#primes
3773
>gw2-pof/oasis-de-cristal/l-oasis-de-cristal.html#memoire
3644
>gw2-pof/oasis-de-cristal/histoire-perdue-de-l-oasis-de-cristal.html
3625
>gw2-pof/oasis-de-cristal/succes-pelerins-perdus.html
3551
>gw2-pof/oasis-de-cristal/l-oasis-de-cristal.html#gorgee
3744
>gw2-pof/oasis-de-cristal/succes-renes-de-raptor.html
3570
@Hautes-terres du désert
>gw2-pof/hautes-terres-du-desert/histoire-perdue-des-hautes-terres-du-desert.html
3594
>gw2-pof/hautes-terres-du-desert/succes-randonee-a-dos-de-frappesol.html
3884
@Rives de l'Elon
>gw2-pof/rives-de-l-elon/succes-chasse-au-voldecume.html
3707
>gw2-pof/rives-de-l-elon/succes-chasseur-magique.html
3669
>gw2-pof/rives-de-l-elon/rives-de-l-elon.html#chute
3833
>gw2-pof/rives-de-l-elon/histoire-perdue-des-rives-de-l-elon.html
3632
>gw2-pof/rives-de-l-elon/rives-de-l-elon.html#exaltes
3590
>gw2-pof/rives-de-l-elon/succes-pisteuse-d-equipement.html
3849
@La Désolation
>gw2-pof/la-desolation/histoire-perdue-de-la-desolation.html
3633
>gw2-pof/la-desolation/la-desolation.html#honneur
3728
>gw2-pof/la-desolation/la-desolation.html#soufre
3857
>gw2-pof/la-desolation/le-chemin-des-dieux.html
3593
>gw2-pof/la-desolation/succes-reconnaissance-des-chacals.html
3871
@Domaine de Vabbi
>gw2-pof/domaine-de-vabbi/histoire-perdue-du-domaine-de-vabbi.html
3555
>gw2-pof/domaine-de-vabbi/domaine-de-vabbi.html#juaruadun
3872
>gw2-pof/domaine-de-vabbi/domaine-de-vabbi.html#kaadsseo
3643
>gw2-pof/domaine-de-vabbi/domaine-de-vabbi.html#yitfei
3836
>gw2-pof/domaine-de-vabbi/domaine-de-vabbi.html#zomi
3667
>gw2-pof/domaine-de-vabbi/domaine-de-vabbi.html#kumaa
3628
>gw2-pof/domaine-de-vabbi/domaine-de-vabbi.html#jilai
3851
>gw2-pof/domaine-de-vabbi/domaine-de-vabbi.html#yoonam
3775
>gw2-pof/domaine-de-vabbi/domaine-de-vabbi.html#ziadih
3653
@Salles des chaînes
>
4016
@Gambit de Forgeconte
>
4395 4396
@Domaine d'Istan - Épisode 1 : Aube
>
3996 3992
>gw2-pof/domaine-d-istan/aube.html
4029 4026 3981
@Îles de Ventesable - Épisode 2 : Un bug dans le système
>gw2-pof/iles-de-ventesable/un-bug-dans-le-systeme.html
4125 4150 4134 4096
@Domaine de Kourna - Épisode 3 : Longue vie à la liche
>gw2-pof/domaine-de-kourna/tsa.html
4256
>gw2-pof/domaine-de-kourna/acquisition-du-scaraboule/nourriture-de-scarabee.html
4270
>gw2-pof/domaine-de-kourna/longue-vie-a-la-liche.html
4206 4255 4213 4228 4261
@Promontoire de Jahai - Épisode 4 : Guidés par une étoile
>gw2-pof/promontoire-de-jahai/guides-par-une-etoile.html
4358 4360 4413 4368 4380 4405 4411 4386
@Pics de Chef-Tonnerre - Épisode 5 : Quitte ou double
>
4617 4515 4564 4567
>gw2-pof/pics-de-chef-tonnerre/armes-de-sang-de-dragon.html
4577
>gw2-pof/pics-de-chef-tonnerre/quitte-ou-double.html
4543 4525 4578 4524
@Chute draconique - Épisode 6 : Guerre éternelle
>
4747 4742
>gw2-pof/chute-draconique/acquisition-du-dracaille/a-dos-de-dracaille.html
4745
>gw2-pof/chute-draconique/guerre-eternelle.html
4690 4735 4664 4685 4741 4701
#Tundra
@Vallée de Grothmar - Prologue : Liés par le sang (3)
>gw2-pof/l-epopee-du-givre/vallee-de-grothmar/lies-par-le-sang.html#divers
5082
>gw2-pof/l-epopee-du-givre/vallee-de-grothmar/lies-par-le-sang.html#maitrise
5111 5128
@Frontière Est de Bjora - Épisode 1 : Murmure dans la nuit (10)
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/murmure-dans-la-nuit/murmure-dans-la-nuit.html#intro
5031
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/murmure-dans-la-nuit/murmure-dans-la-nuit.html#realiser
5011
>gw2-pof/frontiere-de-bjora/famine.html
5020
>gw2-pof/frontiere-de-bjora/chasseur-de-tresor-de-la-frontiere-de-bjora.html
5054
>gw2-pof/frontiere-de-bjora/maitre-de-la-forge-ancestrale.html
5035
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/murmure-dans-la-nuit/murmure-dans-la-nuit.html#explo
5017
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/murmure-dans-la-nuit/murmure-dans-la-nuit.html#maitrise
5057 5041 5058 5043
@Frontière Ouest de Bjora - Épisode 2 : Une ombre dans la glace (10)
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/une-ombre-dans-la-glace/ombre-dans-la-glace.html#idolatrie
5113
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/une-ombre-dans-la-glace/mise-en-lumiere.html
5146
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/une-ombre-dans-la-glace/ombre-dans-la-glace.html#explo
5138 5112
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/une-ombre-dans-la-glace/drakkar.html#succes
5142
>gw2-pof/frontiere-de-bjora/ombre-dans-la-glace.html
5141
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/une-ombre-dans-la-glace/ombre-dans-la-glace.html#mission
5118
>gw2-pof/l-epopee-du-givre/frontiere-de-bjora/une-ombre-dans-la-glace/ombre-dans-la-glace.html#maitrise
5129 5090 5088
@Côte Sud de Bruinebois - Épisode 3 : Pas de quartier (17)
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/pas-de-quartier.html
5291 5329
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/pas-de-quartier.html#realiser
5262
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/pas-de-quartier.html#caches
5297
>succes/les-collections/collections-rares/mdt-collectionneur-d-armes-des-tengu.html
5252
>succes/les-collections/collections-rares/mdt-collectionneur-d-armements-d-invoque-tempete.html
5271
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/pas-de-quartier.html#gloirea
5298 5308
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/pas-de-quartier.html#maitrise
5303 5336 5326 5333
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/pas-de-quartier.html#missionattaque
5247
@Côte Nord de Bruinebois - Épisode 4 : L'emprise Jormag (12)
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/l-emprise-de-jormag/l-emprise-de-jormag.html
5366 5403 5364 5420
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/l-emprise-de-jormag/debusqueur-de-tresor.html
5414
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/l-emprise-de-jormag/l-emprise-de-jormag.html
5410
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/l-emprise-de-jormag/renouveau-spirituel.html
5423
>gw2-pof/l-epopee-du-givre/cote-de-bruinebois/l-emprise-de-jormag/l-emprise-de-jormag.html#maitrise
5415 5421 5374 5378 5396
@Champions - Chapitre 1 : Trêve (6)
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-p-province-de-metrica.html
5517
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-p-terres-sauvages-de-brisban.html
5498
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-p-champs-de-gendarran.html
5533
>succes/les-collections/collections-rares/apd-collectionneur-d-armements-d-invoque-tempete-volcaniques.html
5545
@Champions - Chapitre 2 : Pouvoir (6)
>gw2-pof/l-epopee-du-givre/champions/champions-chapitre-2-pouvoir.html
5580 5596
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-p-champs-de-ruine.html
5536
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-p-pics-de-chef-tonnerre.html
5540
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-j-lac-doric.html
5504
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-j-congeres-d-antreneige.html
5502
@Champions - Chapitre 3 : Équilibre (6)
>gw2-pof/l-epopee-du-givre/champions/champions-chapitre-3-equilibre.html
5544 5658
>gw2-pof/l-epopee-du-givre/champions/champions-chapitre-3-equilibre.html#med
5489
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-j-foret-de-caledon.html
5478
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-j-cote-de-la-maree-sanglante.html
5485
>gw2-pof/l-epopee-du-givre/champions/missions-d-endiguement/med-j-montee-de-flambecoeur.html
5515
@Champions - Chapitre 4 : Châtiment (2)
>gw2-pof/l-epopee-du-givre/champions/champions-chapitre-4-chatiment.html
5512
@Tempête de dragons (4)
>gw2-pof/l-epopee-du-givre/champions/tempete-de-dragon.html
5694 5701 5710 5699
#Jade
@Acte 1
>gw2-eod/chroniques/end-of-dragons-acte-1.html
6090
>gw2-eod/chroniques/end-of-dragons-acte-1.html#vieu
6199
>gw2-eod/chroniques/end-of-dragons-acte-1.html#expa
6126
>gw2-eod/chroniques/end-of-dragons-acte-1.html#indi
6134
>gw2-eod/chroniques/end-of-dragons-acte-1.html#pira
6139
@Acte 2
>gw2-eod/chroniques/end-of-dragons-acte-2.html
6504
>gw2-eod/chroniques/end-of-dragons-acte-2.html#rout
6323
>gw2-eod/chroniques/end-of-dragons-acte-2.html#aven
6259
>gw2-eod/chroniques/end-of-dragons-acte-2.html#secr
6419
@Acte 3
>gw2-eod/chroniques/end-of-dragons-acte-3.html
6401
>gw2-eod/chroniques/end-of-dragons-acte-3.html#reto
6146
>gw2-eod/chroniques/end-of-dragons-acte-3.html#arai
6252
>gw2-eod/chroniques/end-of-dragons-acte-3.html#vide
6268
@Acte 4
>gw2-eod/chroniques/end-of-dragons-acte-4.html
6202
>gw2-eod/chroniques/end-of-dragons-acte-4.html#loi
6156
>gw2-eod/chroniques/end-of-dragons-acte-4.html#poid
6500
@Acte 5
>gw2-eod/chroniques/end-of-dragons-acte-5.html
6133
>gw2-eod/chroniques/end-of-dragons-acte-5.html#point
6080
>gw2-eod/chroniques/end-of-dragons-acte-5.html#unique
6172
>gw2-eod/chroniques/end-of-dragons-acte-5.html#cycle
6326
@Cantha
>gw2-eod/cantha/cantha.html
6302 6335 6243 6354 6513 6084 6232 6422 6176
@Province de Seitung
>gw2-eod/province-de-seitung/province-de-seitung-succes-d-exploration.html
6257 6136 6377
>gw2-eod/province-de-seitung/province-de-seitung-succes-d-exploration.html#puzzle
6118 6464
>gw2-eod/province-de-seitung/province-de-seitung-succes-d-exploration.html#meta
6468
@Sources de connaissance
>gw2-eod/province-de-seitung/points-de-maitrise.html
6191 6095 6104 6479 6149 6105 6410 6267 6100 6119 6070 6277 6281 6087
@Néo-Kaineng
>gw2-eod/neo-kaineng/neo-kaineng.html
6242 6282
>gw2-eod/neo-kaineng/l-histoire-de-neo-kaineng.html
6461
>gw2-eod/neo-kaineng/neo-kaineng.html#puzzle
6189
>gw2-eod/neo-kaineng/neo-kaineng.html#meta
6132
@Sources de connaissances
>gw2-eod/neo-kaineng/points-de-maitrise.html
6177 6449 6441 6128 6214 6379 6341 6477 6507 6182 6365 6476
@Pierre Arborea
>gw2-eod/pierre-arborea/pierre-arborea.html
6161
>gw2-eod/pierre-arborea/histoire-perdue.html
6356
>gw2-eod/pierre-arborea/la-fin-du-ministere-celeste.html
6381
>gw2-eod/pierre-arborea/le-sort-de-la-maison-zu-heltzer.html
6448
>gw2-eod/pierre-arborea/regard-vers-le-passe.html
6175
>gw2-eod/pierre-arborea/evolution-de-personnage.html
6333
>gw2-eod/pierre-arborea/gardien-a-nouveau.html
6261
>gw2-eod/pierre-arborea/construction-d-un-robot-ameliore.html
6399
@Terres sauvages d'Echovald
>gw2-eod/terres-sauvages-d-echovald/terres-sauvages-d-echovald-succes-d-exploration.html
6378 6207 6445 6306 6421 6386 6325 6183
@Sources de connaissance
>gw2-eod/terres-sauvages-d-echovald/points-de-maitrise.html
6102 6462 6338 6238 6382 6244 6351 6094 6076 6334 6249 6226
@Trépas du dragon
>gw2-eod/trepas-du-dragon/trepas-du-dragon.html#explo
6234 6236
>gw2-eod/trepas-du-dragon/un-regime-particulier.html
6140
>gw2-eod/trepas-du-dragon/trepas-du-dragon.html#autre
6292
>gw2-eod/trepas-du-dragon/trepas-du-dragon.html#meta
6496 6300 6470 6127 6456 6160
>gw2-eod/trepas-du-dragon/trepas-du-dragon.html#event
6228 6256 6170
@Sources de connaissance
>gw2-eod/trepas-du-dragon/points-de-maitrise.html
6124 6395 6406 6360 6404 6122
#Sky
@Acte 1
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-1.html
7104
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-1.html#enfer
7175
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-1.html#mere
7162
@Acte 2
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-2.html
7203
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-2.html#voix
7091
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-2.html#facette
6997
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-2.html#tour
7010
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-2.html#mabon
7089
@Acte 3
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-3.html
7014
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-3.html#obscur
7211
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-3.html#aiguillon
7221
>extension/gw2-soto/chroniques/secrets-of-the-obscure-acte-3.html#trahison
7172
@Le Royaume des Songes
>extension/gw2-soto/chroniques/le-royaume-des-songes.html#conseil
7825
>extension/gw2-soto/chroniques/le-royaume-des-songes.html#mainforcee
7826
>extension/gw2-soto/chroniques/le-royaume-des-songes.html#declin
7815
@Le Roi de minuit
>extension/gw2-soto/chroniques/le-roi-de-minuit.html#mesures
8021
>extension/gw2-soto/chroniques/le-roi-de-minuit.html#derniere
7984
>extension/gw2-soto/chroniques/le-roi-de-minuit.html#souveraine
8024
@Corne de Maguuma
>extension/gw2-soto/cieux-de-la-tyrie/cieux-de-la-tyrie.html
7244
>extension/gw2-soto/cieux-de-la-tyrie/cieux-de-la-tyrie.html
6964
@Archipel de l'observatoire céleste
>gw2-soto/archipel-de-l-observatoire-celeste/archipel-de-l-observatoire-celeste-succes-d-exploration.html
7081 7095 7079 7159 7027 6970
>gw2-soto/archipel-de-l-observatoire-celeste/renards-joueurs.html
7055
>gw2-soto/archipel-de-l-observatoire-celeste/archipel-de-l-observatoire-celeste-succes-d-exploration.html
7202
@Sources de connaissance
>gw2-soto/archipel-de-l-observatoire-celeste/points-de-maitrise.html
7188 7115 7086 7006 7177 7125 7016 7171 7150 7093 7216
@Amnytas
>gw2-soto/amnytas/amnytas-succes-d-exploration.html
6991 6972 6974 7208 7176 7035 7222 7102
>gw2-soto/amnytas/fantastiques-renards-volants.html
7034
>extension/gw2-soto/amnytas/amnytas-succes-d-exploration.html
8011 8046
@Sources de connaissance
>gw2-soto/amnytas/points-de-maitrise.html
7209 7213 6977 6966 7182 7046 7124 7045 6999
@La Tour du sorcier
>gw2-soto/la-tour-du-sorcier/la-tour-du-sorcier-succes-d-exploration.html#cache
7148
>gw2-soto/la-tour-du-sorcier/camarades-d-armes.html
6979
>gw2-soto/la-tour-du-sorcier/secrets-obscurcis.html
6965
>gw2-soto/la-tour-du-sorcier/la-tour-du-sorcier-succes-d-exploration.html#secret
7024
>gw2-soto/la-tour-du-sorcier/la-tour-du-sorcier-succes-d-exploration.html#aventures
6982 7066 7173
@Sources de connaissance
>gw2-soto/la-tour-du-sorcier/la-tour-du-sorcier-succes-d-exploration.html#maitrise
7000 7022
@Nayos intérieur : Territoire de Heitor
>gw2-soto/nayos-interieur/territoire-de-heitor-succes-d-exploration.html#plonge
7653
>gw2-soto/nayos-interieur/territoire-de-heitor-succes-d-exploration.html#event
7701
>gw2-soto/nayos-interieur/territoire-de-heitor-succes-d-exploration.html#event
7705 7719 7722 7732 7707
@Sources de connaissance
>gw2-soto/nayos-interieur/points-de-maitrise.html
7694 7671 7673 7731 7708 7724 7683
@Nayos intérieur : Environs de Nyedra
>gw2-soto/environs-de-nyedra/environs-de-nyedra-succes-d-exploration.html
7800
>gw2-soto/environs-de-nyedra/environs-de-nyedra-succes-d-exploration.html#meta
7801
@Sources de connaissance
>gw2-soto/nayos-interieur/points-de-maitrise.html
7836 7817
@Citadelle de Zakiros - Succès d'exploration
>extension/gw2-soto/nayos-interieur-citadelle-de-zakiros/citadelle-de-zakiros-succes-d-exploration.html
8091
>extension/gw2-soto/nayos-interieur/metasoto-dans-l-antre-de-l-araignee.html
7981
@Aventures
>extension/gw2-soto/nayos-interieur-citadelle-de-zakiros/citadelle-de-zakiros-succes-d-exploration.html#aventures
8036 8031 8090 7995
@Sources de connaissance
>gw2-soto/nayos-interieur/points-de-maitrise.html
8014
@Chasse aux brèches
>gw2-soto/chasse-aux-breches/chasse-aux-breches.html
7201 7231
@Convergences
>gw2-soto/convergences/convergences.html
7668
@Missions d'attaque
>gw2-soto/missions-d-attaque/succes-des-missions-d-attaque-de-secrets-of-the-obscure.html
7163 7116
#Wild
@Acte 1
>extension/gw2-jw/chroniques/janthir-wilds-acte-1.html
8208
>extension/gw2-jw/chroniques/janthir-wilds-acte-1.html#0
8324
>extension/gw2-jw/chroniques/janthir-wilds-acte-1.html#1
8272
>extension/gw2-jw/chroniques/janthir-wilds-acte-1.html#2
8366
>extension/gw2-jw/chroniques/janthir-wilds-acte-1.html#3
8247
>extension/gw2-jw/chroniques/janthir-wilds-acte-1.html#4
8160
>extension/gw2-jw/chroniques/janthir-wilds-acte-1.html#5
8339
@Acte 2
>extension/gw2-jw/chroniques/janthir-wilds-acte-2.html
8217
>extension/gw2-jw/chroniques/janthir-wilds-acte-2.html#6
8240
>extension/gw2-jw/chroniques/janthir-wilds-acte-2.html#7
8226
>extension/gw2-jw/chroniques/janthir-wilds-acte-2.html#8
8368
>extension/gw2-jw/chroniques/janthir-wilds-acte-2.html#9
8290
>extension/gw2-jw/chroniques/janthir-wilds-acte-2.html#10
8163
@Acte 3 : Rejeton divin
>
8455 8470 8451 8490
@Acte 4 : Repentance
>
8626 8614 8632 8559
@Janthir
>extension/gw2-jw/janthir/janthir.html#raz
8191
@Côte des basses terres
>extension/gw2-jw/cote-des-basses-terres/cote-des-basses-terres-succes-d-exploration.html#explo
8275
>extension/gw2-jw/cote-des-basses-terres/puzzle-de-saut-ruche-dans-les-arbres.html
8158
>extension/gw2-jw/cote-des-basses-terres/puzzle-de-saut-brasier-de-la-vallee.html
8300
>extension/gw2-jw/cote-des-basses-terres/cote-des-basses-terres-succes-d-exploration.html#repaire
8242
>extension/gw2-jw/cote-des-basses-terres/cote-des-basses-terres-succes-d-exploration.html#bourbier
8288
>extension/gw2-jw/cote-des-basses-terres/la-vie-dans-les-basses-terres.html
8173
>extension/gw2-jw/cote-des-basses-terres/une-dure-journee-de-travail.html
8291
>extension/gw2-jw/cote-des-basses-terres/chasse-dans-les-prairies-marais-et-la-toundra.html
8293 8194
>extension/gw2-jw/cote-des-basses-terres/cote-des-basses-terres-succes-d-exploration.html#repaire
8170
>extension/gw2-jw/cote-des-basses-terres/exploration-des-cascades.html
8327
>extension/gw2-jw/cote-des-basses-terres/petit-poisson-deviendra-grand.html
8358
>extension/gw2-jw/cote-des-basses-terres/cote-des-basses-terres-aventures.html#6
8197
>extension/gw2-jw/cote-des-basses-terres/cote-des-basses-terres-aventures.html#3
8159
>extension/gw2-jw/cote-des-basses-terres/cote-des-basses-terres-aventures.html#4
8167
>extension/gw2-jw/cote-des-basses-terres/cote-des-basses-terres-aventures.html#8
8250
@Sources de connaissance
>extension/gw2-jw/sources-de-connaissance-de-maitrise/points-de-maitrise-cote-des-basses-terres.html
8235 8212 8238 8215 8220 8169 8321 8295 8307 8365 8176
@Syntri de Janthir
>
8273 8241 8256 8229 8348 8237 8187 8280 8248
@Sources de connaissance
>extension/gw2-jw/sources-de-connaissance-de-maitrise/points-de-maitrise-syntri-de-janthir.html
8181 8359 8264 8274 8315 8211 8186 8254 8277 8225 8308
@Landes de Feu-de-Brume
>
8595 8555 8620 8623 8593 8577
>extension/gw2-jw/landes-de-feu-de-brume/eclaireurs-disparus.html
8552
>extension/gw2-jw/coeurs-de-renommee.html
8605
@Sources de connaissance
>extension/gw2-jw/sources-de-connaissance-de-maitrise/points-de-maitrise-landes-de-feu-de-brume.html
8597 8590 8594 8588 8563 8617
@Histoires secondaires de Janthir
>extension/gw2-jw/histoires-secondaires-de-janthir/contes-des-follets-des-basses-terres.html
8153
>extension/gw2-jw/histoires-secondaires-de-janthir/poursuite-cryptique.html
8292
>extension/gw2-jw/histoires-secondaires-de-janthir/un-amour-maudit.html
8309
>extension/gw2-jw/histoires-secondaires-de-janthir/une-histoire-des-plus-violentes.html
8161
>extension/gw2-jw/histoires-secondaires-de-janthir/chercheur-sur-les-titans.html
8175
>extension/gw2-jw/histoires-secondaires-de-janthir/recrutement-d-equipe.html
8266
>extension/gw2-jw/histoires-secondaires-de-janthir/confection-de-quaggan.html
8249
>extension/gw2-jw/histoires-secondaires-de-janthir/fouille-des-archives.html
8564
#Magic
@Acte 1
>extension/gw2-voe/chroniques/visions-of-eternity-acte-1.html
9063
>extension/gw2-voe/chroniques/visions-of-eternity-acte-1.html#emb
8891
>extension/gw2-voe/chroniques/visions-of-eternity-acte-1.html#terr
9031
>extension/gw2-voe/chroniques/visions-of-eternity-acte-1.html#desy
9036
>extension/gw2-voe/chroniques/visions-of-eternity-acte-1.html#veri
9038
@Acte 2
>extension/gw2-voe/chroniques/visions-of-eternity-acte-2.html
8908
>extension/gw2-voe/chroniques/visions-of-eternity-acte-2.html#sous
9017
>extension/gw2-voe/chroniques/visions-of-eternity-acte-2.html#ruin
8940
>extension/gw2-voe/chroniques/visions-of-eternity-acte-2.html#atat
8955
@Le seul chemin
>extension/gw2-voe/chroniques/visions-of-eternity-le-seul-chemin.html
9246
>extension/gw2-voe/chroniques/visions-of-eternity-le-seul-chemin.html#sous
9278
>extension/gw2-voe/chroniques/visions-of-eternity-le-seul-chemin.html#portee
9317
>extension/gw2-voe/chroniques/visions-of-eternity-le-seul-chemin.html#divitium
9284
>extension/gw2-voe/chroniques/visions-of-eternity-le-seul-chemin.html#strategie
9312
>extension/gw2-voe/chroniques/visions-of-eternity-le-seul-chemin.html#ainsi
9336
@Rive aux épaves
>extension/gw2-voe/rive-aux-epaves/rive-aux-epaves-succes-d-exploration.html
8880
>extension/gw2-voe/rive-aux-epaves/boucle-bouclee.html
8991
>extension/gw2-voe/rive-aux-epaves/wb-bagarre-des-cerf-marteau.html
9071
>extension/gw2-voe/rive-aux-epaves/mini-donjon-voie-des-flibustiers.html
8882
>extension/gw2-voe/rive-aux-epaves/puzzle-de-saut-bosquet-ascendant.html
8964 8976
>extension/gw2-voe/rive-aux-epaves/puzzle-de-saut-caverne-orbe.html
8932
@Sources de connaissance
>extension/gw2-voe/sources-de-connaissance-de-maitrise/points-de-maitrise-rive-aux-epaves.html
8972 9066 8960 8962 8899 9050 8912 8997 8943 9006 8975 8984
@Bois étoilé
>extension/gw2-voe/bois-etoile/bois-etoile-succes-d-exploration.html
9057
>extension/gw2-voe/bois-etoile/basilique-perdue.html#succesPlusPerdue
8862
>extension/gw2-voe/bois-etoile/metavoe-secret-du-bois.html
8942
>extension/gw2-voe/bois-etoile/puzzle-de-saut-assistance-aviaire.html
9028
>extension/gw2-voe/bois-etoile/puzzle-de-saut-excursion-enchantee.html
8952
>extension/gw2-voe/bois-etoile/puzzle-de-saut-hologramme-enqueste.html
9008
>extension/gw2-voe/bois-etoile/puzzle-de-saut-assistance-aviaire.html
9047
@Sources de connaissance
>extension/gw2-voe/sources-de-connaissance-de-maitrise/points-de-maitrise-bois-etoile.html
9012 8927 9073 8993 8956 8901 8913 9015
@Jardin de l'éternité
>extension/gw2-voe/jardin-de-l-eternite/jardin-de-l-eternite-succes-d-exploration.html
9265
>extension/gw2-voe/jardin-de-l-eternite/jardin-de-l-eternite-aventures.html#aventures1
9285
>extension/gw2-voe/jardin-de-l-eternite/jardin-de-l-eternite-aventures.html#aventure0
9287
>extension/gw2-voe/jardin-de-l-eternite/puzzle-de-saut-ascension-des-artificiers.html
9290
>extension/gw2-voe/jardin-de-l-eternite/puzzle-de-saut-fringale-de-phalenes.html
9327
@Sources de connaissance
>extension/gw2-voe/sources-de-connaissance-de-maitrise/points-de-maitrise-jardin-de-l-eternite.html
9335 9282 9279 9333 9286 9293 9260
@Castora
>extension/gw2-voe/castora/agent-de-terrain-de-l-alliance-tyrienne.html
8974
@Code de la création (Code of Creation)
>extension/gw2-voe/chroniques/visions-of-eternity-code-de-la-creation.html
9354 9421 9400
@Crevasses aux sources des lignes de force
>https://v2.lebusmagique.fr/fr/achievements/9417
9417
>
9468 9441 9392 9465
@Sources de connaissance
>
9391 9364 9376 9406 9359 9381 9436
%Tyria 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 98 99 5438 8783
%Maguuma 2143 2144 2145 2146 2147 2148 2149 2150 2157 2160 2164 2168 2173 2188 2200 2204 2210 2214 2215 2230 2240 2243 2249 2252 2256 2265 2267 2269 2275 2276 2298 2305 2324 2326 2328 2331 2334 2335 2339 2347 2349 2350 2365 2376 2380 2382 2387 2396 2401 2406 2414 2424 2425 2430 2435 2437 2439 2445 2446 2457 2460 2465 2484 2494 2499 2505 2512 2515 2517 2526 2538 2540 2544 2546 2552 2558 2565 2575 2583 2590 2595 2601 2605 2607 2608 2612 2617 2624 2631 2633
%Desert 3563 3567 3573 3591 3592 3600 3603 3605 3610 3620 3627 3630 3640 3645 3655 3656 3659 3671 3692 3695 3701 3704 3710 3713 3714 3717 3755 3761 3763 3767 3769 3783 3795 3800 3803 3805 3806 3810 3818 3841 3852 3867 3875 3878 3885
%Tundra 5312 5319 5327 5484 5486 5505
%Jade 6164 6389
%Sky 7218 7656 7710 7728
%Wild 8245 8319 8454 8456 8472 8485 8579 8640 8705 8713 8722 8726 8731 8733 8734 8737 8738 8754 8755 8758 8768 8769 8772 8779
`;

// → { Tyria: { sections: [{ name, items: [{ id, guide }] }], other: [ids] }, … }
function parse(raw) {
  const out = {};
  let reg = null, sec = null, guide = '';
  for (const line of raw.split('\n')) {
    if (!line) continue;
    const c = line[0];
    if (c === '#') { reg = out[line.slice(1)] = { sections: [], other: [] }; sec = null; }
    else if (c === '@') { sec = { name: line.slice(1), items: [] }; reg.sections.push(sec); guide = ''; }
    else if (c === '>') guide = line.slice(1);
    else if (c === '%') { const [r, ...ids] = line.slice(1).split(' '); (out[r] ||= { sections: [], other: [] }).other = ids.map(Number); }
    else line.split(' ').forEach((id) => sec.items.push({ id: Number(id), guide }));
  }
  return out;
}
export const MASTERY_ACHIEVEMENTS = parse(RAW);
export const ALL_MASTERY_ACH_IDS = Object.values(MASTERY_ACHIEVEMENTS).flatMap((r) => [...r.sections.flatMap((s) => s.items.map((i) => i.id)), ...r.other]);
