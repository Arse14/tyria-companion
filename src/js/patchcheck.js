// Vérification des mises à jour du jeu au lancement : numéro de build de GW2 (/v2/build) et
// base des modificateurs d'aptitudes publiée sur le dépôt (mise à jour après chaque note de patch).

import * as api from './api.js';
import * as state from './state.js';
import { t } from './i18n.js';
import { esc } from './util.js';
import { toast } from './ui.js';
import { storeRemoteModifiers, loadModifiers } from './statcalc.js';

const REPO_RAW = 'https://raw.githubusercontent.com/quentinleduc1-netizen/tyria-companion/main/src/assets/gw2/';

export async function checkGameUpdate() {
  try {
    const res = await fetch('https://api.guildwars2.com/v2/build', { cache: 'no-store' });
    const { id } = await res.json();
    const prev = state.get('gameBuild');
    if (id && prev && id !== prev) {
      // Nouveau patch : les données publiques (compétences, aptitudes, objets…) antérieures sont périmées.
      // v0.92 — on ne vide plus le cache : api.get/getMany servent l'ancienne valeur puis la rafraîchissent
      // (données de référence) ou la re-téléchargent, selon la durée de validité.
      state.set('pubEpoch', Date.now());
      toast(`<b>${esc(t('patch.detected', { id }))}</b><br>${esc(t('patch.refreshed'))}`, 'info', 8000);
    }
    if (id) { state.set('gameBuild', id); state.set('gameBuildAt', Date.now()); }
  } catch { /* hors ligne : on garde les données en cache */ }
  try {
    const local = await loadModifiers();
    const remote = await (await fetch(`${REPO_RAW}trait-modifiers.json`, { cache: 'no-store' })).json();
    if (remote?.version && remote.version > local.version && remote.traits) {
      storeRemoteModifiers(remote);
      toast(esc(t('patch.modsUpdated', { v: new Date(remote.version).toLocaleDateString() })), 'info', 6000);
    }
  } catch { /* dépôt injoignable */ }
}
