// Guild Wars 1 (Reforged) — Fil d'actualité (accueil de l'onglet GW1).
import { mountNews } from './news-home.js';

export const mount = (root) => mountNews(root, 'gw1', {
  icon: 'assets/games/gw1.webp',
  title: 'Guild Wars Reforged',
  tagline: { fr: 'Mises à jour du jeu, annonces d’ArenaNet et vidéos consacrées à Guild Wars Reforged.', en: 'Game updates, ArenaNet announcements and videos about Guild Wars Reforged.' },
  note: { fr: 'Mises à jour publiées sur Steam par l’équipe de Guild Wars Reforged (en anglais), articles d’ArenaNet et vidéos de la chaîne « Guild Wars » qui concernent Reforged. Vérifiées au lancement puis toutes les 30 minutes.', en: 'Updates posted on Steam by the Guild Wars Reforged team, ArenaNet articles and “Guild Wars” channel videos about Reforged. Checked at launch and every 30 minutes.' },
});
