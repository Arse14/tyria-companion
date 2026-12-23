// Guides de montée de métier (ART-03) : lecture des guides gw2crafts.net, régénérés toutes les heures
// avec les prix du comptoir. On en extrait la liste de courses (objets, quantités, coût unitaire)
// et les étapes par niveau, affichées dans l'application avec cases à cocher.

import { fetchText } from './native.js';
import { Lru } from './util.js';

const BASE = 'https://gw2crafts.net';
const cache = new Lru(20); // v0.96 : borné

export const guideUrl = (slug, lang) => `${BASE}/${lang === 'fr' ? 'fr/' : ''}${slug}.html`;

export async function loadGuide(slug, lang) {
  const url = guideUrl(slug, lang);
  const c = cache.get(url);
  if (c && Date.now() - c.t < 30 * 60e3) return c.d;
  const d = parseGuide(await fetchText(url));
  d.url = url;
  cache.set(url, { t: Date.now(), d });
  return d;
}

const rarityOf = (el) => (el?.className || '').split(/\s+/).find((c) => /^(Junk|Basic|Fine|Masterwork|Rare|Exotic|Ascended|Legendary)$/.test(c)) || 'Basic';

const iconOf = (el) => ((el?.style?.backgroundImage || el?.getAttribute?.('style') || '').match(/url\(["']?([^"')]+)/) || [])[1] || '';
const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

export function parseGuide(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const updated = (html.match(/(?:Updated|Mis à jour)\s*:?\s*(?:<[^>]+>\s*)?([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:]+(?:\+[0-9:]+)?)/) || [])[1] || null;
  const title = doc.querySelector('h1')?.textContent.trim() || '';
  // Icônes officielles présentes dans la page (listes d'achats par palier, ingrédients des découvertes) : nom → URL
  const icons = {};
  doc.querySelectorAll('.itemIcon').forEach((ic) => {
    const n = ic.nextElementSibling?.classList.contains('select_text') ? ic.nextElementSibling : ic.parentElement?.querySelector('.select_text');
    const u = iconOf(ic);
    if (n && u && !icons[clean(n.textContent)]) icons[clean(n.textContent)] = u;
  });
  const shopping = []; const tiers = [];
  let section = null, tier = null, level = null;
  doc.querySelectorAll('h2, h3, h4, div.s0, div.s1').forEach((el) => {
    if (el.closest('.lsbutton')) return; // listes d'achats par palier : lues plus bas
    if (el.tagName === 'H2' || el.tagName === 'H4') {
      const txt = clean(el.textContent);
      if (tier && /^(Coût|Cost)/i.test(txt)) {
        const raw = el.querySelector('.tier-cost[data-raw-copper]');
        tier.cost = raw ? Number(raw.dataset.rawCopper) || null : null;
        return;
      }
      if (/^Tier\s*\d/i.test(txt) || /^Palier/i.test(txt)) {
        const lv = txt.match(/(\d+)\s*-\s*(\d+)/);
        tier = { title: txt.replace(/:?\s*(Liste d'Achats|Shopping List).*$/i, '').trim(), key: el.dataset.tier ?? String(tiers.length),
          from: lv ? Number(lv[1]) : null, to: lv ? Number(lv[2]) : null, cost: null, buy: [], levels: [] };
        tiers.push(tier); section = null; level = null;
      } else if (!tier && el.tagName === 'H2') { section = { title: txt, items: [] }; shopping.push(section); }
      return;
    }
    if (el.tagName === 'H3') {
      const txt = clean(el.textContent);
      if (tier && /^(Coût|Cost)/i.test(txt)) { const raw = el.querySelector('[data-raw-copper]'); tier.cost = raw ? Number(raw.dataset.rawCopper) || null : null; return; }
      if (/^(Niveau|Level)/i.test(txt)) {
        if (!tier) { tier = { title: '', key: String(tiers.length), from: null, to: null, cost: null, buy: [], levels: [] }; tiers.push(tier); section = null; }
        level = { level: Number((txt.match(/(\d+)/) || [])[1]) || 0, steps: [] }; tier.levels.push(level); }
      return;
    }
    // Ligne d'une liste de courses (entrée avec identifiant d'objet)
    const inp = el.querySelector('input[data-item]');
    if (inp && section && !tier) {
      const name = el.querySelector('.select_text, button.arrow');
      const val = el.querySelector('input[raw_copper]');
      const ls = el.querySelector('.lsbutton');
      const note = ls ? clean(ls.textContent).slice(0, 140) : (el.textContent.match(/\(([^)]*)\)\s*$/) || [])[1] || '';
      const nm = clean(name?.textContent) || `#${inp.dataset.item}`;
      section.items.push({ id: Number(inp.dataset.item), need: Number(inp.dataset.originalNeed) || 0, unit: Number(val?.getAttribute('raw_copper')) || 0,
        name: nm, rarity: rarityOf(name), note: clean(note), icon: icons[nm] || '' });
      return;
    }
    if (level && el.parentElement?.closest('div.s0, div.s1') == null) {
      const clone = el.cloneNode(true);
      clone.querySelectorAll('.sbutton, input').forEach((x) => x.remove());
      const text = clean(clone.textContent);
      const main = el.querySelector('.select_text, button.arrow');
      const sb = el.querySelector('.sbutton');
      const ingredients = sb ? [...sb.querySelectorAll('.select_text')].map((s) => clean(s.textContent)) : [];
      // Ingrédients détaillés (découvertes) : icône + nom + quantité « (n) »
      const parts = sb ? [...sb.querySelectorAll('.itemIcon')].map((ic) => {
        const n = ic.nextElementSibling; const q = (n?.nextSibling?.textContent || '').match(/\((\d+)\)/);
        return { name: clean(n?.textContent), qty: q ? Number(q[1]) : 1, icon: iconOf(ic) };
      }).filter((p) => p.name) : [];
      const m = text.match(/^([^:]+):\s*(\d*)\s*(.*)$/);
      const discover = !!el.querySelector('button.arrow');
      const name = clean(main?.textContent) || (m ? m[3] : text);
      if (text) level.steps.push({ text, rarity: rarityOf(main), discover, ingredients, parts,
        verb: m ? clean(m[1]) : '', qty: m && m[2] ? Number(m[2]) : 1, name, icon: icons[name] || '' });
    }
  });
  // Listes d'achats par palier (« Seulement Tier N ») : lignes .tierbuy-row
  doc.querySelectorAll('.tierbuy-row[data-item]').forEach((row) => {
    const tr = tiers.find((x) => x.key === row.dataset.tier); if (!tr) return;
    const n = row.querySelector('.select_text');
    tr.buy.push({ id: Number(row.dataset.item), need: Number(row.dataset.originalNeed) || 0, unit: Number(row.dataset.rawCopper) || 0,
      name: clean(n?.textContent) || `#${row.dataset.item}`, rarity: rarityOf(n), icon: iconOf(row.querySelector('.itemIcon')) });
  });
  return { title, updated, icons, shopping: shopping.filter((s) => s.items.length), tiers: tiers.filter((t) => t.levels.length) };
}
