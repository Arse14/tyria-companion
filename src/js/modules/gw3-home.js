// Guild Wars 3 — Accueil « Dernières Nouvelles » (GW3-08) : flux unifié articles + vidéos,
// 10 éléments au maximum, renouvelé automatiquement (vérification au démarrage : gw3/feed.js).

import { t } from '../i18n.js';
import { esc } from '../util.js';
import { FACTS, HERO_IMAGE } from '../gw3/data.js';
import { getFeed, refresh, onFeed, isRunning, unread, markRead, HOME_LIMIT } from '../gw3/feed.js';
import { L, ago, itemCard, bindItems, srcName } from '../gw3/ui.js';

export async function mount(root) {
  root.innerHTML = `
    <section class="gw3-hero" style="--hero:url('${HERO_IMAGE}')">
      <img class="gw3-logo" src="assets/gw3/logo.webp" alt="Guild Wars 3">
      <div class="gw3-hero-txt">
        <p class="gw3-tagline">${esc(t('gw3.tagline'))}</p>
        <ul class="gw3-facts">${FACTS.map((f) => `<li><span>${esc(L(f.k))}</span><b>${esc(L(f.v))}</b></li>`).join('')}</ul>
      </div>
    </section>
    <div class="gw3-status" id="g-status"></div>
    <div class="gw3-latest" id="g-list"></div>
    <p class="small muted" style="margin-top:14px">${esc(t('gw3.homeNote'))}</p>`;
  const $ = (s) => root.querySelector(s);
  let shownUnread = new Set();

  function render(feed = getFeed()) {
    const errs = Object.keys(feed.errors);
    $('#g-status').innerHTML = `
      <span class="gw3-dot ${isRunning() ? 'busy' : errs.length ? 'warn' : feed.at ? 'ok' : ''}"></span>
      <span>${esc(isRunning() ? t('gw3.checking') : t('gw3.checked', { when: ago(feed.at) }))}</span>
      <span class="muted small">${esc(t('gw3.keywords'))}</span>
      ${errs.length ? `<span class="small gw3-err" title="${esc(errs.map((k) => `${srcName(k)} : ${feed.errors[k]}`).join('\n'))}">${esc(t('gw3.sourceErr', { n: errs.length }))}</span>` : ''}
      <button class="btn" id="g-refresh" ${isRunning() ? 'disabled' : ''}>${esc(t('common.refresh'))}</button>`;
    const items = feed.items.filter((i) => !i.community).slice(0, HOME_LIMIT);
    const un = unread();
    items.forEach((i) => { if (un.has(i.id)) shownUnread.add(i.id); });
    $('#g-list').innerHTML = items.length
      ? items.map((i, n) => itemCard(i, { isNew: shownUnread.has(i.id), big: n === 0 })).join('')
      : `<div class="notice">${esc(isRunning() || !feed.at ? t('gw3.firstLoad') : t('gw3.empty'))}</div>`;
    // Les nouveautés affichées sont considérées comme vues (le badge reste jusqu'à la prochaine visite)
    if (items.some((i) => un.has(i.id))) markRead(items.map((i) => i.id));
  }

  bindItems($('#g-list'), (id) => getFeed().items.find((i) => i.id === id));
  root.addEventListener('click', (e) => { if (e.target.id === 'g-refresh') refresh().catch(console.error); });
  const off = onFeed(render);
  const tick = setInterval(() => render(), 60000);
  render();
  if (!getFeed().at && !isRunning()) refresh().catch(console.error);
  return () => { off(); clearInterval(tick); };
}
