// Guild Wars 1 — onglet « Afterlife » : l'extension annoncée le 3 novembre 2026 (sortie le 13 janvier 2027).
// Cinq volets : « L'extension » (compte à rebours, annoncé / à confirmer, bandes-annonces), « L'Informe » (le donjon),
// « Mes parties » (suivi, gw1/afterlife-runs.js), « Xotecha » (l'île en images, gw1/xotecha.js) et « Le lore ».
// Contenu : gw1/afterlife.js.
// En jeu, aucun lien ne quitte l'appli : la vidéo et la source sont simplement mentionnées.

import * as state from '../state.js';
import { getLang } from '../i18n.js';
import { esc } from '../util.js';
import { inGame } from '../native.js';
import { RELEASE, TRAILER, GAMEPLAY, SOURCE_URL, FACTS, ANNOUNCED, UNKNOWN, PREPARE, LORE, THEORIES, RUN_STEPS, RUN_FACTS, DWELLERS, LAUNCH_TODO, art, artUrl } from '../gw1/afterlife.js';
import { mountRuns } from '../gw1/afterlife-runs.js';
import { mountXotecha } from '../gw1/xotecha.js';

const T = (o) => (o == null ? '' : typeof o === 'string' ? o : o[getLang() === 'en' ? 'en' : 'fr']);
const tx = (fr, en) => (getLang() === 'en' ? en : fr);

const thumb = (st) => `<i class="gw3k-th ${st}" style="background-image:url('assets/gw3/status/${st}.webp')" aria-hidden="true"></i>`;
const confirmed = () => `<span class="gw3k-st confirmed">${thumb('confirmed')}<small>${esc(tx('Annoncé', 'Announced'))}</small></span>`;
const pending = () => `<span class="gw3k-st">${thumb('theory')}<small>${esc(tx('À venir', 'TBA'))}</small></span>`;
const recall = () => `<span class="gw1-status">${esc(tx('Rappel', 'Recap'))}</span>`;
const seen = (st) => (st === 'demo' ? `<span class="gw1-status good">${esc(tx('Vu en démo', 'Seen in demo'))}</span>` : `<span class="gw1-status great">${esc(tx('Annoncé', 'Announced'))}</span>`);
const nature = (n) => (n === 'confirmed' ? `<span class="gw1-status great">${esc(tx('Annoncé', 'Announced'))}</span>` : n === 'mixed' ? `${recall()} <span class="gw1-status great">${esc(tx('Annoncé', 'Announced'))}</span>` : recall());

/** Jours restants avant la sortie (date seule : l'heure n'est pas annoncée). */
function countdown() {
  const [y, m, d] = RELEASE.split('-').map(Number);
  const now = new Date();
  const days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  if (days > 1) return { n: days, label: tx('jours avant la sortie', 'days to launch') };
  if (days === 1) return { n: 1, label: tx('jour avant la sortie', 'day to launch') };
  if (days === 0) return { n: '!', label: tx('Sortie aujourd’hui', 'Out today') };
  return { n: '✓', label: tx('Disponible', 'Available') };
}

const ytFrame = (id) => `<div class="eg2-vframe"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="Guild Wars Afterlife"></iframe></div>`;
const video = (v, label) => `<div class="gw3a-feat">
    <div class="gw3a-feat-h"><span class="gw3a-feat-k">▶ ${esc(label)}</span><span class="small">ArenaNet</span></div>
    <div class="eg2-video" data-vid="${esc(v.id)}"><button type="button" class="eg2-vthumb" title="${esc(tx('Lire la vidéo', 'Play video'))}"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></button></div>
    <div class="gw3a-feat-m"><small>${esc(v.title)}</small>${inGame ? '' : `<a class="gw3a-feat-yt" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">${esc(tx('Ouvrir sur YouTube', 'Open on YouTube'))} ↗</a>`}</div>
  </div>`;

const TABS = [
  ['ext', () => tx('L’extension', 'The expansion')],
  ['dungeon', () => tx('L’Informe', 'The Unformed')],
  ['runs', () => tx('Mes parties', 'My runs')],
  ['xotecha', () => 'Xotecha'],
  ['lore', () => tx('Le lore', 'The lore')],
];

export async function mount(root) {
  let tab = TABS.some(([id]) => id === state.get('gw1AfterTab')) ? state.get('gw1AfterTab') : 'ext';
  let dispose = null; // volets avec leurs propres écouteurs (Mes parties, Xotecha)
  let gone = false;

  const hero = () => {
    const c = countdown();
    return `<section class="gw1a-hero" style="--art:url('${artUrl('affiche')}')">
      <div class="gw1a-hero-txt">
        <h2 class="sr-only">Guild Wars Afterlife</h2>
        <p>${esc(tx('Première extension du premier Guild Wars depuis près de 20 ans : un voyage dans les Brumes, sur l’île de Xotecha.', 'The first new expansion for the original Guild Wars in almost 20 years: a journey into the Mists, to the isle of Xotecha.'))}</p>
      </div>
      <div class="gw1a-count" id="a-count" aria-live="polite"><b>${esc(String(c.n))}</b><span>${esc(c.label)}</span><small>${esc(tx('13 janvier 2027', 'January 13, 2027'))}</small></div>
    </section>`;
  };

  const extHtml = () => `
    <dl class="gw1a-facts">${FACTS.map((f) => `<div><dt>${esc(T(f.k))}</dt><dd>${esc(T(f.v))}</dd></div>`).join('')}</dl>
    <div class="gw1a-cols">
      <div>
        <h3 class="gw1a-h">${esc(tx('Ce qu’ArenaNet a annoncé', 'What ArenaNet announced'))}</h3>
        <div class="gw1a-list">${ANNOUNCED.map((a) => `<article class="gw1a-item">${confirmed()}<div><b>${esc(T(a.t))}</b><p>${esc(T(a.d))}</p></div></article>`).join('')}</div>
      </div>
      <div>
        ${video(GAMEPLAY, tx('Le jeu en images', 'Gameplay trailer'))}
        ${video(TRAILER, tx('Bande-annonce', 'Trailer'))}
        <h3 class="gw1a-h">${esc(tx('Pas encore annoncé', 'Not announced yet'))}</h3>
        <div class="gw1a-list">${UNKNOWN.map((u) => `<article class="gw1a-item">${pending()}<p>${esc(T(u))}</p></article>`).join('')}</div>
        <h3 class="gw1a-h">${esc(tx('Se préparer', 'Getting ready'))}</h3>
        <ul class="gsg-list">${PREPARE.map((p) => `<li>${esc(T(p))}</li>`).join('')}</ul>
        <div class="gsg-links"><a class="btn" href="#/gw1-skills">${esc(tx('Ouvrir le Grimoire', 'Open the Skill book'))}</a></div>
      </div>
    </div>`;

  const dungeonHtml = () => `
    <section class="gw1d-top" style="--art:url('${artUrl('golem')}')"><div>
      <h3>${esc(tx('L’Informe, le donjon qui change à chaque partie', 'The Unformed, the dungeon that changes every run'))}</h3>
      <p>${esc(tx('Une jungle de songes partagés où la mémoire prend forme. On y entre presque sans rien, on construit sa barre de compétences en route, et on va le plus loin possible.', 'A jungle of shared dreams where memory takes shape. You enter with almost nothing, build your skill bar along the way, and go as far as you can.'))}</p>
      <button type="button" class="btn primary" data-tab="runs">${esc(tx('Suivre mes parties', 'Track my runs'))}</button></div></section>
    <dl class="gw1d-facts">${RUN_FACTS.map((f) => `<div><dt>${esc(getLang() === 'en' && f.vEn ? f.vEn : f.v)}</dt><dd>${esc(T(f.k))}</dd></div>`).join('')}</dl>
    <p class="gw1a-intro">${esc(tx('Ces chiffres et les étapes « Vu en démo » viennent des parties d’essai organisées par ArenaNet en décembre. Ils peuvent changer d’ici la sortie.', 'These figures and the steps marked “Seen in demo” come from the test runs hosted by ArenaNet in December. They may change before launch.'))}</p>
    <div class="gw1a-cols">
      <div><h3 class="gw1a-h">${esc(tx('Déroulement d’une partie', 'How a run goes'))}</h3>
        <ol class="gw1d-steps">${RUN_STEPS.map((x) => `<li><div><header><b>${esc(T(x.t))}</b>${seen(x.st)}</header><p>${esc(T(x.d))}</p></div></li>`).join('')}</ol></div>
      <div><h3 class="gw1a-h">${esc(tx('Qui vous attend', 'Who awaits you'))}</h3>
        <div class="gw1d-foes">${DWELLERS.map((x) => `<article><span data-zoom><img src="${art(x.img)}" alt="" loading="lazy"></span><div><header><b>${esc(T(x.t))}</b>${seen(x.st)}</header><p>${esc(T(x.d))}</p></div></article>`).join('')}</div>
        <h3 class="gw1a-h">${esc(tx('À compléter à partir du 13 janvier', 'To be filled in from January 13'))}</h3>
        <ul class="gsg-list">${LAUNCH_TODO.map((x) => `<li>${esc(T(x))}</li>`).join('')}</ul></div>
    </div>`;

  const loreHtml = () => `
    <p class="gw1a-intro">${esc(tx('Afterlife se passe dans les Brumes, que les joueurs de Guild Wars connaissent par l’Outre-Monde, la Fissure du Malheur et le Hall des Héros. Ce qui vient de l’annonce officielle est marqué « Annoncé » ; ce qui vient des jeux précédents est marqué « Rappel ».', 'Afterlife takes place in the Mists, which Guild Wars players know through the Underworld, the Fissure of Woe and the Hall of Heroes. What comes from the official announcement is marked “Announced”; what comes from the earlier games is marked “Recap”.'))}</p>
    <div class="gw1a-lore">${LORE.map((c) => `<article class="gw1a-card" id="al-${c.id}">
        ${c.img ? `<img class="gw1a-card-img" src="${esc(c.img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}
        <div class="gw1a-card-b"><header><h3>${esc(T(c.title))}</h3><span>${nature(c.nature)}</span></header>
        <p>${esc(T(c.text))}</p>
        ${c.route ? `<a class="small" href="#/${c.route}">${esc(T(c.routeLabel))} →</a>` : ''}</div>
      </article>`).join('')}</div>
    <h3 class="gw1a-h">${esc(tx('Questions ouvertes', 'Open questions'))}</h3>
    <div class="gw1a-list">${THEORIES.map((x) => `<article class="gw1a-item"><span class="gw3k-st theory">${thumb('theory')}<small>${esc(tx('Théorie', 'Theory'))}</small></span><p>${esc(T(x))}</p></article>`).join('')}</div>`;

  const render = () => {
    dispose?.(); dispose = null;
    root.innerHTML = `
      ${tab === 'ext' ? hero() : ''}
      <div class="gst-tabs gw1a-tabs" role="tablist">${TABS.map(([id, label]) => `<button type="button" role="tab" class="${tab === id ? 'on' : ''}" aria-selected="${tab === id}" data-tab="${id}">${esc(label())}</button>`).join('')}</div>
      <div id="a-body">${tab === 'ext' ? extHtml() : tab === 'dungeon' ? dungeonHtml() : tab === 'lore' ? loreHtml() : ''}</div>
      <p class="small muted gw1a-src">${esc(tx('Sources : annonce officielle d’ArenaNet (3 novembre 2026), page Steam, parties d’essai de décembre 2026, Guild Wars Wiki et Guild Wars 2 Wiki. Images : ArenaNet. Mis à jour le 22 décembre 2026.', 'Sources: official ArenaNet announcement (November 3, 2026), Steam page, December 2026 test runs, Guild Wars Wiki and Guild Wars 2 Wiki. Images: ArenaNet. Updated December 22, 2026.'))}
      ${inGame ? '' : ` <a href="${esc(SOURCE_URL)}" target="_blank" rel="noopener">${esc(tx('Lire l’annonce', 'Read the announcement'))} ↗</a>`}</p>`;
    const body = root.querySelector('#a-body');
    if (tab === 'xotecha') dispose = mountXotecha(body);
    // Chargement asynchrone : si l'onglet a changé entre-temps, le volet est démonté aussitôt
    if (tab === 'runs') mountRuns(body).then((d) => { if (gone || !body.isConnected) d(); else dispose = d; });
  };

  root.addEventListener('click', (e) => {
    const tb = e.target.closest('[data-tab]');
    if (tb) { tab = tb.dataset.tab; state.set('gw1AfterTab', tab); render(); return; }
    const v = e.target.closest('.eg2-vthumb');
    if (v) v.outerHTML = ytFrame(v.closest('.eg2-video').dataset.vid);
  });
  render();
  // Le compte à rebours change au plus une fois par jour : une vérification par heure suffit
  const tick = setInterval(() => { const el = root.querySelector('#a-count b'); if (el) { const c = countdown(); el.textContent = String(c.n); el.nextElementSibling.textContent = c.label; } }, 3600e3);
  return () => { gone = true; clearInterval(tick); dispose?.(); };
}
