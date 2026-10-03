// Guild Wars 3 — « Mon héritage » : ce que représente le compte Guild Wars 2 du joueur, en vue du
// Panthéon annoncé par ArenaNet (« Our Guild Wars Philosophy », 16/06/2026 : un système reliera les
// comptes GW2 à GW3 et récompensera l'investissement passé). Le barème n'est PAS connu : la page
// montre des faits de compte, jamais une estimation de récompense.

import * as api from '../api.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtDate, fmtNumber } from '../util.js';
import { keyGate, loading } from '../ui.js';
import { has, onSession } from '../session.js';
import { HOM_ACHIEVEMENTS, GWAMM_ACHIEVEMENT } from '../gw1/hom.js';

const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const EXT = [['GuildWars2', 'Guild Wars 2'], ['HeartOfThorns', 'Heart of Thorns'], ['PathOfFire', 'Path of Fire'], ['EndOfDragons', 'End of Dragons'],
  ['SecretsOfTheObscure', 'Secrets of the Obscure'], ['JanthirWilds', 'Janthir Wilds'], ['VisionsOfEternity', 'Visions of Eternity']];
const TIERS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

export async function mount(root) {
  let alive = true;
  const $ = (s) => root.querySelector(s);

  function frame(inner) {
    root.innerHTML = `
      <section class="card gw3l-hero">
        <div class="gw3l-hero-txt">
          <span class="eyebrow">${esc(tx('Panthéon de Guild Wars 3', 'Guild Wars 3 Hall of Monuments'))}</span>
          <h2>${esc(tx('Ton compte, en attendant le Panthéon', 'Your account, ahead of the Hall of Monuments'))}</h2>
          <p>${esc(tx('ArenaNet l’a écrit le 16 juin 2026 : un système reliera les comptes Guild Wars 2 à Guild Wars 3 et « récompensera l’investissement passé dans la franchise ». Les succès retenus et les récompenses ne sont pas annoncés. Cette page montre simplement ce que ton compte représente aujourd’hui.',
    'ArenaNet wrote it on June 16, 2026: a system will connect Guild Wars 2 accounts to Guild Wars 3 and “reward prior investment in the franchise”. Which achievements count, and the rewards, are not announced. This page simply shows what your account represents today.'))}</p>
          <div class="row" style="gap:10px;flex-wrap:wrap">
            <a class="btn" href="https://www.guildwars3.com/en/news/our-guild-wars-philosophy" target="_blank" rel="noopener">${esc(tx('Lire l’article officiel', 'Read the official article'))}</a>
            <a class="btn" href="#/gw3-known">${esc(tx('Voir le registre « Héritage »', 'See the “Legacy” register'))}</a>
          </div>
        </div>
      </section>
      <div id="l-body">${inner}</div>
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
      frame(`<div class="card">${gate}<p class="small muted" style="margin:8px 0 0">${esc(tx('La clé API GW2 sert à lire l’ancienneté, les extensions, les maîtrises, l’armurerie légendaire et le Panthéon GW1 de ton compte. Rien n’est envoyé ailleurs.', 'The GW2 API key is used to read your account’s age, expansions, masteries, legendary armory and GW1 Hall of Monuments. Nothing is sent anywhere else.'))}</p></div>`);
      return;
    }
    frame(loading());
    let acc;
    try { acc = await api.account('/v2/account', { lang: false }); } catch (e) { if (alive) $('#l-body').innerHTML = `<div class="notice warn">${esc(e.message)}</div>`; return; }
    const q = (path, perm) => (has(perm) ? api.account(path, { lang: false }).catch(() => null) : Promise.resolve(null));
    const [mastery, armory, titles, mounts, chars, ach, skins, minis] = await Promise.all([
      q('/v2/account/mastery/points', 'progression'), q('/v2/account/legendaryarmory', 'unlocks'), q('/v2/account/titles', 'unlocks'),
      q('/v2/account/mounts/types', 'unlocks'), q('/v2/characters', 'characters'), q('/v2/account/achievements', 'progression'),
      q('/v2/account/skins', 'unlocks'), q('/v2/account/minis', 'unlocks'),
    ]);
    if (!alive) return;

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
    const lang = getLang();
    const na = (perm) => `<span class="muted small" title="${esc(tx(`Permission « ${perm} » absente de la clé`, `“${perm}” permission missing from the key`))}">—</span>`;
    const card = (ico, label, value, sub = '', cls = '') => `<article class="card gw3l-mon ${cls}"><span class="gw3l-ico">${ico}</span><div><span class="eyebrow">${esc(label)}</span><b>${value}</b>${sub ? `<small>${sub}</small>` : ''}</div></article>`;

    $('#l-body').innerHTML = `
      <div class="gw3l-top"><h3>${esc(acc.name)}</h3><span class="muted">${esc(tx('Compte créé le', 'Account created'))} ${esc(fmtDate(acc.created, lang))}</span></div>
      <div class="gw3l-grid">
        ${card('🕰️', tx('Ancienneté', 'Seniority'), `${years} ${tx(years > 1 ? 'ans' : 'an', years > 1 ? 'years' : 'year')}`, tx(`depuis ${created ? created.getFullYear() : '?'}`, `since ${created ? created.getFullYear() : '?'}`), 'hot')}
        ${card('⏳', tx('Temps de jeu', 'Time played'), `${fmtNumber(hours, lang)} h`, tx(`soit ${Math.round(hours / 24)} jours`, `that is ${Math.round(hours / 24)} days`))}
        ${card('📜', tx('Extensions', 'Expansions'), `${exts.length} / ${EXT.length}`, esc(exts.map(([, n]) => n).join(' · ') || (own.has('PlayForFree') ? tx('Compte gratuit', 'Free account') : '—')))}
        ${card('🧝', tx('Personnages', 'Characters'), chars ? String(chars.length) : na('characters'), chars ? esc(tx(`le plus ancien : ${[...chars].sort((a, b) => b.age - a.age)[0]?.name || '—'}`, `oldest: ${[...chars].sort((a, b) => b.age - a.age)[0]?.name || '—'}`)) : '')}
        ${card('✦', tx('Points de maîtrise', 'Mastery points'), mp !== null ? `${fmtNumber(mp, lang)}` : na('progression'), mp !== null ? esc(tx(`dépensés sur ${fmtNumber(mpMax, lang)} gagnés`, `spent out of ${fmtNumber(mpMax, lang)} earned`)) : '')}
        ${card('🏺', tx('Armurerie légendaire', 'Legendary armory'), legend !== null ? String(legend) : na('unlocks'), legend !== null ? esc(tx(`${armory.length} objets légendaires distincts`, `${armory.length} distinct legendary items`)) : '')}
        ${card('🏷️', tx('Titres', 'Titles'), titles ? String(titles.length) : na('unlocks'))}
        ${card('🐎', tx('Montures', 'Mounts'), mounts ? `${mounts.length}` : na('unlocks'), mounts ? esc(mounts.map((m) => m.replace(/^\w/, (c) => c.toUpperCase())).join(' · ')) : '')}
        ${card('👗', tx('Apparences', 'Skins'), skins ? fmtNumber(skins.length, lang) : na('unlocks'), minis ? esc(tx(`et ${minis.length} miniatures`, `and ${minis.length} miniatures`)) : '')}
        ${card('🏛️', tx('Panthéon GW1', 'GW1 Hall of Monuments'), hom !== null ? `${hom} / 50` : na('progression'), hom !== null ? (gwamm ? esc(tx('God Walking Amongst Mere Mortals', 'God Walking Amongst Mere Mortals')) : esc(tx('points déjà transférés de Guild Wars', 'points already carried over from Guild Wars'))) : '', hom ? 'hot' : '')}
        ${card('⚔️', tx('McM · Fractales', 'WvW · Fractals'), `${tx('rang', 'rank')} ${acc.wvw_rank ?? '—'}`, esc(tx(`niveau de fractale ${acc.fractal_level ?? '—'}`, `fractal level ${acc.fractal_level ?? '—'}`)))}
        ${card('⭐', tx('Succès du jour', 'Daily achievements'), fmtNumber((acc.daily_ap || 0) + (acc.monthly_ap || 0), lang), esc(tx('points de succès quotidiens et mensuels', 'daily and monthly achievement points')))}
      </div>
      <p class="small muted" style="margin-top:12px">${esc(tx('Chiffres lus sur ton compte via l’API officielle. Aucun barème de récompense n’existe pour l’instant : quand ArenaNet publiera les succès retenus, cette page les cochera.', 'Figures read from your account via the official API. No reward scale exists yet: when ArenaNet publishes the achievements that count, this page will tick them off.'))}</p>`;
  }

  const off = onSession(() => render());
  render();
  return () => { alive = false; off(); };
}
