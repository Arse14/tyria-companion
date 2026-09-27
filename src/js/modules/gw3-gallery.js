// Guild Wars 3 — Galerie de wallpapers officiels (GW3-03) : illustrations publiées par ArenaNet,
// complétées automatiquement par les nouvelles images du site officiel (veille gw3/feed.js).

import { t } from '../i18n.js';
import { esc } from '../util.js';
import { WALLPAPERS } from '../gw3/data.js';
import { getFeed, onFeed } from '../gw3/feed.js';
import { L, openImage } from '../gw3/ui.js';

export async function mount(root) {
  const f = { shape: 'all' };
  const large = (u) => u.replace(/\.(one-half|full)\./, '.two-thirds.');
  const images = () => {
    // Une même illustration peut exister en plusieurs langues sur le site : on compare aussi le nom du fichier
    const nameOf = (u) => (u.match(/attachments\/[a-z0-9]+-(.+?)\.full\./) || [])[1] || u;
    const known = new Set(WALLPAPERS.flatMap((w) => [w.full, nameOf(w.full)]));
    const extra = getFeed().images.filter((i) => !known.has(i.full) && !known.has(i.name))
      .map((i) => ({ ...i, title: { fr: t('gw3.newArt'), en: t('gw3.newArt') }, isNew: true }));
    return [...extra, ...WALLPAPERS].map((w) => ({ ...w, large: large(w.full) }));
  };
  root.innerHTML = `
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <div class="chips" id="w-shape">${['all', 'wide', 'uhd'].map((s) => `<button class="chip ${s === 'all' ? 'on' : ''}" data-shape="${s}">${esc(t(`gw3.shape.${s}`))}</button>`).join('')}</div>
    </div>
    <div class="gw3-gallery" id="w-list"></div>
    <p class="small muted" style="margin-top:12px">${esc(t('gw3.galleryNote'))}
      <a href="https://www.arena.net/fr/press" target="_blank" rel="noopener">arena.net/press</a></p>`;
  const $ = (s) => root.querySelector(s);
  function render() {
    const list = images().filter((w) => f.shape === 'all' || (f.shape === 'wide' ? w.w / w.h > 1.5 : w.w >= 3000));
    $('#w-list').innerHTML = list.map((w, i) => `<figure class="gw3-wall" data-i="${i}" tabindex="0">
      <img src="${esc(w.thumb)}" alt="${esc(L(w.title))}" loading="lazy" referrerpolicy="no-referrer">
      <figcaption><b>${esc(L(w.title))}</b><span>${w.w} × ${w.h}${w.isNew ? ` · ${esc(t('gw3.new'))}` : ''}</span></figcaption></figure>`).join('');
    $('#w-list').onclick = (e) => { const fig = e.target.closest('[data-i]'); if (fig) openImage(list[Number(fig.dataset.i)]); };
  }
  $('#w-shape').addEventListener('click', (e) => {
    const b = e.target.closest('[data-shape]'); if (!b) return;
    f.shape = b.dataset.shape;
    $('#w-shape').querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === b));
    render();
  });
  const off = onFeed(render);
  render();
  return off;
}
