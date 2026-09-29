// v0.37 (EVO-07) — Guild Wars 1 : parcours de démarrage (« fil rouge ») pour les nouveaux joueurs.
// Comparatif des campagnes (Prophecies recommandée), étapes à cocher, étape suivante mise en avant,
// liens vers la carte et les onglets de l'application. Progression mémorisée sur ce PC.

import * as state from '../state.js';
import { getLang } from '../i18n.js';
import { esc } from '../util.js';
import { CAMPAIGNS, pathFor } from '../gw1/start-path.js';

const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[getLang() === 'en' ? 'en' : 'fr']);
const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const ICO = {
  map: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  go: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  ext: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  warn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/></svg>',
};

export async function mount(root) {
  let camp = CAMPAIGNS.some((c) => c.id === state.get('gw1StartCamp')) ? state.get('gw1StartCamp') : 'prophecies';
  let open = null;
  const doneSet = () => new Set((state.get('gw1StartDone') || {})[camp] || []);
  const setDone = (id, on) => {
    const all = { ...(state.get('gw1StartDone') || {}) };
    const s = new Set(all[camp] || []);
    if (on) s.add(id); else s.delete(id);
    all[camp] = [...s]; state.set('gw1StartDone', all);
  };

  function render() {
    const steps = pathFor(camp);
    const done = doneSet();
    const next = steps.find((s) => !done.has(s.id));
    if (open == null || !steps.some((s) => s.id === open)) open = next?.id || null;
    const n = steps.filter((s) => done.has(s.id)).length;
    const pct = Math.round((n / steps.length) * 100);
    const where = (s) => {
      if (!s.where) return '';
      if (s.where.map) return `<button type="button" class="btn gst-go" data-map="${s.where.map.c}|${esc(s.where.map.name)}">${ICO.map} ${esc(L(s.where))}</button>`;
      if (s.where.route) return `<a class="btn gst-go" href="#/${s.where.route}">${ICO.go} ${esc(L(s.where))}</a>`;
      return '';
    };
    root.innerHTML = `
      <p class="muted" style="margin:0 0 14px">${esc(tx(
        'Un fil rouge pour bien démarrer Guild Wars : chaque étape dit quoi faire, où aller, pourquoi, et comment savoir que c’est fait. Cochez au fur et à mesure : l’étape suivante reste en évidence.',
        'A guided path to get started in Guild Wars: each step says what to do, where to go, why, and how to know it is done. Tick as you go: the next step stays highlighted.'))}</p>
      <section class="gst-camps" aria-label="${esc(tx('Campagne de départ', 'Starting campaign'))}">${CAMPAIGNS.map((c) => `
        <button type="button" class="gst-camp ${c.id === camp ? 'on' : ''}" data-camp="${c.id}" aria-pressed="${c.id === camp}">
          <span class="gst-cn">${esc(c.name)} <small>${esc(L(c.region))}</small>${c.recommended ? `<em>${esc(tx('Recommandée', 'Recommended'))}</em>` : ''}</span>
          <span class="gst-cp">${esc(L(c.pitch))}</span>
          <span class="gst-cf">${esc(L(c.profs))}</span>
        </button>`).join('')}</section>
      <div class="gst-prog"><span><b>${n} / ${steps.length}</b> ${esc(tx('étapes', 'steps'))}</span><div class="progress" style="flex:1"><div style="width:${pct}%"></div></div><span>${pct} %</span></div>
      ${next ? `<div class="gst-next"><small>${esc(tx('Prochaine étape', 'Next step'))}</small><b>${esc(L(next.title))}</b><button type="button" class="btn primary" data-open="${next.id}">${esc(tx('Voir le détail', 'See details'))}</button></div>`
        : `<div class="gst-next done"><b>${esc(tx('Parcours terminé : bienvenue parmi les vétérans !', 'Path complete: welcome among the veterans!'))}</b></div>`}
      <ol class="gst-steps">${steps.map((s, i) => {
        const ok = done.has(s.id); const isNext = next && s.id === next.id; const isOpen = open === s.id;
        return `<li class="gst-step ${ok ? 'ok' : ''} ${isNext ? 'next' : ''} ${isOpen ? 'open' : ''}" id="gst-${s.id}">
          <div class="gst-sh">
            <label class="gst-chk"><input type="checkbox" data-done="${s.id}" ${ok ? 'checked' : ''}><span class="sr">${esc(tx('Fait', 'Done'))}</span></label>
            <button type="button" class="gst-title" data-open="${s.id}" aria-expanded="${isOpen}"><i>${i + 1}</i>${esc(L(s.title))}${s.warn ? ` <span class="gst-warn" title="${esc(tx('Irréversible', 'Irreversible'))}">${ICO.warn}</span>` : ''}</button>
          </div>
          ${isOpen ? `<div class="gst-body">
            <div><h4>${esc(tx('Quoi faire', 'What to do'))}</h4><p>${esc(L(s.what))}</p></div>
            ${s.where ? `<div><h4>${esc(tx('Où aller', 'Where to go'))}</h4><p>${where(s)}</p></div>` : ''}
            <div><h4>${esc(tx('Pourquoi', 'Why'))}</h4><p>${esc(L(s.why))}</p></div>
            <div><h4>${esc(tx('C’est fait quand…', 'Done when…'))}</h4><p>${esc(L(s.done))}</p></div>
            ${s.link ? `<p class="small"><a href="${esc(s.link.url)}" target="_blank" rel="noopener">${ICO.ext} ${esc(L(s.link))}</a></p>` : ''}
            ${!ok ? `<button type="button" class="btn primary" data-mark="${s.id}">${esc(tx('Marquer comme fait', 'Mark as done'))}</button>` : ''}
          </div>` : ''}
        </li>`;
      }).join('')}</ol>
      <p class="small muted">${esc(tx('Sources : Guild Wars Wiki et gwiki.fr. La progression est enregistrée sur ce PC, séparément pour chaque campagne.', 'Sources: Guild Wars Wiki and gwiki.fr. Progress is saved on this PC, separately for each campaign.'))}</p>`;
  }

  root.addEventListener('click', (e) => {
    const c = e.target.closest('[data-camp]');
    if (c) { camp = c.dataset.camp; state.set('gw1StartCamp', camp); open = null; render(); return; }
    const o = e.target.closest('[data-open]');
    if (o) { const id = o.dataset.open; open = open === id && o.classList.contains('gst-title') ? '' : id; render(); root.querySelector(`#gst-${id}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    const m = e.target.closest('[data-mark]');
    if (m) { setDone(m.dataset.mark, true); open = null; render(); return; }
    const g = e.target.closest('[data-map]');
    if (g) { const [cc, ...name] = g.dataset.map.split('|'); state.set('gw1MapFocus', { c: Number(cc), name: name.join('|') }); location.hash = '#/gw1-map'; }
  });
  root.addEventListener('change', (e) => {
    const d = e.target.closest('[data-done]');
    if (d) { setDone(d.dataset.done, d.checked); if (d.checked && open === d.dataset.done) open = null; render(); }
  });
  render();
}
