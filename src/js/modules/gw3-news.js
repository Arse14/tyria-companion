// Guild Wars 3 — Fil d'actualités ArenaNet (GW3-05) : tous les articles relevés, miniatures d'origine,
// filtre par source et recherche. Les notifications sont envoyées par la veille (gw3/feed.js).

import { t } from '../i18n.js';
import { esc } from '../util.js';
import { getFeed, refresh, onFeed, isRunning, unread } from '../gw3/feed.js';
import { ago, itemCard, bindItems, srcName } from '../gw3/ui.js';

export async function mount(root) {
  const f = { src: 'all', q: '', grp: 'official' };
  root.innerHTML = `
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <div class="segmented" id="n-grp">${['official', 'community', 'all'].map((g) => `<button class="seg ${f.grp === g ? 'on' : ''}" data-grp="${g}">${esc(t(`gw3.grp.${g}`))}</button>`).join('')}</div>
      <div class="chips" id="n-src"></div>
      <input class="input" id="n-q" placeholder="${esc(t('gw3.searchNews'))}" style="flex:1;min-width:200px">
      <button class="btn" id="n-refresh">${esc(t('common.refresh'))}</button>
    </div>
    <p class="small muted" id="n-status" style="margin:0 0 10px"></p>
    <div class="gw3-grid" id="n-list"></div>`;
  const $ = (s) => root.querySelector(s);
  const articles = () => getFeed().items.filter((i) => i.kind === 'article' && (f.grp === 'all' || (f.grp === 'community') === !!i.community));

  function render() {
    const all = articles();
    const srcs = [...new Set(all.map((i) => i.source))];
    $('#n-src').innerHTML = ['all', ...srcs].map((s) => `<button class="chip ${f.src === s ? 'on' : ''}" data-src="${s}">${esc(s === 'all' ? t('gw3.allSources') : srcName(s))}
      <small class="muted">${s === 'all' ? all.length : all.filter((i) => i.source === s).length}</small></button>`).join('');
    const q = f.q.toLowerCase();
    const list = all.filter((i) => (f.src === 'all' || i.source === f.src) && (!q || `${i.title} ${i.summary}`.toLowerCase().includes(q)));
    const un = unread();
    $('#n-status').textContent = `${isRunning() ? t('gw3.checking') : t('gw3.checked', { when: ago(getFeed().at) })}${f.grp !== 'official' ? ` · ${t('gw3.communityNote')}` : ''}`;
    $('#n-list').innerHTML = list.map((i) => itemCard(i, { isNew: un.has(i.id), big: false })).join('')
      || `<div class="notice">${esc(getFeed().at ? t('common.noResult') : t('gw3.firstLoad'))}</div>`;
  }
  $('#n-grp').addEventListener('click', (e) => { const b = e.target.closest('[data-grp]'); if (!b) return; f.grp = b.dataset.grp; f.src = 'all'; $('#n-grp').querySelectorAll('.seg').forEach((x) => x.classList.toggle('on', x === b)); render(); });
  $('#n-src').addEventListener('click', (e) => { const b = e.target.closest('[data-src]'); if (b) { f.src = b.dataset.src; render(); } });
  $('#n-q').addEventListener('input', (e) => { f.q = e.target.value.trim(); render(); });
  $('#n-refresh').addEventListener('click', () => refresh().catch(console.error));
  bindItems($('#n-list'), (id) => getFeed().items.find((i) => i.id === id));
  const off = onFeed(render);
  render();
  if (!getFeed().at && !isRunning()) refresh().catch(console.error);
  return off;
}
