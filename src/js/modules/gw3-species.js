// Guild Wars 3 — Encyclopédie des espèces jouables (GW3-02), strictement d'après les communications d'ArenaNet.
// v0.96.1 — un onglet par espèce (Vahtis compris) en plus de la vue d'ensemble : fiche détaillée, vidéo officielle
// intégrée (vignette puis lecteur au clic, comme les vidéos de lore) et lore quand ArenaNet en a publié.
// En jeu, aucun lien ne quitte l'appli : la vidéo devient une simple mention.

import { t, getLang } from '../i18n.js';
import { esc, fmtDate } from '../util.js';
import { inGame } from '../native.js';
import { SPECIES, SPECIES_INTRO } from '../gw3/data.js';
import { L } from '../gw3/ui.js';

const T = (fr, en) => L({ fr, en });
const ytUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
const ytFrame = (id) => `<div class="eg2-vframe"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
const ytThumb = (id) => `<button type="button" class="eg2-vthumb" title="${esc(T('Lire la vidéo', 'Play video'))}"><img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></button>`;

const badge = (s) => `<span class="gw1-status ${s.status === 'confirmed' ? 'great' : s.status === 'wished' ? 'good' : ''}">${esc(t(`gw3.sp.${s.status}`))}</span>`;
const isNew = (s) => s.isNew && Date.now() - Date.parse(s.date) < 60 * 864e5; // « Nouveau » pendant deux mois
const newTag = (s) => (isNew(s) ? `<span class="gw3s-new">${esc(T('Nouveau', 'New'))}</span>` : '');
const srcLink = (s) => `<a class="small" href="${esc(L(s.source))}" target="_blank" rel="noopener">${esc(t('gw3.source'))} : ${esc(s.press || 'guildwars3.com')} · ${esc(fmtDate(s.date, getLang()))}</a>`;

function video(s) {
  const v = s.video;
  if (!v) return '';
  const own = v.id !== 'T7-M7g9B4hA';
  const head = `<div class="gw3a-feat-h"><span class="gw3a-feat-k">▶ ${esc(own ? T('La présentation officielle', 'The official spotlight') : T('Vidéo officielle commune aux trois premières espèces', 'Official video shared by the first three species'))}</span>${v.by ? `<span class="small">${esc(L(v.by))}</span>` : ''}</div>`;
  if (inGame) return `<div class="gw3a-feat gw3s-video ingame">${head}<p class="small muted">« ${esc(v.title)} » — ${esc(T('à regarder dans l’appli sur le bureau', 'watch it in the desktop app'))}</p></div>`;
  return `<div class="gw3a-feat gw3s-video">${head}
    <div class="eg2-video" data-vid="${esc(v.id)}">${ytThumb(v.id)}</div>
    <div class="gw3a-feat-m"><small class="gw3a-feat-t">${esc(v.title)} · ${esc(fmtDate(v.date, getLang()))}</small><a class="gw3a-feat-yt" href="${esc(ytUrl(v.id))}" target="_blank" rel="noopener">${esc(T('Ouvrir sur YouTube', 'Open on YouTube'))} ↗</a></div>
  </div>`;
}

const overview = () => `
  <section class="card gw3-intro">
    <h2>${esc(t('gw3.speciesTitle'))}</h2>
    <ul>${SPECIES_INTRO.points.map((p) => `<li>${esc(L(p))}</li>`).join('')}</ul>
    <a class="small" href="${esc(L(SPECIES_INTRO.source))}" target="_blank" rel="noopener">${esc(t('gw3.source'))} : ${esc(t('gw3.speciesSrc'))}</a>
  </section>
  <div class="gw3-species">${SPECIES.map((s) => `
    <article class="card gw3-sp ${s.status}" data-open="${s.id}" tabindex="0" role="button">
      <div class="gw3-sp-img">${s.image ? `<img src="${esc(s.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '<span>?</span>'}</div>
      <div class="gw3-sp-body">
        <div class="row" style="gap:8px;align-items:center"><h3 style="margin:0">${esc(L(s.name))}</h3>${badge(s)}${newTag(s)}</div>
        <p class="gw3-sp-tag">${esc(L(s.tagline))}</p>
        <ul>${s.points.map((p) => `<li>${esc(L(p))}</li>`).join('')}</ul>
        <span class="small gw3s-more">${esc(T('Voir la fiche', 'Open profile'))} →</span>
      </div>
    </article>`).join('')}</div>`;

const detail = (s) => `
  <article class="card gw3s-sheet ${s.status}">
    <div class="gw3s-hero">${s.image ? `<img src="${esc(s.image)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : '<span>?</span>'}
      <div class="gw3s-hero-t"><div class="row" style="gap:8px;align-items:center">${badge(s)}${newTag(s)}</div>
        <h2>${esc(L(s.name))}</h2><p>${esc(L(s.tagline))}</p></div></div>
    <div class="gw3s-cols">
      <div class="gw3s-main">
        <h3 class="gw3s-h">${esc(T('L’essentiel', 'Key facts'))}</h3>
        <ul class="gw3s-points">${s.points.map((p) => `<li>${esc(L(p))}</li>`).join('')}</ul>
        ${s.lore?.length ? `<h3 class="gw3s-h">${esc(T('Leur histoire', 'Their story'))}</h3>
          <div class="gw3s-lore">${s.lore.map((b) => `<section><h4>${esc(L(b.h))}</h4><p>${esc(L(b.p))}</p></section>`).join('')}</div>` : ''}
        ${s.open ? `<div class="gw3s-open"><b>? ${esc(T('Question ouverte', 'Open question'))}</b><p>${esc(L(s.open))}</p></div>` : ''}
      </div>
      <aside class="gw3s-side">
        ${video(s)}
        <div class="gw3s-src">${srcLink(s)}
          ${s.refs?.length ? `<span class="small muted">${esc(T('Détail de la vidéo d’après', 'Video details from'))} ${s.refs.map((r) => (inGame ? esc(r.name) : `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a>`)).join(', ')}</span>` : ''}</div>
      </aside>
    </div>
  </article>`;

export async function mount(root) {
  let cur = 'all';
  const tabs = () => `<div class="gw3s-tabs" role="tablist">
    <button class="gw3s-tab ${cur === 'all' ? 'on' : ''}" data-sp="all" role="tab"><span class="gw3s-ico all">✦</span><b>${esc(T('Vue d’ensemble', 'Overview'))}</b></button>
    ${SPECIES.map((s) => `<button class="gw3s-tab ${cur === s.id ? 'on' : ''} ${s.status}" data-sp="${s.id}" role="tab">
      <span class="gw3s-ico">${s.image ? `<img src="${esc(s.image)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : '?'}</span>
      <b>${esc(L(s.name))}</b>${newTag(s)}</button>`).join('')}</div>`;
  const render = () => {
    const s = SPECIES.find((x) => x.id === cur);
    root.innerHTML = `${tabs()}<div class="gw3s-body">${s ? detail(s) : overview()}</div>
      <p class="small muted" style="margin-top:12px">${esc(t('gw3.officialOnly'))}</p>`;
  };
  const go = (id) => { cur = id; render(); root.querySelector('.gw3s-tabs')?.scrollIntoView({ block: 'nearest' }); };
  root.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-sp]'); if (tab) return go(tab.dataset.sp);
    const th = e.target.closest('.eg2-vthumb'); if (th) { th.outerHTML = ytFrame(th.closest('.eg2-video').dataset.vid); return; }
    if (e.target.closest('a')) return;
    const c = e.target.closest('[data-open]'); if (c) go(c.dataset.open);
  });
  root.addEventListener('keydown', (e) => { const c = e.target.closest('[data-open]'); if (c && e.key === 'Enter') go(c.dataset.open); });
  render();
}
