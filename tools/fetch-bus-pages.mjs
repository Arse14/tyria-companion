// Relève toutes les pages « Succès » du Bus Magique listées dans src/assets/gw2/bus-achievements.json
// et les range (HTML allégé : sans scripts ni styles) dans <sortie>/<chemin de la page>.
// Lancé par .github/workflows/fetch-bus-pages.yml ; le résultat sert à tools/build-bus-guides.mjs.
import fs from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2] || 'bus-raw';
const BASE = 'https://www.lebusmagique.fr';
const d = JSON.parse(fs.readFileSync('src/assets/gw2/bus-achievements.json', 'utf8'));
const pages = new Set();
const walk = (n) => { if (n.p && /\.html$/.test(n.p)) pages.add(n.p); (n.c || []).forEach(walk); };
d.tree.forEach(walk);
// pages citées par les guides (« voir notre guide de … ») : lues dans l'appli elles aussi
if (fs.existsSync('tools/bus-linked.txt')) fs.readFileSync('tools/bus-linked.txt', 'utf8').split('\n').forEach((l) => { l = l.trim(); if (l.startsWith('/pages/')) pages.add(l); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ok = 0, fail = 0;
const report = [];
for (const p of pages) {
  let dp;
  try { dp = decodeURI(p); } catch { dp = p; }
  // adresse de dossier (« …/ » ou sans extension) : rangée en …/index.html
  const file = path.join(OUT, /\.html?$/.test(dp) ? dp : `${dp.replace(/\/$/, '')}/index.html`);
  if (fs.existsSync(file)) { ok++; continue; }
  let html = null;
  for (let i = 0; i < 3 && !html; i++) {
    try {
      const r = await fetch(BASE + encodeURI(dp), { headers: { 'user-agent': 'TyriaCompanion (guides des succes)' } });
      if (r.ok) html = await r.text(); else { report.push(`${r.status} ${p}`); if (r.status === 404) break; await sleep(5000 * (i + 1)); }
    } catch (e) { report.push(`ERR ${p} ${e.message}`); await sleep(5000); }
  }
  if (!html) { fail++; continue; }
  html = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<head>[\s\S]*?<\/head>/i, '<head><meta charset="utf-8"></head>');
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
    ok++;
  } catch (e) { report.push(`ÉCRITURE ${p} ${e.message}`); fail++; }
  await sleep(400);
}
fs.writeFileSync(path.join(OUT, 'REPORT.txt'), `pages ${pages.size} · ok ${ok} · échecs ${fail}\n${report.join('\n')}\n`);
console.log(`pages ${pages.size} · ok ${ok} · échecs ${fail}`);
