// v0.98 — Page « Favoris » (GW1 et GW2) : tout ce que le joueur a marqué d'une étoile, rangé par onglet d'origine.

import * as state from '../state.js';
import * as F from '../favs.js';
import { t, tr, getLang } from '../i18n.js';
import { esc, debounce, fmtDuration, fmtLocalTime, fmtNumber } from '../util.js';
import { copyWithToast, toast } from '../ui.js';

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const loc = () => (getLang() === 'en' ? 'en-GB' : 'fr-FR');

/** @param {'gw1'|'gw2'} game  @param {{ order: string[], icon: (id:string)=>string }} menu ordre et icônes du menu */
export async function mountFavorites(root, game, menu) {
  let only = 'all', q = '', sort = state.get('favSort') || 'recent';
  let rows = [];
  const extra = await loaders[game]();

  root.innerHTML = `
    <div class="fav-bar">
      <input class="input" id="fv-q" type="search" placeholder="${esc(t('fav.search'))}" autocomplete="off">
      <label class="small muted">${esc(t('fav.sort'))} <select class="input" id="fv-sort">${['recent', 'name'].map((k) => `<option value="${k}" ${k === sort ? 'selected' : ''}>${esc(t(`fav.sort.${k}`))}</option>`).join('')}</select></label>
    </div>
    <div class="chips fav-chips" id="fv-chips"></div>
    <div class="fav-body"><div id="fv-body"></div></div>`;
  const $ = (s) => root.querySelector(s);

  const collect = async () => { rows = [...F.list(game), ...(await extra.more())]; };

  function render() {
    const by = new Map(menu.order.map((k) => [k, rows.filter((r) => r.k === k)]).filter(([, l]) => l.length));
    if (only !== 'all' && !by.has(only)) only = 'all';
    $('.fav-bar').hidden = $('#fv-chips').hidden = !rows.length;
    $('#fv-chips').innerHTML = [['all', rows.length], ...[...by].map(([k, l]) => [k, l.length])].map(([k, n]) =>
      `<button class="chip ${only === k ? 'on' : ''}" data-only="${k}" aria-pressed="${only === k}">${esc(k === 'all' ? t('fav.all') : t(`nav.${k}`))} <b>${n}</b></button>`).join('');
    if (!rows.length) {
      $('#fv-body').innerHTML = `<div class="card fav-empty">${F.STAR}<h2>${esc(t('fav.empty'))}</h2><p>${esc(t(`fav.emptyHow.${game}`))}</p></div>`;
      return;
    }
    const nq = norm(q);
    const html = [...by].filter(([k]) => only === 'all' || k === only).map(([k, l]) => {
      const hit = l.filter((r) => !nq || norm(`${r.n} ${r.s}`).includes(nq));
      if (!hit.length) return '';
      hit.sort(sort === 'name' ? (a, b) => a.n.localeCompare(b.n) : (a, b) => (b.at || 0) - (a.at || 0));
      return `<section class="fav-sec ${hit.length < 3 ? 'half' : ''}" data-sec="${k}">
        <header>${menu.icon(k)}<h2>${esc(t(`nav.${k}`))}</h2><span class="fav-n">${hit.length}</span><i></i><a href="#/${k}">${esc(t('fav.openTab'))}</a></header>
        <div class="fav-grid">${hit.map((r) => card(r, extra)).join('')}</div></section>`;
    }).join('');
    $('#fv-body').innerHTML = html || `<div class="notice">${esc(t('common.noResult'))}</div>`;
  }

  root.addEventListener('click', async (e) => {
    const c = e.target.closest('[data-only]'); if (c) { only = c.dataset.only; render(); return; }
    const cp = e.target.closest('[data-copy]'); if (cp) { copyWithToast(cp.dataset.copy); return; }
    const el = e.target.closest('[data-fk]'); if (!el) return;
    const r = rows.find((x) => x.k === el.dataset.fk && String(x.id) === el.dataset.fid); if (!r) return;
    if (e.target.closest('[data-rm]')) {
      if (extra.remove?.[r.k]) extra.remove[r.k](r); else F.toggle(r);
      await collect(); render(); toast(esc(t('fav.removed', { n: r.n })));
    } else if (e.target.closest('.fav-open')) extra.open(r);
  });
  $('#fv-q').addEventListener('input', debounce((e) => { q = e.target.value.trim(); render(); }, 100));
  $('#fv-sort').addEventListener('change', (e) => { sort = e.target.value; state.set('favSort', sort); render(); });

  await collect(); render();
  const detach = extra.wire?.($('#fv-body'));
  const tick = extra.tick ? setInterval(() => extra.tick(root), 1000) : 0;
  return () => { clearInterval(tick); detach?.(); };
}

function card(r, extra) {
  const x = extra.card?.[r.k]?.(r) || {};
  const icon = x.icon || (r.i ? `<img src="${esc(r.i)}" alt="" loading="lazy">` : F.STAR);
  return `<article class="fav-card ${x.cls || ''}" data-fk="${r.k}" data-fid="${esc(r.id)}" ${x.color ? `style="--pc:${x.color}"` : ''}>
    <button type="button" class="fav-open"><span class="fav-ico">${icon}</span>
      <span class="fav-tx"><b>${esc(r.n)}</b><small>${esc(x.sub ?? r.s ?? '')}</small>${x.foot || ''}</span></button>
    ${x.side || ''}
    <button type="button" class="fav-star on" data-rm title="${esc(t('fav.remove'))}" aria-label="${esc(t('fav.remove'))}">${F.STAR}</button>
  </article>`;
}
const bar = (pct, txt) => `<span class="fav-prog"><span class="leg-prog"><span style="width:${pct}%"></span></span><em>${esc(txt)}</em></span>`;

// ------------------------------------------------------------------ ce que chaque jeu ajoute aux cartes
const loaders = {
  async gw2() {
    const [{ EVENTS, status }, A, SC, specs] = await Promise.all([import('../data/events.js'), import('../achievements.js'), import('../snowcrows.js'), import('../data/specs.js')]);
    const builds = await SC.loadCatalog().then((c) => new Map(c.builds.map((b) => [b.href, b]))).catch(() => new Map());
    let defs = new Map(), prog = null;
    const count = (s) => (s.state === 'active' ? t('fav.endsIn', { d: fmtDuration(s.secs) }) : t('fav.startsIn', { d: fmtDuration(s.secs) }));
    const ev = new Map(EVENTS.map((e) => [e.id, e]));
    return {
      async more() {
        const ids = state.get('achFav') || [];
        if (ids.length) [defs, prog] = await Promise.all([A.getDefs(ids).catch(() => new Map()), A.loadProgress().catch(() => null)]);
        // Anciens favoris sans date : on garde leur ordre d'ajout
        return [
          ...ids.map((id, i) => { const d = defs.get(id); return { k: 'achievements', id, n: d?.name || `#${id}`, s: String(d?.requirement || '').replace(/<[^>]+>/g, ''), i: d?.icon || 'https://render.guildwars2.com/file/E00460A2CAD85D47406EAB4213D1010B3E80C9B0/42675.png', at: i }; }),
          ...(state.get('favorites') || []).filter((id) => ev.has(id)).map((id, i) => { const e = ev.get(id); return { k: 'timers', id, n: tr(e.name), s: tr(e.map), i: 'https://render.guildwars2.com/file/1273C427032320DDDB63062C140E72DCB0D9B411/502087.png', at: i }; }),
        ];
      },
      card: {
        achievements(r) {
          const d = defs.get(r.id); if (!d || !prog) return {};
          const p = A.progressOf(d, prog.get(r.id));
          return { cls: p.done ? 'done' : '', foot: bar(p.pct, p.done ? t('fav.done') : `${fmtNumber(p.current)} / ${fmtNumber(p.max)}`) };
        },
        timers(r) {
          const s = status(ev.get(r.id));
          return { sub: `${r.s} · ${fmtLocalTime(s.start)}`, foot: `<span class="fav-count ${s.state}" data-ev="${esc(r.id)}">${esc(count(s))}</span>` };
        },
        builds(r) {
          const b = builds.get(r.id); if (!b) return {};
          const e = specs.eliteFromCode(b.code) || specs.eliteFromText(`${b.h1 || ''} ${b.name}`);
          const prof = SC.profApi(b.prof);
          return {
            color: specs.PROF_COLORS[prof], icon: specs.specBadge(prof, e, { size: 44, lang: getLang() }),
            sub: `${specs.ELITES[e] ? tr(specs.ELITES[e]) : t(`prof.${prof}`, {}, prof)} · ${(b.tags || '').split(' ').filter(Boolean).map((x) => t(`sc.role.${x}`, {}, x)).join(', ')}`,
            foot: `<span class="fav-tags">${b.bmax ? `<em>${fmtNumber(b.bmax)} DPS</em>` : ''}${b.diff ? `<em class="st">${'★'.repeat(b.diff)}<i>${'★'.repeat(5 - b.diff)}</i></em>` : ''}</span>`,
          };
        },
        'gw2-grimoire': (r) => ({ color: specs.PROF_COLORS[r.p] }),
        map: (r) => ({ foot: r.code ? `<span class="fav-tags"><em class="mono">${esc(r.code)}</em></span>` : '', side: r.code ? `<button type="button" class="btn fav-copy" data-copy="${esc(r.code)}">${esc(t('common.copy'))}</button>` : '' }),
      },
      remove: {
        achievements: (r) => state.set('achFav', state.get('achFav').filter((x) => x !== r.id)),
        timers: (r) => state.toggleInList('favorites', r.id),
      },
      open(r) {
        if (r.k === 'achievements') { A.goToAchievements({ id: r.id }); return; }
        if (r.k === 'builds') state.set('buildsView', 'meta');
        if (r.k === 'masteries') state.set('mstRegion', r.r);
        if (r.k === 'armory') { state.set('legView', 'catalog'); state.set('legLast', { id: r.id, at: Date.now() }); }
        if (r.k === 'map') state.set('mapFocus', { at: Date.now(), coord: r.xy, code: r.code });
        F.goTo(r.k, r.id);
      },
      tick(root) { root.querySelectorAll('[data-ev]').forEach((el) => { const s = status(ev.get(el.dataset.ev)); el.textContent = count(s); el.className = `fav-count ${s.state}`; }); },
    };
  },

  async gw1() {
    const [{ loadSkills, costsHtml, attachSkillHover, hideSkillHover }, C, { TITLES }] = await Promise.all([import('../gw1/skills.js'), import('../gw1/constants.js'), import('../gw1/titles.js')]);
    const db = await loadSkills();
    return {
      more: async () => [],
      card: {
        'gw1-skills'(r) {
          const s = db.byId.get(Number(r.id)); if (!s) return {};
          return { color: C.PROFESSIONS[s.prof]?.color, icon: `<img class="gw1-skill ${s.elite ? 'elite' : ''}" data-skill="${s.id}" src="${C.skillIcon(s.id)}" alt="">`, foot: `<span class="gw1-costs mini">${costsHtml(s)}</span>` };
        },
        'gw1-builds': (r) => ({ color: C.PROFESSIONS[r.prof]?.color, icon: `<img src="${C.profIcon(r.prof)}" alt="">`, foot: `<span class="fav-skills">${(r.sk || []).map((id) => (id ? `<img data-skill="${id}" class="${db.byId.get(id)?.elite ? 'elite' : ''}" src="${C.skillIcon(id)}" alt="">` : '<i></i>')).join('')}</span>` }),
        'gw1-heroes'(r) {
          const got = !!state.get('gw1Heroes')?.[r.id]?.got;
          return { color: C.PROFESSIONS[r.prof]?.color, icon: `<img src="${C.profIcon(r.prof)}" alt="">`, foot: `<span class="fav-tags"><em class="${got ? 'ok' : ''}">${esc(t(got ? 'gw1h.recruitedOne' : 'fav.toRecruit'))}</em></span>` };
        },
        'gw1-titles'(r) {
          const ti = TITLES.find((x) => x.key === r.id); if (!ti || ti.key === 'kobd') return {};
          const pts = Number(state.get('gw1Titles')?.[r.id]) || 0;
          const next = ti.ranks.find((x) => pts < x[0]);
          const rank = ti.ranks.filter((x) => pts >= x[0]).length;
          return { cls: next ? '' : 'done', sub: t('ti.rankOf', { r: rank, m: ti.ranks.length }), foot: bar(next ? Math.round((pts / next[0]) * 100) : 100, next ? `${pts.toLocaleString(loc())} / ${next[0].toLocaleString(loc())}` : t('ti.maxed')) };
        },
      },
      open(r) {
        if (r.k === 'gw1-map') state.set('gw1MapFocus', { c: r.c, name: r.n, boss: !!r.boss });
        if (r.k === 'gw1-endgame') {
          const [tab, id] = r.id.includes(':') ? r.id.split(':') : ['zones', r.id];
          state.set('gw1EgGo', { tab, [{ armor: 'set', weapons: 'wpn' }[tab] || 'zone']: id });
        }
        F.goTo(r.k, r.id);
      },
      wire(el) { const off = attachSkillHover(el, (id) => db.byId.get(id), () => ({})); return () => { off(); hideSkillHover(); }; },
    };
  },
};
