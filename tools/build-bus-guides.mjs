// Construit les guides de succès intégrés à l'appli à partir des pages du Bus Magique relevées
// par tools/fetch-bus-pages.mjs (branche bus-raw).
//   node tools/build-bus-guides.mjs <dossier des pages> [dossier de jsdom]
// Sortie : src/assets/gw2/bus-guides/index.json { at, pages: [chemin], a: { idSuccès: [n° de page] } }
//          src/assets/gw2/bus-guides/titles.json (tools/build-bus-titles.mjs, lancé à la fin)
//          src/assets/gw2/bus-guides/p<n>.json   { p: chemin, t: titre, h: contenu nettoyé }
// Le contenu garde la structure du site (rangées .bm-row, cases .bm-cell) et les repères de succès
// (<span data-ach="id">) : l'appli en tire l'explication de chaque succès (js/bus-guides.js).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const RAW = process.argv[2];
const require = createRequire(path.resolve(process.argv[3] || '.', 'package.json'));
const { JSDOM } = require('jsdom');
const BASE = 'https://www.lebusmagique.fr';
const SITE_ROWS = 'rows-60c8b89040d15a2d80e24854'; // en-tête / pied de page communs à tout le site
const OUT = 'src/assets/gw2/bus-guides';

const ALLOWED = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'H3', 'H4', 'H5', 'H6', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'IMG', 'A', 'SPAN', 'DIV', 'SECTION', 'BLOCKQUOTE', 'CODE', 'SMALL', 'SUP', 'SUB', 'DL', 'DT', 'DD', 'FIGURE', 'FIGCAPTION', 'HR']);
const KEEP = { A: ['href'], IMG: ['src', 'alt', 'width', 'height'], TD: ['colspan', 'rowspan'], TH: ['colspan', 'rowspan'], SPAN: ['data-ach'], DIV: ['class', 'data-video'], SECTION: ['class'] };
const videoId = (u) => {
  if (!u) return null;
  let m = u.match(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?(?:.*&)?v=|v\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m) return `yt:${m[1]}`;
  m = u.match(/player\.vimeo\.com\/video\/(\d+)|vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? `vm:${m[1] || m[2]}` : null;
};
const abs = (u, base) => { try { return new URL(u, base).href.replace(/^http:\/\/(www\.)?lebusmagique/, 'https://www.lebusmagique'); } catch { return null; } };

function clean(doc, el, base) {
  [...el.childNodes].forEach((c) => {
    if (c.nodeType === 8) { c.remove(); return; }
    if (c.nodeType !== 1) return;
    const tag = c.tagName;
    // vidéo : un emplacement que l'appli remplace par une vignette cliquable
    if (tag === 'IFRAME' || tag === 'EMBED' || tag === 'OBJECT') {
      const v = videoId(c.getAttribute('src') || c.getAttribute('data'));
      if (v) { const d = doc.createElement('div'); d.setAttribute('data-video', v); c.replaceWith(d); } else c.remove();
      return;
    }
    if (['SCRIPT', 'STYLE', 'FORM', 'INPUT', 'BUTTON', 'NOSCRIPT', 'SVG', 'VIDEO', 'AUDIO', 'LINK', 'META', 'SELECT', 'TEXTAREA', 'LABEL'].includes(tag)) { c.remove(); return; }
    const cls = c.getAttribute('class') || '';
    const ach = cls.match(/achievement_(\d+)/);
    if (ach) { const s = doc.createElement('span'); s.setAttribute('data-ach', ach[1]); c.replaceWith(s); return; }
    if (tag === 'A') {
      const href = c.getAttribute('href') || '';
      if (/^javascript:/i.test(href) || /\bbouton\b/.test(cls) || /\b(share|social)\b/.test(cls)) { c.remove(); return; }
    }
    if (tag === 'IMG' && /gravatar|discordapp|\/icons?\//i.test(c.getAttribute('src') || '')) { c.remove(); return; }
    clean(doc, c, base);
    let out = c;
    if (tag === 'H1' || tag === 'H2') { out = doc.createElement('h3'); out.append(...c.childNodes); c.replaceWith(out); return; }
    // structure du site : rangée (titre + cases) et case
    if (/\brow-container\b/.test(cls)) { out = doc.createElement('section'); out.setAttribute('class', 'bm-row'); out.append(...c.childNodes); c.replaceWith(out); return; }
    if (/\bcol-content\b/.test(cls)) { out = doc.createElement('div'); out.setAttribute('class', 'bm-cell'); out.append(...c.childNodes); c.replaceWith(out); return; }
    if (!ALLOWED.has(tag)) { c.replaceWith(...c.childNodes); return; }
    const keep = KEEP[tag] || [];
    [...c.attributes].forEach((a) => { if (!keep.includes(a.name)) c.removeAttribute(a.name); });
    if (tag === 'DIV' && c.hasAttribute('class')) c.removeAttribute('class');
    if (tag === 'A') {
      const u = abs(c.getAttribute('href') || '', base);
      if (u) c.setAttribute('href', u); else c.removeAttribute('href');
      const v = videoId(u);
      if (v && !c.textContent.trim()) { const d = doc.createElement('div'); d.setAttribute('data-video', v); c.replaceWith(d); }
    }
    if (tag === 'IMG') {
      const u = abs(c.getAttribute('src') || '', base);
      if (!u) { c.remove(); return; }
      c.setAttribute('src', u.replace(/\?fx=r_\d+_\d+$/, (m) => m)); // vignettes du site gardées telles quelles
    }
    if (tag === 'DIV' || tag === 'SPAN') {
      // conteneurs vides
      if (!c.textContent.trim() && !c.querySelector('img, [data-ach], [data-video], table') && !c.hasAttribute('data-ach') && !c.hasAttribute('data-video')) c.remove();
    }
  });
}

const pages = [];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => { const f = path.join(dir, e.name); if (e.isDirectory()) walk(f); else if (e.name.endsWith('.html')) pages.push(f); });
walk(path.join(RAW, 'pages'));
pages.sort();
// Les numéros de page sont conservés d'une reconstruction à l'autre (un nouveau relevé ne réécrit que les pages
// qui ont changé) : les pages déjà intégrées gardent leur numéro, les nouvelles prennent les suivants.
let previous = [];
try { previous = JSON.parse(fs.readFileSync(path.join(OUT, 'index.json'), 'utf8')).pages || []; } catch { /* première construction */ }
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const index = { at: new Date().toISOString().slice(0, 10), pages: [...previous], a: {} };
let bytes = 0;
const seen = new Set();
for (const file of pages) {
  const p = ('/' + path.relative(RAW, file).split(path.sep).join('/')).replace(/\/index\.html$/, '/');
  if (p === '/') continue;
  let n = index.pages.indexOf(p);
  if (n < 0) { n = index.pages.length; index.pages.push(p); }
  seen.add(n);
  const dom = new JSDOM(fs.readFileSync(file, 'utf8'));
  const doc = dom.window.document;
  const title = (doc.querySelector('h1')?.textContent || '').replace(/\s+/g, ' ').trim();
  const box = doc.createElement('div');
  doc.querySelectorAll('[id^="rows-"]').forEach((r) => { if (r.id !== SITE_ROWS && !r.parentElement.closest('[id^="rows-"]')) box.append(r); });
  box.querySelectorAll('.leaderboard, [id^="rating"], #popup, [id^="social-"], .widget-menu, .comments, #comments').forEach((e) => e.remove());
  clean(doc, box, BASE + p);
  // titres vides, rangées vides
  box.querySelectorAll('section.bm-row').forEach((s) => { if (!s.textContent.trim() && !s.querySelector('img, [data-video], [data-ach]')) s.remove(); });
  const h = box.innerHTML.replace(/\s*\n\s*/g, '\n').replace(/[ \t]{2,}/g, ' ').replace(/&nbsp;/g, ' ');
  const ids = [...new Set([...box.querySelectorAll('[data-ach]')].map((e) => Number(e.getAttribute('data-ach'))))];
  ids.forEach((id) => { (index.a[id] ||= []).push(n); });
  const json = JSON.stringify({ p, t: title, h });
  bytes += json.length;
  fs.writeFileSync(path.join(OUT, `p${n}.json`), json);
  dom.window.close();
  // jsdom ne libère une fenêtre fermée qu'après un tour de boucle
  await new Promise((r) => setImmediate(r));
}
// pages disparues du relevé : numéro libéré (chemin vide), fichier retiré
index.pages.forEach((p, n) => { if (!seen.has(n)) { index.pages[n] = ''; fs.rmSync(path.join(OUT, `p${n}.json`), { force: true }); } });
Object.values(index.a).forEach((ns) => ns.sort((a, b) => a - b));
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index));
console.log(`pages ${pages.length} · succès repérés ${Object.keys(index.a).length} · ${(bytes / 1e6).toFixed(1)} Mo`);
// v0.92 — index des titres (recherche d'un succès ou d'un objet par son nom) : src/assets/gw2/bus-guides/titles.json
await import('./build-bus-titles.mjs');
