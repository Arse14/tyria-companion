// v0.98 — Favoris (GW1 et GW2) : une seule liste par jeu, chaque favori retient son onglet d'origine.
//
//  - Réglage « favs » : [{ k, id, n, s, i, at, … }] ; k = identifiant de l'onglet (menu), n = nom, s = précision,
//    i = icône. Le nom et l'icône sont gardés avec le favori : la page s'affiche tout de suite, même hors ligne.
//  - Les favoris qui existaient déjà restent où ils sont et sont repris par la page : succès (« achFav ») et
//    événements des Timers (« favorites », aussi utilisés par le mode compact).
//  - Une fiche affiche son étoile avec star(rec) : le clic est géré ici, pour tous les onglets.

import * as state from './state.js';
import { t } from './i18n.js';
import { esc } from './util.js';
import { toast } from './ui.js';

const known = new Map(); // favoris proposés à l'écran : « onglet|id » → fiche
const keyOf = (k, id) => `${k}|${id}`;
const all = () => state.get('favs') || [];
export const gameOf = (k) => (k.startsWith('gw1-') ? 'gw1' : 'gw2');
export const list = (game) => all().filter((f) => gameOf(f.k) === game);
export const has = (k, id) => all().some((f) => f.k === k && String(f.id) === String(id));

export function toggle(rec) {
  const on = !has(rec.k, rec.id);
  state.set('favs', on ? [{ ...rec, at: Date.now() }, ...all()] : all().filter((f) => !(f.k === rec.k && String(f.id) === String(rec.id))));
  return on;
}

// Tracé plutôt que caractère : même étoile nette dans les deux jeux, quelle que soit la police
export const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/></svg>';

/** Étoile d'une fiche. label : bouton avec texte (fiche ouverte) ; sinon étoile seule (liste). */
export function star(rec, { label = false } = {}) {
  known.set(keyOf(rec.k, rec.id), rec);
  const on = has(rec.k, rec.id);
  const tip = t(on ? 'fav.remove' : 'fav.add');
  return `<button type="button" class="fav-star ${label ? 'btn' : ''} ${on ? 'on' : ''}" data-favkey="${esc(keyOf(rec.k, rec.id))}" data-label="${label ? 1 : ''}" aria-pressed="${on}" title="${esc(tip)}">${STAR}${label ? `<span>${esc(t(on ? 'fav.in' : 'fav.add'))}</span>` : ''}</button>`;
}
function refresh(key, on) {
  document.querySelectorAll('.fav-star').forEach((b) => {
    if (b.dataset.favkey !== key) return;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.title = t(on ? 'fav.remove' : 'fav.add');
    const s = b.querySelector('span'); if (s) s.textContent = t(on ? 'fav.in' : 'fav.add');
  });
}
// En capture : l'étoile est souvent posée sur une ligne elle-même cliquable (qui ouvrirait la fiche)
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('.fav-star[data-favkey]'); if (!b) return; // la page Favoris gère elle-même ses boutons « Retirer »
  e.preventDefault(); e.stopPropagation();
  const rec = known.get(b.dataset.favkey); if (!rec) return;
  const on = toggle(rec);
  refresh(b.dataset.favkey, on);
  toast(on ? `<b>★ ${esc(rec.n)}</b><div class="small">${esc(t('fav.added'))} <a href="#/${gameOf(rec.k)}-fav">${esc(t('fav.see'))}</a></div>` : esc(t('fav.removed', { n: rec.n })));
}, true);

// Ouverture d'une fiche depuis la page Favoris : l'onglet visé lit la demande à son affichage
let pending = null;
export function goTo(k, id) { pending = { k, id }; location.hash = `#/${k}`; }
export function takeGo(k) { if (pending?.k !== k) return null; const { id } = pending; pending = null; return id; }
