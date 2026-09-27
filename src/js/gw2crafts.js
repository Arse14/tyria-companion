// Guides de montée de métier (ART-03) : lecture des guides gw2crafts.net, régénérés toutes les heures
// avec les prix du comptoir. On en extrait la liste de courses (objets, quantités, coût unitaire)
// et les étapes par niveau, affichées dans l'application avec cases à cocher.

import { fetchText } from './native.js';

const BASE = 'https://gw2crafts.net';
const cache = new Map();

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

export function parseGuide(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const updated = (html.match(/(?:Updated|Mis à jour)\s*:?\s*(?:<[^>]+>\s*)?([0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:]+(?:\+[0-9:]+)?)/) || [])[1] || null;
  const title = doc.querySelector('h1')?.textContent.trim() || '';
  const shopping = []; const tiers = [];
  let section = null, tier = null, level = null;
  doc.querySelectorAll('h2, h3, h4, div.s0, div.s1').forEach((el) => {
    if (el.tagName === 'H2' || el.tagName === 'H4') {
      const txt = el.textContent.replace(/\s+/g, ' ').trim();
      if (tier && /^(Coût|Cost)/i.test(txt)) { tier.cost = Number((txt.match(/(\d+)/) || [])[1]) || null; return; }
      if (/^Tier\s*\d/i.test(txt) || /^Palier/i.test(txt)) {
        tier = { title: txt.replace(/:?\s*(Liste d'Achats|Shopping List).*$/i, '').trim(), cost: null, levels: [] };
        tiers.push(tier); section = null; level = null;
      } else if (!tier && el.tagName === 'H2') { section = { title: txt, items: [] }; shopping.push(section); }
      return;
    }
    if (el.tagName === 'H3') {
      const txt = el.textContent.replace(/\s+/g, ' ').trim();
      if (tier && /^(Coût|Cost)/i.test(txt)) { tier.cost = Number((txt.match(/(\d+)/) || [])[1]) || null; return; }
      if (/^(Niveau|Level)/i.test(txt)) {
        if (!tier) { tier = { title: '', cost: null, levels: [] }; tiers.push(tier); section = null; }
        level = { level: Number((txt.match(/(\d+)/) || [])[1]) || 0, steps: [] }; tier.levels.push(level); }
      return;
    }
    // Ligne d'une liste de courses (entrée avec identifiant d'objet)
    const inp = el.querySelector('input[data-item]');
    if (inp && section && !tier) {
      const name = el.querySelector('.select_text, button.arrow');
      const val = el.querySelector('input[raw_copper]');
      const ls = el.querySelector('.lsbutton');
      const note = ls ? ls.textContent.replace(/\s+/g, ' ').trim().slice(0, 140) : (el.textContent.match(/\(([^)]*)\)\s*$/) || [])[1] || '';
      section.items.push({ id: Number(inp.dataset.item), need: Number(inp.dataset.originalNeed) || 0, unit: Number(val?.getAttribute('raw_copper')) || 0,
        name: name?.textContent.trim() || `#${inp.dataset.item}`, rarity: rarityOf(name), note: note.replace(/\s+/g, ' ').trim() });
      return;
    }
    if (level && el.parentElement?.closest('div.s0, div.s1') == null) {
      const clone = el.cloneNode(true);
      clone.querySelectorAll('.sbutton, input').forEach((x) => x.remove());
      const text = clone.textContent.replace(/\s+/g, ' ').trim();
      const main = el.querySelector('.select_text, button.arrow');
      const ingredients = [...el.querySelectorAll('.sbutton .select_text')].map((s) => s.textContent.trim());
      if (text) level.steps.push({ text, rarity: rarityOf(main), discover: !!el.querySelector('button.arrow'), ingredients });
    }
  });
  return { title, updated, shopping: shopping.filter((s) => s.items.length), tiers: tiers.filter((t) => t.levels.length) };
}
