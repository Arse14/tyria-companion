// Guild Wars 1 — onglet « Afterlife » : l'extension annoncée le 3 novembre 2026 (sortie le 13 janvier 2027).
// Deux volets : « L'extension » (compte à rebours, ce qui est annoncé, ce qui reste à confirmer, bande-annonce)
// et « Le lore » (Brumes, Lord Odran, Xotecha, l'Ordre, le Culte d'Odran…). Contenu : gw1/afterlife.js.
// En jeu, aucun lien ne quitte l'appli : la vidéo et la source sont simplement mentionnées.

import * as state from '../state.js';
import { getLang } from '../i18n.js';
import { esc } from '../util.js';
import { inGame } from '../native.js';
import { RELEASE, TRAILER, SOURCE_URL, HERO_ART, FACTS, ANNOUNCED, UNKNOWN, PREPARE, LORE, THEORIES } from '../gw1/afterlife.js';

const T = (o) => (o == null ? '' : typeof o === 'string' ? o : o[getLang() === 'en' ? 'en' : 'fr']);
const tx = (fr, en) => (getLang() === 'en' ? en : fr);

const thumb = (st) => `<i class="gw3k-th ${st}" style="background-image:url('assets/gw3/status/${st}.webp')" aria-hidden="true"></i>`;
const confirmed = () => `<span class="gw3k-st confirmed">${thumb('confirmed')}<small>${esc(tx('Annoncé', 'Announced'))}</small></span>`;
const pending = () => `<span class="gw3k-st">${thumb('theory')}<small>${esc(tx('À venir', 'TBA'))}</small></span>`;
const recall = () => `<span class="gw1-status">${esc(tx('Rappel', 'Recap'))}</span>`;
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

const ytFrame = (id) => `<div class="eg2-vframe"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="${esc(TRAILER.title)}"></iframe></div>`;
const trailer = () => {
  const head = `<div class="gw3a-feat-h"><span class="gw3a-feat-k">▶ ${esc(tx('Bande-annonce', 'Trailer'))}</span><span class="small">ArenaNet</span></div>`;
  if (inGame) return `<div class="gw3a-feat ingame">${head}<p class="small muted">${esc(tx('À regarder dans l’appli sur le bureau.', 'Watch it in the desktop app.'))}</p></div>`;
  return `<div class="gw3a-feat">${head}
    <div class="eg2-video" data-vid="${esc(TRAILER.id)}"><button type="button" class="eg2-vthumb" title="${esc(tx('Lire la vidéo', 'Play video'))}"><img src="https://i.ytimg.com/vi/${esc(TRAILER.id)}/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></button></div>
    <div class="gw3a-feat-m"><small>${esc(TRAILER.title)}</small><a class="gw3a-feat-yt" href="https://www.youtube.com/watch?v=${esc(TRAILER.id)}" target="_blank" rel="noopener">${esc(tx('Ouvrir sur YouTube', 'Open on YouTube'))} ↗</a></div>
  </div>`;
};

export async function mount(root) {
  let tab = state.get('gw1AfterTab') === 'lore' ? 'lore' : 'ext';

  const hero = () => {
    const c = countdown();
    return `<section class="gw1a-hero" style="--art:url('${esc(HERO_ART)}')">
      <div class="gw1a-hero-txt">
        <small>${esc(tx('Extension de Guild Wars · annoncée le 3 novembre 2026', 'Guild Wars expansion · announced November 3, 2026'))}</small>
        <h2>Guild Wars Afterlife</h2>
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
        ${trailer()}
        <h3 class="gw1a-h">${esc(tx('Pas encore annoncé', 'Not announced yet'))}</h3>
        <div class="gw1a-list">${UNKNOWN.map((u) => `<article class="gw1a-item">${pending()}<p>${esc(T(u))}</p></article>`).join('')}</div>
        <h3 class="gw1a-h">${esc(tx('Se préparer', 'Getting ready'))}</h3>
        <ul class="gsg-list">${PREPARE.map((p) => `<li>${esc(T(p))}</li>`).join('')}</ul>
        <div class="gsg-links"><a class="btn" href="#/gw1-skills">${esc(tx('Ouvrir le Grimoire', 'Open the Skill book'))}</a></div>
      </div>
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
    root.innerHTML = `
      ${hero()}
      <div class="gst-tabs" role="tablist">
        <button type="button" role="tab" class="${tab === 'ext' ? 'on' : ''}" aria-selected="${tab === 'ext'}" data-tab="ext">${esc(tx('L’extension', 'The expansion'))}</button>
        <button type="button" role="tab" class="${tab === 'lore' ? 'on' : ''}" aria-selected="${tab === 'lore'}" data-tab="lore">${esc(tx('Le lore', 'The lore'))}</button>
      </div>
      ${tab === 'ext' ? extHtml() : loreHtml()}
      <p class="small muted gw1a-src">${esc(tx('Sources : annonce officielle d’ArenaNet (3 novembre 2026), Guild Wars Wiki et Guild Wars 2 Wiki. Mis à jour le 13 novembre 2026 ; la veille signale chaque nouvelle annonce.', 'Sources: official ArenaNet announcement (November 3, 2026), Guild Wars Wiki and Guild Wars 2 Wiki. Updated November 13, 2026; new announcements are tracked.'))}
      ${inGame ? '' : ` <a href="${esc(SOURCE_URL)}" target="_blank" rel="noopener">${esc(tx('Lire l’annonce', 'Read the announcement'))} ↗</a>`}</p>`;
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
  return () => clearInterval(tick);
}
