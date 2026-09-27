// Module 4.4 — Tableau de bord du compte (CPT-01 à CPT-08).

import * as api from '../api.js';
import { t } from '../i18n.js';
import { esc, fmtNumber, fmtDate, coins, itemLabel, debounce } from '../util.js';
import { loading, errorBox, keyGate, syncNote } from '../ui.js';
import { session, has } from '../session.js';
import { loadInventory, characters } from '../inventory.js';
import * as state from '../state.js';

const TABS = ['overview', 'inventory', 'wallet', 'achievements', 'characters', 'titles', 'pets'];
let lastTab = 'overview';

export async function mount(root) {
  root.innerHTML = `
    <div class="tabs" id="ac-tabs">${TABS.map((x) => `<button data-tab="${x}">${esc(t(`account.tab.${x}`))}</button>`).join('')}</div>
    <div class="row" style="margin-bottom:10px"><span id="ac-sync" class="small"></span><span class="spacer"></span>
      <button class="btn" id="ac-refresh">⟳ ${esc(t('common.refresh'))}</button></div>
    <div id="ac-body"></div>`;
  const body = root.querySelector('#ac-body');
  let alive = true;
  let force = false;

  async function show(tab) {
    lastTab = tab;
    root.querySelectorAll('#ac-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    body.innerHTML = loading();
    try {
      const html = await RENDER[tab](force);
      if (!alive || lastTab !== tab) return;
      body.innerHTML = html;
      AFTER[tab]?.(body);
      const syncPath = { overview: '/v2/account', inventory: '/v2/account/bank', wallet: '/v2/account/wallet', achievements: '/v2/account/achievements', characters: '/v2/characters', titles: '/v2/account/titles' }[tab];
      root.querySelector('#ac-sync').innerHTML = syncPath ? syncNote(syncPath) : '';
    } catch (e) {
      if (alive) body.innerHTML = errorBox(e);
    } finally { force = false; }
  }
  root.querySelector('#ac-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
  root.querySelector('#ac-refresh').addEventListener('click', () => { force = true; show(lastTab); });
  show(lastTab);
  return () => { alive = false; };
}

// ---------------------------------------------------------------- rendus par onglet
const RENDER = {
  // Vue d'ensemble : compte, maîtrises (CPT-06), Chambre forte du sorcier (CPT-04)
  async overview(force) {
    const gate = keyGate(['account']);
    if (gate) return gate;
    const acc = await api.account('/v2/account', { force, lang: false });
    const [mastery, vault] = await Promise.all([
      has('progression') ? api.account('/v2/account/mastery/points', { force, lang: false }).catch(() => null) : null,
      has('progression') ? Promise.all(['daily', 'weekly', 'special'].map((k) => api.account(`/v2/account/wizardsvault/${k}`, { force }).catch(() => null))) : null,
    ]);
    const hours = Math.round((acc.age || 0) / 3600);
    let html = `
      <div class="kpis">
        <div class="card kpi"><div class="l">${esc(t('account.name'))}</div><div class="v">${esc(acc.name)}</div></div>
        <div class="card kpi"><div class="l">${esc(t('account.created'))}</div><div class="v">${esc(fmtDate(acc.created, state.get('lang')))}</div></div>
        <div class="card kpi"><div class="l">${esc(t('account.played'))}</div><div class="v">${fmtNumber(hours)} h</div></div>
        <div class="card kpi"><div class="l">${esc(t('account.fractalLevel'))}</div><div class="v">${acc.fractal_level ?? '—'}</div></div>
        <div class="card kpi"><div class="l">${esc(t('account.wvwRank'))}</div><div class="v">${acc.wvw?.rank ?? acc.wvw_rank ?? '—'}</div></div>
        <div class="card kpi"><div class="l">${esc(t('account.access'))}</div><div class="v small">${esc((acc.access || []).join(', '))}</div></div>
      </div>`;
    if (mastery?.totals) {
      html += `<div class="card" style="margin-top:12px"><h2>${esc(t('account.mastery'))}</h2>
        <table class="data"><thead><tr><th>${esc(t('account.region'))}</th><th class="num">${esc(t('account.earned'))}</th><th class="num">${esc(t('account.spent'))}</th></tr></thead><tbody>
        ${mastery.totals.map((m) => `<tr><td>${esc(m.region)}</td><td class="num">${m.earned}</td><td class="num">${m.spent}</td></tr>`).join('')}
        <tr><td><b>${esc(t('common.total'))}</b></td><td class="num"><b>${mastery.totals.reduce((s, m) => s + m.earned, 0)}</b></td><td class="num">${mastery.totals.reduce((s, m) => s + m.spent, 0)}</td></tr>
        </tbody></table></div>`;
    }
    if (vault) {
      html += `<div class="card" style="margin-top:12px"><h2>${esc(t('account.vault'))}</h2><div class="grid cols-auto">
        ${['daily', 'weekly', 'special'].map((k, i) => {
          const v = vault[i];
          if (!v) return '';
          const objs = v.objectives || [];
          const doneCount = objs.filter((o) => o.progress_current >= o.progress_complete).length;
          return `<div><h3>${esc(t(`account.vault.${k}`))} <span class="muted small">${doneCount}/${objs.length}</span></h3>
            ${v.meta_progress_complete ? `<div class="progress" style="margin:6px 0"><div style="width:${Math.min(100, (v.meta_progress_current / v.meta_progress_complete) * 100)}%"></div></div>` : ''}
            ${objs.map((o) => `<div class="raid-boss"><span class="check ${o.progress_current >= o.progress_complete ? 'on' : ''}">${o.progress_current >= o.progress_complete ? '✓' : ''}</span>
              <span style="flex:1">${esc(o.title)}</span><span class="small muted">${o.progress_current}/${o.progress_complete} · ${o.acclaim} AA</span></div>`).join('')}
          </div>`;
        }).join('')}
      </div></div>`;
    }
    return html;
  },

  // Inventaire unifié + recherche (CPT-02)
  async inventory(force) {
    const gate = keyGate(['inventories']);
    if (gate) return gate;
    const inv = await loadInventory({ force });
    const items = await api.items(inv.entries.map((e) => e.id));
    // Regroupe par objet + emplacement
    const byKey = new Map();
    inv.entries.forEach((e) => {
      const k = `${e.id}|${e.where}`;
      byKey.set(k, { ...e, count: (byKey.get(k)?.count || 0) + e.count });
    });
    INV_CACHE = { rows: [...byKey.values()], items };
    return `
      <div class="row" style="margin-bottom:10px">
        <input class="input" id="inv-q" type="search" placeholder="${esc(t('account.invSearch'))}" style="flex:1" autocomplete="off">
        <select class="input" id="inv-where">
          <option value="">${esc(t('account.where.all'))}</option>
          <option value="bank">${esc(t('account.where.bank'))}</option>
          <option value="materials">${esc(t('account.where.materials'))}</option>
          <option value="shared">${esc(t('account.where.shared'))}</option>
          <option value="char">${esc(t('account.where.chars'))}</option>
        </select>
      </div>
      ${inv.partial ? `<div class="notice small" style="margin-bottom:10px">${esc(t('account.invPartial'))}</div>` : ''}
      <div id="inv-count" class="small muted" style="margin-bottom:6px"></div>
      <div class="inv-grid" id="inv-grid"></div>`;
  },

  // Portefeuille (CPT-03) — sans clé : liste de toutes les monnaies
  async wallet(force) {
    const currencies = await api.get('/v2/currencies', { params: { ids: 'all' } });
    const byId = new Map(currencies.map((c) => [c.id, c]));
    if (!has('wallet')) {
      return `${keyGate(['wallet'])}<div class="card" style="margin-top:12px"><h2>${esc(t('account.allCurrencies'))} (${currencies.length})</h2>
        <div class="inv-grid">${currencies.sort((a, b) => a.order - b.order).map((c) => `<div class="inv-cell" title="${esc(c.description)}"><img class="icon" src="${esc(c.icon)}" alt="">${esc(c.name)}</div>`).join('')}</div></div>`;
    }
    const wallet = await api.account('/v2/account/wallet', { force, lang: false });
    return `<div class="inv-grid">${wallet.map((w) => ({ w, c: byId.get(w.id) })).filter((x) => x.c).sort((a, b) => a.c.order - b.c.order).map(({ w, c }) => `
      <div class="inv-cell" title="${esc(c.description)}"><img class="icon" src="${esc(c.icon)}" alt="">
        <div style="flex:1"><div>${esc(c.name)}</div><div class="mono">${c.id === 1 ? coins(w.value) : fmtNumber(w.value, state.get('lang'))}</div></div></div>`).join('')}</div>`;
  },

  // Succès proches de la complétion (CPT-04) — sans clé : encyclopédie par groupes
  async achievements(force) {
    if (!has('progression')) {
      const groups = await api.get('/v2/achievements/groups', { params: { ids: 'all' } });
      return `${keyGate(['progression'])}<div class="card" style="margin-top:12px"><h2>${esc(t('account.achGroups'))}</h2>
        ${groups.sort((a, b) => a.order - b.order).map((g) => `<details><summary>${esc(g.name)} <span class="small muted">(${g.categories.length})</span></summary><p class="small muted">${esc(g.description)}</p></details>`).join('')}</div>`;
    }
    const progress = await api.account('/v2/account/achievements', { force, lang: false });
    const near = progress.filter((p) => !p.done && p.max > 0 && p.current / p.max >= 0.5)
      .sort((a, b) => b.current / b.max - a.current / a.max).slice(0, 60);
    const defs = await api.getMany('/v2/achievements', near.map((p) => p.id));
    const done = progress.filter((p) => p.done).length;
    return `
      <div class="kpis" style="margin-bottom:12px">
        <div class="card kpi"><div class="l">${esc(t('account.achDone'))}</div><div class="v">${fmtNumber(done)}</div></div>
        <div class="card kpi"><div class="l">${esc(t('account.achInProgress'))}</div><div class="v">${fmtNumber(progress.length - done)}</div></div>
      </div>
      <div class="card"><h2>${esc(t('account.achNear'))}</h2>
        <table class="data"><tbody>${near.map((p) => {
          const d = defs.get(p.id);
          if (!d) return '';
          const pc = (p.current / p.max) * 100;
          return `<tr><td>${d.icon ? `<img class="icon" src="${esc(d.icon)}" alt="">` : ''} ${esc(d.name)}<div class="small muted">${esc(d.requirement || '')}</div></td>
            <td style="width:160px"><div class="progress"><div style="width:${pc}%"></div></div></td><td class="num small">${p.current}/${p.max}</td></tr>`;
        }).join('')}</tbody></table>
      </div>`;
  },

  // Personnages (CPT-05)
  async characters(force) {
    const gate = keyGate(['characters']);
    if (gate) return gate;
    const chars = await characters(force);
    return `<div class="card" style="overflow:auto"><table class="data">
      <thead><tr><th>${esc(t('account.char.name'))}</th><th>${esc(t('account.char.profession'))}</th><th class="num">${esc(t('account.char.level'))}</th><th>${esc(t('account.char.created'))}</th><th class="num">${esc(t('account.played'))}</th><th>${esc(t('account.char.crafting'))}</th></tr></thead>
      <tbody>${chars.sort((a, b) => b.age - a.age).map((c) => `<tr>
        <td><b>${esc(c.name)}</b><div class="small muted">${esc(c.race)} · ${esc(c.gender)}</div></td>
        <td>${esc(t(`prof.${c.profession}`, {}, c.profession))}</td>
        <td class="num">${c.level}</td>
        <td>${esc(fmtDate(c.created, state.get('lang')))}</td>
        <td class="num">${fmtNumber(Math.round(c.age / 3600))} h</td>
        <td class="small">${(c.crafting || []).map((cr) => `<span class="${cr.active ? '' : 'muted'}">${esc(t(`craft.${cr.discipline}`, {}, cr.discipline))} ${cr.rating}${cr.active ? '' : ` (${esc(t('account.inactive'))})`}</span>`).join('<br>') || '—'}</td>
      </tr>`).join('')}</tbody></table></div>`;
  },

  // Titres (CPT-07)
  async titles(force) {
    const all = await api.get('/v2/titles', { params: { ids: 'all' } });
    if (!has('unlocks')) return `${keyGate(['unlocks'])}<p class="muted">${esc(t('account.titlesTotal', { n: all.length }))}</p>`;
    const owned = new Set(await api.account('/v2/account/titles', { force, lang: false }));
    const pct = (owned.size / all.length) * 100;
    return `<div class="card"><h2>${esc(t('account.titlesOwned'))} : ${owned.size} / ${all.length}</h2>
      <div class="progress" style="margin-bottom:12px"><div style="width:${pct}%"></div></div>
      <div class="inv-grid">${all.sort((a, b) => owned.has(b.id) - owned.has(a.id) || a.name.localeCompare(b.name)).map((x) => `
        <div class="inv-cell ${owned.has(x.id) ? '' : 'muted'}"><span class="check ${owned.has(x.id) ? 'on' : ''}">${owned.has(x.id) ? '✓' : ''}</span>${esc(x.name)}</div>`).join('')}</div></div>`;
  },

  // Ménagerie du rôdeur (CPT-08) — l'API ne fournit pas les familiers débloqués
  async pets() {
    const pets = await api.get('/v2/pets', { params: { ids: 'all' } });
    return `<div class="notice warn" style="margin-bottom:12px">${esc(t('account.petsNote'))}</div>
      <div class="inv-grid">${pets.sort((a, b) => a.name.localeCompare(b.name)).map((p) => `
        <div class="inv-cell" title="${esc(p.description || '')}"><img class="icon" src="${esc(p.icon)}" alt="">${esc(p.name)}</div>`).join('')}</div>`;
  },
};

let INV_CACHE = null;
const AFTER = {
  inventory(body) {
    const grid = body.querySelector('#inv-grid');
    const q = body.querySelector('#inv-q');
    const where = body.querySelector('#inv-where');
    const whereLabel = (w) => (w.startsWith('char:') ? `👤 ${w.slice(5)}` : t(`account.where.${w}`));
    const render = () => {
      const qq = q.value.trim().toLowerCase();
      const wf = where.value;
      const t0 = performance.now();
      const rows = INV_CACHE.rows.filter((r) => {
        if (wf && !(wf === 'char' ? r.where.startsWith('char:') : r.where === wf)) return false;
        if (!qq) return true;
        const it = INV_CACHE.items.get(r.id);
        return it && it.name.toLowerCase().includes(qq);
      });
      const shown = rows.slice(0, 400);
      grid.innerHTML = shown.map((r) => `<div class="inv-cell">${itemLabel(INV_CACHE.items.get(r.id) || { name: `#${r.id}` })}
        <span class="spacer"></span><div style="text-align:right"><div class="mono">${fmtNumber(r.count)}</div><div class="where">${esc(whereLabel(r.where))}</div></div></div>`).join('');
      body.querySelector('#inv-count').textContent = `${rows.length} ${t('account.results')}${rows.length > shown.length ? ` (${t('account.shownFirst', { n: shown.length })})` : ''} · ${Math.round(performance.now() - t0)} ms`;
    };
    q.addEventListener('input', debounce(render, 60));
    where.addEventListener('change', render);
    render();
  },
};
