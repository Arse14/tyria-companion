// Module 4.5 — Endgame : fractales, raids, missions d'attaque, agonie, monnaies (END-01 à END-05).

import * as api from '../api.js';
import * as state from '../state.js';
import { t } from '../i18n.js';
import { esc, fmtDuration, nextWeeklyReset, nextDailyReset, uniq } from '../util.js';
import { loading, errorBox, keyGate } from '../ui.js';
import { has } from '../session.js';
import { characters } from '../inventory.js';
import { hasRotation, instabilitiesFor } from '../data/instabilities.js';

// Missions d'attaque : suivi manuel (l'API ne fournit pas l'état pour le compte)
const STRIKES = [
  { group: 'IBS', list: ['Shiverpeaks Pass', 'Voice of the Fallen & Claw of the Fallen', 'Fraenir of Jormag', 'Boneskinner', 'Whisper of Jormag', 'Cold War', 'Forging Steel'] },
  { group: 'EoD', list: ['Aetherblade Hideout', 'Xunlai Jade Junkyard', "Kaineng Overlook", 'Harvest Temple', "Old Lion's Court"] },
  { group: 'SotO', list: ['Cosmic Observatory', 'Temple of Febe'] },
];

// END-05 : monnaies et jetons end-game (identifiants de /v2/currencies)
const CURRENCY_GROUPS = [
  { id: 'fractals', ids: [7, 24, 59] },
  { id: 'raids', ids: [28, 39, 70] },
  { id: 'strikes', ids: [52, 53, 57, 56, 55, 54] },
  { id: 'other', ids: [63, 23, 3, 76, 77, 78, 79, 80, 81, 82, 83, 72, 73, 75] },
];

const prettify = (id) => id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export async function mount(root) {
  root.innerHTML = `
    <div class="kpis" style="margin-bottom:12px">
      <div class="card kpi"><div class="l">${esc(t('endgame.dailyReset'))}</div><div class="v mono" id="eg-daily"></div></div>
      <div class="card kpi"><div class="l">${esc(t('endgame.weeklyReset'))}</div><div class="v mono" id="eg-weekly"></div></div>
    </div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr))">
      <div class="card" id="eg-fractals">${loading()}</div>
      <div class="card" id="eg-raids">${loading()}</div>
      <div class="card" id="eg-strikes"></div>
      <div class="card" id="eg-agony">${loading()}</div>
    </div>
    <div class="card" id="eg-wallet" style="margin-top:14px">${loading()}</div>`;

  const tick = () => {
    const now = Date.now();
    root.querySelector('#eg-daily').textContent = fmtDuration((nextDailyReset(now) - now) / 1000);
    root.querySelector('#eg-weekly').textContent = fmtDuration((nextWeeklyReset(now) - now) / 1000);
  };
  tick();
  const timer = setInterval(tick, 1000);

  fractals(root.querySelector('#eg-fractals'));
  raids(root.querySelector('#eg-raids'));
  strikes(root.querySelector('#eg-strikes'));
  agony(root.querySelector('#eg-agony'));
  wallet(root.querySelector('#eg-wallet'));
  return () => clearInterval(timer);
}

// ---------------------------------------------------------------- END-02 fractales du jour
async function fractals(el) {
  try {
    const cat = await api.get('/v2/achievements/categories/88', { ttl: api.TTL.DAILY, force: false });
    const idsOf = (list) => (list || []).map((a) => (typeof a === 'object' ? a.id : a));
    const today = idsOf(cat.achievements), tomorrow = idsOf(cat.tomorrow);
    const all = uniq([...today, ...tomorrow]);
    const [loc, en] = await Promise.all([api.getMany('/v2/achievements', all), api.getMany('/v2/achievements', all, { langCode: 'en' })]);
    const group = (ids) => {
      const tiers = { 1: [], 2: [], 3: [], 4: [] }, rec = [], other = [];
      ids.forEach((id) => {
        const n = en.get(id)?.name || '', name = loc.get(id)?.name || n;
        const m = /Tier (\d)/.exec(n);
        if (m) tiers[m[1]].push(name.replace(/^.*?(Tier|Palier|Rang)\s*\d\s*/i, '') || name);
        else if (/Recommended/i.test(n)) rec.push(name);
        else if (name) other.push(name);
      });
      return { tiers, rec, other };
    };
    const block = (g) => `
      <table class="data"><tbody>
        ${[4, 3, 2, 1].map((tier) => `<tr><td style="width:44px"><b>T${tier}</b></td><td>${esc(uniq(g.tiers[tier]).join(' · ') || '—')}</td></tr>`).join('')}
        ${g.rec.length ? `<tr><td><b>${esc(t('endgame.rec'))}</b></td><td class="small">${g.rec.map(esc).join('<br>')}</td></tr>` : ''}
        ${g.other.length ? `<tr><td></td><td class="small muted">${g.other.map(esc).join('<br>')}</td></tr>` : ''}
      </tbody></table>`;
    const lvl = Number(state.get('fractalLevel') || 100);
    const inst = hasRotation() ? instabilitiesFor(lvl) : null;
    el.innerHTML = `
      <h2>${esc(t('endgame.fractals'))}</h2>
      ${block(group(today))}
      ${tomorrow.length ? `<details style="margin-top:8px"><summary class="muted">${esc(t('endgame.tomorrow'))}</summary>${block(group(tomorrow))}</details>` : ''}
      <h3 style="margin-top:12px">${esc(t('endgame.instabilities'))}</h3>
      ${hasRotation()
        ? `<div class="row"><label class="small">${esc(t('endgame.level'))} <input class="input" id="eg-lvl" type="number" min="1" max="100" value="${lvl}" style="width:70px"></label></div>
           <div class="small">${inst ? inst.map(esc).join(' · ') : '—'}</div>`
        : `<div class="notice small">${esc(t('endgame.instNote'))}</div>`}`;
    el.querySelector('#eg-lvl')?.addEventListener('change', (e) => { state.set('fractalLevel', Number(e.target.value)); fractals(el); });
  } catch (e) {
    el.innerHTML = `<h2>${esc(t('endgame.fractals'))}</h2>${errorBox(e)}`;
  }
}

// ---------------------------------------------------------------- END-01 raids
async function raids(el) {
  try {
    const raidsDef = await api.get('/v2/raids', { params: { ids: 'all' }, lang: false });
    let cleared = null;
    if (has('progression')) cleared = new Set(await api.account('/v2/account/raids', { lang: false }).catch(() => []));
    const total = raidsDef.reduce((s, r) => s + r.wings.reduce((a, w) => a + w.events.length, 0), 0);
    el.innerHTML = `
      <h2>${esc(t('endgame.raids'))} ${cleared ? `<span class="muted small">${cleared.size}/${total}</span>` : ''}</h2>
      ${cleared ? '' : keyGate(['progression'])}
      <div class="small muted" style="margin:4px 0 8px">${esc(t('endgame.raidNamesNote'))}</div>
      ${raidsDef.map((r) => r.wings.map((w, i) => `
        <details ${cleared && w.events.some((ev) => !cleared.has(ev.id)) ? '' : ''}>
          <summary><b>${esc(t('endgame.wing'))} ${esc(prettify(w.id))}</b> ${cleared ? `<span class="small muted">${w.events.filter((ev) => cleared.has(ev.id)).length}/${w.events.length}</span>` : ''}</summary>
          ${w.events.map((ev) => `<div class="raid-boss"><span class="check ${cleared?.has(ev.id) ? 'on' : ''}">${cleared?.has(ev.id) ? '✓' : ''}</span>
            ${esc(prettify(ev.id))} ${ev.type === 'Checkpoint' ? `<span class="badge">${esc(t('endgame.checkpoint'))}</span>` : ''}</div>`).join('')}
        </details>`).join('')).join('')}`;
  } catch (e) {
    el.innerHTML = `<h2>${esc(t('endgame.raids'))}</h2>${errorBox(e)}`;
  }
}

// ---------------------------------------------------------------- END-03 missions d'attaque (suivi manuel)
function strikes(el) {
  let s = state.get('strikes');
  const now = Date.now();
  if (!s.resetAt || now >= s.resetAt) { s = { resetAt: nextWeeklyReset(now), done: [] }; state.set('strikes', s); }
  const done = new Set(s.done);
  el.innerHTML = `
    <h2>${esc(t('endgame.strikes'))} <span class="muted small">${done.size}/${STRIKES.reduce((a, g) => a + g.list.length, 0)}</span></h2>
    <div class="notice small" style="margin-bottom:8px">${esc(t('endgame.strikesNote'))}</div>
    ${STRIKES.map((g) => `<h3 style="margin-top:8px">${esc(g.group)}</h3>${g.list.map((n) => `
      <label class="raid-boss" style="cursor:pointer"><input type="checkbox" data-strike="${esc(n)}" ${done.has(n) ? 'checked' : ''}> ${esc(n)}</label>`).join('')}`).join('')}`;
  el.addEventListener('change', (e) => {
    const cb = e.target.closest('[data-strike]');
    if (!cb) return;
    const cur = state.get('strikes');
    const set = new Set(cur.done);
    cb.checked ? set.add(cb.dataset.strike) : set.delete(cb.dataset.strike);
    state.set('strikes', { ...cur, done: [...set] });
    el.querySelector('h2 .small').textContent = `${set.size}/${STRIKES.reduce((a, g) => a + g.list.length, 0)}`;
  });
}

// ---------------------------------------------------------------- END-04 résistance à l'agonie
async function agony(el) {
  const gate = keyGate(['characters', 'builds']);
  if (gate) { el.innerHTML = `<h2>${esc(t('endgame.agony'))}</h2>${gate}`; return; }
  try {
    const chars = await characters();
    const infusionIds = [];
    chars.forEach((c) => (c.equipment || []).forEach((eq) => (eq.infusions || []).forEach((id) => infusionIds.push(id))));
    const infos = await api.items(infusionIds);
    const arOf = (id) => (infos.get(id)?.details?.infix_upgrade?.attributes || [])
      .filter((a) => a.attribute === 'AgonyResistance').reduce((s, a) => s + a.modifier, 0);
    const target = state.get('agonyTarget');
    const rows = chars.map((c) => {
      // Onglet d'équipement actif uniquement (les pièces des autres onglets ne comptent pas)
      // (équipement porté, hors équipement aquatique)
      const eq = (c.equipment || []).filter((e) => (e.location ? e.location.startsWith('Equipped') : true) && !/Aquatic/.test(e.slot || ''));
      const ar = eq.reduce((s, e) => s + (e.infusions || []).reduce((a, id) => a + arOf(id), 0), 0);
      return { name: c.name, prof: c.profession, level: c.level, ar };
    }).sort((a, b) => b.ar - a.ar);
    el.innerHTML = `
      <h2>${esc(t('endgame.agony'))}</h2>
      <div class="row" style="margin-bottom:8px"><label class="small">${esc(t('endgame.target'))}
        <input class="input" id="eg-target" type="number" min="0" max="300" value="${target}" style="width:80px"></label>
        <span class="small muted">${esc(t('endgame.agonyNote'))}</span></div>
      <table class="data"><thead><tr><th>${esc(t('account.char.name'))}</th><th class="num">AR</th><th class="num">${esc(t('endgame.gap'))}</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><td>${esc(r.name)} <span class="small muted">${esc(t(`prof.${r.prof}`, {}, r.prof))}</span></td>
        <td class="num"><b>${r.ar}</b></td><td class="num ${r.ar >= target ? '' : ''}" style="color:${r.ar >= target ? 'var(--ok)' : 'var(--warn)'}">${r.ar >= target ? '✓' : `−${target - r.ar}`}</td></tr>`).join('')}</tbody></table>`;
    el.querySelector('#eg-target').addEventListener('change', (e) => { state.set('agonyTarget', Number(e.target.value) || 0); agony(el); });
  } catch (e) {
    el.innerHTML = `<h2>${esc(t('endgame.agony'))}</h2>${errorBox(e)}`;
  }
}

// ---------------------------------------------------------------- END-05 monnaies end-game (portefeuille)
async function wallet(el, force = false) {
  try {
    const list = await api.get('/v2/currencies', { params: { ids: 'all' } });
    const byId = new Map(list.map((c) => [c.id, c]));
    const gate = keyGate(['wallet']);
    const owned = gate ? null : new Map((await api.account('/v2/account/wallet', { force, lang: false })).map((w) => [w.id, w.value]));
    el.innerHTML = `
      <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap">
        <h2 style="margin:0">${esc(t('endgame.wallet'))}</h2>
        ${owned ? `<button class="btn" id="eg-wal-r">${esc(t('common.refresh'))}</button>` : ''}
      </div>
      <p class="small muted" style="margin:4px 0 10px">${esc(t('endgame.walletHint'))}</p>
      ${gate}
      <div class="eg-wallet">${CURRENCY_GROUPS.map((g) => `
        <section><h3>${esc(t(`endgame.cur.${g.id}`))}</h3>
          ${g.ids.map((id) => byId.get(id)).filter(Boolean).map((c) => `
            <div class="eg-cur ${owned && !owned.get(c.id) ? 'zero' : ''}" title="${esc(c.description || '')}">
              <img class="icon" src="${esc(c.icon)}" alt="" loading="lazy"><span>${esc(c.name)}</span>
              <b class="num">${owned ? (owned.get(c.id) || 0).toLocaleString() : '—'}</b></div>`).join('')}
        </section>`).join('')}</div>`;
    el.querySelector('#eg-wal-r')?.addEventListener('click', () => { el.innerHTML = loading(); wallet(el, true); });
  } catch (e) {
    el.innerHTML = `<h2>${esc(t('endgame.wallet'))}</h2>${errorBox(e)}`;
  }
}
