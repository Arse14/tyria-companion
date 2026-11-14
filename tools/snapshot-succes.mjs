// Instantané pour la revue des succès (lancé par .github/workflows/snapshot-succes.yml, branche succes-raw) :
//  - api/ : tous les succès, catégories et groupes de l'API officielle, en français et en anglais ;
//  - bus/menu.html : le menu du Bus Magique tel qu'il est aujourd'hui ;
//  - bus/pages/<chemin> : en-tête et contenu (sans menu, scripts ni styles) de chaque page du menu,
//    des pages du référentiel (src/assets/gw2/bus-achievements.json) et des pages citées (tools/bus-linked.txt).
// Le calcul de couverture se fait ensuite hors ligne, avec la logique de l'appli.
//   node tools/snapshot-succes.mjs <dossier de sortie>
import fs from 'node:fs';
import path from 'node:path';

const OUT = process.argv[2] || 'succes-raw';
const API = 'https://api.guildwars2.com';
const BUS = 'https://www.lebusmagique.fr';
const UA = { 'user-agent': 'TyriaCompanion (revue des succes)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

async function get(url, json = true) {
  for (let i = 0; i < (json ? 4 : 2); i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(25000) });
      if (r.ok) return json ? r.json() : r.text();
      if (r.status === 404) return null;
      console.warn(r.status, url);
    } catch (e) { console.warn('ERR', url, e.message); }
    await sleep(3000 * (i + 1));
  }
  return null;
}

const ONLY = process.argv[3] || 'all'; // api | bus | all
// ---------------------------------------------------------------- API officielle
if (ONLY !== 'bus') for (const lang of ['fr', 'en']) {
  const all = [];
  for (let page = 0; ; page++) {
    const r = await get(`${API}/v2/achievements?page=${page}&page_size=200&lang=${lang}&v=latest`);
    if (!r || !r.length) break;
    all.push(...r);
    if (r.length < 200) break;
    await sleep(150);
  }
  write(`${OUT}/api/achievements.${lang}.json`, JSON.stringify(all));
  for (const k of ['categories', 'groups']) {
    const r = await get(`${API}/v2/achievements/${k}?ids=all&lang=${lang}&v=latest`);
    write(`${OUT}/api/${k}.${lang}.json`, JSON.stringify(r || []));
  }
  const titles = await get(`${API}/v2/titles?ids=all&lang=${lang}`);
  write(`${OUT}/api/titles.${lang}.json`, JSON.stringify(titles || []));
  console.log(`API ${lang} : ${all.length} succès`);
}

// ---------------------------------------------------------------- Bus Magique
if (ONLY === 'api') process.exit(0);
const home = await get(`${BUS}/`, false);
const nav = home ? (home.match(/<nav[\s\S]*?<\/nav>/i) || [''])[0] : '';
write(`${OUT}/bus/menu.html`, nav);
const pages = new Set();
const norm = (u) => { try { const x = new URL(u, BUS); return /lebusmagique\.fr$/.test(x.hostname) && x.pathname.startsWith('/pages/') ? decodeURI(x.pathname) : null; } catch { return null; } };
for (const m of nav.matchAll(/href="([^"]+)"/g)) { const p = norm(m[1]); if (p) pages.add(p); }
const ref = JSON.parse(fs.readFileSync('src/assets/gw2/bus-achievements.json', 'utf8'));
const walk = (n) => { if (n.p) pages.add(n.p); (n.c || []).forEach(walk); };
ref.tree.forEach(walk);
if (fs.existsSync('tools/bus-linked.txt')) fs.readFileSync('tools/bus-linked.txt', 'utf8').split('\n').forEach((l) => { l = l.trim(); if (l.startsWith('/pages/')) pages.add(l); });

let ok = 0, fail = 0, done = 0;
const report = [];
const list = [...pages];
async function one(p) {
  const html = await get(BUS + encodeURI(p), false);
  if (++done % 100 === 0) console.log(`${done}/${list.length}`);
  if (!html) { fail++; report.push(`absente ${p}`); return; }
  const head = (html.match(/<header[\s\S]*?<\/header>/i) || [''])[0];
  const main = (html.match(/<main[\s\S]*<\/main>/i) || [''])[0];
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || ['', ''])[1].trim();
  const body = `${head}${main}`.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  const file = path.join(OUT, 'bus/pages', /\.html?$/.test(p) ? p : `${p.replace(/\/$/, '')}/index.html`);
  write(file, `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title></head><body>${body}</body></html>`);
  ok++;
}
// quatre lectures à la fois, sans insister sur une page qui ne répond pas
const workers = Array.from({ length: 4 }, async () => { while (list.length) { await one(list.shift()); await sleep(150); } });
await Promise.all(workers);
// pages des rubriques (« …/ ») : les sous-pages qu'elles présentent et qui ne sont ni au menu ni au référentiel
const seen = new Set(pages);
const extra = new Set();
const dirOf = (p) => path.join(OUT, 'bus/pages', `${p.replace(/\/$/, '')}/index.html`);
for (const p of seen) {
  if (/\.html?$/.test(p) || !fs.existsSync(dirOf(p))) continue;
  const h = fs.readFileSync(dirOf(p), 'utf8');
  for (const m of h.matchAll(/href="([^"]+)"/g)) { const q = norm(m[1]); if (q && q.startsWith('/pages/') && !seen.has(q)) extra.add(q); }
}
extra.forEach((q) => { pages.add(q); list.push(q); });
console.log(`sous-pages des rubriques : ${extra.size}`);
await Promise.all(Array.from({ length: 4 }, async () => { while (list.length) { await one(list.shift()); await sleep(150); } }));
const total = pages.size;
write(`${OUT}/bus/REPORT.txt`, `pages ${total} · ok ${ok} · absentes ${fail}\n${report.join('\n')}\n`);
write(`${OUT}/AT.txt`, `${new Date().toISOString()}\n`);
console.log(`Bus : ${total} pages · ok ${ok} · absentes ${fail}`);
