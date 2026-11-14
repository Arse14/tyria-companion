// Reconstruit le référentiel des succès du Bus Magique (src/assets/gw2/bus-achievements.json) :
// l'arborescence du menu « Succès » du site, et pour chaque page les succès qu'elle traite (balises
// achievement_<id>), son titre et ses vidéos.
//   node tools/build-bus-achievements.mjs <menu.html> <dossier des pages> [dossier de jsdom] [sortie]
// <menu.html> : le menu du site (bus/menu.html de la branche succes-raw, tools/snapshot-succes.mjs) ;
// <dossier des pages> : pages rangées par chemin (/pages/…/x.html, ou …/index.html pour une adresse de dossier).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const [MENU, PAGES, JSDOM_DIR = '.', OUT = 'src/assets/gw2/bus-achievements.json'] = process.argv.slice(2);
const require = createRequire(path.resolve(JSDOM_DIR, 'package.json'));
const { JSDOM } = require('jsdom');
const BUS = 'https://www.lebusmagique.fr';
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const rel = (u) => { try { const x = new URL(u, BUS); return /lebusmagique\.fr$/.test(x.hostname) ? decodeURI(x.pathname) : null; } catch { return null; } };
const videoId = (u) => {
  if (!u) return null;
  let m = u.match(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?(?:.*&)?v=|v\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m) return `yt:${m[1]}`;
  m = u.match(/player\.vimeo\.com\/video\/(\d+)|vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? `vm:${m[1] || m[2]}` : null;
};

const menu = new JSDOM(fs.readFileSync(MENU, 'utf8')).window.document;
const top = [...menu.querySelectorAll('li.nav-item')].find((li) => /\/pages\/succes\/?$/.test(rel(li.querySelector(':scope > a')?.getAttribute('href') || '') || ''));
if (!top) { console.error('menu « Succès » introuvable'); process.exit(1); }

function items(ul) {
  const out = [];
  for (const li of ul.querySelectorAll(':scope > li')) {
    const a = li.querySelector(':scope > a');
    if (!a || li.classList.contains('dropdown-menu-root')) continue; // lien « page d'accueil » de la rubrique : déjà porté par le parent
    const node = { t: clean(a.textContent), p: rel(a.getAttribute('href')) };
    const sub = li.querySelector(':scope > div > ul, :scope > ul');
    if (sub) { const c = items(sub); if (c.length) node.c = c; }
    if (node.p) out.push(node);
  }
  return out;
}
const tree = items(top.querySelector(':scope > div > ul, :scope > ul'));

const fileOf = (p) => path.join(PAGES, /\.html?$/.test(p) ? p : `${p.replace(/\/$/, '')}/index.html`);
let pages = 0, missing = [];
const walk = (n) => {
  const f = fileOf(n.p);
  if (fs.existsSync(f)) {
    pages++;
    const html = fs.readFileSync(f, 'utf8');
    const main = (html.match(/<main[\s\S]*<\/main>/i) || [html])[0];
    const ids = [...new Set([...main.matchAll(/achievement_(\d+)/g)].map((m) => Number(m[1])))];
    if (ids.length) n.a = ids;
    const vids = [...new Set([...main.matchAll(/<iframe[^>]+src="([^"]+)"/gi)].map((m) => videoId(m[1])).filter(Boolean))];
    if (vids.length) n.v = vids;
    const h1 = clean((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || ['', ''])[1].replace(/<[^>]+>/g, ''));
    if (h1 && h1 !== n.t) n.h = h1;
  } else missing.push(n.p);
  (n.c || []).forEach(walk);
};
tree.forEach(walk);
const order = (n) => { const o = { t: n.t, p: n.p }; if (n.h) o.h = n.h; if (n.a) o.a = n.a; if (n.v) o.v = n.v; if (n.c) o.c = n.c.map(order); return o; };
fs.writeFileSync(OUT, JSON.stringify({ at: new Date().toISOString().slice(0, 10), src: 'lebusmagique.fr', tree: tree.map(order) }));
const count = (ns) => ns.reduce((s, n) => s + 1 + count(n.c || []), 0);
console.log(`${count(tree)} entrées · ${pages} pages lues · ${missing.length} absentes`);
if (missing.length) console.log(missing.slice(0, 40).join('\n'));
