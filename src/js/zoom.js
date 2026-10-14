// v0.92 — Images des guides agrandissables (captures du jeu des guides du Bus Magique, des succès, des montures,
// des points de maîtrise…). Un clic ouvre l'image en grand par-dessus l'appli (dans le jeu aussi) :
//  - molette ou clic pour zoomer (jusqu'à ×4), glisser pour se déplacer dans l'image zoomée ;
//  - flèches ← → (ou boutons) pour passer aux autres images du même guide ;
//  - Échap, ✕ ou clic sur le fond pour fermer.
// Une image placée dans un lien vers sa version en grand (habitude du Bus Magique) s'ouvre avec cette version.

import { t } from './i18n.js';
import { esc } from './util.js';

/** Conteneurs dont les images s'agrandissent ; une page peut aussi marquer une image ou un bloc avec `data-zoom`. */
const SCOPE = '.bm-guide, .ach-guide-body, [data-zoom]';
const IMG_URL = /\.(jpe?g|png|webp|gif|avif)(\?.*)?$/i;
const MIN_SIZE = 96; // en dessous : icône, pas une capture

let box = null;

/** Version en grand d'une image : le lien qui l'entoure s'il pointe vers une image, sinon l'image elle-même. */
function bigSrc(img) {
  const a = img.closest('a[href]');
  return a && IMG_URL.test(a.getAttribute('href')) ? a.href : img.currentSrc || img.src;
}

function zoomable(img) {
  if (!img || img.tagName !== 'IMG' || !img.closest(SCOPE) || img.closest('button, .ach-video, [data-video], [data-nozoom]')) return false;
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  return w >= MIN_SIZE || h >= MIN_SIZE;
}

export function openZoom(img) {
  const scope = img.closest(SCOPE);
  const list = scope ? [...scope.querySelectorAll('img')].filter(zoomable) : [img];
  let i = Math.max(0, list.indexOf(img));
  close();
  box = document.createElement('div');
  box.className = 'tc-zoom';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = `
    <div class="tc-zoom-stage"><img alt="" draggable="false"></div>
    <div class="tc-zoom-bar">
      <button type="button" class="tc-zoom-btn" data-z="prev" aria-label="${esc(t('zoom.prev'))}" ${list.length > 1 ? '' : 'hidden'}>‹</button>
      <span class="tc-zoom-cap"></span>
      <button type="button" class="tc-zoom-btn" data-z="in" aria-label="${esc(t('zoom.in'))}">＋</button>
      <button type="button" class="tc-zoom-btn" data-z="out" aria-label="${esc(t('zoom.out'))}">－</button>
      <a class="tc-zoom-btn" data-z="open" target="_blank" rel="noopener" title="${esc(t('zoom.open'))}">↗</a>
      <button type="button" class="tc-zoom-btn" data-z="next" aria-label="${esc(t('zoom.next'))}" ${list.length > 1 ? '' : 'hidden'}>›</button>
    </div>
    <button type="button" class="tc-zoom-x" data-z="close" aria-label="${esc(t('gw3.close'))}">✕</button>`;
  const stage = box.querySelector('.tc-zoom-stage');
  const big = box.querySelector('img');
  let scale = 1, x = 0, y = 0;
  const apply = () => {
    big.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    box.classList.toggle('zoomed', scale > 1);
  };
  const setScale = (s, cx, cy) => {
    const ns = Math.min(4, Math.max(1, s));
    if (ns === 1) { x = 0; y = 0; } else if (cx != null) {
      // zoom centré sur le pointeur
      const r = stage.getBoundingClientRect();
      const px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2;
      x = px - ((px - x) * ns) / scale; y = py - ((py - y) * ns) / scale;
    }
    scale = ns; apply();
  };
  const show = (k) => {
    i = (k + list.length) % list.length;
    const src = list[i] ? bigSrc(list[i]) : img.src;
    scale = 1; x = 0; y = 0; apply();
    big.src = src;
    // repli sur l'image de la page si la version en grand ne se charge pas
    big.onerror = () => { big.onerror = null; if (list[i] && big.src !== list[i].src) big.src = list[i].src; };
    const cap = list[i]?.alt || list[i]?.closest('figure')?.querySelector('figcaption')?.textContent || '';
    box.querySelector('.tc-zoom-cap').textContent = `${list.length > 1 ? `${i + 1} / ${list.length}${cap ? ' · ' : ''}` : ''}${cap}`;
    box.querySelector('[data-z="open"]').href = src;
  };
  // glisser l'image zoomée
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (scale === 1) return;
    drag = { sx: e.clientX, sy: e.clientY, x, y, moved: false };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    x = drag.x + dx; y = drag.y + dy; apply();
  });
  stage.addEventListener('pointerup', () => { setTimeout(() => { drag = null; }, 0); });
  stage.addEventListener('wheel', (e) => { e.preventDefault(); setScale(scale * (e.deltaY < 0 ? 1.25 : 0.8), e.clientX, e.clientY); }, { passive: false });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-z]');
    const z = b?.dataset.z;
    if (z === 'open') return; // lien : navigateur
    if (z === 'close') { close(); return; }
    if (z === 'prev') { show(i - 1); return; }
    if (z === 'next') { show(i + 1); return; }
    if (z === 'in') { setScale(scale * 1.5); return; }
    if (z === 'out') { setScale(scale / 1.5); return; }
    if (e.target === big) { if (!drag?.moved) setScale(scale > 1 ? 1 : 2, e.clientX, e.clientY); return; }
    if (!e.target.closest('.tc-zoom-bar')) close();
  });
  document.addEventListener('keydown', onKey, true);
  document.body.appendChild(box);
  show(i);
}

function onKey(e) {
  if (!box) return;
  if (e.key === 'Escape') { e.stopPropagation(); close(); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); box.querySelector('[data-z="prev"]:not([hidden])')?.click(); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); box.querySelector('[data-z="next"]:not([hidden])')?.click(); }
}

export function close() {
  if (!box) return;
  box.remove(); box = null;
  document.removeEventListener('keydown', onKey, true);
}
export const isOpen = () => !!box;

// Clic sur une image de guide (capture : avant les liens et les autres gestionnaires)
document.addEventListener('click', (e) => {
  const img = e.target.closest && e.target.closest('img');
  if (!zoomable(img)) return;
  e.preventDefault(); e.stopPropagation();
  openZoom(img);
}, true);
