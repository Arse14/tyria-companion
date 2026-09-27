// Guild Wars 3 — Lore officiel (GW3-07) : synthèse des éléments narratifs publiés par ArenaNet,
// chaque bloc avec sa source. Le rappel des jeux précédents est signalé comme tel.

import { t } from '../i18n.js';
import { esc } from '../util.js';
import { LORE } from '../gw3/data.js';
import { L } from '../gw3/ui.js';

export async function mount(root) {
  root.innerHTML = `
    <nav class="chips gw3-toc">${LORE.map((s) => `<a class="chip" href="#" data-go="${s.id}">${esc(L(s.title))}</a>`).join('')}</nav>
    <div class="gw3-lore">${LORE.map((s) => `
      <section class="card gw3-lore-s" id="lore-${s.id}">
        ${s.image ? `<div class="gw3-lore-img" style="background-image:url('${esc(s.image)}')"></div>` : ''}
        <div class="gw3-lore-body">
          <h2>${esc(L(s.title))}${s.recall ? ` <span class="gw1-status">${esc(t('gw3.recall'))}</span>` : ''}</h2>
          ${s.body.map((p) => `<p>${esc(L(p))}</p>`).join('')}
          <a class="small" href="${esc(L(s.source))}" target="_blank" rel="noopener">${esc(t('gw3.source'))} : guildwars3.com</a>
        </div>
      </section>`).join('')}</div>
    <p class="small muted" style="margin-top:12px">${esc(t('gw3.loreNote'))}</p>`;
  root.querySelector('.gw3-toc').addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]'); if (!a) return;
    e.preventDefault();
    root.querySelector(`#lore-${a.dataset.go}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
