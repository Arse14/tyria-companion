// Guild Wars 3 — suivi du Panthéon (Hall of Monuments) ouvert dans GW2 le 8 décembre 2026.
// Tout est lu en direct dans l'API officielle : le groupe de succès « Hall of Monuments » donne les catégories
// (Fondamentaux, JcJ, McM, Monuments GW2, Monuments GW1) et leurs succès ; la clé API donne la progression.
// Aucune liste d'objectifs n'est figée ici : quand ArenaNet ajoute une catégorie, elle apparaît toute seule.

import * as api from '../api.js';
import { getLang } from '../i18n.js';
import { esc, fmtNumber } from '../util.js';
import { has } from '../session.js';

export const HOM_GROUP = 'A36040F2-3C38-4378-A065-E7D3C96D5194';
const tx = (fr, en) => (getLang() === 'en' ? en : fr);

// Catégories à venir (article officiel du 8/12/2026 : Tyrie centrale en février 2027, puis une par extension).
export const UPCOMING = [
  { fr: 'Tyrie centrale', en: 'Central Tyria', when: { fr: 'février 2027', en: 'February 2027' } },
  { fr: 'Heart of Thorns', en: 'Heart of Thorns' }, { fr: 'Path of Fire', en: 'Path of Fire' },
  { fr: 'End of Dragons', en: 'End of Dragons' }, { fr: 'Secrets of the Obscure', en: 'Secrets of the Obscure' },
  { fr: 'Janthir Wilds', en: 'Janthir Wilds' }, { fr: 'Visions of Eternity', en: 'Visions of Eternity' },
];

// Récompenses Guild Wars 3 annoncées (article « Build Your Legacy », 8/12/2026).
export const GW3_REWARDS = [
  { cat: 499, fr: 'Armure Obsidienne', en: 'Obsidian armor' },
  { cat: 497, fr: 'Armure du héros glorieux', en: 'Glorious Hero’s armor' },
  { cat: 493, fr: 'Armure du héros triomphant', en: 'Triumphant Hero’s armor' },
];

// Les succès « Maîtrise des Hauts Faits … » (ceux qui portent les paliers) sont tous rangés par l'API dans la
// catégorie « Monuments : Guild Wars 2 » (500) : on les rattache à la catégorie dont ils comptent les objectifs.
const MASTERY_CAT = { 10076: 499, 9819: 497, 9715: 493, 9639: 500 };
const flag = (a, f) => (a.flags || []).includes(f);
const tiered = (a) => (a.tiers || []).length > 1;
const isMastery = (a) => a.id in MASTERY_CAT || (tiered(a) && (flag(a, 'MoveToTop') || flag(a, 'CategoryDisplay')));
/** Doublon à un seul palier d'une maîtrise, qui ne sert qu'à réclamer la récompense en jeu. */
const isClaimStub = (a, all) => !tiered(a) && all.some((m) => isMastery(m) && m.name === a.name);
/** Catégorie suivie par une maîtrise ; pour les futures, le nom de la catégorie est cité dans l'énoncé. */
const masteryCat = (m, cats) => MASTERY_CAT[m.id] ?? cats.find((c) => c.id !== 500 && (m.requirement || '').toLowerCase().includes(c.name.toLowerCase()))?.id;

/** Charge la structure (publique) et la progression (clé API, si permission « progression »). */
export async function loadHom() {
  const group = await api.get(`/v2/achievements/groups/${HOM_GROUP}`);
  const cats = [...(await api.getMany('/v2/achievements/categories', group.categories)).values()].sort((a, b) => a.order - b.order);
  const ids = cats.flatMap((c) => c.achievements.map((x) => (typeof x === 'object' ? x.id : x)));
  const ach = await api.getMany('/v2/achievements', ids);
  let prog = null;
  if (api.hasKey() && has('progression')) {
    const list = await api.account('/v2/account/achievements', { lang: false }).catch(() => null);
    if (list) prog = new Map(list.map((p) => [p.id, p]));
  }
  const rewardItems = [...ach.values()].flatMap((a) => (a.rewards || []).filter((r) => r.type === 'Item').map((r) => r.id));
  const items = rewardItems.length ? await api.items(rewardItems).catch(() => new Map()) : new Map();
  return { group, cats, ach, prog, items };
}

function state(a, p) {
  const max = a.tiers?.length ? a.tiers[a.tiers.length - 1].count : 1;
  if (!p) return { done: false, cur: 0, max, started: false };
  const done = !!p.done || (p.repeated || 0) > 0;
  const cur = done ? max : Math.min(p.current || 0, max);
  return { done, cur, max, started: cur > 0 };
}

const bar = (cur, max, marks = []) => `<div class="gw3t-bar"><i style="width:${max ? Math.min(100, (cur / max) * 100) : 0}%"></i>${marks.map((m) => `<b class="${cur >= m ? 'on' : ''}" style="left:${(m / max) * 100}%"></b>`).join('')}</div>`;

/** Résumé global + onglets + catégorie sélectionnée. */
export function homHtml(data, ui) {
  const { cats, ach, prog, items } = data;
  const lang = getLang();
  const tracked = cats.filter((c) => c.id !== 11 && c.id !== 500);
  const objs = (c) => c.achievements.map((x) => ach.get(typeof x === 'object' ? x.id : x)).filter(Boolean);
  const all = [...ach.values()];
  const goals = (c) => objs(c).filter((a) => !isMastery(a) && !isClaimStub(a, all));
  const count = (c) => { const o = goals(c); return { done: o.filter((a) => state(a, prog?.get(a.id)).done).length, all: o.length }; };
  const mastery = (c) => all.find((a) => isMastery(a) && masteryCat(a, cats) === c.id);
  const total = tracked.reduce((acc, c) => { const n = count(c); return { done: acc.done + n.done, all: acc.all + n.all }; }, { done: 0, all: 0 });
  const commander = ach.get(10059);
  const sel = cats.find((c) => c.id === ui.cat) || tracked[0];

  const tabs = cats.map((c) => {
    const n = count(c); const m = mastery(c);
    const tiersDone = m ? m.tiers.filter((t) => state(m, prog?.get(m.id)).cur >= t.count).length : 0;
    return `<button class="gw3t-tab ${c.id === sel.id ? 'on' : ''}" data-cat="${c.id}"><b>${esc(c.name)}</b><small>${prog ? `${n.done} / ${n.all}` : `${n.all} ${tx('objectifs', 'objectives')}`}${m && prog ? ` · ${tx('palier', 'tier')} ${tiersDone}/${m.tiers.length}` : ''}</small></button>`;
  }).join('') + UPCOMING.map((u) => `<span class="gw3t-tab locked">🔒 <b>${esc(lang === 'en' ? u.en : u.fr)}</b><small>${esc(u.when ? (lang === 'en' ? u.when.en : u.when.fr) : tx('à venir', 'coming'))}</small></span>`).join('');

  // ---- paliers de la catégorie
  const m = mastery(sel);
  let tiers = '';
  if (m) {
    const st = state(m, prog?.get(m.id));
    const reward = (m.rewards || []).find((r) => r.type === 'Item');
    const it = reward && items.get(reward.id);
    // Stèle de palier, dessinée d'après les bornes de point de passage de la Tour du Sorcier :
// deux bras de marbre cerclés d'or, un creux bleu étoilé et un orbe turquoise suspendu.
const STELE_DEFS = `<svg class="gw3v-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
  <linearGradient id="gw3s-marble" x1="0" x2="1"><stop offset="0" stop-color="#e9e2d6"/><stop offset=".45" stop-color="#fffdf8"/><stop offset="1" stop-color="#d9cfbf"/></linearGradient>
  <linearGradient id="gw3s-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dc98"/><stop offset=".5" stop-color="#c99a45"/><stop offset="1" stop-color="#8f6526"/></linearGradient>
  <radialGradient id="gw3s-cav" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="#9cc8ff"/><stop offset=".45" stop-color="#2e62d0"/><stop offset="1" stop-color="#16246e"/></radialGradient>
  <radialGradient id="gw3s-orb" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#9ff6f0"/><stop offset=".8" stop-color="#1fa3b8"/><stop offset="1" stop-color="#0d5f78"/></radialGradient>
  <linearGradient id="gw3s-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8ffff" stop-opacity=".95"/><stop offset="1" stop-color="#bfe6ff" stop-opacity=".1"/></linearGradient>
</defs></svg>`;
const STELE = `<svg class="gw3s" viewBox="0 0 60 110" aria-hidden="true">
  <path class="gw3s-cav" d="M30 78 C18 70 14 52 15 30 C16 18 22 8 30 6 C38 8 44 18 45 30 C46 52 42 70 30 78 Z" fill="url(#gw3s-cav)"/>
  <g class="gw3s-stars" fill="#fff"><circle cx="22" cy="44" r=".9"/><circle cx="37" cy="40" r="1.1"/><circle cx="25" cy="58" r=".7"/><circle cx="36" cy="56" r=".9"/><circle cx="33" cy="66" r=".6"/><circle cx="20" cy="32" r=".6"/><path d="M39 47 l.8 2 2 .8 -2 .8 -.8 2 -.8 -2 -2 -.8 2 -.8 z"/><path d="M23 50 l.6 1.5 1.5 .6 -1.5 .6 -.6 1.5 -.6 -1.5 -1.5 -.6 1.5 -.6 z"/></g>
  <path class="gw3s-beam" d="M29 34 L31 34 L31.6 74 L28.4 74 Z" fill="url(#gw3s-beam)"/>
  <path d="M28 84 C12 76 2 58 3 36 C4 22 6 10 12 1 C10 14 10 26 13 40 C16 56 22 68 30 74 Z" fill="url(#gw3s-marble)" stroke="url(#gw3s-gold)" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M32 84 C48 76 58 58 57 36 C56 22 54 10 48 1 C50 14 50 26 47 40 C44 56 38 68 30 74 Z" fill="url(#gw3s-marble)" stroke="url(#gw3s-gold)" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M9 50 C12 64 20 72 26 74" fill="none" stroke="url(#gw3s-gold)" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M51 50 C48 64 40 72 34 74" fill="none" stroke="url(#gw3s-gold)" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M17 70 C22 82 38 82 43 70" fill="none" stroke="url(#gw3s-gold)" stroke-width="3" stroke-linecap="round"/>
  <path d="M23 80 C26 90 28 99 30 109 C32 99 34 90 37 80 Z" fill="url(#gw3s-marble)" stroke="url(#gw3s-gold)" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M26 88 C28 92 32 92 34 88" fill="none" stroke="url(#gw3s-gold)" stroke-width="1.6" stroke-linecap="round"/>
  <circle class="gw3s-halo" cx="30" cy="26" r="14" fill="#8ff6ff" opacity=".35"/>
  <circle class="gw3s-orb" cx="30" cy="26" r="9" fill="url(#gw3s-orb)" stroke="#e9fbff" stroke-width=".8"/>
</svg>`;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
    const max = st.max || 1;
    const pct = Math.min(100, (st.cur / max) * 100);
    const next = m.tiers.findIndex((t) => st.cur < t.count);
    const WAVE = m.tiers.length > 5 ? [64, 34, 60, 28, 62, 26, 58, 30] : [64, 34, 60, 30, 46]; // au-delà de 5 paliers, écarts plus marqués pour que les étiquettes ne se touchent pas
    const pts = [[0, 74], ...m.tiers.map((t, i) => [(t.count / max) * 100, WAVE[i % WAVE.length]])];
    // courbe douce passant par chaque médaillon (repères en % de la largeur et de la hauteur)
    let d = `M ${pts[0][0] * 10} ${pts[0][1] * 2.4}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1]; const [x1, y1] = pts[i]; const mx = (x0 + x1) / 2;
      d += ` C ${mx * 10} ${y0 * 2.4}, ${mx * 10} ${y1 * 2.4}, ${x1 * 10} ${y1 * 2.4}`;
    }
    const nodes = m.tiers.map((t, i) => {
      const on = st.cur >= t.count; const isNext = i === next; const last = i === m.tiers.length - 1;
      const status = on ? `✓ ${tx('Débloqué', 'Unlocked')}` : isNext && prog ? tx(`Prochain · encore ${t.count - st.cur}`, `Next · ${t.count - st.cur} to go`) : `${t.count} ${sel.id === 500 ? tx('maîtrises', 'masteries') : tx('objectifs', 'objectives')}`;
      return `<li class="gw3v-node ${on ? 'on' : ''} ${isNext && prog ? 'next' : ''} ${last ? 'last' : ''}" style="--x:${pts[i + 1][0]}%;--y:${pts[i + 1][1]}%;--d:${i * -0.7}s">
        <span class="gw3v-medal gw3v-stele">${STELE}${last && it?.icon ? `<img src="${esc(it.icon)}" alt="" title="${esc(it.name)}" onerror="this.remove()">` : `<b>${ROMAN[i] || i + 1}</b>`}</span>
        <span class="gw3v-cap"><span class="gw3v-lbl">${esc(tx('Palier', 'Tier'))} ${ROMAN[i] || i + 1} · ${t.count}</span><small class="gw3v-st">${esc(status)}</small></span>
      </li>`;
    }).join('');
    tiers = `<div class="gw3t-tiers gw3v va">${STELE_DEFS}
      <i class="gw3v-cloud c1"></i><i class="gw3v-cloud c2"></i><i class="gw3v-cloud c3"></i><i class="gw3v-motes"></i>
      <div class="gw3v-head"><div><span class="eyebrow">${esc(tx('Voie des paliers', 'Tier path'))}</span><b>${esc(m.name)}</b><small>${esc(m.requirement || '')}</small></div>
        ${prog ? `<div class="gw3v-score"><b>${st.cur}</b><small>/ ${max}</small></div>` : ''}</div>
      <div class="gw3v-track">
        <svg viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="gw3v-gold" x1="0" x2="1"><stop offset="0" stop-color="#b9894a"/><stop offset=".6" stop-color="#ffd98a"/><stop offset="1" stop-color="#fff6dc"/></linearGradient>
            <clipPath id="gw3v-clip"><rect x="0" y="0" width="${pct * 10}" height="240"/></clipPath></defs>
          <path d="${d}" class="gw3v-path-bg"/>
          <path d="${d}" class="gw3v-path-glow" clip-path="url(#gw3v-clip)"/>
          <path d="${d}" class="gw3v-path" clip-path="url(#gw3v-clip)"/>
        </svg>
        <ol>${nodes}</ol>
      </div>
      ${it ? `<div class="gw3t-final">${it.icon ? `<img src="${esc(it.icon)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<div><span class="eyebrow">${esc(tx('Au bout de la voie', 'At the end of the path'))}</span><b>${esc(it.name)}</b><small>${esc(tx('Étincelle à sertir dans les armes du Panthéon. Chaque palier débloque aussi une pièce de la récompense Guild Wars 3.', 'Spark to socket into Monument weapons. Each tier also unlocks a piece of the Guild Wars 3 reward.'))}</small></div></div>` : ''}
    </div>`;
  }

  // ---- objectifs
  const list = goals(sel).map((a) => ({ a, s: state(a, prog?.get(a.id)) }))
    .filter(({ s }) => ui.filter === 'all' || (ui.filter === 'todo' ? !s.done : s.done))
    .sort((x, y) => (ui.filter === 'all' ? Number(x.s.done) - Number(y.s.done) || (y.s.cur / y.s.max) - (x.s.cur / x.s.max) : 0));
  const rows = list.map(({ a, s }) => {
    const title = (a.rewards || []).find((r) => r.type === 'Title');
    const item = (a.rewards || []).find((r) => r.type === 'Item');
    const it = item && items.get(item.id);
    const reward = it ? it.name : title ? tx('Titre', 'Title') : '';
    const rIcon = it?.icon ? `<img class="gw3t-ricon" src="${esc(it.icon)}" alt="" loading="lazy" onerror="this.remove()">` : '';
    return `<article class="gw3t-obj ${s.done ? 'done' : ''}">
      <span class="gw3t-check">${s.done ? '✓' : ''}</span>
      <div class="gw3t-obj-body"><b>${esc(a.name)}</b><p>${esc(a.requirement || a.description || '')}</p>
        ${prog && !s.done && s.max > 1 ? `<div class="gw3t-mini">${bar(s.cur, s.max)}<small>${fmtNumber(s.cur, lang)} / ${fmtNumber(s.max, lang)}</small></div>` : ''}
        ${reward ? `<small class="gw3t-rw">${rIcon || '🎁'} ${esc(reward)}</small>` : ''}</div>
    </article>`;
  }).join('');

  const filters = [['all', tx('Tous', 'All')], ['todo', tx('À faire', 'To do')], ['done', tx('Faits', 'Done')]]
    .map(([k, l]) => `<button class="chip ${ui.filter === k ? 'on' : ''}" data-filter="${k}">${esc(l)}</button>`).join('');

  const cmd = commander ? state(commander, prog?.get(commander.id)) : null;
  const gw3 = GW3_REWARDS.find((r) => r.cat === sel.id);

  return `
    <div class="gw3t-sum">
      <div class="gw3t-ring" style="--p:${total.all ? (total.done / total.all) * 100 : 0}"><b>${prog ? total.done : '—'}</b><small>/ ${total.all}</small></div>
      <div class="gw3t-sum-txt"><span class="eyebrow">${esc(tx('Ta progression au Panthéon', 'Your Hall of Monuments progress'))}</span>
        <h3>${prog ? esc(tx(`${total.done} objectifs remplis sur ${total.all}`, `${total.done} of ${total.all} objectives done`)) : esc(tx('Ajoute une clé API (permission « progression ») pour suivre ta progression', 'Add an API key (“progression” permission) to track your progress'))}</h3>
        <p class="small muted">${esc(tx('Lu en direct dans l’API officielle de Guild Wars 2. Certains objectifs ne se mettent à jour qu’après une visite au Gardien des archives de l’Œil du Nord ou une reconnexion.', 'Read live from the official Guild Wars 2 API. Some objectives only update after visiting the Record Keeper in the Eye of the North or logging in again.'))}</p></div>
      ${commander ? `<div class="gw3t-cmd"><span class="eyebrow">${esc(commander.name)}</span>${bar(cmd.cur, cmd.max, commander.tiers.map((t) => t.count))}<small>${prog ? `${cmd.cur} / ${cmd.max} · ` : ''}${esc(tx('objectifs non rétroactifs → dos légendaire et titre', 'non-retroactive objectives → legendary back item and title'))}</small></div>` : ''}
    </div>
    <nav class="gw3t-tabs">${tabs}</nav>
    <div class="gw3t-cat">
      ${tiers}
      ${gw3 ? `<div class="gw3t-gw3"><span class="eyebrow">${esc(tx('Récompense Guild Wars 3 de cette catégorie', 'Guild Wars 3 reward for this category'))}</span><b>${esc(lang === 'en' ? gw3.en : gw3.fr)}</b><small>${esc(tx('Pièce par pièce, réservée pour la sortie de GW3, avec des teintures de prestige.', 'Piece by piece, kept for GW3’s launch, with prestige dyes.'))}</small></div>` : ''}
      <div class="gw3t-objhead"><h4>${esc(tx('Objectifs', 'Objectives'))} · ${esc(sel.name)}</h4><div class="chips">${filters}</div></div>
      <div class="gw3t-objs">${rows || `<p class="muted">${esc(tx('Rien ici.', 'Nothing here.'))}</p>`}</div>
    </div>
    ${rewardsHtml(data, sel)}`;
}

// ---------------------------------------------------------------- récompenses (art officiel)
// Images tirées de l'article officiel « Build Your Legacy » (8/12/2026), embarquées dans assets/gw3/pantheon.
const ART = (f) => `assets/gw3/pantheon/${f}.webp`;
function rewardsHtml(data, sel) {
  const lang = getLang();
  const sparks = [...data.items.values()].filter((i) => /Étincelle|Spark/i.test(i.name)).sort((a, b) => a.id - b.id);
  const gw3 = GW3_REWARDS.map((r) => `<li class="${r.cat === sel.id ? 'on' : ''}">${esc(lang === 'en' ? r.en : r.fr)}<small>${esc(r.cat === 499 ? tx('Fondamentaux', 'Fundamentals') : r.cat === 497 ? tx('JcJ', 'PvP') : tx('McM', 'WvW'))}</small></li>`).join('');
  return `
    <div class="gw3t-rewards">
      <h4>${esc(tx('Les récompenses', 'The rewards'))} <span class="gw3p-lvl official">${esc(tx('Art officiel', 'Official art'))}</span></h4>
      <div class="gw3t-rgrid">
        <figure class="gw3t-art wide"><img src="${ART('armures-gw3')}" alt="" loading="lazy">
          <figcaption><span class="eyebrow">${esc(tx('Dans Guild Wars 3', 'In Guild Wars 3'))}</span><b>${esc(tx('Trois armures et des teintures de prestige', 'Three armour sets and prestige dyes'))}</b>
          <ul class="gw3t-armors">${gw3}</ul>
          <small>${esc(tx('Concept d’ArenaNet. Les pièces se gagnent palier par palier et t’attendront à la sortie de GW3.', 'ArenaNet concept art. Pieces are earned tier by tier and will wait for you at GW3’s launch.'))}</small></figcaption></figure>
        <figure class="gw3t-art"><img src="${ART('armes-pantheon')}" alt="" loading="lazy">
          <figcaption><span class="eyebrow">${esc(tx('Dans Guild Wars 2', 'In Guild Wars 2'))}</span><b>${esc(tx('Les armes du Panthéon et leurs étincelles', 'Monument weapons and their sparks'))}</b>
          ${sparks.length ? `<div class="gw3t-sparks">${sparks.map((i) => `<span title="${esc(i.name)}">${i.icon ? `<img src="${esc(i.icon)}" alt="" onerror="this.remove()">` : ''}<small>${esc(i.name.replace(/^.*?:\s*/, ''))}</small></span>`).join('')}</div>` : ''}
          <small>${esc(tx('Une étincelle par catégorie terminée, à sertir dans les armes (3 emplacements à une main, 6 à deux mains).', 'One spark per completed category, socketed into the weapons (3 slots one-handed, 6 two-handed).'))}</small></figcaption></figure>
        <figure class="gw3t-art"><img src="${ART('interface')}" alt="" loading="lazy">
          <figcaption><span class="eyebrow">${esc(tx('En jeu · Maj + G', 'In game · Shift + G'))}</span><b>${esc(tx('Chaque palier dévoile son art GW3', 'Each tier reveals its GW3 art'))}</b>
          <small>${esc(tx('Dans la fenêtre du Panthéon, la piste de récompenses montre le concept de chaque récompense GW3 (armures, tatouage…). ArenaNet ne les a pas publiés séparément.', 'In the Hall window, the reward track shows the concept of each GW3 reward (armour, tattoo…). ArenaNet has not published them separately.'))}</small></figcaption></figure>
      </div>
    </div>`;
}
