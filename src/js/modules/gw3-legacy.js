// Guild Wars 3 — « Mon héritage » : le Panthéon (Hall of Monuments) étendu, ouvert dans Guild Wars 2 le
// 8 décembre 2026 pour gagner des récompenses de Guild Wars 3, et ce que représente le compte GW2 du joueur.
// Contenu daté et sourcé dans gw3/pantheon.js (officiel / rapporté / inconnu, théories à part).
// La page coche les objectifs vérifiables par l'API ; les autres sont « à vérifier en jeu ».

import * as api from '../api.js';
import { t, getLang } from '../i18n.js';
import { esc, fmtDate, fmtNumber } from '../util.js';
import { keyGate, loading } from '../ui.js';
import { has, onSession } from '../session.js';
import { inGame } from '../native.js';
import { HOM_ACHIEVEMENTS, GWAMM_ACHIEVEMENT } from '../gw1/hom.js';
import { OPENS, PSRC, KEY_FACTS, SETS, OBJECTIVES, CALENDAR, THEORIES } from '../gw3/pantheon.js';
import { loadHom, homHtml } from '../gw3/pantheon-track.js';

const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const T = (o) => (o ? (getLang() === 'en' ? o.en : o.fr) : '');
const EXT = [['GuildWars2', 'Guild Wars 2'], ['HeartOfThorns', 'Heart of Thorns'], ['PathOfFire', 'Path of Fire'], ['EndOfDragons', 'End of Dragons'],
  ['SecretsOfTheObscure', 'Secrets of the Obscure'], ['JanthirWilds', 'Janthir Wilds'], ['VisionsOfEternity', 'Visions of Eternity']];
const TIERS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
const ACHIEVER = { 5000: 'Respected Achiever', 10000: 'Acclaimed Achiever' };

const LEVELS = {
  official: () => tx('Officiel', 'Official'),
  reported: () => tx('Rapporté', 'Reported'),
  unknown: () => tx('Pas annoncé', 'Not announced'),
};
const badge = (lvl) => `<span class="gw3p-lvl ${lvl}">${esc(LEVELS[lvl]())}</span>`;
// Aucun lien ne quitte l'appli en jeu : simple mention du nom de la source.
const srcName = (k) => {
  const s = PSRC[k]; if (!s) return '';
  const name = esc(T(s.name));
  return s.url && !inGame ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${name}</a>` : name;
};
const srcLine = (keys) => `<small class="gw3p-src">${esc(keys.length > 1 ? tx('Sources :', 'Sources:') : tx('Source :', 'Source:'))} ${keys.map(srcName).join(' · ')}</small>`;

const opened = () => Date.now() >= new Date(`${OPENS}T00:00:00`).getTime();

function countdown() {
  const d = Math.ceil((new Date(`${OPENS}T00:00:00`) - Date.now()) / 86400000);
  if (d > 1) return tx(`Ouverture dans ${d} jours`, `Opens in ${d} days`);
  if (d === 1) return tx('Ouverture demain', 'Opens tomorrow');
  if (d === 0) return tx('Ouvert aujourd’hui', 'Opens today');
  return tx('Ouvert depuis le 8 décembre 2026', 'Open since December 8, 2026');
}

function pantheonHtml(checks) {
  const lang = getLang();
  const stateLbl = { open: tx('Ouvert', 'Open'), next: tx('Prochain', 'Next'), shown: tx('Montré', 'Shown'), later: tx('À venir', 'Coming') };
  const mark = (o) => {
    const c = o.check ? checks?.[o.check] : undefined;
    if (!o.check) return `<span class="gw3p-st game">${esc(tx('À vérifier en jeu', 'Check in game'))}</span>`;
    if (!checks || c === undefined || c === null) return `<span class="gw3p-st game">${esc(tx('Clé API requise', 'API key needed'))}</span>`;
    if (c.done === true) return `<span class="gw3p-st ok">✓ ${esc(c.label || tx('Rempli', 'Done'))}</span>`;
    if (c.done === false) return `<span class="gw3p-st no">${esc(c.label || tx('Pas encore', 'Not yet'))}</span>`;
    return `<span class="gw3p-st game">${esc(c.label)}</span>`;
  };
  return `
    <section class="card gw3p-block">
      <h3>${esc(tx('Ce qu’il faut savoir', 'What you need to know'))}</h3>
      <ul class="gw3p-facts">${KEY_FACTS.map((f) => `<li>${badge(f.level)}<div><p>${esc(T(f.text))}</p>${srcLine(f.src)}</div></li>`).join('')}</ul>
    </section>

    <section class="card gw3p-block">
      <h3>${esc(tx('Les ensembles de récompenses', 'Reward sets'))}</h3>
      <p class="small muted">${esc(tx('Montrés dans l’aperçu d’ArenaNet. Les ensembles d’extensions portent un cadenas ; le rythme de 2027 est rapporté d’après l’annonce du 1er décembre.', 'Shown in ArenaNet’s preview. Expansion sets carry a padlock; the 2027 pace is reported from the December 1 announcement.'))}</p>
      <div class="gw3p-sets">${SETS.map((s) => `<div class="gw3p-set ${s.state}"><b>${esc(T(s.name))}</b><small>${esc(stateLbl[s.state])}${s.when ? ` · ${esc(T(s.when))}` : ''}</small></div>`).join('')}</div>
    </section>

    <section class="card gw3p-block">
      <h3>${esc(tx('Objectifs connus des Fondamentaux', 'Known Fundamentals objectives'))}</h3>
      <p class="small muted">${esc(tx('Une récompense pour chaque lot de 7 objectifs remplis. La liste complète sera visible en jeu le 8 décembre ; les noms français des objectifs sont provisoires.', 'One reward for every 7 objectives completed. The full list will be visible in game on December 8.'))}</p>
      <div class="gw3p-obj">${OBJECTIVES.map((o) => `<article><div><b>${esc(T(o.name))}</b><p>${esc(T(o.desc))}</p></div>${mark(o)}</article>`).join('')}</div>
    </section>

    <section class="card gw3p-block">
      <h3>${esc(tx('Le calendrier du Panthéon', 'Hall of Monuments timeline'))}</h3>
      <ol class="gw3p-cal">${CALENDAR.map((c) => `<li class="${c.date === OPENS ? 'hot' : ''}"><span class="gw3p-date">${esc(c.date.length > 7 ? fmtDate(c.date, lang) : c.date.length === 7 ? new Date(`${c.date}-01T12:00:00`).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { month: 'long', year: 'numeric' }) : c.date)}</span><div><p>${badge(c.level)} ${esc(T(c.text))}</p>${srcLine([c.src])}</div></li>`).join('')}</ol>
    </section>

    <section class="card gw3p-block gw3p-theo">
      <h3>${esc(tx('Théories', 'Theories'))} <span class="gw3p-lvl theory">${esc(tx('Non confirmé', 'Unconfirmed'))}</span></h3>
      <p class="small muted">${esc(tx('Des pistes de la communauté et de la presse, pas des annonces d’ArenaNet.', 'Leads from the community and the press, not ArenaNet announcements.'))}</p>
      <ul>${THEORIES.map((x) => `<li>${esc(T(x.text))}</li>`).join('')}</ul>
    </section>`;
}

export async function mount(root) {
  let alive = true;
  const $ = (s) => root.querySelector(s);

  function frame(pantheon, inner) {
    root.innerHTML = `
      <section class="card gw3l-hero">
        <div class="gw3l-hero-txt">
          <span class="eyebrow">${esc(tx('Panthéon · de Guild Wars 2 à Guild Wars 3', 'Hall of Monuments · from Guild Wars 2 to Guild Wars 3'))}</span>
          <h2>${esc(opened() ? tx('Le Panthéon est ouvert', 'The Hall of Monuments is open') : tx('Le Panthéon ouvre le 8 décembre', 'The Hall of Monuments opens on December 8'))} <span class="gw3p-count">${esc(countdown())}</span></h2>
          <p>${esc(tx('Avec la mise à jour du 8 décembre 2026, Guild Wars 2 ouvre un Panthéon étendu : en remplissant des objectifs dans GW2, tu commences à gagner des récompenses pour Guild Wars 3. ArenaNet l’enrichira époque par époque pendant près d’un an. Ci-dessous : ce qui est officiel, ce qui est rapporté, ce qui reste inconnu, et où en est ton compte.',
    'With the December 8, 2026 update, Guild Wars 2 opens an expanded Hall of Monuments: by completing objectives in GW2 you start earning rewards for Guild Wars 3. ArenaNet will extend it era by era for nearly a year. Below: what is official, what is reported, what is still unknown, and where your account stands.'))}</p>
          <div class="row" style="gap:10px;flex-wrap:wrap">
            ${inGame ? '' : `<a class="btn" href="${esc(PSRC.roadmap.url)}" target="_blank" rel="noopener">${esc(tx('Lire l’annonce officielle', 'Read the official announcement'))} ↗</a>`}
            <a class="btn" href="#/gw3-known">${esc(tx('Voir le registre « Héritage »', 'See the “Legacy” register'))}</a>
          </div>
          <p class="small muted gw3p-fan">${esc(tx('Appli de fan, non affiliée à ArenaNet ou NCSOFT. Relevé du 1er décembre 2026.', 'Fan app, not affiliated with ArenaNet or NCSOFT. Checked on December 1, 2026.'))}</p>
        </div>
      </section>
      <section class="card gw3t" id="l-track">${loading(tx('Chargement du Panthéon…', 'Loading the Hall of Monuments…'))}</section>
      <details class="gw3p-before" ${opened() ? '' : 'open'}><summary>${esc(tx('Annonces, calendrier et théories', 'Announcements, timeline and theories'))}</summary><div id="l-pan">${pantheon}</div></details>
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
      frame(pantheonHtml(null), `<div class="card">${gate}<p class="small muted" style="margin:8px 0 0">${esc(tx('Avec une clé API GW2, la page coche les objectifs vérifiables et montre l’ancienneté, les extensions, les maîtrises, l’armurerie légendaire et le Panthéon GW1 de ton compte. Rien n’est envoyé ailleurs.', 'With a GW2 API key the page ticks the objectives it can check and shows your account’s age, expansions, masteries, legendary armory and GW1 Hall of Monuments. Nothing is sent anywhere else.'))}</p></div>`);
      return;
    }
    frame(pantheonHtml(null), loading());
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

    // ---- objectifs vérifiables du Panthéon
    const checks = {};
    if (chars) {
      const top = Math.max(0, ...chars.map((c) => c.level || 0));
      checks.lvl80 = { done: top >= 80, label: top >= 80 ? tx(`${chars.filter((c) => c.level >= 80).length} perso(s) niveau 80`, `${chars.filter((c) => c.level >= 80).length} level 80 character(s)`) : tx(`niveau max ${top}`, `highest level ${top}`) };
    }
    if (titles) {
      const defs = await api.getMany('/v2/titles', titles, { langCode: 'en' }).catch(() => null);
      if (defs) {
        const ownAp = Math.max(0, ...[...defs.values()].map((d) => d.ap_required || 0));
        const named = new Set([...defs.values()].map((d) => d.name));
        [5000, 10000].forEach((n) => {
          const done = ownAp >= n || named.has(ACHIEVER[n]);
          checks[`ap${n}`] = { done, label: done ? tx(`titre « ${ACHIEVER[n]} » obtenu`, `“${ACHIEVER[n]}” title earned`) : tx(`titre « ${ACHIEVER[n]} » pas encore obtenu`, `“${ACHIEVER[n]}” title not earned yet`) };
        });
      }
    }
    if (armory) {
      const items = await api.items(armory.map((r) => r.id)).catch(() => null);
      if (items) {
        const n = armory.filter((r) => items.get(r.id)?.type === 'Weapon').length;
        checks.leg3 = { done: n >= 3, label: tx(`${n} arme(s) légendaire(s) distincte(s)`, `${n} unique legendary weapon(s)`) };
      }
    }
    if (skins) checks.skins = { done: null, label: tx(`${fmtNumber(skins.length, lang)} apparences, objectif inconnu`, `${fmtNumber(skins.length, lang)} skins, target unknown`) };
    if (alive) $('#l-pan').innerHTML = pantheonHtml(checks);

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
      <p class="small muted" style="margin-top:12px">${esc(tx('Chiffres lus sur ton compte via l’API officielle. Les récompenses de Guild Wars 3 ne sont pas encore nommées : cette page ne fait aucune estimation.', 'Figures read from your account via the official API. The Guild Wars 3 rewards are not named yet: this page makes no estimate.'))}</p>`;
  }

  const ui = { cat: null, filter: 'all' };
  let hom = null;
  const drawTrack = () => { const el = $('#l-track'); if (el && hom) el.innerHTML = homHtml(hom, ui); };
  async function track() {
    try { hom = await loadHom(); if (!ui.cat) ui.cat = hom.cats.find((c) => c.id === 499)?.id || hom.cats[0]?.id; } catch (e) { const el = $('#l-track'); if (el && alive) el.innerHTML = `<div class="notice warn">${esc(e.message)}</div>`; return; }
    if (alive) drawTrack();
  }
  root.addEventListener('click', (e) => {
    const c = e.target.closest('[data-cat]'); if (c) { ui.cat = Number(c.dataset.cat); drawTrack(); return; }
    const f = e.target.closest('[data-filter]'); if (f) { ui.filter = f.dataset.filter; drawTrack(); }
  });
  const off = onSession(() => { hom = null; render().then(track); });
  render().then(track);
  return () => { alive = false; off(); };
}
