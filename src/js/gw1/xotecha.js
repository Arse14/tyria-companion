// Guild Wars Afterlife — Xotecha en images, en attendant la carte du jeu (sortie le 13 janvier 2027).
// Partagé par la page Afterlife (onglet Xotecha) et la carte interactive GW1 (bouton Xotecha).
// Images officielles d'ArenaNet embarquées ; aucun lieu n'est nommé officiellement, les titres sont descriptifs.
// À la sortie : remplacer par un vrai continent dans gw1-map.js (tuiles et points).

import { getLang } from '../i18n.js';
import { esc } from '../util.js';
import { PLACES, art } from './afterlife.js';

const T = (o) => o[getLang() === 'en' ? 'en' : 'fr'];
const tx = (fr, en) => (getLang() === 'en' ? en : fr);

/** Affiche la visionneuse dans `el` : grande image, texte et bande de vignettes. */
export function mountXotecha(el) {
  let i = 0;
  const view = () => {
    const p = PLACES[i];
    return `<figure class="gw1x-big" data-zoom><img src="${art(p.img)}" alt="${esc(T(p.t))}">
      <figcaption><b>${esc(T(p.t))}</b><span>${esc(T(p.d))}</span></figcaption></figure>`;
  };
  el.innerHTML = `
    <div class="gw1x">
      <div class="gw1x-view">${view()}</div>
      <div class="gw1x-strip">${PLACES.map((p, n) => `<button type="button" data-place="${n}" class="${n === i ? 'on' : ''}" aria-pressed="${n === i}"><img src="${art(p.img, true)}" alt=""><span>${esc(T(p.t))}</span></button>`).join('')}</div>
      <p class="gw1x-note">${esc(tx('ArenaNet n’a pas encore montré la carte de l’île. Voici les lieux visibles sur les images officielles ; leurs noms sont des descriptions de l’appli. La carte interactive prendra leur place après la sortie, le 13 janvier 2027.', 'ArenaNet has not shown the island’s map yet. These are the places seen in the official images; their names are the app’s descriptions. The interactive map will replace them after launch on January 13, 2027.'))}</p>
    </div>`;
  const onClick = (e) => {
    const b = e.target.closest('[data-place]'); if (!b) return;
    i = Number(b.dataset.place);
    el.querySelector('.gw1x-view').innerHTML = view();
    el.querySelectorAll('[data-place]').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  };
  el.addEventListener('click', onClick);
  return () => el.removeEventListener('click', onClick);
}
