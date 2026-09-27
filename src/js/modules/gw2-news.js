// Guild Wars 2 — Fil d'actualité (accueil de l'onglet GW2).
import { mountNews } from './news-home.js';

export const mount = (root) => mountNews(root, 'gw2', {
  icon: 'assets/games/gw2.webp',
  title: 'Guild Wars 2',
  tagline: { fr: 'Toute l’actualité de la Tyrie : annonces d’ArenaNet, notes de mise à jour et vidéos officielles.', en: 'All the news from Tyria: ArenaNet announcements, update notes and official videos.' },
  note: { fr: 'Actualités lues sur guildwars2.com, le forum officiel (notes de mise à jour, en anglais) et la chaîne YouTube « Guild Wars », vérifiées au lancement puis toutes les 30 minutes.', en: 'News from guildwars2.com, the official forum (update notes) and the “Guild Wars” YouTube channel, checked at launch and every 30 minutes.' },
});
