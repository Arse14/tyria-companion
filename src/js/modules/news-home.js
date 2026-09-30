// Fil d'actualité d'un jeu (Guild Wars 1 ou 2) : page d'accueil de l'onglet du jeu.
// Même principe que « Dernières Nouvelles » de Guild Wars 3, habillé aux couleurs de chaque jeu.

import { fallbackArt } from '../gw2/notes-art.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtDate } from '../util.js';
import { news } from '../news.js';
import { ago, itemCard, bindItems } from '../gw3/ui.js';

const PAGE = 12;
const KINDS = ['all', 'article', 'notes', 'video'];

export async function mountNews(root, game, hero) {
  const feed = news(game);
  const L = (o) => (o ? o[getLang() === 'en' ? 'en' : 'fr'] ?? o.fr : '');
  const srcName = (k) => L(feed.sources[k]?.name) || k;
  const f = { kind: 'all', src: 'all', shown: PAGE };
  let shownUnread = new Set();

  root.innerHTML = `
    <section class="news-hero ${game}">
      <img class="news-logo" src="${esc(hero.icon)}" alt="">
      <div class="news-hero-txt">
        <h2>${esc(hero.title)}</h2>
        <p>${esc(L(hero.tagline))}</p>
        <div class="news-last" id="nw-last"></div>
      </div>
    </section>
    <div class="gw3-status" id="nw-status"></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <div class="chips" id="nw-kind"></div>
      <div class="chips" id="nw-src"></div>
    </div>
    <div class="gw3-latest news-list" id="nw-list"></div>
    <div class="row" style="justify-content:center;margin-top:12px"><button class="btn" id="nw-more" hidden>${esc(t('news.more'))}</button></div>
    <p class="small muted" style="margin-top:12px">${esc(L(hero.note))}</p>`;
  const $ = (s) => root.querySelector(s);

  function render(data = feed.getFeed()) {
    const errs = Object.keys(data.errors);
    const busy = feed.isRunning();
    $('#nw-status').innerHTML = `
      <span class="gw3-dot ${busy ? 'busy' : errs.length ? 'warn' : data.at ? 'ok' : ''}"></span>
      <span>${esc(busy ? t('gw3.checking') : t('gw3.checked', { when: ago(data.at) }))}</span>
      ${errs.length ? `<span class="small gw3-err" title="${esc(errs.map((k) => `${srcName(k)} : ${data.errors[k]}`).join('\n'))}">${esc(t('gw3.sourceErr', { n: errs.length }))}</span>` : ''}
      <button class="btn" id="nw-refresh" ${busy ? 'disabled' : ''}>${esc(t('common.refresh'))}</button>`;
    // Dernière nouvelle de chaque type
    const lastOf = (k) => data.items.find((i) => i.kind === k);
    $('#nw-last').innerHTML = ['notes', 'article', 'video'].map((k) => { const i = lastOf(k); return i ? `<button class="news-last-i" data-item="${esc(i.id)}"><span>${esc(t(`news.last.${k}`))}</span><b>${esc(i.title)}</b><small>${esc(fmtDate(i.date, getLang()))}</small></button>` : ''; }).join('');
    const kinds = KINDS.filter((k) => k === 'all' || data.items.some((i) => i.kind === k));
    $('#nw-kind').innerHTML = kinds.map((k) => `<button class="chip ${f.kind === k ? 'on' : ''}" data-kind="${k}">${esc(t(`news.filter.${k}`))}</button>`).join('');
    const srcs = [...new Set(data.items.map((i) => i.source))];
    $('#nw-src').innerHTML = srcs.length > 1 ? ['all', ...srcs].map((s) => `<button class="chip ${f.src === s ? 'on' : ''}" data-src="${s}">${esc(s === 'all' ? t('gw3.allSources') : srcName(s))}</button>`).join('') : '';
    const list = data.items.filter((i) => (f.kind === 'all' || i.kind === f.kind) && (f.src === 'all' || i.source === f.src));
    const un = feed.unread();
    list.slice(0, f.shown).forEach((i) => { if (un.has(i.id)) shownUnread.add(i.id); });
    $('#nw-list').innerHTML = list.length
      ? list.slice(0, f.shown).map((i) => (game === 'gw2' && i.kind === 'notes' && !i.img ? { ...i, img: fallbackArt(i.id), imgAuto: true } : i)).map((i, n) => itemCard(i, { isNew: shownUnread.has(i.id), big: n === 0 && f.kind === 'all' && f.src === 'all', source: srcName })).join('')
      : `<div class="notice">${esc(busy || !data.at ? t('gw3.firstLoad') : t('gw3.empty'))}</div>`;
    $('#nw-more').hidden = list.length <= f.shown;
    if (list.slice(0, f.shown).some((i) => un.has(i.id))) feed.markRead(list.slice(0, f.shown).map((i) => i.id));
  }

  const find = (id) => feed.getFeed().items.find((i) => i.id === id);
  bindItems($('#nw-list'), find);
  bindItems($('#nw-last'), find);
  root.addEventListener('click', (e) => {
    if (e.target.id === 'nw-refresh') { feed.refresh().catch(console.error); return; }
    if (e.target.id === 'nw-more') { f.shown += PAGE; render(); return; }
    const k = e.target.closest('[data-kind]'); if (k) { f.kind = k.dataset.kind; f.shown = PAGE; render(); return; }
    const s = e.target.closest('[data-src]'); if (s) { f.src = s.dataset.src; f.shown = PAGE; render(); }
  });
  const off = feed.onFeed(render);
  const tick = setInterval(() => render(), 60000);
  render();
  if (!feed.getFeed().at && !feed.isRunning()) feed.refresh().catch(console.error);
  return () => { off(); clearInterval(tick); };
}
