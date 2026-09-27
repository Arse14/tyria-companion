// Télécharge les icônes officielles des jeux (hébergées par les wikis officiels, © ArenaNet)
// dans src/assets/games/ avant chaque lancement ou compilation (scripts "predev" / "prebuild").
// En cas d'échec (pas de connexion), l'application affiche simplement le texte GW1 / GW2.
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src', 'assets', 'games');
const ICONS = {
  // Icône de l'exécutable Gw.exe — Guild Wars Wiki
  'gw1.png': 'https://wiki.guildwars.com/images/3/38/Gw.exe_icon.png',
  // Icône officielle de Guild Wars 2 (icône d'interface ArenaNet n° 60979) — Guild Wars 2 Wiki
  'gw2.png': 'https://wiki.guildwars2.com/images/7/7d/GW2_icon_small.png',
};

await mkdir(dir, { recursive: true });
for (const [name, url] of Object.entries(ICONS)) {
  const dest = join(dir, name);
  try { await access(dest); continue; } catch { /* absent : on télécharge */ }
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'TyriaCompanion-build/1.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await writeFile(dest, Buffer.from(await res.arrayBuffer()));
    console.log(`✔ icône ${name} téléchargée`);
  } catch (e) {
    console.warn(`⚠ icône ${name} non téléchargée (${e.message}) — le texte sera affiché à la place`);
  }
}
