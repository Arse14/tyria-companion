// v0.99 — Objets demandés par les collections (src/assets/gw2/item-achievements.json), pour l'onglet « Tri d'inventaire ».
//   node tools/build-item-achievements.mjs
// Sortie : { at, max, i: { "<id objet>": [succès, n° d'objectif, succès, n° d'objectif, …] } }.
// max = plus grand identifiant de succès relevé : l'appli complète elle-même avec les succès plus récents
// (js/inv-data.js), le relevé n'a donc pas besoin d'être refait à chaque mise à jour du jeu.
import { writeFileSync } from 'node:fs';
import { itemBits } from '../src/js/inv-rules.js';

const API = 'https://api.guildwars2.com/v2';
const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
const ids = await get(`${API}/achievements`);
const defs = [];
for (let k = 0; k < ids.length; k += 200) defs.push(...await get(`${API}/achievements?ids=${ids.slice(k, k + 200).join(',')}`));
const i = {};
itemBits(defs).forEach((v, id) => { i[id] = v.flat(); });
writeFileSync('src/assets/gw2/item-achievements.json', JSON.stringify({ at: new Date().toISOString().slice(0, 10), max: Math.max(...ids), i }));
console.log(`${defs.length} succès, ${Object.keys(i).length} objets de collection`);
