// Données « Bien débuter » (CDCF v2.0, DEB-09, DEB-10, DEB-16) : runes, cachets et reliques supérieurs, kits de recyclage,
// avec noms FR/EN, icônes, bonus exacts (/v2/items) et prix indicatif au comptoir (/v2/commerce/prices).
// Exécuté par la CI après build-grimoire.mjs. Sortie : src/assets/gw2/grimoire/upgrades.json
import fs from 'node:fs';
const API = 'https://api.guildwars2.com';
const OUT = 'src/assets/gw2/grimoire';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(path, params = {}, tries = 4) {
  const u = new URL(API + path); u.searchParams.set('v', 'latest');
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  for (let i = 0; i < tries; i++) {
    const r = await fetch(u);
    if (r.ok) return r.json();
    if (r.status === 404 || r.status === 400) return [];
    if (r.status === 429 || r.status >= 500) { await sleep(2000 * (i + 1)); continue; }
    throw new Error(`${r.status} ${u}`);
  }
  throw new Error(`échec ${u}`);
}
async function many(path, ids, lang) {
  const out = [];
  for (let i = 0; i < ids.length; i += 200) {
    const list = await get(path, { ids: ids.slice(i, i + 200).join(','), ...(lang ? { lang } : {}) });
    out.push(...list);
    process.stdout.write(`\r${path} ${lang || ''} ${Math.min(i + 200, ids.length)}/${ids.length}   `);
    await sleep(200);
  }
  process.stdout.write('\n');
  return out;
}
const ids = await get('/v2/items');
const all = await many('/v2/items', ids, 'en');
const keep = all.filter((it) => (it.type === 'UpgradeComponent' && ['Rune', 'Sigil'].includes(it.details?.type) && it.rarity === 'Exotic' && !/^(Minor|Major) /.test(it.name) && !/\bPvP\b/.test(it.name))
  || it.type === 'Relic'
  || (it.details?.type === 'Salvage'));
const keepIds = keep.map((it) => it.id);
const fr = new Map((await many('/v2/items', keepIds, 'fr')).map((it) => [it.id, it]));
const prices = new Map((await many('/v2/commerce/prices', keepIds)).map((p) => [p.id, p]));
const out = keep.map((it) => {
  const f = fr.get(it.id) || {};
  const d = it.details || {}; const fd = f.details || {};
  return {
    id: it.id, type: it.type === 'Relic' ? 'Relic' : d.type, rarity: it.rarity, icon: it.icon, chat_link: it.chat_link, level: it.level,
    name: it.name, name_fr: f.name, description: it.description || '', description_fr: f.description || '',
    bonuses: d.bonuses || null, bonuses_fr: fd.bonuses || null,
    buff: d.infix_upgrade?.buff?.description || null, buff_fr: fd.infix_upgrade?.buff?.description || null,
    charges: d.charges ?? null,
    price: prices.get(it.id) ? { buy: prices.get(it.id).buys?.unit_price || 0, sell: prices.get(it.id).sells?.unit_price || 0 } : null,
  };
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/upgrades.json`, JSON.stringify({ at: new Date().toISOString(), items: out }));
console.log('upgrades.json', out.length, 'objets', (fs.statSync(`${OUT}/upgrades.json`).size / 1024).toFixed(0) + ' Ko');
