// Réglages et préférences de l'utilisateur (non sensibles) — stockés localement.
// La clé API n'est PAS stockée ici : voir native.js (coffre du système).

const KEY = 'tc.settings.v1';

const DEFAULTS = {
  lang: (navigator.language || 'fr').startsWith('fr') ? 'fr' : 'en',
  theme: 'dark',
  // Timers
  timersView: 'timeline',
  tlSpan: 2,
  tlDayNight: true,
  tlCollapsed: [],
  hiddenExt: [],
  cats: ['boss', 'hardcore', 'meta', 'other'],
  favorites: [],
  alerts: [],            // ids d'événements avec alerte
  alertMinutes: 5,       // 5, 10 ou 15 (TIM-08)
  alertSound: true,
  alertVolume: 0.5,
  alertNotify: true,
  // Affichage (AFF)
  compact: false,
  fx: true, // v0.30 : effets « aquarelle » (bords peints, lavis) de la section Guild Wars 2
  gw1Theme: 'eotn', // v0.33 : 'tyrie' | 'cantha' | 'elona' | 'eotn' (par défaut) — comme le lanceur ; 'ascalon' (v0.31–0.32) = 'tyrie'
  gw2Theme: 'castora', // v0.43 : fond animé GW2 = « Character Selection Background » du jeu (castora par défaut, comme le jeu) | 'random' | 'aquarelle'
  gw2Fx: true, // v0.43 : animations du fond GW2 (dérive, brume, rayons, oiseaux, particules)
  sobre: false, // v0.92 : thème sobre pour PC peu puissants (couleurs unies, sans flou, image ni animation)
  gw1Snow: true, // v0.32 : particules d'ambiance GW1 (neige, pétales, sable… selon le thème)
  onTop: false,
  opacity: 1,
  shortcut: 'Alt+G',
  // v0.86 — mode en jeu (fenêtre par-dessus GW2)
  overlay: false,
  overlayGeom: null,     // [x, y, largeur, hauteur] en pixels physiques, retenus d'une fois sur l'autre
  normalGeom: null,
  passShortcut: 'Alt+Shift+G',
  pinIcon: true,          // v0.87 : icône dans la fenêtre de GW2 (Windows)
  pinOffset: [340, 4],   // décalage (pixels logiques) depuis le coin haut-gauche de la zone de jeu
  // v0.88 — compteur DPS (arcdps, Windows)
  arcDir: '',             // dossier de Guild Wars 2 (trouvé automatiquement ou choisi)
  arcLaunchOnStart: false, // au lancement de l'appli : mettre arcdps à jour puis lancer GW2
  arcAutoUpdate: true,    // mettre arcdps à jour avant chaque lancement
  chatInsert: true,       // v0.90.2 — dans le jeu : code copié placé dans la discussion
  igOpacity: 1,           // v0.92 — dans le jeu : opacité de la fenêtre (0,2 à 1)
  arcArgs: '',            // arguments de lancement de GW2 (ex. -autologin)
  // Carte
  mapLayers: { waypoint: true, landmark: true, vista: true, task: true, skill: true, mastery: true },
  // Armurerie
  priceMode: 'sell',     // 'sell' = achat immédiat, 'buy' = ordre d'achat
  useInventory: true,
  // Endgame
  agonyTarget: 150,
  strikes: { resetAt: 0, done: [] },
};

let settings = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULTS);
    return { ...structuredClone(DEFAULTS), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

export function get(k) { return settings[k]; }
export function all() { return settings; }

// v0.92 — empreinte JSON de chaque clé au chargement puis à chaque écriture : set() n'écrit rien (ni ne prévient
// les abonnés) si la valeur ne change pas. On compare à cette empreinte et non à settings[k], car un objet
// peut avoir été modifié sur place avant l'appel à set().
const jsonOf = (v) => { try { return JSON.stringify(v); } catch { return null; } };
const savedJson = new Map(Object.entries(settings).map(([k, v]) => [k, jsonOf(v)]));

export function set(k, v) {
  const j = jsonOf(v);
  if (j !== null && j === savedJson.get(k)) { settings[k] = v; return; }
  savedJson.set(k, j);
  settings[k] = v;
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* stockage indisponible */ }
  listeners.forEach((fn) => fn(k, v));
}

export function toggleInList(k, value) {
  const list = new Set(settings[k] || []);
  list.has(value) ? list.delete(value) : list.add(value);
  set(k, [...list]);
  return list.has(value);
}

export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function resetAll() {
  settings = structuredClone(DEFAULTS);
  savedJson.clear(); Object.entries(settings).forEach(([k, v]) => savedJson.set(k, jsonOf(v)));
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  listeners.forEach((fn) => fn('*'));
}
