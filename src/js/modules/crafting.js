// Module 4.8 — Métiers et artisanat (ART-01 à ART-05).
// Récapitulatif des métiers du compte, encyclopédie, guides de montée (gw2crafts, prix à jour),
// assistant de fabrication par rôle et liste de courses de l'équipement élevé.

import * as state from '../state.js';
import * as api from '../api.js';
import { t, getLang } from '../i18n.js';
import { esc, coins, fmtNumber, itemLabel } from '../util.js';
import { loading, errorBox, keyGate, copyWithToast, toast } from '../ui.js';
import { has, session } from '../session.js';
import { characters, loadInventory } from '../inventory.js';
import { DISCIPLINES, RULES, GUIDE_VARIANTS, COOKING_GUIDES, guideSlug, ROLES } from '../data/crafting.js';
import { STATS, statByKey, ARMOR_SLOTS, WEIGHTS, WEAPONS } from '../data/ascended.js';
import { loadGuide } from '../gw2crafts.js';
import { discover, expand, summarize, COIN_CURRENCY } from '../craft.js';

const TABS = ['mine', 'wiki', 'guides', 'assistant'];

export async function mount(root) {
  const lang = () => (getLang() === 'en' ? 'en' : 'fr');
  const L = (o) => (o ? o[lang()] ?? o.fr : '');
  const discName = (id) => t(`craft.${id}`, {}, id);
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const statName = (s) => (lang() === 'fr' ? cap(s.fr) : s.en);
  let tab = state.get('craftTab') || 'mine';
  if (!TABS.includes(tab)) tab = 'mine';

  root.innerHTML = `
    <div class="chips" id="cr-tabs" style="margin-bottom:12px">${TABS.map((k) => `<button class="chip" data-tab="${k}">${esc(t(`cr.tab.${k}`))}</button>`).join('')}</div>
    <div id="cr-body"></div>`;
  const $ = (s) => root.querySelector(s);
  const body = () => $('#cr-body');

  // ---------------------------------------------------------------- ART-01 récapitulatif du compte
  async function renderMine() {
    const gate = keyGate(['characters']);
    if (gate) { body().innerHTML = gate; return; }
    body().innerHTML = loading();
    try {
      const chars = (await characters()).sort((a, b) => b.age - a.age);
      const best = new Map();
      chars.forEach((c) => (c.crafting || []).forEach((cr) => {
        const b = best.get(cr.discipline);
        if (!b || cr.rating > b.rating) best.set(cr.discipline, { rating: cr.rating, who: c.name });
      }));
      body().innerHTML = `
        <div class="card"><h2>${esc(t('cr.accountBest'))}</h2>
          <div class="cr-best">${DISCIPLINES.map((d) => { const b = best.get(d.id); const pct = b ? (b.rating / d.max) * 100 : 0; return `
            <div class="cr-disc ${b ? '' : 'none'}"><span class="cr-ico">${d.icon}</span>
              <div style="flex:1;min-width:0"><div class="row" style="justify-content:space-between"><b>${esc(discName(d.id))}</b><span class="small">${b ? `${b.rating} / ${d.max}` : '—'}</span></div>
                <div class="progress"><div style="width:${pct}%"></div></div>
                <div class="small muted">${b ? esc(b.who) : esc(t('cr.noOne'))}</div></div></div>`; }).join('')}</div></div>
        <div class="card" style="margin-top:12px"><h2>${esc(t('cr.byChar'))}</h2>
          <table class="data"><thead><tr><th>${esc(t('account.char.name'))}</th><th>${esc(t('account.char.profession'))}</th><th>${esc(t('cr.active'))}</th><th>${esc(t('cr.inactive'))}</th></tr></thead><tbody>
          ${chars.map((c) => { const cr = c.crafting || []; const fmt = (x) => `<span class="cr-pill">${esc(discName(x.discipline))} <b>${x.rating}</b></span>`; return `<tr><td><b>${esc(c.name)}</b></td><td class="small">${esc(t(`prof.${c.profession}`, {}, c.profession))} ${c.level}</td>
            <td>${cr.filter((x) => x.active).map(fmt).join(' ') || '<span class="muted">—</span>'}</td><td class="small muted">${cr.filter((x) => !x.active).map(fmt).join(' ') || '—'}</td></tr>`; }).join('')}
          </tbody></table></div>`;
    } catch (e) { body().innerHTML = errorBox(e); }
  }

  // ---------------------------------------------------------------- ART-02 encyclopédie des métiers
  function renderWiki() {
    body().innerHTML = `
      <div class="card"><h2>${esc(t('cr.rules'))}</h2><ul class="cr-rules">${RULES.map((r) => `<li>${esc(L(r))}</li>`).join('')}</ul></div>
      <div class="cr-wiki">${DISCIPLINES.map((d) => `
        <article class="card cr-card"><div class="row" style="gap:10px"><span class="cr-ico lg">${d.icon}</span>
          <div style="flex:1"><h3 style="margin:0">${esc(discName(d.id))}</h3><div class="small muted">${esc(t('cr.maxLevel', { n: d.max }))}</div></div></div>
          <p><b>${esc(t('cr.makes'))}</b> ${esc(L(d.makes))}</p>
          <p class="small">${esc(L(d.tip))}</p>
          <div class="row" style="gap:6px;flex-wrap:wrap">
            <button class="btn" data-guide="${d.id}">${esc(t('cr.openGuide'))}</button>
            <a class="btn" href="https://wiki-fr.guildwars2.com/wiki/${d.wiki}" target="_blank" rel="noopener">${esc(t('cr.wiki'))}</a>
          </div></article>`).join('')}</div>`;
  }

  // ---------------------------------------------------------------- ART-03 guides de montée
  const g = { disc: state.get('craftGuideDisc') || 'Armorsmith', variant: 'normal', cook: 'cooking_karma_light' };
  let inventory = null;
  async function renderGuides() {
    const d = DISCIPLINES.find((x) => x.id === g.disc) || DISCIPLINES[0];
    const variants = d.id === 'Chef' ? [] : GUIDE_VARIANTS.filter((v) => guideSlug(d.id, v.id));
    if (d.id !== 'Chef' && !variants.some((v) => v.id === g.variant)) g.variant = 'normal';
    const slug = d.id === 'Chef' ? g.cook : guideSlug(d.id, g.variant);
    body().innerHTML = `
      <div class="card cr-guide-head">
        <select class="input" id="cr-disc">${DISCIPLINES.map((x) => `<option value="${x.id}" ${x.id === d.id ? 'selected' : ''}>${esc(discName(x.id))}</option>`).join('')}</select>
        <div class="chips" id="cr-var">${d.id === 'Chef'
          ? COOKING_GUIDES.map((c) => `<button class="chip ${c.slug === g.cook ? 'on' : ''}" data-cook="${c.slug}">${esc(L(c.name))}</button>`).join('')
          : variants.map((v) => `<button class="chip ${v.id === g.variant ? 'on' : ''}" data-var="${v.id}">${esc(L(v.name))}</button>`).join('')}</div>
      </div>
      <div id="cr-guide">${loading(t('cr.loadingGuide'))}</div>`;
    $('#cr-disc').addEventListener('change', (e) => { g.disc = e.target.value; state.set('craftGuideDisc', g.disc); renderGuides(); });
    $('#cr-var').addEventListener('click', (e) => {
      const b = e.target.closest('[data-var],[data-cook]'); if (!b) return;
      if (b.dataset.var) g.variant = b.dataset.var; else g.cook = b.dataset.cook;
      renderGuides();
    });
    const box = $('#cr-guide');
    try {
      const guide = await loadGuide(slug, lang());
      if (!box.isConnected) return;
      if (has('inventories') && !inventory) { try { inventory = await loadInventory(); } catch { inventory = null; } }
      const stock = inventory?.stock || new Map();
      const doneKey = `craftSteps:${slug}`;
      const done = new Set(state.get(doneKey) || []);
      const all = guide.shopping.flatMap((s) => s.items);
      const total = all.reduce((sum, i) => sum + i.unit * i.need, 0);
      const remaining = all.reduce((sum, i) => sum + i.unit * Math.max(0, i.need - (stock.get(i.id) || 0)), 0);
      let n = 0;
      box.innerHTML = `
        <div class="kpis" style="margin-bottom:12px">
          <div class="card kpi"><div class="l">${esc(t('cr.totalCost'))}</div><div class="v">${coins(total)}</div></div>
          ${inventory ? `<div class="card kpi"><div class="l">${esc(t('cr.remainingCost'))}</div><div class="v">${coins(remaining)}</div></div>` : ''}
          <div class="card kpi"><div class="l">${esc(t('cr.updated'))}</div><div class="v" style="font-size:16px">${guide.updated ? esc(new Date(guide.updated).toLocaleString()) : '—'}</div></div>
        </div>
        <p class="small muted">${esc(t('cr.guideNote'))} <a href="${esc(guide.url)}" target="_blank" rel="noopener">gw2crafts.net</a>${inventory ? '' : ` · ${esc(t('cr.noInv'))}`}</p>
        <div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(t('cr.shopping'))}</h2>
          <button class="btn" id="cr-copy">📋 ${esc(t('armory.copyList'))}</button></div>
          ${guide.shopping.map((s) => `<h3 style="margin:12px 0 4px">${esc(s.title)}</h3>
            <table class="data"><thead><tr><th>${esc(t('armory.col.item'))}</th><th class="num">${esc(t('cr.need'))}</th>${inventory ? `<th class="num">${esc(t('cr.have'))}</th>` : ''}<th class="num">${esc(t('armory.col.unit'))}</th><th>${esc(t('cr.where'))}</th></tr></thead><tbody>
            ${s.items.map((i) => { const have = stock.get(i.id) || 0; return `<tr class="${inventory && have >= i.need ? 'cr-ok' : ''}"><td><span class="r-${esc(i.rarity)}">${esc(i.name)}</span></td><td class="num">${fmtNumber(i.need)}</td>
              ${inventory ? `<td class="num">${fmtNumber(Math.min(have, i.need))}</td>` : ''}<td class="num">${i.unit ? coins(i.unit) : '—'}</td><td class="small muted">${esc(i.note)}</td></tr>`; }).join('')}
            </tbody></table>`).join('')}
        </div>
        ${guide.tiers.map((tier) => `<div class="card cr-tier">
          ${tier.title ? `<h2>${esc(tier.title)} ${tier.cost ? `<span class="small muted">· ${coins(tier.cost)}</span>` : ''}</h2>` : ''}
          ${tier.levels.map((lv) => `<h3>${esc(t('cr.level'))} ${lv.level}</h3><ul class="cr-steps">
            ${lv.steps.map((st) => { const k = n++; return `<li class="${done.has(k) ? 'done' : ''}"><label><input type="checkbox" data-step="${k}" ${done.has(k) ? 'checked' : ''}>
              <span class="r-${esc(st.rarity)}">${esc(st.text)}</span>${st.ingredients.length ? `<small class="muted"> — ${esc(st.ingredients.join(' + '))}</small>` : ''}</label></li>`; }).join('')}
          </ul>`).join('')}</div>`).join('')}`;
      box.addEventListener('change', (e) => {
        const cb = e.target.closest('[data-step]'); if (!cb) return;
        const s = new Set(state.get(doneKey) || []); const k = Number(cb.dataset.step);
        if (cb.checked) s.add(k); else s.delete(k);
        state.set(doneKey, [...s]); cb.closest('li').classList.toggle('done', cb.checked);
      });
      box.querySelector('#cr-copy').addEventListener('click', () => {
        const lines = all.map((i) => `${Math.max(0, i.need - (stock.get(i.id) || 0))} × ${i.name}`).filter((l) => !l.startsWith('0 '));
        copyWithToast(lines.join('\n') || '-', `${lines.length} ${t('armory.lines')}`);
      });
    } catch (e) {
      if (box.isConnected) box.innerHTML = `${errorBox(e)}<p class="small"><a href="https://gw2crafts.net/${lang() === 'fr' ? 'fr/' : ''}${esc(slug)}.html" target="_blank" rel="noopener">${esc(t('cr.openSite'))}</a></p>`;
    }
  }

  // ---------------------------------------------------------------- ART-04 / ART-05 assistant par rôle
  const a = state.get('craftAssistant') || {};
  const asst = { role: a.role || 'power', stat: a.stat || 'Berserker', weight: a.weight || 'Heavy', slots: a.slots || [...ARMOR_SLOTS], weapons: a.weapons || [], useInv: a.useInv !== false };
  const saveAsst = () => state.set('craftAssistant', { ...asst });
  let asstRun = 0;

  function renderAssistant() {
    const role = ROLES.find((r) => r.id === asst.role) || ROLES[0];
    const stats = role.stats.map(statByKey).filter(Boolean);
    if (!stats.some((s) => s.key === asst.stat) && !STATS.some((s) => s.key === asst.stat)) asst.stat = stats[0].key;
    const attr = (k) => t(`cr.attr.${k}`, {}, k);
    body().innerHTML = `
      <div class="card"><h2>${esc(t('cr.pickRole'))}</h2>
        <div class="chips" id="cr-roles">${ROLES.map((r) => `<button class="chip ${r.id === role.id ? 'on' : ''}" data-role="${r.id}">${esc(L(r.name))}</button>`).join('')}</div>
        <p class="small" style="margin:8px 0">${esc(L(role.why))}</p>
        <div class="cr-stats" id="cr-stats">${stats.map((s, i) => `<button class="cr-stat ${s.key === asst.stat ? 'on' : ''}" data-stat="${s.key}">
          <b>${esc(statName(s))}</b>${i === 0 ? ` <span class="gw1-status great">${esc(t('cr.recommended'))}</span>` : ''}<small>${s.attrs.map(attr).map(esc).join(' · ')}</small></button>`).join('')}
          <select class="input" id="cr-other"><option value="">${esc(t('cr.otherStat'))}</option>${STATS.slice().sort((x, y) => statName(x).localeCompare(statName(y))).map((s) => `<option value="${s.key}" ${!stats.includes(s) && s.key === asst.stat ? 'selected' : ''}>${esc(statName(s))}</option>`).join('')}</select>
        </div>
      </div>
      <div class="card" style="margin-top:12px"><h2>${esc(t('cr.pickPieces'))}</h2>
        <div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-start">
          <div><div class="small muted">${esc(t('cr.weight'))}</div><div class="chips" id="cr-weight">${WEIGHTS.map((w) => `<button class="chip ${w === asst.weight ? 'on' : ''}" data-w="${w}">${esc(t(`armory.weight.${w}`, {}, w))}</button>`).join('')}</div>
            <div class="small muted" style="margin-top:4px">${esc(t(`cr.weightHint.${asst.weight}`))}</div></div>
          <div><div class="small muted">${esc(t('cr.armor'))}</div><div class="cr-checks" id="cr-slots">${ARMOR_SLOTS.map((s) => `<label><input type="checkbox" value="${s}" ${asst.slots.includes(s) ? 'checked' : ''}> ${esc(t(`slot.${s}`, {}, s))}</label>`).join('')}</div></div>
          <div><div class="small muted">${esc(t('cr.weapons'))}</div><div class="cr-checks weapons" id="cr-weapons">${WEAPONS.map((w) => `<label><input type="checkbox" value="${w}" ${asst.weapons.includes(w) ? 'checked' : ''}> ${esc(t(`cr.weapon.${w}`, {}, w))}</label>`).join('')}</div></div>
        </div>
        <div class="row" style="gap:10px;margin-top:10px;flex-wrap:wrap">
          <label class="small"><input type="checkbox" id="cr-inv" ${asst.useInv ? 'checked' : ''} ${has('inventories') ? '' : 'disabled'}> ${esc(t('armory.useInv'))}</label>
          <button class="btn primary" id="cr-go">${esc(t('cr.generate'))}</button>
        </div>
      </div>
      <div id="cr-list" style="margin-top:12px"></div>`;
    $('#cr-roles').addEventListener('click', (e) => { const b = e.target.closest('[data-role]'); if (!b) return; asst.role = b.dataset.role; asst.stat = ROLES.find((r) => r.id === asst.role).stats[0]; saveAsst(); renderAssistant(); });
    $('#cr-stats').addEventListener('click', (e) => { const b = e.target.closest('[data-stat]'); if (!b) return; asst.stat = b.dataset.stat; saveAsst(); renderAssistant(); });
    $('#cr-other').addEventListener('change', (e) => { if (e.target.value) { asst.stat = e.target.value; saveAsst(); renderAssistant(); } });
    $('#cr-weight').addEventListener('click', (e) => { const b = e.target.closest('[data-w]'); if (!b) return; asst.weight = b.dataset.w; saveAsst(); renderAssistant(); });
    $('#cr-slots').addEventListener('change', () => { asst.slots = [...root.querySelectorAll('#cr-slots input:checked')].map((i) => i.value); saveAsst(); });
    $('#cr-weapons').addEventListener('change', () => { asst.weapons = [...root.querySelectorAll('#cr-weapons input:checked')].map((i) => i.value); saveAsst(); });
    $('#cr-inv').addEventListener('change', (e) => { asst.useInv = e.target.checked; saveAsst(); });
    $('#cr-go').addEventListener('click', () => shoppingList());
  }

  async function shoppingList() {
    const run = ++asstRun;
    const out = $('#cr-list');
    const stat = statByKey(asst.stat);
    const targets = [
      ...asst.slots.map((s) => stat.armor[asst.weight][ARMOR_SLOTS.indexOf(s)]),
      ...asst.weapons.map((w) => stat.weapons[WEAPONS.indexOf(w)]),
    ].filter(Boolean);
    if (!targets.length) { out.innerHTML = `<div class="notice">${esc(t('cr.pickSomething'))}</div>`; return; }
    out.innerHTML = loading(t('armory.loadingTree'));
    try {
      const items = new Map();
      for (const id of targets) {
        const m = await discover(id, { cat: 'other' }, (k) => { if (run === asstRun) out.innerHTML = loading(`${t('armory.loadingTree')} (${k})`); });
        m.forEach((v, k) => items.set(k, v));
      }
      const ids = [...items.keys()];
      const [priceMap, currencyMap] = await Promise.all([
        api.getMany('/v2/commerce/prices', ids, { ttl: api.TTL.PRICES, lang: false }).catch(() => new Map()),
        api.get('/v2/currencies', { params: { ids: 'all' } }).then((l) => new Map(l.map((c) => [c.id, c]))).catch(() => new Map()),
      ]);
      const useInv = asst.useInv && session.status !== 'none' && has('inventories');
      if (useInv && !inventory) { try { inventory = await loadInventory(); } catch { toast(esc(t('armory.invError')), 'error'); } }
      if (run !== asstRun) return;
      const price = (id) => { const p = priceMap.get(id); return p ? (p.sells?.unit_price || p.buys?.unit_price || null) : null; };
      const ctx = { stock: new Map(useInv && inventory ? inventory.stock : []), price };
      const trees = targets.map((id) => expand(ctx, { kind: 'item', id, count: 1 }, 1));
      const sums = trees.map(summarize);
      const merge = (k) => { const m = new Map(); sums.forEach((s) => s[k].forEach((v, id) => m.set(id, (m.get(id) || 0) + v))); return m; };
      const buy = merge('buy'), untr = merge('untradable'), curr = merge('currencies');
      const coinsExtra = sums.reduce((s, x) => s + x.coinsFromRecipes, 0);
      const total = trees.reduce((s, x) => s + x.cost, 0) + coinsExtra;
      const buyList = [...buy.entries()].map(([id, n]) => ({ id, n, item: items.get(id), unit: price(id) })).sort((x, y) => (y.unit || 0) * y.n - (x.unit || 0) * x.n);
      // Composants intermédiaires à fabriquer (insignes, inscriptions, matériaux raffinés)
      const crafts = new Map();
      const walk = (n, depth) => { if (n.action === 'craft') { if (depth > 0) crafts.set(n.id, (crafts.get(n.id) || 0) + n.rem); n.children.forEach((c) => walk(c, depth + 1)); } };
      trees.forEach((tr) => walk(tr, 0));
      const craftList = [...crafts.entries()].filter(([id]) => items.get(id)).map(([id, n]) => ({ id, n, item: items.get(id) }))
        .sort((x, y) => (y.item.rarity === 'Ascended') - (x.item.rarity === 'Ascended'));
      out.innerHTML = `
        <div class="kpis" style="margin-bottom:12px">
          <div class="card kpi"><div class="l">${esc(t('cr.pieces'))}</div><div class="v">${targets.length}</div><div class="small muted">${esc(statName(stat))}</div></div>
          <div class="card kpi"><div class="l">${esc(useInv ? t('armory.kpi.remaining') : t('armory.kpi.total'))}</div><div class="v">${coins(total)}</div></div>
          <div class="card kpi"><div class="l">${esc(t('armory.kpi.toBuy'))}</div><div class="v">${buyList.length}</div></div>
        </div>
        <div class="card"><h2>${esc(t('cr.targets'))}</h2><div class="cr-targets">${targets.map((id) => `<span>${itemLabel(items.get(id) || { name: `#${id}` })}</span>`).join('')}</div></div>
        <div class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(t('armory.shopping'))}</h2><button class="btn" id="cr-copy2">📋 ${esc(t('armory.copyList'))}</button></div>
          <table class="data"><thead><tr><th>${esc(t('armory.col.item'))}</th><th class="num">${esc(t('armory.col.qty'))}</th><th class="num">${esc(t('armory.col.unit'))}</th><th class="num">${esc(t('armory.col.cost'))}</th></tr></thead><tbody>
          ${buyList.map((b) => `<tr><td>${itemLabel(b.item || { name: `#${b.id}` })}</td><td class="num">${fmtNumber(b.n)}</td><td class="num">${b.unit ? coins(b.unit) : '—'}</td><td class="num">${b.unit ? coins(b.unit * b.n) : '—'}</td></tr>`).join('') || `<tr><td colspan="4" class="muted">${esc(t('armory.nothingToBuy'))}</td></tr>`}
          </tbody></table></div>
        ${untr.size || curr.size ? `<div class="card" style="margin-top:12px"><h2>${esc(t('armory.nonTradable'))}</h2><p class="small muted">${esc(t('cr.timegated'))}</p><table class="data"><tbody>
          ${[...curr.entries()].filter(([id]) => id !== COIN_CURRENCY).map(([id, n]) => { const c = currencyMap.get(id); return `<tr><td>${c?.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''} ${esc(c?.name || `#${id}`)}</td><td class="num">${fmtNumber(n)}</td></tr>`; }).join('')}
          ${[...untr.entries()].map(([id, n]) => `<tr><td>${itemLabel(items.get(id) || { name: `#${id}` })}</td><td class="num">${fmtNumber(n)}</td></tr>`).join('')}
        </tbody></table></div>` : ''}
        <div class="card" style="margin-top:12px"><h2>${esc(t('cr.toCraft'))}</h2><p class="small muted">${esc(t('cr.toCraftHint'))}</p>
          <table class="data"><tbody>${craftList.map((c) => `<tr><td>${itemLabel(c.item)}</td><td class="num">${fmtNumber(c.n)}</td></tr>`).join('')}</tbody></table></div>`;
      out.querySelector('#cr-copy2').addEventListener('click', () => {
        const lines = buyList.map((b) => `${b.n} × ${b.item?.name || `#${b.id}`}`);
        copyWithToast(lines.join('\n') || '-', `${lines.length} ${t('armory.lines')}`);
      });
    } catch (e) { if (run === asstRun) out.innerHTML = errorBox(e); }
  }

  function show(k) {
    tab = k; state.set('craftTab', k);
    root.querySelectorAll('#cr-tabs .chip').forEach((c) => c.classList.toggle('on', c.dataset.tab === k));
    ({ mine: renderMine, wiki: renderWiki, guides: renderGuides, assistant: renderAssistant })[k]();
  }
  $('#cr-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
  body().addEventListener('click', (e) => { const b = e.target.closest('[data-guide]'); if (b) { g.disc = b.dataset.guide; state.set('craftGuideDisc', g.disc); show('guides'); } });
  show(tab);
  return () => { asstRun++; };
}
