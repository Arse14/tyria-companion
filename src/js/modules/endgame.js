// Module 4.5 — Endgame : fractales, raids, missions d'attaque, agonie, monnaies (END-01 à END-05).
// v0.28.0 : « tableau de bord de la semaine » (proposition A du canevas « Endgame — refonte ») :
// trois colonnes (fractales du jour, raids de la semaine, missions d'attaque) avec anneau de progression,
// lignes à cocher (API quand elle le permet, sinon suivi manuel), prochaine chose à faire surlignée
// et monnaies liées en pied de colonne ; en dessous, bandeau agonie + autres monnaies, portefeuille complet repliable.

import * as api from '../api.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtDuration, nextWeeklyReset, nextDailyReset, uniq, fmtNumber } from '../util.js';
import { loading, errorBox, keyGate } from '../ui.js';
import { has } from '../session.js';
import { characters } from '../inventory.js';

const R = 'https://render.guildwars2.com/file/';
const ICON = {
  fractal: `${R}80F608A1E8112313595813033BDEAD3C05A43D01/514379.png`,
  raid: `${R}5866630DA52DCB5C423FB81ECF69FD071611E36B/1128644.png`,
  strike: `${R}943538394A94A491C8632FBEF6203C2013443555/102478.png`,
  daily: `${R}1273C427032320DDDB63062C140E72DCB0D9B411/502087.png`,
  wallet: `${R}090A980A96D39FD36FBB004903644C6DBEFB1FFB/156904.png`,
};
const L = (fr, en) => ({ fr, en });

// Ailes de raid : noms FR officiels (catégories de succès de l'API) ; boss d'après le wiki FR
const WINGS = {
  spirit_vale: L('Vallée des esprits', 'Spirit Vale'), salvation_pass: L('Passage de la rédemption', 'Salvation Pass'),
  stronghold_of_the_faithful: L('Forteresse des Fidèles', 'Stronghold of the Faithful'), bastion_of_the_penitent: L('Bastion du pénitent', 'Bastion of the Penitent'),
  hall_of_chains: L('Salle des chaînes', 'Hall of Chains'), mythwright_gambit: L('Gambit de forgeconte', 'Mythwright Gambit'),
  the_key_of_ahdashim: L('La clé d’Ahdashim', 'The Key of Ahdashim'), mount_balrior: L('Mont Balrior', 'Mount Balrior'),
};
const BOSSES = {
  vale_guardian: L('Gardien de la Vallée', 'Vale Guardian'), spirit_woods: L('Bois des esprits', 'Spirit Woods'), gorseval: L('Gorseval le Disparate', 'Gorseval'), sabetha: L('Sabetha', 'Sabetha'),
  slothasor: L('Paressor', 'Slothasor'), bandit_trio: L('Trio de bandits', 'Bandit Trio'), matthias: L('Matthias Gabrel', 'Matthias'),
  escort: L('Escorte', 'Escort'), keep_construct: L('Titan du fort', 'Keep Construct'), twisted_castle: L('Château tordu', 'Twisted Castle'), xera: L('Xera', 'Xera'),
  cairn: L('Cairn', 'Cairn'), mursaat_overseer: L('Surveillant mursaat', 'Mursaat Overseer'), samarog: L('Samarog', 'Samarog'), deimos: L('Deimos', 'Deimos'),
  soulless_horror: L('Horreur sans âme', 'Soulless Horror'), river_of_souls: L('Rivière des âmes', 'River of Souls'), statues_of_grenth: L('Statues de Grenth', 'Statues of Grenth'), voice_in_the_void: L('Dhuum', 'Dhuum'),
  conjured_amalgamate: L('Amalgame conjuré', 'Conjured Amalgamate'), twin_largos: L('Largos jumeaux', 'Twin Largos'), qadim: L('Qadim', 'Qadim'),
  gate: L('Portail', 'Gate'), adina: L('Adina', 'Adina'), sabir: L('Sabir', 'Sabir'), qadim_the_peerless: L('Qadim l’Inégalé', 'Qadim the Peerless'),
  camp: L('Camp', 'Camp'), greer: L('Greer, le porte-fléau', 'Greer'), decima: L('Decima', 'Decima'), ura: L('Ura', 'Ura'),
};

// Missions d'attaque : suivi manuel (l'API ne fournit pas l'état pour le compte). La clé reste le nom EN (compatibilité).
const STRIKES = [
  { group: 'IBS', list: [['Shiverpeaks Pass', 'Col des Cimefroides'], ['Voice of the Fallen & Claw of the Fallen', 'Voix et Griffe des Déchus'], ['Fraenir of Jormag', 'Fraenir de Jormag'], ['Boneskinner', 'Écorcheur'], ['Whisper of Jormag', 'Murmure de Jormag'], ['Cold War', 'Guerre froide'], ['Forging Steel', 'Forger l’acier']] },
  { group: 'EoD', list: [['Aetherblade Hideout', 'Repaire des Lames d’éther'], ['Xunlai Jade Junkyard', 'Décharge de jade Xunlai'], ['Kaineng Overlook', 'Belvédère de Kaineng'], ['Harvest Temple', 'Temple des moissons'], ["Old Lion's Court", 'Cour du Vieux Lion']] },
  { group: 'SotO', list: [['Cosmic Observatory', 'Observatoire cosmique'], ['Temple of Febe', 'Temple de Febe']] },
];
const STRIKE_TOTAL = STRIKES.reduce((a, g) => a + g.list.length, 0);

// END-05 : monnaies (identifiants de /v2/currencies)
const COL_CUR = { fractals: [7, 24, 59], raids: [70, 28, 39], strikes: [57, 53, 52] };
const CRYSTALS = [54, 55, 56];
const OTHER_CUR = [23, 3, 63];
const CURRENCY_GROUPS = [
  { id: 'fractals', ids: [7, 24, 59] },
  { id: 'raids', ids: [28, 39, 70] },
  { id: 'strikes', ids: [52, 53, 57, 56, 55, 54] },
  { id: 'other', ids: [63, 23, 3, 76, 77, 78, 79, 80, 81, 82, 83, 72, 73, 75] },
];

const prettify = (id) => id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const lang = () => (getLang() === 'en' ? 'en' : 'fr');
const nm = (o, id) => (o ? o[lang()] : prettify(id));
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const img = (src, size, cls = '') => `<img class="egd-ic ${cls}" src="${esc(src)}" width="${size}" height="${size}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;

export async function mount(root) {
  root.innerHTML = `
    <div class="egd">
      <div class="egd-resets">
        <div class="egd-reset">${img(ICON.daily, 26)}<span><small>${esc(t('endgame.dailyReset'))}</small><b id="eg-daily"></b></span></div>
        <div class="egd-reset">${img(ICON.raid, 26)}<span><small>${esc(t('endgame.weeklyReset'))}</small><b id="eg-weekly"></b></span></div>
      </div>
      <div class="egd-cols">
        <section class="egd-col egd-fr" id="eg-fractals">${loading()}</section>
        <section class="egd-col egd-raid" id="eg-raids">${loading()}</section>
        <section class="egd-col egd-strike" id="eg-strikes">${loading()}</section>
      </div>
      <div class="egd-bottom">
        <section class="egd-band" id="eg-agony">${loading()}</section>
        <section class="egd-band" id="eg-other">${loading()}</section>
      </div>
      <details class="card egd-wallet-full" id="eg-wallet-d"><summary>${esc(t('endgame.fullWallet'))}</summary><div id="eg-wallet"></div></details>
    </div>`;

  const tick = () => {
    const now = Date.now();
    const d = root.querySelector('#eg-daily'), w = root.querySelector('#eg-weekly');
    if (!d) return;
    d.textContent = fmtDuration((nextDailyReset(now) - now) / 1000);
    w.textContent = fmtDuration((nextWeeklyReset(now) - now) / 1000);
  };
  tick();
  const timer = setInterval(tick, 1000);

  // Portefeuille partagé par les colonnes (null sans clé « wallet »)
  const curP = api.get('/v2/currencies', { params: { ids: 'all' } }).then((l) => new Map(l.map((c) => [c.id, c]))).catch(() => new Map());
  const walletP = (has('wallet')
    ? api.account('/v2/account/wallet', { lang: false }).then((l) => new Map(l.map((w) => [w.id, w.value]))).catch(() => null)
    : Promise.resolve(null));
  const ctx = { curP, walletP };

  fractals(root.querySelector('#eg-fractals'), ctx);
  raids(root.querySelector('#eg-raids'), ctx);
  strikes(root.querySelector('#eg-strikes'), ctx);
  agony(root.querySelector('#eg-agony'));
  others(root.querySelector('#eg-other'), ctx);
  const det = root.querySelector('#eg-wallet-d');
  det.addEventListener('toggle', () => { if (det.open && !det.dataset.done) { det.dataset.done = '1'; wallet(root.querySelector('#eg-wallet')); } });
  return () => clearInterval(timer);
}

// ---------------------------------------------------------------- rendu commun d'une colonne
async function curStrip(ids, ctx) {
  const [cur, w] = await Promise.all([ctx.curP, ctx.walletP]);
  return ids.map((id) => cur.get(id)).filter(Boolean).map((c) => `
    <span class="egd-cur" title="${esc(c.name)}">${img(c.icon, 22)}<b>${w ? fmtNumber(w.get(c.id) || 0) : '—'}</b></span>`).join('');
}

function column({ icon, title, sub, done, total, rows, cur, foot, note }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return `
    <div class="egd-head">
      ${img(icon, 36)}
      <div class="egd-ht"><h2>${esc(title)}</h2><span>${esc(sub)}</span></div>
      <div class="egd-ring" style="--p:${pct}"><span>${done}/${total}</span></div>
    </div>
    ${note ? `<div class="egd-note">${note}</div>` : ''}
    <div class="egd-rows">${rows}</div>
    <div class="egd-foot">${cur}<span class="egd-sp"></span><small>${foot || ''}</small></div>`;
}

function row({ name, sub = '', done = false, hi = false, tag = '', tagCls = '', icon = '', key = '', subHtml = false }) {
  const tagEl = tag ? `<span class="egd-tag ${tagCls}">${esc(tag)}</span>` : '';
  const box = `<span class="egd-box ${done ? 'on' : ''}">${done ? '✓' : ''}</span>`;
  const inner = `${box}${icon ? img(icon, 24) : ''}<span class="egd-rt"><b>${esc(name)}</b>${sub ? `<small>${subHtml ? sub : esc(sub)}</small>` : ''}</span>${tagEl}`;
  const cls = `egd-row ${done ? 'done' : ''} ${hi ? 'hi' : ''}`;
  return key
    ? `<button type="button" class="${cls} egd-click" data-key="${esc(key)}" aria-pressed="${done}">${inner}</button>`
    : `<div class="${cls}">${inner}</div>`;
}

// ---------------------------------------------------------------- END-02 fractales du jour
async function fractals(el, ctx) {
  try {
    const cat = await api.get('/v2/achievements/categories/88', { ttl: api.TTL.DAILY });
    const idsOf = (list) => (list || []).map((a) => (typeof a === 'object' ? a.id : a));
    const today = idsOf(cat.achievements), tomorrow = idsOf(cat.tomorrow);
    const all = uniq([...today, ...tomorrow]);
    const [loc, en] = await Promise.all([api.getMany('/v2/achievements', all), api.getMany('/v2/achievements', all, { langCode: 'en' })]);
    let doneSet = null;
    if (has('progression')) {
      const prog = await api.account('/v2/account/achievements', { params: { ids: today.join(',') }, lang: false }).catch(() => []);
      doneSet = new Set(prog.filter((p) => p.done).map((p) => p.id));
    }
    const cleanFr = (s) => cap(String(s || '').replace(/^(Niveau|Palier|Rang)\s*\d\s*(quotidien(ne)?)?\s*/i, '')
      .replace(/^(de la |de l['’]|du |des |d['’])/i, '').replace(/^fractale\s*/i, '').replace(/^(de la |de l['’]|du |des |de |d['’])/i, '').trim());
    const group = (ids) => {
      const byName = new Map(), rec = [];
      ids.forEach((id) => {
        const e = en.get(id)?.name || '', l = loc.get(id);
        const m = /Tier (\d)/.exec(e);
        if (m) {
          const key = e.replace(/^Daily Tier \d\s*/i, '');
          const f = byName.get(key) || { key, name: lang() === 'en' ? key : '', tiers: {} };
          f.tiers[m[1]] = { id, icon: l?.icon || en.get(id)?.icon };
          if (m[1] === '4' || !f.name) f.name = lang() === 'en' ? key : (cleanFr(l?.name) || key);
          byName.set(key, f);
        } else if (/Recommended/i.test(e)) {
          rec.push({ id, scale: Number((e.match(/(\d+)\s*$/) || [])[1]) || 0, icon: l?.icon || en.get(id)?.icon });
        }
      });
      return { list: [...byName.values()], rec: rec.sort((a, b) => a.scale - b.scale) };
    };
    const g = group(today);
    const isDone = (id) => !!doneSet?.has(id);
    const items = [];
    g.list.forEach((f) => {
      const tiers = [1, 2, 3, 4].filter((n) => f.tiers[n]);
      const top = f.tiers[4] || f.tiers[tiers[tiers.length - 1]];
      const chips = tiers.map((n) => `<span class="egd-chip ${isDone(f.tiers[n].id) ? 'on' : ''}">T${n}</span>`).join('');
      items.push({ name: f.name, sub: chips, subHtml: true, done: isDone(top.id), icon: top.icon });
    });
    g.rec.forEach((r) => items.push({ name: t('endgame.recN', { n: r.scale }), sub: t('endgame.rec'), done: isDone(r.id), icon: r.icon }));
    const firstOpen = doneSet ? items.findIndex((x) => !x.done) : -1;
    if (firstOpen >= 0) { items[firstOpen].hi = true; items[firstOpen].tag = t('endgame.todo'); }
    const nDone = items.filter((x) => x.done).length;
    const tmr = group(tomorrow).list.map((f) => f.name);
    el.innerHTML = column({
      icon: ICON.fractal, title: t('endgame.fractals'),
      sub: t('endgame.frSub', { n: g.list.length, r: g.rec.length }),
      done: nDone, total: items.length,
      note: doneSet ? '' : keyGate(['progression']),
      rows: items.map(row).join(''),
      cur: await curStrip(COL_CUR.fractals, ctx),
      foot: tmr.length ? `${esc(t('endgame.tomorrow'))} : ${tmr.map(esc).join(' · ')}` : '',
    });
  } catch (e) {
    el.innerHTML = `<div class="egd-head"><div class="egd-ht"><h2>${esc(t('endgame.fractals'))}</h2></div></div>${errorBox(e)}`;
  }
}

// ---------------------------------------------------------------- END-01 raids
async function raids(el, ctx) {
  try {
    const raidsDef = await api.get('/v2/raids', { params: { ids: 'all' }, lang: false });
    let cleared = null;
    if (has('progression')) cleared = new Set(await api.account('/v2/account/raids', { lang: false }).catch(() => []));
    const wings = raidsDef.flatMap((r) => r.wings);
    const total = wings.reduce((a, w) => a + w.events.length, 0);
    const got = cleared ? wings.reduce((a, w) => a + w.events.filter((ev) => cleared.has(ev.id)).length, 0) : 0;
    const bossLeft = cleared ? wings.reduce((a, w) => a + w.events.filter((ev) => ev.type === 'Boss' && !cleared.has(ev.id)).length, 0) : null;
    let hiDone = false;
    const rows = wings.map((w) => {
      const n = cleared ? w.events.filter((ev) => cleared.has(ev.id)).length : 0;
      const full = cleared && n === w.events.length;
      const hi = !!cleared && !full && !hiDone; if (hi) hiDone = true;
      const sub = w.events.map((ev) => `<span class="${cleared?.has(ev.id) ? 'ok' : ''}">${esc(nm(BOSSES[ev.id], ev.id))}${ev.type === 'Checkpoint' ? '<i>*</i>' : ''}</span>`).join(' · ');
      return row({ name: nm(WINGS[w.id], w.id), sub, subHtml: true, done: full, hi, tag: cleared ? `${n}/${w.events.length}` : '', tagCls: full ? 'ok' : (n ? 'part' : '') });
    }).join('');
    el.innerHTML = column({
      icon: ICON.raid, title: t('endgame.raids'),
      sub: t('endgame.raidSub', { w: wings.length, b: total }),
      done: got, total,
      note: cleared ? '' : keyGate(['progression']),
      rows,
      cur: await curStrip(COL_CUR.raids, ctx),
      foot: bossLeft != null ? esc(t('endgame.bossLeft', { n: bossLeft })) : `<i>*</i> ${esc(t('endgame.checkpoint'))}`,
    });
  } catch (e) {
    el.innerHTML = `<div class="egd-head"><div class="egd-ht"><h2>${esc(t('endgame.raids'))}</h2></div></div>${errorBox(e)}`;
  }
}

// ---------------------------------------------------------------- END-03 missions d'attaque (suivi manuel)
async function strikes(el, ctx) {
  const cur = await curStrip(COL_CUR.strikes, ctx);
  const [curMap, w] = await Promise.all([ctx.curP, ctx.walletP]);
  const cryst = w ? CRYSTALS.map((id) => fmtNumber(w.get(id) || 0)).join(' · ') : '';
  const cryName = curMap.get(CRYSTALS[0]) ? t('endgame.crystals') : '';
  const draw = () => {
    let s = state.get('strikes') || {};
    const now = Date.now();
    if (!s.resetAt || now >= s.resetAt) { s = { resetAt: nextWeeklyReset(now), done: [] }; state.set('strikes', s); }
    const done = new Set(s.done);
    let hiDone = false;
    const rows = STRIKES.map((g) => g.list.map(([key, fr]) => {
      const d = done.has(key); const hi = !d && !hiDone; if (hi) hiDone = true;
      return row({ name: lang() === 'en' ? key : fr, done: d, hi, key, tag: g.group, tagCls: 'grp' });
    }).join('')).join('');
    el.innerHTML = column({
      icon: ICON.strike, title: t('endgame.strikes'), sub: t('endgame.strikeSub'),
      done: done.size, total: STRIKE_TOTAL, rows, cur,
      foot: cryst ? `${esc(cryName)} : ${cryst}` : '',
    });
  };
  draw();
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-key]'); if (!b) return;
    const s = state.get('strikes') || { resetAt: nextWeeklyReset(Date.now()), done: [] };
    const set = new Set(s.done);
    set.has(b.dataset.key) ? set.delete(b.dataset.key) : set.add(b.dataset.key);
    state.set('strikes', { ...s, done: [...set] });
    draw();
  });
}

// ---------------------------------------------------------------- END-04 résistance à l'agonie (bandeau)
async function agony(el) {
  const head = (extra = '') => `<div class="egd-bh">${img(ICON.fractal, 30)}<div><h3>${esc(t('endgame.agony'))}</h3><small>${extra}</small></div></div>`;
  const gate = keyGate(['characters', 'builds']);
  if (gate) { el.innerHTML = `${head()}${gate}`; return; }
  try {
    const chars = await characters();
    const infusionIds = [];
    chars.forEach((c) => (c.equipment || []).forEach((eq) => (eq.infusions || []).forEach((id) => infusionIds.push(id))));
    const infos = await api.items(infusionIds);
    const arOf = (id) => (infos.get(id)?.details?.infix_upgrade?.attributes || [])
      .filter((a) => a.attribute === 'AgonyResistance').reduce((s, a) => s + a.modifier, 0);
    const target = Number(state.get('agonyTarget')) || 150;
    const rows = chars.map((c) => {
      const eq = (c.equipment || []).filter((e) => (e.location ? e.location.startsWith('Equipped') : true) && !/Aquatic/.test(e.slot || ''));
      const ar = eq.reduce((s, e) => s + (e.infusions || []).reduce((a, id) => a + arOf(id), 0), 0);
      return { name: c.name, prof: c.profession, ar };
    }).filter((r) => r.ar > 0).sort((a, b) => b.ar - a.ar);
    const ready = rows.filter((r) => r.ar >= target).length;
    el.innerHTML = `
      ${head(`<label>${esc(t('endgame.target'))} <input class="input" id="eg-target" type="number" min="0" max="300" value="${target}"></label> · ${esc(t('endgame.ready', { n: ready, total: rows.length }))}`)}
      <div class="egd-ars">${rows.slice(0, 8).map((r) => {
        const cls = r.ar >= target ? 'ok' : r.ar >= target - 20 ? 'near' : 'low';
        return `<div class="egd-ar ${cls}" title="${esc(t(`prof.${r.prof}`, {}, r.prof))}"><div><b>${esc(r.name)}</b><span>${r.ar}${r.ar >= target ? ' ✓' : ` (−${target - r.ar})`}</span></div>
          <span class="egd-bar"><span style="width:${Math.min(100, Math.round((r.ar / Math.max(1, target)) * 100))}%"></span></span></div>`;
      }).join('') || `<span class="muted small">${esc(t('endgame.noAr'))}</span>`}</div>`;
    el.querySelector('#eg-target').addEventListener('change', (e) => { state.set('agonyTarget', Number(e.target.value) || 0); agony(el); });
  } catch (e) {
    el.innerHTML = `${head()}${errorBox(e)}`;
  }
}

// ---------------------------------------------------------------- autres monnaies (bandeau)
async function others(el, ctx) {
  const w = await ctx.walletP;
  el.innerHTML = `
    <div class="egd-bh">${img(ICON.wallet, 28)}<div><h3>${esc(t('endgame.otherCur'))}</h3><small>${esc(w ? t('endgame.walletLive') : t('endgame.walletNeedKey'))}</small></div></div>
    <div class="egd-curs">${await curStrip(OTHER_CUR, ctx)}</div>`;
}

// ---------------------------------------------------------------- END-05 portefeuille complet (repliable)
async function wallet(el, force = false) {
  el.innerHTML = loading();
  try {
    const list = await api.get('/v2/currencies', { params: { ids: 'all' } });
    const byId = new Map(list.map((c) => [c.id, c]));
    const gate = keyGate(['wallet']);
    const owned = gate ? null : new Map((await api.account('/v2/account/wallet', { force, lang: false })).map((w) => [w.id, w.value]));
    el.innerHTML = `
      <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap;margin:8px 0">
        <p class="small muted" style="margin:0">${esc(t('endgame.walletHint'))}</p>
        ${owned ? `<button class="btn" id="eg-wal-r">${esc(t('common.refresh'))}</button>` : ''}
      </div>
      ${gate}
      <div class="eg-wallet">${CURRENCY_GROUPS.map((g) => `
        <section><h3>${esc(t(`endgame.cur.${g.id}`))}</h3>
          ${g.ids.map((id) => byId.get(id)).filter(Boolean).map((c) => `
            <div class="eg-cur ${owned && !owned.get(c.id) ? 'zero' : ''}" title="${esc(c.description || '')}">
              <img class="icon" src="${esc(c.icon)}" alt="" loading="lazy"><span>${esc(c.name)}</span>
              <b class="num">${owned ? (owned.get(c.id) || 0).toLocaleString() : '—'}</b></div>`).join('')}
        </section>`).join('')}</div>`;
    el.querySelector('#eg-wal-r')?.addEventListener('click', () => wallet(el, true));
  } catch (e) {
    el.innerHTML = errorBox(e);
  }
}
