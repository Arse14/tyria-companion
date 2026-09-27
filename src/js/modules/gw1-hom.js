// Guild Wars 1 — Panthéon des Hauts Faits (PRO-01, PRO-02).
// Total de points : clé API Guild Wars 2 (permission « progression ») → succès « Hall of Monuments ».
// Détail par monument : calculateur officiel (nom d'un personnage GW1) ou saisie manuelle.
// Chaque palier (titre GW2 tous les 5 points, objet GW2 à chaque point jusqu'à 30) est expliqué,
// avec ce qu'il reste à faire pour l'atteindre.

import * as api from '../api.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc } from '../util.js';
import { loading, keyGate, toast } from '../ui.js';
import { has } from '../session.js';
import { homLookup } from '../native.js';
import {
  MONUMENTS, MONUMENT_ITEMS, DEVOTION_KINDS, DEVOTION_LABEL, monumentPoints, parseLegacyBits,
  REWARD_TITLES, HOM_ACHIEVEMENTS, GWAMM_ACHIEVEMENT, rewardAt,
} from '../gw1/hom.js';

const TIERS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

export async function mount(root) {
  const L = (o) => (o ? o[getLang() === 'en' ? 'en' : 'fr'] : '');
  const detail = () => {
    const d = state.get('gw1Hom') || {};
    return {
      honor: d.honor || [], fellowship: d.fellowship || [], resilience: d.resilience || [], valor: d.valor || [],
      devotion: d.devotion || {}, source: d.source || '', char: d.char || '', at: d.at || 0,
    };
  };
  let apiPts = null, gwamm = false, apiErr = null;
  let openMon = null;

  root.innerHTML = `
    <section class="card hom-head" id="h-head">${loading()}</section>
    <section class="card" id="h-tiers" style="margin-top:14px"></section>
    <section class="card" id="h-next" style="margin-top:14px"></section>
    <h2 style="margin:22px 0 8px">${esc(t('hom.detail'))}</h2>
    <section class="card hom-import" id="h-import"></section>
    <div class="hom-mons" id="h-mons"></div>
    <section class="card" id="h-rewards" style="margin-top:14px"></section>
    <p class="small muted" style="margin-top:12px">${esc(t('hom.source'))} <a href="https://hom.guildwars2.com/fr/" target="_blank" rel="noopener">hom.guildwars2.com</a></p>`;
  const $ = (s) => root.querySelector(s);

  // ---------------- points
  const monPts = () => Object.fromEntries(MONUMENTS.map((m) => [m.id, monumentPoints(m.id, detail()[m.id])]));
  const detailTotal = (mp) => MONUMENTS.reduce((a, m) => a + mp[m.id].total, 0);
  const hasDetail = () => { const d = detail(); return !!d.source || ['honor', 'fellowship', 'resilience', 'valor'].some((k) => d[k].some(Boolean)) || DEVOTION_KINDS.some((k) => d.devotion[k]); };
  /** Points retenus : ceux de l'API GW2 s'ils existent, sinon le calcul détaillé. */
  const points = (mp) => (apiPts !== null ? apiPts : hasDetail() ? detailTotal(mp) : 0);

  async function loadApi() {
    if (!has('progression')) return;
    try {
      const prog = await api.account('/v2/account/achievements', { lang: false });
      const by = new Map(prog.map((p) => [p.id, p]));
      let best = 0;
      TIERS.forEach((n) => { const p = by.get(HOM_ACHIEVEMENTS[n]); if (p) best = Math.max(best, p.done ? Math.max(n, p.current || 0) : (p.current || 0)); });
      apiPts = best;
      gwamm = !!by.get(GWAMM_ACHIEVEMENT)?.done;
    } catch (e) { apiErr = e; }
  }

  // ---------------- rendu
  function renderHead(mp) {
    const pts = points(mp);
    const next = TIERS.find((n) => n > pts);
    const src = apiPts !== null ? t('hom.fromApi') : hasDetail() ? t('hom.fromDetail') : '';
    $('#h-head').innerHTML = `
      <div class="hom-score">
        <div class="hom-big"><b>${pts}</b><span>/ 50</span></div>
        <div style="flex:1;min-width:240px">
          <h2 style="margin:0">${esc(t('hom.title'))}</h2>
          <div class="small muted">${esc(src)}${gwamm ? ` · <span class="gw1-status great">${esc(t('hom.gwamm'))}</span>` : ''}</div>
          <div class="hom-bar"><div style="width:${(pts / 50) * 100}%"></div>${TIERS.map((n) => `<i style="left:${n * 2}%" class="${pts >= n ? 'on' : ''}" title="${n}"></i>`).join('')}</div>
          <div class="small">${next ? esc(t('hom.nextTier', { n: next - pts, title: L(REWARD_TITLES[next]), p: next })) : esc(t('hom.maxed'))}</div>
        </div>
      </div>
      ${!has('progression') ? `<div style="margin-top:12px">${keyGate(['progression'])}<p class="small muted">${esc(t('hom.keyWhy'))}</p></div>` : ''}
      ${apiErr ? `<div class="notice warn small" style="margin-top:8px">${esc(t('hom.apiError'))}</div>` : ''}
      ${apiPts !== null && hasDetail() && detailTotal(mp) !== apiPts ? `<div class="notice small" style="margin-top:8px">${esc(t('hom.mismatch', { a: apiPts, d: detailTotal(mp) }))}</div>` : ''}`;
  }

  function renderTiers(mp) {
    const pts = points(mp);
    const next = TIERS.find((n) => n > pts);
    $('#h-tiers').innerHTML = `<h3>${esc(t('hom.tiers'))}</h3><p class="small muted">${esc(t('hom.tiersHint'))}</p>
      <div class="hom-tiers">${TIERS.map((n, i) => {
        const st = pts >= n ? 'done' : n === next ? 'next' : 'todo';
        const from = i ? TIERS[i - 1] + 1 : 1;
        const items = [];
        for (let p = from; p <= Math.min(n, 30); p++) items.push(`<li class="${pts >= p ? 'ok' : ''}"><b>${p}</b> ${esc(L(rewardAt(p)))}</li>`);
        return `<div class="hom-tier ${st}">
          <div class="hom-tier-h"><span class="hom-tier-n">${n}</span><div><b>${esc(L(REWARD_TITLES[n]))}</b>
            <small>${st === 'done' ? esc(t('hom.reached')) : esc(t('hom.missing', { n: n - pts }))}</small></div></div>
          ${items.length ? `<ul>${items.join('')}</ul>` : `<div class="small muted">${esc(t('hom.titleOnly'))}</div>`}
        </div>`;
      }).join('')}</div>`;
  }

  // Prochaines étapes : les règles non remplies les plus proches, tous monuments confondus
  function renderNext(mp) {
    const pts = points(mp);
    const next = TIERS.find((n) => n > pts);
    const steps = [];
    MONUMENTS.forEach((m) => mp[m.id].rules.forEach((r) => {
      if (r.done) return;
      steps.push({ m, r, gap: r.need - r.have });
    }));
    steps.sort((a, b) => a.gap / a.r.pts - b.gap / b.r.pts);
    $('#h-next').innerHTML = `<h3>${esc(next ? t('hom.toNext', { n: next - pts, title: L(REWARD_TITLES[next]) }) : t('hom.maxed'))}</h3>
      ${!hasDetail() ? `<p class="small muted">${esc(t('hom.needDetail'))}</p>` : steps.length ? `<ol class="hom-steps">${steps.slice(0, 8).map(({ m, r, gap }) => `<li>
        <b>+${r.pts} pt${r.pts > 1 ? 's' : ''}</b> — ${esc(L(m.name))} : ${esc(L(r.label))}
        <span class="small muted">(${esc(t('hom.stillNeed', { n: gap }))})</span></li>`).join('')}</ol>` : `<p>${esc(t(next ? 'hom.allRulesStale' : 'hom.allRules'))}</p>`}`;
  }

  function renderImport() {
    const d = detail();
    $('#h-import').innerHTML = `
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <input class="input" id="h-char" placeholder="${esc(t('hom.charPh'))}" value="${esc(d.char)}" style="flex:1;min-width:220px">
        <button class="btn primary" id="h-load">${esc(t('hom.load'))}</button>
        <button class="btn" id="h-reset">${esc(t('hom.reset'))}</button>
      </div>
      <p class="small muted" style="margin:6px 0 0">${esc(t('hom.charHint'))}
        ${d.source === 'calc' ? `<br>✓ ${esc(t('hom.loaded', { c: d.char, d: new Date(d.at).toLocaleString() }))}` : d.source === 'manual' ? `<br>${esc(t('hom.manual'))}` : ''}</p>`;
  }

  function renderMonuments(mp) {
    const d = detail();
    $('#h-mons').innerHTML = MONUMENTS.map((m) => {
      const p = mp[m.id];
      const isOpen = openMon === m.id;
      const items = m.id === 'devotion'
        ? `<div class="hom-dev">${DEVOTION_KINDS.map((k) => `<label>${esc(t('hom.minis'))} ${esc(L(DEVOTION_LABEL[k]))}
            <input class="input" type="number" min="0" max="127" data-dev="${k}" value="${Number(d.devotion[k]) || 0}"></label>`).join('')}</div>`
        : `<div class="hom-items">${MONUMENT_ITEMS[m.id].fr.map((n, i) => (n ? `<label class="${d[m.id][i] ? 'on' : ''}">
            <input type="checkbox" data-mon="${m.id}" data-i="${i}" ${d[m.id][i] ? 'checked' : ''}> ${esc(getLang() === 'en' ? MONUMENT_ITEMS[m.id].en[i] : n)}</label>` : '')).join('')}</div>`;
      return `<section class="card hom-mon ${isOpen ? 'open' : ''}">
        <button class="hom-mon-h" data-open="${m.id}">
          <span class="hom-mon-pts"><b>${p.total}</b>/${m.max}</span>
          <span style="flex:1;text-align:left"><b>${esc(L(m.name))}</b><small class="muted">${esc(t('hom.statues', { n: p.stats.count }))}</small></span>
          <span class="hom-mini-bar"><span style="width:${(p.total / m.max) * 100}%"></span></span>
          <span class="muted">${isOpen ? '▾' : '▸'}</span>
        </button>
        <p class="small muted" style="margin:4px 0 6px">${esc(L(m.what))}</p>
        <ul class="hom-rules">${p.rules.map((r) => `<li class="${r.done ? 'ok' : ''}"><span class="hom-rp">+${r.pts}</span>
          <span>${esc(L(r.label))}</span><span class="small muted">${r.done ? '✓' : `${Math.min(r.have, r.need)} / ${r.need}`}</span></li>`).join('')}</ul>
        ${isOpen ? items : ''}
      </section>`;
    }).join('');
  }

  function renderRewards(mp) {
    const pts = points(mp);
    $('#h-rewards').innerHTML = `<details><summary><b>${esc(t('hom.rewardsList'))}</b> <span class="small muted">${Math.min(pts, 30)} / 30</span></summary>
      <ol class="hom-rw">${Array.from({ length: 30 }, (_, i) => `<li class="${pts > i ? 'ok' : ''}">${esc(L(rewardAt(i + 1)))}</li>`).join('')}</ol></details>`;
  }

  function renderAll() {
    const mp = monPts();
    renderHead(mp); renderTiers(mp); renderNext(mp); renderImport(); renderMonuments(mp); renderRewards(mp);
  }

  // ---------------- interactions
  const save = (patch) => state.set('gw1Hom', { ...detail(), ...patch });
  root.addEventListener('click', async (ev) => {
    const o = ev.target.closest('[data-open]');
    if (o) { openMon = openMon === o.dataset.open ? null : o.dataset.open; renderMonuments(monPts()); return; }
    if (ev.target.id === 'h-load') {
      const name = $('#h-char').value.trim();
      if (!name) return;
      ev.target.disabled = true;
      try {
        const res = await homLookup(name);
        if (!res.legacy_bits) throw new Error(res.reason || 'ErrCharacterNotFound');
        save({ ...parseLegacyBits(res.legacy_bits), source: 'calc', char: name, at: Date.now() });
        toast(t('hom.loadedToast'));
      } catch (e) {
        toast(`${t('hom.loadError')} (${e.message})`, 'err');
      }
      renderAll();
    }
    if (ev.target.id === 'h-reset') { state.set('gw1Hom', {}); renderAll(); }
  });
  root.addEventListener('change', (ev) => {
    const cb = ev.target.closest('[data-mon]');
    if (cb) {
      const d = detail(); const arr = [...d[cb.dataset.mon]]; arr[Number(cb.dataset.i)] = cb.checked;
      save({ [cb.dataset.mon]: arr, source: d.source === 'calc' ? 'calc+manual' : 'manual' }); renderAll();
    }
    const dv = ev.target.closest('[data-dev]');
    if (dv) { const d = detail(); save({ devotion: { ...d.devotion, [dv.dataset.dev]: Math.max(0, Math.min(127, Number(dv.value) || 0)) }, source: d.source || 'manual' }); renderAll(); }
  });

  await loadApi();
  renderAll();
}
