// v0.92 — Index des titres des pages du Bus Magique intégrées (src/assets/gw2/bus-guides/titles.json).
//   node tools/build-bus-titles.mjs
// À relancer après tools/build-bus-guides.mjs. Pour chaque page p<n>.json : les clés de ses titres (h3 à h6 et
// titre de la page), normalisées comme dans l'appli (js/bus-guides.js : titleKeys), en empreintes FNV-1a.
// Sortie : { at, h: ["empreinte empreinte …", …] } (une chaîne par page, dans l'ordre de index.json).
// Les clés présentes sur plus de MAX_PAGES pages (titres de rubrique : « Récompense : 5 », « Sommaire »…) sont
// écartées : elles ne désignent pas un succès.
// L'appli s'en sert pour retrouver, par son nom, un succès que les pages traitent sans repère data-ach
// (A.guideFor, avant les wikis) et le passage consacré à un objet de collection (Armurerie).
import fs from 'node:fs';
import { titleKeys, titleHash } from '../src/js/bus-guides.js';

const OUT = 'src/assets/gw2/bus-guides';
const MAX_PAGES = 6;
const idx = JSON.parse(fs.readFileSync(`${OUT}/index.json`, 'utf8'));
const decode = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const perPage = idx.pages.map((p, n) => {
  if (!p) return new Set(); // numéro libéré (page disparue du relevé)
  const page = JSON.parse(fs.readFileSync(`${OUT}/p${n}.json`, 'utf8'));
  const keys = new Set(titleKeys(page.t || ''));
  for (const m of page.h.matchAll(/<h([3-6])>([\s\S]*?)<\/h\1>/g)) titleKeys(decode(m[2])).forEach((k) => keys.add(k));
  return keys;
});
const count = new Map();
perPage.forEach((ks) => ks.forEach((k) => count.set(k, (count.get(k) || 0) + 1)));
let kept = 0;
const h = perPage.map((ks) => {
  const hs = [...new Set([...ks].filter((k) => count.get(k) <= MAX_PAGES).map(titleHash))];
  kept += hs.length;
  return hs.join(' ');
});
const json = JSON.stringify({ at: idx.at, h });
fs.writeFileSync(`${OUT}/titles.json`, json);
console.log(`titres ${count.size} · gardés ${kept} · ${(json.length / 1024).toFixed(0)} Ko`);
