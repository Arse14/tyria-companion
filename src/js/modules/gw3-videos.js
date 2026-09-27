// Guild Wars 3 — Vidéos (GW3-04) : lecteur intégré + toutes les vidéos officielles GW3,
// actualisées en arrière-plan (flux de la chaîne YouTube « Guild Wars »), avec notification des nouvelles.

import { t, getLang } from '../i18n.js';
import { esc, fmtDate } from '../util.js';
import { getFeed, refresh, onFeed, isRunning, unread } from '../gw3/feed.js';
import { ago, itemCard, playerHtml } from '../gw3/ui.js';

export async function mount(root) {
  let current = null;
  root.innerHTML = `
    <section class="card gw3-stage" id="v-stage"></section>
    <div class="row" style="justify-content:space-between;margin:16px 0 10px;gap:8px;flex-wrap:wrap">
      <h2 style="margin:0">${esc(t('gw3.allVideos'))}</h2>
      <span class="small muted" id="v-status"></span>
      <button class="btn" id="v-refresh">${esc(t('common.refresh'))}</button>
    </div>
    <div class="gw3-grid videos" id="v-list"></div>`;
  const $ = (s) => root.querySelector(s);
  const videos = () => getFeed().items.filter((i) => i.kind === 'video');

  function stage(play = false) {
    const v = current || videos()[0];
    if (!v) { $('#v-stage').innerHTML = `<div class="notice">${esc(t('gw3.firstLoad'))}</div>`; return; }
    $('#v-stage').innerHTML = `${play ? playerHtml(v.video, v.title)
      : `<button class="gw3-poster" id="v-play" style="background-image:url('https://i.ytimg.com/vi/${esc(v.video)}/hqdefault.jpg')" aria-label="${esc(t('gw3.play'))}"><span class="gw3-play"></span></button>`}
      <div class="gw3-stage-foot"><div><b>${esc(v.title)}</b><div class="small muted">${esc(fmtDate(v.date, getLang()))}</div></div>
        <a class="btn" href="${esc(v.url)}" target="_blank" rel="noopener">${esc(t('gw3.onYoutube'))}</a></div>`;
  }
  function list() {
    const un = unread();
    $('#v-status').textContent = isRunning() ? t('gw3.checking') : t('gw3.checked', { when: ago(getFeed().at) });
    $('#v-list').innerHTML = videos().map((i) => itemCard(i, { isNew: un.has(i.id) })).join('') || `<div class="notice">${esc(t('gw3.firstLoad'))}</div>`;
  }
  $('#v-list').addEventListener('click', (e) => {
    const c = e.target.closest('[data-item]'); if (!c) return;
    current = videos().find((i) => i.id === c.dataset.item); stage(true);
    $('#v-stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  root.addEventListener('click', (e) => { if (e.target.closest('#v-play')) stage(true); if (e.target.id === 'v-refresh') refresh().catch(console.error); });
  const off = onFeed(() => { if (!$('#v-stage iframe')) stage(); list(); });
  stage(); list();
  if (!getFeed().at && !isRunning()) refresh().catch(console.error);
  return off;
}
