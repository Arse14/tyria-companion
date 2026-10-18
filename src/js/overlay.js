// v0.95.2 — l'appli de bureau est séparée de l'appli en jeu : seule l'extension Nexus s'affiche dans Guild Wars 2.
// L'ancien « mode en jeu » du bureau (v0.86 : colonne par-dessus le jeu, souris traversante, Alt+G / Alt+Shift+G ;
// v0.87 : icône posée dans la fenêtre du jeu) est retiré. Ce module ne fait plus que remettre la fenêtre de bureau
// d'aplomb : sortie de l'ancien mode et du « toujours au premier plan » chez ceux qui les avaient, et le bouton
// « Remettre la fenêtre à sa place ».

import * as state from './state.js';
import * as native from './native.js';
import { updateFrame } from './frame.js';

/** « Remettre la fenêtre à sa place » : taille et place par défaut, transparence remise à zéro. */
export async function resetWindow() {
  state.set('normalGeom', null);
  state.set('opacity', 1);
  await native.setOverlay(false, false, null).catch(() => {});
  updateFrame();
}

export function initOverlay() {
  if (!native.canOverlay) return;
  const wasOverlay = !!state.get('overlay');
  state.set('overlay', false);
  state.set('onTop', false);
  state.set('pinIcon', false);
  native.setAlwaysOnTop(false).catch(() => {});
  if (wasOverlay) native.setOverlay(false, false, state.get('normalGeom')).catch(() => {}).then(updateFrame);
}
