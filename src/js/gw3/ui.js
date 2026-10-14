// Guild Wars 3 — éléments d'interface communs : cartes d'actualité, lecteur vidéo, visionneuse d'images.

import { t, getLang } from '../i18n.js';
import { esc, fmtDate } from '../util.js';
import { openUrl } from '../native.js';
import { SOURCES } from './data.js';

export const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[getLang() === 'en' ? 'en' : 'fr']);
export const srcName = (k) => L(SOURCES[k]?.name) || k;

export function ago(ts) {
  if (!ts) return t('gw3.never');
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return t('gw3.justNow');
  if (m < 60) return t('gw3.minAgo', { n: m });
  const h = Math.round(m / 60);
  return h < 48 ? t('gw3.hAgo', { n: h }) : fmtDate(new Date(ts).toISOString(), getLang());
}

/** Carte d'un article ou d'une vidéo. */
export function itemCard(i, { isNew = false, big = false, source = srcName } = {}) {
  return `<article class="gw3-item ${big ? 'big' : ''} ${i.kind}" data-item="${esc(i.id)}" tabindex="0" role="button">
    <div class="gw3-thumb">${i.img ? `<img src="${esc(i.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}
      ${i.kind === 'video' ? '<span class="gw3-play" aria-hidden="true"></span>' : ''}
      <span class="gw3-kind ${i.kind}">${esc(t(i.kind === 'video' ? 'gw3.video' : i.kind === 'notes' ? 'news.kind.notes' : 'gw3.article'))}</span>
      ${isNew ? `<span class="gw3-new">${esc(t('gw3.new'))}</span>` : ''}
      ${i.imgAuto ? `<span class="gw3-illu" title="${esc(t('news.illuHint'))}">${esc(t('news.illu'))}</span>` : ''}</div>
    <div class="gw3-item-body">
      <div class="gw3-meta">${esc(source(i.source))} · ${esc(fmtDate(i.date, getLang()))}</div>
      <h3>${esc(i.title)}</h3>
      ${i.sections?.length ? `<div class="gw1u-secs">${i.sections.map((s) => `<span>${esc(s)}</span>`).join('')}</div>` : ''}
      ${i.summary && big ? `<p>${esc(i.summary)}</p>` : ''}
    </div>
  </article>`;
}

/** Lecteur YouTube intégré (GW3-04). Si l'intégration est refusée, le bouton ouvre la vidéo sur YouTube. */
export function playerHtml(videoId, title = '') {
  return `<div class="gw3-player">
    <iframe src="https://www.youtube-nocookie.com/embed/${esc(videoId)}?autoplay=1&rel=0&modestbranding=1" title="${esc(title)}"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
  </div>`;
}

export function modal(inner, cls = '') {
  const el = document.createElement('div');
  el.className = `gw3-modal ${cls}`;
  el.innerHTML = `<div class="gw3-modal-box" role="dialog" aria-modal="true">${inner}
    <button class="gw3-modal-x" data-close aria-label="${esc(t('gw3.close'))}">✕</button></div>`;
  const close = () => { el.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  el._close = close; // v0.92 — fermée par route() au changement de page (app.js)
  document.body.appendChild(el);
  return el;
}

export function openVideo(item) {
  modal(`${playerHtml(item.video, item.title)}
    <div class="gw3-modal-foot"><b>${esc(item.title)}</b>
      <a class="btn" href="${esc(item.url)}" target="_blank" rel="noopener">${esc(t('gw3.onYoutube'))}</a></div>`, 'video');
}

export function openItem(item) {
  if (!item) return;
  if (item.kind === 'video') openVideo(item);
  else if (item.source === 'wiki' && item.ymd) import('../gw1/updates.js').then((m) => m.openUpdate(item)).catch(() => openUrl(item.url));
  else openUrl(item.url);
}

export function openImage(im) {
  modal(`<img class="gw3-lightbox" src="${esc(im.large || im.thumb)}" alt="${esc(L(im.title) || '')}" referrerpolicy="no-referrer">
    <div class="gw3-modal-foot"><b>${esc(L(im.title) || im.name || '')}</b> <span class="small muted">${im.w} × ${im.h}</span>
      <a class="btn primary" href="${esc(im.full)}" target="_blank" rel="noopener">${esc(t('gw3.fullSize'))}</a></div>`, 'image');
}

/** Clic ou Entrée sur une carte → ouverture de l'élément. */
export function bindItems(root, find) {
  const go = (el) => { const c = el.closest('[data-item]'); if (c) openItem(find(c.dataset.item)); };
  root.addEventListener('click', (e) => { if (!e.target.closest('a')) go(e.target); });
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(e.target); });
}
