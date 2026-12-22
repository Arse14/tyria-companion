// v0.97 — fichiers de mise à jour automatique ajoutés à chaque release (lus par src/js/updater.js et src-tauri/src/updater.rs).
//   node tools/release-manifest.mjs windows   → latest.json (installeur + portable, signatures minisign) et release-body.md
//   node tools/release-manifest.mjs android   → latest-android.json
// Notes de version : src/notes/v<version>.md dans le dépôt (lignes « - … »), aussi affichées par l'appli après une mise à jour (whatsnew.js).
import fs from 'node:fs';

const REPO = 'Arse14/tyria-companion';
const kind = process.argv[2];
const v = JSON.parse(fs.readFileSync('src-tauri/tauri.conf.json', 'utf8')).version;
const dl = (name) => `https://github.com/${REPO}/releases/download/v${v}/${name.replace(/ /g, '.')}`; // GitHub remplace les espaces par des points
const notesFile = `src/notes/v${v}.md`;
const notes = fs.existsSync(notesFile) ? fs.readFileSync(notesFile, 'utf8').trim() : '';
const date = new Date().toISOString();
const sig = (f) => fs.readFileSync(`${f}.sig`, 'utf8').trim();

if (kind === 'windows') {
  const nsis = 'src-tauri/target/release/bundle/nsis';
  const setup = fs.readdirSync(nsis).find((f) => f.endsWith('-setup.exe'));
  const portable = 'src-tauri/target/release/tyria-companion.exe';
  const signed = fs.existsSync(`${nsis}/${setup}.sig`) && fs.existsSync(`${portable}.sig`);
  if (signed) {
    const manifest = {
      version: v, notes, pub_date: date,
      platforms: { 'windows-x86_64': { signature: sig(`${nsis}/${setup}`), url: dl(setup) } },
      portable: { signature: sig(portable), url: dl('tyria-companion.exe') },
    };
    fs.writeFileSync('latest.json', JSON.stringify(manifest, null, 2));
    console.log('latest.json écrit');
  } else console.log('::warning::Pas de signature (secret TAURI_SIGNING_PRIVATE_KEY absent) : pas de mise à jour automatique pour cette version');
  const body = `${notes ? `${notes}\n\n---\n\n` : ''}Téléchargez **${setup.replace(/ /g, '.')}** (installeur) ou **tyria-companion.exe** (version portable, sans installation).
Au premier lancement, Windows SmartScreen peut afficher un avertissement : « Informations complémentaires » → « Exécuter quand même ».
${signed ? '\nDéjà installée ? L’appli se met à jour toute seule au lancement (Réglages → Mises à jour).\n' : ''}
**Android** : **Tyria.Companion_${v}_android.apk** (ajouté quelques minutes après, par la compilation Android). Sur le téléphone : ouvrir le fichier téléchargé → autoriser l’installation depuis cette source → Installer.
`;
  fs.writeFileSync('release-body.md', body);
} else if (kind === 'android') {
  const apk = `Tyria.Companion_${v}_android.apk`;
  fs.writeFileSync('latest-android.json', JSON.stringify({ version: v, notes, date, url: dl(apk) }, null, 2));
  console.log('latest-android.json écrit');
} else {
  console.error('usage : node tools/release-manifest.mjs windows|android');
  process.exit(1);
}
