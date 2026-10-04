// Vérifie que chaque guide de src/js/data/eg-guides.js respecte le gabarit (CDCF End-Game v2.0, § 7.2).
// Usage : node tools/check-guides.mjs   (code de sortie 1 si un guide est incomplet)
import { GUIDES2 } from '../src/js/data/eg-guides.js';
import { validateGuide } from '../src/js/gw2/eg-schema.js';

let errors = [];
Object.entries(GUIDES2).forEach(([id, g]) => { errors = errors.concat(validateGuide(g, id)); });
const n = Object.keys(GUIDES2).length;
if (errors.length) { console.error(`${errors.length} manquement(s) sur ${n} guide(s) :\n- ${errors.join('\n- ')}`); process.exit(1); }
const mechs = Object.values(GUIDES2).reduce((a, g) => a + Object.keys(g.mechanics || {}).length, 0);
console.log(`OK — ${n} guide(s) complets, ${mechs} mécaniques illustrées.`);
