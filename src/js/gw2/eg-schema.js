// Validateur du gabarit de guide (CDCF End-Game v2.0, § 7.2) — sans dépendance au DOM, utilisable par tools/check-guides.mjs.
import { ROLES2 } from '../data/eg-roles.js';

// ---------------------------------------------------------------- validateur
/** Retourne la liste des manquements au gabarit (vide = guide complet). */
export function validateGuide(g, id = '') {
  const errs = [];
  const p = (m) => errs.push(`${id}: ${m}`);
  if (!g.name) p('nom manquant');
  if (!g.attrs) p('encadré d’attributs manquant');
  // Hardstuck est la source de référence ; faute de guide Hardstuck (Guerre froide, Clairière du Gardien…), le wiki suffit.
  if (!g.links?.hardstuck && !g.links?.wiki) p('lien Hardstuck (ou wiki) manquant');
  if (!g.rev) p('date de révision manquante');
  if (!g.prereq?.gear) p('prérequis : équipement minimal manquant');
  if (!g.comp?.variants?.length) p('composition manquante');
  (g.comp?.variants || []).forEach((v) => v.roles.forEach((r) => {
    if (!ROLES2[r.role]) p(`rôle inconnu « ${r.role} »`);
    if (ROLES2[r.role]?.group === 'core' && !(r.builds?.length)) p(`rôle ${r.role} sans build lié`);
  }));
  const mechs = g.mechanics || {};
  Object.entries(mechs).forEach(([k, m]) => {
    if (!m.name) p(`mécanique ${k} sans nom`);
    if (!m.diagram && !m.clip) p(`mécanique ${k} sans illustration`);
    if (!m.todo) p(`mécanique ${k} sans consigne « Que faire »`);
  });
  (g.phases || []).forEach((ph, i) => {
    if (!Array.isArray(ph.hp) || ph.hp.length !== 2) p(`phase ${i + 1} sans plage de PV`);
    (ph.mechanics || []).forEach((mk) => { if (!mechs[mk]) p(`phase ${i + 1} : mécanique « ${mk} » inconnue`); });
  });
  (g.base || []).forEach((mk) => { if (!mechs[mk]) p(`mécanique de base « ${mk} » inconnue`); });
  return errs;
}

