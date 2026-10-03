// Guild Wars 3 — Encyclopédie des espèces jouables (GW3-02), strictement d'après les communications d'ArenaNet.

import { t, getLang } from '../i18n.js';
import { esc, fmtDate } from '../util.js';
import { SPECIES, SPECIES_INTRO } from '../gw3/data.js';
import { L } from '../gw3/ui.js';

export async function mount(root) {
  root.innerHTML = `
    <section class="card gw3-intro">
      <h2>${esc(t('gw3.speciesTitle'))}</h2>
      <ul>${SPECIES_INTRO.points.map((p) => `<li>${esc(L(p))}</li>`).join('')}</ul>
      <a class="small" href="${esc(L(SPECIES_INTRO.source))}" target="_blank" rel="noopener">${esc(t('gw3.source'))} : ${esc(t('gw3.speciesSrc'))}</a>
    </section>
    <div class="gw3-species">${SPECIES.map((s) => `
      <article class="card gw3-sp ${s.status}">
        <div class="gw3-sp-img">${s.image ? `<img src="${esc(s.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '<span>?</span>'}</div>
        <div class="gw3-sp-body">
          <div class="row" style="gap:8px;align-items:center"><h3 style="margin:0">${esc(L(s.name))}</h3>
            <span class="gw1-status ${s.status === 'confirmed' ? 'great' : s.status === 'wished' ? 'good' : ''}">${esc(t(`gw3.sp.${s.status}`))}</span></div>
          <p class="gw3-sp-tag">${esc(L(s.tagline))}</p>
          <ul>${s.points.map((p) => `<li>${esc(L(p))}</li>`).join('')}</ul>
          <a class="small" href="${esc(L(s.source))}" target="_blank" rel="noopener">${esc(t('gw3.source'))} : ${esc(s.press || 'guildwars3.com')} · ${esc(fmtDate(s.date, getLang()))}</a>
        </div>
      </article>`).join('')}</div>
    <p class="small muted" style="margin-top:12px">${esc(t('gw3.officialOnly'))}</p>`;
}
