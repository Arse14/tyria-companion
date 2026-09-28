// Guild Wars 1 (Reforged) — Fil d'actualité (accueil de l'onglet GW1).
import { mountNews } from './news-home.js';

export const mount = (root) => mountNews(root, 'gw1', {
  icon: 'assets/games/gw1.webp',
  title: 'Guild Wars Reforged',
  tagline: { fr: 'Notes de mise à jour du jeu, annonces d’ArenaNet et vidéos consacrées à Guild Wars Reforged.', en: 'Game update notes, ArenaNet announcements and videos about Guild Wars Reforged.' },
  note: { fr: 'Notes de mise à jour publiées par ArenaNet sur le Guild Wars Wiki officiel (en anglais, une carte par date, lisibles directement dans l’application), articles d’ArenaNet et vidéos de la chaîne « Guild Wars » qui concernent Reforged. Illustrations : fonds d’écran officiels d’ArenaNet. Vérifiées au lancement puis toutes les 30 minutes.', en: 'Update notes published by ArenaNet on the official Guild Wars Wiki (one card per date, readable in the app), ArenaNet articles and “Guild Wars” channel videos about Reforged. Artwork: official ArenaNet wallpapers. Checked at launch and every 30 minutes.' },
});
