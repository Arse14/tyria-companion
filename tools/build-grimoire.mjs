// Construit l'instantané des données GW2 pour les onglets Bien débuter et Grimoire (CDCF v2.0, GRIM-01, §4.2).
// Exécuté par la CI (.github/workflows/fetch-grimoire.yml) : la machine de développement n'atteint pas l'API.
// Sortie : src/assets/gw2/grimoire/{meta,professions,specializations,legends,itemstats}.json,
//          skills-fr.json / skills-en.json, traits-fr.json / traits-en.json (objets indexés par id, champs utiles seulement).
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
    if (r.status === 429 || r.status >= 500) { await sleep(2000 * (i + 1)); continue; }
    throw new Error(`${r.status} ${u}`);
  }
  throw new Error(`échec ${u}`);
}
async function many(path, ids, lang) {
  const out = {};
  for (let i = 0; i < ids.length; i += 200) {
    const chunk = ids.slice(i, i + 200);
    const list = await get(path, { ids: chunk.join(','), ...(lang ? { lang } : {}) });
    list.forEach((x) => { out[x.id] = x; });
    process.stdout.write(`\r${path} ${lang || ''} ${Math.min(i + 200, ids.length)}/${ids.length}   `);
    await sleep(250);
  }
  process.stdout.write('\n');
  return out;
}
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const SKILL_KEYS = ['id', 'name_fr', 'name_en', 'granted_by', 'name', 'description', 'icon', 'chat_link', 'type', 'weapon_type', 'professions', 'slot', 'facts', 'traited_facts', 'categories', 'attunement', 'dual_attunement', 'cost', 'dual_wield', 'flip_skill', 'initiative', 'next_chain', 'prev_chain', 'transform_skills', 'bundle_skills', 'toolbelt_skill', 'flags', 'specialization', 'subskills'];
const TRAIT_KEYS = ['id', 'name', 'description', 'icon', 'specialization', 'tier', 'slot', 'order', 'facts', 'traited_facts', 'skills'];

fs.mkdirSync(OUT, { recursive: true });
const build = await get('/v2/build');
const profs = await get('/v2/professions', { ids: 'all', lang: 'en' });
const profsFr = await get('/v2/professions', { ids: 'all', lang: 'fr' });
const frName = Object.fromEntries(profsFr.map((p) => [p.id, { name: p.name, specializations: p.specializations }]));
// Compétences référencées par les professions (armes, emplacements, pistes d'entraînement) + ids globaux
const ids = new Set(await get('/v2/skills'));
profs.forEach((p) => { (p.skills || []).forEach((s) => ids.add(s.id)); Object.values(p.weapons || {}).forEach((w) => (w.skills || []).forEach((s) => ids.add(s.id))); (p.skills_by_palette || []).forEach(([, s]) => ids.add(s)); });
const allSkillIds = [...ids].sort((a, b) => a - b);
const skillsEn = await many('/v2/skills', allSkillIds, 'en');
const skillsFr = await many('/v2/skills', allSkillIds, 'fr');
// Sous-compétences (chaînes, flips, kits, transformations, ceinture d'outils) absentes de la liste globale
const extra = new Set();
Object.values(skillsEn).forEach((s) => { ['flip_skill', 'next_chain', 'prev_chain', 'toolbelt_skill'].forEach((k) => s[k] && !skillsEn[s[k]] && extra.add(s[k])); ['transform_skills', 'bundle_skills'].forEach((k) => (s[k] || []).forEach((x) => !skillsEn[x] && extra.add(x))); (s.subskills || []).forEach((x) => !skillsEn[x.id] && extra.add(x.id)); });
let round = 0;
while (extra.size && round++ < 3) {
  const list = [...extra]; extra.clear();
  Object.assign(skillsEn, await many('/v2/skills', list, 'en').catch(() => ({})));
  Object.assign(skillsFr, await many('/v2/skills', list, 'fr').catch(() => ({})));
  list.forEach((id) => { const s = skillsEn[id]; if (!s) return; ['flip_skill', 'next_chain', 'toolbelt_skill'].forEach((k) => s[k] && !skillsEn[s[k]] && extra.add(s[k])); ['transform_skills', 'bundle_skills'].forEach((k) => (s[k] || []).forEach((x) => !skillsEn[x] && extra.add(x))); });
}
const specIds = await get('/v2/specializations');
const specsEn = await many('/v2/specializations', specIds, 'en');
const specsFr = await many('/v2/specializations', specIds, 'fr');
const traitIds = [...new Set(Object.values(specsEn).flatMap((s) => [...(s.minor_traits || []), ...(s.major_traits || [])]))];
const traitsEn = await many('/v2/traits', traitIds, 'en');
const traitsFr = await many('/v2/traits', traitIds, 'fr');
const legendsEn = await get('/v2/legends', { ids: 'all' });
const statsEn = await get('/v2/itemstats', { ids: 'all', lang: 'en' });
const statsFr = await get('/v2/itemstats', { ids: 'all', lang: 'fr' });
const petsFr = await get('/v2/pets', { ids: 'all', lang: 'fr' });
const petsEn = await get('/v2/pets', { ids: 'all', lang: 'en' });

// Mécaniques accordées par une aptitude d'élite (Linceul de faucheur, vertus du Draconnier, surcharges…) : l'API ne
// marque pas leur `specialization` ; on la déduit de l'aptitude qui les accorde (champ `skills` de /v2/traits), pour que
// le Grimoire les range sous la bonne spécialisation et que les barres affichent la version de l'élite.
const eliteOf = Object.fromEntries(Object.values(specsEn).filter((s) => s.elite).map((s) => [s.id, true]));
let inferred = 0;
Object.values(traitsEn).forEach((t) => { if (!eliteOf[t.specialization]) return; (t.skills || []).forEach((x) => { const s = skillsEn[x.id]; const f = skillsFr[x.id]; if (s && !s.specialization) { s.specialization = t.specialization; s.granted_by = t.id; inferred++; } if (f && !f.specialization) { f.specialization = t.specialization; f.granted_by = t.id; } }); });
console.log('spécialisation déduite pour', inferred, 'compétences accordées par aptitude');
// Élagage : on ne garde que les compétences atteignables depuis les professions (armes, emplacements, palette),
// les légendes, les familiers, les aptitudes, et leurs compétences liées (chaînes, flips, kits, transformations…).
const keep = new Set();
profs.forEach((p) => { (p.skills || []).forEach((s) => keep.add(s.id)); Object.values(p.weapons || {}).forEach((w) => (w.skills || []).forEach((s) => keep.add(s.id))); (p.skills_by_palette || []).forEach(([, s]) => keep.add(s)); });
legendsEn.forEach((l) => { [l.swap, l.heal, l.elite, ...(l.utilities || [])].forEach((x) => x && keep.add(x)); });
petsEn.forEach((p) => (p.skills || []).forEach((s) => keep.add(s.id)));
Object.values(traitsEn).forEach((t) => (t.skills || []).forEach((s) => keep.add(s.id)));
Object.values(skillsEn).forEach((s) => { if (/^Downed_/.test(s.slot || '')) keep.add(s.id); });
const link = (s) => { const out = []; ['flip_skill', 'next_chain', 'prev_chain', 'toolbelt_skill'].forEach((k) => s[k] && out.push(s[k])); ['transform_skills', 'bundle_skills'].forEach((k) => (s[k] || []).forEach((x) => out.push(x))); (s.subskills || []).forEach((x) => out.push(x.id)); return out; };
let frontier = [...keep];
while (frontier.length) { const next = []; frontier.forEach((id) => { const s = skillsEn[id]; if (s) link(s).forEach((x) => { if (!keep.has(x)) { keep.add(x); next.push(x); } }); }); frontier = next; }
for (const id of Object.keys(skillsEn)) if (!keep.has(Number(id))) { delete skillsEn[id]; delete skillsFr[id]; }
console.log('compétences conservées', Object.keys(skillsEn).length);
const slim = (o, keys, fr) => Object.fromEntries(Object.entries(o).map(([id, s]) => [id, fr ? pick({ ...s, name: fr[id]?.name ?? s.name, description: fr[id]?.description ?? s.description, facts: fr[id]?.facts ?? s.facts, traited_facts: fr[id]?.traited_facts ?? s.traited_facts }, keys) : pick(s, keys)]));
const write = (f, o) => { fs.writeFileSync(`${OUT}/${f}`, JSON.stringify(o)); console.log(f, (fs.statSync(`${OUT}/${f}`).size / 1024).toFixed(0) + ' Ko'); };
write('meta.json', { build: build.id, at: new Date().toISOString(), skills: Object.keys(skillsEn).length, traits: traitIds.length, specializations: specIds.length });
write('professions.json', profs.map((p) => ({ ...pick(p, ['id', 'code', 'name', 'icon', 'icon_big', 'specializations', 'weapons', 'skills', 'training', 'skills_by_palette', 'flags']), name_fr: frName[p.id]?.name })));
write('specializations.json', Object.values(specsEn).map((s) => ({ ...pick(s, ['id', 'name', 'profession', 'elite', 'icon', 'background', 'minor_traits', 'major_traits', 'weapon_trait']), name_fr: specsFr[s.id]?.name })));
const withAlt = (obj, src, key) => { Object.entries(obj).forEach(([id, s]) => { if (src[id]?.name && src[id].name !== s.name) s[key] = src[id].name; }); return obj; };
write('skills-en.json', withAlt(slim(skillsEn, SKILL_KEYS), skillsFr, 'name_fr'));
write('skills-fr.json', withAlt(slim(skillsEn, SKILL_KEYS, skillsFr), skillsEn, 'name_en'));
write('traits-en.json', slim(traitsEn, TRAIT_KEYS));
write('traits-fr.json', slim(traitsEn, TRAIT_KEYS, traitsFr));
write('legends.json', legendsEn);
write('itemstats.json', statsEn.map((s) => ({ ...pick(s, ['id', 'name', 'attributes']), name_fr: statsFr.find((x) => x.id === s.id)?.name })));
write('pets.json', petsEn.map((p) => ({ ...pick(p, ['id', 'name', 'icon', 'skills']), name_fr: petsFr.find((x) => x.id === p.id)?.name, description_fr: petsFr.find((x) => x.id === p.id)?.description })));
