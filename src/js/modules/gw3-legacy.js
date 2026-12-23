// Guild Wars 3 — « Mon héritage » : le Panthéon (Hall of Monuments) étendu, ouvert dans Guild Wars 2 le
// 8 décembre 2026 pour gagner des récompenses de Guild Wars 3, d'abord, puis ce que représente le compte GW2 du joueur.
// Le suivi des paliers est lu en direct dans l'API officielle (gw3/pantheon-track.js).

import * as api from '../api.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtDate, fmtNumber } from '../util.js';
import { keyGate, loading } from '../ui.js';
import { has, onSession } from '../session.js';
import { inGame } from '../native.js';
import { HOM_ACHIEVEMENTS, GWAMM_ACHIEVEMENT } from '../gw1/hom.js';
import { PSRC } from '../gw3/pantheon.js';
import { loadHom, homHtml } from '../gw3/pantheon-track.js';

const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const EXT = [['GuildWars2', 'Guild Wars 2'], ['HeartOfThorns', 'Heart of Thorns'], ['PathOfFire', 'Path of Fire'], ['EndOfDragons', 'End of Dragons'],
  ['SecretsOfTheObscure', 'Secrets of the Obscure'], ['JanthirWilds', 'Janthir Wilds'], ['VisionsOfEternity', 'Visions of Eternity']];
const TIERS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

export async function mount(root) {
  let alive = true;
  const $ = (s) => root.querySelector(s);

  function frame(inner) {
    root.innerHTML = `
      <section class="card gw3t" id="l-track">${loading(tx('Chargement du Panthéon…', 'Loading the Hall of Monuments…'))}</section>
      <div id="l-body">${inner}</div>
      <section class="card gw3l-hero">
        <div class="gw3l-hero-txt">
          <span class="eyebrow">${esc(tx('Panthéon · de Guild Wars 2 à Guild Wars 3', 'Hall of Monuments · from Guild Wars 2 to Guild Wars 3'))}</span>
          <h2>${esc(tx('Le Panthéon est ouvert', 'The Hall of Monuments is open'))} <span class="gw3p-count">${esc(tx('Depuis le 8 décembre 2026', 'Since December 8, 2026'))}</span></h2>
          <p>${esc(tx('Depuis la mise à jour du 8 décembre 2026, Guild Wars 2 a un Panthéon étendu : en remplissant des objectifs dans GW2, tu commences à gagner des récompenses pour Guild Wars 3. ArenaNet l’enrichira époque par époque pendant près d’un an. Tes paliers débloqués, catégorie par catégorie, sont en haut de cette page.',
    'Since the December 8, 2026 update, Guild Wars 2 has an expanded Hall of Monuments: by completing objectives in GW2 you start earning rewards for Guild Wars 3. ArenaNet will extend it era by era for nearly a year. Your unlocked tiers, category by category, are at the top of this page.'))}</p>
          <div class="row" style="gap:10px;flex-wrap:wrap">
            ${inGame ? '' : `<a class="btn" href="${esc(PSRC.roadmap.url)}" target="_blank" rel="noopener">${esc(tx('Lire l’annonce officielle', 'Read the official announcement'))} ↗</a>`}
            <a class="btn" href="#/gw3-known">${esc(tx('Voir le registre « Héritage »', 'See the “Legacy” register'))}</a>
          </div>
        </div>
      </section>
      <section class="card gw3l-recall">
        <h3>${esc(tx('Le précédent : Guild Wars → Guild Wars 2', 'The precedent: Guild Wars → Guild Wars 2'))} <span class="gw1-status">${esc(t('gw3.recall'))}</span></h3>
        <p>${esc(tx('En 2012, le Panthéon des Hauts Faits reliait déjà un compte Guild Wars à Guild Wars 2 : 50 points à gagner dans cinq monuments (Vaillance, Dévotion, Honneur, Camaraderie, Résilience), échangés contre des titres, des apparences d’armes et d’armures, des miniatures et des familiers. L’onglet Guild Wars 1 de l’application calcule déjà ces points.',
    'In 2012 the Hall of Monuments already linked a Guild Wars account to Guild Wars 2: 50 points to earn across five monuments (Valor, Devotion, Honor, Fellowship, Resilience), traded for titles, weapon and armour skins, miniatures and pets. The Guild Wars 1 tab of the app already computes those points.'))}</p>
        <a class="btn" href="#/gw1-hom">${esc(tx('Ouvrir le Panthéon GW1', 'Open the GW1 Hall of Monuments'))}</a>
      </section>`;
  }

  async function render() {
    const gate = keyGate(['account']);
    if (gate) {
      frame(`<div class="card">${gate}<p class="small muted" style="margin:8px 0 0">${esc(tx('Avec une clé API GW2, la page suit tes paliers du Panthéon et montre l’ancienneté, les extensions, les maîtrises, l’armurerie légendaire et le Panthéon GW1 de ton compte. Rien n’est envoyé ailleurs.', 'With a GW2 API key the page tracks your Hall of Monuments tiers and shows your account’s age, expansions, masteries, legendary armory and GW1 Hall of Monuments. Nothing is sent anywhere else.'))}</p></div>`);
      return;
    }
    frame(loading());
    let acc;
    try { acc = await api.account('/v2/account', { lang: false }); } catch (e) { if (alive) $('#l-body').innerHTML = `<div class="notice warn">${esc(e.message)}</div>`; return; }
    const q = (path, perm, opt = {}) => (has(perm) ? api.account(path, { lang: false, ...opt }).catch(() => null) : Promise.resolve(null));
    const [mastery, armory, titles, mounts, chars, ach, skins, minis] = await Promise.all([
      q('/v2/account/mastery/points', 'progression'), q('/v2/account/legendaryarmory', 'unlocks'), q('/v2/account/titles', 'unlocks'),
      q('/v2/account/mounts/types', 'unlocks'), q('/v2/characters', 'characters', { params: { ids: 'all' } }), q('/v2/account/achievements', 'progression'),
      q('/v2/account/skins', 'unlocks'), q('/v2/account/minis', 'unlocks'),
    ]);
    if (!alive) return;
    const lang = getLang();


    const created = acc.created ? new Date(acc.created) : null;
    const years = created ? Math.floor((Date.now() - created) / (365.25 * 86400000)) : 0;
    const hours = Math.round((acc.age || 0) / 3600);
    const own = new Set(acc.access || []);
    const exts = EXT.filter(([k]) => own.has(k));
    const mp = mastery ? mastery.totals.reduce((a, r) => a + (r.spent || 0), 0) : null;
    const mpMax = mastery ? mastery.totals.reduce((a, r) => a + (r.earned || 0), 0) : null;
    const legend = armory ? armory.reduce((a, r) => a + (r.count || 0), 0) : null;
    let hom = null, gwamm = false;
    if (ach) {
      const by = new Map(ach.map((p) => [p.id, p]));
      hom = 0;
      TIERS.forEach((n) => { const p = by.get(HOM_ACHIEVEMENTS[n]); if (p) hom = Math.max(hom, p.done ? Math.max(n, p.current || 0) : (p.current || 0)); });
      gwamm = !!by.get(GWAMM_ACHIEVEMENT)?.done;
    }
    const oldest = chars ? [...chars].sort((a, b) => b.age - a.age)[0]?.name || '—' : '—';
    const na = (perm) => `<span class="muted small" title="${esc(tx(`Permission « ${perm} » absente de la clé`, `“${perm}” permission missing from the key`))}">—</span>`;
    const card = (ico, label, value, sub = '', cls = '') => `<article class="card gw3l-mon ${cls}"><span class="gw3l-ico">${ico}</span><div><span class="eyebrow">${esc(label)}</span><b>${value}</b>${sub ? `<small>${sub}</small>` : ''}</div></article>`;
    if (!alive) return;
    $('#l-body').innerHTML = `
      <div class="gw3l-top"><h3>${esc(acc.name)}</h3><span class="muted">${esc(tx('Compte créé le', 'Account created'))} ${esc(fmtDate(acc.created, lang))}</span></div>
      <div class="gw3l-grid">
        ${card('🕰️', tx('Ancienneté', 'Seniority'), `${years} ${tx(years > 1 ? 'ans' : 'an', years > 1 ? 'years' : 'year')}`, tx(`depuis ${created ? created.getFullYear() : '?'}`, `since ${created ? created.getFullYear() : '?'}`), 'hot')}
        ${card('⏳', tx('Temps de jeu', 'Time played'), `${fmtNumber(hours, lang)} h`, tx(`soit ${Math.round(hours / 24)} jours`, `that is ${Math.round(hours / 24)} days`))}
        ${card('📜', tx('Extensions', 'Expansions'), `${exts.length} / ${EXT.length}`, esc(exts.map(([, n]) => n).join(' · ') || (own.has('PlayForFree') ? tx('Compte gratuit', 'Free account') : '—')))}
        ${card('🧝', tx('Personnages', 'Characters'), chars ? String(chars.length) : na('characters'), chars ? esc(tx(`le plus ancien : ${oldest}`, `oldest: ${oldest}`)) : '')}
        ${card('✦', tx('Points de maîtrise', 'Mastery points'), mp !== null ? `${fmtNumber(mp, lang)}` : na('progression'), mp !== null ? esc(tx(`dépensés sur ${fmtNumber(mpMax, lang)} gagnés`, `spent out of ${fmtNumber(mpMax, lang)} earned`)) : '')}
        ${card('🏺', tx('Armurerie légendaire', 'Legendary armory'), legend !== null ? String(legend) : na('unlocks'), legend !== null ? esc(tx(`${armory.length} objets légendaires distincts`, `${armory.length} distinct legendary items`)) : '')}
        ${card('🏷️', tx('Titres', 'Titles'), titles ? String(titles.length) : na('unlocks'))}
        ${card('🐎', tx('Montures', 'Mounts'), mounts ? `${mounts.length}` : na('unlocks'), mounts ? esc(mounts.map((m) => m.replace(/^\w/, (c) => c.toUpperCase())).join(' · ')) : '')}
        ${card('👗', tx('Apparences', 'Skins'), skins ? fmtNumber(skins.length, lang) : na('unlocks'), minis ? esc(tx(`et ${minis.length} miniatures`, `and ${minis.length} miniatures`)) : '')}
        ${card('🏛️', tx('Panthéon GW1', 'GW1 Hall of Monuments'), hom !== null ? `${hom} / 50` : na('progression'), hom !== null ? (gwamm ? 'God Walking Amongst Mere Mortals' : esc(tx('points déjà transférés de Guild Wars', 'points already carried over from Guild Wars'))) : '', hom ? 'hot' : '')}
        ${card('⚔️', tx('McM · Fractales', 'WvW · Fractals'), `${tx('rang', 'rank')} ${acc.wvw_rank ?? '—'}`, esc(tx(`niveau de fractale ${acc.fractal_level ?? '—'}`, `fractal level ${acc.fractal_level ?? '—'}`)))}
        ${card('⭐', tx('Succès du jour', 'Daily achievements'), fmtNumber((acc.daily_ap || 0) + (acc.monthly_ap || 0), lang), esc(tx('points de succès quotidiens et mensuels', 'daily and monthly achievement points')))}
      </div>
      <p class="small muted" style="margin-top:12px">${esc(tx('Chiffres lus sur ton compte via l’API officielle. Les récompenses Guild Wars 3 se gagnent avec les objectifs du Panthéon, plus haut.', 'Figures read from your account via the official API. Guild Wars 3 rewards are earned through the Hall of Monuments objectives above.'))}</p>`;
  }

  const ui = { cat: null, filter: 'all' };
  let hom = null;
  const drawTrack = () => { const el = $('#l-track'); if (el && hom) el.innerHTML = homHtml(hom, ui); };
  let run = 0;
  async function track() {
    const mine = ++run; // un changement de clé pendant le chargement annule la lecture précédente
    let data;
    try { data = await loadHom(); } catch (e) { const el = $('#l-track'); if (el && alive && mine === run) el.innerHTML = `<div class="notice warn">${esc(e.message)}</div>`; return; }
    if (!alive || mine !== run) return;
    hom = data;
    if (!ui.cat) ui.cat = hom.cats.find((c) => c.id === 499)?.id || hom.cats[0]?.id;
    drawTrack();
  }
  root.addEventListener('click', (e) => {
    const c = e.target.closest('[data-cat]'); if (c) { ui.cat = Number(c.dataset.cat); drawTrack(); return; }
    const f = e.target.closest('[data-filter]'); if (f) { ui.filter = f.dataset.filter; drawTrack(); }
  });
  const off = onSession(() => { hom = null; render(); track(); });
  // Le Panthéon est en tête de page : il se charge sans attendre les chiffres du compte.
  render(); track();
  return () => { alive = false; off(); };
}
