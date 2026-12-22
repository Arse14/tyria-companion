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
  gw3Theme: 'orr', // v0.94 : palette de la section GW3 = 'orr' (Âge d'or d'Orr, vert, par défaut depuis la v0.70) | 'violet' (nuit violette d'origine)
  gw2Fx: true, // v0.43 : animations du fond GW2 (dérive, brume, rayons, oiseaux, particules)
  sobre: false, // v0.92 : thème sobre pour PC peu puissants (couleurs unies, sans flou, image ni animation)
  gw1Snow: true, // v0.32 : particules d'ambiance GW1 (neige, pétales, sable… selon le thème)
  onTop: false,
  updateMode: 'auto',     // v0.97 — mise à jour au lancement : 'auto' | 'ask' | 'off' (updater.js)
  updateSkip: '',         // v0.97 — version ignorée (« Ignorer cette version »)
  lastVersion: '',        // v0.97.2 — version du dernier lancement (fenêtre « Quoi de neuf », whatsnew.js)
  opacity: 1,
  shortcut: 'Alt+G',
  // v0.86 — mode en jeu (fenêtre par-dessus GW2)
  overlay: false,
  overlayGeom: null,     // [x, y, largeur, hauteur] en pixels physiques, retenus d'une fois sur l'autre
  normalGeom: null,
  passShortcut: 'Alt+Shift+G',
  pinIcon: false,         // v0.87 : icône dans la fenêtre de GW2 (Windows) ; v0.95.2 : désactivée par défaut, l'entrée en jeu est l'extension Nexus
  pinOff0952: false,      // v0.95.2 : icône désactivée une fois pour tous (voir plus bas)
  pinOffset: [340, 4],   // décalage (pixels logiques) depuis le coin haut-gauche de la zone de jeu
  // v0.88 — compteur DPS (arcdps, Windows)
  arcDir: '',             // dossier de Guild Wars 2 (trouvé automatiquement ou choisi)
  arcLaunchOnStart: false, // au lancement de l'appli : mettre arcdps à jour puis lancer GW2
  arcAutoUpdate: true,    // mettre arcdps à jour avant chaque lancement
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
// v0.95.2 — l'appli de bureau reste une appli de bureau : son icône posée dans le jeu doublait celle de l'extension
// Nexus. Coupée une fois chez tout le monde ; on peut la rallumer dans Réglages → Mode en jeu.
if (!settings.pinOff0952) {
  settings.pinIcon = false;
  settings.pinOff0952 = true;
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* stockage indisponible */ }
}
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
  if (!SHARED_SKIP.has(k)) scheduleShare();
}

// ---------------------------------------------------------------- v0.92.1 — réglages partagés bureau ↔ jeu
// L'appli de bureau (Tauri) et la version en jeu (extension Nexus, programme compagnon) ont chacune leur
// stockage : sans ceci, thème, favoris, alertes… étaient à refaire en jeu. Un fichier commun
// (%LOCALAPPDATA%\TyriaCompanion\shared\settings.json : { at, s }) est écrit après chaque réglage et relu au
// lancement, au retour au premier plan et toutes les 20 s : la version la plus récente l'emporte.
// Les réglages propres à une fenêtre ou à un PC (géométrie, raccourcis, dossier du jeu…) restent locaux.
const SHARED_SKIP = new Set(['compact', 'overlay', 'overlayGeom', 'normalGeom', 'onTop', 'opacity', 'shortcut', 'passShortcut', 'pinIcon', 'pinOff0952', 'pinOffset', 'arcDir', 'arcLaunchOnStart', 'arcAutoUpdate', 'arcArgs', 'legOpenCard', 'updateMode', 'updateSkip', 'lastVersion']);
const SHARED_AT = 'tc.settings.sharedAt';
let sharedAt = 0;
try { sharedAt = Number(localStorage.getItem(SHARED_AT)) || 0; } catch { /* ignore */ }
let shareTimer = 0;
let nativeP = null;
const nat = () => (nativeP ||= import('./native.js'));

function scheduleShare() {
  clearTimeout(shareTimer);
  shareTimer = setTimeout(async () => {
    const n = await nat();
    const out = {};
    Object.entries(settings).forEach(([k, v]) => { if (!SHARED_SKIP.has(k)) out[k] = v; });
    sharedAt = Date.now();
    try { localStorage.setItem(SHARED_AT, String(sharedAt)); } catch { /* ignore */ }
    await n.writeSharedSettings(JSON.stringify({ at: sharedAt, s: out }));
  }, 800);
}

/** Relit le fichier commun ; applique ses réglages s'ils sont plus récents que les nôtres. Renvoie true si appliqués. */
export async function pullShared(notify = true) {
  const n = await nat();
  const raw = await n.readSharedSettings();
  if (!raw) return false;
  let d; try { d = JSON.parse(raw); } catch { return false; }
  if (!d || typeof d.at !== 'number' || !d.s || d.at <= sharedAt) return false;
  let changed = false;
  Object.entries(d.s).forEach(([k, v]) => {
    if (SHARED_SKIP.has(k)) return;
    const j = jsonOf(v);
    if (j === savedJson.get(k)) return;
    savedJson.set(k, j); settings[k] = v; changed = true;
  });
  sharedAt = d.at;
  try { localStorage.setItem(SHARED_AT, String(sharedAt)); localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* ignore */ }
  if (changed && notify) listeners.forEach((fn) => fn('*'));
  return changed;
}

/** Au lancement (avant le premier affichage) : reprise des réglages communs, puis veille. */
export async function initShared() {
  try { await pullShared(false); } catch { /* ignore */ }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pullShared().catch(() => {}); });
  setInterval(() => { if (!document.hidden) pullShared().catch(() => {}); }, 20000);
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
  scheduleShare();
}
