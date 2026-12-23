// Point d'entrée : navigation, horloge, statut de la clé API, mode compact, thème.

import * as state from './state.js';
import * as native from './native.js';
import { session, init as initSession, onSession } from './session.js';
import { t, setLang } from './i18n.js';
import { $, esc, pad } from './util.js';
import { toast } from './ui.js';
import { startAlertEngine, renderCompact } from './modules/timers.js';
import { startAlertWatch as startTradeAlerts } from './gw1/trade.js';
import { startWatch as startGw3Watch, getFeed as gw3Feed, unread as gw3Unread, markRead as gw3MarkRead } from './gw3/feed.js';
import { news } from './news.js';
import * as snow from './snow.js';
import * as gw1Themes from './gw1-themes.js';
import * as gw2Themes from './gw2-themes.js';
import * as gw3Themes from './gw3-themes.js'; // v0.94 : palette GW3 au choix (Âge d'or d'Orr / nuit violette)
import * as navBack from './nav-back.js';
import { checkGameUpdate } from './patchcheck.js';
import { checkOnLaunch as checkAppUpdate } from './updater.js';
import { showIfUpdated as showWhatsNew } from './whatsnew.js';
import { installFeedback } from './feedback.js';
import { initOverlay } from './overlay.js';
import { initFrame, updateFrame } from './frame.js';
import './bus-reader.js'; // liens entre pages du Bus Magique intégrées, lus dans l'appli
import { close as closeZoom } from './zoom.js'; // v0.92 : images des guides agrandissables
import './ext-links.js'; // v0.92.1 : liens externes des guides (fiche d'objet dans l'appli, jamais de navigation hors de l'appli)
import { initArc } from './arcdps.js';

// Icônes (trait fin)
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  'gw1-fav': svg('<path fill="currentColor" d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/>'),
  'gw2-fav': svg('<path fill="currentColor" d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/>'),
  'gw2-start': svg('<circle cx="12" cy="12" r="9"/><path d="m15 9-2 6-4 2 2-6z"/>'),
  'gw2-grimoire': svg('<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v16H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v4H6.5A2.5 2.5 0 0 1 4 20.5z"/><path d="M9 7h7M9 11h7"/>'),
  timers: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6M12 2v3"/>'),
  map: svg('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  armory: svg('<path d="M14.5 3.5l6 0 0 6-10 10-3-3z"/><path d="M5 15l4 4M3 21l3-3M15 5l4 4"/>'),
  account: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  inventory: svg('<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M9 13l2 2 4-4"/>'),
  'gw1-endgame': svg('<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  'gw1-afterlife': svg('<path d="M12 3a9 9 0 1 0 9 9"/><path d="M21 3 12 12"/><circle cx="12" cy="12" r="3"/>'),
  'gw1-start': svg('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>'),
  'wizards-vault': svg('<path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.6-.8z"/>'),
  endgame: svg('<path d="M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4a3 3 0 003 4M17 6h3a3 3 0 01-3 4M12 14v4M8 21h8M9 18h6"/>'),
  masteries: svg('<path d="M12 2l2.2 5.3 5.8.5-4.4 3.8 1.3 5.6L12 14.3 7.1 17.2l1.3-5.6L4 7.8l5.8-.5z"/><path d="M8 21h8"/>'),
  builds: svg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8v8M8 12h8"/>'),
  'gw1-skills': svg('<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M9 7h6M9 11h6"/>'),
  'gw1-builds': svg('<rect x="3" y="8" width="4" height="8" rx="1"/><rect x="10" y="8" width="4" height="8" rx="1"/><rect x="17" y="8" width="4" height="8" rx="1"/><path d="M3 4h18M3 20h18"/>'),
  'gw1-heroes': svg('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c.8-3.5 3.2-5.5 6-5.5s5.2 2 6 5.5M15 15c2.8 0 4.6 1.6 5.5 4.5"/>'),
  'gw1-map': svg('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  'gw1-titles': svg('<path d="M6 3h12v4a6 6 0 01-12 0z"/><path d="M12 13v4M8 21h8M9 17h6"/>'),
  'gw1-hom': svg('<path d="M3 21h18M5 21V10M19 21V10M9 21v-7M15 21v-7M2 10l10-6 10 6z"/>'),
  'gw2-news': svg('<path d="M4 5h13v14H6a2 2 0 01-2-2z"/><path d="M17 9h3v8a2 2 0 01-2 2M8 9h5M8 13h5"/>'),
  'gw1-news': svg('<path d="M4 5h13v14H6a2 2 0 01-2-2z"/><path d="M17 9h3v8a2 2 0 01-2 2M8 9h5M8 13h5"/>'),
  crafting: svg('<path d="M14 6l4 4-9 9H5v-4z"/><path d="M13 7l4 4M16 3l5 5-2 2-5-5z"/>'),
  achievements: svg('<circle cx="12" cy="9" r="6"/><path d="M9 14l-2 8 5-3 5 3-2-8"/><path d="M10 9l1.5 1.5L14.5 7.5"/>'),
  mounts: svg('<path d="M4 17c1-4 3-6 6-6h4l3-4 3 1-2 4v3a3 3 0 01-3 3"/><path d="M7 11l-2-3M9 17v3M16 17v3M4 17h3"/>'),
  trading: svg('<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/><path d="M4 9l6-4 6 7 5-5"/>'),
  'gw3-home': svg('<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  'gw3-news': svg('<path d="M5 4h11v16H5z"/><path d="M16 8h3v10a2 2 0 01-2 2M8 8h5M8 12h5M8 16h3"/>'),
  'gw3-videos': svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>'),
  'gw3-ages': svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.5 6.5c4 3 9 3 13 0M5.5 17.5c4-3 9-3 13 0"/>'),
  'gw3-legacy': svg('<path d="M4 20h16M6 20V9l6-5 6 5v11"/><path d="M10 20v-5h4v5"/>'),
  'gw3-known': svg('<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/><path d="M20.5 18.5L23 21"/>'),
  'gw3-sites': svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>'),
  'gw3-species': svg('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20a6 6 0 0112 0M14 20a4 4 0 017 0"/>'),
  'gw3-lore': svg('<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M9 7h6"/>'),
  'gw3-gallery': svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-6-6-8 9"/>'),
  'gw1-trade': svg('<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
  settings: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
};

// Icônes officielles GW2 (API /v2/files, succès, montures, maîtrises — © ArenaNet) ; le tracé SVG sert de secours hors ligne.
const R = 'https://render.guildwars2.com/file/';
// v0.55 — Réglages : roue crantée « Options » de la barre de menu de GW2 (GW2 Wiki, Options_Menu_Bar_icon.png), dans les trois jeux
const SETTINGS_ICON = 'https://wiki.guildwars2.com/images/7/7e/Options_Menu_Bar_icon.png';
const OFFICIAL = {
  'gw2-news': 'assets/games/gw2.webp',
  timers: `${R}1273C427032320DDDB63062C140E72DCB0D9B411/502087.png`,
  map: `${R}32633AF8ADEA696A1EF56D3AE32D617B10D3AC57/157353.png`,
  armory: `${R}0A294B967DFAF499263F0EE76163566543EEC470/866143.png`,
  achievements: `${R}E00460A2CAD85D47406EAB4213D1010B3E80C9B0/42675.png`,
  mounts: `${R}2F4AAA52F573C5425BFCD7525FB70C9E6DCAD791/1766903.png`,
  masteries: `${R}7372DCB5085D75F672B50CB8F3577373B8F90468/1228654.png`,
  endgame: `${R}5866630DA52DCB5C423FB81ECF69FD071611E36B/1128644.png`,
  'wizards-vault': `${R}1856A01E331452E4C14E4C9CF4F818E3FAEF9B79/3124964.png`,
  crafting: `${R}AEEF1CF774EE0D5917D5E1CF3AAC269FEE5EC03A/102460.png`,
  trading: `${R}1608A16AF9B0EEE466699380AA30F54A36A0EEDA/102496.png`,
  account: `${R}B497533A51E879284D029DD10A2CDE23D04F6A4D/102494.png`,
  inventory: `${R}80E36806385691D4C0910817EF2A6C2006AEE353/61755.png`,
  builds: `${R}0BA90BAA02D468ABF8CB9FD90AEB4DFCC1F1D43A/102363.png`,
  'gw2-grimoire': `${R}2710AF269B38A4A365089BC7B3C9389B354DE59D/1770472.png`, // Tome de justice (Incendiaire)
  'gw2-start': `${R}20CFC14967E67F7A3FD4A4B8722B4CF5B8565E11/102836.png`, // Rapidité
  settings: SETTINGS_ICON,
};
// Guild Wars 1 : icônes du Guild Wars Wiki officiel (© ArenaNet), embarquées dans assets/gw1/nav
const OFFICIAL_GW1 = {
  'gw1-news': 'assets/games/gw1.webp',
  'gw1-skills': 'assets/gw1/nav/skills.webp',
  'gw1-builds': 'assets/gw1/skills/3.webp', // Sceau de capture
  'gw1-heroes': 'assets/gw1/nav/heroes.webp',
  'gw1-map': 'assets/gw1/nav/map.webp',
  'gw1-endgame': 'assets/gw1/nav/endgame.webp', // Bouclier tourmenté
  'gw1-start': 'assets/gw1/nav/start.webp',
  'gw1-afterlife': 'assets/gw1/skills/910.webp', // Faille spirituelle (Spirit Rift) : la Faille, au cœur des Brumes
  'gw1-titles': 'assets/gw1/nav/titles.webp',
  'gw1-hom': 'assets/gw1/nav/hom.webp',
  'gw1-trade': 'assets/gw1/nav/trade.webp',
  settings: SETTINGS_ICON,
};
// Guild Wars 3 : pas encore d'icônes d'interface officielles → vignettes recadrées dans les illustrations de guildwars3.com (© ArenaNet)
const OFFICIAL_GW3 = {
  'gw3-home': 'assets/games/gw3.webp',
  'gw3-news': 'assets/gw3/nav/news.webp',
  'gw3-videos': 'assets/gw3/nav/videos.webp',
  'gw3-known': 'assets/gw3/nav/known.webp', // aventuriers face à l'horizon (illustration de l'annonce)
  'gw3-ages': 'assets/gw3/nav/ages.webp', // Zhaitan (concept art), le dragon né d'Orr
  'gw3-legacy': 'assets/gw3/nav/legacy.webp', // le marché de Warden's Watch
  'gw3-species': 'assets/gw3/nav/species.webp',
  'gw3-lore': 'assets/gw3/nav/lore.webp',
  'gw3-gallery': 'assets/gw3/nav/gallery.webp',
  'gw3-sites': 'assets/gw3/nav/sites.webp',
  settings: SETTINGS_ICON,
};
const officialIcon = (id) => ({ gw2: OFFICIAL, gw1: OFFICIAL_GW1, gw3: OFFICIAL_GW3 }[currentGame] || {})[id];

// Pastilles de nouveautés GW3 (éléments non lus du fil)
function gw3Counts() {
  const un = gw3Unread(); const items = (gw3Feed().items || []).filter((i) => un.has(i.id));
  return { 'gw3-home': items.length, 'gw3-news': items.filter((i) => i.kind !== 'video').length, 'gw3-videos': items.filter((i) => i.kind === 'video').length };
}
function renderBadges() {
  if (currentGame !== 'gw3') return;
  const c = gw3Counts();
  document.querySelectorAll('#nav a[data-id]').forEach((a) => {
    const n = c[a.dataset.id] || 0; let b = a.querySelector('.nav-badge');
    if (!n) { b?.remove(); return; }
    if (!b) { b = document.createElement('span'); b.className = 'nav-badge'; a.appendChild(b); }
    b.textContent = n > 99 ? '99+' : String(n);
  });
}
const navIcon = (id) => (officialIcon(id)
  ? `<span class="ico hex official"><img src="${officialIcon(id)}" alt="" data-fallback="${id}" draggable="false"></span>`
  : `<span class="ico hex">${ICONS[id] || ''}</span>`);
// Image indisponible (hors ligne…) : on revient au tracé SVG
function wireNavIcons(root) {
  root.querySelectorAll('img[data-fallback]').forEach((img) => img.addEventListener('error', () => {
    const ico = img.parentElement; ico.classList.remove('official'); ico.innerHTML = ICONS[img.dataset.fallback] || '';
  }, { once: true }));
}

// Modules par jeu. « soon » : prévu au cahier des charges (lot à venir), affiché grisé.
const MODULES = [
  // v0.53 — même squelette de menu pour GW2 et GW1 : Actualités · Personnage · Exploration · Progression · Commerce
  // v0.98 — Favoris, en tête du menu de chaque jeu, rangés par onglet d'origine
  { id: 'gw2-fav', games: ['gw2'], load: () => favPage('gw2') },
  // v0.64 — CDCF Bien débuter & Grimoire v2.0 (lot 2) : porte d'entrée des nouveaux joueurs, en tête de la section GW2
  { id: 'gw2-start', grp: 'news', games: ['gw2'], load: () => import('./modules/gw2-start.js') },
  { id: 'gw2-news', grp: 'news', games: ['gw2'], load: () => import('./modules/gw2-news.js') },
  { id: 'timers', grp: 'news', games: ['gw2'], load: () => import('./modules/timers.js') },
  { id: 'account', grp: 'char', games: ['gw2'], load: () => import('./modules/account.js') },
  // v0.99 — Tri d'inventaire : que faire de chaque objet (conseil seulement)
  { id: 'inventory', grp: 'char', games: ['gw2'], load: () => import('./modules/inventory-sort.js') },
  { id: 'builds', grp: 'char', games: ['gw2'], load: () => import('./modules/builds.js') },
  // v0.63 — CDCF Bien débuter & Grimoire v2.0 (lot 1) : encyclopédie des compétences GW2
  { id: 'gw2-grimoire', grp: 'char', games: ['gw2'], load: () => import('./modules/gw2-grimoire.js') },
  { id: 'map', grp: 'explore', games: ['gw2'], load: () => import('./modules/map.js') },
  { id: 'endgame', grp: 'explore', games: ['gw2'], load: () => import('./modules/endgame.js') },
  { id: 'achievements', grp: 'prog', games: ['gw2'], load: () => import('./modules/achievements.js') },
  { id: 'masteries', grp: 'prog', games: ['gw2'], load: () => import('./modules/masteries.js') },
  { id: 'mounts', grp: 'prog', games: ['gw2'], load: () => import('./modules/mounts.js') },
  { id: 'armory', grp: 'prog', games: ['gw2'], load: () => import('./modules/armory.js') },
  { id: 'wizards-vault', grp: 'prog', games: ['gw2'], load: () => import('./modules/wizards-vault.js') },
  { id: 'trading', grp: 'commerce', games: ['gw2'], load: () => import('./modules/trading.js') },
  { id: 'crafting', grp: 'commerce', games: ['gw2'], load: () => import('./modules/crafting.js') },
  // Guild Wars 1 (CDCF GW1 — lot 1 : socle & grimoire, lot 2 : builds)
  { id: 'gw1-fav', games: ['gw1'], load: () => favPage('gw1') },
  { id: 'gw1-news', grp: 'news', games: ['gw1'], load: () => import('./modules/gw1-news.js') },
  { id: 'gw1-start', grp: 'news', games: ['gw1'], load: () => import('./modules/gw1-start.js') },
  { id: 'gw1-afterlife', grp: 'news', games: ['gw1'], load: () => import('./modules/gw1-afterlife.js') },
  { id: 'gw1-skills', grp: 'char', games: ['gw1'], load: () => import('./modules/gw1-grimoire.js') },
  { id: 'gw1-builds', grp: 'char', games: ['gw1'], load: () => import('./modules/gw1-builds.js') },
  { id: 'gw1-heroes', grp: 'char', games: ['gw1'], load: () => import('./modules/gw1-heroes.js') },
  { id: 'gw1-map', grp: 'explore', games: ['gw1'], load: () => import('./modules/gw1-map.js') },
  { id: 'gw1-endgame', grp: 'explore', games: ['gw1'], load: () => import('./modules/gw1-endgame.js') },
  { id: 'gw1-titles', grp: 'prog', games: ['gw1'], load: () => import('./modules/gw1-titles.js') },
  { id: 'gw1-hom', grp: 'prog', games: ['gw1'], load: () => import('./modules/gw1-hom.js') },
  { id: 'gw1-trade', grp: 'commerce', games: ['gw1'], load: () => import('./modules/gw1-trade.js') },
  // Guild Wars 3 (CDCF GW3 : veille, vidéos, annuaire, espèces, lore, galerie)
  { id: 'gw3-home', grp: 'une', games: ['gw3'], load: () => import('./modules/gw3-home.js') },
  { id: 'gw3-news', grp: 'une', games: ['gw3'], load: () => import('./modules/gw3-news.js') },
  { id: 'gw3-videos', grp: 'une', games: ['gw3'], load: () => import('./modules/gw3-videos.js') },
  { id: 'gw3-known', grp: 'une', games: ['gw3'], load: () => import('./modules/gw3-known.js') },
  { id: 'gw3-species', grp: 'univers', games: ['gw3'], load: () => import('./modules/gw3-species.js') },
  { id: 'gw3-lore', grp: 'univers', games: ['gw3'], load: () => import('./modules/gw3-lore.js') },
  { id: 'gw3-ages', grp: 'univers', games: ['gw3'], load: () => import('./modules/gw3-ages.js') },
  { id: 'gw3-gallery', grp: 'univers', games: ['gw3'], load: () => import('./modules/gw3-gallery.js') },
  { id: 'gw3-legacy', grp: 'moi', games: ['gw3'], load: () => import('./modules/gw3-legacy.js') },
  { id: 'gw3-sites', grp: 'liens', games: ['gw3'], load: () => import('./modules/gw3-sites.js') },
  { id: 'settings', games: ['gw2', 'gw1', 'gw3'], load: () => import('./modules/settings.js') },
];
const favPage = async (game) => {
  const m = await import('./modules/favorites.js');
  return { mount: (root) => m.mountFavorites(root, game, { order: modulesOf(game).map((x) => x.id), icon: navIcon }) };
};
const modulesOf = (game) => MODULES.filter((m) => m.games.includes(game));
const HOME = { gw2: 'gw2-news', gw1: 'gw1-news', gw3: 'gw3-home' };

// Jeux de la licence : seul GW2 est disponible pour l'instant (onglets GW1 / GW3 prévus)
// icon : icône officielle du jeu (© ArenaNet, via les wikis officiels) ; sans icône, le texte court s'affiche.
const GAMES = [
  { id: 'gw1', short: 'GW1', name: 'Guild Wars', icon: 'assets/games/gw1.webp' },
  { id: 'gw2', short: 'GW2', name: 'Guild Wars 2', icon: 'assets/games/gw2.webp' },
  { id: 'gw3', short: 'GW3', name: 'Guild Wars 3', icon: 'assets/games/gw3.webp' },
];
// Illustrations d'en-tête de la section Guild Wars 2 : écrans de chargement officiels (© ArenaNet, via le GW2 Wiki)
const WIKI_IMG = 'https://wiki.guildwars2.com/images/';
// v0.92 — bandeau d'en-tête : vignette 1280 px du wiki (les écrans de chargement d'origine pèsent plusieurs Mo)
// v0.97 — le wiki refuse une vignette plus large que l'original (erreur 400, bandeau vide) : les .jpg font 1024 px de
// large, on prend l'original ; seuls les .png, bien plus grands, passent par la vignette.
const heroThumb = (p) => (/\.jpg$/i.test(p) ? `${WIKI_IMG}${p}` : `${WIKI_IMG}thumb/${p}/1280px-${p.split('/').pop()}`);
const GW3_IMG = 'https://d169gnos68toqd.cloudfront.net/moon-announce/attachments/';
const HERO_GW3 = {
  'gw3-home': 'b4nxr3xgnqawjjsx1vbb3fj3-farmartboard.full.jpg', 'gw3-news': 'a70s8q43cjxrww91bwi6bcmw-gw3vista.full.png', 'gw3-videos': 'cgofcxdyznm4o9b412e6e7au-gw3-behind-the-music-textless-with-logo-1920x1080.full.jpg',
  'gw3-known': 'ydoikz9sicvcdglbb85lomqb-project-moon-core-philosophy-blog-1920x1080.full.jpg', 'gw3-species': 'ancwk9h1md7wc9foe8b9z9ed-gw3-species-blog-1920x1080.full.jpg',
  'gw3-lore': 'xrg6ryo86mg7p9jllb34c0ol-gw3-vaelwardens-blog-1920x1080.full.jpg', 'gw3-ages': 'me3hzx3vl93winew9d3x193z-balth.full.jpg', 'gw3-gallery': 'nlxuygbsbut8icmm8qxfafec-rings-concept.full.jpg',
  'gw3-legacy': 'cqvh9gy8phnhoeo9qst01qou-party.full.jpg', 'gw3-sites': 'zi3g6iifb82p9ijbnzlj0okx-combatcrop.full.jpg', settings: 'a70s8q43cjxrww91bwi6bcmw-gw3vista.full.png', default: 'a70s8q43cjxrww91bwi6bcmw-gw3vista.full.png',
};
const HERO = {
  'gw2-news': "e/ef/Lion%27s_Arch_loading_screen.jpg", timers: 'd/de/Queensdale_loading_screen.jpg', map: "7/7e/Divinity%27s_Reach_loading_screen.jpg",
  armory: '4/43/Dragonfall_loading_screen.jpg', achievements: '4/49/Crystal_Oasis_loading_screen.jpg', mounts: '5/53/Desert_Highlands_loading_screen.jpg',
  masteries: '4/42/Verdant_Brink_loading_screen.jpg', endgame: '9/97/Spirit_Vale_loading_screen.jpg', crafting: '3/35/Rata_Sum_loading_screen.jpg',
  trading: 'd/d8/Domain_of_Istan_loading_screen.jpg', account: 'a/ae/Hoelbrak_loading_screen.jpg', inventory: '4/46/Black_Citadel_loading_screen.jpg', builds: '3/30/The_Grove_loading_screen.jpg',
  settings: '7/78/Starlit_Weald_loading_screen.png', 'gw2-fav': '7/78/Starlit_Weald_loading_screen.png', 'gw2-grimoire': '3/30/The_Grove_loading_screen.jpg', 'gw2-start': 'd/de/Queensdale_loading_screen.jpg', default: '0/09/Shipwreck_Strand_loading_screen.png',
};
let currentGame = ['gw1', 'gw2', 'gw3'].includes(state.get('game')) ? state.get('game') : 'gw2';

let current = { id: null, cleanup: null };

function renderRail() {
  $('#rail').innerHTML = `
    <a class="rail-logo" href="#/${HOME[currentGame]}" aria-label="Tyria Companion">T</a>
    <span class="rail-sep"></span>
    ${GAMES.map((g) => `<button class="rail-game ${g.id === currentGame ? 'active' : ''} ${g.soon ? 'soon' : ''}" data-game="${g.id}"
      title="${esc(g.name)}${g.soon ? ` — ${esc(t('games.soon'))}` : ''}" aria-label="${esc(g.name)}">${g.icon ? `<img src="${g.icon}" alt="">` : ''}<span class="rail-txt">${g.short}</span></button>`).join('')}`;
  // Icône illisible : on garde le texte
  $('#rail').querySelectorAll('img').forEach((img) => img.addEventListener('error', () => img.remove()));
  const game = GAMES.find((g) => g.id === currentGame);
  $('#game-label').textContent = game.name;
  // Bloc d'en-tête façon fenêtre (GW1) : logo, nom et campagnes
  $('#game-logo').src = game.icon;
  $('#game-name').textContent = game.id === 'gw3' ? 'Tyria Companion' : game.name;
  $('#game-sub').textContent = game.id === 'gw3' ? game.name : t(`games.sub.${game.id}`);
}

function renderNav() {
  let grp = null;
  $('#nav').innerHTML = modulesOf(currentGame).filter((m) => m.id !== 'settings').map((m) => {
    const head = m.grp && m.grp !== grp ? `<div class="nav-grp">${esc(t(`nav.grp.${m.grp}`))}</div>` : '';
    grp = m.grp || grp;
    return head + (m.soon
      ? `<span class="nav-soon" title="${esc(t('games.lot', { n: m.soon }))}">${navIcon(m.id)}<span class="nav-lbl">${esc(t(`nav.${m.id}`))}</span><small>${esc(t('games.lotShort', { n: m.soon }))}</small></span>`
      : `<a href="#/${m.id}" data-id="${m.id}">${navIcon(m.id)}<span class="nav-lbl">${esc(t(`nav.${m.id}`))}${currentGame === 'gw3' ? `<small class="nav-desc">${esc(t(`nav.desc.${m.id}`))}</small>` : ''}</span></a>`);
  }).join('');
  $('#nav-settings').innerHTML = `${navIcon('settings')}<span class="nav-lbl">${esc(t('nav.settings'))}</span>`;
  wireNavIcons($('#nav')); wireNavIcons($('#nav-settings'));
  renderBadges();
  highlightNav();
}
function highlightNav() {
  document.querySelectorAll('#nav a, #nav-settings').forEach((a) => a.classList.toggle('active', a.dataset.id === current.id));
}

let routeSeq = 0;
async function route() {
  const seq = ++routeSeq;
  const id = (location.hash.match(/^#\/([\w-]+)/) || [])[1] || HOME[currentGame];
  const mod = MODULES.find((m) => m.id === id && !m.soon) || MODULES.find((m) => m.id === HOME[currentGame]);
  navBack.onRoute();
  // v0.92 — une fenêtre (vidéo, image GW3) ou une image agrandie ne survit pas au changement de page
  document.querySelectorAll('.gw3-modal').forEach((m) => (m._close ? m._close() : m.remove()));
  closeZoom();
  // Le jeu affiché suit le module (un module commun, comme les réglages, garde le jeu en cours)
  if (!mod.games.includes(currentGame)) { currentGame = mod.games[0]; state.set('game', currentGame); renderRail(); renderNav(); }
  document.body.dataset.game = currentGame;
  updateFrame(); // v0.92 : contour « papier déchiré » (GW2 seulement)
  // v0.53 — le mode compact n'affiche que des timers GW2 : bouton masqué dans GW1 et GW3
  $('#btn-compact').hidden = currentGame !== 'gw2';
  gw2Themes.renderButton(); snow.update(); gw1Themes.renderButton(); gw3Themes.renderButton();
  // v0.30 — direction « Aquarelle » (GW2) : illustration de l'écran de chargement propre à chaque section
  // v0.70 — direction « Âge d'or d'Orr » (GW3) : illustration officielle propre à chaque section
  document.body.style.setProperty('--hero', currentGame === 'gw2' ? `url("${heroThumb(HERO[mod.id] || HERO.default)}")`
    : currentGame === 'gw3' ? `url("${GW3_IMG}${(HERO_GW3[mod.id] || HERO_GW3.default).replace('.full.', '.two-thirds.')}")` : 'none');
  document.body.dataset.module = mod.id;
  snow.update(); // v0.96 : particules coupées sur les cartes
  if (current.cleanup) { try { current.cleanup(); } catch (e) { console.error(e); } }
  // En quittant Actualités ou Vidéos (GW3), leurs nouveautés sont considérées comme vues
  if ((current.id === 'gw3-news' || current.id === 'gw3-videos') && current.id !== mod.id) {
    const un = gw3Unread(); const vid = current.id === 'gw3-videos';
    const ids = (gw3Feed().items || []).filter((i) => un.has(i.id) && (i.kind === 'video') === vid).map((i) => i.id);
    if (ids.length) gw3MarkRead(ids);
  }
  current = { id: mod.id, cleanup: null };
  highlightNav();
  $('#page-title').textContent = t(`nav.${mod.id}`);
  $('#page-eyebrow').textContent = `${GAMES.find((g) => g.id === currentGame).name} · ${t(`sub.${mod.id}`)}`;
  $('#sidebar').classList.remove('open'); $('#nav-scrim').hidden = true; document.body.classList.remove('drawer-open');
  // v0.90.1 — conteneur neuf à chaque page : les écouteurs posés par le module précédent (ou par une
  // visite précédente du même module) disparaissent, sinon un clic se déclenchait plusieurs fois
  // (ex. Timers : un filtre basculé deux fois ne changeait plus rien après un retour sur la page).
  const old = $('#view');
  const view = old.cloneNode(false);
  old.replaceWith(view);
  view.innerHTML = `<div class="loading"><span class="spinner"></span>${esc(t('common.loading'))}</div>`;
  view.scrollTop = 0;
  try {
    const m = await mod.load();
    if (seq !== routeSeq) return; // navigation entre-temps
    view.innerHTML = '';
    const cleanup = (await m.mount(view)) || null;
    // Une autre navigation a eu lieu pendant l'affichage : on arrête tout de suite ce module (minuteries…)
    if (seq !== routeSeq) { if (typeof cleanup === 'function') try { cleanup(); } catch (e) { console.error(e); } return; }
    current.cleanup = cleanup;
  } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="notice warn">${esc(t('common.error'))} : ${esc(e.message)}</div>`;
  }
}

function renderApiStatus() {
  const el = $('#api-status');
  const map = {
    none: ['', t('key.none'), t('key.add')],
    checking: ['warn', '…', t('key.checking')],
    ok: ['ok', session.account || '', session.missing.length ? `${t('key.missing')} : ${session.missing.join(', ')}` : t('key.connectedShort')],
    invalid: ['err', t('key.invalid'), t('key.goSettingsShort')],
    offline: ['warn', session.account || t('key.offline'), t('key.offline')],
  };
  const [cls, name, sub] = map[session.status] || map.none;
  const initial = (session.account || '?').trim().charAt(0).toUpperCase();
  el.innerHTML = `<span class="avatar">${esc(initial)}</span><span class="acc-text"><span class="acc-name">${esc(name)}</span><span class="acc-sub ${cls}">${esc(sub)}</span></span>`;
  el.title = t('nav.settings');
}

function tickClock() {
  const d = new Date();
  const txt = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const utc = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
  document.querySelectorAll('.clock').forEach((c) => { c.textContent = `${txt} · ${utc}`; c.title = t('common.clockHint'); });
}

export function applyDisplay() {
  document.documentElement.dataset.theme = state.get('theme');
  document.documentElement.lang = state.get('lang');
  document.documentElement.style.setProperty('--bg-alpha', String(Math.min(1, Math.max(0.2, Number(state.get('opacity')) || 1)))); // v0.95.1 : jamais invisible
  document.body.classList.toggle('compact', !!state.get('compact'));
  document.body.classList.toggle('no-fx', state.get('fx') === false);
  document.body.classList.toggle('sobre', !!state.get('sobre')); // v0.92 : thème sobre (css/sobre.css)
  // v0.33 — thème Guild Wars 1 façon lanceur : Tyrie / Cantha / Elona / Eye of the North (par défaut)
  document.body.dataset.gw1theme = gw1Themes.current();
  gw1Themes.renderButton();
  // v0.43 — fond animé GW2 (écran de sélection des personnages du jeu)
  gw2Themes.renderButton();
  // v0.94 — palette Guild Wars 3 : « Âge d'or d'Orr » (par défaut) ou nuit violette d'origine
  gw3Themes.renderButton();
  // v0.92 — en jeu (extension Nexus) : fond immobile, le moteur ne redessine pas l'overlay en continu
  document.body.classList.toggle('gw2-still', state.get('gw2Fx') === false || !!state.get('compact')); // v0.92.1 : animé en jeu aussi (réglage « Animer le fond »)
  $('#compact-view').hidden = !state.get('compact');
  if (state.get('compact')) renderCompact($('#compact-view'));
  snow.update();
  updateFrame();
}

export async function setCompact(on) {
  state.set('compact', on);
  applyDisplay();
  await native.setCompactWindow(on).catch(() => {});
}

function boot() {
  setLang(state.get('lang'));
  const relabelFeedback = installFeedback();
  applyDisplay();
  renderRail();
  renderNav();
  renderApiStatus();
  tickClock();
  setInterval(tickClock, 1000);

  // v0.39 — téléphone / pliable : menu en tiroir (avec voile), colonne des jeux rangée dans le tiroir sur petit écran
  const setDrawer = (on) => { $('#sidebar').classList.toggle('open', on); $('#nav-scrim').hidden = !on; document.body.classList.toggle('drawer-open', on); };
  $('#btn-menu').addEventListener('click', () => setDrawer(!$('#sidebar').classList.contains('open')));
  $('#nav-scrim').addEventListener('click', () => setDrawer(false));
  $('#sidebar').addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]')) setDrawer(false); });
  const narrowMQ = window.matchMedia('(max-width: 760px)');
  const placeRail = () => {
    const rail = $('#rail'), sb = $('#sidebar'), app = $('#app');
    if (narrowMQ.matches) { if (rail.parentElement !== sb) sb.prepend(rail); } else if (rail.parentElement !== app) app.prepend(rail);
    if (!narrowMQ.matches && !window.matchMedia('(max-width: 1100px) and (pointer: coarse)').matches) setDrawer(false);
  };
  narrowMQ.addEventListener('change', placeRail); window.addEventListener('resize', placeRail); placeRail();
  document.body.classList.toggle('is-mobile', native.isMobile);
  document.body.classList.toggle('is-ingame', native.inGame); // v0.90 : dans le jeu (extension Nexus)
  if (native.inGame) {
    native.setIngameOpacity(state.get('igOpacity') ?? 1); // v0.92 : transparence choisie dans les Réglages
    // v0.92 — Échap dans le jeu : ferme d'abord ce qui est ouvert dans l'appli (fenêtre, image agrandie, liste,
    // champ de saisie, sous-vue, tiroir) ; sinon ferme l'appli et rend le clavier au jeu.
    const LAYERS = '.gw3-modal, .upd-modal, .fb-modal, .tc-zoom, .gs-pop, .hp-picker, #btn-gw2theme[aria-expanded="true"], #btn-gw1theme[aria-expanded="true"]';
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.repeat) return;
      const a = document.activeElement;
      const typing = a && a !== document.body && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select, [contenteditable]');
      const layer = !!document.querySelector(LAYERS);
      const subs = navBack.subCount();
      const drawer = $('#sidebar').classList.contains('open');
      // après les gestionnaires de l'appli (fenêtres, panneaux) : on ne fait que ce qu'ils n'ont pas fait
      setTimeout(() => {
        if (layer) return;
        if (typing) { a.blur(); return; }
        if (subs) { if (navBack.subCount() === subs) navBack.back(); return; }
        if (drawer) { setDrawer(false); return; }
        native.closeIngame();
      }, 0);
    }, true);
  }
  $('#rail').addEventListener('click', (e) => { if (e.target.closest('[data-game]') && narrowMQ.matches) setTimeout(() => setDrawer(false), 50); });
  $('#rail').addEventListener('click', (e) => {
    const b = e.target.closest('[data-game]');
    if (!b) return;
    const g = GAMES.find((x) => x.id === b.dataset.game);
    if (g.soon) { toast(`<b>${esc(g.name)}</b> — ${esc(t('games.soonLong'))}`); return; }
    if (g.id === currentGame) return;
    currentGame = g.id; state.set('game', g.id);
    renderRail(); renderNav();
    location.hash = `#/${HOME[g.id]}`;
  });
  // v0.57 — bouton retour (téléphone / pliable) : page précédente ou fermeture de la sous-vue ouverte
  $('#btn-back').addEventListener('click', () => navBack.back());
  $('#btn-back').title = $('#btn-back').ariaLabel = t('common.back');
  navBack.onBackChange((can) => document.body.classList.toggle('can-back', can));
  $('#btn-compact').addEventListener('click', () => setCompact(true));
  $('#btn-compact').title = t('display.compact');
  // v0.92 — #compact-view est réécrit chaque seconde : un clic (appui + relâchement) pouvait tomber sur deux
  // boutons différents et se perdre. On réagit à l'appui ; le clic reste pour le clavier (Entrée / Espace, detail 0).
  $('#compact-view').addEventListener('pointerdown', (e) => { if (e.button === 0 && e.target.closest('[data-expand]')) { e.preventDefault(); setCompact(false); } });
  $('#compact-view').addEventListener('click', (e) => { if (e.detail === 0 && e.target.closest('[data-expand]')) setCompact(false); });

  window.addEventListener('hashchange', route);
  let prevStatus = session.status;
  onSession(() => {
    renderApiStatus();
    if (session.status === 'checking' || session.status === prevStatus) return;
    prevStatus = session.status;
    if (['account', 'builds', 'endgame', 'armory', 'mounts', 'achievements', 'wizards-vault'].includes(current.id)) route();
  });
  state.onChange((k) => {
    if (k === 'lang' || k === '*') { setLang(state.get('lang')); relabelFeedback(); renderRail(); renderNav(); renderApiStatus(); route(); }
    if (['theme', 'opacity', 'compact', 'fx', 'gw1Theme', 'gw1Snow', 'gw2Theme', 'gw2Fx', 'gw3Theme', 'sobre', '*'].includes(k)) applyDisplay();
    if (k === 'gw3Unread' || k === 'gw3Feed') renderBadges();
  });

  // Réglages natifs ré-appliqués au démarrage
  if (state.get('compact')) native.setCompactWindow(true).catch(() => {});
  initOverlay(); // v0.95.2 : sortie de l'ancien mode en jeu (l'appli de bureau ne s'affiche plus dans le jeu)
  initFrame();
  initArc(); // v0.88 : lancer GW2 avec arcdps au démarrage (option)

  startAlertEngine();
  startTradeAlerts(); // alertes Kamadan Trade actives même quand l'onglet est fermé
  news('gw2').startWatch(3000); // fils d'actualité GW2 et GW1 : vérification au démarrage puis toutes les 30 min
  news('gw1').startWatch(5000);
  startGw3Watch(); // Guild Wars 3 : vérification des nouveautés au démarrage puis toutes les 30 min (GW3-09)
  initSession();
  route();
  setTimeout(() => checkGameUpdate(), 2000); // patch du jeu et base des modificateurs
  setTimeout(() => showWhatsNew(), 1200); // v0.97.2 — « Quoi de neuf » une fois après une mise à jour
  setTimeout(() => checkAppUpdate(), 2500); // v0.97 — nouvelle version de l'appli (releases GitHub)
  setTimeout(prefetchModules, 6000);
}

// v0.92 — onglets du jeu affiché chargés pendant les temps morts (un à la fois, sans gêner l'appli) :
// l'ouverture d'un onglet n'attend plus le chargement de son code.
function prefetchModules() {
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
  const list = MODULES.filter((m) => !m.soon && m.load && m.games.includes(currentGame) && m.id !== current.id);
  const next = () => { const m = list.shift(); if (m) m.load().catch(() => {}).finally(() => idle(next, { timeout: 3000 })); };
  idle(next, { timeout: 3000 });
}

// v0.92.1 — réglages communs bureau ↔ jeu repris avant le premier affichage
state.initShared().catch(() => {}).then(boot);
