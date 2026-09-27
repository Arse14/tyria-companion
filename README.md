# Tyria Companion

Application compagnon **Guild Wars 2** pour Windows, réalisée d'après le CDCF v3.0.
Application de bureau **Tauri 2** : une interface web (HTML/CSS/JavaScript, sans dépendance) et une petite partie native en Rust
(clé API chiffrée, notifications, premier plan, raccourci global).

---

## 1. Installer les outils (une seule fois)

Sur Windows 10 ou 11 :

1. **Outils de compilation C++ de Microsoft**
   Téléchargez « Build Tools for Visual Studio » : https://visualstudio.microsoft.com/fr/visual-cpp-build-tools/
   Pendant l'installation, cochez **« Développement Desktop en C++ »**.
2. **Rust**
   Téléchargez et lancez `rustup-init.exe` depuis https://rustup.rs (acceptez les choix par défaut).
3. **Node.js** (version LTS) : https://nodejs.org
4. **WebView2** : déjà présent sur Windows 10/11 à jour.

Redémarrez le PC après ces installations.

Pour vérifier, ouvrez un terminal (touche Windows → « Terminal ») et tapez :
```
rustc --version
node --version
```
Les deux commandes doivent afficher un numéro de version.

## 2. Lancer l'application en mode développement

1. Dézippez le projet, par exemple dans `C:\Dev\tyria-companion`.
2. Dans l'Explorateur, ouvrez ce dossier, faites clic droit → **« Ouvrir dans le Terminal »**.
3. Tapez :
   ```
   npm install
   npm run dev
   ```
   La **première** compilation prend plusieurs minutes (Rust télécharge et compile ses bibliothèques). Les suivantes sont rapides.
   La fenêtre de l'application s'ouvre ensuite.

## 3. Créer l'exécutable et l'installeur

```
npm run build
```
Résultats :
- **Installeur** : `src-tauri\target\release\bundle\nsis\Tyria Companion_0.1.0_x64-setup.exe`
- **Version portable** (sans installation) : `src-tauri\target\release\tyria-companion.exe`

## 3 bis. Obtenir le .exe sans rien installer (GitHub)

1. Créez un compte gratuit sur https://github.com puis un nouveau dépôt (bouton « New », par ex. `tyria-companion`).
2. Sur la page du dépôt : « uploading an existing file » → glissez **le contenu** du dossier dézippé
   (y compris le dossier `.github`, affichez les fichiers cachés si besoin) → « Commit changes ».
3. Onglet **Actions** → « Build Windows » → **Run workflow** (la compilation lance aussi automatiquement à chaque envoi).
4. Après ~10 à 15 minutes, ouvrez le run terminé (coche verte) → section **Artifacts** en bas →
   téléchargez `tyria-companion-windows` (zip contenant l'installeur et la version portable).

## Au premier lancement : alerte Windows SmartScreen

L'exécutable n'est pas signé numériquement (un certificat coûte ~200 €/an), donc Windows affiche
« Windows a protégé votre ordinateur ». Cliquez sur **Informations complémentaires → Exécuter quand même**.

## 4. Première utilisation

1. Ouvrez **Réglages** → collez votre **clé API** (créée sur https://account.arena.net/applications avec les
   permissions `account, inventories, characters, wallet, unlocks, progression, builds`) → **Vérifier et enregistrer**.
   La clé est chiffrée par Windows (Gestionnaire d'identifiants) et n'est envoyée qu'à l'API officielle.
2. **Timers** : ☆ = favori (affiché en mode compact), 🔔 = alerte avant le début, 📋 = copie du code du point de passage.
3. **Alt+G** (modifiable dans Réglages) : affiche / masque l'application, même en jeu.
4. Bouton **⇲** en haut à droite : mode compact (petite fenêtre avec les prochains événements).
   Combinez avec « Toujours au premier plan » et le jeu en **fenêtré plein écran**.

## Aperçu rapide dans un navigateur (sans Rust)

```
npm run preview
```
puis ouvrez http://localhost:5173. Tout fonctionne sauf le chiffrement de la clé (gardée pour la session),
le premier plan et le raccourci global.

---

## Organisation du code

| Dossier / fichier | Rôle |
|---|---|
| `src/index.html`, `src/css/app.css` | Interface, thème sombre/clair, couleurs de rareté |
| `src/js/app.js` | Navigation, horloge, mode compact |
| `src/js/api.js`, `cache.js` | Client API GW2 : débit régulé, requêtes groupées par 200, cache local (IndexedDB), mode hors connexion |
| `src/js/modules/timers.js` | Timers : liste, frise, grille, favoris, alertes, boss déjà faits |
| `src/js/modules/map.js` | Carte : tuiles officielles, zoom, bornes, calques, recherche, régions |
| `src/js/modules/armory.js` | Armurerie légendaire : catalogue, arbre de fabrication, coût, inventaire, liste de courses |
| `src/js/modules/account.js` | Compte : vue d'ensemble, maîtrises, Chambre forte, inventaire, portefeuille, succès, personnages, titres |
| `src/js/modules/endgame.js` | Fractales du jour, raids, missions d'attaque, agonie |
| `src/js/modules/builds.js`, `buildcode.js` | Équipement, build actif, codes de build (export / décodage) |
| `src/js/modules/settings.js` | Clé API, langue, thème, alertes, affichage, cache |
| `src/js/i18n.js` | Textes français / anglais |
| `src/js/data/` | **Référentiels internes** (données absentes de l'API) |
| `src-tauri/` | Partie native Rust (Tauri) |

## ⚠ Données à vérifier / compléter (référentiels internes)

L'API officielle ne fournit pas ces données : elles sont dans `src/js/data/` et doivent être vérifiées.

- **`events.js` : horaires et codes de points de passage.** Les World Bosses suivent la rotation connue. Les méta-événements et
  ceux de Visions of Eternity viennent de votre prototype (GW2-Timer.html) : contrôlez-les. L'application **vérifie chaque code
  de point de passage** contre les données de carte de l'API : un ⚠ s'affiche à côté du bouton si le code est inconnu, et le nom
  réel du point de passage s'affiche au survol sinon.
  VoE : pas de code de point de passage renseigné (ceux du prototype n'étaient pas valides).
- **`forge.js` : recettes de la Forge mystique** (Don de fortune, Don de maîtrise… et schéma des armes de 1re génération).
- **`instabilities.js` : rotation des instabilités fractales** (vide pour l'instant).
- Calques de carte « marchands / routes de récolte / courses » : à ajouter.

## Correspondance avec le CDCF

| Exigence | État |
|---|---|
| TIM-01 à TIM-09 | ✅ (horaires à vérifier, voir ci-dessus) + boss déjà faits aujourd'hui |
| CAR-01 à CAR-05 | ✅ — CAR-06 (calques complémentaires) : structure prête, données à fournir |
| ARM-01 à ARM-06 | ✅ — classement Gen 1/2/3 et PvE/McM/PvP par nom (à affiner) |
| CPT-01 à CPT-07 | ✅ — CPT-08 ménagerie : liste complète seulement (l'API ne donne pas les familiers débloqués) |
| END-01, END-04 | ✅ — END-02 : fractales du jour ✅, instabilités à fournir — END-03 : suivi manuel |
| BLD-01 à BLD-03 | ✅ |
| AFF-01 à AFF-03 | ✅ — AFF-04 (réduction dans la zone de notification) : non fait, les alertes fonctionnent fenêtre réduite |
| § 5 (FR/EN, thème, cache, hors connexion, clé chiffrée) | ✅ |

## Si la compilation échoue

Copiez le message d'erreur complet (les dernières lignes rouges du terminal) et envoyez-le : il s'agit en général d'un outil
manquant (étape 1) ou d'une version de bibliothèque à ajuster.
