// Guild Wars 3 — Annuaire des sites de référence (GW3-01).

import { t } from '../i18n.js';
import { esc } from '../util.js';
import { SITES, SITE_GROUPS } from '../gw3/data.js';
import { L } from '../gw3/ui.js';

export async function mount(root) {
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
  root.innerHTML = `<p class="small muted" style="margin:0 0 12px">${esc(t('gw3.sitesIntro'))}</p>
    ${SITE_GROUPS.map((g) => `<h3 class="gw1-hgroup">${esc(L(g.name))}</h3>
      <div class="gw3-sites">${SITES.filter((s) => s.g === g.id).map((s) => `
        <a class="card gw3-site ${g.id}" href="${esc(L(s.url))}" target="_blank" rel="noopener">
          <span class="gw3-site-ico">${esc(L(s.name)).trim().charAt(0)}</span>
          <span><b>${esc(L(s.name))}</b><small class="muted">${esc(host(L(s.url)))} · ${esc(s.lang)}</small><span class="small">${esc(L(s.desc))}</span></span>
        </a>`).join('')}</div>`).join('')}`;
}
