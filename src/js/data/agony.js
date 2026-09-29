// v0.35 (EVO-04) — Résistance à l'agonie recommandée par niveau de fractale.
// Source : Guild Wars 2 Wiki, page « Agony » (modèle « Max useful AR ») : plus petite AR qui ramène l'agonie
// à 1 % de santé par seconde et par cumul. Formule : ceil(((niveau × 0,02136) − 0,33 − 0,01) / 0,012).
// Pas d'agonie sous le niveau 20. Écart connu du jeu : ±1 AR.
export const AGONY_START = 20;
export const MAX_SCALE = 100;

/** AR recommandée pour un niveau de fractale (0 sous le niveau 20). */
export function arFor(scale) {
  if (scale < AGONY_START) return 0;
  // arrondi à 1e-9 près pour éviter les erreurs de virgule flottante avant le plafond
  return Math.ceil(Math.round((((scale * 0.02136) - 0.33 - 0.01) / 0.012) * 1e9) / 1e9);
}

/** Table complète { scale, ar, tier } de 1 à 100. */
export const AGONY_TABLE = Array.from({ length: MAX_SCALE }, (_, i) => {
  const scale = i + 1;
  return { scale, ar: arFor(scale), tier: Math.ceil(scale / 25) };
});

/** Niveau maximal accessible sans pénalité avec une AR donnée, et AR manquante pour le niveau suivant et pour le niveau 100. */
export function reach(ar) {
  let max = AGONY_START - 1;
  for (const r of AGONY_TABLE) if (r.scale >= AGONY_START && r.ar <= ar) max = r.scale;
  const next = max < MAX_SCALE ? AGONY_TABLE[max] : null; // niveau max + 1
  return {
    max,
    next: next ? { scale: next.scale, missing: Math.max(0, next.ar - ar) } : null,
    to100: Math.max(0, arFor(MAX_SCALE) - ar),
    edge: next ? next.ar - ar === 1 : false, // à 1 AR près : tolérance du jeu
  };
}

// Harmonisation des Brumes (Mist Attunement) : bonus de compte en fractales, non fourni par l'API.
export const MIST_ATTUNEMENT = [0, 5, 10, 15, 25];
