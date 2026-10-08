# Guide de rédaction — écrire un guide de rencontre au gabarit (GW2 Tyria Companion, End-Game v2.0)

> Livrable « Documentation » du CDCF End-Game v2.0 (§ 8). Pour les contributeurs qui ajoutent ou relisent un guide de raid, de rencontre de raid, de fractale ou de donjon. Version du 04/10/2026 (v0.71.0).

## 1. Où ça se passe

| Quoi | Fichier |
|---|---|
| Les guides au gabarit | `src/js/data/eg-guides.js` — un objet par rencontre, clé = identifiant (`vale_guardian`, `aetherblade_cm`, `sunqua_cm`…) |
| Les rôles (vocabulaire LFG) | `src/js/data/eg-roles.js` — ne pas inventer de rôle : utiliser les clés existantes |
| Le lexique | `src/js/data/eg-lexicon.js` — ajouter les surnoms (« Connu sous le nom de ») qui manqueraient |
| Le moteur de rendu | `src/js/gw2/eg-guide.js` (ne se modifie pas pour écrire un guide) |
| Les schémas | `src/js/gw2/eg-diagram.js` — bibliothèque de symboles ; un schéma est un objet déclaratif dans le guide |
| Le validateur | `node tools/check-guides.mjs` — à lancer avant de proposer un guide ; refuse tout guide incomplet |

Les anciens guides de raid (`src/js/data/raid-guides.js`, 30 boss) sont encore affichés par le même moteur grâce à un adaptateur ; ils sont marqués « v1 » dans l'application tant qu'ils ne sont pas réécrits au gabarit. Réécrire un guide v1 = créer son entrée dans `eg-guides.js` avec la même clé ; elle prend alors le dessus.

## 2. Règles d'or

1. **On ne copie rien.** Ni Hardstuck, ni Snow Crows, ni le wiki : on lit, on comprend, on réécrit avec ses mots. La structure est celle de Hardstuck ; les valeurs (PV, enrage, barres) viennent du GW2 Wiki ; le lien « Guide complet sur Hardstuck » est obligatoire en pied.
2. **Bilingue.** Chaque texte est `L('français', 'english')`. Le français est la langue de rédaction ; l'anglais peut être plus court mais doit dire la même chose.
3. **Une mécanique = une fiche complète** : nom officiel, surnoms LFG (`aka`), effets (noms anglais des avantages / altérations, pour les icônes), description, **« Que faire »** en 1 à 3 lignes, « Attention » si une erreur est fatale, et **une illustration** (schéma ou extrait vidéo). Sans illustration ou sans « Que faire », le validateur refuse le guide.
4. **Les mécaniques de base ne sont écrites qu'une fois** (tableau `base`) ; les phases y renvoient par leur identifiant. Une mécanique propre à une phase est déclarée dans `mechanics` et listée dans `phases[].mechanics`.
5. **Chaque phase a sa plage de PV** `hp: [100, 66]` ; une intermission (séparation, transition) a `kind: 'intermission'` et une plage égale `[66, 66]`.
6. **Composition conforme au guide Hardstuck du jour** (variante « accessible ») ; la variante « optimisée » suit Snow Crows. Chaque rôle de base a 1 à 3 builds liés : le fragment du nom Snow Crows (`'heal-alacrity-druid'`, `'condition-virtuoso'`…) ; le module Builds filtre dessus.
7. **Off-heal :** la mention « Soins bonus recommandés » n'apparaît que si la pression du combat le justifie, et dit pourquoi.
8. **CM :** la section ne décrit que les différences avec le mode normal (ou, pour un guide qui décrit directement le CM, les différences avec le normal dans l'autre sens).
9. **Date de révision et relecteur** : `rev: 'AAAA-MM-JJ'`, `reviewer: null` tant qu'aucune relecture n'a eu lieu (rien n'est affiché), puis `L('relu par …')` quand le relecteur a validé. La relecture est organisée hors application par le propriétaire du projet ; les corrections reviennent par le bouton « Signaler une erreur » (e-mail à contactbsgaming@gmail.com).

## 3. Le gabarit, champ par champ

```js
id: {
  kind: 'raid' | 'strike' | 'fractal' | 'dungeon',
  group: 'spirit_vale' | 'eod' | 'cm' | …,   // aile, extension, ou groupe de fractale
  bit: 6,          // rencontres de raid : index du succès hebdomadaire (voir ENCOUNTERS)
  mode: 'cm',      // rencontres : 'cm' si le guide décrit le mode défi
  scale: 100,      // fractales : échelle
  name: L(), nick: ['VG'], image: 'https://wiki…',
  links: { hardstuck: '…', wiki: '…', snowcrows: '…' },
  video: { id: 'youtubeId', channel: '…', title: '…' } | null,
  attrs: { hp, enrage, tank: 'toughness' | 'proximity' | 'none', defiance, requires: [L()], recommended: [L()], conditions: [L()],
           fractal: { scales: [100], ar: L(), instabilities: L() } },
  prereq: { gear: L(), consumables: L(), mindset: L(), kp: L() },
  comp: { squad: 10 | 5,
          variants: [{ id: 'accessible' | 'optimized', name: L(), roles: [{ role: 'healAlac', n: 1, note: L(), builds: ['…'] }], offheal: L() | null }],
          bossRoles: [{ role: 'tank' | 'kite' | 'pusher' | 'special', text: L() }] },
  mechanics: { id: { name: L(), aka: [], effects: ['Burning'], text: L(), todo: L(), warn: L() | null, diagram: {…} | clip: 'assets/…webm' } },
  base: ['id', …],
  phases: [{ kind: 'phase' | 'intermission', name: L(), hp: [100, 66], intro: L(), sequence: [L()], mechanics: ['id'] }],
  strategies: [{ name: L(), pros: L(), cons: L() }],
  cm: { text: L(), diffs: [L()] } | null,
  achievements: [{ name: L(), text: L() }],
  pitfalls: [L()],
  rev: '2026-10-04', reviewer: null,
}
```

## 4. Dessiner un schéma

Repère 0..100 × 0..100, vu de dessus, centre (50, 50).

```js
diagram: {
  arena: 'circle' | 'square' | 'rect' | 'ring' | 'none',
  boss: { x, y, r, label, facing } | [ … ],            // facing = angle en degrés (0 = droite, 90 = bas)
  players: [{ x, y, role: 'healAlac', label }],         // la couleur vient du rôle
  zones: [{ type: 'circle' | 'ring' | 'rect' | 'line' | 'cone' | 'path', x, y, r | w, h | len, angle | spread | points, color, label, dashed }],
  arrows: [{ from: [x, y], to: [x, y], color, label, dashed, curve }],
  numbers: [{ x, y, n }], labels: [{ x, y, text, size }],
  steps: [{ title: L(), zones: [...], players: [...] }],  // variante « étape par étape » : chaque étape se superpose à la base
}
```

Couleurs : **vert** = aller dedans · **orange** = sortir · **rouge** = mortel · **bleu** = électrique / téléportation · **violet** = magie / lien · **blanc** = repère · **gris** = obstacle. La légende est générée automatiquement. Un schéma doit rester lisible à 300 px de large : pas plus de 8 à 10 éléments, des libellés courts.

### Sol et animations (v0.79)

- **Arène par rencontre** (`js/gw2/eg-arenas.js`, v0.80) : forme réelle de la plateforme, sol, environnement autour (herbe, roche, neige, forêt, eau, lave, ciel, vide), dallage radial ou quadrillage, et repères fixes (`sector`, `pylon`, `pillar`, `pad`, `pool`, `platform`, `torch`, `hole`, `bush`, `marker`, `wall`, `conduit`, `stairs`). L'arène s'applique quand le schéma garde la forme de la plateforme (ou n'en précise pas) ; un schéma en `rect` sur une arène ronde ne reprend que les sols. Pour une nouvelle rencontre, ajoutez son entrée dans `ARENAS` (voir le Gardien de la Vallée : trois secteurs + trois pylônes).
- **Sol texturé** : chaque rencontre a un sol par défaut dans `js/data/eg-textures.js` (`stone`, `marble`, `grass`, `sand`, `ice`, `lava`, `water`, `metal`, `jade`, `wood`, `void`) ; un schéma peut le surcharger avec `texture: 'ice'`. Les textures sont procédurales (bruit SVG) : aucune image à fournir.
- **Animations automatiques** : zones orange / rouges = télégraphe qui se remplit puis éclate ; vertes / bleues / violettes = pulsation ; flèches = flux ; un **joueur placé au départ d'une flèche** (à moins de 6 unités) se déplace le long de celle-ci — c'est ainsi qu'on montre le placement de l'équipe ; une **zone circulaire au départ d'une flèche** voyage le long de celle-ci (trombe, orbe, add). Champ optionnel par zone : `anim: 'telegraph' | 'pulse' | 'sweep' | 'none'` (`sweep` fait tourner un cône).
- Donc : pour animer un déplacement, placez le joueur **exactement** sur `arrows[i].from` ; pour un danger mobile, placez le cercle sur `from`.
- Le bouton « Animations » du sommaire met tout en pause (préférence mémorisée) ; « réduire les animations » du système coupe par défaut.

Extrait vidéo (optionnel) : WebM muet, en boucle, 10 s et 1 Mo maximum, filmé par l'équipe, déposé dans `src/assets/gw2/clips/` et référencé par `clip: 'assets/gw2/clips/nom.webm'`.

### Captures du wiki sous les schémas (v0.81)

- `js/data/eg-photos.js` associe à chaque rencontre une capture du **Guild Wars 2 Wiki** (`assets/gw2/eg/arena-<id>-<n>.webp`, téléchargée par la CI via `tools/eg-assets.txt`, politique de contenu de fans ArenaNet). Les modes défi (`*_cm`) reprennent celle du mode normal.
- `fit: 'floor'` : la capture est **vue de dessus** → elle devient le sol de la plateforme, découpée à la forme de l'arène. `fit: 'ambient'` : vue en perspective ou carte → elle remplit le fond, assombrie, et l'arène texturée reste dessinée dessus (à 45 %). `pos` (0..1) centre la capture, `zoom` l'agrandit.
- Le crédit « Capture : Guild Wars 2 Wiki · © ArenaNet » s'affiche sous chaque schéma et ouvre la capture en plein écran. Le bouton **Capture** du sommaire la masque (préférence `tc.egPhoto`) ; le sol texturé réapparaît alors.
- `PHOTOS_WANTED` liste les rencontres sans capture exploitable : ne pas y mettre d'image Hardstuck ni de schéma tiers — une capture perso vue de dessus, versée dans `tools/eg-assets.txt`, suffit.

## 5. Avant de proposer

- [ ] `node tools/check-guides.mjs` → « OK ».
- [ ] Ouvrir le guide dans l'application en FR et en EN, sur PC et à 480 px de large.
- [ ] Chaque mécanique a son schéma et sa consigne ; chaque phase sa plage de PV ; chaque rôle de base ses builds.
- [ ] Les surnoms du guide sont dans le lexique (`eg-lexicon.js`) et le décodeur les reconnaît.
- [ ] Les valeurs (PV, enrage, barres, seuils) ont été vérifiées sur le GW2 Wiki à la date de révision.
- [ ] Relecture par un joueur qui connaît la rencontre ; son nom dans `reviewer`.
