// v0.57 — Retour arrière sur téléphone / pliable (pas de bouton « précédent » de navigateur dans l'application).
// - Pages : l'historique des adresses (#/…) suffit ; on tient une pile pour savoir s'il existe une page précédente.
// - Sous-vues d'une page (fiche d'objet, détail d'un succès, guide d'un boss…) : chaque ouverture ajoute une entrée
//   d'historique sans changer l'adresse ; « retour » (bouton ‹ de l'en-tête ou geste retour d'Android) la referme.
// Un module appelle openSub(clé, fermer) à l'ouverture, closeSub(clé) quand l'utilisateur ferme lui-même la sous-vue.

const subs = []; // { key, close, hash }
const pages = [];
let ignorePop = 0;
let closing = false;
const listeners = new Set();
const notify = () => listeners.forEach((f) => f(canGoBack()));

export const canGoBack = () => subs.length > 0 || pages.length > 1;
/** v0.92 — nombre de sous-vues ouvertes (Échap dans le jeu). */
export const subCount = () => subs.length;
export function onBackChange(f) { listeners.add(f); f(canGoBack()); }

/** Une sous-vue s'ouvre (ou change de contenu sous la même clé : pas de nouvelle entrée). */
export function openSub(key, close) {
  const top = subs[subs.length - 1];
  if (top && top.key === key) { top.close = close; return; }
  subs.push({ key, close, hash: location.hash });
  history.pushState({ tcSub: key }, '');
  notify();
}
/** L'utilisateur referme lui-même la sous-vue (✕, nouveau clic…) : on retire son entrée d'historique. */
export function closeSub(key) {
  if (closing) return;
  const i = subs.map((s) => s.key).lastIndexOf(key);
  if (i < 0) return;
  const n = subs.length - i;
  subs.splice(i);
  ignorePop += 1;
  history.go(-n);
  notify();
}
/** Appelé à chaque changement de page. */
export function onRoute() {
  const h = location.hash || '#/';
  subs.length = 0;
  if (pages.length > 1 && pages[pages.length - 2] === h) pages.pop();
  else if (pages[pages.length - 1] !== h) pages.push(h);
  notify();
}
export function back() { if (canGoBack()) history.back(); }

window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop -= 1; return; }
  const top = subs[subs.length - 1];
  if (top && (location.hash || '#/') === (top.hash || '#/')) {
    subs.pop();
    closing = true;
    try { top.close(); } catch (e) { console.error(e); } finally { closing = false; }
    notify();
  }
});
