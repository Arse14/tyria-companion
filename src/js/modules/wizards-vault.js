// Chambre forte du sorcier.
// v0.36 (EVO-05 : WV-01 à WV-03) — objectifs, acclamations encore gagnables, planificateur de boutique.
// v0.47 — disposition calquée sur la fenêtre du jeu (demande de l'utilisateur, captures à l'appui) pour ne pas
//   dépayser le joueur : colonne d'icônes à gauche (Objectifs / Récompenses astrales / Récompenses d'héritage),
//   onglets Quotidien / Hebdomadaire / Spécial, bannière avec le temps restant et la barre de méta, lignes
//   d'objectifs à cadre vert avec l'icône du mode de jeu, grille de récompenses « N disponibles », saisons
//   d'héritage en carrousels d'illustrations. Icônes et bannières officielles (© ArenaNet) du GW2 Wiki.
// API : /v2/wizardsvault (saison), /v2/wizardsvault/listings, /v2/account/wizardsvault/daily|weekly|special|listings
// (permissions « account » + « progression »), solde via /v2/account/wallet (monnaie 63, « wallet »).

import * as api from '../api.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtNumber } from '../util.js';
import { loading, errorBox, keyGate } from '../ui.js';
import { has } from '../session.js';
import { wikiPath } from '../md5.js';
import { LEGACY_SEASONS } from '../data/wv-legacy.js';

const W = 'https://wiki.guildwars2.com/images/';
const IC = {
  acclaim: `${W}a/a7/Astral_Acclaim.png`,
  vault: `${W}6/60/Wizard%27s_Vault_interface_icon.png`,
  obj: `${W}b/b2/Wizard%27s_Vault_Objectives.png`,
  astral: `${W}1/15/Wizard%27s_Vault_Astral_Rewards.png`,
  legacy: `${W}2/2e/Wizard%27s_Vault_Legacy_Rewards.png`,
  PvE: `${W}c/c1/Wizard%27s_Vault_PvE.png`, PvP: `${W}e/eb/Wizard%27s_Vault_PvP.png`, WvW: `${W}7/70/Wizard%27s_Vault_WvW.png`,
};
const BANNER = { daily: `${W}6/63/Wizard%27s_Vault_banner_04.png`, weekly: `${W}6/68/Wizard%27s_Vault_banner_01.png`, special: `${W}1/16/Wizard%27s_Vault_banner_03.png` };
const CAP = 1300; // plafond d'acclamations astrales détenues (affiché « solde/1300 » en jeu)
const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const acImg = (s = 16) => `<img class="wvw-aci" src="${IC.acclaim}" alt="" width="${s}" height="${s}">`;
const ac = (n, s) => `<span class="wv-ac">${fmtNumber(n)}${acImg(s)}</span>`;
const DAY = 86400000;
const img = (src, cls = '', alt = '') => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer">`;

/** Prochain reset quotidien (00:00 UTC) et hebdomadaire (lundi 07:30 UTC). */
function resets(now = Date.now()) {
  const d = new Date(now);
  const daily = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  const monday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + ((8 - d.getUTCDay()) % 7), 7, 30);
  const weekly = monday > now ? monday : monday + 7 * DAY;
  return { daily, weekly };
}
/** « 14 heures restantes », « 3 jours restants » — comme en jeu */
const leftLabel = (ms) => {
  const h = Math.floor(ms / 3600000), d = Math.floor(h / 24);
  if (d >= 1) return tx(`${d} jour${d > 1 ? 's' : ''} restant${d > 1 ? 's' : ''}`, `${d} day${d > 1 ? 's' : ''} remaining`);
  if (h >= 1) return tx(`${h} heure${h > 1 ? 's' : ''} restante${h > 1 ? 's' : ''}`, `${h} hour${h > 1 ? 's' : ''} remaining`);
  const m = Math.max(1, Math.floor(ms / 60000));
  return tx(`${m} minute${m > 1 ? 's' : ''} restante${m > 1 ? 's' : ''}`, `${m} minute${m > 1 ? 's' : ''} remaining`);
};
const sum = (list, f) => list.reduce((s, x) => s + (f(x) || 0), 0);
const done = (o) => o.progress_current >= o.progress_complete;
// Illustrations « bannière » des récompenses de saison : « <nom anglais> banner.png » (variantes sans « Skin », emotes sans « / »)
const bannerCandidates = (en) => {
  if (!en) return [];
  const c = [en, en.replace(/ Skin$/, ''), en.replace(/^"\/(\w+)" Emote Tome$/, '"$1" Emote Tome')];
  return [...new Set(c)].map((n) => W + wikiPath(`${n} banner.png`));
};

export async function mount(root) {
  const gate = keyGate(['account', 'progression']);
  root.innerHTML = `<div id="wv-body">${gate || loading()}</div>`;
  if (gate) return;
  const body = root.querySelector('#wv-body');
  let timer = null, data = null;
  let page = ['obj', 'astral', 'legacy'].includes(state.get('wvPage')) ? state.get('wvPage') : 'obj';
  let tab = ['daily', 'weekly', 'special'].includes(state.get('wvTab')) ? state.get('wvTab') : 'daily';

  async function load(force = false) {
    if (!data) body.innerHTML = loading();
    try {
      const [season, daily, weekly, special, accListings, wallet] = await Promise.all([
        api.get('/v2/wizardsvault'),
        api.account('/v2/account/wizardsvault/daily', { force }),
        api.account('/v2/account/wizardsvault/weekly', { force }),
        api.account('/v2/account/wizardsvault/special', { force }).catch(() => ({ objectives: [] })),
        api.account('/v2/account/wizardsvault/listings', { force, lang: false }).catch(() => null),
        has('wallet') ? api.account('/v2/account/wallet', { force, lang: false }).catch(() => null) : null,
      ]);
      const listings = accListings || await api.get('/v2/wizardsvault/listings', { params: { ids: 'all' }, lang: false });
      const ids = [...new Set(listings.map((l) => l.item_id))];
      const bigIds = [...new Set(listings.filter((l) => l.type !== 'Normal').map((l) => l.item_id))];
      const [items, itemsEn] = await Promise.all([api.items(ids), api.getMany('/v2/items', bigIds, { langCode: 'en' }).catch(() => new Map())]);
      const balance = wallet ? (wallet.find((w) => w.id === 63)?.value || 0) : null;
      data = { season, daily, weekly, special, listings, items, itemsEn, balance, fromAccount: !!accListings };
      render();
    } catch (e) { if (!data) body.innerHTML = errorBox(e); }
  }

  function render() {
    const d = data;
    const now = Date.now();
    const R = resets(now);
    const seasonEnd = Date.parse(d.season.end);
    const dObj = d.daily.objectives || []; const wObj = d.weekly.objectives || []; const sObj = d.special?.objectives || [];

    // ---------------- projection (WV-02)
    const dayPotential = sum(dObj, (o) => o.acclaim) + (d.daily.meta_reward_astral || 0);
    const weekPotential = sum(wObj, (o) => o.acclaim) + (d.weekly.meta_reward_astral || 0);
    const leftToday = sum(dObj.filter((o) => !o.claimed), (o) => o.acclaim) + (d.daily.meta_reward_claimed ? 0 : d.daily.meta_reward_astral || 0);
    const leftWeek = sum(wObj.filter((o) => !o.claimed), (o) => o.acclaim) + (d.weekly.meta_reward_claimed ? 0 : d.weekly.meta_reward_astral || 0);
    const leftSpecial = sum(sObj.filter((o) => !o.claimed), (o) => o.acclaim);
    const weekEnd = Math.min(R.weekly, seasonEnd);
    const futureDays = Math.max(0, Math.ceil((weekEnd - R.daily) / DAY));
    const thisWeek = leftToday + futureDays * dayPotential + leftWeek + leftSpecial;
    const weeksAfter = Math.max(0, Math.floor((seasonEnd - R.weekly) / (7 * DAY)));
    const extraDays = Math.max(0, Math.floor(((seasonEnd - R.weekly) % (7 * DAY)) / DAY));
    const seasonMax = thisWeek + weeksAfter * (7 * dayPotential + weekPotential) + extraDays * dayPotential;
    const weekStart = R.weekly - 7 * DAY;
    const elapsed = Math.min(1, Math.max(0, (now - weekStart) / (7 * DAY)));
    const gotWeek = weekPotential - leftWeek; const gotToday = dayPotential - leftToday;
    let rate = state.get('wvRate');
    const dayRate = dayPotential ? gotToday / dayPotential : 0;
    if (elapsed >= 0.15 && weekPotential) {
      const wkRate = Math.min(1, gotWeek / (weekPotential * elapsed));
      rate = Math.min(1, 0.5 * wkRate + 0.5 * Math.max(dayRate, typeof rate === 'number' ? rate : dayRate));
      state.set('wvRate', Math.round(rate * 100) / 100);
    } else if (typeof rate !== 'number') rate = dayRate;
    const seasonAtRate = Math.round(leftToday + leftWeek + leftSpecial + (seasonMax - leftToday - leftWeek - leftSpecial) * rate);

    // ---------------- boutique (WV-03)
    const wish = state.get('wvWish') || {};
    const rows = d.listings.map((l) => ({ ...l, item: d.items.get(l.item_id), en: d.itemsEn.get(l.item_id)?.name, left: l.purchase_limit != null ? Math.max(0, l.purchase_limit - (l.purchased || 0)) : null }));
    const wishCost = () => sum(rows, (l) => (wish[l.id] || 0) * l.cost);

    // ---------------- en-tête de fenêtre
    const PAGES = [['obj', IC.obj, tx('Objectifs', 'Objectives')], ['astral', IC.astral, tx('Récompenses astrales', 'Astral Rewards')], ['legacy', IC.legacy, tx('Récompenses d’héritage', 'Legacy Rewards')]];
    const pageName = PAGES.find((p) => p[0] === page)[2];
    const claimable = (list) => list.some((o) => done(o) && !o.claimed);

    let content = '';
    if (page === 'obj') {
      const TABS = [['daily', tx('Quotidien', 'Daily'), dObj, d.daily, R.daily], ['weekly', tx('Hebdomadaire', 'Weekly'), wObj, d.weekly, R.weekly], ['special', tx('Spécial', 'Special'), sObj, null, seasonEnd]];
      const cur = TABS.find((x) => x[0] === tab);
      const [, label, list, meta, reset] = cur;
      const metaCur = meta ? meta.meta_progress_current : list.filter(done).length;
      const metaMax = meta ? meta.meta_progress_complete : list.length;
      const row = (o) => {
        const pct = Math.min(100, Math.round((o.progress_current / Math.max(1, o.progress_complete)) * 100));
        const st = o.claimed ? 'claimed' : done(o) ? 'ready' : '';
        return `<div class="wvw-row ${st}">
          <span class="wvw-trk" title="${esc(o.track || '')}">${IC[o.track] ? img(IC[o.track]) : ''}</span>
          <div class="wvw-rmain"><b>${esc(o.title)}</b>
            <div class="wvw-pbar" role="progressbar" aria-valuenow="${o.progress_current}" aria-valuemax="${o.progress_complete}"><i style="width:${pct}%"></i><span>${fmtNumber(o.progress_current)}/${fmtNumber(o.progress_complete)}</span></div></div>
          <div class="wvw-rew">${o.claimed ? `<span class="wvw-ok" title="${esc(tx('Réclamé', 'Claimed'))}">✓</span>` : ''}<b>${fmtNumber(o.acclaim)}</b>${acImg(22)}</div>
        </div>`;
      };
      content = `
        <div class="wvw-tabs" role="tablist">${TABS.map(([id, lb, l]) => `<button type="button" role="tab" class="${id === tab ? 'on' : ''}" aria-selected="${id === tab}" data-tab="${id}">${esc(lb)}${claimable(l) ? '<i class="wvw-bang" title="' + esc(tx('Récompense à réclamer', 'Reward to claim')) + '">!</i>' : ''}</button>`).join('')}
          <button type="button" class="wvw-refresh" id="wv-refresh" title="${esc(t('common.refresh'))}" aria-label="${esc(t('common.refresh'))}">⟳</button></div>
        <div class="wvw-banner" style="--bn:url('${BANNER[tab]}')">
          <span class="wvw-left">${esc(leftLabel(reset - now))}</span>
          <div class="wvw-meta">
            <span>[${esc(label)}] <b>${metaCur}/${metaMax}</b></span>
            <div class="wvw-mbar"><i style="width:${Math.min(100, Math.round((metaCur / Math.max(1, metaMax)) * 100))}%"></i></div>
            ${meta ? `<span class="wvw-mrew ${meta.meta_reward_claimed ? 'claimed' : ''}" title="${esc(tx('Coffre de complétion', 'Completion chest'))}">${img(IC.astral, 'wvw-chest')}<b>${fmtNumber(meta.meta_reward_astral || 0)}</b>${acImg(18)}${meta.meta_reward_claimed ? '<i>✓</i>' : ''}</span>` : ''}
          </div>
        </div>
        <div class="wvw-list">${list.length ? list.map(row).join('') : `<p class="wvw-empty">${esc(tx('Aucun objectif dans cet onglet pour le moment.', 'No objective in this tab right now.'))}</p>`}</div>
        <div class="wvw-proj">
          <div><small>${esc(tx('Encore gagnable cette semaine', 'Still to earn this week'))}</small>${ac(thisWeek)}</div>
          <div><small>${esc(tx('Dont aujourd’hui', 'Of which today'))}</small>${ac(leftToday)}</div>
          <div><small>${esc(tx('Fin de saison, à votre rythme', 'By season end, at your pace'))}</small>≈ ${ac(seasonAtRate)} <em>(${esc(tx('max.', 'max'))} ${fmtNumber(seasonMax)})</em></div>
          <div><small>${esc(tx('Saison', 'Season'))} « ${esc(d.season.title)} »</small><span>${esc(leftLabel(seasonEnd - now))}</span></div>
        </div>`;
    } else {
      const bigCard = (l) => {
        const cands = bannerCandidates(l.en);
        const fallback = l.item?.icon || '';
        return `<div class="wvw-big ${wish[l.id] ? 'wish' : ''} ${l.left === 0 ? 'soldout' : ''}" data-id="${l.id}">
          <div class="wvw-art">${cands.length ? `<img src="${esc(cands[0])}" data-alt="${esc(cands.slice(1).join('|'))}" data-icon="${esc(fallback)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : fallback ? `<img class="ico" src="${esc(fallback)}" alt="">` : ''}</div>
          <div class="wvw-cost">${ac(l.cost, 20)}</div>
          <div class="wvw-name">${l.item_count > 1 ? `${l.item_count} × ` : ''}${esc(l.item?.name || `#${l.item_id}`)}</div>
          <small class="wvw-avail">${l.left === 0 ? esc(tx('Épuisé', 'Sold out')) : l.left != null ? esc(tx(`${l.left} disponible${l.left > 1 ? 's' : ''}`, `${l.left} available`)) : ''}</small>
          ${wishCtl(l)}</div>`;
      };
      const card = (l) => `<div class="wvw-card ${wish[l.id] ? 'wish' : ''} ${l.left === 0 ? 'soldout' : ''}" data-id="${l.id}">
          ${l.item?.icon ? img(l.item.icon, 'wvw-ico') : '<span class="wvw-ico"></span>'}
          <div class="wvw-cost">${ac(l.cost, 20)}</div>
          <div class="wvw-name">${l.item_count > 1 ? `${l.item_count} × ` : ''}${esc(l.item?.name || `#${l.item_id}`)}</div>
          <small class="wvw-avail">${l.left === 0 ? esc(tx('Épuisé', 'Sold out')) : l.left != null ? esc(tx(`${l.left} disponible${l.left > 1 ? 's' : ''}`, `${l.left} available`)) : esc(tx('Illimité', 'Unlimited'))}</small>
          ${wishCtl(l)}</div>`;
      const carousel = (title, list) => `<section class="wvw-season"><h3>${esc(title)}</h3>
          <div class="wvw-car"><button type="button" class="wvw-arrow prev" aria-label="${esc(tx('Précédent', 'Previous'))}">‹</button>
          <div class="wvw-track">${list.map(bigCard).join('')}</div>
          <button type="button" class="wvw-arrow next" aria-label="${esc(tx('Suivant', 'Next'))}">›</button></div></section>`;
      if (page === 'astral') {
        const feat = rows.filter((l) => l.type === 'Featured');
        const norm = rows.filter((l) => l.type === 'Normal');
        content = `${feat.length ? carousel(tx(`Saison « ${d.season.title} » — à la une`, `“${d.season.title}” season — featured`), feat) : ''}
          <div class="wvw-grid">${norm.map(card).join('')}</div>`;
      } else {
        const leg = rows.filter((l) => l.type === 'Legacy');
        const byName = new Map(leg.map((l) => [(l.en || '').toLowerCase(), l]));
        const used = new Set();
        const groups = LEGACY_SEASONS.map(([exp, season, names]) => {
          const list = names.map((n) => byName.get(n.toLowerCase())).filter(Boolean);
          list.forEach((l) => used.add(l.id));
          return { title: season === exp ? tx(`Saison de lancement de « ${exp} »`, `“${exp}” launch season`) : season.endsWith('Spring') ? tx(`Saison printanière de « ${exp} »`, `“${exp}” spring season`) : tx(`Saison « ${season} »`, `“${season}” season`), list };
        }).filter((g) => g.list.length);
        const rest = leg.filter((l) => !used.has(l.id));
        if (rest.length) groups.push({ title: tx('Autres récompenses d’héritage', 'Other legacy rewards'), list: rest });
        content = groups.length ? groups.map((g) => carousel(g.title, g.list)).join('') : `<p class="wvw-empty">${esc(tx('Aucune récompense d’héritage disponible.', 'No legacy reward available.'))}</p>`;
      }
      content += `<div class="wvw-plan" id="wv-verdict"></div>
        <label class="wvw-only"><input type="checkbox" id="wv-onlywish" ${state.get('wvOnlyWish') ? 'checked' : ''}> ${esc(tx('Seulement mes envies', 'Only my wishlist'))}</label>
        <p class="wvw-note">${esc(d.fromAccount ? tx('Cochez l’étoile des récompenses qui vous intéressent pour savoir si vous pourrez tout obtenir avant la fin de la saison. Note : l’API renvoie parfois 0 achat même si l’objet a déjà été acheté.', 'Star the rewards you want to see whether you can get them all before the season ends. Note: the API sometimes reports 0 purchases even when the item was bought.')
          : tx('Achats du compte indisponibles (permission « progression ») : quantités affichées sans vos achats.', 'Account purchases unavailable (“progression” permission): quantities shown without your purchases.'))}</p>`;
    }

    body.innerHTML = `<div class="wvw">
      <nav class="wvw-side" aria-label="${esc(tx('Chambre forte du sorcier', 'Wizard’s Vault'))}">
        ${img(IC.vault, 'wvw-emblem')}
        ${PAGES.map(([id, icon, lb]) => `<button type="button" class="${id === page ? 'on' : ''}" data-page="${id}" title="${esc(lb)}" aria-label="${esc(lb)}" aria-current="${id === page}">${img(icon)}${id === 'obj' && (claimable(dObj) || claimable(wObj) || claimable(sObj)) ? '<i class="wvw-bang">!</i>' : ''}</button>`).join('')}
      </nav>
      <div class="wvw-main">
        <header class="wvw-head"><h2>${esc(tx('Chambre forte du sorcier', 'Wizard’s Vault'))}</h2><span class="wvw-page">${esc(pageName)}</span>
          <span class="wvw-bal" title="${esc(tx('Acclamations astrales (plafond 1 300)', 'Astral Acclaim (cap 1,300)'))}">${d.balance == null ? `<small>${esc(tx('permission « wallet » requise', '“wallet” permission required'))}</small>` : `${fmtNumber(d.balance)}/${CAP}`}${acImg(22)}</span></header>
        <div class="wvw-page-body">${content}</div>
      </div></div>`;

    // Images des bannières : on essaie les variantes de nom, puis l'icône de l'objet
    body.querySelectorAll('.wvw-art img[data-alt]').forEach((im) => {
      im.addEventListener('error', () => {
        const alt = im.dataset.alt ? im.dataset.alt.split('|').filter(Boolean) : [];
        if (alt.length) { im.dataset.alt = alt.slice(1).join('|'); im.src = alt[0]; return; }
        if (im.dataset.icon && im.src !== im.dataset.icon) { im.classList.add('ico'); im.removeAttribute('data-alt'); im.src = im.dataset.icon; }
      });
    });

    // Flèches des carrousels seulement s'il y a de quoi défiler
    const arrows = () => body.querySelectorAll('.wvw-car').forEach((car) => { const tr = car.querySelector('.wvw-track'); car.classList.toggle('noscroll', tr.scrollWidth <= tr.clientWidth + 4); });
    arrows(); requestAnimationFrame(arrows);

    function wishCtl(l) {
      if (l.left === 0) return '';
      const n = wish[l.id] || 0;
      return `<div class="wvw-wish"><button type="button" class="wvw-star ${n ? 'on' : ''}" data-star="${l.id}" aria-pressed="${!!n}" title="${esc(tx('Ajouter à mes envies', 'Add to my wishlist'))}">${n ? '★' : '☆'}</button>
        ${n ? `<span class="wvw-qty"><button type="button" data-q="${l.id}|-1" aria-label="−">−</button><b>${n}</b><button type="button" data-q="${l.id}|1" aria-label="+" ${l.left != null && n >= l.left ? 'disabled' : ''}>+</button></span>` : ''}</div>`;
    }

    const verdict = () => {
      const el = body.querySelector('#wv-verdict'); if (!el) return;
      const cost = wishCost(); const bal = d.balance || 0;
      if (!cost) { el.className = 'wvw-plan'; el.innerHTML = `<span>${esc(tx('Mes envies : aucune pour le moment (étoile ☆ sur une récompense).', 'My wishlist: empty (star ☆ a reward).'))}</span>`; return; }
      const withRate = bal + seasonAtRate; const withMax = bal + seasonMax;
      const ok = bal >= cost ? 'now' : withRate >= cost ? 'rate' : withMax >= cost ? 'max' : 'no';
      el.className = `wvw-plan ${ok}`;
      el.innerHTML = `<div><small>${esc(tx('Mes envies', 'My wishlist'))}</small>${ac(cost, 20)}</div>
        <div><small>${esc(tx('Solde + fin de saison estimée', 'Balance + estimated season end'))}</small>${ac(withRate, 20)}</div>
        <p>${ok === 'now' ? esc(tx('✓ Votre solde suffit déjà.', '✓ Your balance already covers it.'))
          : ok === 'rate' ? esc(tx('✓ Atteignable avant la fin de la saison à votre rythme actuel.', '✓ Reachable before the season ends at your current pace.'))
          : ok === 'max' ? esc(tx(`Atteignable seulement en faisant presque tous les objectifs (il manque ${fmtNumber(cost - withRate)} au rythme actuel).`, `Reachable only by doing nearly every objective (${fmtNumber(cost - withRate)} short at your current pace).`))
          : esc(tx(`Hors de portée cette saison : il manque ${fmtNumber(cost - withMax)} même en faisant tout.`, `Out of reach this season: ${fmtNumber(cost - withMax)} short even doing everything.`))}</p>`;
    };
    const applyOnly = () => {
      const on = !!state.get('wvOnlyWish');
      body.querySelectorAll('.wvw-card, .wvw-big').forEach((c) => { c.hidden = on && !wish[c.dataset.id]; });
      body.querySelectorAll('.wvw-season').forEach((s) => { s.hidden = on && ![...s.querySelectorAll('.wvw-big')].some((c) => !c.hidden); });
    };
    const setWish = (id, n) => {
      const l = rows.find((x) => String(x.id) === String(id)); if (!l) return;
      n = Math.max(0, Math.min(l.left ?? 999, n));
      if (n) wish[id] = n; else delete wish[id];
      state.set('wvWish', { ...wish });
      const c = body.querySelector(`[data-id="${id}"]`);
      if (c) { c.classList.toggle('wish', !!n); c.querySelector('.wvw-wish')?.replaceWith(Object.assign(document.createElement('div'), { innerHTML: wishCtl(l) }).firstElementChild); }
      verdict(); applyOnly();
    };

    body.querySelector('.wvw').addEventListener('click', (e) => {
      const b = (s) => e.target.closest(s); let x;
      if ((x = b('[data-page]'))) { page = x.dataset.page; state.set('wvPage', page); render(); return; }
      if ((x = b('[data-tab]'))) { tab = x.dataset.tab; state.set('wvTab', tab); render(); return; }
      if ((x = b('#wv-refresh'))) { load(true); return; }
      if ((x = b('[data-star]'))) { const id = x.dataset.star; setWish(id, wish[id] ? 0 : 1); return; }
      if ((x = b('[data-q]'))) { const [id, dlt] = x.dataset.q.split('|'); setWish(id, (wish[id] || 0) + Number(dlt)); return; }
      if ((x = b('.wvw-arrow'))) { const tr = x.parentElement.querySelector('.wvw-track'); tr.scrollBy({ left: (x.classList.contains('next') ? 1 : -1) * tr.clientWidth * 0.85, behavior: 'smooth' }); }
    });
    body.querySelector('#wv-onlywish')?.addEventListener('change', (e) => { state.set('wvOnlyWish', e.target.checked); applyOnly(); });
    verdict(); applyOnly();
  }

  await load();
  // Relecture douce toutes les 10 minutes pendant que la page est ouverte
  timer = setInterval(() => { if (!document.hidden) load(); }, 10 * 60 * 1000);
  return () => clearInterval(timer);
}
