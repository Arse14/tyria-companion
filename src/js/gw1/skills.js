// Guild Wars 1 — base de compétences (1 516 compétences, données de Guild Wars Reforged, équilibrage du 26 août 2026 inclus).
// Sources (licence MIT) : gw1tools/gw1builds (caractéristiques et textes anglais à jour, icônes)
// et build-wars/gw-skilldata (noms et descriptions françaises du jeu).
// Fichiers : assets/gw1/skills.json (mécanique), assets/gw1/skills-<fr|en>.json (textes).

import { getLang, t } from '../i18n.js';
import { esc } from '../util.js';
import { PROFESSIONS, ATTRIBUTES, SKILL_TYPES, CAMPAIGNS, skillIcon } from './constants.js';

const F_ELITE = 1, F_PVP = 2, F_RP = 4, F_FR_OLD = 16;
let cache = null; // { lang, list, byId }

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

async function loadJson(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${path} : ${r.status}`);
  return r.json();
}

/** Charge (une fois par langue) la liste des compétences. */
export async function loadSkills() {
  const lang = getLang() === 'en' ? 'en' : 'fr';
  if (cache && cache.lang === lang) return cache;
  const [rows, texts, en] = await Promise.all([
    loadJson('assets/gw1/skills.json'),
    loadJson(`assets/gw1/skills-${lang}.json`),
    lang === 'en' ? Promise.resolve(null) : loadJson('assets/gw1/skills-en.json'),
  ]);
  const list = rows.map(([id, prof, attr, type, campaign, flags, energy, adrenaline, activation, recharge, upkeep, sacrifice, overcast, splitId]) => {
    const tx = texts[id] || en?.[id] || ['#' + id, '', ''];
    const tEn = (en || texts)[id] || tx;
    return {
      id, prof, attr, type, campaign, energy, adrenaline, activation, recharge, upkeep, sacrifice, overcast, splitId,
      elite: !!(flags & F_ELITE), pvp: !!(flags & F_PVP), rp: !!(flags & F_RP), frOutdated: lang === 'fr' && !!(flags & F_FR_OLD),
      name: tx[0], desc: tx[1], concise: tx[2], nameEn: tEn[0], descEn: tEn[1],
      search: norm(`${tx[0]} ${tEn[0]} ${tx[2]}`),
    };
  });
  cache = { lang, list, byId: new Map(list.map((s) => [s.id, s])) };
  return cache;
}

export { norm };

// ---------------------------------------------------------------- affichage façon Guild Wars 1

/** Valeur d'une plage « a...b » au rang d'attribut r (progression linéaire de 0 à 15, comme dans le jeu). */
export const scaleAt = (a, b, r) => Math.round(a + ((b - a) * r) / 15);

/**
 * Description mise en forme : les plages « 82...172 » sont en vert (comme en jeu) ;
 * avec un rang d'attribut, la valeur calculée est affichée.
 */
export function formatDesc(text, rank = null) {
  let s = esc(text || '')
    .replace(/&lt;sic\/&gt;/g, '')
    .replace(/&lt;gray&gt;/g, '<span class="gw1-dull">').replace(/&lt;\/gray&gt;/g, '</span>')
    .replace(/&lt;c x=&quot;SkillDull&quot;&gt;/g, '<span class="gw1-dull">').replace(/&lt;\/c&gt;/g, '</span>');
  s = s.replace(/(\d+)\.\.\.(\d+)/g, (m, a, b) => {
    if (rank === null || rank === undefined) return `<b class="gw1-var">${a}...${b}</b>`;
    return `<b class="gw1-var" title="${a}...${b}">${scaleAt(Number(a), Number(b), rank)}</b>`;
  });
  return s;
}

const fmtNum = (n) => {
  if (!n) return '';
  const q = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[n];
  if (q) return q;
  const i = Math.floor(n), f = n - i;
  return f ? `${i}${{ 0.25: '¼', 0.5: '½', 0.75: '¾' }[f] || f.toFixed(2).slice(1)}` : String(n);
};

/** Coûts de la compétence (icônes officielles), dans l'ordre du jeu. */
export function costsHtml(s) {
  const c = [];
  if (s.upkeep) c.push(['upkeep', s.upkeep > 0 ? `+${s.upkeep}` : s.upkeep, t('gw1.cost.upkeep')]);
  if (s.energy) c.push(['energy', s.energy, t('gw1.cost.energy')]);
  if (s.adrenaline) c.push(['adrenaline', s.adrenaline, t('gw1.cost.adrenaline')]);
  if (s.sacrifice) c.push(['sacrifice', `${s.sacrifice}%`, t('gw1.cost.sacrifice')]);
  if (s.overcast) c.push(['overcast', s.overcast, t('gw1.cost.overcast')]);
  if (s.activation) c.push(['activation', fmtNum(s.activation), t('gw1.cost.activation')]);
  if (s.recharge) c.push(['recharge', s.recharge, t('gw1.cost.recharge')]);
  return c.map(([k, v, title]) => `<span class="gw1-cost" title="${esc(title)}">${esc(v)}<img src="assets/gw1/ui/${k}.png" alt=""></span>`).join('');
}

const L = (o) => (o ? o[getLang() === 'en' ? 'en' : 'fr'] : '');

/** Infobulle de compétence au style du jeu. */
export function skillTooltip(s, { rank = null, showEn = false } = {}) {
  const prof = PROFESSIONS[s.prof];
  const attr = ATTRIBUTES[s.attr];
  const desc = showEn ? s.descEn : s.desc;
  return `<div class="gw1-tip ${s.elite ? 'elite' : ''}">
    <div class="gw1-tip-head">
      <img class="gw1-skill ${s.elite ? 'elite' : ''}" src="${skillIcon(s.id)}" alt="">
      <div class="gw1-tip-title"><b>${esc(showEn ? s.nameEn : s.name)}</b>
        <div class="gw1-costs">${costsHtml(s)}</div></div>
    </div>
    <p class="gw1-tip-desc">${formatDesc(desc, rank)}</p>
    <div class="gw1-tip-meta">
      ${s.elite ? `<span class="gw1-elite-tag">${esc(t('gw1.elite'))}</span>` : ''}
      <span>${esc(L(SKILL_TYPES[s.type]))}</span>
      ${attr && s.attr !== 101 ? `<span>${esc(L(attr))}${rank !== null && rank !== undefined ? ` <b>${rank}</b>` : ''}</span>` : ''}
      <span style="color:${prof?.color}">${esc(L(prof))}</span>
      <span class="muted">${esc(L(CAMPAIGNS[s.campaign]))}</span>
      ${s.pvp ? '<span class="gw1-pvp">PvP</span>' : ''}
    </div>
    ${s.frOutdated && !showEn ? `<div class="gw1-tip-warn">${esc(t('gw1.frOutdated'))}</div>` : ''}
  </div>`;
}

/** Bulle flottante partagée (survol d'une icône de compétence). */
let floating = null;
export function attachSkillHover(root, getSkill, opts = () => ({}), { touch = true } = {}) {
  if (!floating) {
    floating = document.createElement('div');
    floating.className = 'gw1-float';
    floating.hidden = true;
    document.body.appendChild(floating);
  }
  const move = (ev) => {
    if (floating.classList.contains('sticky')) return;
    const w = floating.offsetWidth, h = floating.offsetHeight;
    let x = ev.clientX + 16, y = ev.clientY + 16;
    if (x + w > window.innerWidth - 8) x = ev.clientX - w - 16;
    if (y + h > window.innerHeight - 8) y = Math.max(8, window.innerHeight - h - 8);
    floating.style.transform = `translate(${x}px, ${y}px)`;
  };
  // v0.52 : au doigt (Android), pas de survol — la bulle reste affichée après un appui, jusqu'à un appui ailleurs.
  const isMouse = (ev) => ev.pointerType === 'mouse';
  root.addEventListener('pointerover', (ev) => {
    if (!isMouse(ev) || floating.classList.contains('sticky')) return;
    const el = ev.target.closest('[data-skill]');
    if (!el) return;
    const s = getSkill(Number(el.dataset.skill));
    if (!s) return;
    floating.innerHTML = skillTooltip(s, opts(el));
    floating.hidden = false;
    move(ev);
  });
  root.addEventListener('pointermove', (ev) => { if (isMouse(ev) && !floating.hidden) move(ev); });
  root.addEventListener('pointerout', (ev) => { if (isMouse(ev) && !floating.classList.contains('sticky') && ev.target.closest('[data-skill]')) floating.hidden = true; });
  let lastType = 'mouse';
  const onDown = (ev) => { lastType = ev.pointerType; };
  root.addEventListener('pointerdown', onDown, true);
  const onClick = (ev) => {
    if (!touch || lastType === 'mouse') return;
    const el = ev.target.closest('[data-skill]');
    const s = el && getSkill(Number(el.dataset.skill));
    if (!s) return;
    floating.innerHTML = skillTooltip(s, opts(el));
    floating.style.transform = '';
    floating.classList.add('sticky');
    floating.hidden = false;
    setTimeout(() => document.addEventListener('pointerdown', outside, true));
  };
  root.addEventListener('click', onClick);
  return () => { hideSkillHover(); };
}
function outside(ev) {
  if (floating && floating.contains(ev.target)) return;
  // un appui sur une autre compétence remplace la bulle (géré par le clic) ; ailleurs, on ferme
  if (ev.target.closest && ev.target.closest('[data-skill]')) return;
  hideSkillHover();
}
export const hideSkillHover = () => { if (floating) { floating.hidden = true; floating.classList.remove('sticky'); } document.removeEventListener('pointerdown', outside, true); };
