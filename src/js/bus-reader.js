// Lecteur des pages du Bus Magique intégrées (v0.91) : un lien vers une autre page du Bus dans un guide
// (« voir notre guide des … ») s'ouvre dans l'appli au lieu du navigateur, si la page est intégrée.

import { t } from './i18n.js';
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

export async function openBusPage(url) {
  const page = await pageByUrl(url);
  if (!page) { openUrl(url); return; }
  const el = modal(`<div class="bm-reader">
    <h2>${esc(page.t)}</h2>
    <p class="small muted">${esc(t('ach.busBundled'))} <a href="${esc(url)}" target="_blank" rel="noopener">${esc(t('ach.openBus'))}</a></p>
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
