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
import { localOr } from '../data/eg-assets.js';

const W = 'https://wiki.guildwars2.com/images/';
// v0.61 — icônes embarquées dans l'application (le GW2 Wiki refuse désormais souvent l'affichage direct de ses images : 403)
const IC0 = {
  acclaim: `${W}a/a7/Astral_Acclaim.png`,
  vault: `${W}6/60/Wizard%27s_Vault_interface_icon.png`,
  obj: `${W}b/b2/Wizard%27s_Vault_Objectives.png`,
  astral: `${W}1/15/Wizard%27s_Vault_Astral_Rewards.png`,
  legacy: `${W}2/2e/Wizard%27s_Vault_Legacy_Rewards.png`,
  PvE: `${W}c/c1/Wizard%27s_Vault_PvE.png`, PvP: `${W}e/eb/Wizard%27s_Vault_PvP.png`, WvW: `${W}7/70/Wizard%27s_Vault_WvW.png`,
};
const IC = Object.fromEntries(Object.entries(IC0).map(([k, u]) => [k, localOr(`wv-${k}`, u)]));
const BANNER = {
  daily: localOr('wv-banner-daily', `${W}6/63/Wizard%27s_Vault_banner_04.png`),
  weekly: localOr('wv-banner-weekly', `${W}6/68/Wizard%27s_Vault_banner_01.png`),
  special: localOr('wv-banner-special', `${W}1/16/Wizard%27s_Vault_banner_03.png`),
};
const CAP = 1300; // plafond d'acclamations astrales détenues (affiché « solde/1300 » en jeu)
const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const acImg = (s = 16) => `<img class="wvw-aci" src="${IC.acclaim}" alt="" width="${s}" height="${s}">`;
const ac = (n, s) => `<span class="wv-ac">${fmtNumber(n)}${acImg(s)}</span>`;
const DAY = 86400000;
const img = (src, cls = '', alt = '') => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;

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

/**
 * v0.50 — L'API renvoie « purchased: 0 » même après achat (bogue connu, page API du wiki). Pour les récompenses
 * uniques qui débloquent quelque chose, on regarde si le compte l'a déjà : apparences (/v2/account/skins),
 * planeurs, emotes et nouveautés (via leurs « unlock_items »), apparences de monture (par nom anglais).
 * Renvoie un Set d'identifiants d'annonces déjà débloquées. Permission « unlocks » nécessaire.
 */
async function ownedListings(listings, items, itemsEn, force) {
  const out = new Set();
  if (!has('unlocks')) return out;
  const uniq = listings.filter((l) => l.purchase_limit === 1);
  if (!uniq.length) return out;
  const acc = (path) => api.account(path, { force, lang: false }).catch(() => null);
  const pub = (path, opt = {}) => api.get(path, { params: { ids: 'all' }, lang: false, ...opt }).catch(() => null);
  const [skins, gliders, emotes, novelties, mskins, gDefs, eDefs, nDefs, mDefs] = await Promise.all([
    acc('/v2/account/skins'), acc('/v2/account/gliders'), acc('/v2/account/emotes'), acc('/v2/account/novelties'), acc('/v2/account/mounts/skins'),
    pub('/v2/gliders'), pub('/v2/emotes'), pub('/v2/novelties'), api.get('/v2/mounts/skins', { params: { ids: 'all', lang: 'en' }, lang: false }).catch(() => null),
  ]);
  const has1 = (arr, id) => Array.isArray(arr) && arr.includes(id);
  const unlockBy = (defs, accList, key = 'unlock_items') => {
    const m = new Map(); (defs || []).forEach((d) => (d[key] || []).forEach((it) => m.set(it, d.id)));
    return (itemId) => m.has(itemId) && has1(accList, m.get(itemId));
  };
  const glider = unlockBy(gDefs, gliders), emote = unlockBy(eDefs, emotes), novelty = unlockBy(nDefs, novelties, 'unlock_item');
  const mountByName = new Map((mDefs || []).map((m) => [String(m.name).toLowerCase(), m.id]));
  uniq.forEach((l) => {
    const it = items.get(l.item_id); const d = it?.details || {};
    let ok = false;
    if (Array.isArray(d.skins) && d.skins.length) ok = d.skins.some((sk) => has1(skins, sk));
    else if (glider(l.item_id) || emote(l.item_id) || novelty(l.item_id)) ok = true;
    else if (d.unlock_type === 'Ms' && itemsEn.get(l.item_id)) {
      const id = mountByName.get(itemsEn.get(l.item_id).name.replace(/ Skin$/, '').toLowerCase());
      ok = id != null && has1(mskins, id);
    }
    if (ok) out.add(l.id);
  });
  return out;
}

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
      const [season, daily, weekly, special, accListings, wallet, account] = await Promise.all([
        api.get('/v2/wizardsvault'),
        api.account('/v2/account/wizardsvault/daily', { force }),
        api.account('/v2/account/wizardsvault/weekly', { force }),
        api.account('/v2/account/wizardsvault/special', { force }).catch(() => ({ objectives: [] })),
        api.account('/v2/account/wizardsvault/listings', { force, lang: false }).catch(() => null),
        has('wallet') ? api.account('/v2/account/wallet', { force, lang: false }).catch(() => null) : null,
        api.account('/v2/account', { force, lang: false }).catch(() => null),
      ]);
      const listings = accListings || await api.get('/v2/wizardsvault/listings', { params: { ids: 'all' }, lang: false });
      const ids = [...new Set(listings.map((l) => l.item_id))];
      const bigIds = [...new Set(listings.filter((l) => l.type !== 'Normal').map((l) => l.item_id))];
      const [items, itemsEn] = await Promise.all([api.items(ids), api.getMany('/v2/items', bigIds, { langCode: 'en' }).catch(() => new Map())]);
      const balance = wallet ? (wallet.find((w) => w.id === 63)?.value || 0) : null;
      const owned = await ownedListings(listings, items, itemsEn, force);
      data = { season, daily, weekly, special, listings, items, itemsEn, balance, owned, fromAccount: !!accListings, at: Date.now(), lastMod: account?.last_modified ? Date.parse(account.last_modified) : null };
      render();
    } catch (e) { if (!data) body.innerHTML = errorBox(e); }
  }

  // Objectifs d'avant le reset : on ne les présente plus comme ceux du jour (ils seront tirés à la prochaine connexion)
  function staleHtml(k, list, row) {
    const when = new Date(data.lastMod).toLocaleString(getLang(), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    const what = { daily: tx('quotidiens', 'daily'), weekly: tx('hebdomadaires', 'weekly'), special: tx('spéciaux', 'special') }[k];
    return `<div class="wvw-stale">
        <b>${esc(tx(`Nouveaux objectifs ${what} à ta prochaine connexion`, `New ${what} objectives at your next login`))}</b>
        <p>${esc(tx(`Le reset est passé depuis ta dernière connexion (${when}). L’API de Guild Wars 2 ne tire les nouveaux objectifs qu’une fois connecté en jeu : ils s’afficheront ici ensuite (bouton « Actualiser les objectifs »).`, `The reset happened after your last login (${when}). The Guild Wars 2 API only draws the new objectives once you log in: they will show here afterwards (“Refresh objectives” button).`))}</p>
      </div>
      <details class="wvw-old"><summary>${esc(tx('Objectifs de ta dernière connexion (périmés)', 'Objectives from your last login (outdated)'))}</summary>
        <div class="wvw-list">${(data[k]?.objectives || []).map(row).join('')}</div></details>`;
  }

  function render() {
    const d = data;
    const now = Date.now();
    const R = resets(now);
    const seasonEnd = Date.parse(d.season.end);
    // v0.54 — l'API ne met ces objectifs à jour qu'après une connexion en jeu (gw2-api/issues#126) : si la dernière
    // connexion (last_modified du compte) est antérieure au reset, les objectifs affichés sont ceux d'avant le reset.
    const startOf = { daily: R.daily - DAY, weekly: R.weekly - 7 * DAY, special: Date.parse(d.season.start) || 0 };
    const stale = { daily: false, weekly: false, special: false };
    if (d.lastMod) Object.keys(stale).forEach((k) => { stale[k] = d.lastMod < startOf[k]; });
    const fresh = (list, k) => (stale[k] ? list.map((o) => ({ ...o, progress_current: 0, claimed: false })) : list);
    const freshMeta = (m, k) => (m && stale[k] ? { ...m, meta_progress_current: 0, meta_reward_claimed: false } : m);
    const dObj = fresh(d.daily.objectives || [], 'daily'); const wObj = fresh(d.weekly.objectives || [], 'weekly'); const sObj = fresh(d.special?.objectives || [], 'special');
    const dMeta = freshMeta(d.daily, 'daily'); const wMeta = freshMeta(d.weekly, 'weekly');

    // ---------------- projection (WV-02)
    const dayPotential = sum(dObj, (o) => o.acclaim) + (d.daily.meta_reward_astral || 0);
    const weekPotential = sum(wObj, (o) => o.acclaim) + (d.weekly.meta_reward_astral || 0);
    const leftToday = sum(dObj.filter((o) => !o.claimed), (o) => o.acclaim) + (dMeta.meta_reward_claimed ? 0 : dMeta.meta_reward_astral || 0);
    const leftWeek = sum(wObj.filter((o) => !o.claimed), (o) => o.acclaim) + (wMeta.meta_reward_claimed ? 0 : wMeta.meta_reward_astral || 0);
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
    // objectifs du jour pas encore tirés (pas connecté depuis le reset) : on ne recalcule pas le rythme sur une journée vide
    if (stale.daily || stale.weekly) { if (typeof rate !== 'number') rate = 0.5; } else if (elapsed >= 0.15 && weekPotential) {
      const wkRate = Math.min(1, gotWeek / (weekPotential * elapsed));
      rate = Math.min(1, 0.5 * wkRate + 0.5 * Math.max(dayRate, typeof rate === 'number' ? rate : dayRate));
      state.set('wvRate', Math.round(rate * 100) / 100);
    } else if (typeof rate !== 'number') rate = dayRate;
    const seasonAtRate = Math.round(leftToday + leftWeek + leftSpecial + (seasonMax - leftToday - leftWeek - leftSpecial) * rate);

    // ---------------- boutique (WV-03)
    const wish = state.get('wvWish') || {};
    // Achats de la saison : API (souvent 0 à cause d'un bogue) + achats notés à la main + déjà débloqué sur le compte
    const seasonKey = d.season.start || d.season.title;
    const boughtAll = state.get('wvBought') || {};
    const mine = boughtAll[seasonKey] || {};
    const rows = d.listings.map((l) => {
      const manual = mine[l.id] || 0;
      const owned = d.owned.has(l.id);
      const bought = l.purchase_limit != null ? Math.min(l.purchase_limit, Math.max(l.purchased || 0, manual)) : manual;
      const left = l.purchase_limit != null ? (owned ? 0 : Math.max(0, l.purchase_limit - bought)) : null;
      return { ...l, item: d.items.get(l.item_id), en: d.itemsEn.get(l.item_id)?.name, manual, owned, bought, left };
    });
    const spent = sum(rows, (l) => l.bought * l.cost);
    const wishCost = () => sum(rows, (l) => (wish[l.id] || 0) * l.cost);

    // ---------------- en-tête de fenêtre
    const PAGES = [['obj', IC.obj, tx('Objectifs', 'Objectives')], ['astral', IC.astral, tx('Récompenses astrales', 'Astral Rewards')], ['legacy', IC.legacy, tx('Récompenses d’héritage', 'Legacy Rewards')]];
    const pageName = PAGES.find((p) => p[0] === page)[2];
    const claimable = (list) => list.some((o) => done(o) && !o.claimed);

    let content = '';
    if (page === 'obj') {
      const TABS = [['daily', tx('Quotidien', 'Daily'), dObj, dMeta, R.daily], ['weekly', tx('Hebdomadaire', 'Weekly'), wObj, wMeta, R.weekly], ['special', tx('Spécial', 'Special'), sObj, null, seasonEnd]];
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
          <span class="wvw-upd">${esc(tx('Mis à jour à', 'Updated at'))} ${new Date(d.at).toLocaleTimeString(getLang(), { hour: '2-digit', minute: '2-digit' })}</span>
          <button type="button" class="wvw-refresh" id="wv-refresh" title="${esc(tx('Relire tout de suite vos objectifs depuis l’API (après avoir joué)', 'Reload your objectives from the API now (after playing)'))}">⟳ ${esc(tx('Actualiser les objectifs', 'Refresh objectives'))}</button></div>
        <div class="wvw-banner" style="--bn:url('${new URL(BANNER[tab], location.href).href}')">
          <span class="wvw-left">${esc(leftLabel(reset - now))}</span>
          <div class="wvw-meta">
            <span>[${esc(label)}] <b>${metaCur}/${metaMax}</b></span>
            <div class="wvw-mbar"><i style="width:${Math.min(100, Math.round((metaCur / Math.max(1, metaMax)) * 100))}%"></i></div>
            ${meta ? `<span class="wvw-mrew ${meta.meta_reward_claimed ? 'claimed' : ''}" title="${esc(tx('Coffre de complétion', 'Completion chest'))}">${img(IC.astral, 'wvw-chest')}<b>${fmtNumber(meta.meta_reward_astral || 0)}</b>${acImg(18)}${meta.meta_reward_claimed ? '<i>✓</i>' : ''}</span>` : ''}
          </div>
        </div>
        ${stale[tab] ? staleHtml(tab, list, row) : `<div class="wvw-list">${list.length ? list.map(row).join('') : `<p class="wvw-empty">${esc(tx('Aucun objectif dans cet onglet pour le moment.', 'No objective in this tab right now.'))}</p>`}</div>`}
        <div class="wvw-proj">
          <div><small>${esc(tx('Encore gagnable cette semaine', 'Still to earn this week'))}</small>${ac(thisWeek)}</div>
          <div><small>${esc(tx('Dont aujourd’hui', 'Of which today'))}</small>${ac(leftToday)}</div>
          <div><small>${esc(tx('Fin de saison, à votre rythme', 'By season end, at your pace'))}</small>≈ ${ac(seasonAtRate)} <em>(${esc(tx('max.', 'max'))} ${fmtNumber(seasonMax)})</em></div>
          <div><small>${esc(tx('Saison', 'Season'))} « ${esc(d.season.title)} »</small><span>${esc(leftLabel(seasonEnd - now))}</span></div>
        </div>`;
    } else {
      const avail = (l, unl) => (l.owned ? `<small class="wvw-avail owned">✓ ${esc(tx('Déjà débloqué sur le compte', 'Already unlocked on the account'))}</small>`
        : `<small class="wvw-avail">${l.left === 0 ? esc(tx('Épuisé', 'Sold out')) : l.left != null ? esc(tx(`${l.left} disponible${l.left > 1 ? 's' : ''}`, `${l.left} available`)) : unl ? esc(tx('Illimité', 'Unlimited')) : ''}</small>`);
      const boughtCtl = (l) => (l.owned || (l.purchase_limit == null && !l.manual) ? '' : `<div class="wvw-bought" title="${esc(tx('Achats de cette saison (l’API ne les renvoie pas toujours) : notez-les ici', 'Purchases this season (the API does not always return them): note them here'))}">
          <span>${esc(tx('Acheté', 'Bought'))}</span><button type="button" data-bq="${l.id}|-1" aria-label="−" ${l.bought <= (l.purchased || 0) ? 'disabled' : ''}>−</button><b>${l.bought}${l.purchase_limit != null ? `/${l.purchase_limit}` : ''}</b><button type="button" data-bq="${l.id}|1" aria-label="+" ${l.purchase_limit != null && l.bought >= l.purchase_limit ? 'disabled' : ''}>+</button></div>`);
      const bigCard = (l) => {
        const cands = bannerCandidates(l.en);
        const fallback = l.item?.icon || '';
        return `<div class="wvw-big ${wish[l.id] ? 'wish' : ''} ${l.left === 0 ? 'soldout' : ''}" data-id="${l.id}">
          <div class="wvw-art">${cands.length ? `<img src="${esc(cands[0])}" data-alt="${esc(cands.slice(1).join('|'))}" data-icon="${esc(fallback)}" alt="" loading="lazy">` : fallback ? `<img class="ico" src="${esc(fallback)}" alt="">` : ''}</div>
          <div class="wvw-cost">${ac(l.cost, 20)}</div>
          <div class="wvw-name">${l.item_count > 1 ? `${l.item_count} × ` : ''}${esc(l.item?.name || `#${l.item_id}`)}</div>
          ${avail(l, false)}${boughtCtl(l)}
          ${wishCtl(l)}</div>`;
      };
      const card = (l) => `<div class="wvw-card ${wish[l.id] ? 'wish' : ''} ${l.left === 0 ? 'soldout' : ''}" data-id="${l.id}">
          ${l.item?.icon ? img(l.item.icon, 'wvw-ico') : '<span class="wvw-ico"></span>'}
          <div class="wvw-cost">${ac(l.cost, 20)}</div>
          <div class="wvw-name">${l.item_count > 1 ? `${l.item_count} × ` : ''}${esc(l.item?.name || `#${l.item_id}`)}</div>
          ${avail(l, true)}${boughtCtl(l)}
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
        <p class="wvw-note">${esc(d.fromAccount ? tx('Quantités restantes calculées pour votre compte sur la saison. L’API d’ArenaNet renvoie souvent « 0 acheté » (bogue connu) : les récompenses déjà débloquées (apparences, planeurs, emotes, sièges, montures) sont reconnues automatiquement, et vous pouvez noter les autres achats avec « Acheté − / + ». L’étoile ☆ ajoute une récompense à vos envies.', 'Remaining quantities are computed for your account this season. ArenaNet’s API often reports “0 bought” (known bug): rewards already unlocked (skins, gliders, emotes, chairs, mounts) are detected automatically, and you can note other purchases with “Bought − / +”. The ☆ star adds a reward to your wishlist.')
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
      if (!cost) { el.className = 'wvw-plan'; el.innerHTML = `<div><small>${esc(tx('Déjà acheté cette saison', 'Already bought this season'))}</small>${ac(spent, 20)}</div><span>${esc(tx('Mes envies : aucune pour le moment (étoile ☆ sur une récompense).', 'My wishlist: empty (star ☆ a reward).'))}</span>`; return; }
      const withRate = bal + seasonAtRate; const withMax = bal + seasonMax;
      const ok = bal >= cost ? 'now' : withRate >= cost ? 'rate' : withMax >= cost ? 'max' : 'no';
      el.className = `wvw-plan ${ok}`;
      el.innerHTML = `<div><small>${esc(tx('Déjà acheté cette saison', 'Already bought this season'))}</small>${ac(spent, 20)}</div><div><small>${esc(tx('Mes envies', 'My wishlist'))}</small>${ac(cost, 20)}</div>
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
      if ((x = b('#wv-refresh'))) { x.disabled = true; x.textContent = tx('Actualisation…', 'Refreshing…'); load(true); return; }
      if ((x = b('[data-star]'))) { const id = x.dataset.star; setWish(id, wish[id] ? 0 : 1); return; }
      if ((x = b('[data-bq]'))) {
        const [id, dlt] = x.dataset.bq.split('|'); const l = rows.find((r) => String(r.id) === id); if (!l) return;
        const n = Math.max(l.purchased || 0, Math.min(l.purchase_limit ?? 9999, l.bought + Number(dlt)));
        const all = { ...(state.get('wvBought') || {}) }; const cur = { ...(all[seasonKey] || {}) };
        if (n > (l.purchased || 0)) cur[id] = n; else delete cur[id];
        all[seasonKey] = cur;
        // on ne garde que la saison en cours et la précédente
        Object.keys(all).filter((k) => k !== seasonKey).slice(0, -1).forEach((k) => delete all[k]);
        state.set('wvBought', all);
        if (wish[id] && l.purchase_limit != null && n >= l.purchase_limit) { delete wish[id]; state.set('wvWish', { ...wish }); }
        const sc = document.scrollingElement; const y = sc.scrollTop; const tr = x.closest('.wvw-track'); const tl = tr?.scrollLeft;
        render(); sc.scrollTop = y; if (tr) body.querySelector(`[data-id="${id}"]`)?.closest('.wvw-track')?.scrollTo({ left: tl });
        return;
      }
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
