// Guild Wars 3 — « Annonce officielle » (ex « Ce qu'on sait ») : registre des faits annoncés (par thème, avec statut et source)
// et chronologie des annonces. Les articles officiels relevés par la veille et absents de la
// chronologie apparaissent en « à classer », pour que la page suive l'actualité toute seule.

import { t, getLang } from '../i18n.js';
import { esc, fmtDate } from '../util.js';
import { SRC, THEMES, STATUS, REGISTER, TIMELINE } from '../gw3/facts.js';
import { getFeed, onFeed } from '../gw3/feed.js';
import { L } from '../gw3/ui.js';

const lang = () => (getLang() === 'en' ? 'en' : 'fr');
/** Date complète, mois seul (« 2026-12 ») ou « à venir » (vide). */
function when(d) {
  if (!d) return t('gw3k.tba');
  if (d.length === 7) return new Date(`${d}-15`).toLocaleDateString(lang() === 'fr' ? 'fr-FR' : 'en-GB', { year: 'numeric', month: 'long' });
  return fmtDate(d, lang());
}
const srcLink = (k) => {
  const s = SRC[k]; if (!s) return '';
  return `<a href="${esc(s.url)}" target="_blank" rel="noopener" class="gw3k-src ${s.official ? 'off' : ''}" title="${esc(L(s.name))}">${s.official ? '◆ ' : ''}${esc(L(s.name))} · ${esc(fmtDate(s.date, lang()))}</a>`;
};
// v0.93 — l'état est montré par une vignette d'art officiel GW3 (assets/gw3/status), le mot reste dessous
const thumb = (st) => `<i class="gw3k-th ${st}" style="background-image:url('assets/gw3/status/${st}.webp')" aria-hidden="true"></i>`;
const badge = (st) => `<span class="gw3k-st ${st}">${thumb(st)}<small>${esc(t(`gw3k.st.${st}`))}</small></span>`;

export async function mount(root) {
  const ui = { tab: 'register', status: 'all', q: '' };
  root.innerHTML = `
    <div class="eg2-tabs gw3k-tabs" id="k-tabs">
      <button class="on" data-tab="register">${esc(t('gw3k.register'))}</button>
      <button data-tab="timeline">${esc(t('gw3k.timeline'))}</button>
    </div>
    <div id="k-body"></div>`;
  const $ = (s) => root.querySelector(s);

  // ---- Registre
  function renderRegister() {
    const q = ui.q.toLowerCase();
    const list = REGISTER.filter((f) => (ui.status === 'all' || f.status === ui.status) && (!q || L(f.text).toLowerCase().includes(q)));
    const count = (st) => REGISTER.filter((f) => st === 'all' || f.status === st).length;
    const sections = THEMES.map((th) => {
      const rows = list.filter((f) => f.theme === th.id);
      if (!rows.length) return '';
      return `<section class="card gw3k-theme" id="k-${th.id}">
        <h2><span class="gw3k-ico">${th.icon}</span>${esc(L(th.name))} <small class="muted">${rows.length}</small></h2>
        <ul class="gw3k-list">${rows.map((f) => `<li class="${f.status}">
          <div class="gw3k-row">${badge(f.status)}<p>${esc(L(f.text))}</p></div>
          <div class="gw3k-srcs">${f.src.map(srcLink).join('')}</div>
        </li>`).join('')}</ul>
      </section>`;
    }).join('');
    $('#k-body').innerHTML = `
      <div class="card gw3k-intro">
        <p>${esc(t('gw3k.intro'))}</p>
        <div class="gw3k-legend">${STATUS.map((s) => `<span>${thumb(s)} <b class="gw3k-lg ${s}">${esc(t(`gw3k.st.${s}`))}</b> ${esc(t(`gw3k.help.${s}`))}</span>`).join('')}</div>
      </div>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin:12px 0">
        <div class="chips" id="k-status">${['all', ...STATUS].map((s) => `<button class="chip ${ui.status === s ? 'on' : ''}" data-status="${s}">${s === 'all' ? '' : thumb(s)}${esc(s === 'all' ? t('gw3.allSources') : t(`gw3k.st.${s}`))} <small class="muted">${count(s)}</small></button>`).join('')}</div>
        <input class="input" id="k-q" value="${esc(ui.q)}" placeholder="${esc(t('gw3k.search'))}" style="flex:1;min-width:200px">
      </div>
      <nav class="chips gw3-toc" id="k-toc">${THEMES.map((th) => `<a class="chip" href="#" data-go="${th.id}">${th.icon} ${esc(L(th.name))}</a>`).join('')}</nav>
      <div class="gw3k-themes">${sections || `<div class="notice">${esc(t('common.noResult'))}</div>`}</div>
      <p class="small muted" style="margin-top:12px">${esc(t('gw3k.note'))}</p>`;
    $('#k-q').addEventListener('input', (e) => { ui.q = e.target.value.trim(); renderRegister(); $('#k-q').focus(); });
  }

  // ---- Chronologie
  function renderTimeline() {
    const known = new Set(TIMELINE.map((e) => SRC[e.src]?.url).filter(Boolean));
    const slug = (u) => (u || '').replace(/\/(fr|en|en-gb|de|es)\//, '/en/').replace(/\?.*$/, '');
    const extra = getFeed().items
      .filter((i) => i.kind === 'article' && i.source === 'gw3' && ![...known].some((k) => slug(k) === slug(i.url)))
      .map((i) => ({ date: (i.date || '').slice(0, 10), kind: 'official', title: i.title, url: i.url, unsorted: true }));
    const all = [...TIMELINE.map((e) => ({ ...e, url: SRC[e.src]?.url })), ...extra]
      .sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
    const today = new Date().toISOString().slice(0, 10);
    let lastMonth = '';
    const items = all.map((e) => {
      const month = e.date ? e.date.slice(0, 7) : 'future';
      const head = month !== lastMonth ? `<li class="gw3k-month">${esc(month === 'future' ? t('gw3k.future') : new Date(`${month}-15`).toLocaleDateString(lang() === 'fr' ? 'fr-FR' : 'en-GB', { year: 'numeric', month: 'long' }))}</li>` : '';
      lastMonth = month;
      const future = !e.date || e.date > today;
      return `${head}<li class="gw3k-ev ${e.kind} ${future ? 'future' : ''} ${e.unsorted ? 'unsorted' : ''}">
        <time>${esc(e.date && e.date.length === 10 ? fmtDate(e.date, lang()) : when(e.date))}</time>
        <div class="gw3k-ev-body">
          <b>${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(L(e.title))}</a>` : esc(L(e.title))}</b>
          <span class="gw3k-kind">${esc(t(`gw3k.kind.${e.kind}`))}${e.unsorted ? ` · ${esc(t('gw3k.unsorted'))}` : ''}</span>
          ${e.summary ? `<p>${esc(L(e.summary))}</p>` : ''}
        </div>
      </li>`;
    }).join('');
    $('#k-body').innerHTML = `
      <div class="card gw3k-intro"><p>${esc(t('gw3k.tlIntro'))}</p>
        <div class="gw3k-legend">${['official', 'event', 'press', 'future'].map((k) => `<span><i class="gw3k-dot ${k}"></i> ${esc(t(`gw3k.kind.${k}`))}</span>`).join('')}</div></div>
      <ol class="gw3k-tl">${items}</ol>`;
  }

  function render() { (ui.tab === 'register' ? renderRegister : renderTimeline)(); }

  root.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]');
    if (tab) { ui.tab = tab.dataset.tab; $('#k-tabs').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === tab)); render(); return; }
    const st = e.target.closest('[data-status]');
    if (st) { ui.status = st.dataset.status; renderRegister(); return; }
    const go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); $(`#k-${go.dataset.go}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  const off = onFeed(() => { if (ui.tab === 'timeline') renderTimeline(); });
  render();
  return off;
}
