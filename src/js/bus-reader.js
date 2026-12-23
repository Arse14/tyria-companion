// Lecteur des pages du Bus Magique intégrées (v0.91) : un lien vers une autre page du Bus dans un guide
// (« voir notre guide des … ») s'ouvre dans l'appli au lieu du navigateur, si la page est intégrée.

import { t, getLang } from './i18n.js';
import { esc } from './util.js';
import { modal } from './gw3/ui.js';
import { openUrl } from './native.js';
import { pageByUrl } from './bus-guides.js';
import { videoThumb, videoEmbed, videoUrl } from './achievements.js';

/** Vidéos d'une page intégrée → vignettes cliquables (data-video) ; repères de succès retirés.
 *  v0.92 — exportée : aussi utilisée par les onglets Montures et Points de maîtrise. */
export const thumbs = (h) => h
  .replace(/<span data-ach="\d+"><\/span>/g, '')
  .replace(/<div data-video="([^"]+)"><\/div>/g, (m, v) => `<button type="button" class="ach-video bm-video" data-video="${esc(v)}">${videoThumb(v) ? `<img src="${esc(videoThumb(v))}" alt="" loading="lazy">` : '<span class="ach-video-ph">▶</span>'}<span class="gw3-play" aria-hidden="true"></span></button>`);

/** Lecture d'une vidéo (« yt:… » / « vm:… ») dans une fenêtre. v0.92 — exportée (Points de maîtrise). */
export function playVideo(v) {
  modal(`<div class="gw3-player"><iframe src="${esc(videoEmbed(v))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
    <div class="gw3-modal-foot"><a class="btn" href="${esc(videoUrl(v))}" target="_blank" rel="noopener">${esc(t('ach.openBrowser'))}</a></div>`, 'video');
}

/** Pages du Bus dépassées par une mise à jour du jeu : ce qui n'est plus vrai, affiché en tête de la page. */
const OUTDATED = {
  '/pages/guides/mcm/bases-du-mcm/les-escarmouches.html': {
    fr: 'Le barème du score de guerre, les points de victoire et les « points » de récompense par rang et par classement ont changé depuis l’écriture de cette page.',
    en: 'War Score values, victory points and the reward pips for rank and placement have changed since this page was written.' },
  '/pages/guides/mcm/bases-du-mcm/rangs-et-capacites.html': {
    fr: 'Depuis le 10 novembre 2026, le butin automatique ne s’achète plus avec des points de capacité : il est donné à tous.',
    en: 'Since November 10, 2026, auto-loot is no longer bought with ability points: everyone has it.' },
};
function outdatedNote(path) {
  const n = OUTDATED[path];
  if (!n) return '';
  const en = getLang() === 'en';
  return `<div class="bm-outdated"><b>${en ? 'Partly outdated' : 'En partie dépassé'}</b> ${esc(en ? n.en : n.fr)} <a href="#/gw2-start?page=mcm" data-close>${en ? 'Read the up-to-date WvW page' : 'Lire la page McM à jour'} →</a></div>`;
}

export async function openBusPage(url) {
  const page = await pageByUrl(url);
  if (!page) { openUrl(url); return; }
  const el = modal(`<div class="bm-reader">
    <h2>${esc(page.t)}</h2>
    <p class="small muted">${esc(t('ach.busBundled'))} <a href="${esc(url)}" target="_blank" rel="noopener">${esc(t('ach.openBus'))}</a></p>
    ${outdatedNote(page.p)}
    <div class="ach-guide-body bm-guide">${thumbs(page.h)}</div></div>`, 'bm-reader-modal');
  el.addEventListener('click', (e) => { const v = e.target.closest('[data-video]'); if (v) playVideo(v.dataset.video); });
}

const isBusPage = (a) => /^https:\/\/(www\.)?lebusmagique\.fr\/pages\//.test(a.href || '') && !a.querySelector('img:only-child');

// Liens d'un guide intégré vers une autre page du Bus : lus dans l'appli (capture : avant le renvoi au navigateur)
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('.bm-guide a[href]');
  if (!a || !isBusPage(a)) return;
  e.preventDefault(); e.stopPropagation();
  openBusPage(a.href);
}, true);
