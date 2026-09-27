// Référentiel interne des instabilités fractales (END-02) — NON fourni par l'API.
//
// La rotation des instabilités est fixe mais longue (un cycle annuel). Pour l'activer, remplir
// ROTATION avec : { "<jour de l'année 0-365>": { "<niveau 1-100>": ["Nom 1", "Nom 2", ...] } }
// à partir d'une source communautaire fiable. Tant que ROTATION est vide, l'application affiche
// les fractales du jour (fournies par l'API) sans les instabilités.

export const ROTATION = {};

export function instabilitiesFor(level, date = new Date()) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const day = Math.floor((date.getTime() - start) / 86400000);
  return ROTATION[day]?.[level] || null;
}

export const hasRotation = () => Object.keys(ROTATION).length > 0;
