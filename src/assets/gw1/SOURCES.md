# Données Guild Wars 1 — sources

- `skills.json`, `skills-en.json`, icônes `skills/*.webp` : dérivés de
  [gw1tools/gw1builds](https://github.com/gw1tools/gw1builds) (licence MIT, données Guild Wars Reforged, juillet 2026),
  puis remis à jour le 13/11/2026 depuis [build-wars/gw-skilldata](https://github.com/build-wars/gw-skilldata)
  (données du jeu au 30/09/2026 : équilibrage du 26 août, 32 versions JcP séparées, Soul Ignition).
  Les versions JcP reprennent l'icône de la compétence d'origine ; Soul Ignition (3446) affiche provisoirement
  l'icône de l'élémentaliste, faute d'icône récupérable.
- `skills-fr.json`, référentiels de `js/gw1/constants.js` : dérivés de
  [build-wars/gw-skilldata](https://github.com/build-wars/gw-skilldata) (licence MIT).
- `professions/*.webp` : [haliphax/gwskillbar](https://github.com/haliphax/gwskillbar) (licence MIT).
- `ui/*.png` : icônes de coûts, via gw1builds (MIT).
- `pvx-builds.json` : builds recensés sur [PvXwiki](https://gwpvx.fandom.com) (CC BY-NC-SA), extraits par gw1builds.
- Format des Template Codes : https://wiki.guildwars.com/wiki/Skill_template_format

Les icônes et textes du jeu sont © ArenaNet / NCSOFT.
- Carte (`map.json`, tuiles et icônes affichées en ligne) : carte interactive de that_shaman,
  https://www.thatshaman.com/tools/gw1map/ (données des lieux reprises telles quelles, repère des pixels au zoom 4).
- `bosses.json` : boss et compétences d'élite de [build-wars/gw1-database](https://github.com/build-wars/gw1-database) (MIT),
  positions recalées sur le repère de that_shaman (ajustement affine par continent sur les avant-postes communs,
  écart médian ≈ 12 px au zoom maximal ; zones souterraines exclues).
- Héros (`js/gw1/heroes.js`) : textes français d'après [GWiki](https://www.gwiki.fr/wiki/H%C3%A9ros), liste à jour
  (héros de Guild Wars Reforged) et sources des armures d'après le [Guild Wars Wiki](https://wiki.guildwars.com/wiki/Hero_armor).
- Kamadan Trade : flux public de https://kamadan.decltype.org (WebSocket `wss://kamadan.decltype.org/ws/notify/`).
- `eotn-accueil.jpg` (v0.32, fond du thème « Eye of the North ») : composé à partir de l'écran de connexion de Guild Wars
  (« Login Screen.jpg », [Guild Wars Wiki](https://wiki.guildwars.com/wiki/File:Login_Screen.jpg)) — bande du paysage
  conservée, boîte de connexion retirée, ciel nocturne prolongé. © ArenaNet / NCSOFT.
- Thèmes Cantha et Elona (v0.33, affichés en ligne depuis le Guild Wars Wiki, non embarqués) : concept art « Village » 1
  (`images/c/cf/"Village"_concept_art_1.jpg`) et fond d'écran « Desert ruins » (`images/f/f4/"Desert_ruins"_wallpaper.jpg`). © ArenaNet / NCSOFT.
