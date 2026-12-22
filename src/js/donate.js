// v0.97 — don volontaire, proposé seulement dans les Réglages (demande d'ArseniK, 22/12/2026).
//
// Le don ne donne aucun avantage et ne débloque rien : l'appli reste entière et gratuite pour tout le monde.
// Il se fait sur la page de don, dans le navigateur ; l'appli ne voit ni le paiement ni l'identité du donateur.
// Rien en jeu : un lien externe n'y a pas sa place, et l'extension Nexus reste à l'écart de toute question d'argent.

import * as native from './native.js';
import { tr } from './i18n.js';
import { esc } from './util.js';

/** Adresse de la page de don (https). Vide = la carte n'apparaît pas. */
export const DONATE_URL = 'https://fr.tipeee.com/tyria-companion';

const L = (fr, en) => tr({ fr, en });
const url = () => window.__TC_DONATE_DEMO__ || DONATE_URL; // aperçu dans un navigateur (captures)

export function settingsCardHtml() {
  if (native.inGame || !/^https:\/\//.test(url())) return '';
  const host = new URL(url()).hostname.replace(/^www\./, '');
  return `<div class="card stack don-card" id="st-don">
    <h2><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.7-9.7-9.2C.7 8.3 2.6 4.5 6.3 4.5c2.300 0 4 1.2 5.7 3.3 1.700-2.100 3.4-3.3 5.7-3.3 3.700 0 5.600 3.800 4 7.300C19.500 16.300 12 21 12 21z"/></svg>${esc(L('Soutenir l’appli', 'Support the app'))}</h2>
    <p class="small">${esc(L('L’appli est gratuite et le restera. Un don, du montant de votre choix, aide à continuer son développement.', 'The app is free and will stay free. A donation, of any amount you like, helps keep it going.'))}</p>
    <div class="row"><button class="btn primary" id="st-dongo">${esc(L('Faire un don', 'Make a donation'))}</button></div>
    <p class="small muted">${esc(L(`Le paiement se fait dans le navigateur, sur ${host}. Un don ne débloque rien dans l’appli : toutes les fonctions sont déjà ouvertes à tous.`, `Payment takes place in your browser, on ${host}. A donation unlocks nothing in the app: every feature is already open to everyone.`))}</p>
  </div>`;
}

export function bindSettingsCard(root) {
  root.querySelector('#st-dongo')?.addEventListener('click', () => native.openUrl(url()));
}
