// v0.36 — Chambre forte du sorcier (EVO-05 : WV-01 à WV-03, CDCF « Retours communauté » v1.1).
// - WV-01 : objectifs quotidiens, hebdomadaires et spéciaux du compte, groupés par mode de jeu (JcE, McM, JcJ) ;
// - WV-02 : acclamations astrales encore gagnables cette semaine et projection jusqu'à la fin de la saison
//   (l'API ne publie pas les objectifs de la semaine suivante : ils sont attribués au reset) ;
// - WV-03 : planificateur de boutique (coût, limite, déjà acheté, envies cochées → atteignable ou non).
// API : /v2/wizardsvault (saison), /v2/wizardsvault/listings, /v2/account/wizardsvault/daily|weekly|special|listings
// (permissions « account » + « progression »), solde via /v2/account/wallet (monnaie 63, « wallet »).

import * as api from '../api.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtNumber } from '../util.js';
import { loading, errorBox, keyGate } from '../ui.js';
import { has } from '../session.js';

const ACCLAIM_ICON = 'https://render.guildwars2.com/file/1856A01E331452E4C14E4C9CF4F818E3FAEF9B79/3124964.png';
const TRACKS = [['PvE', 'JcE', 'PvE'], ['WvW', 'McM', 'WvW'], ['PvP', 'JcJ', 'PvP']];
const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const ac = (n) => `<span class="wv-ac"><img src="${ACCLAIM_ICON}" alt="" width="16" height="16">${fmtNumber(n)}</span>`;
const DAY = 86400000;

/** Prochain reset quotidien (00:00 UTC) et hebdomadaire (lundi 07:30 UTC). */
function resets(now = Date.now()) {
  const d = new Date(now);
  const daily = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  const monday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + ((8 - d.getUTCDay()) % 7), 7, 30);
  const weekly = monday > now ? monday : monday + 7 * DAY;
  return { daily, weekly };
}
const fmtLeft = (ms) => {
  const h = Math.floor(ms / 3600000); const dd = Math.floor(h / 24);
  return dd ? `${dd} j ${h % 24} h` : `${h} h ${Math.floor((ms % 3600000) / 60000)} min`;
};
const sum = (list, f) => list.reduce((s, x) => s + (f(x) || 0), 0);
const done = (o) => o.progress_current >= o.progress_complete;

export async function mount(root) {
  const gate = keyGate(['account', 'progression']);
  root.innerHTML = `<p class="muted" style="margin:0 0 12px">${esc(tx(
    'Objectifs de la chambre forte du sorcier, acclamations astrales encore gagnables et planificateur de boutique. Les objectifs de la semaine suivante ne sont pas connus à l’avance : ils sont attribués au reset.',
    'Wizard’s Vault objectives, Astral Acclaim still to earn and a shop planner. Next week’s objectives are not known in advance: they are assigned at reset.'))}</p>
    <div id="wv-body">${gate || loading()}</div>`;
  if (gate) return;
  const body = root.querySelector('#wv-body');
  let timer = null;

  async function load(force = false) {
    body.innerHTML = loading();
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
      const items = await api.items([...new Set(listings.map((l) => l.item_id))]);
      const balance = wallet ? (wallet.find((w) => w.id === 63)?.value || 0) : null;
      render({ season, daily, weekly, special, listings, items, balance, fromAccount: !!accListings });
    } catch (e) { body.innerHTML = errorBox(e); }
  }

  function render(d) {
    const now = Date.now();
    const R = resets(now);
    const seasonEnd = Date.parse(d.season.end);
    const dObj = d.daily.objectives || []; const wObj = d.weekly.objectives || []; const sObj = d.special?.objectives || [];

    // ---------------- WV-02 : projection
    const dayPotential = sum(dObj, (o) => o.acclaim) + (d.daily.meta_reward_astral || 0);
    const weekPotential = sum(wObj, (o) => o.acclaim) + (d.weekly.meta_reward_astral || 0);
    const leftToday = sum(dObj.filter((o) => !o.claimed), (o) => o.acclaim) + (d.daily.meta_reward_claimed ? 0 : d.daily.meta_reward_astral || 0);
    const leftWeek = sum(wObj.filter((o) => !o.claimed), (o) => o.acclaim) + (d.weekly.meta_reward_claimed ? 0 : d.weekly.meta_reward_astral || 0);
    const leftSpecial = sum(sObj.filter((o) => !o.claimed), (o) => o.acclaim);
    const weekEnd = Math.min(R.weekly, seasonEnd);
    const futureDays = Math.max(0, Math.ceil((weekEnd - R.daily) / DAY)); // journées complètes avant le reset hebdo
    const thisWeek = leftToday + futureDays * dayPotential + leftWeek + leftSpecial;
    const weeksAfter = Math.max(0, Math.floor((seasonEnd - R.weekly) / (7 * DAY)));
    const extraDays = Math.max(0, Math.floor(((seasonEnd - R.weekly) % (7 * DAY)) / DAY));
    const seasonMax = thisWeek + weeksAfter * (7 * dayPotential + weekPotential) + extraDays * dayPotential;
    // Rythme actuel : part des acclamations hebdomadaires déjà obtenues rapportée au temps écoulé dans la semaine,
    // croisée avec la part des quotidiennes du jour ; mémorisé pour le début de semaine suivant.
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

    // ---------------- WV-01 : objectifs par mode de jeu
    const objRow = (o, kind) => {
      const pct = Math.min(100, Math.round((o.progress_current / Math.max(1, o.progress_complete)) * 100));
      const st = o.claimed ? 'claimed' : done(o) ? 'ready' : '';
      return `<div class="wv-obj ${st}">
        <span class="wv-kind">${esc(kind)}</span>
        <div class="wv-otxt"><b>${esc(o.title)}</b><span class="wv-bar"><i style="width:${pct}%"></i></span></div>
        <span class="wv-prog">${fmtNumber(o.progress_current)} / ${fmtNumber(o.progress_complete)}</span>
        <span class="wv-rew">${ac(o.acclaim)}${o.claimed ? `<small>✓ ${esc(tx('réclamé', 'claimed'))}</small>` : done(o) ? `<small class="wv-ready">${esc(tx('à réclamer', 'to claim'))}</small>` : ''}</span>
      </div>`;
    };
    const all = [...dObj.map((o) => [o, tx('Quotidien', 'Daily')]), ...wObj.map((o) => [o, tx('Hebdo', 'Weekly')]), ...sObj.map((o) => [o, tx('Spécial', 'Special')])];
    const byTrack = TRACKS.map(([k, fr, en]) => ({ k, name: tx(fr, en), list: all.filter(([o]) => o.track === k) })).filter((g) => g.list.length);
    const others = all.filter(([o]) => !TRACKS.some(([k]) => k === o.track));
    if (others.length) byTrack.push({ k: 'other', name: tx('Autres', 'Other'), list: others });
    const meta = (m, label, reset) => `<div class="wv-meta ${m.meta_reward_claimed ? 'claimed' : ''}">
      <div><b>${esc(label)}</b><small>${esc(tx('Reset dans', 'Reset in'))} ${fmtLeft(reset - now)}</small></div>
      <span class="wv-bar"><i style="width:${Math.min(100, Math.round((m.meta_progress_current / Math.max(1, m.meta_progress_complete)) * 100))}%"></i></span>
      <span>${m.meta_progress_current} / ${m.meta_progress_complete} · ${ac(m.meta_reward_astral || 0)}${m.meta_reward_claimed ? ' ✓' : ''}</span></div>`;
    const trackLeft = (k) => sum(all.filter(([o]) => o.track === k && !o.claimed), ([o]) => o.acclaim);

    // ---------------- WV-03 : boutique
    const wish = state.get('wvWish') || {};
    const rows = d.listings.map((l) => ({ ...l, item: d.items.get(l.item_id), left: l.purchase_limit != null ? Math.max(0, l.purchase_limit - (l.purchased || 0)) : null }));
    const wishCost = () => sum(rows, (l) => (wish[l.id] || 0) * l.cost);
    const TYPES = [['Featured', tx('À la une', 'Featured')], ['Normal', tx('Récompenses', 'Rewards')], ['Legacy', tx('Héritage', 'Legacy')]];

    body.innerHTML = `
      <section class="wv-top">
        <div class="card wv-season"><small>${esc(tx('Saison', 'Season'))}</small><b>${esc(d.season.title)}</b>
          <span>${esc(tx('Fin le', 'Ends on'))} ${new Date(seasonEnd).toLocaleDateString(getLang())} · ${esc(tx('dans', 'in'))} ${fmtLeft(seasonEnd - now)}</span></div>
        <div class="card wv-kpi"><small>${esc(tx('Solde', 'Balance'))}</small><b>${d.balance == null ? '—' : ac(d.balance)}</b>${d.balance == null ? `<span class="muted">${esc(tx('permission « wallet » requise', '“wallet” permission required'))}</span>` : ''}</div>
        <div class="card wv-kpi"><small>${esc(tx('Encore gagnable cette semaine', 'Still to earn this week'))}</small><b>${ac(thisWeek)}</b>
          <span>${esc(tx('dont', 'incl.'))} ${ac(leftToday)} ${esc(tx('aujourd’hui', 'today'))} · ${futureDays} ${esc(tx('jour(s) à venir', 'day(s) ahead'))} (${ac(futureDays * dayPotential)})</span></div>
        <div class="card wv-kpi"><small>${esc(tx('D’ici la fin de la saison', 'By the end of the season'))}</small><b>≈ ${ac(seasonAtRate)}</b>
          <span>${esc(tx('au rythme actuel', 'at your current pace'))} (≈ ${Math.round(rate * 100)} %) · ${esc(tx('maximum', 'maximum'))} ${ac(seasonMax)}</span></div>
      </section>

      <section class="card wv-tracks">
        <h2>${esc(tx('Encore gagnable cette semaine, par mode de jeu', 'Still to earn this week, by game mode'))}</h2>
        <div class="wv-trackrow">${TRACKS.map(([k, fr, en]) => `<div><small>${esc(tx(fr, en))}</small>${ac(trackLeft(k))}</div>`).join('')}
          <div><small>${esc(tx('Méta quotidienne + hebdo', 'Daily + weekly meta'))}</small>${ac((d.daily.meta_reward_claimed ? 0 : d.daily.meta_reward_astral || 0) + (d.weekly.meta_reward_claimed ? 0 : d.weekly.meta_reward_astral || 0))}</div>
          <div><small>${esc(tx('Jours à venir (objectifs pas encore attribués)', 'Days ahead (objectives not assigned yet)'))}</small>${ac(futureDays * dayPotential)}</div></div>
      </section>

      <section class="card stack">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2 style="margin:0">${esc(tx('Objectifs en cours', 'Current objectives'))}</h2>
          <button class="btn" id="wv-refresh">${esc(t('common.refresh'))}</button></div>
        <div class="wv-metas">${meta(d.daily, tx('Méta quotidienne', 'Daily meta'), R.daily)}${meta(d.weekly, tx('Méta hebdomadaire', 'Weekly meta'), R.weekly)}</div>
        ${byTrack.map((g) => `<div class="wv-group"><h3>${esc(g.name)} <small>${ac(trackLeft(g.k))} ${esc(tx('restant', 'left'))}</small></h3>${g.list.map(([o, k]) => objRow(o, k)).join('')}</div>`).join('')}
      </section>

      <section class="card stack" id="wv-shop">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h2 style="margin:0">${esc(tx('Planificateur de boutique', 'Shop planner'))}</h2>
          <label class="small row" style="gap:6px"><input type="checkbox" id="wv-onlywish" ${state.get('wvOnlyWish') ? 'checked' : ''}> ${esc(tx('Seulement mes envies', 'Only my wishlist'))}</label></div>
        <div class="wv-verdict" id="wv-verdict"></div>
        ${!d.fromAccount ? `<p class="small muted">${esc(tx('Achats du compte indisponibles (permission « progression ») : limites affichées sans les achats déjà faits.', 'Account purchases unavailable (“progression” permission): limits shown without past purchases.'))}</p>` : `<p class="small muted">${esc(tx('Note : l’API renvoie parfois 0 achat même si l’objet a déjà été acheté (problème connu).', 'Note: the API sometimes reports 0 purchases even when the item was bought (known issue).'))}</p>`}
        ${TYPES.map(([type, label]) => { const list = rows.filter((l) => l.type === type); return list.length ? `<div class="wv-shopgrp" data-type="${type}"><h3>${esc(label)}</h3><div class="wv-list">${list.map((l) => `
          <div class="wv-li ${wish[l.id] ? 'wish' : ''} ${l.left === 0 ? 'soldout' : ''}" data-id="${l.id}">
            <label class="wv-chk"><input type="checkbox" ${wish[l.id] ? 'checked' : ''} ${l.left === 0 ? 'disabled' : ''}></label>
            ${l.item?.icon ? `<img class="icon" src="${esc(l.item.icon)}" alt="" loading="lazy">` : ''}
            <div class="wv-lname"><b>${l.item_count > 1 ? `${l.item_count} × ` : ''}${esc(l.item?.name || `#${l.item_id}`)}</b>
              <small>${l.purchase_limit != null ? `${esc(tx('Limite', 'Limit'))} ${l.purchase_limit} · ${esc(tx('acheté', 'bought'))} ${l.purchased || 0}` : esc(tx('Illimité', 'Unlimited'))}</small></div>
            <span class="wv-cost">${ac(l.cost)}</span>
            <input class="input wv-qty" type="number" min="0" max="${l.left ?? 999}" value="${wish[l.id] || 0}" ${l.left === 0 ? 'disabled' : ''} aria-label="${esc(tx('Quantité', 'Quantity'))}">
          </div>`).join('')}</div></div>` : ''; }).join('')}
      </section>`;

    const verdict = () => {
      const cost = wishCost(); const bal = d.balance || 0;
      const el = body.querySelector('#wv-verdict');
      if (!cost) { el.innerHTML = `<span class="muted">${esc(tx('Cochez les récompenses qui vous intéressent pour savoir si vous pourrez tout obtenir avant la fin de la saison.', 'Tick the rewards you want to see whether you can get them all before the season ends.'))}</span>`; el.className = 'wv-verdict'; return; }
      const withRate = bal + seasonAtRate; const withMax = bal + seasonMax;
      const ok = bal >= cost ? 'now' : withRate >= cost ? 'rate' : withMax >= cost ? 'max' : 'no';
      el.className = `wv-verdict ${ok}`;
      el.innerHTML = `<div><small>${esc(tx('Coût de mes envies', 'Wishlist cost'))}</small><b>${ac(cost)}</b></div>
        <div><small>${esc(tx('Solde + estimation fin de saison', 'Balance + end-of-season estimate'))}</small><b>${ac(withRate)}</b></div>
        <p>${ok === 'now' ? esc(tx('✓ Votre solde suffit déjà.', '✓ Your balance already covers it.'))
          : ok === 'rate' ? esc(tx('✓ Atteignable avant la fin de la saison à votre rythme actuel.', '✓ Reachable before the season ends at your current pace.'))
          : ok === 'max' ? esc(tx(`Atteignable seulement en faisant presque tous les objectifs (il manque ${fmtNumber(cost - withRate)} au rythme actuel).`, `Reachable only by doing nearly every objective (${fmtNumber(cost - withRate)} short at your current pace).`))
          : esc(tx(`Hors de portée cette saison : il manque ${fmtNumber(cost - withMax)} même en faisant tout.`, `Out of reach this season: ${fmtNumber(cost - withMax)} short even doing everything.`))}</p>`;
    };
    const applyOnly = () => { const on = !!state.get('wvOnlyWish'); body.querySelectorAll('.wv-li').forEach((li) => { li.hidden = on && !wish[li.dataset.id]; }); body.querySelectorAll('.wv-shopgrp').forEach((g) => { g.hidden = on && ![...g.querySelectorAll('.wv-li')].some((li) => !li.hidden); }); };
    const setWish = (id, q) => {
      const l = rows.find((x) => String(x.id) === String(id)); if (!l) return;
      const n = Math.max(0, Math.min(l.left ?? 999, Number(q) || 0));
      if (n) wish[id] = n; else delete wish[id];
      state.set('wvWish', { ...wish });
      const li = body.querySelector(`.wv-li[data-id="${id}"]`);
      li.classList.toggle('wish', !!n); li.querySelector('input[type=checkbox]').checked = !!n; li.querySelector('.wv-qty').value = n;
      verdict();
    };
    body.querySelector('#wv-shop').addEventListener('change', (e) => {
      const li = e.target.closest('.wv-li');
      if (e.target.id === 'wv-onlywish') { state.set('wvOnlyWish', e.target.checked); applyOnly(); return; }
      if (!li) return;
      if (e.target.type === 'checkbox') setWish(li.dataset.id, e.target.checked ? 1 : 0);
      else if (e.target.classList.contains('wv-qty')) setWish(li.dataset.id, e.target.value);
    });
    body.querySelector('#wv-refresh').addEventListener('click', () => load(true));
    verdict(); applyOnly();
  }

  await load();
  // Relecture douce toutes les 10 minutes pendant que la page est ouverte
  timer = setInterval(() => { if (!document.hidden) load(); }, 10 * 60 * 1000);
  return () => clearInterval(timer);
}
