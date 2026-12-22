// Module 4.5 — Endgame (CDCF End Game v1.1, lot 1 — v0.29.0).
// Hub « aujourd'hui / cette semaine », raids avec guides de boss (END-06 à END-10), rencontres de raid
// (ex-missions d'attaque, END-12), primes quotidiennes et partie rapide (END-14), fractales du jour,
// lexique et décodeur d'annonces LFG (END-13, END-17), recherche instantanée (END-11).
// Deux lectures : « Découverte » (novice : explications, noms complets) et « Expert » (fiche réflexe, surnoms).

import * as api from '../api.js';
import * as state from '../state.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtDuration, nextWeeklyReset, nextDailyReset, uniq, fmtNumber } from '../util.js';
import { loading, errorBox, keyGate, copyWithToast } from '../ui.js';
import { has } from '../session.js';
import { star, takeGo } from '../favs.js';
import { characters } from '../inventory.js';
import { GUIDES, WING_IMAGES as GUIDE_WING_IMAGES, GUIDES_VERSION } from '../data/raid-guides.js';
import { AGONY_TABLE, AGONY_START, MIST_ATTUNEMENT, reach } from '../data/agony.js';
import { WINGS, BOSSES, ENCOUNTERS, EXPANSIONS, ENCOUNTER_ACH, QUICKPLAY_ACH, BOUNTY_CAT, RAID_GOD_KILLS, EXTRA_WING_IMAGES, BOSS_IMAGES, ENCOUNTER_IMAGES } from '../data/endgame.js';
import { openSub, closeSub } from '../nav-back.js';
import { EG_ASSETS } from '../data/eg-assets.js';
// v0.71 — refonte End-Game (CDCF v2.0) : gabarit de guide Hardstuck, rôles, lexique par contenu
import { GUIDES2 } from '../data/eg-guides.js';
import { renderGuide, bindGuide, fromLegacy } from '../gw2/eg-guide.js';
import { ROLES2, COMPOSITIONS, ROLE_AD_EXAMPLES } from '../data/eg-roles.js';
import { LEXICON2, LEX_CATS, LFG_SAMPLES2 } from '../data/eg-lexicon.js';
const WING_IMAGES = { ...GUIDE_WING_IMAGES, ...EXTRA_WING_IMAGES };
const WK = 'https://wiki.guildwars2.com/images/';
// Écrans de chargement des ailes (noms vus sur le GW2 Wiki, 2026-10-02) : secours quand la carte ou le portrait ne se charge pas
const WING_ALT = {
  spirit_vale: `${WK}9/97/Spirit_Vale_loading_screen.jpg`, salvation_pass: `${WK}2/23/Salvation_Pass_loading_screen.png`,
  stronghold_of_the_faithful: `${WK}8/87/Stronghold_of_the_Faithful_loading_screen.jpg`, bastion_of_the_penitent: `${WK}2/2d/Bastion_of_the_Penitent_loading_screen.jpg`,
  hall_of_chains: `${WK}8/89/Hall_of_Chains_loading_screen.jpg`, mythwright_gambit: `${WK}5/52/Mythwright_Gambit_loading_screen.jpg`, mount_balrior: `${WK}8/83/Mount_Balrior_loading_screen.png`,
};
const bossImage = (id) => GUIDES[id]?.image || BOSS_IMAGES[id] || '';

const R = 'https://render.guildwars2.com/file/';
const ICON = {
  fractal: `${R}80F608A1E8112313595813033BDEAD3C05A43D01/514379.png`,
  raid: `${R}5866630DA52DCB5C423FB81ECF69FD071611E36B/1128644.png`,
  strike: `${R}943538394A94A491C8632FBEF6203C2013443555/102478.png`,
  daily: `${R}1273C427032320DDDB63062C140E72DCB0D9B411/502087.png`,
  wallet: `${R}090A980A96D39FD36FBB004903644C6DBEFB1FFB/156904.png`,
};
const CUR = { magnetite: 28, li: 70, gaetsPof: 39, gaetsJw: 77, relics: 7, pristine: 24, essence: 59, astral: 63 };
const MAGNETITE_CAP = 800;
const CURRENCY_GROUPS = [
  { id: 'fractals', ids: [7, 24, 59] },
  { id: 'raids', ids: [28, 70, 39, 77] },
  { id: 'strikes', ids: [52, 53, 57, 56, 55, 54] },
  { id: 'other', ids: [63, 23, 3, 76, 78, 79, 80, 81, 82, 83, 72, 73, 75] },
];

const lang = () => (getLang() === 'en' ? 'en' : 'fr');
const tx = (fr, en) => (lang() === 'en' ? en : fr);
const nm = (o) => (o ? o[lang()] || o.fr : '');
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const img = (src, size, cls = '') => `<img class="egd-ic ${cls}" src="${esc(src)}" width="${size}" height="${size}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
/** Normalisation pour la recherche : minuscules, sans accents ni apostrophes. */
export const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’'`]/g, '').replace(/\s+/g, ' ').trim();

const TABS = [
  ['home', 'Accueil', 'Home'], ['raids', 'Raids', 'Raids'], ['encounters', 'Rencontres de raid', 'Raid encounters'],
  ['fractals', 'Fractales', 'Fractals'], ['prep', 'Préparation', 'Preparation'], ['lexicon', 'Lexique', 'Glossary'],
];
/** Onglet auquel appartient un guide (raid → Raids, rencontre → Rencontres, fractale → Fractales). */
const guideTab = (id) => ({ strike: 'encounters', fractal: 'fractals', dungeon: 'prep' }[GUIDES2[id]?.kind] || 'raids');
const isNovice = () => (state.get('egMode') || 'novice') === 'novice';
const bossName = (id, short = !isNovice()) => (short ? (BOSSES[id]?.nick?.[0] || nm(BOSSES[id])) : nm(BOSSES[id]) || id);
const wingOf = (bossId) => GUIDES[bossId]?.wing || Object.keys(WINGS).find((w) => (WING_BOSSES[w] || []).includes(bossId));
const WING_BOSSES = {}; // rempli depuis /v2/raids

// ---------------------------------------------------------------- cases cochées à la main
// L'API ne se met à jour qu'avec un délai (quelques minutes, parfois au changement de carte) : chaque case peut
// être cochée à la main. Coches hebdomadaires (boss, rencontres) et quotidiennes (primes, fractales) effacées
// au reset correspondant. Clés : b:<boss> · e:<bit> · y:<succès prime> · f:<succès fractale>.
function manualState() {
  const now = Date.now();
  const m = state.get('egManual') || {};
  let dirty = false;
  if (!m.w || now >= m.w.resetAt) { m.w = { resetAt: nextWeeklyReset(now), ids: [] }; dirty = true; }
  if (!m.d || now >= m.d.resetAt) { m.d = { resetAt: nextDailyReset(now), ids: [] }; dirty = true; }
  if (dirty) state.set('egManual', m);
  return m;
}
const isDaily = (key) => /^[yf]:/.test(key);
export const manualHas = (key) => { const m = manualState(); return (isDaily(key) ? m.d : m.w).ids.includes(key); };
function manualToggle(key) {
  const m = manualState();
  const slot = isDaily(key) ? m.d : m.w;
  slot.ids = slot.ids.includes(key) ? slot.ids.filter((k) => k !== key) : [...slot.ids, key];
  state.set('egManual', { ...m });
}
/** Case : confirmée par l'API (verrouillée), cochée à la main, ou vide (cliquable). */
function tick(key, done, apiDone) {
  if (apiDone) return `<span class="egd-box on api" title="${esc(tx('Confirmé par l’API', 'Confirmed by the API'))}">✓</span>`;
  return `<button type="button" class="egd-box eg2-tick ${done ? 'on' : ''}" data-tick="${esc(key)}" aria-pressed="${done}" title="${esc(done ? tx('Coché à la main — cliquer pour décocher', 'Checked manually — click to uncheck') : tx('Cocher à la main', 'Check manually'))}">${done ? '✓' : ''}</button>`;
}

// ---------------------------------------------------------------- données partagées (chargées une fois par montage)
function makeCtx(force = false) {
  const c = {};
  c.raids = api.get('/v2/raids', { params: { ids: 'all' }, lang: false }).then((list) => {
    const wings = list.flatMap((r) => r.wings);
    wings.forEach((w) => { WING_BOSSES[w.id] = w.events.map((e) => e.id); });
    return wings;
  });
  c.clearedApi = has('progression') ? api.account('/v2/account/raids', { lang: false, force }).then((l) => new Set(l)).catch(() => new Set()) : Promise.resolve(new Set());
  c.remerge = () => { c.cleared = c.clearedApi.then((api0) => { const m = manualState().w.ids.filter((k) => k.startsWith('b:')).map((k) => k.slice(2)); return new Set([...api0, ...m]); }); };
  c.remerge();
  c.bountyCat = api.get(`/v2/achievements/categories/${BOUNTY_CAT}`, { ttl: api.TTL.DAILY }).catch(() => null);
  c.bounties = c.bountyCat.then(async (cat) => {
    const ids = (cat?.achievements || []).map((a) => (typeof a === 'object' ? a.id : a));
    if (!ids.length) return [];
    const [loc, en] = await Promise.all([api.getMany('/v2/achievements', ids), api.getMany('/v2/achievements', ids, { langCode: 'en' })]);
    return ids.map((id) => {
      const enName = String(en.get(id)?.name || '').replace(/^Raid Bounty:\s*/i, '').trim();
      const locName = String(loc.get(id)?.name || '').replace(/^[^:]*:\s*/, '').trim();
      const key = norm(enName);
      const boss = Object.keys(BOSSES).find((b) => norm(BOSSES[b].en).startsWith(key) || key.startsWith(norm(BOSSES[b].en)));
      const enc = ENCOUNTERS.find((e) => norm(e.en) === key);
      return { id, name: lang() === 'en' ? enName : (locName || enName), boss, enc, icon: loc.get(id)?.icon };
    });
  }).catch(() => []);
  c.progress = (async () => {
    if (!has('progression')) return null;
    const b = await c.bounties;
    const ids = uniq([ENCOUNTER_ACH, QUICKPLAY_ACH, RAID_GOD_KILLS, ...b.map((x) => x.id)]);
    const l = await api.account('/v2/account/achievements', { params: { ids: ids.join(',') }, lang: false, force }).catch(() => []);
    return new Map(l.map((p) => [p.id, p]));
  })();
  c.cur = api.get('/v2/currencies', { params: { ids: 'all' } }).then((l) => new Map(l.map((x) => [x.id, x]))).catch(() => new Map());
  c.wallet = has('wallet') ? api.account('/v2/account/wallet', { lang: false, force }).then((l) => new Map(l.map((w) => [w.id, w.value]))).catch(() => null) : Promise.resolve(null);
  return c;
}

/** Rencontres faites cette semaine (bits du succès 9125) — null sans clé. */
async function encountersApi(ctx) {
  const p = await ctx.progress;
  const a = p?.get(ENCOUNTER_ACH);
  if (!a) return new Set();
  return new Set(a.done ? ENCOUNTERS.map((e) => e.bit) : (a.bits || []));
}
async function encountersDone(ctx) {
  const s = await encountersApi(ctx);
  manualState().w.ids.filter((k) => k.startsWith('e:')).forEach((k) => s.add(+k.slice(2)));
  return s;
}

/** Magnétite gagnée depuis le reset hebdomadaire (instantané local, plafond 800). */
function magnetiteWeek(wallet) {
  if (!wallet) return null;
  const v = wallet.get(CUR.magnetite) || 0;
  const now = Date.now();
  let s = state.get('egMagSnap');
  if (!s || now >= s.resetAt || v < s.v) { s = { resetAt: nextWeeklyReset(now), v, since: now }; state.set('egMagSnap', s); }
  return { earned: Math.min(MAGNETITE_CAP, v - s.v), since: s.since, total: v };
}

// ---------------------------------------------------------------- montage
export async function mount(root) {
  let ctx = makeCtx();
  const want = takeGo('endgame'); // arrivée depuis les Favoris
  let view = want ? `guide:${want}` : state.get('egTab') || 'home';
  if (!TABS.some(([k]) => k === view) && !String(view).startsWith('guide:')) view = 'home';

  root.innerHTML = `
    <div class="eg2">
      <div class="eg2-top">
        <div class="eg2-search">
          <span class="eg2-lens">⌕</span>
          <input class="input" id="eg2-q" autocomplete="off" spellcheck="false" placeholder="${esc(tx('Boss, rencontre, surnom (VG, QTP…), terme d’annonce…', 'Boss, encounter, nickname (VG, QTP…), LFG term…'))}">
          <kbd>Ctrl K</kbd>
          <div class="eg2-res" id="eg2-res" hidden></div>
        </div>
        <div class="eg2-seg" id="eg2-mode" role="group">
          <button type="button" data-mode="novice">${esc(tx('Découverte', 'Discovery'))}</button>
          <button type="button" data-mode="expert">${esc(tx('Expert', 'Expert'))}</button>
        </div>
        <button type="button" class="btn" id="eg2-refresh" title="${esc(tx('Relire la progression du compte (l’API peut avoir quelques minutes de retard)', 'Reload account progress (the API can lag a few minutes)'))}">⟳ ${esc(tx('Actualiser', 'Refresh'))}<small id="eg2-sync"></small></button>
        <div class="eg2-resets">
          <span title="${esc(t('endgame.dailyReset'))}">${img(ICON.daily, 18)}<b id="eg-daily"></b></span>
          <span title="${esc(t('endgame.weeklyReset'))}">${img(ICON.raid, 18)}<b id="eg-weekly"></b></span>
        </div>
      </div>
      <nav class="eg2-tabs" id="eg2-tabs">${TABS.map(([k, fr, en]) => `<button type="button" data-tab="${k}">${esc(tx(fr, en))}</button>`).join('')}</nav>
      <div id="eg2-view"></div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const viewEl = $('#eg2-view');

  const tick = () => {
    const now = Date.now();
    const d = $('#eg-daily'); if (!d) return;
    d.textContent = fmtDuration((nextDailyReset(now) - now) / 1000);
    $('#eg-weekly').textContent = fmtDuration((nextWeeklyReset(now) - now) / 1000);
  };
  tick();
  const timer = setInterval(tick, 1000);

  // Synchronisation automatique avec l'API : toutes les 5 min, et au retour dans l'application (après une
  // partie) si la dernière lecture date de plus d'une minute. Les coches manuelles restent ; ce que l'API
  // confirme passe en vert tout seul, même si le joueur a oublié de cocher.
  let lastSync = Date.now(), syncing = false;
  const stamp = () => {
    const el = $('#eg2-sync'); if (!el) return;
    const m = Math.floor((Date.now() - lastSync) / 60000);
    el.textContent = syncing ? ` · ${tx('lecture…', 'reading…')}` : ` · ${m < 1 ? tx('à l’instant', 'just now') : tx(`il y a ${m} min`, `${m} min ago`)}`;
  };
  const sync = async () => {
    if (syncing || (!has('progression') && !has('wallet'))) return;
    syncing = true; stamp();
    const next = makeCtx(true);
    await Promise.all([next.cleared, next.progress, next.bounties]).catch(() => {});
    syncing = false; lastSync = Date.now();
    if (!$('#eg2-view')) return; // module quitté entre-temps
    ctx = next;
    const busy = document.activeElement?.closest?.('#eg2-view input, .eg2-search') || viewEl.querySelector('iframe');
    if (!busy && view !== 'lexicon') go(view, { keepScroll: true });
    stamp();
  };
  const auto = setInterval(sync, 5 * 60e3);
  const stampT = setInterval(stamp, 20e3);
  const onFocus = () => { if (Date.now() - lastSync > 60e3) sync(); };
  window.addEventListener('focus', onFocus);
  stamp();

  const go = (v, opts = {}) => {
    // v0.57 — un guide de boss est une sous-vue : « retour » revient à la liste d'où il a été ouvert
    const before = view;
    if (v.startsWith('guide:')) { const from = before.startsWith('guide:') ? guideTab(v.slice(6)) : before; openSub('eg-guide', () => go(from)); }
    else if (before.startsWith('guide:')) closeSub('eg-guide');
    view = v; state.set('egTab', v);
    const tab = v.startsWith('guide:') ? guideTab(v.slice(6)) : v;
    root.querySelectorAll('#eg2-tabs [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    root.querySelectorAll('#eg2-mode [data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === (isNovice() ? 'novice' : 'expert')));
    const nav = { go, ctx };
    const y = window.scrollY;
    if (v === 'home') home(viewEl, nav);
    else if (v === 'raids') raidsTab(viewEl, nav);
    else if (v === 'encounters') encountersTab(viewEl, nav, opts);
    else if (v === 'fractals') fractalsTab(viewEl, nav);
    else if (v === 'prep') prepTab(viewEl, nav, opts);
    else if (v === 'lexicon') lexiconTab(viewEl, nav, opts);
    else if (v.startsWith('guide:')) guide(viewEl, nav, v.slice(6), opts);
    if (!opts.keepScroll) viewEl.scrollIntoView?.({ block: 'nearest' });
    else requestAnimationFrame(() => window.scrollTo(0, y));
  };

  viewEl.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('div[role=button][data-go]')) { e.preventDefault(); e.target.click(); } });
  $('#eg2-refresh').addEventListener('click', () => { if (!has('progression') && !has('wallet')) { ctx = makeCtx(true); go(view, { keepScroll: true }); } else sync(); });
  $('#eg2-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
  $('#eg2-mode').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mode]'); if (!b) return;
    state.set('egMode', b.dataset.mode); go(view, { keepScroll: true });
  });
  // Liens internes génériques (data-go="guide:sabetha", data-go="encounters#7"…)
  viewEl.addEventListener('click', (e) => {
    const tk = e.target.closest('[data-tick]');
    if (tk) { e.preventDefault(); e.stopPropagation(); manualToggle(tk.dataset.tick); ctx.remerge(); go(view, { keepScroll: true }); return; }
    const a = e.target.closest('[data-go]'); if (!a) return;
    e.preventDefault();
    const [v, hash] = a.dataset.go.split('#');
    go(v, { focus: hash });
  });

  // END-11 recherche
  const q = $('#eg2-q'), res = $('#eg2-res');
  let hits = [], sel = 0;
  const drawHits = () => {
    if (!q.value.trim()) { res.hidden = true; return; }
    const t0 = performance.now();
    hits = search(q.value);
    const ms = Math.round(performance.now() - t0);
    res.hidden = false;
    res.innerHTML = hits.length ? hits.map((h, i) => `<button type="button" class="eg2-hit ${i === sel ? 'on' : ''}" data-i="${i}">
        <span class="eg2-hk">${esc(h.kind)}</span><b>${esc(h.title)}</b><small>${esc(h.sub)}</small></button>`).join('')
      + `<div class="eg2-hms">${hits.length} · ${ms} ms</div>`
      : `<div class="eg2-hnone">${esc(tx('Aucun résultat', 'No result'))}</div>`;
  };
  const pick = (h) => { if (!h) return; res.hidden = true; q.value = ''; go(h.go, { focus: h.focus }); };
  q.addEventListener('input', () => { sel = 0; drawHits(); });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { sel = Math.min(hits.length - 1, sel + 1); drawHits(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); drawHits(); e.preventDefault(); }
    else if (e.key === 'Enter') pick(hits[sel]);
    else if (e.key === 'Escape') { q.value = ''; res.hidden = true; }
  });
  res.addEventListener('mousedown', (e) => { const b = e.target.closest('[data-i]'); if (b) { e.preventDefault(); pick(hits[+b.dataset.i]); } });
  q.addEventListener('blur', () => setTimeout(() => { res.hidden = true; }, 120));
  const onKey = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); q.select(); } };
  document.addEventListener('keydown', onKey);

  go(view);
  return () => { clearInterval(timer); clearInterval(auto); clearInterval(stampT); window.removeEventListener('focus', onFocus); document.removeEventListener('keydown', onKey); };
}

// ---------------------------------------------------------------- END-11 index de recherche
let INDEX = null;
function buildIndex() {
  const items = [];
  Object.entries(BOSSES).forEach(([id, b]) => {
    const w = Object.entries(WINGS).find(([wid]) => GUIDES[id]?.wing === wid || (WING_BOSSES[wid] || []).includes(id));
    items.push({ kind: tx('Boss', 'Boss'), title: nm(b), sub: [w ? `W${w[1].n} · ${nm(w[1])}` : '', b.nick.join(', ')].filter(Boolean).join(' · '),
      keys: [b.fr, b.en, ...b.nick, ...(GUIDES[id]?.nick || [])], nicks: [...b.nick, ...(GUIDES[id]?.nick || [])], go: `guide:${id}` });
  });
  Object.entries(WINGS).forEach(([id, w]) => items.push({ kind: tx('Aile', 'Wing'), title: `W${w.n} · ${nm(w)}`, sub: tx(w.en, w.fr), keys: [w.fr, w.en, `W${w.n}`, `wing ${w.n}`, `aile ${w.n}`], nicks: [`W${w.n}`], go: 'raids', focus: id }));
  ENCOUNTERS.forEach((e) => items.push({ kind: tx('Rencontre', 'Encounter'), title: nm(e), sub: `${tx(e.en, e.fr)} · ${e.nick.join(', ')}`,
    keys: [e.fr, e.en, `Strike Mission: ${e.en}`, `mission d'attaque ${e.fr}`, ...e.nick], nicks: e.nick, go: 'encounters', focus: String(e.bit) }));
  LEXICON2.forEach((e) => items.push({ kind: tx('Lexique', 'Glossary'), title: e.term, sub: lang() === 'en' ? e.meaning.en : e.meaning.fr,
    keys: [e.term, ...e.variants], nicks: [e.term, ...e.variants], go: 'lexicon', focus: `${e.cat}:${e.term}` }));
  Object.entries(GUIDES2).forEach(([id, g]) => {
    if (g.kind !== 'raid') items.push({ kind: tx('Guide', 'Guide'), title: nm(g.name), sub: g.nick.join(', '), keys: [g.name.fr, g.name.en, ...g.nick], nicks: g.nick, go: `guide:${id}` });
    Object.entries(g.mechanics || {}).forEach(([mk, m]) => items.push({ kind: tx('Mécanique', 'Mechanic'), title: nm(m.name), sub: `${nm(g.name)}${m.aka?.length ? ` · ${m.aka.join(', ')}` : ''}`,
      keys: [m.name.fr, m.name.en, ...(m.aka || [])], nicks: m.aka || [], go: `guide:${id}`, focus: `mech-${mk}` }));
  });
  items.forEach((it) => { it.n = it.keys.map(norm); it.nn = it.nicks.map(norm); });
  return items;
}
export function search(query) {
  if (!INDEX || INDEX.lang !== lang()) { INDEX = buildIndex(); INDEX.lang = lang(); }
  const q = norm(query);
  if (!q) return [];
  const scored = [];
  INDEX.forEach((it) => {
    let s = 0;
    if (it.nn.includes(q)) s = 100;
    else if (it.n.some((k) => k === q)) s = 90;
    else if (it.n.some((k) => k.startsWith(q))) s = 70;
    else if (it.n.some((k) => k.split(' ').some((w) => w.startsWith(q)))) s = 50;
    else if (q.length >= 3 && it.n.some((k) => k.includes(q))) s = 30;
    else if (q.includes(' ')) { const words = q.split(' ').filter((w) => w.length > 1); const hay = it.n.join(' ').split(' '); const ok = words.filter((w) => hay.some((h) => h.startsWith(w))).length; if (ok === words.length || (words.length >= 3 && ok >= words.length - 1)) s = 20 + ok; }
    if (s) scored.push([s, it]);
  });
  return scored.sort((a, b) => b[0] - a[0] || a[1].title.localeCompare(b[1].title)).slice(0, 10).map((x) => x[1]);
}

// ---------------------------------------------------------------- utilitaires de rendu
const sectionHead = (title, extra = '') => `<div class="eg2-sh"><h2>${esc(title)}</h2>${extra}</div>`;
// v0.59 — images du wiki : miniature légère (téléphone) puis original, puis images de secours (écran de chargement de
// l'aile…) — certaines illustrations n'existent pas sous le nom attendu ; la première qui se charge est gardée.
const thumbOf = (u, w = 640) => { const m = /^(https:\/\/wiki\.guildwars2\.com\/images\/)([0-9a-f]\/[0-9a-f]{2}\/)([^/]+)$/.exec(u || ''); return m ? `${m[1]}thumb/${m[2]}${m[3]}/${w}px-${m[3]}` : ''; };
if (!window.tcImgNext) window.tcImgNext = (el) => { const a = (el.dataset.alt || '').split('|').filter(Boolean); if (a.length) { el.dataset.alt = a.slice(1).join('|'); el.src = a[0]; } else { el.onerror = null; el.style.visibility = 'hidden'; } };
function wikiImg(srcs, cls, w = 640) {
  const list = [];
  (Array.isArray(srcs) ? srcs : [srcs]).filter(Boolean).forEach((u) => { const t = thumbOf(u, w); if (t) list.push(t); list.push(u); });
  const uniqL = [...new Set(list)];
  if (!uniqL.length) return '';
  return `<img class="${cls}" src="${esc(uniqL[0])}" data-alt="${esc(uniqL.slice(1).join('|'))}" alt="" decoding="async" onerror="tcImgNext(this)">`;
}
const local = (key) => (EG_ASSETS.has(key) ? `assets/gw2/eg/${key}.webp` : '');
const wingPics = (w) => [local(`wing-${w}`), local(`load-${w}`), WING_IMAGES[w], WING_ALT[w]].filter(Boolean);
const bossPics = (id) => [local(`boss-${id}`), local(`boss2-${id}`), GUIDES[id]?.image, BOSS_IMAGES[id], ...wingPics(wingOf(id))].filter(Boolean);
const encPics = (n) => [local(`enc-${n}`), ENCOUNTER_IMAGES[n]].filter(Boolean);
function bossChip(id, done, { guide = true } = {}) {
  const hasGuide = !!GUIDES[id];
  return `<button type="button" class="eg2-chip ${done ? 'ok' : ''}" ${guide ? `data-go="guide:${id}"` : ''} title="${esc(nm(BOSSES[id]))}${hasGuide ? '' : ` — ${esc(tx('guide à venir', 'guide coming'))}`}">${done ? '✓ ' : ''}${esc(bossName(id))}</button>`;
}

// ---------------------------------------------------------------- ACCUEIL
async function home(el, { go, ctx }) {
  const nov = isNovice();
  const intro = nov && !state.get('egIntroHidden');
  el.innerHTML = `
    ${intro ? `<div class="eg2-intro">
      <div><b>${esc(tx('Nouveau en raid ? Trois étapes pour bien démarrer', 'New to raids? Three steps to start well'))}</b>
      <small>${esc(tx('Le mode Découverte explique tout ; passez en Expert pour des fiches réflexes.', 'Discovery mode explains everything; switch to Expert for cheat sheets.'))}</small></div>
      <button type="button" class="eg2-step" data-go="lexicon"><i>1</i><span><b>${esc(tx('Apprendre le jargon', 'Learn the jargon'))}</b><small>KP, LI, alac, quick… · ${esc(tx('décodeur d’annonces', 'LFG decoder'))}</small></span></button>
      <button type="button" class="eg2-step" id="eg2-prep"><i>2</i><span><b>${esc(tx('Préparer mon personnage', 'Prepare my character'))}</b><small>${esc(tx('Builds méta par rôle', 'Meta builds by role'))}</small></span></button>
      <button type="button" class="eg2-step" data-go="guide:vale_guardian"><i>3</i><span><b>${esc(tx('Premier boss conseillé', 'Recommended first boss'))}</b><small>${esc(nm(BOSSES.vale_guardian))} · ${esc(tx('facile', 'easy'))}</small></span></button>
      <button type="button" class="eg2-x" id="eg2-intro-x" title="${esc(tx('Masquer', 'Hide'))}">×</button>
    </div>` : ''}
    ${sectionHead(tx('Aujourd’hui', 'Today'), `<small class="muted">${esc(tx('prochaine réinitialisation', 'next reset'))} : ${esc(new Date(nextDailyReset(Date.now())).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))}</small>`)}
    <div class="eg2-today">
      <section class="eg2-card" id="eg2-bounties">${loading()}</section>
      <section class="eg2-card" id="eg2-frtoday">${loading()}</section>
      <section class="eg2-card" id="eg2-qp">${loading()}</section>
    </div>
    ${sectionHead(tx('Cette semaine', 'This week'), `<button type="button" class="btn" id="eg2-guides">📖 ${esc(tx('Guide des boss', 'Boss guides'))}</button>`)}
    <div class="eg2-week">
      <section class="eg2-card" id="eg2-wings">${loading()}</section>
      <section class="eg2-card" id="eg2-encs">${loading()}</section>
      <section class="eg2-card" id="eg2-rew">${loading()}</section>
    </div>`;
  el.querySelector('#eg2-intro-x')?.addEventListener('click', () => { state.set('egIntroHidden', true); home(el, { go, ctx }); });
  el.querySelector('#eg2-prep')?.addEventListener('click', () => openBuilds(''));
  el.querySelector('#eg2-guides').addEventListener('click', async () => go(`guide:${await nextGuide(ctx)}`));

  // Primes du jour (END-14)
  (async () => {
    const box1 = el.querySelector('#eg2-bounties');
    const [list, prog] = await Promise.all([ctx.bounties, ctx.progress]);
    const bDone = (b) => !!prog?.get(b.id)?.done || manualHas(`y:${b.id}`);
    const n = list.filter(bDone).length;
    box1.innerHTML = `<div class="eg2-ch"><b>${esc(tx('Primes de raid du jour', 'Daily raid bounties'))}</b><span>${list.length ? `${n} / ${list.length}` : ''}</span></div>
      ${list.length ? `<div class="eg2-bounties">${list.map((b) => {
        const api0 = !!prog?.get(b.id)?.done; const d = bDone(b);
        const pic = b.boss ? bossPics(b.boss) : (b.enc ? encPics(b.enc.bit) : []);
        const target = b.boss ? `guide:${b.boss}` : (b.enc ? `encounters#${b.enc.bit}` : '');
        return `<div role="button" tabindex="0" class="eg2-bounty ${d ? 'done' : ''}" ${target ? `data-go="${target}"` : ''}>
          <span class="eg2-bimg">${pic.length ? wikiImg(pic, '', 320) : img(b.icon || ICON.strike, 40)}</span>
          <span class="eg2-bt">${tick(`y:${b.id}`, d, api0)}<b>${esc(b.name)}</b></span>
          <small>${esc(b.boss ? `${tx('Raid', 'Raid')} · W${WINGS[wingOf(b.boss)]?.n || '?'}` : (b.enc ? nm(EXPANSIONS.find((x) => x.id === b.enc.x)) : ''))}</small></div>`;
      }).join('')}</div>` : `<div class="muted small">${esc(tx('Primes indisponibles pour le moment.', 'Bounties unavailable right now.'))}</div>`}
      ${prog ? '' : keyGate(['progression'])}
      ${nov ? `<p class="eg2-hint">${esc(tx('Chaque jour, 4 boss ou rencontres donnent une récompense en plus (pas en partie rapide).', 'Every day, 4 bosses or encounters give an extra reward (not in quickplay).'))}</p>` : ''}`;
  })();

  // Fractales du jour (compact)
  (async () => {
    const b = el.querySelector('#eg2-frtoday');
    try {
      const f = await dailyFractals();
      b.innerHTML = `<div class="eg2-ch"><b>${esc(tx('Fractales du jour', 'Daily fractals'))}</b><span>${f.done} / ${f.items.length}</span></div>
        <div class="eg2-list">${f.items.filter((x) => !x.rec).map((x) => `<div class="eg2-li ${x.done ? 'done' : ''}">${tick(x.key, x.done, x.apiDone)}<span>${esc(x.name)}</span></div>`).join('')}
        ${f.items.filter((x) => x.rec).length ? `<div class="eg2-li muted small">${esc(tx('Recommandées', 'Recommended'))} : ${f.items.filter((x) => x.rec).map((x) => x.scale).join(' · ')}</div>` : ''}</div>
        <button type="button" class="eg2-more" data-go="fractals">${esc(tx('Détail et agonie →', 'Details and agony →'))}</button>`;
    } catch (e) { b.innerHTML = errorBox(e); }
  })();

  // Partie rapide (END-14)
  (async () => {
    const b = el.querySelector('#eg2-qp');
    const prog = await ctx.progress;
    const cur = prog ? Math.min(10, prog.get(QUICKPLAY_ACH)?.current || (prog.get(QUICKPLAY_ACH)?.done ? 10 : 0)) : null;
    b.innerHTML = `<div class="eg2-ch"><b>${esc(tx('Partie rapide', 'Quickplay'))}</b><span>${cur == null ? '' : `${cur} / 10`}</span></div>
      <div class="eg2-pips">${Array.from({ length: 10 }, (_, i) => `<i class="${cur != null && i < cur ? 'on' : ''}"></i>`).join('')}</div>
      <p class="eg2-hint">${esc(tx('La Recherche de groupe vous place au hasard sur une rencontre de raid avec des inconnus : idéal pour apprendre sans chercher de groupe. 10 par semaine pour le succès hebdomadaire.', 'The Group Finder queues you into a random raid encounter with strangers: ideal to learn without looking for a group. 10 per week for the weekly achievement.'))}</p>
      ${prog ? '' : keyGate(['progression'])}`;
  })();

  // Ailes de la semaine
  (async () => {
    const b = el.querySelector('#eg2-wings');
    try {
      const [wings, cleared] = await Promise.all([ctx.raids, ctx.cleared]);
      const tot = wings.reduce((a, w) => a + w.events.filter((e) => e.type === 'Boss').length, 0);
      const got = cleared ? wings.reduce((a, w) => a + w.events.filter((e) => e.type === 'Boss' && cleared.has(e.id)).length, 0) : null;
      b.innerHTML = `<div class="eg2-ch"><b>${esc(tx('Raids — ailes', 'Raids — wings'))}</b><span>${got == null ? '' : `${got} / ${tot} boss`}</span></div>
        <div class="eg2-wings">${wings.map((w) => {
          const W = WINGS[w.id] || { n: '?', fr: w.id, en: w.id };
          const bosses = w.events.filter((e) => e.type === 'Boss');
          const k = cleared ? bosses.filter((e) => cleared.has(e.id)).length : 0;
          return `<div class="eg2-wing"><span class="eg2-wn ${cleared && k === bosses.length ? 'ok' : (k ? 'part' : '')}">W${W.n}</span>
            <span class="eg2-wname" title="${esc(nm(W))}">${esc(nm(W))}</span>
            <span class="eg2-chips">${bosses.map((e) => bossChip(e.id, !!cleared?.has(e.id))).join('')}</span></div>`;
        }).join('')}</div>
        ${has('progression') ? '' : keyGate(['progression'])}`;
    } catch (e) { b.innerHTML = errorBox(e); }
  })();

  // Rencontres de la semaine
  (async () => {
    const b = el.querySelector('#eg2-encs');
    const [done, bounties] = await Promise.all([encountersDone(ctx), ctx.bounties]);
    const bset = new Set(bounties.map((x) => x.enc?.bit).filter((x) => x != null));
    b.innerHTML = `<div class="eg2-ch"><b>${esc(tx('Rencontres de raid', 'Raid encounters'))}</b><span>${done ? `${done.size} / ${ENCOUNTERS.length}` : ''}</span></div>
      ${EXPANSIONS.map((x) => `<div class="eg2-xrow"><small style="color:${x.col}">${esc(nm(x))}</small><span class="eg2-chips">${ENCOUNTERS.filter((e) => e.x === x.id).map((e) => `<button type="button" class="eg2-chip ${done?.has(e.bit) ? 'ok' : ''} ${bset.has(e.bit) ? 'bounty' : ''}" data-go="encounters#${e.bit}" title="${esc(nm(e))}">${done?.has(e.bit) ? '✓ ' : ''}${bset.has(e.bit) ? '★ ' : ''}${esc(nov ? nm(e) : e.nick[0])}</button>`).join('')}</span></div>`).join('')}
      ${`<p class="eg2-hint">${esc(tx(`Succès hebdomadaire validé à 13 rencontres (${Math.max(0, 13 - done.size)} restante(s)).`, `Weekly achievement completes at 13 encounters (${Math.max(0, 13 - done.size)} left).`))}</p>`}${has('progression') ? '' : keyGate(['progression'])}`;
  })();

  // Récompenses (END-05)
  (async () => {
    const b = el.querySelector('#eg2-rew');
    const [cur, w] = await Promise.all([ctx.cur, ctx.wallet]);
    const mag = magnetiteWeek(w);
    const coin = (id) => { const c = cur.get(id); return c ? `<span class="eg2-coin" title="${esc(c.name)}">${img(c.icon, 22)}<span><b>${w ? fmtNumber(w.get(id) || 0) : '—'}</b><small>${esc(c.name)}</small></span></span>` : ''; };
    const m = cur.get(CUR.magnetite);
    b.innerHTML = `<div class="eg2-ch"><b>${esc(tx('Récompenses', 'Rewards'))}</b><span></span></div>
      ${m ? `<div class="eg2-mag">${img(m.icon, 28)}<div><b>${esc(m.name)}</b>
        <span class="eg2-bar"><span style="width:${mag ? Math.round((mag.earned / MAGNETITE_CAP) * 100) : 0}%"></span></span>
        <small>${mag ? `${fmtNumber(mag.earned)} / ${MAGNETITE_CAP} ${esc(tx('cette semaine', 'this week'))} · ${esc(tx('total', 'total'))} ${fmtNumber(mag.total)}` : esc(t('endgame.walletNeedKey'))}</small>
        ${mag ? `<small class="muted">${esc(tx(`Suivi local depuis le ${new Date(mag.since).toLocaleDateString()} (plafond hebdomadaire 800).`, `Tracked locally since ${new Date(mag.since).toLocaleDateString()} (weekly cap 800).`))}</small>` : ''}</div></div>` : ''}
      <div class="eg2-coins">${[CUR.li, CUR.gaetsPof, CUR.gaetsJw, CUR.astral].map(coin).join('')}</div>
      <details class="eg2-wallet"><summary>${esc(t('endgame.fullWallet'))}</summary><div class="eg2-wallet-b"></div></details>`;
    const det = b.querySelector('details');
    det.addEventListener('toggle', () => { if (det.open && !det.dataset.done) { det.dataset.done = '1'; wallet(det.querySelector('.eg2-wallet-b')); } });
  })();
}

async function nextGuide(ctx) {
  const [wings, cleared] = await Promise.all([ctx.raids.catch(() => []), ctx.cleared]);
  for (const w of wings) for (const e of w.events) if (GUIDES[e.id] && e.type === 'Boss' && !cleared?.has(e.id)) return e.id;
  return 'vale_guardian';
}

function openBuilds(scTag, query = '') {
  state.set('buildsView', 'meta');
  state.set('scRolePreset', scTag || 'all');
  state.set('scQueryPreset', query || '');
  location.hash = '#/builds';
}

// ---------------------------------------------------------------- RAIDS (END-06, END-07)
async function raidsTab(el, { go, ctx }) {
  el.innerHTML = loading();
  try {
    const [wings, cleared, capi] = await Promise.all([ctx.raids, ctx.cleared, ctx.clearedApi]);
    const nov = isNovice();
    el.innerHTML = `
      ${sectionHead(tx('Raids', 'Raids'), `<button type="button" class="btn primary" id="eg2-guides">📖 ${esc(tx('Guide des boss', 'Boss guides'))}</button>`)}
      ${nov ? `<p class="eg2-hint">${esc(tx(`Chaque aile se fait à 10 joueurs ; les boss tués sont remis à zéro chaque semaine (prochaine fois : ${new Date(nextWeeklyReset(Date.now())).toLocaleString([], { weekday: 'long', hour: '2-digit', minute: '2-digit' })}). Cliquez sur un boss pour ouvrir son guide.`, `Each wing is for 10 players; boss kills reset weekly (next: ${new Date(nextWeeklyReset(Date.now())).toLocaleString([], { weekday: 'long', hour: '2-digit', minute: '2-digit' })}). Click a boss to open its guide.`))}</p>` : ''}
      <p class="eg2-hint">${esc(tx('Cochez une case dès que le boss est tombé : l’API du jeu met parfois plusieurs minutes à suivre. Case verte = confirmée par l’API · case dorée = cochée à la main (effacée au reset).', 'Tick a box as soon as the boss is down: the game API can lag several minutes. Green = confirmed by the API · gold = checked manually (cleared at reset).'))}</p>
      ${has('progression') ? '' : keyGate(['progression'])}
      <div class="eg2-wgrid">${wings.map((w) => {
        const W = WINGS[w.id] || { n: '?', fr: w.id, en: w.id };
        const k = cleared ? w.events.filter((e) => cleared.has(e.id)).length : 0;
        return `<section class="eg2-wcard" id="eg2-w-${esc(w.id)}">
          <div class="eg2-wban">${wikiImg(wingPics(w.id), '', 800)}<span><i>W${W.n}</i><b>${esc(nm(W))}</b><small>${esc(tx(W.en, W.fr))}</small></span>
            ${cleared ? `<em class="${k === w.events.length ? 'ok' : ''}">${k}/${w.events.length}</em>` : ''}</div>
          <div class="eg2-wrows">${w.events.map((e) => {
            const d = !!cleared?.has(e.id); const g = GUIDES[e.id]; const b = BOSSES[e.id] || {};
            return `<div class="eg2-brow ${d ? 'done' : ''}">${tick(`b:${e.id}`, d, capi.has(e.id))}
              <span class="eg2-bn"><b>${esc(nm(b) || e.id)}</b><small>${esc((b.nick || []).join(', '))}${e.type === 'Checkpoint' ? ` · ${esc(tx('étape', 'checkpoint'))}` : ''}</small></span>
              ${b.cm ? '<span class="eg2-tag cm">CM</span>' : ''}
              ${g ? `<button type="button" class="btn small" data-go="guide:${e.id}">${esc(tx('Guide', 'Guide'))}</button>` : `<span class="eg2-soon">${esc(tx('guide à venir', 'coming soon'))}</span>`}</div>`;
          }).join('')}</div></section>`;
      }).join('')}</div>`;
    el.querySelector('#eg2-guides').addEventListener('click', async () => go(`guide:${await nextGuide(ctx)}`));
  } catch (e) { el.innerHTML = errorBox(e); }
}

// ---------------------------------------------------------------- GUIDE (END-08 à END-10, END-18 à END-25) — moteur gw2/eg-guide.js
async function guide(el, { go, ctx }, id, { focus } = {}) {
  const g2 = GUIDES2[id] || (GUIDES[id] ? fromLegacy(id, GUIDES[id], BOSSES[id]) : null);
  const kind = g2?.kind || 'raid';
  const nov = isNovice();
  let wings = [], cleared = new Set(), capi = new Set();
  if (kind === 'raid') { try { [wings, cleared, capi] = await Promise.all([ctx.raids, ctx.cleared, ctx.clearedApi]); } catch (e) { /* hors ligne : guide local quand même */ } }

  // ---- bandeau et colonne latérale selon le type de rencontre
  let hero = '', aside = '';
  if (kind === 'raid') {
    const b = BOSSES[id] || { fr: id, en: id, nick: [] };
    const wingId = g2?.group || GUIDES[id]?.wing || wings.find((w) => w.events.some((e) => e.id === id))?.id;
    const W = WINGS[wingId] || { n: '?', fr: '', en: '' };
    const wing = wings.find((w) => w.id === wingId);
    const killed = !!cleared?.has(id);
    aside = `<aside class="eg2-rail">
      <div class="eg2-rw">${Object.entries(WINGS).map(([wid, x]) => `<button type="button" class="${wid === wingId ? 'on' : ''}" data-wing="${wid}" title="${esc(nm(x))}">W${x.n}</button>`).join('')}</div>
      <b class="eg2-rt">W${W.n} · ${esc(nm(W))}</b>
      ${(wing?.events || []).map((e) => `<div role="button" tabindex="0" class="eg2-rb ${e.id === id ? 'on' : ''} ${cleared.has(e.id) ? 'done' : ''}" data-go="guide:${e.id}">
        ${tick(`b:${e.id}`, cleared.has(e.id), capi.has(e.id))}<span>${esc(nm(BOSSES[e.id]) || e.id)}${GUIDES[e.id] || GUIDES2[e.id] ? '' : `<small>${esc(tx('à venir', 'coming'))}</small>`}</span></div>`).join('')}
      <button type="button" class="eg2-more" data-go="raids">← ${esc(tx('Toutes les ailes', 'All wings'))}</button>
    </aside>`;
    hero = `<div class="eg2-hero">
      ${wikiImg([...wingPics(wingId), g2?.image], 'eg2-hbg', 800)}
      ${bossImage(id) ? wikiImg(bossPics(id), 'eg2-hport', 400) : ''}
      <div class="eg2-htx">
        <small>W${W.n} · ${esc(nm(W))}</small>
        <h2>${esc(nm(b))} ${star({ k: 'endgame', id, n: nm(b), s: `W${W.n} · ${nm(W)}`, i: ICON.raid })}</h2>
        <span class="eg2-hsub">${esc(tx(b.en, b.fr))}${b.nick.length ? ` · ${esc(tx('surnoms', 'nicknames'))} : <b>${esc(b.nick.join(', '))}</b>` : ''}</span>
        <div class="eg2-badges">
          ${g2?.attrs?.hp ? `<span>${esc(tx('PV', 'HP'))} ${esc(nm(typeof g2.attrs.hp === 'string' ? { fr: g2.attrs.hp, en: g2.attrs.hp } : g2.attrs.hp))}</span>` : ''}
          ${b.cm || g2?.cm ? '<span class="cm">CM</span>' : ''}
          ${!GUIDES2[id] ? `<span title="${esc(tx('Guide v1 : pas encore au gabarit illustré', 'v1 guide: not yet on the illustrated template'))}">v1</span>` : `<span class="ok" title="${esc(tx('Guide au gabarit Hardstuck', 'Hardstuck-template guide'))}">★ ${esc(tx('gabarit', 'template'))}</span>`}
          ${capi.has(id) ? `<span class="ok">✓ ${esc(tx('tué cette semaine', 'killed this week'))}</span>`
            : `<button type="button" class="eg2-killbtn ${killed ? 'ok' : ''}" data-tick="b:${id}">${killed ? `✓ ${esc(tx('tué cette semaine (coché)', 'killed this week (checked)'))}` : `☐ ${esc(tx('marquer comme tué', 'mark as killed'))}`}</button>`}
        </div>
      </div>
      <small class="eg2-credit">${esc(tx('Illustration', 'Image'))} : Guild Wars 2 Wiki</small>
    </div>`;
    if (!g2) {
      el.innerHTML = `<div class="eg2-guide">${aside}<div class="eg2-gmain">${hero}
        <div class="notice">${esc(tx('Le guide de ce boss arrive dans un prochain lot. En attendant :', 'This guide comes in a later batch. Meanwhile:'))}
          <a href="https://wiki.guildwars2.com/wiki/${encodeURIComponent((b.en || id).replace(/ /g, '_'))}" target="_blank" rel="noopener">Guild Wars 2 Wiki ↗</a></div></div></div>`;
      bindRail(el, go, wings);
      return;
    }
  } else {
    const siblings = Object.entries(GUIDES2).filter(([, x]) => x.kind === kind)
      .sort((a, b) => ((a[1].bit ?? a[1].scale ?? 99) - (b[1].bit ?? b[1].scale ?? 99)) || ((a[1].mode === 'cm') - (b[1].mode === 'cm')));
    const where = kind === 'strike' ? `${nm(EXPANSIONS.find((x) => x.id === g2.group) || {})} · ${esc(tx('rencontre de raid', 'raid encounter'))}` : kind === 'fractal' ? `${esc(tx('Fractale', 'Fractal'))} · ${esc(tx('niveau', 'scale'))} ${esc(String(g2.scale || ''))}` : esc(tx('Donjon', 'Dungeon'));
    aside = `<aside class="eg2-rail">
      <b class="eg2-rt">${esc(tx(kind === 'strike' ? 'Rencontres de raid' : kind === 'fractal' ? 'Fractales' : 'Donjons', kind === 'strike' ? 'Raid encounters' : kind === 'fractal' ? 'Fractals' : 'Dungeons'))}</b>
      ${siblings.map(([sid, x]) => `<div role="button" tabindex="0" class="eg2-rb ${sid === id ? 'on' : ''}" data-go="guide:${sid}"><span>${esc(nm(x.name).replace(/\s*\((mode défi|Challenge Mode)\)\s*$/i, ''))}</span>${x.mode === 'cm' ? '<b class="eg2-tag cm">CM</b>' : ''}</div>`).join('')}
      <button type="button" class="eg2-more" data-go="${guideTab(id)}">← ${esc(tx('Retour', 'Back'))}</button>
    </aside>`;
    hero = `<div class="eg2-hero">
      ${wikiImg([...(kind === 'strike' && g2.bit != null ? encPics(g2.bit) : []), g2.image], 'eg2-hbg', 800)}
      <div class="eg2-htx">
        <small>${where}</small>
        <h2>${esc(nm(g2.name))} ${star({ k: 'endgame', id, n: nm(g2.name), s: kind === 'strike' ? tx('Rencontre de raid', 'Raid encounter') : kind === 'fractal' ? tx('Fractale', 'Fractal') : tx('Donjon', 'Dungeon'), i: ICON[kind] || ICON.daily })}</h2>
        <span class="eg2-hsub">${esc(tx(g2.name.en, g2.name.fr))}${g2.nick?.length ? ` · ${esc(tx('surnoms', 'nicknames'))} : <b>${esc(g2.nick.join(', '))}</b>` : ''}</span>
        <div class="eg2-badges">${g2.mode === 'cm' || g2.group === 'cm' ? '<span class="cm">CM</span>' : ''}<span class="ok" title="${esc(tx('Guide au gabarit Hardstuck', 'Hardstuck-template guide'))}">★ ${esc(tx('gabarit', 'template'))}</span></div>
      </div>
      <small class="eg2-credit">${esc(tx('Illustration', 'Image'))} : Guild Wars 2 Wiki</small>
    </div>`;
  }

  // ---- liens vers le catalogue Snow Crows (END-22)
  const scTag = (roleKey) => ROLES2[roleKey]?.sc || '';
  const buildLink = (slug, roleKey) => {
    const tag = scTag(roleKey);
    if (!slug) return tag ? `<button type="button" class="eg2-blink" data-sc="${esc(tag)}" title="${esc(tx('Builds méta pour ce rôle', 'Meta builds for this role'))}">${esc(tx('builds', 'builds'))} →</button>` : '';
    const label = slug.replace(/-/g, ' ').replace(/\b(heal|alacrity|quickness|condition|power)\b/g, (m) => ({ heal: tx('Soin', 'Heal'), alacrity: tx('alac', 'alac'), quickness: tx('quick', 'quick'), condition: tx('condi', 'condi'), power: tx('puissance', 'power') }[m]));
    return `<button type="button" class="eg2-blink" data-sc="${esc(tag)}" data-scq="${esc(slug)}" title="Snow Crows · ${esc(slug)}">${esc(label)} →</button>`;
  };

  el.innerHTML = renderGuide(g2, { lang: lang(), tx, buildLink, hero, aside, id });
  if (kind === 'raid') bindRail(el, go, wings);
  bindGuide(el);
  el.querySelectorAll('[data-sc]').forEach((a) => a.addEventListener('click', () => openBuilds(a.dataset.sc, a.dataset.scq || '')));
  el.querySelector('[data-copy-brief]')?.addEventListener('click', () => copyWithToast(nm(g2.brief), nm(g2.name)));
  if (nov && g2.legacy) el.querySelector('.egg-main')?.insertAdjacentHTML('afterbegin', `<p class="eg2-hint">${esc(tx('Guide de première génération : les schémas et les plages de PV arrivent avec la refonte (lot 2).', 'First-generation guide: diagrams and HP ranges come with the overhaul (batch 2).'))}</p>`);
  if (focus) { const target = el.querySelector(`#${CSS.escape(focus)}`); target?.scrollIntoView({ block: 'start' }); target?.classList.add('egg-flash'); }
}
function bindRail(el, go, wings) {
  el.querySelectorAll('[data-wing]').forEach((b) => b.addEventListener('click', () => {
    const w = wings.find((x) => x.id === b.dataset.wing);
    const first = w?.events.find((e) => GUIDES[e.id] && e.type === 'Boss') || w?.events[0];
    if (first) go(`guide:${first.id}`);
  }));
}

// ---------------------------------------------------------------- RENCONTRES DE RAID (END-12)
async function encountersTab(el, { ctx }, { focus } = {}) {
  el.innerHTML = loading();
  const [done, eapi, bounties, prog] = await Promise.all([encountersDone(ctx), encountersApi(ctx), ctx.bounties, ctx.progress]);
  const bset = new Set(bounties.map((x) => x.enc?.bit).filter((x) => x != null));
  const n = done ? done.size : 0;
  const qp = prog ? Math.min(10, prog.get(QUICKPLAY_ACH)?.current || (prog.get(QUICKPLAY_ACH)?.done ? 10 : 0)) : null;
  const nov = isNovice();
  el.innerHTML = `
    ${sectionHead(tx('Rencontres de raid', 'Raid encounters'), done ? `<div class="eg2-ach"><b>${esc(tx('Combats de raid hebdomadaires', 'Weekly Raid Encounters'))}</b><span class="eg2-bar v"><span style="width:${Math.round((Math.min(n, 13) / 13) * 100)}%"></span></span><small>${n} / 13</small></div>` : '')}
    <p class="eg2-hint">${esc(tx('Les anciennes « missions d’attaque » font partie des raids depuis février 2026 : même Recherche de groupe, mêmes récompenses (magnétite, Connaissance légendaire). Suivi automatique via le succès hebdomadaire.', 'Former strike missions are part of raids since February 2026: same Group Finder, same rewards (magnetite, Legendary Insight). Automatic tracking via the weekly achievement.'))}</p>
    ${has('progression') ? '' : keyGate(['progression'])}
    <div class="eg2-legend"><span><b class="bounty">★</b> ${esc(tx('prime du jour', 'daily bounty'))}</span><span><b class="cm">CM</b> ${esc(tx('mode défi disponible', 'challenge mode available'))}</span><span>${esc(tx('Case verte = API · dorée = cochée à la main', 'Green box = API · gold = checked manually'))}</span><span>${esc(tx('Surnoms : noms utilisés dans les annonces', 'Nicknames: names used in LFG'))}</span></div>
    <div class="eg2-xgrid">${EXPANSIONS.map((x) => {
      const list = ENCOUNTERS.filter((e) => e.x === x.id);
      return `<section class="eg2-xcol"><div class="eg2-xh" style="--xc:${x.col}"><b>${esc(nm(x))}</b><span>${done ? `${list.filter((e) => done.has(e.bit)).length} / ${list.length}` : list.length}</span></div>
        ${list.map((e) => { const d = !!done?.has(e.bit); return `<div class="eg2-enc ${d ? 'done' : ''} ${bset.has(e.bit) ? 'bounty' : ''} ${focus === String(e.bit) ? 'focus' : ''}" id="eg2-e-${e.bit}">
          <div class="eg2-et">${tick(`e:${e.bit}`, d, eapi.has(e.bit))}<b>${esc(nm(e))}</b></div>
          <small>${esc(tx(e.en, e.fr))} · ${esc(tx('surnoms', 'nicknames'))} : <b>${esc(e.nick.join(', '))}</b></small>
          <div class="eg2-etags">${bset.has(e.bit) ? `<span class="eg2-tag bounty">★ ${esc(tx('Prime', 'Bounty'))}</span>` : ''}${e.cm ? '<span class="eg2-tag cm">CM</span>' : ''}
            ${Object.entries(GUIDES2).filter(([, g]) => g.kind === 'strike' && g.bit === e.bit).map(([gid, g]) => `<button type="button" class="btn small" data-go="guide:${gid}">${esc(tx('Guide', 'Guide'))}${g.mode === 'cm' ? ' CM' : ''}</button>`).join('')
              || `<a class="eg2-soon" href="https://wiki.guildwars2.com/wiki/${e.wiki}" target="_blank" rel="noopener">${esc(tx('guide au prochain lot · wiki ↗', 'guide next batch · wiki ↗'))}</a>`}</div></div>`; }).join('')}
      </section>`;
    }).join('')}</div>
    <div class="eg2-qpband"><b>${esc(tx('Partie rapide', 'Quickplay'))}${qp != null ? ` · ${qp} / 10 ${esc(tx('cette semaine', 'this week'))}` : ''}</b>
      <span>${esc(nov ? tx('La file rapide vous place au hasard sur une rencontre éligible, avec des joueurs inconnus. Les primes du jour ne s’obtiennent pas en partie rapide.', 'Quickplay queues you into a random eligible encounter with strangers. Daily bounties cannot be earned in quickplay.') : tx('10 par semaine pour le succès. Primes non éligibles.', '10 per week for the achievement. Bounties not eligible.'))}</span></div>`;
  if (focus) el.querySelector(`#eg2-e-${CSS.escape(focus)}`)?.scrollIntoView({ block: 'center' });
}

// ---------------------------------------------------------------- FRACTALES (END-02, END-04)
async function dailyFractals() {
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
    items.push({ key: `f:${top.id}`, name: f.name, tiers: tiers.map((n) => ({ n, done: isDone(f.tiers[n].id) })), apiDone: isDone(top.id), icon: top.icon });
  });
  g.rec.forEach((r) => items.push({ key: `f:${r.id}`, rec: true, scale: r.scale, name: t('endgame.recN', { n: r.scale }), apiDone: isDone(r.id), icon: r.icon }));
  items.forEach((x) => { x.done = x.apiDone || manualHas(x.key); });
  return { items, done: items.filter((x) => x.done).length, tomorrow: group(tomorrow).list.map((f) => f.name), keyed: !!doneSet };
}

/** Guides de fractales triés : modes défi par niveau, normaux par nom (lot 3c). */
function fractalGuides(which) {
  return Object.entries(GUIDES2).filter(([, g]) => g.kind === 'fractal' && ((g.group === 'cm' || g.mode === 'cm') === (which === 'cm')))
    .sort((a, b) => (which === 'cm' ? (a[1].scale - b[1].scale) : nm(a[1].name).localeCompare(nm(b[1].name), 'fr')));
}
/** Guide de fractale correspondant au nom (FR ou EN) renvoyé par l'API des journalières. */
function fractalGuideByName(name) {
  const k = String(name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/\s*\((mode defi|challenge mode)\)/, '').trim();
  const hit = fractalGuides('normal').find(([, g]) => [g.name.fr, g.name.en, ...(g.nick || [])].some((n) => String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '') === k));
  return hit ? hit[0] : null;
}
/** Introduction aux fractales (END-16, base Hardstuck « Introduction to Fractals of the Mists » + wiki). */
function fractalIntro() {
  const rows = [
    [tx('Niveaux', 'Scales'), tx('100 niveaux en quatre paliers : T1 1–25, T2 26–50, T3 51–75, T4 76–100. Finir la journalière en T4 donne les coffres des quatre paliers.', '100 scales in four tiers: T1 1–25, T2 26–50, T3 51–75, T4 76–100. Finishing the T4 daily grants all four tiers’ chests.')],
    [tx('Agonie', 'Agony'), tx('Dès le niveau 20 : perte de vie par seconde et soins réduits. Visez 150 de résistance (infusions +9 dans l’équipement élevé : 18 emplacements, 162 au maximum) ; la table ci-contre donne la valeur par niveau.', 'From scale 20: health loss per second and reduced healing. Aim for 150 resistance (+9 infusions in ascended gear: 18 slots, 162 max); the table opposite gives the value per scale.')],
    [tx('Instabilités', 'Instabilities'), tx('Aucune en T1, une en T2, deux en T3, trois en T4, tirées chaque jour par fractale. Les définitions sont dans le Lexique (filtre Fractales).', 'None in T1, one in T2, two in T3, three in T4, drawn daily per fractal. Definitions are in the Glossary (Fractals filter).')],
    [tx('Singularité', 'Singularity'), tx('Avec la maîtrise, elle remplace une mise à terre par un soin de 25 % (une fois par combat) et remet les recharges à zéro quand on interagit : rechargez avant chaque boss. Elle ne sauve d’aucun coup mortel en mode défi.', 'With the mastery, it replaces a downstate with a 25% heal (once per fight) and resets cooldowns on interaction: recharge before each boss. It saves from no one-shot in challenge mode.')],
    [tx('Monnaies', 'Currencies'), tx('Reliques fractales (élevé, trèfles, augmentations), reliques immaculées (une par coffre journalier, dix de plus pour les cinq CM), cryptages et matrices pour les potions infinies.', 'Fractal Relics (ascended, clovers, augmentations), Pristine Relics (one per daily chest, ten more for the five CMs), Encryptions and Matrices for the infinite potions.')],
    [tx('Annonces LFG', 'LFG listings'), tx('« T4 + recs » = journalières T4 et recommandées ; « CMs » = les modes défi ; l’UFE (essence fractale instable) et les titres servent de preuve d’expérience pour les CM seulement — jamais les LI, qui sont un terme de raid.', '“T4 + recs” = T4 dailies and recommended; “CMs” = the challenge modes; UFE (Unstable Fractal Essence) and titles are the experience proof for CMs only — never LI, which is a raid term.')],
  ];
  return `<div class="eg2-ch"><b>${esc(tx('Introduction aux fractales', 'Introduction to fractals'))}</b><a href="https://hardstuck.gg/gw2/guides/fractals/introduction-to-fractals-of-the-mists/" target="_blank" rel="noopener">Hardstuck ↗</a></div>
    <dl class="eg2-dl">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
}

async function fractalsTab(el, { ctx }) {
  el.innerHTML = `
    ${sectionHead(tx('Fractales', 'Fractals'))}
    <div class="eg2-frgrid">
      <section class="egd-col egd-fr" id="eg-fractals">${loading()}</section>
      <div class="eg2-frside">
        <section class="egd-band" id="eg-agony">${loading()}</section>
        <section class="eg2-card" id="eg2-frcur">${loading()}</section>
        <section class="eg2-card egg-list"><h3>${esc(tx('Modes défi', 'Challenge modes'))}</h3>
          ${fractalGuides('cm').map(([gid, g]) => `<div role="button" tabindex="0" class="eg2-rb" data-go="guide:${gid}"><span>${esc(nm(g.name).replace(/\s*\((mode défi|Challenge Mode)\)\s*$/i, ''))}<small>${esc(tx('niveau', 'scale'))} ${esc(String(g.scale))} · ${esc(g.nick.join(', '))}</small></span><b class="eg2-tag cm">CM</b></div>`).join('')}</section>
        <section class="eg2-card egg-list"><h3>${esc(tx('Les 25 fractales', 'The 25 fractals'))}</h3>
          <p class="small muted" style="margin:0 0 6px">${esc(tx('Parcours au gabarit Hardstuck ; niveaux de la table de septembre 2026.', 'Hardstuck-template walkthroughs; scales from the September 2026 table.'))}</p>
          ${fractalGuides('normal').map(([gid, g]) => `<div role="button" tabindex="0" class="eg2-rb" data-go="guide:${gid}"><span>${esc(nm(g.name))}<small>${esc(tx('niveaux', 'scales'))} ${esc((g.attrs?.fractal?.scales || [g.scale]).join(', '))}</small></span></div>`).join('')}</section>
        <section class="eg2-card" id="eg2-frintro">${fractalIntro()}</section>
      </div>
    </div>`;
  const fel = el.querySelector('#eg-fractals');
  try {
    const f = await dailyFractals();
    const first = f.items.findIndex((x) => !x.done);
    const pct = f.items.length && f.done ? Math.round((f.done / f.items.length) * 100) : 0;
    fel.innerHTML = `
      <div class="egd-head">${img(ICON.fractal, 36)}<div class="egd-ht"><h2>${esc(t('endgame.fractals'))}</h2><span>${esc(t('endgame.frSub', { n: f.items.filter((x) => !x.rec).length, r: f.items.filter((x) => x.rec).length }))}</span></div>
        <div class="egd-ring" style="--p:${pct}"><span>${f.done ?? 0}/${f.items.length}</span></div></div>
      ${f.keyed ? '' : `<div class="egd-note">${keyGate(['progression'])}</div>`}
      <div class="egd-rows">${f.items.map((x, i) => `<div class="egd-row ${x.done ? 'done' : ''} ${i === first ? 'hi' : ''}">${tick(x.key, x.done, x.apiDone)}${img(x.icon, 24)}
        <span class="egd-rt"><b>${esc(x.name)}</b><small>${x.tiers ? x.tiers.map((tt) => `<span class="egd-chip ${tt.done ? 'on' : ''}">T${tt.n}</span>`).join('') : esc(t('endgame.rec'))}</small></span>
        ${fractalGuideByName(x.name) ? `<button type="button" class="btn tiny" data-go="guide:${fractalGuideByName(x.name)}">${esc(tx('Guide', 'Guide'))}</button>` : ''}
        ${i === first ? `<span class="egd-tag">${esc(t('endgame.todo'))}</span>` : ''}</div>`).join('')}</div>
      <div class="egd-foot"><span class="egd-sp"></span><small>${f.tomorrow.length ? `${esc(t('endgame.tomorrow'))} : ${f.tomorrow.map(esc).join(' · ')}` : ''}</small></div>`;
  } catch (e) { fel.innerHTML = errorBox(e); }
  agony(el.querySelector('#eg-agony'));
  const [cur, w] = await Promise.all([ctx.cur, ctx.wallet]);
  el.querySelector('#eg2-frcur').innerHTML = `<div class="eg2-ch"><b>${esc(tx('Monnaies des fractales', 'Fractal currencies'))}</b><span></span></div>
    <div class="eg2-coins">${[CUR.relics, CUR.pristine, CUR.essence].map((id) => { const c = cur.get(id); return c ? `<span class="eg2-coin">${img(c.icon, 22)}<span><b>${w ? fmtNumber(w.get(id) || 0) : '—'}</b><small>${esc(c.name)}</small></span></span>` : ''; }).join('')}</div>`;
}

// ---------------------------------------------------------------- END-04 résistance à l'agonie + EVO-04 calculateur
async function agony(el) {
  const head = (extra = '') => `<div class="egd-bh">${img(ICON.fractal, 30)}<div><h3>${esc(t('endgame.agony'))}</h3><small>${extra}</small></div></div>`;
  const gate = keyGate(['characters', 'builds']);
  const mist = MIST_ATTUNEMENT.includes(Number(state.get('mistAttune'))) ? Number(state.get('mistAttune')) : 0;
  const tableOpen = !!state.get('agonyTable');
  const table = (marks = []) => `<details class="agy-table" ${tableOpen ? 'open' : ''}><summary>${esc(tx('Table de référence : AR recommandée par niveau de fractale', 'Reference table: recommended AR per fractal scale'))}</summary>
    <p class="small muted">${esc(tx('Plus petite AR qui ramène l’agonie à 1 % de santé par seconde (Guild Wars 2 Wiki). Pas d’agonie sous le niveau 20 ; écart connu du jeu : ±1 AR.', 'Lowest AR that brings agony down to 1% health per second (Guild Wars 2 Wiki). No agony below scale 20; known in-game deviation: ±1 AR.'))}</p>
    <div class="agy-tiers">${[1, 2, 3, 4].map((tier) => `<div><b>T${tier} · ${tier * 25 - 24}–${tier * 25}</b><div class="agy-grid">${AGONY_TABLE.filter((r) => r.tier === tier && r.scale >= AGONY_START).map((r) => `<span class="${marks.includes(r.scale) ? 'on' : ''}"><i>${r.scale}</i>${r.ar}</span>`).join('') || `<small class="muted">${esc(tx('Pas d’agonie', 'No agony'))}</small>`}</div></div>`).join('')}</div></details>`;
  const mistSel = `<label class="agy-mist" title="${esc(tx('Bonus de compte valable en fractales ; l’API ne le fournit pas : indiquez votre rang.', 'Account bonus active in fractals; not provided by the API: pick your rank.'))}">${esc(tx('Harmonisation des Brumes', 'Mist Attunement'))}
    <select class="input" id="eg-mist">${MIST_ATTUNEMENT.map((v, i) => `<option value="${v}" ${v === mist ? 'selected' : ''}>${i ? `${tx('rang', 'rank')} ${i} (+${v})` : tx('aucune', 'none')}</option>`).join('')}</select></label>`;
  const wire = () => {
    el.querySelector('#eg-mist')?.addEventListener('change', (e) => { state.set('mistAttune', Number(e.target.value) || 0); agony(el); });
    el.querySelector('.agy-table')?.addEventListener('toggle', (e) => state.set('agonyTable', e.target.open));
  };
  if (gate) { el.innerHTML = `${head()}${gate}${table()}`; wire(); return; }
  try {
    const chars = await characters();
    const infusionIds = [];
    chars.forEach((c) => (c.equipment || []).forEach((eq) => (eq.infusions || []).forEach((id) => infusionIds.push(id))));
    const infos = await api.items(infusionIds);
    const arOf = (id) => (infos.get(id)?.details?.infix_upgrade?.attributes || [])
      .filter((a) => a.attribute === 'AgonyResistance').reduce((s2, a) => s2 + a.modifier, 0);
    const rows = chars.map((c) => {
      const eq = (c.equipment || []).filter((e) => (e.location ? e.location.startsWith('Equipped') : true) && !/Aquatic/.test(e.slot || ''));
      const gear = eq.reduce((s2, e) => s2 + (e.infusions || []).reduce((a, id) => a + arOf(id), 0), 0);
      const ar = gear + mist;
      return { name: c.name, prof: c.profession, gear, ar, r: reach(ar) };
    }).filter((r) => r.gear > 0).sort((x, y) => y.ar - x.ar);
    const ready = rows.filter((r) => r.r.max >= 100).length;
    el.innerHTML = `
      ${head(`${esc(t('endgame.ready', { n: ready, total: rows.length }))} ${esc(tx('(niveau 100 : 150 AR)', '(scale 100: 150 AR)'))} · ${mistSel}`)}
      <div class="agy-list">${rows.map((x) => {
        const cls = x.r.max >= 100 ? 'ok' : x.r.max >= 76 ? 'near' : 'low';
        const tier = x.r.max >= AGONY_START ? `T${Math.ceil(x.r.max / 25)}` : '';
        return `<div class="agy-row ${cls}">
          <div class="agy-who"><b>${esc(x.name)}</b><small>${esc(t(`prof.${x.prof}`, {}, x.prof))} · ${x.ar} AR${mist ? ` <i>(${x.gear} + ${mist})</i>` : ''}</small></div>
          <div class="agy-max"><span>${esc(tx('jusqu’au niveau', 'up to scale'))}</span><b>${x.r.max >= AGONY_START ? x.r.max : `< ${AGONY_START}`}</b>${tier ? `<em>${tier}</em>` : ''}</div>
          <div class="agy-next">${x.r.next ? `<b>+${x.r.next.missing} AR</b> ${esc(tx('pour le niveau', 'for scale'))} ${x.r.next.scale}${x.r.edge ? ` <i title="${esc(tx('Le jeu arrondit parfois : à 1 AR près, le niveau suivant peut déjà passer.', 'The game sometimes rounds: within 1 AR, the next scale may already work.'))}">±1</i>` : ''}<small>${x.r.to100 ? `+${x.r.to100} AR ${esc(tx('pour le niveau 100', 'for scale 100'))}` : ''}</small>` : `<b class="ok">✓ ${esc(tx('Tous les niveaux', 'All scales'))}</b>`}</div>
          <span class="egd-bar"><span style="width:${Math.min(100, Math.round((x.ar / 150) * 100))}%"></span></span>
        </div>`;
      }).join('') || `<span class="muted small">${esc(t('endgame.noAr'))}</span>`}</div>
      ${table(rows.map((x) => x.r.max))}`;
    wire();
  } catch (e) {
    el.innerHTML = `${head()}${errorBox(e)}${table()}`; wire();
  }
}

// ---------------------------------------------------------------- LEXIQUE + DÉCODEUR (END-13, END-17)
/** Dictionnaire du décodeur : termes du lexique + ailes, surnoms de boss/rencontres, rôles abrégés. */
let DICT = null;
function decoderDict() {
  if (DICT && DICT.lang === lang()) return DICT;
  const d = new Map();
  const colOf = (cat) => LEX_CATS.find((c) => c.id === cat)?.col || '#999';
  const put = (k, v) => { const key = norm(k); if (key && !d.has(key)) d.set(key, v); };
  // v0.71 — lexique par contenu : terme + variantes ; les entrées « raids » passent avant « donjons » (CM = mode défi par défaut)
  const order = { general: 0, roles: 1, raids: 2, strikes: 3, fractals: 4, dungeons: 5 };
  [...LEXICON2].sort((a, b) => order[a.cat] - order[b.cat]).forEach((e) => {
    const v = { th: e.cat, col: colOf(e.cat), d: nm(e.meaning), go: e.go, term: e.term };
    put(e.term, v); e.variants.forEach((x) => put(x, v));
  });
  Object.values(WINGS).forEach((w) => { put(`wing${w.n}`, { th: 'raids', col: colOf('raids'), d: `${tx('Aile', 'Wing')} ${w.n} : ${nm(w)}` }); });
  DICT = d; DICT.lang = lang();
  return d;
}
/** END-28 : une annonce qui mélange KP / LI (raids) et UFE (fractales) est signalée. */
export function mixWarning(toks) {
  const has = (re) => toks.some((x) => re.test(norm(x.w)));
  const raidProof = has(/^(kp|li|ld|killproof|kill proof)$/) || toks.some((x) => /^\d+\s*l[id]$/i.test(x.w));
  const fracProof = has(/^ufe$/) || toks.some((x) => /^\d+\s*ufe$/i.test(x.w));
  const fractal = has(/^(t[1-4]|t4s|ar|recs|dailies|cms?|9[89]|100|instas)$/) && !has(/^w[1-8]$/);
  const raid = has(/^(w[1-8]|li|ld|lcm)$/) || toks.some((x) => x.th === 'raids' || x.th === 'strikes');
  if (raidProof && fracProof) return tx('Cette annonce mélange KP / LI (preuve de raid) et UFE (preuve de fractale) : l’un des deux est hors sujet.', 'This ad mixes KP / LI (raid proof) and UFE (fractal proof): one of them is off-topic.');
  if (fracProof && raid && !fractal) return tx('UFE est une preuve de fractale : en raid on demande des KP (LI, LD, titres).', 'UFE is a fractal proof: raids ask for KP (LI, LD, titles).');
  if (raidProof && fractal && !raid) return tx('KP / LI est une preuve de raid : en fractale on demande des UFE ou un titre de CM.', 'KP / LI is a raid proof: fractals ask for UFE or a CM title.');
  return '';
}
/** Découpe une annonce et associe chaque morceau à une définition. */
export function decode(text) {
  const d = decoderDict();
  const raw = String(text || '').split(/(\s+|,|;|\/|\+|\(|\)|\|)/).filter((w) => w && w.trim() && !/^[,;/+()|]$/.test(w));
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const w = raw[i];
    const nw = norm(w);
    const liM = /^(\d+)\s*li$/i.exec(w) || (/^\d+$/.test(w) && /^li$/i.test(raw[i + 1] || '') ? [0, w] : null);
    if (liM) {
      const n = +liM[1];
      const joined = /^\d+$/.test(w) ? `${w} ${raw[++i]}` : w;
      out.push({ w: joined, th: 'general', col: LEX_CATS[0].col, d: tx(`Au moins ${n} Connaissances légendaires (preuve d’expérience de raid).`, `At least ${n} Legendary Insights (raid experience proof).`) });
      continue;
    }
    const xm = /^x(\d)$/i.exec(w);
    if (xm) { out.push({ w, th: 'general', col: LEX_CATS[0].col, d: tx(`${xm[1]} places de ce rôle`, `${xm[1]} spots for this role`) }); continue; }
    const range = /^w(\d)-w?(\d)$/i.exec(w);
    if (range) { out.push({ w, th: 'raids', col: LEX_CATS[2].col, d: tx(`Ailes ${range[1]} à ${range[2]}`, `Wings ${range[1]} to ${range[2]}`) }); continue; }
    const ufe = /^(\d+)\s*ufe$/i.exec(w) || (/^\d+$/.test(w) && /^ufe$/i.test(raw[i + 1] || '') ? [0, w] : null);
    if (ufe) { const joined = /^\d+$/.test(w) ? `${w} ${raw[++i]}` : w; out.push({ w: joined, th: 'fractals', col: LEX_CATS[4].col, d: tx(`Au moins ${ufe[1]} essences de fractale instables (preuve d’expérience de fractale).`, `At least ${ufe[1]} Unstable Fractal Essences (fractal experience proof).`) }); continue; }
    const ar = /^(\d+)\s*ar$/i.exec(w) || (/^\d+$/.test(w) && /^ar$/i.test(raw[i + 1] || '') ? [0, w] : null);
    if (ar) { const joined = /^\d+$/.test(w) ? `${w} ${raw[++i]}` : w; out.push({ w: joined, th: 'fractals', col: LEX_CATS[4].col, d: tx(`${ar[1]} de résistance à l’agonie demandés.`, `${ar[1]} agony resistance required.`) }); continue; }
    const two = raw[i + 1] ? d.get(norm(`${w} ${raw[i + 1]}`)) : null;
    if (two) { out.push({ w: `${w} ${raw[i + 1]}`, ...two }); i++; continue; }
    const hit = d.get(nw);
    out.push(hit ? { w, ...hit } : { w });
  }
  return out;
}
function plainText(toks) {
  const known = toks.filter((x) => x.d);
  if (!known.length) return tx('Aucun terme reconnu : essayez un exemple.', 'No known term: try an example.');
  return known.map((x) => `${x.w} = ${x.d.split(' — ').pop().split(/[.;(]/)[0].trim()}`).join(' · ');
}

// ---------------------------------------------------------------- LEXIQUE v2 (END-27 à END-30) + DÉCODEUR (END-17, END-28)
function lexiconTab(el, { go }, { focus } = {}) {
  const [fCat, fTerm] = String(focus || '').split(':');
  let cat = LEX_CATS.some((c) => c.id === fCat) ? fCat : (state.get('egLexCat2') || 'all');
  let q = fTerm || '';
  let ad = state.get('egLfgDraft') || LFG_SAMPLES2[0];
  const count = (c) => LEXICON2.filter((e) => c === 'all' || e.cat === c).length;
  el.innerHTML = `
    ${sectionHead(tx('Lexique et décodeur', 'Glossary and decoder'))}
    <section class="eg2-dec">
      <div class="eg2-dh"><b>${esc(tx('Décodeur d’annonce LFG', 'LFG ad decoder'))}</b><small>${esc(tx('Collez une annonce de la Recherche de groupe · exemples :', 'Paste an ad from the Group Finder · examples:'))}</small>
        ${LFG_SAMPLES2.map((x, i) => `<button type="button" class="eg2-ex" data-ex="${i}" title="${esc(x)}">${i + 1}</button>`).join('')}</div>
      <input class="input eg2-din" id="eg2-ad" spellcheck="false" value="${esc(ad)}">
      <div class="eg2-toks" id="eg2-toks"></div>
      <div class="eg2-mix" id="eg2-mix" hidden></div>
      <div class="eg2-known" id="eg2-known"></div>
      <div class="eg2-plain" id="eg2-plain"></div>
    </section>
    <div class="eg2-cats" id="eg2-cats" role="tablist">${[{ id: 'all', fr: 'Tout', en: 'All' }, ...LEX_CATS].map((c) => `<button type="button" role="tab" data-cat="${c.id}" class="${c.id === cat ? 'on' : ''}" style="${c.col ? `--tc:${c.col}` : ''}">${esc(nm(c))} <small>${count(c.id)}</small></button>`).join('')}</div>
    <div class="row" style="gap:8px;margin:10px 0"><input class="input" id="eg2-lq" placeholder="${esc(tx('Rechercher un terme, une variante, une définition…', 'Search a term, a variant, a meaning…'))}" value="${esc(q)}" style="flex:1"><span class="small muted" id="eg2-ln"></span></div>
    <p class="eg2-hint">${esc(tx('Règle : KP, LI et LD sont des preuves de raid et de rencontre CM ; UFE est une preuve de fractale. Les abréviations à plusieurs sens (CM, SS, HT) ont une entrée par sens.', 'Rule: KP, LI and LD are raid and CM-encounter proofs; UFE is a fractal proof. Abbreviations with several meanings (CM, SS, HT) have one entry per meaning.'))}</p>
    <div class="eg2-terms" id="eg2-terms"></div>`;
  const $ = (s) => el.querySelector(s);
  const drawDec = () => {
    const toks = decode(ad);
    $('#eg2-toks').innerHTML = toks.map((x) => `<span class="${x.d ? 'k' : ''}" style="${x.col ? `--kc:${x.col}` : ''}" title="${esc(x.d || '')}">${esc(x.w)}</span>`).join('');
    const seen = new Set();
    $('#eg2-known').innerHTML = toks.filter((x) => x.d && !seen.has(norm(x.w)) && seen.add(norm(x.w))).map((x) => `<div style="--kc:${x.col}"><b>${esc(x.w)}</b><span>${esc(x.d)}${x.go ? ` <a href="#" data-go="${esc(x.go)}">→</a>` : ''}</span></div>`).join('');
    $('#eg2-plain').innerHTML = `<b>${esc(tx('En clair', 'In plain words'))} :</b> ${esc(plainText(toks))}`;
    const warn = mixWarning(toks);
    $('#eg2-mix').hidden = !warn; $('#eg2-mix').textContent = warn ? `⚠ ${warn}` : '';
  };
  const drawTerms = () => {
    el.querySelectorAll('#eg2-cats [data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === cat));
    const nq = norm(q);
    // END-28 / END-30 : une requête courte (sigle) ne cherche que dans le terme et ses variantes ; une requête longue aussi dans la définition
    const hit = (e) => (nq.length <= 3 ? [e.term, ...e.variants].some((x) => norm(x).split(/[\s.]+/).some((w) => w === nq || w.startsWith(nq))) : norm(`${e.term} ${e.variants.join(' ')} ${nm(e.meaning)}`).includes(nq));
    const list = LEXICON2.filter((e) => (cat === 'all' || e.cat === cat) && (!nq || hit(e)))
      .sort((a, b) => (norm(a.term) === nq ? -1 : norm(b.term) === nq ? 1 : 0) || a.term.localeCompare(b.term, undefined, { sensitivity: 'base' }));
    $('#eg2-ln').textContent = `${list.length}`;
    $('#eg2-terms').innerHTML = list.map((e) => { const c = LEX_CATS.find((x) => x.id === e.cat); return `<div class="eg2-term ${norm(e.term) === norm(fTerm) ? 'focus' : ''}" style="--tc:${c?.col}">
      <div><b>${esc(e.term)}</b>${e.variants.length ? `<small>${esc(e.variants.join(' · '))}</small>` : ''}<i class="eg2-tcat">${esc(nm(c))}</i></div>
      <span>${esc(nm(e.meaning))}</span>${e.example ? `<em>${esc(tx('Ex.', 'E.g.'))} : ${esc(e.example)}</em>` : ''}${e.go ? `<a href="#" class="eg2-tgo" data-go="${esc(e.go)}">${esc(tx('Ouvrir', 'Open'))} →</a>` : ''}</div>`; }).join('')
      || `<div class="notice">${esc(tx('Aucun terme.', 'No term.'))}</div>`;
  };
  $('#eg2-ad').addEventListener('input', (e) => { ad = e.target.value; state.set('egLfgDraft', ad); drawDec(); });
  el.querySelectorAll('[data-ex]').forEach((b) => b.addEventListener('click', () => { ad = LFG_SAMPLES2[+b.dataset.ex]; $('#eg2-ad').value = ad; state.set('egLfgDraft', ad); drawDec(); }));
  $('#eg2-cats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; state.set('egLexCat2', cat); drawTerms(); });
  $('#eg2-lq').addEventListener('input', (e) => { q = e.target.value; drawTerms(); });
  drawDec(); drawTerms();
  if (fTerm) el.querySelector('.eg2-term.focus')?.scrollIntoView({ block: 'center' });
}

// ---------------------------------------------------------------- PRÉPARATION (END-26 rôles et composition, END-28 KP / UFE, END-15)
function prepTab(el, { go }, { focus } = {}) {
  const roleRow = (k) => { const r = ROLES2[k]; return `<tr><td style="--rc:${r.col}"><b>${esc(nm(r))}</b></td><td><small>${esc(r.abbr.slice(0, 5).join(', '))}</small></td><td>${esc(nm(r.def))}</td><td class="num">${esc(nm(r.per5))}</td>
    <td>${r.sc ? `<button type="button" class="eg2-blink" data-sc="${esc(r.sc)}">${esc(tx('builds', 'builds'))} →</button>` : ''}</td></tr>`; };
  const compBox = (c) => `<div class="egp-comp"><b>${esc(nm(c.name))}</b><div class="egp-slots">${c.slots.map(([k, n]) => `<span style="--rc:${ROLES2[k].col}">${n}× ${esc(nm(ROLES2[k]))}</span>`).join('')}</div><p>${esc(nm(c.per))}</p></div>`;
  el.innerHTML = `
    ${sectionHead(tx('Préparation', 'Preparation'))}
    <section class="eg2-card" id="egp-roles">
      <h3>${esc(tx('Rôles et composition', 'Roles and composition'))}</h3>
      <p class="eg2-hint">${esc(tx('Le vocabulaire des annonces de groupe, utilisé tel quel dans les guides, le lexique et le décodeur. La plupart des avantages touchent 5 cibles : une escouade de 10 est donc deux sous-groupes de 5, chacun avec son soigneur et son Boon DPS (la « soft-trinité » DPS / avantages / soins).', 'The vocabulary of group ads, used as is in the guides, glossary and decoder. Most boons reach 5 targets: a squad of 10 is therefore two subgroups of 5, each with its healer and its Boon DPS (the DPS / boons / heals “soft trinity”).'))}</p>
      <div class="egp-tablewrap"><table class="data egp-roles"><thead><tr><th>${esc(tx('Rôle', 'Role'))}</th><th>${esc(tx('Abréviations LFG', 'LFG abbreviations'))}</th><th>${esc(tx('Définition', 'Definition'))}</th><th>${esc(tx('Par sous-groupe de 5', 'Per subgroup of 5'))}</th><th></th></tr></thead>
        <tbody>${['heal', 'healAlac', 'healQuick', 'qdps', 'adps', 'dps', 'pdps', 'cdps', 'offheal'].map(roleRow).join('')}
        <tr class="egp-grp"><td colspan="5">${esc(tx('Rôles propres au boss — attribués à un joueur en plus de son rôle de base, décrits dans chaque guide', 'Boss-specific roles — given to a player on top of their core role, described in each guide'))}</td></tr>
        ${['tank', 'kite', 'pusher', 'special'].map(roleRow).join('')}</tbody></table></div>
      <h4>${esc(tx('Compositions standard', 'Standard compositions'))}</h4>
      <div class="egp-comps">${COMPOSITIONS.map(compBox).join('')}</div>
      <h4>${esc(tx('Lire une annonce', 'Reading an ad'))}</h4>
      <div class="egp-ads">${ROLE_AD_EXAMPLES.map((x) => `<div><code>${esc(x.ad)}</code><span>${esc(lang() === 'en' ? x.en : x.fr)}</span></div>`).join('')}</div>
      <p class="small muted">${esc(tx('Pour toute autre annonce : collez-la dans le décodeur du Lexique.', 'For any other ad: paste it into the Glossary decoder.'))} <a href="#" data-go="lexicon">${esc(tx('Ouvrir le lexique', 'Open the glossary'))} →</a></p>
    </section>
    <div class="eg2-frgrid">
      <section class="eg2-card" id="egp-kp">
        <h3>${esc(tx('Preuves d’expérience : KP ou UFE ?', 'Experience proofs: KP or UFE?'))}</h3>
        <div class="egp-kp"><div><b>KP · LI · LD</b><span>${esc(tx('Raids et rencontres en mode défi : Connaissances légendaires (LI), Divinations légendaires (LD), titres, succès CM, ou un lien kp.me. Un groupe « 50 LI » veut une expérience de base ; « 250 LI » un joueur rodé.', 'Raids and challenge-mode encounters: Legendary Insights (LI), Legendary Divinations (LD), titles, CM achievements, or a kp.me link. A “50 LI” group wants basic experience; “250 LI” a seasoned player.'))}</span></div>
          <div><b>UFE</b><span>${esc(tx('Fractales uniquement : essences de fractale instables, titres de CM (Défieur du doute, Fractal God). Demander des LI en fractale ou des UFE en raid n’a pas de sens : le décodeur le signale.', 'Fractals only: Unstable Fractal Essences, CM titles (Defier of Doubt, Fractal God). Asking for LI in fractals or UFE in raids makes no sense: the decoder flags it.'))}</span></div></div>
        ${has('wallet') ? `<div id="egp-mykp" class="small muted">${loading()}</div>` : `<p class="small muted">${esc(tx('Avec une clé API (permission « wallet »), vos LI, LD et UFE s’affichent ici.', 'With an API key (“wallet” permission), your LI, LD and UFE show here.'))}</p>`}
      </section>
      <section class="eg2-card" id="egp-check">
        <h3>${esc(tx('Checklist d’avant-sortie', 'Pre-run checklist'))}</h3>
        <ul class="egp-check">${[
    tx('Build à jour (Snow Crows) et équipement complet, infusions pour les fractales', 'Up-to-date build (Snow Crows) and full gear, infusions for fractals'),
    tx('Nourriture, affûtage et potions dans l’inventaire', 'Food, utility and potions in the inventory'),
    tx('Guide de la rencontre relu : mécaniques de base et rôles propres au boss', 'Encounter guide reread: core mechanics and boss-specific roles'),
    tx('Vocal installé et testé si le groupe l’utilise', 'Voice chat installed and tested if the group uses it'),
    tx('Preuve d’expérience prête à pinger (titre, LI / LD, UFE)', 'Experience proof ready to ping (title, LI / LD, UFE)'),
    tx('Pour les fractales : résistance à l’agonie suffisante pour le niveau visé (voir l’onglet Fractales)', 'For fractals: enough agony resistance for the target scale (see the Fractals tab)'),
  ].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <a href="#" data-go="fractals">${esc(tx('Calcul d’agonie et fractales du jour', 'Agony calculator and daily fractals'))} →</a>
      </section>
    </div>`;
  el.querySelectorAll('[data-sc]').forEach((a) => a.addEventListener('click', () => openBuilds(a.dataset.sc)));
  if (has('wallet')) {
    api.account('/v2/account/wallet', { lang: false }).then((w) => {
      const v = (id) => w.find((x) => x.id === id)?.value || 0;
      const box = el.querySelector('#egp-mykp'); if (!box) return;
      box.innerHTML = `${esc(tx('Votre compte', 'Your account'))} : <b>${fmtNumber(v(70), lang())}</b> LI · <b>${fmtNumber(v(73), lang())}</b> LD · <b>${fmtNumber(v(59), lang())}</b> UFE`;
    }).catch(() => { const box = el.querySelector('#egp-mykp'); if (box) box.textContent = ''; });
  }
  if (focus) el.querySelector(`#egp-${CSS.escape(focus)}`)?.scrollIntoView({ block: 'start' });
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
