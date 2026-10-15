// Moteur de rendu des guides au gabarit Hardstuck (CDCF End-Game v2.0, § 3) + validateur (§ 7.2).
// Entrée : un guide de data/eg-guides.js (ou un guide « legacy » de data/raid-guides.js converti par fromLegacy()).
// Sortie : HTML complet de la page de guide, identique pour raids, rencontres de raid, fractales et donjons.

import { esc } from '../util.js';
import { diagramHtml, clipHtml, setDiagramsPlaying } from './eg-diagram.js';
import { textureFor } from '../data/eg-textures.js';
import { arenaFor } from './eg-arenas.js';
import { photoFor, PHOTO_CREDIT } from '../data/eg-photos.js';
import { EG_ASSETS } from '../data/eg-assets.js';
import { EFFECTS } from './skill-render.js';
import { ROLES2 } from '../data/eg-roles.js';

const T = (o, lang) => (o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.fr ?? ''));
const effectByName = (name) => EFFECTS.find((e) => e.en.toLowerCase() === String(name).toLowerCase() || e.fr.toLowerCase() === String(name).toLowerCase());

export { validateGuide } from './eg-schema.js';

// ---------------------------------------------------------------- adaptateur des anciens guides de raid
/** Convertit un guide v1 (raid-guides.js) vers le gabarit, en marquant ce qui manque (schémas, plages de PV). */
export function fromLegacy(id, g, boss) {
  const L = (fr, en) => ({ fr, en });
  const lg = (k) => ({ fr: g.fr?.[k], en: g.en?.[k] });
  const roleMap = { tank: 'tank', hAlac: 'healAlac', hQuick: 'healQuick', aDps: 'adps', qDps: 'qdps', pDps: 'pdps', cDps: 'cdps', kite: 'kite' };
  const mechanics = {};
  (g.fr?.mechanics || []).forEach((m, i) => {
    const en = g.en?.mechanics?.[i] || m;
    mechanics[`m${i}`] = { name: L(m.name, en.name), aka: [], text: L(m.text, en.text), todo: null, sev: m.sev, legacy: true };
  });
  const hpOf = (name) => { const m = String(name).match(/(\d+)\s*%?\s*(?:→|->|-|–)\s*(\d+)/); return m ? [+m[1], +m[2]] : null; };
  const phases = (g.fr?.phases || []).map((ph, i) => { const en = g.en?.phases?.[i] || ph; return { kind: /sépar|split|interm/i.test(ph.name) ? 'intermission' : 'phase', name: L(ph.name, en.name), hp: hpOf(ph.name), intro: L(ph.text, en.text), sequence: [], mechanics: [] }; });
  return {
    kind: 'raid', group: g.wing, name: L(boss?.fr || id, boss?.en || id), nick: boss?.nick || g.nick || [], image: g.image, legacy: true,
    links: { hardstuck: '', wiki: g.wiki, snowcrows: '' }, video: g.video,
    attrs: { hp: g.hp, enrage: g.enrage, tank: g.comp?.some((c) => c[0] === 'tank' && c[1] > 0) ? 'toughness' : 'none', requires: [], recommended: [], conditions: [] },
    prereq: null,
    comp: { squad: 10, variants: [{ id: 'accessible', name: L('Composition type', 'Typical composition'), roles: (g.comp || []).filter((c) => c[1] > 0).map(([r, n, nfr, nen]) => ({ role: roleMap[r] || 'dps', n, note: L(nfr, nen), builds: [] })), offheal: null }],
      bossRoles: (g.fr?.roles || []).map((r, i) => ({ role: 'special', label: L(r.role, g.en?.roles?.[i]?.role), text: L(r.text, g.en?.roles?.[i]?.text) })) },
    mechanics, base: Object.keys(mechanics), phases,
    summary: lg('summary'), calls: { fr: g.fr?.calls, en: g.en?.calls }, brief: lg('brief'),
    strategies: [], cm: g.fr?.cm ? { text: lg('cm'), diffs: [] } : null, achievements: [], pitfalls: [], rev: g.rev, reviewer: null,
  };
}

// ---------------------------------------------------------------- rendu
/** Animations des schémas : préférence mémorisée (clé tc.egAnim), sinon « réduire les animations » du système. */
export function animOn() {
  try { const v = localStorage.getItem('tc.egAnim'); if (v === '0') return false; if (v === '1') return true; } catch { /* ignore */ }
  return !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
}
/** Captures du wiki sous les schémas : préférence mémorisée (clé tc.egPhoto), activée par défaut. */
export function photoOn() {
  try { return localStorage.getItem('tc.egPhoto') !== '0'; } catch { return true; }
}
/** Capture résolue pour une rencontre (asset local présent), prête pour diagramHtml. */
function resolvePhoto(id) {
  const p = photoFor(id);
  if (!p || !EG_ASSETS.has(p.key)) return null;
  return { src: `assets/gw2/eg/${p.key}.webp`, fit: p.fit, pos: p.pos, zoom: p.zoom, credit: PHOTO_CREDIT };
}
const TANK = { toughness: { fr: 'Robustesse la plus élevée', en: 'Highest toughness' }, proximity: { fr: 'Proximité (le plus proche)', en: 'Proximity (closest player)' }, none: { fr: 'Aucun tank', en: 'No tank' } };

function effectsHtml(list = []) {
  return list.map((n) => { const e = effectByName(n); return e ? `<img class="egg-fx" src="${esc(e.icon)}" alt="${esc(e.en)}" title="${esc(e.fr)} · ${esc(e.en)}" loading="lazy">` : `<span class="egg-fxn">${esc(n)}</span>`; }).join('');
}

function mechCard(id, m, lang, tx, texture, arenaLib, photo = null) {
  const illu = m.clip ? clipHtml(m.clip, T(m.name, lang)) : m.diagram ? diagramHtml(m.diagram, { lang, title: T(m.name, lang), texture, anim: true, arena: arenaLib, photo }) : `<div class="egg-noillu">${esc(tx('Schéma à venir', 'Diagram coming'))}</div>`;
  return `<article class="egg-mech ${m.sev || ''}" id="mech-${esc(id)}">
    <div class="egg-mhead"><h4>${esc(T(m.name, lang))}</h4>${m.aka?.length ? `<small>${esc(tx('Connu sous le nom de', 'Known as'))} : <b>${esc(m.aka.join(', '))}</b></small>` : ''}${effectsHtml(m.effects)}</div>
    <div class="egg-mbody">
      <div class="egg-millu">${illu}</div>
      <div class="egg-mtxt">
        <p>${esc(T(m.text, lang))}</p>
        ${m.todo ? `<div class="egg-todo"><b>${esc(tx('Que faire', 'What to do'))}</b><span>${esc(T(m.todo, lang))}</span></div>` : ''}
        ${m.warn ? `<div class="egg-warn"><b>${esc(tx('Attention', 'Watch out'))}</b><span>${esc(T(m.warn, lang))}</span></div>` : ''}
      </div>
    </div>
  </article>`;
}

/**
 * Rend un guide complet.
 * @param g       guide au gabarit
 * @param opts    { lang, tx, buildLink(slug, roleKey) → html, headerExtra, titleOverride }
 */
export function renderGuide(g, { lang = 'fr', tx = (fr, en) => (lang === 'en' ? en : fr), buildLink = () => '', hero = '', aside = '', id = '' } = {}) {
  const a = g.attrs || {};
  const texture = textureFor(id, g);
  const arenaLib = arenaFor(id, g);
  const photo = resolvePhoto(id);
  const S = (fr, en) => esc(tx(fr, en));
  const sections = [];
  const toc = [];
  const sec = (id, title, html, { toc: inToc = true } = {}) => { if (!html) return; if (inToc) toc.push([id, title]); sections.push(`<section class="egg-sec" id="egg-${id}"><h3>${esc(title)}</h3>${html}</section>`); };

  // encadré d'attributs (END-18)
  const attrRows = [
    a.enrage && [tx('Enrage', 'Enrage'), T(a.enrage, lang)],
    a.tank && [tx('Tank', 'Tank'), T(TANK[a.tank] || { fr: a.tank, en: a.tank }, lang)],
    a.hp && [tx('Points de vie', 'Health'), T(a.hp, lang)],
    a.defiance && [tx('Barre de défiance', 'Defiance bar'), T(a.defiance, lang)],
    a.requires?.length && [tx('Requis', 'Requires'), `<ul>${a.requires.map((x) => `<li>${esc(T(x, lang))}</li>`).join('')}</ul>`],
    a.recommended?.length && [tx('Recommandé', 'Recommended'), `<ul>${a.recommended.map((x) => `<li>${esc(T(x, lang))}</li>`).join('')}</ul>`],
    a.conditions?.length && [tx('Conditions notables', 'Notable conditions'), `<ul>${a.conditions.map((x) => `<li>${esc(T(x, lang))}</li>`).join('')}</ul>`],
    a.fractal && [tx('Fractale', 'Fractal'), `${tx('Niveaux', 'Scales')} ${esc(a.fractal.scales.join(', '))} · ${tx('Résistance à l’agonie', 'Agony resistance')} ${esc(T(a.fractal.ar, lang))}${a.fractal.instabilities ? ` · ${tx('Instabilités', 'Instabilities')} : ${esc(T(a.fractal.instabilities, lang))}` : ''}`],
  ].filter(Boolean);
  const attrBox = `<div class="egg-attrs">${attrRows.map(([k, v]) => `<div><span>${esc(k)}</span><div>${/^<ul>/.test(v) ? v : esc(v)}</div></div>`).join('')}</div>`;

  // prérequis (END-19)
  if (g.prereq) {
    const P = g.prereq;
    sec('prereq', tx('Avant d’y aller', 'Before you go'), `<div class="egg-prereq">
      ${P.gear ? `<div><b>${S('Équipement minimal', 'Minimum gear')}</b><span>${esc(T(P.gear, lang))}</span></div>` : ''}
      ${P.consumables ? `<div><b>${S('Consommables', 'Consumables')}</b><span>${esc(T(P.consumables, lang))}</span></div>` : ''}
      ${P.mindset ? `<div><b>${S('État d’esprit', 'Mindset')}</b><span>${esc(T(P.mindset, lang))}</span></div>` : ''}
      ${P.kp ? `<div><b>${S('Kill proof en LFG', 'Kill proof in the LFG')}</b><span>${esc(T(P.kp, lang))}</span></div>` : ''}
    </div>`);
  }

  // composition (END-22, END-25)
  if (g.comp?.variants?.length) {
    const vars = g.comp.variants.map((v, i) => `<div class="egg-variant ${i === 0 ? 'on' : ''}" data-variant="${esc(v.id)}">
      <div class="egg-roles">${v.roles.map((r) => { const R = ROLES2[r.role] || { fr: r.role, en: r.role, col: '#999' };
        return `<div class="egg-role" style="--rc:${R.col}"><b>${r.n}×</b><div><b>${esc(T(R, lang))}</b>${T(r.note, lang) ? `<small>${esc(T(r.note, lang))}</small>` : ''}
          <div class="egg-builds">${(r.builds || []).map((s) => buildLink(s, r.role)).filter(Boolean).join('') || (R.sc ? buildLink(null, r.role) : '')}</div></div></div>`; }).join('')}</div>
      ${v.offheal ? `<div class="egg-offheal"><b>${S('Soins bonus (off-heal) recommandés', 'Off-heal recommended')}</b><span>${esc(T(v.offheal, lang))}</span></div>` : ''}
    </div>`).join('');
    const tabs = g.comp.variants.length > 1 ? `<div class="eg2-seg egg-vtabs">${g.comp.variants.map((v, i) => `<button type="button" class="${i === 0 ? 'on' : ''}" data-vtab="${esc(v.id)}">${esc(T(v.name, lang))}</button>`).join('')}</div>` : '';
    const bossRoles = g.comp.bossRoles?.length ? `<h4>${S('Rôles propres à cette rencontre', 'Roles specific to this encounter')}</h4><div class="egg-broles">${g.comp.bossRoles.map((r) => `<div class="egg-brole" style="--rc:${ROLES2[r.role]?.col || '#d9a441'}"><b>${esc(r.label ? T(r.label, lang) : T(ROLES2[r.role] || { fr: r.role, en: r.role }, lang))}</b><span>${esc(T(r.text, lang))}</span></div>`).join('')}</div>` : '';
    sec('comp', tx(`Composition et rôles (${g.comp.squad} joueurs)`, `Composition and roles (${g.comp.squad} players)`), `${tabs}${vars}${bossRoles}`);
  }

  // mécaniques de base (END-20, END-21)
  const mechs = g.mechanics || {};
  if (g.base?.length) sec('base', tx('Mécaniques de base', 'Core mechanics'), `<p class="egg-hint">${S('Présentes pendant tout le combat ; les phases y renvoient.', 'Present throughout the fight; the phases refer to them.')}</p>${g.base.map((k) => mechCard(k, mechs[k], lang, tx, texture, arenaLib, photo)).join('')}`);

  // phases
  if (g.phases?.length) {
    const shown = new Set(g.base || []);
    const html = g.phases.map((ph, i) => {
      const hp = Array.isArray(ph.hp) ? (ph.hp[0] === ph.hp[1] ? `${ph.hp[0]} %` : `${ph.hp[0]} → ${ph.hp[1]} %`) : tx('plage de PV à préciser', 'HP range to be set');
      const own = (ph.mechanics || []).filter((k) => !shown.has(k)); own.forEach((k) => shown.add(k));
      const refs = (ph.mechanics || []).filter((k) => !own.includes(k));
      return `<article class="egg-phase ${ph.kind}" id="phase-${i}">
        <header><span class="egg-pnum">${ph.kind === 'intermission' ? '◆' : i + 1}</span><h4>${esc(T(ph.name, lang))}</h4><span class="egg-php">${esc(hp)}</span></header>
        ${T(ph.intro, lang) ? `<p>${esc(T(ph.intro, lang))}</p>` : ''}
        ${ph.sequence?.length ? `<ol class="egg-seq">${ph.sequence.map((s) => `<li>${esc(T(s, lang))}</li>`).join('')}</ol>` : ''}
        ${refs.length ? `<div class="egg-refs">${S('Mécaniques', 'Mechanics')} : ${refs.map((k) => `<a href="#mech-${esc(k)}" data-mech="${esc(k)}">${esc(T(mechs[k]?.name, lang))}</a>`).join(' · ')}</div>` : ''}
        ${own.map((k) => mechCard(k, mechs[k], lang, tx, texture, arenaLib, photo)).join('')}
      </article>`;
    }).join('');
    sec('phases', tx('Déroulement par phase', 'Phase by phase'), html);
  }
  // mécaniques jamais référencées (legacy)
  const orphan = Object.keys(mechs).filter((k) => !(g.base || []).includes(k) && !(g.phases || []).some((ph) => (ph.mechanics || []).includes(k)));
  if (orphan.length && !g.base?.length) sec('mechs', tx('Mécaniques à connaître', 'Key mechanics'), orphan.map((k) => mechCard(k, mechs[k], lang, tx, texture, arenaLib, photo)).join(''));

  // stratégies, CM, succès, pièges (END-23)
  if (g.strategies?.length) sec('strat', tx('Stratégies et variantes', 'Strategies and variants'), `<div class="egg-strats">${g.strategies.map((s) => `<div class="egg-strat"><b>${esc(T(s.name, lang))}</b><span class="pro">＋ ${esc(T(s.pros, lang))}</span><span class="con">－ ${esc(T(s.cons, lang))}</span></div>`).join('')}</div>`);
  if (g.cm) sec('cm', tx('Mode défi', 'Challenge mode'), `<p>${esc(T(g.cm.text, lang))}</p>${g.cm.diffs?.length ? `<ul>${g.cm.diffs.map((d) => `<li>${esc(T(d, lang))}</li>`).join('')}</ul>` : ''}`);
  else if (g.kind === 'raid' && !g.legacy) sec('cm', tx('Mode défi', 'Challenge mode'), `<p class="muted">${S('Pas de mode défi pour cette rencontre.', 'No challenge mode for this encounter.')}</p>`);
  if (g.achievements?.length) sec('ach', tx('Succès', 'Achievements'), `<ul class="egg-ach">${g.achievements.map((x) => `<li><b>${esc(T(x.name, lang))}</b><span>${esc(T(x.text, lang))}</span></li>`).join('')}</ul>`);
  if (g.pitfalls?.length) sec('pitfalls', tx('Pièges et bugs connus', 'Pitfalls and known bugs'), `<ul class="egg-pit">${g.pitfalls.map((x) => `<li>${esc(T(x, lang))}</li>`).join('')}</ul>`);

  // résumé / briefing des anciens guides
  if (g.legacy && T(g.summary, lang)) sections.unshift(`<section class="egg-sec eg2-g30"><h3>${S('En 30 secondes', 'In 30 seconds')}</h3><p>${esc(T(g.summary, lang))}</p></section>`);
  if (g.legacy && T(g.brief, lang)) sec('brief', tx('Briefing à coller', 'Squad briefing'), `<pre class="eg2-brief">${esc(T(g.brief, lang))}</pre><button type="button" class="btn primary" data-copy-brief>📋 ${S('Copier le briefing', 'Copy briefing')}</button>`);

  // pied (END-24)
  const links = g.links || {};
  const foot = `<footer class="egg-foot">
    ${g.video?.id ? `<div class="eg2-video" data-vid="${esc(g.video.id)}"><button type="button" class="eg2-vthumb" title="${S('Lire la vidéo', 'Play video')}"><img src="https://i.ytimg.com/vi/${esc(g.video.id)}/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></button>
      <div class="eg2-vmeta"><small>${S('Vidéo complète (en anglais)', 'Full video')} · <b>${esc(g.video.channel || '')}</b></small><a href="https://www.youtube.com/watch?v=${esc(g.video.id)}" target="_blank" rel="noopener">${S('Ouvrir dans le navigateur', 'Open in browser')} ↗</a></div></div>` : ''}
    <div class="egg-links">
      ${links.hardstuck ? `<a class="btn" href="${esc(links.hardstuck)}" target="_blank" rel="noopener">${S('Guide complet sur Hardstuck', 'Full guide on Hardstuck')} ↗</a>` : ''}
      ${links.wiki ? `<a class="btn" href="${esc(links.wiki)}" target="_blank" rel="noopener">Wiki ↗</a>` : ''}
      ${links.snowcrows ? `<a class="btn" href="${esc(links.snowcrows)}" target="_blank" rel="noopener">Snow Crows ↗</a>` : ''}
      <button type="button" class="btn primary" data-report="${esc(S('Guide', 'Guide'))} : ${esc(T(g.name, lang))}" data-report-kind="info">⚠ ${S('Signaler une erreur', 'Report an error')}</button>
    </div>
    <small class="muted">${S('Révisé le', 'Revised')} ${esc(g.rev || '—')}${g.reviewer ? ` · ${esc(T(g.reviewer, lang))}` : ''} · ${S('Textes et schémas rédigés pour GW2 Tyria Companion ; structure inspirée de hardstuck.gg ; valeurs du Guild Wars 2 Wiki.', 'Texts and diagrams written for Tyria Companion; structure inspired by hardstuck.gg; values from the Guild Wars 2 Wiki.')}</small>
  </footer>`;

  const animBtn = `<button type="button" class="egg-anim ${animOn() ? 'on' : ''}" data-anim title="${S('Animer les schémas (télégraphes, déplacements)', 'Animate the diagrams (telegraphs, movement)')}">${animOn() ? '⏸' : '▶'} ${S('Animations', 'Animations')}</button>`;
  const photoBtn = photo ? `<button type="button" class="egg-anim ${photoOn() ? 'on' : ''}" data-photo-toggle title="${S('Afficher la capture du wiki sous les schémas', 'Show the wiki screenshot under the diagrams')}">🖼 ${S('Capture', 'Screenshot')}</button>` : '';
  const tocHtml = toc.length ? `<nav class="egg-toc"><b>${S('Sommaire', 'Contents')}</b>${toc.map(([id, title]) => `<a href="#egg-${esc(id)}" data-toc="${esc(id)}">${esc(title)}</a>`).join('')}${animBtn}${photoBtn}</nav>` : '';
  return `<div class="egg ${photoOn() ? '' : 'no-photo'}">${aside}<div class="egg-main">${hero}${attrBox}${tocHtml}${sections.join('')}${foot}</div></div>`;
}

/** Comportements de la page (onglets de composition, sommaire, vidéo). */
export function bindGuide(el) {
  el.querySelectorAll('[data-vtab]').forEach((b) => b.addEventListener('click', () => {
    el.querySelectorAll('[data-vtab]').forEach((x) => x.classList.toggle('on', x === b));
    el.querySelectorAll('[data-variant]').forEach((v) => v.classList.toggle('on', v.dataset.variant === b.dataset.vtab));
  }));
  el.querySelectorAll('[data-toc], [data-mech]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = el.querySelector(a.getAttribute('href'));
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (target) { target.classList.add('egg-flash'); setTimeout(() => target.classList.remove('egg-flash'), 1200); }
  }));
  el.querySelector('[data-anim]')?.addEventListener('click', (e) => {
    const on = !animOn();
    try { localStorage.setItem('tc.egAnim', on ? '1' : '0'); } catch { /* ignore */ }
    e.currentTarget.classList.toggle('on', on); e.currentTarget.textContent = `${on ? '⏸' : '▶'} ${e.currentTarget.textContent.replace(/^[⏸▶]\s*/, '')}`;
    setDiagramsPlaying(el, on);
  });
  if (!animOn()) setDiagramsPlaying(el, false);
  el.querySelector('[data-photo-toggle]')?.addEventListener('click', (e) => {
    const on = !photoOn();
    try { localStorage.setItem('tc.egPhoto', on ? '1' : '0'); } catch { /* ignore */ }
    e.currentTarget.classList.toggle('on', on);
    el.querySelector('.egg')?.classList.toggle('no-photo', !on);
  });
  // Visionneuse de la capture (crédit cliquable sous le schéma) — un seul écouteur par conteneur.
  if (el.dataset.dgLightbox) return;
  el.dataset.dgLightbox = '1';
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (!b) return;
    const lb = document.createElement('div');
    lb.className = 'dg-lightbox';
    lb.innerHTML = `<figure><img src="${esc(b.dataset.photo)}" alt=""><figcaption>${esc(b.textContent.replace(/^🖼\s*/, ''))} · <a href="https://wiki.guildwars2.com/" target="_blank" rel="noopener">wiki.guildwars2.com ↗</a></figcaption></figure>`;
    lb.addEventListener('click', (ev) => { if (ev.target.tagName !== 'A') lb.remove(); });
    document.body.appendChild(lb);
  });
  const v = el.querySelector('.eg2-video');
  v?.querySelector('.eg2-vthumb')?.addEventListener('click', () => {
    v.querySelector('.eg2-vthumb').outerHTML = `<div class="eg2-vframe"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.dataset.vid)}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  });
}
