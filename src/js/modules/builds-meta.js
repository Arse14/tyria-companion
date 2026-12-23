// Builds méta SnowCrows (BLD-04) et comparateur avec l'équipement d'un personnage (BLD-05).

import { star, takeGo } from '../favs.js';
import * as state from '../state.js';
import * as api from '../api.js';
import { t } from '../i18n.js';
import { esc, itemLabel, fmtNumber } from '../util.js';
import { loading, errorBox, keyGate, copyWithToast, toast } from '../ui.js';
import { has } from '../session.js';
import { characters } from '../inventory.js';
import * as SC from '../snowcrows.js';
import * as MS from '../gw2/meta-sheet.js';
import { specBadge, eliteFromCode, eliteFromText, PROF_COLORS, ELITES, charElite } from '../data/specs.js';
import { getLang as lang } from '../i18n.js';
import { BALANCE } from '../data/gw2-balance.js';

const ROLE_TAGS = ['Power', 'Condition', 'Quickness', 'Alacrity', 'Healer', 'Tank'];
// v0.34 (EVO-01) — difficulté en étoiles (échelle Snow Crows 1 à 5)
const stars = (n) => `<span class="sc-stars" aria-label="${n}/5">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;

export async function renderMeta(el) {
  el.innerHTML = loading();
  let cat;
  try { cat = await SC.loadCatalog(); } catch (e) { el.innerHTML = errorBox(e); return; }
  // v0.71 — un guide End-Game peut pré-remplir le rôle et une recherche (nom du build Snow Crows, ex. « heal-alacrity-druid »)
  const preQ = (state.get('scQueryPreset') || '').replace(/-/g, ' ');
  const f = { prof: state.get('scProf') || 'all', role: state.get('scRolePreset') || 'all', q: preQ, diff: new Set(state.get('scDiff') || []), sort: state.get('scSort') || 'prof' };
  if (state.get('scRolePreset')) state.set('scRolePreset', null); // pré-filtre venu d'un guide de boss (Endgame)
  if (state.get('scQueryPreset')) state.set('scQueryPreset', '');
  let open = takeGo('builds');

  el.innerHTML = `
    <div class="card sc-head">
      <div class="small muted" id="sc-status" style="flex:1"></div>
      <button class="btn" id="sc-sync">${esc(t('sc.sync'))}</button>
    </div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin:10px 0">
      <div class="chips" id="sc-prof"></div>
    </div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">
      <div class="chips" id="sc-role"></div>
      <input class="input" id="sc-q" placeholder="${esc(t('sc.search'))}" value="${esc(f.q)}" style="flex:1;min-width:200px">
    </div>
    <div class="row sc-diffbar" style="gap:8px;flex-wrap:wrap;margin-bottom:12px;align-items:center">
      <span class="small muted">${esc(t('sc.difficulty'))}</span><div class="chips" id="sc-diff"></div>
      <label class="small muted row" style="gap:6px;margin-left:auto">${esc(t('sc.sortBy'))}
        <select class="input" id="sc-sort" style="width:auto">${['prof', 'dps', 'easy', 'hard'].map((k) => `<option value="${k}" ${f.sort === k ? 'selected' : ''}>${esc(t(`sc.sort.${k}`))}</option>`).join('')}</select></label>
    </div>
    <div class="sc-split"><div id="sc-list"></div><div id="sc-detail"><div class="notice">${esc(t('sc.pick'))}</div></div></div>`;
  const $ = (s) => el.querySelector(s);

  const status = () => {
    $('#sc-status').innerHTML = `${esc(t('sc.status', { n: cat.builds.length, date: new Date(cat.updated).toLocaleDateString() }))}
      · <a href="https://snowcrows.com/builds/raids" target="_blank" rel="noopener">snowcrows.com</a>`;
  };
  const filters = () => {
    $('#sc-prof').innerHTML = ['all', ...SC.PROFS].map((p) => `<button class="chip ${f.prof === p ? 'on' : ''}" data-prof="${p}">${esc(p === 'all' ? t('sc.allProfs') : t(`prof.${SC.profApi(p)}`, {}, SC.profApi(p)))}</button>`).join('');
    $('#sc-diff').innerHTML = `<button class="chip ${f.diff.size ? '' : 'on'}" data-diff="all">${esc(t('sc.allDiff'))}</button>`
      + [1, 2, 3, 4, 5].map((n) => `<button class="chip ${f.diff.has(n) ? 'on' : ''}" data-diff="${n}" title="${esc(t(`sc.diff.${n}`))} (${SC.DIFF_EN[n]})">${stars(n)}</button>`).join('');
    $('#sc-role').innerHTML = ['all', ...ROLE_TAGS].map((r) => `<button class="chip ${f.role === r ? 'on' : ''}" data-role="${r}">${esc(r === 'all' ? t('sc.allRoles') : t(`sc.role.${r}`, {}, r))}</button>`).join('');
  };
  const title = (b) => (b.parent ? `${b.parent} — ${b.name}` : b.name);
  // v0.35 (EVO-02) — spécialisation d'élite (code de modèle, sinon titre) → pastille officielle + couleur de profession
  const eliteOf = (b) => (b._elite !== undefined ? b._elite : (b._elite = eliteFromCode(b.code) || eliteFromText(`${b.h1 || ''} ${b.parent || ''} ${b.name}`)));
  const badge = (b, size, label) => specBadge(SC.profApi(b.prof), eliteOf(b), { size, lang: lang(), label });
  const specName = (b) => { const e = ELITES[eliteOf(b)]; return e ? (lang() === 'en' ? e.en : e.fr) : t(`prof.${SC.profApi(b.prof)}`, {}, b.prof); };
  const byDefault = (a, b) => a.prof.localeCompare(b.prof) || (a.parent || a.name).localeCompare(b.parent || b.name) || (a.parent ? 1 : 0) - (b.parent ? 1 : 0);
  const SORTS = {
    prof: byDefault,
    dps: (a, b) => (b.bmax || 0) - (a.bmax || 0) || byDefault(a, b),
    easy: (a, b) => (a.diff || 9) - (b.diff || 9) || (b.bmax || 0) - (a.bmax || 0),
    hard: (a, b) => (b.diff || 0) - (a.diff || 0) || (b.bmax || 0) - (a.bmax || 0),
  };
  // Fiche antérieure au dernier équilibrage et dont une aptitude choisie a été remplacée ou déplacée : on prévient.
  const balanceNote = (b, S) => {
    if (Date.parse(b.date) >= Date.parse(`${BALANCE.date}T00:00:00`)) return '';
    const names = S.specs.flatMap((s) => s.chosen || []).filter((id) => BALANCE.traits.includes(id)).map((id) => S.traits.get(id)?.name).filter(Boolean);
    if (!names.length) return '';
    const date = new Date(`${BALANCE.date}T00:00:00`).toLocaleDateString(lang() === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
    return `<section class="card bm-old">${esc(lang() === 'en'
      ? `Snow Crows has not revised this build since the ${date} balance update, which replaced or moved some of its traits. Check these before copying the code: ${names.join(', ')}.`
      : `Snow Crows n’a pas revu cette fiche depuis l’équilibrage du ${date}, qui a remplacé ou déplacé certaines de ses aptitudes. À vérifier avant de copier le code : ${names.join(', ')}.`)}</section>`;
  };
  const list = () => {
    const q = f.q.toLowerCase();
    const items = cat.builds.filter((b) => (f.prof === 'all' || b.prof === f.prof) && (f.role === 'all' || (b.tags || '').includes(f.role))
      && (!f.diff.size || f.diff.has(b.diff))
      && (!q || `${title(b)} ${b.tags}`.toLowerCase().includes(q)))
      .sort(SORTS[f.sort] || byDefault);
    $('#sc-list').innerHTML = items.map((b) => `<button class="sc-item ${open === b.href ? 'on' : ''} ${b.parent ? 'variant' : ''}" data-href="${esc(b.href)}" style="--pc:${PROF_COLORS[SC.profApi(b.prof)] || 'var(--border)'}">
      <span class="sc-name">${badge(b, b.parent ? 18 : 22)} ${esc(b.parent ? b.name : b.h1 || b.name)}${b.parent ? ` <small class="muted">(${esc(t('sc.variant'))})</small>` : ''}</span>
      <span class="small muted">${esc(specName(b))} · ${esc(b.date)} · ${b.bmax ? `<b class="sc-dps">${fmtNumber(b.bmax)} DPS</b>` : `<i class="sc-nobench">${esc(t('sc.benchPending'))}</i>`}</span>
      ${b.diff ? `<span class="sc-dlv" title="${esc(t('sc.difficulty'))} : ${esc(t(`sc.diff.${b.diff}`))} (${SC.DIFF_EN[b.diff]})">${stars(b.diff)} <small>${esc(t(`sc.diff.${b.diff}`))}</small></span>` : ''}
      ${!b.parent ? `<span class="sc-tags">${(b.tags || '').split(' ').filter(Boolean).map((tg) => `<span class="badge">${esc(t(`sc.role.${tg}`, {}, tg))}</span>`).join('')}</span>` : ''}
    </button>`).join('') || `<div class="notice">${esc(t('common.noResult'))}</div>`;
  };

  // v0.62 — fiche « de jeu » (proposition A) : en-tête, barre de compétences + vidéo, aptitudes, équipement en 3 blocs, comparateur
  async function detail(b) {
    const box = $('#sc-detail');
    box.innerHTML = loading();
    try {
      const gear = SC.gearBySlot(b.gear || []);
      const ids = [...new Set(gear.flatMap((g) => [g.id, ...g.ups]))];
      const statIds = [...new Set(gear.map((g) => g.stat).filter(Boolean))];
      const [items, stats] = await Promise.all([api.items(ids), api.getMany('/v2/itemstats', statIds)]);
      const statLabel = (g) => (g.stat && stats.get(g.stat)?.name) || g.statName || '';
      const S = await MS.loadSheet(b, gear, items).catch(() => ({ skills: new Map(), traits: new Map(), specs: [], bar: null, sets: [] }));
      const weaponsTxt = S.sets.map((st) => [st.main, st.off].filter(Boolean).map(MS.weaponName).join(' + ')).join(' / ');
      box.innerHTML = `<div class="bm">
        <div class="card bm-head" style="--pc:${PROF_COLORS[SC.profApi(b.prof)] || 'var(--gold)'}">
          ${badge(b, 56)}
          <div class="bm-htx"><small>${esc(specName(b))} · ${esc(t(`prof.${SC.profApi(b.prof)}`, {}, b.prof))}${(b.tags || '').split(' ').filter(Boolean).map((tg) => ` · ${esc(t(`sc.role.${tg}`, {}, tg))}`).join('')}</small>
            <h2>${esc(b.parent ? `${b.parent} — ${b.name}` : (b.h1 || b.name))}</h2>
            <div class="bm-chips">${weaponsTxt ? `<span class="bm-chip w">${esc(weaponsTxt)}</span>` : ''}${b.bmax ? `<span class="bm-chip d">${fmtNumber(b.bmax)} DPS</span>` : `<span class="bm-chip">${esc(t('sc.benchPending'))}</span>`}
              ${b.diff ? `<span class="bm-chip" title="${SC.DIFF_EN[b.diff]}">${stars(b.diff)} ${esc(t(`sc.diff.${b.diff}`))}</span>` : ''}<span class="muted small">${esc(t('sc.updated'))} ${esc(b.date)}</span></div></div>
          <div class="bm-hact">${star({ k: 'builds', id: b.href, n: b.parent ? `${b.parent} — ${b.name}` : (b.h1 || b.name), s: specName(b) }, { label: true })}${b.code ? `<button class="btn primary" id="sc-copy">${esc(t('sc.copyCode'))}</button>` : ''}<a class="small" href="https://snowcrows.com${esc(b.href)}" target="_blank" rel="noopener">${esc(t('sc.open'))} ↗</a></div>
        </div>
        ${balanceNote(b, S)}
        <div class="bm-row2">
          <section class="card"><h3 class="bm-h">${esc(lang() === 'en' ? 'Skill bar' : 'Barre de compétences')}</h3>${MS.skillBarHtml(S)}</section>
          <section class="card"><h3 class="bm-h">${esc(lang() === 'en' ? 'Rotation video' : 'Rotation en vidéo')}</h3>${MS.videoHtml(b)}</section>
        </div>
        <section class="card"><h3 class="bm-h">${esc(lang() === 'en' ? 'Traits' : 'Aptitudes')}</h3>${MS.traitsHtml(S)}</section>
        ${MS.gearHtml(gear, items, statLabel)}
        <section class="card"><h3 class="bm-h">${esc(t('sc.compare'))}</h3><div id="sc-cmp"></div></section>
      </div>`;
      box.querySelector('#sc-copy')?.addEventListener('click', () => copyWithToast(b.code, b.h1 || b.name));
      MS.wireSheet(box, S, b);
      compare(box.querySelector('#sc-cmp'), b, gear, items, stats);
    } catch (e) { box.innerHTML = errorBox(e); }
  }

  // ---------------------------------------------------------------- BLD-05 comparateur
  async function compare(box, b, gear, scItems, scStats) {
    const gate = keyGate(['characters', 'builds']);
    if (gate) { box.innerHTML = gate; return; }
    box.innerHTML = loading();
    try {
      const chars = (await characters()).filter((c) => c.profession === SC.profApi(b.prof));
      if (!chars.length) { box.innerHTML = `<div class="small muted">${esc(t('sc.noChar', { prof: t(`prof.${SC.profApi(b.prof)}`, {}, b.prof) }))}</div>`; return; }
      let name = state.get('scCmpChar');
      if (!chars.some((c) => c.name === name)) name = chars[0].name;
      const cur = chars.find((x) => x.name === name);
      box.innerHTML = `<div class="row" style="gap:8px;margin-bottom:8px">${specBadge(cur.profession, charElite(cur), { size: 26, lang: lang(), label: true })}<select class="input" id="sc-char" style="width:auto">${chars.map((c) => `<option ${c.name === name ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div><div id="sc-cmp-t">${loading()}</div>`;
      box.querySelector('#sc-char').addEventListener('change', (e) => { state.set('scCmpChar', e.target.value); compare(box, b, gear, scItems, scStats); });
      const c = chars.find((x) => x.name === name);
      const eqTab = (c.equipment_tabs || []).find((x) => x.is_active) || c.equipment_tabs?.[0];
      const mine = eqTab?.equipment || c.equipment || [];
      const bySlot = new Map(mine.map((e) => [e.slot, e]));
      const myItems = await api.items([...new Set(mine.flatMap((e) => [e.id, ...(e.upgrades || [])]))]);
      const statOf = (e) => e?.stats?.id || myItems.get(e?.id)?.details?.infix_upgrade?.id || null;
      const myStatIds = [...new Set(mine.map(statOf).filter(Boolean))];
      const allStatIds = [...new Set([...myStatIds, ...gear.map((g) => g.stat).filter(Boolean)])];
      const statsEn = await api.getMany('/v2/itemstats', allStatIds, { langCode: 'en' });
      const statsLoc = await api.getMany('/v2/itemstats', myStatIds);
      const norm = (s) => String(s || '').toLowerCase().replace(/[’']s$/, '').trim();
      const rows = gear.filter((g) => g.api).map((g) => {
        const e = bySlot.get(g.api);
        const wantStat = g.stat ? norm(statsEn.get(g.stat)?.name) : null;
        const haveStat = e ? norm(statsEn.get(statOf(e))?.name) : null;
        const statOk = !wantStat || (haveStat && haveStat === wantStat);
        const itemOk = g.api === 'Relic' ? e?.id === g.id : true;
        const wantUps = g.ups; const haveUps = e?.upgrades || [];
        const upOk = wantUps.every((u) => haveUps.includes(u));
        return { g, e, ok: !!e && statOk && itemOk && upOk, statOk: !!e && statOk, upOk, wantUps, haveUps };
      });
      const okN = rows.filter((r) => r.ok).length;
      const pct = rows.length ? Math.round((okN / rows.length) * 100) : 0;
      box.querySelector('#sc-cmp-t').innerHTML = `
        <div class="row" style="gap:10px;align-items:center;margin-bottom:6px"><b>${esc(t('sc.match', { pct }))}</b><div class="progress" style="flex:1"><div style="width:${pct}%"></div></div></div>
        <table class="data"><thead><tr><th>${esc(t('sc.slot'))}</th><th>${esc(t('sc.recommended'))}</th><th>${esc(t('sc.yours'))}</th><th></th></tr></thead><tbody>
        ${rows.map((r) => `<tr class="${r.ok ? '' : 'sc-diff'}"><td class="small muted">${esc(t(`slot.${r.g.api}`, {}, r.g.slot))}</td>
          <td class="small">${esc((r.g.stat && scStats.get(r.g.stat)?.name) || r.g.statName)}${r.wantUps.length ? `<div class="muted">${r.wantUps.map((u) => esc(scItems.get(u)?.name || `#${u}`)).join(' · ')}</div>` : ''}</td>
          <td class="small">${r.e ? `${esc(statsLoc.get(statOf(r.e))?.name || myItems.get(r.e.id)?.name || '—')}${r.haveUps.length ? `<div class="muted">${r.haveUps.map((u) => esc(myItems.get(u)?.name || `#${u}`)).join(' · ')}</div>` : ''}` : `<span class="muted">${esc(t('sc.empty'))}</span>`}</td>
          <td>${r.ok ? '<span class="tp-trend up">✓</span>' : `<span class="tp-trend down" title="${esc(!r.statOk ? t('sc.badStat') : t('sc.badUpgrade'))}">✗ ${esc(!r.statOk ? t('sc.stat') : t('sc.upgrade'))}</span>`}</td></tr>`).join('')}
        </tbody></table>
        <p class="small muted" style="margin:6px 0 0">${esc(t('sc.cmpNote'))}</p>`;
    } catch (e) { box.innerHTML = errorBox(e); }
  }

  $('#sc-prof').addEventListener('click', (e) => { const x = e.target.closest('[data-prof]'); if (x) { f.prof = x.dataset.prof; state.set('scProf', f.prof); filters(); list(); } });
  $('#sc-role').addEventListener('click', (e) => { const x = e.target.closest('[data-role]'); if (x) { f.role = x.dataset.role; filters(); list(); } });
  $('#sc-diff').addEventListener('click', (e) => {
    const x = e.target.closest('[data-diff]'); if (!x) return;
    if (x.dataset.diff === 'all') f.diff.clear(); else { const n = Number(x.dataset.diff); if (f.diff.has(n)) f.diff.delete(n); else f.diff.add(n); }
    state.set('scDiff', [...f.diff]); filters(); list();
  });
  $('#sc-sort').addEventListener('change', (e) => { f.sort = e.target.value; state.set('scSort', f.sort); list(); });
  $('#sc-q').addEventListener('input', (e) => { f.q = e.target.value.trim(); list(); });
  $('#sc-list').addEventListener('click', (e) => { const x = e.target.closest('[data-href]'); if (!x) return; open = x.dataset.href; list(); detail(cat.builds.find((b) => b.href === open)); });
  $('#sc-sync').addEventListener('click', async (e) => {
    const btn = e.currentTarget; btn.disabled = true;
    try {
      const r = await SC.sync((p) => { $('#sc-status').textContent = p.step === 'list' ? t('sc.syncList', { prof: p.prof }) : t('sc.syncBuild', { i: p.i, n: p.n, name: p.name }); });
      cat = await SC.loadCatalog();
      toast(esc(t('sc.synced', { n: r.changed, total: r.total })));
    } catch (err) {
      toast(`${esc(t('sc.syncError'))} (${esc(err.message)})`, 'error');
    }
    btn.disabled = false; status(); filters(); list();
  });
  status(); filters(); list();
  const first = open && cat.builds.find((b) => b.href === open);
  if (first) { detail(first); $('.sc-item.on')?.scrollIntoView({ block: 'center' }); }
}
