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
import { loadIndex, norm } from '../tp.js';
import { discover, expand, summarize, COIN_CURRENCY } from '../craft.js';

const TABS = ['mine', 'guides', 'assistant'];
// Icônes officielles des établis (API /v2/files map_crafting_*, © ArenaNet)
const R = 'https://render.guildwars2.com/file/';
const STATION = {
  Armorsmith: '2952B92FA93C03A5281F94D223A4CE4C7E0B0906/102461.png', Leatherworker: '192D1D0D73BA7899F1745F32BAC1634C1B4671BF/102464.png',
  Tailor: '0EB64958BE48AB9605DD56807713215095B8BEED/102459.png', Weaponsmith: 'AEEF1CF774EE0D5917D5E1CF3AAC269FEE5EC03A/102460.png',
  Huntsman: '0C91017241F016EF35A2BCCE183CA9F7374023FC/102462.png', Artificer: '0D75999D6DEA1FDFF9DB43BBC2054B62764EB9A0/102463.png',
  Jeweler: 'F97F4D212B1294052A196734C71BCE42E199735B/102458.png', Chef: '424E410B90DE300CEB4A1DE2AB954A287C7A5419/102465.png',
  Scribe: 'F95DFA3FBDCC9E9F317551A903E5A2A6DF1CC7E3/1293677.png',
};

// Catalogue DataWars2 (noms FR/EN → identifiant + icône officielle), pour illustrer les étapes des guides
let nameIdx = null;
const lookupIcon = (n) => nameIdx?.get(norm(n))?.img || '';
const lookupId = (n) => nameIdx?.get(norm(n))?.id || null;
async function resolveGuideItems(guide) {
  if (guide._resolved) return false;
  if (!nameIdx) {
    const idx = await loadIndex();
    nameIdx = new Map();
    idx.forEach((i) => [i.name_fr, i.name].forEach((n) => { if (n) { const k = norm(n); if (!nameIdx.has(k)) nameIdx.set(k, { id: i.id, img: i.img }); } }));
  }
  let changed = false;
  const fix = (o, withId) => { const m = nameIdx.get(norm(o.name)); if (!m) return; if (withId && !o.id) { o.id = m.id; changed = true; } if (!o.icon && m.img) { o.icon = m.img; changed = true; } };
  guide.tiers.forEach((tr) => { tr.buy.forEach((i) => fix(i, false)); tr.levels.forEach((l) => l.steps.forEach((st) => { fix(st, true); (st.parts || []).forEach((p) => fix(p, false)); })); });
  guide.shopping.forEach((s) => s.items.forEach((i) => fix(i, false)));
  guide._resolved = true;
  return changed;
}

export async function mount(root) {
  const lang = () => (getLang() === 'en' ? 'en' : 'fr');
  const L = (o) => (o ? o[lang()] ?? o.fr : '');
  const discName = (id) => t(`craft.${id}`, {}, id);
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const statName = (s) => (lang() === 'fr' ? cap(s.fr) : s.en);
  let tab = state.get('craftTab') || 'mine';
  if (!TABS.includes(tab)) tab = 'mine';
  const station = (id, cls = '') => `<span class="crh-hex ${cls}"><img src="${R}${STATION[id]}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${DISCIPLINES.find((d) => d.id === id)?.icon || ''}'}))"></span>`;

  root.innerHTML = `
    <div class="segc cr-tabs" id="cr-tabs">${TABS.map((k) => `<button type="button" data-tab="${k}">${esc(t(`cr.tab.${k}`))}</button>`).join('')}</div>
    <div id="cr-body"></div>`;
  const $ = (s) => root.querySelector(s);
  const body = () => $('#cr-body');

  // ---------------------------------------------------------------- ART-01 / ART-02 établi par métier
  let sel = state.get('craftDisc') || null;
  let inventory = null;
  let hubRun = 0;
  async function renderMine() {
    const run = ++hubRun;
    body().innerHTML = loading();
    let chars = [];
    if (session.status !== 'none' && has('characters')) { try { chars = (await characters()).sort((x, y) => y.age - x.age); } catch { chars = []; } }
    if (run !== hubRun) return;
    const best = new Map(); const who = new Map();
    chars.forEach((c) => (c.crafting || []).forEach((cr) => {
      const b = best.get(cr.discipline);
      if (!b || cr.rating > b.rating) best.set(cr.discipline, { rating: cr.rating, who: c.name });
      if (!who.has(cr.discipline)) who.set(cr.discipline, []);
      who.get(cr.discipline).push({ name: c.name, rating: cr.rating, active: cr.active });
    }));
    who.forEach((l) => l.sort((x, y) => y.rating - x.rating));
    if (!DISCIPLINES.some((d) => d.id === sel)) sel = (DISCIPLINES.find((d) => { const b = best.get(d.id); return b && b.rating < d.max; }) || DISCIPLINES[0]).id;
    const keyed = chars.length > 0;
    body().innerHTML = `
      <div class="crh">
        <nav class="crh-rail" aria-label="${esc(t('cr.disciplines'))}">
          <div class="crh-rail-h">${esc(t(keyed ? 'cr.accountBest' : 'cr.disciplines'))}</div>
          ${DISCIPLINES.map((d) => {
            const b = best.get(d.id); const lv = b?.rating || 0; const full = lv >= d.max;
            return `<button type="button" class="crh-disc ${d.id === sel ? 'on' : ''} ${keyed && !b ? 'none' : ''}" data-disc="${d.id}" aria-pressed="${d.id === sel}">
              ${station(d.id, d.id === sel ? 'on' : '')}
              <span class="crh-dt"><span class="crh-dl"><b>${esc(discName(d.id))}</b>${keyed ? `<span class="${full ? 'ok' : ''}">${lv} / ${d.max}</span>` : ''}</span>
                ${keyed ? `<span class="crh-bar ${full ? 'full' : ''}"><span style="width:${(lv / d.max) * 100}%"></span></span><span class="crh-who">${b ? esc(b.who) : esc(t('cr.noOne'))}</span>` : ''}</span>
            </button>`;
          }).join('')}
          <details class="crh-rules"><summary>${esc(t('cr.rules'))}</summary><ul>${RULES.map((r) => `<li>${esc(L(r))}</li>`).join('')}</ul></details>
        </nav>
        <div class="crh-main" id="crh-main"></div>
      </div>
      ${!keyed ? `<p class="small muted" style="margin-top:10px">${esc(t('cr.noKeyHub'))}</p>` : ''}`;
    body().querySelector('.crh-rail').addEventListener('click', (e) => {
      const b = e.target.closest('[data-disc]'); if (!b) return;
      sel = b.dataset.disc; state.set('craftDisc', sel);
      body().querySelectorAll('.crh-disc').forEach((x) => { const on = x.dataset.disc === sel; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); x.querySelector('.crh-hex').classList.toggle('on', on); });
      renderDisc(best, who, keyed);
    });
    renderDisc(best, who, keyed);
  }

  // Guide conseillé selon le niveau atteint
  function hubSlug(d, lv) {
    const pref = (state.get('craftHubVar') || {})[d.id];
    if (d.id === 'Chef') return { slug: pref || (lv >= 400 ? 'cooking_450' : 'cooking_karma_light'), variants: COOKING_GUIDES.map((c) => ({ id: c.slug, name: c.name, slug: c.slug })) };
    const variants = GUIDE_VARIANTS.filter((v) => guideSlug(d.id, v.id)).map((v) => ({ id: v.id, name: v.name, slug: guideSlug(d.id, v.id) }));
    const def = lv >= 400 && variants.some((v) => v.id === '400') ? '400' : 'normal';
    const id = variants.some((v) => v.id === pref) ? pref : def;
    return { slug: guideSlug(d.id, id), variant: id, variants };
  }

  function renderDisc(best, who, keyed) {
    const run = ++hubRun;
    const d = DISCIPLINES.find((x) => x.id === sel);
    const main = body().querySelector('#crh-main'); if (!main) return;
    const lv = best.get(d.id)?.rating || 0; const full = keyed && lv >= d.max;
    const people = who.get(d.id) || [];
    const hs = hubSlug(d, lv);
    main.innerHTML = `
      <section class="crh-banner">
        ${station(d.id, 'on lg')}
        <div class="crh-bt">
          <h2>${esc(discName(d.id))}</h2>
          <span>${keyed ? `${esc(t('cr.level'))} <b>${lv}</b> / ${d.max}` : esc(t('cr.maxLevel', { n: d.max }))}${people.length ? ` · ${people.map((p) => `${esc(p.name)} ${p.rating} <span class="${p.active ? 'ok' : 'muted'}">(${esc(t(p.active ? 'cr.activeShort' : 'cr.inactiveShort'))})</span>`).join(' · ')}` : ''}</span>
          ${keyed ? `<span class="crh-bar lg ${full ? 'full' : ''}"><span style="width:${(lv / d.max) * 100}%"></span></span>` : ''}
        </div>
      </section>
      <div class="crh-grid">
        <section class="crh-card" id="crh-next">
          <div class="crh-ch"><h3>${esc(t('cr.hub.continue'))}</h3>
            ${full ? '' : hs.variants.length > 1 ? (d.id === 'Chef'
              ? `<select class="input small" id="crh-var">${hs.variants.map((v) => `<option value="${v.id}" ${v.slug === hs.slug ? 'selected' : ''}>${esc(L(v.name))}</option>`).join('')}</select>`
              : `<div class="segc" id="crh-var">${hs.variants.map((v) => `<button type="button" class="${v.id === hs.variant ? 'on' : ''}" data-v="${v.id}">${esc(L(v.name).replace(/\s*\(.*\)$/, ''))}</button>`).join('')}</div>`) : ''}</div>
          <div class="crh-body">${full ? `<div class="crh-full">✔ ${esc(t('cr.hub.maxed'))}</div>` : loading(t('cr.loadingGuide'))}</div>
        </section>
        <section class="crh-card" id="crh-shop">
          <div class="crh-ch"><h3>${esc(t('cr.hub.shop'))}</h3><span class="small muted">${esc(t(has('inventories') ? 'cr.hub.invDeducted' : 'cr.noInv'))}</span></div>
          <div class="crh-body">${full ? `<div class="small muted">${esc(t('armory.nothingToBuy'))}</div>` : loading()}</div>
        </section>
        <section class="crh-card wide">
          <div class="crh-makes">
            <div class="crh-mk">
              <h3>${esc(t('cr.hub.makes'))}</h3>
              <p>${esc(L(d.makes))}</p>
              <p class="small muted">${esc(L(d.tip))}</p>
            </div>
            <div class="crh-mk-actions">
              <a class="btn" href="https://wiki-fr.guildwars2.com/wiki/${d.wiki}" target="_blank" rel="noopener">${esc(t('cr.wiki'))}</a>
              ${['Armorsmith', 'Leatherworker', 'Tailor', 'Weaponsmith', 'Huntsman', 'Artificer'].includes(d.id) ? `<button type="button" class="btn" id="crh-asc">${esc(t('cr.hub.ascended'))}</button>` : ''}
            </div>
          </div>
        </section>
      </div>`;
    main.querySelector('#crh-asc')?.addEventListener('click', () => show('assistant'));
    const setVar = (v) => { const all = { ...(state.get('craftHubVar') || {}) }; all[d.id] = v; state.set('craftHubVar', all); renderDisc(best, who, keyed); };
    main.querySelector('#crh-var')?.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) setVar(b.dataset.v); });
    main.querySelector('#crh-var')?.addEventListener('change', (e) => { if (e.target.value) setVar(e.target.value); });
    if (full) return;
    (async () => {
      try {
        const guide = await loadGuide(hs.slug, lang());
        if (run !== hubRun || !main.isConnected) return;
        if (has('inventories') && !inventory) { try { inventory = await loadInventory(); } catch { inventory = null; } }
        if (run !== hubRun || !main.isConnected) return;
        const done = new Set(state.get(`craftSteps:${hs.slug}`) || []);
        const flat = []; guide.tiers.forEach((tier) => tier.levels.forEach((l) => l.steps.forEach((st) => flat.push({ ...st, level: l.level }))));
        const nextIdx = flat.findIndex((_, k) => !done.has(k));
        const pct = flat.length ? Math.round((done.size / flat.length) * 100) : 0;
        const levels = [...new Set(flat.map((s) => s.level))];
        const nx = flat[nextIdx];
        const after = nx ? flat.slice(nextIdx + 1).filter((s) => s.level === nx.level).slice(0, 2) : [];
        const lvTo = nx ? levels[levels.indexOf(nx.level) + 1] : null;
        const goGuide = () => { g.disc = d.id; state.set('craftGuideDisc', g.disc); if (d.id === 'Chef') g.cook = hs.slug; else g.variant = hs.variant; show('guides'); };
        main.querySelector('#crh-next .crh-body').innerHTML = `
          ${nx ? `<div class="crh-step">
            <span class="crh-sk">${esc(t('cr.hub.nextStep'))} · ${esc(t('cr.level'))} ${esc(String(nx.level))}${lvTo != null ? ` → ${esc(String(lvTo))}` : ''}</span>
            <span class="crh-st r-${esc(nx.rarity)}">${esc(nx.text)}</span>
            ${nx.ingredients.length ? `<span class="small muted">${esc(nx.ingredients.join(' + '))}</span>` : ''}
            ${after.length ? `<span class="small muted">${esc(t('cr.hub.then'))} ${after.map((s) => esc(s.text)).join(' · ')}</span>` : ''}
          </div>` : `<div class="crh-full">✔ ${esc(t('cr.hub.guideDone'))}</div>`}
          <div class="crh-pl"><span class="muted">${esc(t('cr.hub.followed'))}</span><span><b>${pct} %</b> · ${esc(t('cr.hub.stepsOf', { n: done.size, total: flat.length }))}</span></div>
          <span class="crh-bar lg"><span style="width:${pct}%"></span></span>
          <div class="crh-actions"><button type="button" class="btn primary" id="crh-go">${esc(t(done.size ? 'cr.hub.resume' : 'cr.hub.start'))}</button><a class="btn" href="${esc(guide.url)}" target="_blank" rel="noopener">gw2crafts.net</a></div>`;
        main.querySelector('#crh-go').addEventListener('click', goGuide);
        // Liste de courses du guide, inventaire déduit
        const stock = inventory?.stock || new Map();
        const all = guide.shopping.flatMap((s) => s.items).map((i) => ({ ...i, rem: Math.max(0, i.need - (stock.get(i.id) || 0)) }));
        const left = all.filter((i) => i.rem > 0).sort((x, y) => y.unit * y.rem - x.unit * x.rem);
        const total = left.reduce((s, i) => s + i.unit * i.rem, 0);
        const shown = left.slice(0, 6);
        main.querySelector('#crh-shop .crh-body').innerHTML = `
          <ul class="crh-mats">${shown.map((i) => `<li><span class="r-${esc(i.rarity)}">${esc(i.name)}</span><span class="muted">${fmtNumber(i.need - i.rem)} / ${fmtNumber(i.need)}</span><span>${i.unit ? coins(i.unit * i.rem) : '—'}</span></li>`).join('')
            || `<li class="ok">✔ ${esc(t('armory.nothingToBuy'))}</li>`}</ul>
          ${left.length > shown.length ? `<div class="small muted">${esc(t('cr.hub.more', { n: left.length - shown.length }))}</div>` : ''}
          <div class="crh-total"><span>${esc(t(inventory ? 'cr.remainingCost' : 'cr.totalCost'))}</span><b>${coins(total)}</b></div>
          <div class="crh-actions"><button type="button" class="btn" id="crh-copy">📋 ${esc(t('armory.copyList'))}</button><button type="button" class="btn" id="crh-all">${esc(t('cr.hub.fullList'))}</button></div>`;
        main.querySelector('#crh-copy').addEventListener('click', () => {
          const lines = left.map((i) => `${i.rem} × ${i.name}`);
          copyWithToast(lines.join('\n') || '-', `${lines.length} ${t('armory.lines')}`);
        });
        main.querySelector('#crh-all').addEventListener('click', goGuide);
      } catch (e) {
        if (run !== hubRun || !main.isConnected) return;
        main.querySelector('#crh-next .crh-body').innerHTML = `${errorBox(e)}<p class="small"><a href="https://gw2crafts.net/${lang() === 'fr' ? 'fr/' : ''}${esc(hs.slug)}.html" target="_blank" rel="noopener">${esc(t('cr.openSite'))}</a></p>`;
        main.querySelector('#crh-shop .crh-body').innerHTML = '';
      }
    })();
  }

  // ---------------------------------------------------------------- ART-03 guides de montée
  // Deux présentations au choix (state craftGuideMode) : « carnet » par paliers (toutes les étapes
  // illustrées + achats du palier) ou « session guidée » (une étape à la fois). Les cases cochées
  // (craftSteps:<slug>, index à plat des étapes) sont communes aux deux vues et à la fiche du métier.
  const g = { disc: state.get('craftGuideDisc') || 'Armorsmith', variant: 'normal', cook: 'cooking_karma_light', tier: {} };
  let guideRun = 0;
  let keyOff = null;
  async function renderGuides() {
    const run = ++guideRun;
    if (keyOff) { keyOff(); keyOff = null; }
    const d = DISCIPLINES.find((x) => x.id === g.disc) || DISCIPLINES[0];
    const variants = d.id === 'Chef' ? [] : GUIDE_VARIANTS.filter((v) => guideSlug(d.id, v.id));
    if (d.id !== 'Chef' && !variants.some((v) => v.id === g.variant)) g.variant = 'normal';
    const slug = d.id === 'Chef' ? g.cook : guideSlug(d.id, g.variant);
    const mode = state.get('craftGuideMode') === 'session' ? 'session' : 'book';
    body().innerHTML = `
      <div class="gd-bar">
        <label class="gd-disc">${station(d.id, 'on')}<select class="input" id="cr-disc" aria-label="${esc(t('cr.disciplines'))}">${DISCIPLINES.map((x) => `<option value="${x.id}" ${x.id === d.id ? 'selected' : ''}>${esc(discName(x.id))}</option>`).join('')}</select></label>
        <div class="segc" id="cr-var">${d.id === 'Chef'
          ? COOKING_GUIDES.map((c) => `<button type="button" class="${c.slug === g.cook ? 'on' : ''}" data-cook="${c.slug}">${esc(L(c.name))}</button>`).join('')
          : variants.map((v) => `<button type="button" class="${v.id === g.variant ? 'on' : ''}" data-var="${v.id}">${esc(L(v.name))}</button>`).join('')}</div>
        <span class="gd-sp"></span>
        <div class="segc gd-mode" id="gd-mode" role="group" aria-label="${esc(t('cr.gd.modeLabel'))}">
          <button type="button" data-mode="book" class="${mode === 'book' ? 'on' : ''}">${esc(t('cr.gd.mode.book'))}</button>
          <button type="button" data-mode="session" class="${mode === 'session' ? 'on' : ''}">${esc(t('cr.gd.mode.session'))}</button>
        </div>
      </div>
      <div id="cr-guide">${loading(t('cr.loadingGuide'))}</div>`;
    $('#cr-disc').addEventListener('change', (e) => { g.disc = e.target.value; state.set('craftGuideDisc', g.disc); renderGuides(); });
    $('#cr-var').addEventListener('click', (e) => {
      const b = e.target.closest('[data-var],[data-cook]'); if (!b) return;
      if (b.dataset.var) g.variant = b.dataset.var; else g.cook = b.dataset.cook;
      renderGuides();
    });
    $('#gd-mode').addEventListener('click', (e) => { const b = e.target.closest('[data-mode]'); if (b) { state.set('craftGuideMode', b.dataset.mode); renderGuides(); } });
    const box = $('#cr-guide');
    let guide;
    try {
      guide = await loadGuide(slug, lang());
      if (run !== guideRun || !box.isConnected) return;
      if (has('inventories') && !inventory) { try { inventory = await loadInventory(); } catch { inventory = null; } }
      if (run !== guideRun || !box.isConnected) return;
    } catch (e) {
      if (box.isConnected) box.innerHTML = `${errorBox(e)}<p class="small"><a href="https://gw2crafts.net/${lang() === 'fr' ? 'fr/' : ''}${esc(slug)}.html" target="_blank" rel="noopener">${esc(t('cr.openSite'))}</a></p>`;
      return;
    }
    const ctx = guideContext(guide, slug);
    const draw = () => {
      if (run !== guideRun || !box.isConnected) return;
      if (keyOff) { keyOff(); keyOff = null; }
      if (state.get('craftGuideMode') === 'session') drawSession(box, ctx, d, draw); else drawBook(box, ctx, draw);
    };
    draw();
    // Icônes et identifiants manquants (catalogue DataWars2, noms FR/EN), puis nouveau rendu
    resolveGuideItems(guide).then((changed) => { if (changed) draw(); }).catch(() => {});
  }

  // Données communes aux deux vues
  function guideContext(guide, slug) {
    const doneKey = `craftSteps:${slug}`;
    const flat = [];
    guide.tiers.forEach((tier, ti) => tier.levels.forEach((lv, li) => {
      const nextLv = tier.levels[li + 1]?.level ?? guide.tiers[ti + 1]?.levels[0]?.level ?? tier.to ?? null;
      lv.steps.forEach((st) => flat.push({ st, k: flat.length, ti, lv: lv.level, lvTo: nextLv, end: !st.verb }));
    }));
    const stock = inventory?.stock || new Map();
    return {
      guide, slug, flat, stock, doneKey,
      done: () => new Set(state.get(doneKey) || []),
      toggle: (k, on) => { const s = new Set(state.get(doneKey) || []); if (on) s.add(k); else s.delete(k); state.set(doneKey, [...s]); },
      firstOpen: () => { const dn = new Set(state.get(doneKey) || []); const f = flat.find((x) => !x.end && !dn.has(x.k)); return f ? f.k : -1; },
    };
  }

  const iconImg = (url, size, cls = '') => (url
    ? `<img class="gd-ic ${cls}" src="${esc(url)}" width="${size}" height="${size}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`
    : `<span class="gd-ic gd-ic-none ${cls}" style="width:${size}px;height:${size}px"></span>`);
  const isDisc = (st) => st.discover;
  const verbOf = (st) => t(isDisc(st) ? 'cr.gd.discover' : 'cr.gd.make');
  const tierName = (tier, i) => t('cr.gd.tier', { n: i + 1 });
  const tierRange = (tier) => (tier.from != null ? t('cr.gd.lv', { a: tier.from, b: tier.to }) : '');
  const buyOf = (ctx, ti) => {
    const tier = ctx.guide.tiers[ti];
    const list = tier?.buy?.length ? tier.buy : ctx.guide.shopping.flatMap((s) => s.items);
    return list.map((i) => { const have = Math.min(i.need, ctx.stock.get(i.id) || 0); return { ...i, have, rem: i.need - have }; });
  };

  // Ingrédients d'une étape : découverte = lus dans la page ; fabrication = recette officielle (/v2/recipes)
  const recipeMemo = new Map();
  async function ingredientsOf(st) {
    if (st.parts?.length) return st.parts.map((p) => ({ name: p.name, icon: p.icon || lookupIcon(p.name), per: p.qty, id: lookupId(p.name) }));
    const id = st.id || lookupId(st.name);
    if (!id) return null;
    if (recipeMemo.has(id)) return recipeMemo.get(id);
    const p = (async () => {
      const rids = await api.get('/v2/recipes/search', { params: { output: id }, lang: false });
      if (!rids?.length) return null;
      const r = (await api.getMany('/v2/recipes', [rids[0]], { lang: false })).get(rids[0]);
      if (!r) return null;
      const ing = (r.ingredients || []).filter((x) => (x.type || 'Item') === 'Item');
      const its = await api.items(ing.map((x) => x.item_id ?? x.id));
      return ing.map((x) => { const it = its.get(x.item_id ?? x.id); return { id: x.item_id ?? x.id, name: it?.name || `#${x.item_id ?? x.id}`, icon: it?.icon || '', per: x.count, out: r.output_item_count || 1 }; });
    })().catch(() => null);
    recipeMemo.set(id, p);
    return p;
  }
  const totalFor = (st, ing) => (isDisc(st) ? ing.per : Math.ceil((st.qty || 1) / (ing.out || 1)) * ing.per);

  // Remplit les pastilles d'ingrédients d'un conteneur (après rendu)
  function fillIngredients(root, ctx, big = false) {
    root.querySelectorAll('[data-ing]').forEach(async (el) => {
      const x = ctx.flat[Number(el.dataset.ing)]; if (!x) return;
      const ing = await ingredientsOf(x.st);
      if (!el.isConnected || !ing?.length) return;
      el.innerHTML = ing.map((i) => {
        const tot = totalFor(x.st, i);
        if (!big) return `<span class="gd-chip" title="${esc(i.name)}">${iconImg(i.icon, 22)}<span>${fmtNumber(tot)}</span></span>`;
        const have = i.id && inventory ? (ctx.stock.get(i.id) || 0) : null;
        const st = have == null ? '' : `<small class="${have >= tot ? 'ok' : 'warn'}">${esc(t('cr.gd.youHave', { n: fmtNumber(have) }))}</small>`;
        return `<span class="gd-ingbig">${iconImg(i.icon, 36)}<span class="gd-ingt"><b>${fmtNumber(tot)}</b><span class="gd-ingn">${esc(i.name)}</span>${st}</span></span>`;
      }).join('');
    });
  }

  // ---------------------------------------------------------------- vue A : carnet par paliers
  function drawBook(box, ctx, redraw) {
    const { guide, flat } = ctx;
    const done = ctx.done();
    const cur = ctx.firstOpen();
    const curTi = cur >= 0 ? flat[cur].ti : Math.max(0, guide.tiers.length - 1);
    const ti = Math.min(g.tier[ctx.slug] ?? curTi, guide.tiers.length - 1);
    const tier = guide.tiers[ti];
    const hide = !!state.get('craftHideDone');
    const tierSteps = (i) => flat.filter((x) => x.ti === i && !x.end);
    const rail = guide.tiers.map((tr, i) => {
      const ss = tierSteps(i); const nd = ss.filter((x) => done.has(x.k)).length;
      const pct = ss.length ? Math.round((nd / ss.length) * 100) : 0;
      const label = nd === ss.length && ss.length ? t('cr.gd.tierDone') : (i === curTi ? t('cr.gd.tierCur', { d: nd, n: ss.length }) : t('cr.gd.tierTodo', { n: ss.length }));
      return `<button type="button" class="gd-tier ${i === ti ? 'on' : ''} ${pct === 100 ? 'full' : ''}" data-tier="${i}">
        <span class="gd-th"><b>${esc(tierName(tr, i))}</b><span>${esc(tierRange(tr))}</span></span>
        <span class="gd-tc">${tr.cost ? coins(tr.cost) : '&nbsp;'}</span>
        <span class="crh-bar ${pct === 100 ? 'full' : ''}"><span style="width:${pct}%"></span></span>
        <span class="gd-ts">${esc(label)}</span></button>`;
    }).join('');
    const levels = tier.levels.map((lv) => {
      const ss = flat.filter((x) => x.ti === ti && x.lv === lv.level);
      const real = ss.filter((x) => !x.end);
      const nd = real.filter((x) => done.has(x.k)).length;
      const nMake = real.filter((x) => !isDisc(x.st)).length;
      const to = ss[0]?.lvTo;
      const rows = ss.filter((x) => !(hide && done.has(x.k))).map((x) => {
        const st = x.st;
        if (x.end) return `<div class="gd-row gd-end">✔ ${esc(st.text)}</div>`;
        const on = done.has(x.k);
        return `<label class="gd-row ${on ? 'done' : ''} ${x.k === cur ? 'cur' : ''}" data-k="${x.k}">
          <input type="checkbox" data-step="${x.k}" ${on ? 'checked' : ''}>
          <span class="gd-slot r-b-${esc(st.rarity)}">${iconImg(st.icon, 36)}</span>
          <span class="gd-q">×${fmtNumber(st.qty || 1)}</span>
          <span class="gd-n r-${esc(st.rarity)}">${esc(st.name)}</span>
          <span class="gd-verb ${isDisc(st) ? 'disc' : ''}">${esc(verbOf(st))}</span>
          <span class="gd-ing" data-ing="${x.k}"></span>
        </label>`;
      }).join('');
      return `<div class="gd-level">
        <div class="gd-lh"><h3>${esc(t('cr.gd.levelHead', { a: lv.level, b: to ?? '…' }))}</h3>
          <span class="muted small">${esc(t('cr.gd.levelCount', { d: nd, n: real.length, m: nMake, x: real.length - nMake }))}</span></div>
        ${rows || `<div class="gd-row gd-end muted">✔ ${esc(t('cr.gd.levelDone'))}</div>`}
      </div>`;
    }).join('');
    const buy = buyOf(ctx, ti);
    const left = buy.reduce((s, i) => s + i.rem * i.unit, 0);
    const buyRows = buy.slice().sort((a, b) => (b.rem > 0) - (a.rem > 0)).map((i) => `
      <div class="gd-buy ${i.rem ? '' : 'ok'}">${iconImg(i.icon || lookupIcon(i.name), 32)}
        <span class="gd-bt"><span class="r-${esc(i.rarity)}">${esc(i.name)}</span>
        <small>${inventory ? (i.rem ? `${fmtNumber(i.have)} / ${fmtNumber(i.need)} · ${esc(t('cr.gd.toBuy', { n: fmtNumber(i.rem) }))}` : `${esc(t('cr.gd.inStock'))} · ${fmtNumber(i.need)}`) : `${fmtNumber(i.need)} × ${i.unit ? coins(i.unit) : '—'}`}</small></span>
        <span class="gd-bc">${i.unit && i.rem ? coins(i.rem * i.unit) : ''}</span></div>`).join('');
    const full = guide.shopping.flatMap((s) => s.items).map((i) => { const have = Math.min(i.need, ctx.stock.get(i.id) || 0); return { ...i, have, rem: i.need - have }; });
    box.innerHTML = `
      <div class="gd-rail">${rail}</div>
      <div class="gd-book">
        <section class="gd-steps">
          <div class="gd-sh">
            <h2>${esc(tierName(tier, ti))} <span class="muted">· ${esc(tierRange(tier))}</span></h2>
            <span class="gd-sp"></span>
            <label class="small gd-hide"><input type="checkbox" id="gd-hide" ${hide ? 'checked' : ''}> ${esc(t('cr.gd.hideDone'))}</label>
            <button type="button" class="gd-link" id="gd-simple">${esc(t('cr.gd.simpler'))} →</button>
          </div>
          ${levels}
        </section>
        <aside class="gd-side">
          <div class="gd-card">
            <div class="gd-ch"><h3>${esc(t('cr.gd.buyTier', { n: ti + 1 }))}</h3><small class="muted">${esc(t(inventory ? 'cr.gd.deducted' : 'cr.gd.noInvShort'))}</small></div>
            <div class="gd-buys">${buyRows || `<p class="muted small">${esc(t('armory.nothingToBuy'))}</p>`}</div>
            <div class="gd-total"><span>${esc(t('cr.gd.left'))}</span><b>${coins(left)}</b></div>
            <button type="button" class="btn primary" id="gd-copy">📋 ${esc(t('armory.copyList'))}</button>
          </div>
          <details class="gd-card gd-full">
            <summary>${esc(t('cr.gd.fullList'))} · ${coins(full.reduce((s, i) => s + i.rem * i.unit, 0))}</summary>
            <div class="gd-buys">${full.filter((i) => i.rem).map((i) => `<div class="gd-buy">${iconImg(i.icon || lookupIcon(i.name), 26)}<span class="gd-bt"><span class="r-${esc(i.rarity)}">${esc(i.name)}</span><small>${fmtNumber(i.rem)} × ${i.unit ? coins(i.unit) : '—'}</small></span></div>`).join('')}</div>
            <button type="button" class="btn" id="gd-copyall">📋 ${esc(t('armory.copyList'))}</button>
          </details>
          <p class="small muted">${esc(t('cr.guideNote'))} ${guide.updated ? `${esc(t('cr.updated'))} ${esc(new Date(guide.updated).toLocaleString())} · ` : ''}<a href="${esc(guide.url)}" target="_blank" rel="noopener">gw2crafts.net</a>${inventory ? '' : ` · ${esc(t('cr.noInv'))}`}</p>
        </aside>
      </div>`;
    fillIngredients(box, ctx);
    box.querySelector('.gd-rail').addEventListener('click', (e) => { const b = e.target.closest('[data-tier]'); if (b) { g.tier[ctx.slug] = Number(b.dataset.tier); redraw(); } });
    box.querySelector('#gd-hide').addEventListener('change', (e) => { state.set('craftHideDone', e.target.checked); redraw(); });
    box.querySelector('#gd-simple').addEventListener('click', () => { state.set('craftGuideMode', 'session'); renderGuides(); });
    box.querySelector('.gd-steps').addEventListener('change', (e) => {
      const cb = e.target.closest('[data-step]'); if (!cb) return;
      ctx.toggle(Number(cb.dataset.step), cb.checked);
      redraw();
    });
    const copy = (list) => {
      const lines = list.filter((i) => i.rem > 0).map((i) => `${i.rem} × ${i.name}`);
      copyWithToast(lines.join('\n') || '-', `${lines.length} ${t('armory.lines')}`);
    };
    box.querySelector('#gd-copy').addEventListener('click', () => copy(buy));
    box.querySelector('#gd-copyall').addEventListener('click', () => copy(full));
    box.querySelector('.gd-row.cur')?.scrollIntoView?.({ block: 'nearest' });
  }

  // ---------------------------------------------------------------- vue B : session guidée
  function drawSession(box, ctx, d, redraw) {
    const { guide, flat } = ctx;
    const real = flat.filter((x) => !x.end);
    const done = ctx.done();
    const posKey = `craftSession:${ctx.slug}`;
    let k = state.get(posKey);
    if (typeof k !== 'number' || !flat[k] || flat[k].end) k = ctx.firstOpen();
    if (k < 0) {
      box.innerHTML = `<div class="gd-finish card"><h2>✔ ${esc(t('cr.gd.finished'))}</h2><p class="muted">${esc(t('cr.gd.finishedSub'))}</p>
        <button type="button" class="btn" id="gd-book">${esc(t('cr.gd.seeBook'))}</button></div>`;
      box.querySelector('#gd-book').addEventListener('click', () => { state.set('craftGuideMode', 'book'); renderGuides(); });
      return;
    }
    const x = flat[k]; const st = x.st;
    const lvSteps = real.filter((y) => y.ti === x.ti && y.lv === x.lv);
    const idxInLv = lvSteps.findIndex((y) => y.k === k);
    const first = guide.tiers[0]?.from ?? guide.tiers[0]?.levels[0]?.level ?? 0;
    const last = guide.tiers[guide.tiers.length - 1]?.to ?? 400;
    // Barre de progression : part des étapes cochées ; repères = début de chaque palier
    const pctDone = real.length ? (real.filter((y) => done.has(y.k)).length / real.length) * 100 : 0;
    const ticks = guide.tiers.slice(1).map((tr, i) => { const pos = real.findIndex((y) => y.ti === i + 1); return pos > 0 ? `<i style="left:${(pos / real.length) * 100}%" title="${esc(tierName(tr, i + 1))}"></i>` : ''; }).join('');
    const fullLeft = guide.shopping.flatMap((s) => s.items).reduce((s, i) => s + Math.max(0, i.need - (ctx.stock.get(i.id) || 0)) * i.unit, 0);
    const next = []; for (let j = k + 1; j < flat.length && next.length < 7; j++) if (!flat[j].end && !done.has(j)) next.push(flat[j]);
    const buy = buyOf(ctx, x.ti);
    box.innerHTML = `
      <div class="gd-band">
        <div class="gd-bd"><b>${esc(discName(d.id))}</b><span class="muted small">${esc(tierName(guide.tiers[x.ti], x.ti))} · ${esc(tierRange(guide.tiers[x.ti]))}</span></div>
        <div class="gd-prog"><div class="gd-track"><span style="width:${pctDone}%"></span>${ticks}</div>
          <div class="gd-pl"><span>${first}</span><span class="muted small">${esc(t('cr.hub.stepsOf', { n: done.size, total: real.length }))}</span><span>${last}</span></div></div>
        <div class="gd-bl"><span class="muted small">${esc(t(inventory ? 'cr.remainingCost' : 'cr.totalCost'))}</span><b>${coins(fullLeft)}</b></div>
      </div>
      <div class="gd-sess">
        <aside class="gd-card gd-mats">
          <h3>${esc(t('cr.gd.forTier', { n: x.ti + 1 }))}</h3>
          ${buy.slice(0, 9).map((i) => { const pct = i.need ? Math.round((i.have / i.need) * 100) : 100; return `<div class="gd-mat">${iconImg(i.icon || lookupIcon(i.name), 34)}
            <span class="gd-mt"><span class="gd-ml"><span class="r-${esc(i.rarity)}">${esc(i.name)}</span><small class="${i.rem ? 'warn' : 'ok'}">${inventory ? `${fmtNumber(i.have)} / ${fmtNumber(i.need)}` : fmtNumber(i.need)}</small></span>
            ${inventory ? `<span class="crh-bar ${i.rem ? '' : 'full'}"><span style="width:${pct}%"></span></span>` : ''}</span></div>`; }).join('')}
          ${buy.length > 9 ? `<small class="muted">${esc(t('cr.hub.more', { n: buy.length - 9 }))}</small>` : ''}
        </aside>
        <main class="gd-focus">
          <div class="gd-kicker">${esc(t('cr.gd.stepOf', { i: idxInLv + 1, n: lvSteps.length, a: x.lv, b: x.lvTo ?? '…' }))}</div>
          <div class="gd-big r-b-${esc(st.rarity)}">${iconImg(st.icon, 96)}<span class="gd-qty">×${fmtNumber(st.qty || 1)}</span></div>
          <span class="gd-verb ${isDisc(st) ? 'disc' : ''}">${esc(isDisc(st) ? t('cr.gd.discoverHint') : t('cr.gd.makeN', { n: fmtNumber(st.qty || 1) }))}</span>
          <h2 class="r-${esc(st.rarity)}">${esc(st.name)}</h2>
          ${done.has(k) ? `<span class="gd-already">✔ ${esc(t('cr.gd.already'))}</span>` : ''}
          <div class="gd-recipe"><span class="muted small">${esc(isDisc(st) ? t('cr.gd.combine') : t('cr.gd.times', { n: fmtNumber(st.qty || 1) }))}</span><span class="gd-ingbigs" data-ing="${k}"><span class="muted small">…</span></span></div>
          <div class="gd-act">
            <button type="button" class="btn" id="gd-prev">← ${esc(t('cr.gd.prev'))}</button>
            <button type="button" class="btn primary gd-done" id="gd-done">✔ ${esc(t('cr.gd.done'))}</button>
            <button type="button" class="btn" id="gd-skip">${esc(t('cr.gd.skip'))} →</button>
          </div>
          <small class="muted">${esc(t('cr.gd.keys'))}</small>
        </main>
        <aside class="gd-card gd-next">
          <h3>${esc(t('cr.gd.next'))}</h3>
          ${next.map((y) => `<button type="button" class="gd-nx" data-go="${y.k}">${iconImg(y.st.icon, 30)}<span class="gd-bt"><span class="r-${esc(y.st.rarity)}">${esc(y.st.name)}</span><small>${esc(verbOf(y.st))} ×${fmtNumber(y.st.qty || 1)} · ${esc(t('cr.level'))} ${y.lv}</small></span></button>`).join('') || `<p class="muted small">${esc(t('cr.gd.lastStep'))}</p>`}
          <span class="gd-sp"></span>
          <button type="button" class="gd-link" id="gd-book">${esc(t('cr.gd.seeBook'))} →</button>
        </aside>
      </div>`;
    fillIngredients(box, ctx, true);
    const go = (j) => { state.set(posKey, j); redraw(); };
    const nextOpen = (from) => { const dn = ctx.done(); for (let j = from + 1; j < flat.length; j++) if (!flat[j].end && !dn.has(j)) return j; return ctx.firstOpen(); };
    const prevStep = () => { for (let j = k - 1; j >= 0; j--) if (!flat[j].end) return go(j); };
    const markDone = () => { ctx.toggle(k, true); const n = nextOpen(k); state.set(posKey, n); redraw(); };
    const skip = () => { for (let j = k + 1; j < flat.length; j++) if (!flat[j].end) return go(j); };
    box.querySelector('#gd-prev').addEventListener('click', prevStep);
    box.querySelector('#gd-done').addEventListener('click', markDone);
    box.querySelector('#gd-skip').addEventListener('click', skip);
    box.querySelector('#gd-book').addEventListener('click', () => { state.set('craftGuideMode', 'book'); g.tier[ctx.slug] = x.ti; renderGuides(); });
    box.querySelector('.gd-next').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(Number(b.dataset.go)); });
    // Raccourcis clavier : Entrée = c'est fait, ← / → = naviguer (hors champs de saisie)
    const onKey = (e) => {
      if (!box.isConnected) { document.removeEventListener('keydown', onKey); return; }
      if (e.target.closest?.('input, select, textarea, button, a, summary, [contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') { e.preventDefault(); markDone(); } else if (e.key === 'ArrowRight') { e.preventDefault(); skip(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); prevStep(); }
    };
    document.addEventListener('keydown', onKey);
    keyOff = () => document.removeEventListener('keydown', onKey);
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
    hubRun++; guideRun++;
    if (keyOff) { keyOff(); keyOff = null; }
    root.querySelectorAll('#cr-tabs [data-tab]').forEach((c) => c.classList.toggle('on', c.dataset.tab === k));
    ({ mine: renderMine, guides: renderGuides, assistant: renderAssistant })[k]();
  }
  $('#cr-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
  body().addEventListener('click', (e) => { const b = e.target.closest('[data-guide]'); if (b) { g.disc = b.dataset.guide; state.set('craftGuideDisc', g.disc); show('guides'); } });
  show(tab);
  return () => { asstRun++; hubRun++; guideRun++; if (keyOff) keyOff(); };
}
