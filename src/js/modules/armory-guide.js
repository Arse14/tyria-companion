// Armurerie légendaire — guide détaillé des collections et des succès (v0.85).
//
// Chaque collection liée à la légendaire devient une fiche complète :
//  - résumé rédigé (collections longues), prérequis de contenu (extension, saison) vérifiés sur le compte
//    quand l'API le permet, et prérequis du guide du Bus Magique ;
//  - chaque objectif se déplie en « Comment l'obtenir » : indice du jeu, chaîne d'obtention tirée des
//    recettes (succès qui le donne et ses objectifs restants, marchand et coût comparé au portefeuille,
//    conteneur, recyclage, Forge mystique, fabrication, comptoir) ;
//  - puis « Où le trouver » (à la demande) : passage du Bus Magique consacré à l'objet, section
//    Acquisition du wiki (lieux, quantités, taux d'obtention quand ils sont publiés), notes, et la page de
//    la créature / du PNJ / de la ressource concernée ; lieux résolus en carte, secteur et point de
//    passage le plus proche (code à copier, ouverture sur la carte de l'appli) ;
//  - guide complet du succès (Bus Magique, sinon wiki), vidéos, bouton de signalement.
// Les collections imbriquées (objectif = récompense d'une autre collection) sont rangées sous leur
// collection parente, et un ordre conseillé est proposé (les sous-collections d'abord).

import { t, tr, getLang } from '../i18n.js';
import * as state from '../state.js';
import { esc, coins, fmtNumber, itemLabel } from '../util.js';
import { loading, copyWithToast } from '../ui.js';
import { has } from '../session.js';
import { modal } from '../gw3/ui.js';
import * as A from '../achievements.js';
import { openBusPage } from '../bus-reader.js';
import { vendorInfo, recipeOf, COIN_CURRENCY } from '../craft.js';
import { openFeedback } from '../feedback.js';
import { achGuide, guideSnippet, guidePrereqs, itemWiki, placeWiki, vendorWiki, resolvePlace, resolveCodes, openOnMap, busItemPassage, frenchWiki } from '../leg-guide.js';
import { noteFor, contentOf } from '../data/leg-notes.js';
import { miniMap } from '../minimap.js';

/** Manières d'obtenir « à la main » du référentiel (anglais) → libellés. */
const CUSTOM_KIND = { Charge: { fr: 'Charge', en: 'Charge' }, DoubleClick: { fr: 'Double-clic', en: 'Double-click' }, Interaction: { fr: 'Interaction', en: 'Interaction' }, Salvage: { fr: 'Recyclage', en: 'Salvage' } };
const ICON = { craft: '🔨', forge: '🔮', vendor: '🛒', container: '📦', achievement: '🏆', collection: '📜', custom: '♻', unlock: '👕' };
const strip = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- état des collections
export function collState(d, id) {
  const a = d.achDefs.get(id), p = d.ach.get(id);
  const max = a?.tiers?.length ? a.tiers[a.tiers.length - 1].count : (a?.bits || []).length || 1;
  const cur = p?.done ? max : Math.min(p?.current ?? (p?.bits?.length || 0), max);
  return { a, p, max, cur, done: !!p?.done };
}

/** Collections de la fiche, rangées : parentes puis leurs sous-collections ; ordre conseillé (sous-collections d'abord). */
export function collectionLayout(d, collIds, treeAch) {
  const parent = new Map();
  collIds.forEach((id) => {
    const node = treeAch.get(id);
    (node?.children || []).forEach((c) => {
      const sub = c.recipe?.source === 'achievement' ? c.children.find((x) => x.kind === 'achievement') : null;
      if (sub && collIds.includes(sub.id) && sub.id !== id && !parent.has(sub.id)) parent.set(sub.id, id);
    });
  });
  const kids = (id) => collIds.filter((x) => parent.get(x) === id);
  const rows = [];
  const walk = (id, depth) => { rows.push({ id, depth, parent: parent.get(id) || null }); kids(id).forEach((k) => walk(k, depth + 1)); };
  collIds.filter((id) => !parent.has(id)).forEach((id) => walk(id, 0));
  const order = [];
  const post = (id) => { kids(id).forEach(post); if (!collState(d, id).done) order.push(id); };
  collIds.filter((id) => !parent.has(id)).forEach(post);
  return { rows, order: byPrereqs(d, order), parent };
}

/** v0.92 — prérequis du jeu d'une collection (champ « prerequisites » de l'API) pas encore terminés. */
export function missingPrereqs(d, id) {
  if (!has('progression')) return [];
  return (d.achDefs.get(id)?.prerequisites || []).filter((p) => d.achDefs.has(p) && !collState(d, p).done);
}

/** v0.92 — l'ordre conseillé respecte les prérequis du jeu : une collection verrouillée (ex. « Aurora II :
 *  renforcement » tant que « Aurora : éveil » n'est pas terminée) passe après celles qui la débloquent. */
function byPrereqs(d, order) {
  const left = [...order];
  const out = [];
  while (left.length) {
    const k = left.findIndex((id) => !(d.achDefs.get(id)?.prerequisites || []).some((p) => left.includes(p)));
    out.push(...left.splice(k < 0 ? 0 : k, 1)); // k < 0 : boucle de prérequis (ne devrait pas arriver)
  }
  // une collection dont un prérequis hors de la fiche n'est pas terminé ne peut pas être « à commencer »
  const ready = out.filter((id) => !missingPrereqs(d, id).length);
  return [...ready, ...out.filter((id) => !ready.includes(id))];
}

// ---------------------------------------------------------------- chaîne d'obtention (synchrone)
/** Nœud « pseudo » pour un objet hors de l'arbre de la légendaire : recette du référentiel, sans quantités. */
function pseudo(kind, id, depth = 0) {
  const recipe = depth < 3 ? recipeOf(kind, id) : null;
  return {
    kind, id, need: 1, rem: 1, recipe, action: recipe ? 'craft' : 'untradable',
    children: (recipe?.ingredients || []).map((c) => (c.kind === 'item' || c.kind === 'achievement' ? pseudo(c.kind, c.id, depth + 1) : { ...c, need: c.count, rem: c.count, children: [] })),
  };
}

function ingName(d, n) {
  if (n.kind === 'item') return itemLabel(d.items.get(n.id) || { name: `#${n.id}` }, n.need > 1 ? n.need : undefined);
  if (n.kind === 'currency') {
    if (n.id === COIN_CURRENCY) return coins(n.need);
    const c = d.currencyMap.get(n.id);
    const have = d.wallet ? d.wallet.get(n.id) || 0 : null;
    return `${c?.icon ? `<img class="icon" src="${esc(c.icon)}" alt="">` : ''}<span>${fmtNumber(n.need)} × ${esc(c?.name || `#${n.id}`)}</span>${have != null ? ` <span class="small ${have >= n.need ? 'done' : 'muted'}">(${esc(t('lgx.youHave', { n: fmtNumber(have) }))})</span>` : ''}`;
  }
  if (n.kind === 'achievement') return `🏆 ${esc(d.achDefs.get(n.id)?.name || `#${n.id}`)}`;
  if (n.kind === 'skin') return `👕 ${esc(d.skinDefs.get(n.id)?.name || `#${n.id}`)}`;
  return esc(n.label ? (n.label.fr || n.label.en) : `#${n.id}`);
}
const ingList = (d, n) => n.children.map((c) => ingName(d, c)).join(' · ');

/** Étapes « Comment l'obtenir » d'un nœud (objet), de l'action finale vers ce qu'il faut réunir. */
function chain(d, n, depth = 0) {
  if (!n || depth > 4) return [];
  const out = [];
  const r = n.recipe;
  const name = n.kind === 'item' ? `<b>${esc(d.items.get(n.id)?.name || `#${n.id}`)}</b>` : ingName(d, n);
  if (n.action === 'buy' && n.kind === 'item') {
    const unit = d.price(n.id);
    out.push(`🛒 ${t('lgx.how.buy', { what: name, price: unit ? coins(unit) : '?' })}`);
    if (!r) return out;
  }
  if (!r) {
    if (n.kind === 'item' && n.rem > 0) out.push(`🔎 ${t('lgx.how.noRecipe', { what: name })}`);
    return out;
  }
  const sub = (c) => chain(d, c, depth + 1);
  switch (r.source) {
    case 'achievement': {
      const a = n.children.find((c) => c.kind === 'achievement');
      const def = a && d.achDefs.get(a.id);
      const st = a ? collState(d, a.id) : null;
      out.push(`🏆 ${t('lgx.how.reward', { what: name, ach: `<b>${esc(def?.name || `#${a?.id}`)}</b>` })}${st && has('progression') ? ` <span class="lgx-prog">${st.cur}/${st.max}</span>` : ''}
        ${a ? ` <button type="button" class="lgx-link" data-goach="${a.id}">${esc(t('lgx.goAch'))}</button>` : ''}`);
      break;
    }
    case 'vendor': {
      const v = vendorInfo(r.vendor);
      // lieux du référentiel en anglais : en français, seules les pastilles (cartes et secteurs traduits) du bloc ci-dessous
      out.push(`🛒 ${t('lgx.how.vendor', { what: name, vendor: v ? `<b>${esc(v.name)}</b>` : '?' })}${v?.locations?.length && getLang() === 'en' ? ` <span class="small muted">📍 ${esc(v.locations.join(', '))}</span>` : ''}
        ${n.children.length ? `<div class="small lgx-cost">${esc(t('lgx.cost'))} ${ingList(d, n)}</div>` : ''}
        ${v ? `<div class="lgx-vendor" data-vendor="${esc(r.vendor)}"></div>` : ''}`);
      (r.req || []).forEach((q) => { if (q.kind === 'achievement') out.push(`🔒 ${t('lgx.how.reqAch', { ach: `<b>${esc(d.achDefs.get(q.id)?.name || `#${q.id}`)}</b>` })}`); });
      n.children.filter((c) => c.kind === 'item' && c.rem > 0).forEach((c) => out.push(...sub(c)));
      break;
    }
    case 'container': {
      const c = n.children[0];
      out.push(`📦 ${t('lgx.how.container', { what: name, from: c ? ingName(d, { ...c, need: 1 }) : '?' })}${r.chance ? ` <span class="badge">${esc(t('leg.step.chance'))}</span>` : ''}`);
      if (c) out.push(...sub(c));
      break;
    }
    case 'custom': {
      const c = n.children[0];
      out.push(`♻ ${t(r.custom === 'Salvage' ? 'lgx.how.salvage' : 'lgx.how.custom', { what: name, from: c ? ingName(d, { ...c, need: 1 }) : '?', kind: esc(tr(CUSTOM_KIND[r.custom]) || r.custom || '') })}`);
      if (c) out.push(...sub(c));
      break;
    }
    case 'forge':
      out.push(`🔮 ${t('lgx.how.forge', { what: name, list: ingList(d, n) })}`);
      break;
    case 'collection':
      out.push(`📜 ${t('lgx.how.collection', { what: name })}`);
      break;
    case 'unlock':
      out.push(`👕 ${t('lgx.how.unlock', { what: name })}`);
      break;
    default:
      out.push(`🔨 ${t(r.rating ? 'lgx.how.craft' : 'lgx.how.craftAny', { what: name, disc: esc((r.disciplines || []).map((x) => t(`craft.${x}`, {}, x)).join(' / ') || t('leg.step.anyDisc')), lvl: r.rating })}
        <div class="small lgx-cost">${esc(t('leg.step.needs'))} ${ingList(d, n)}</div>`);
  }
  return out;
}

// ---------------------------------------------------------------- fiche d'une collection
function bitRow(d, id, i, b, node, done) {
  const a = d.achDefs.get(id);
  const ok = done || (d.ach.get(id)?.bits || []).includes(i);
  const it = b.type === 'Item' ? d.items.get(b.id) : null;
  const label = b.type === 'Item' ? itemLabel(it || { name: b.text || `#${b.id}` }) : b.type === 'Skin' ? `👕 ${esc(d.skinDefs.get(b.id)?.name || b.text || `#${b.id}`)}` : `🎯 ${esc(b.text || '—')}`;
  const inBag = !ok && b.type === 'Item' && d.stockAll && (d.stockAll.get(b.id) || 0) > 0;
  // Résumé de la source sur la ligne (succès qui le donne, marchand…)
  const r = node?.recipe || (b.type === 'Item' ? recipeOf('item', b.id) : null);
  let short = '';
  if (!ok && r) {
    if (r.source === 'achievement') {
      const sub = (node?.children || []).find((c) => c.kind === 'achievement') || r.ingredients.find((c) => c.kind === 'achievement');
      const st = sub && d.achDefs.get(sub.id) ? collState(d, sub.id) : null;
      short = `🏆 ${esc(t('lgx.short.reward', { ach: d.achDefs.get(sub?.id)?.name || '?' }))}${st && has('progression') ? ` · ${st.cur}/${st.max}` : ''}`;
    } else if (r.source === 'vendor') short = `🛒 ${esc(vendorInfo(r.vendor)?.name || t('leg.kind.vendor'))}`;
    else short = `${ICON[r.source] || ''} ${esc(t(`leg.kind.${r.source}`, {}, r.source))}`;
  } else if (!ok && node?.action === 'buy') short = `🛒 ${esc(t('armory.act.buy'))} ${coins(node.cost)}`;
  const body = `<div class="lgx-bit-body" data-bitbody="${id}:${i}"></div>`;
  const line = `<span class="leg-check">${ok ? '✔' : ''}</span><span class="lgx-bit-l">${label}${b.type !== 'Text' && b.text ? ` <span class="small muted">— ${esc(b.text)}</span>` : ''}</span>
        ${inBag ? `<span class="small arv-inbag">📦 ${esc(t('armory.inBag'))}</span>` : short ? `<span class="small leg-how">${short}</span>` : ''}`;
  if (ok || b.type !== 'Item') return `<li class="lgx-bit ${ok ? 'done' : ''}"><div class="lgx-bit-line">${line}</div></li>`;
  return `<li class="lgx-bit"><details data-bit="${id}:${i}"><summary>${line}<span class="lgx-more small">${esc(t('lgx.how.open'))}</span></summary>${body}</details></li>`;
}

/** Contenu (synchrone) d'un objectif déplié : indice / description de l'objet et chaîne d'obtention. */
function bitBody(d, id, i, node) {
  const b = d.achDefs.get(id)?.bits?.[i];
  if (!b || b.type !== 'Item') return '';
  const it = d.items.get(b.id);
  const n = node || pseudo('item', b.id);
  const steps = chain(d, n);
  const desc = strip(it?.description);
  return `
    ${desc ? `<p class="small lgx-desc">${esc(desc)}</p>` : ''}
    <div class="lgx-hint" data-hint></div>
    <h5>${esc(t('lgx.how.title'))}</h5>
    ${steps.length ? `<ol class="lgx-chain">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>` : `<p class="small muted">${esc(t('lgx.how.unknown'))}</p>`}
    <h5>${esc(t('lgx.where.title'))}</h5>
    <div class="lgx-where" data-where="${b.id}" data-ach="${id}">${loading(t('lgx.where.loading'))}</div>`;
}

export function achCardHtml(d, row, ctx) {
  const { id, depth, parent } = row;
  const { a, max, cur, done: dn } = collState(d, id);
  const node = ctx.treeAch.get(id);
  const bits = node ? node.children : [];
  const hasProg = has('progression');
  const note = noteFor(d.achEn?.get(id)?.name, a.name);
  const isNext = ctx.order[0] === id;
  const bitRows = (a.bits || []).map((b, i) => bitRow(d, id, i, b, bits[i], dn)).join('');
  return `<details class="leg-ach lgx-ach ${dn ? 'done' : ''} ${depth ? 'lgx-sub' : ''}" style="--lgx-depth:${depth}" data-achcard="${id}" ${!dn && isNext ? 'open' : ''}>
    <summary><span class="leg-check">${dn ? '✔' : ''}</span><span><b>${esc(a.name)}</b>${parent ? `<span class="small muted lgx-partof">${esc(t('lgx.partOf', { ach: d.achDefs.get(parent)?.name || '' }))}</span>` : ''}${isNext ? ` <span class="badge lgx-next">${esc(t('lgx.startHere'))}</span>` : ''}</span>
      <span class="small muted">${hasProg ? `${cur}/${max}` : `${max}`}</span>
      <span class="leg-prog"><span style="width:${max ? (cur / max) * 100 : 0}%"></span></span></summary>
    <div class="leg-ach-body">
      <div class="lgx-chips" data-content="${id}"></div>
      ${note ? `<div class="lgx-note"><div class="lgx-note-h">📝 ${esc(t('lgx.note.title'))}${note.reviewed ? '' : ` <span class="small muted">· ${esc(t('lgx.note.draft'))}</span>`}</div>${note.html}</div>` : ''}
      ${a.description ? `<p class="small muted">${esc(strip(a.description))}</p>` : ''}
      ${a.requirement ? `<p class="small"><b>${esc(t('leg.coll.goal'))}</b> ${esc(strip(a.requirement))}</p>` : ''}
      ${!dn && missingPrereqs(d, id).length ? `<p class="small lgx-locked">🔒 ${esc(t('lgx.lockedBy', { ach: missingPrereqs(d, id).map((p) => d.achDefs.get(p)?.name || `#${p}`).join(', ') }))}</p>` : ''}
      <div class="lgx-prereq" data-prereq="${id}"></div>
      ${bitRows ? `<ul class="lgx-bits">${bitRows}</ul>` : ''}
      <details class="lgx-guide" data-guide="${id}"><summary>📖 ${esc(t('lgx.guide.full'))}</summary><div class="lgx-guide-body"></div></details>
      <div class="lgx-foot"><button type="button" class="btn small" data-report="${id}">⚑ ${esc(t('lgx.report'))}</button></div>
    </div></details>`;
}

/** Bandeau « Ordre conseillé ». */
export function orderHtml(d, order) {
  if (order.length < 2) return '';
  return `<div class="lgx-order"><b>${esc(t('lgx.order.title'))}</b>
    <ol>${order.slice(0, 8).map((id, k) => `<li class="${k === 0 ? 'on' : ''}"><button type="button" class="lgx-link" data-goach="${id}">${esc(d.achDefs.get(id)?.name || `#${id}`)}</button></li>`).join('')}${order.length > 8 ? '<li>…</li>' : ''}</ol>
    <p class="small muted">${esc(t('lgx.order.hint'))}</p></div>`;
}

// ---------------------------------------------------------------- chargements à la demande
function playVideo(v) {
  const url = A.videoUrl(v);
  modal(`<div class="gw3-player"><iframe src="${esc(A.videoEmbed(v))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
    <div class="gw3-modal-foot"><span class="small"></span><a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${esc(t('ach.openBrowser'))}</a></div>`, 'video');
}
const SRC = () => ({ bus: t('ach.src.lbm'), tc: t('ach.src.tc'), wikifr: t('ach.src.wikifr'), wikien: t('ach.src.wikien'), api: t('ach.src.api') });
// v0.92.1 — source du Bus Magique : bouton vers l'onglet Succès de l'appli (ou la page lue dans l'appli), jamais le site
const srcLine = (g) => (!g?.url ? '' : g.source === 'bus'
  ? `<button type="button" class="lgx-link small" data-gopage="${esc(g.url)}">🏆 ${esc(t('item.findAch'))}</button>`
  : `<span class="small muted">${esc(t('ach.source'))} : <a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(SRC()[g.source] || g.source)}${g.title ? ` — ${esc(g.title)}` : ''}</a>${g.cachedAt ? ` · ${esc(t('lgx.cached'))}` : ''}</span>`);

async function placeChip(text) {
  const p = await resolvePlace(text).catch(() => null);
  if (!p) return { html: `<span class="lgx-place">📍 ${esc(text)}</span>` };
  const html = `<span class="lgx-place">📍 <b>${esc(p.map.name)}</b>${p.sector ? ` › ${esc(p.sector.name)}` : ''}
    ${p.wp ? `<button type="button" class="lgx-wp" data-copy="${esc(p.wp.code)}" title="${esc(t('lgx.wp.copyT'))}">⛳ ${esc(p.wp.name)} <code>${esc(p.wp.code)}</code></button>` : ''}
    <button type="button" class="lgx-link" data-map='${esc(JSON.stringify({ map: p.map.id, coord: p.coord, poi: p.wp?.id || null }))}'>🗺 ${esc(t('lgx.wp.map'))}</button></span>`;
  const marks = [{ x: p.coord[0], y: p.coord[1], kind: 'place', label: p.sector?.name || p.map.name }];
  if (p.wp) marks.push({ x: p.wp.coord[0], y: p.wp.coord[1], kind: 'wp', label: p.wp.name });
  return { html, marks, rect: p.map.rect, focus: { map: p.map.id, coord: p.coord, poi: p.wp?.id || null } };
}
async function codeChips(codes) {
  const pts = await resolveCodes(codes).catch(() => []);
  return pts.map((p) => ({
    html: `<span class="lgx-place">⛳ <b>${esc(p.name)}</b> <span class="small muted">${esc(p.map.name)}</span>
    <button type="button" class="lgx-wp" data-copy="${esc(p.code)}"><code>${esc(p.code)}</code></button>
    <button type="button" class="lgx-link" data-map='${esc(JSON.stringify({ map: p.map.id, coord: p.coord, poi: null }))}'>🗺 ${esc(t('lgx.wp.map'))}</button></span>`,
    marks: [{ x: p.coord[0], y: p.coord[1], kind: 'wp', label: p.name }], rect: p.map.rect, focus: { map: p.map.id, coord: p.coord, poi: null },
  }));
}
/** Lieux reconnus : pastilles + mini-carte dynamique (mêmes tuiles que la carte de l'appli). */
async function placesHtml(places, codes = []) {
  const seen = new Set();
  const chips = (await Promise.all(places.slice(0, 5).map(placeChip))).filter((c) => !seen.has(c.html) && seen.add(c.html));
  const shown = chips.map((c) => c.html).join('');
  const rest = codes.filter((c) => !shown.includes(esc(c)));
  const all = [...chips, ...(rest.length ? await codeChips(rest) : [])];
  if (!all.length) return '';
  const located = all.filter((c) => c.marks);
  const marks = located.flatMap((c) => c.marks).filter((m, i, a) => a.findIndex((n) => n.x === m.x && n.y === m.y) === i);
  // Une seule carte concernée : on la cadre entière ; plusieurs : on cadre l'ensemble des repères
  const sameMap = located.length && located.every((c) => c.focus.map === located[0].focus.map);
  let rect = sameMap ? located[0].rect : null;
  if (!rect && marks.length) { const xs = marks.map((m) => m.x), ys = marks.map((m) => m.y); rect = [[Math.min(...xs) - 800, Math.min(...ys) - 800], [Math.max(...xs) + 800, Math.max(...ys) + 800]]; }
  const mm = located.length ? `<div class="lgx-mm" data-mm='${esc(JSON.stringify({ rect, center: [marks.reduce((a, m) => a + m.x, 0) / marks.length, marks.reduce((a, m) => a + m.y, 0) / marks.length], marks, focus: located[0].focus }))}'></div>` : '';
  return `<div class="lgx-places">${all.map((c) => c.html).join('')}</div>${mm}`;
}
/** Démarre les mini-cartes d'un bloc. */
function initMaps(el) {
  el.querySelectorAll('[data-mm]').forEach((host) => {
    if (host.dataset.ready) return;
    host.dataset.ready = '1';
    try { const o = JSON.parse(host.dataset.mm); miniMap(host, { ...o, onOpen: () => openOnMap(o.focus) }); } catch (e) { console.warn('mini-carte', e); }
  });
}

/** v0.92 — Le Bus Magique d'abord ; le wiki en complément, replié quand le Bus a parlé de l'objet. En français,
 *  un texte venu du seul wiki anglais n'est jamais montré d'emblée : ce qui peut l'être est mis en français
 *  (intitulés, cartes et secteurs), le reste est replié et signalé comme non traduit. */
const frUi = () => getLang() !== 'en';
const foldWiki = (label, src, body, open = false) => `<details class="lgx-wiki-more"${open ? ' open' : ''}><summary>🌐 ${esc(label)} ${src}</summary>${body}</details>`;

async function fillWhere(d, el) {
  const itemId = Number(el.dataset.where), achId = Number(el.dataset.ach);
  const it = d.items.get(itemId);
  const def = d.achDefs.get(achId);
  const body = el.closest('.lgx-bit-body');
  const [g, w] = await Promise.all([def ? achGuide(def) : null, it ? itemWiki(it) : null]);
  if (!el.isConnected) return;
  const parts = [];
  // 1. Le Bus Magique : passage du guide de la collection, sinon d'une autre page intégrée qui titre l'objet
  // en anglais : passage du guide du wiki anglais
  let snip = (g?.source === 'bus' || g?.source === 'wikien') && it ? guideSnippet(g.html, it.name) : '';
  let busSrc = g;
  if (!snip && it && getLang() !== 'en') {
    const bp = await busItemPassage(it).catch(() => null);
    if (bp) { snip = bp.html; busSrc = { source: 'bus', url: bp.url, title: bp.title }; }
  }
  if (!el.isConnected) return;
  if (snip) parts.push(`<div class="lgx-src-block"><div class="lgx-src-h">📖 ${esc(t(busSrc?.source === 'wikien' ? 'lgx.where.guide' : 'lgx.where.bus'))} ${srcLine(busSrc)}</div><div class="ach-guide-body">${snip}</div></div>`);
  // 2. Le wiki : lieux (pastilles et carte, en français), taux ; son texte en complément
  if (w) {
    const en = frUi() && w.source === 'wikien';
    const hintEn = frUi() && (en || w.hintEn);
    const hintEl = body?.querySelector('[data-hint]');
    const hintHtml = w.hint ? `<p class="lgx-hint-p">💡 <b>${esc(t('lgx.hint'))}</b> ${esc(w.hint)}${hintEn ? ` <span class="small muted">(${esc(t('lgx.inEnglish'))})</span>` : ''}</p>` : '';
    if (hintEl && hintHtml && !hintEn) hintEl.innerHTML = hintHtml;
    const where = await placesHtml(w.places, w.codes);
    const acq = en ? await frenchWiki(w.acq) : w.acq;
    const notes = en ? await frenchWiki(w.notes) : w.notes;
    const rateRe = /\d\s?%|drop rate|taux/i;
    const folded = !!snip || en;
    const text = `${hintEn ? hintHtml : ''}${acq ? `<div class="ach-guide-body lgx-acq">${acq}</div>` : ''}
      ${notes ? `<details class="lgx-notes" ${rateRe.test(strip(notes)) ? 'open' : ''}><summary>${esc(t('lgx.where.notes'))}</summary><div class="ach-guide-body">${notes}</div></details>` : ''}`;
    const rate = `<p class="small ${w.hasRate ? '' : 'muted'}">${esc(t(w.hasRate ? (folded ? 'lgx.rate.folded' : 'lgx.rate.known') : 'lgx.rate.unknown'))}</p>`;
    const mapAll = `<p><button type="button" class="lgx-link" data-mapitem='${esc(JSON.stringify({ title: w.title, base: w.base }))}'>🗺 ${esc(t('lgx.map.all'))}</button></p>`;
    if (!folded) {
      parts.push(`<div class="lgx-src-block"><div class="lgx-src-h">🌐 ${esc(t('lgx.where.wiki'))} ${srcLine(w)}</div>${where}${text}${rate}${mapAll}</div>`);
    } else {
      parts.push(`<div class="lgx-src-block">${!snip ? `<p class="small">${esc(t('lgx.where.enOnly'))}</p>` : ''}${where}${rate}${mapAll}
        ${acq || notes || hintEn ? foldWiki(t(en ? 'lgx.wiki.en' : 'lgx.wiki.more'), srcLine(w), text, !snip && !en) : ''}</div>`);
    }
    // Un cran plus loin : la créature, le PNJ ou la ressource nommés par l'acquisition
    for (const link of w.links.slice(0, 2)) {
      const pw = await placeWiki(link).catch(() => null);
      if (!pw || (!pw.html && !pw.places.length && !pw.codes.length)) continue;
      const pl = await placesHtml(pw.places, pw.codes);
      const pwEn = frUi() && !pw.base.includes('wiki-fr');
      const src = srcLine({ ...pw, source: pw.base.includes('wiki-fr') ? 'wikifr' : 'wikien' });
      const html = pw.html ? `<div class="ach-guide-body">${pwEn ? await frenchWiki(pw.html) : pw.html}</div>` : '';
      parts.push(`<div class="lgx-src-block lgx-deeper"><div class="lgx-src-h">🔎 ${esc(t('lgx.where.deeper', { name: link.name || pw.title }))} ${pwEn ? '' : src}</div>${pl}${pwEn && html ? foldWiki(t('lgx.wiki.en'), src, html) : html}</div>`);
    }
  }
  if (!el.isConnected) return;
  el.innerHTML = parts.join('') || `<p class="small muted">${esc(t('lgx.where.none'))}</p>`;
  initMaps(el);
}

async function fillVendor(el) {
  const v = vendorInfo(Number(el.dataset.vendor));
  if (!v) return;
  const pw = await vendorWiki(v).catch(() => null);
  const places = [...new Set([...(v.locations || []), ...(pw?.places || [])])];
  const html = await placesHtml(places, pw?.codes || []);
  if (el.isConnected) { el.innerHTML = html; initMaps(el); }
}

/** v0.92 — Sous-collections de la fiche qui donnent un objectif de cette collection (Vision I : éveil → Visions d'Istan…). */
function subCollections(d, ctx, id) {
  const node = ctx?.treeAch?.get(id);
  const fromTree = (node?.children || []).map((c) => (c.recipe?.source === 'achievement' ? c.children.find((x) => x.kind === 'achievement')?.id : null));
  // ou : collections de la fiche dont la récompense (API, champ rewards) est un objectif de celle-ci
  const bits = new Set((d.achDefs.get(id)?.bits || []).filter((b) => b.type === 'Item').map((b) => b.id));
  const fromRewards = [...d.achDefs.values()].filter((a) => a.id !== id && (a.rewards || []).some((r) => r.type === 'Item' && bits.has(r.id))).map((a) => a.id);
  return [...fromTree, ...fromRewards].filter((x, i, a) => x && x !== id && a.indexOf(x) === i);
}
/** Guides du Bus des sous-collections : de quoi expliquer en français une collection que le Bus ne traite pas d'un bloc. */
async function subGuidesHtml(d, ctx, id) {
  const subs = subCollections(d, ctx, id);
  if (!subs.length) return '';
  const gs = await Promise.all(subs.map((s) => A.bundledGuide(s).catch(() => null)));
  const rows = subs.map((s, k) => {
    const g = gs[k];
    if (!g) return '';
    const p = fragmentText(g.html);
    return `<li><button type="button" class="lgx-link" data-goach="${s}"><b>${esc(d.achDefs.get(s)?.name || g.title)}</b></button>${p ? ` — ${esc(p)}` : ''}</li>`;
  }).filter(Boolean);
  return rows.length ? `<div class="lgx-src-block"><div class="lgx-src-h">📖 ${esc(t('ach.src.lbm'))}</div><p class="small">${esc(t('lgx.guide.subs'))}</p><ul>${rows.join('')}</ul></div>` : '';
}
/** Première phrase utile d'un passage (paragraphe de plus de 40 caractères), tronquée. */
function fragmentText(html) {
  const box = document.createElement('div'); box.innerHTML = html;
  const p = [...box.querySelectorAll('p')].map((x) => strip(x.textContent)).find((x) => x.length > 40) || '';
  return p.length > 220 ? `${p.slice(0, 217)}…` : p;
}

async function fillGuide(d, el, ctx) {
  const id = Number(el.dataset.guide);
  const def = d.achDefs.get(id);
  const box = el.querySelector('.lgx-guide-body');
  box.innerHTML = loading(t('ach.guideLoading'));
  const g = await achGuide(def);
  if (!box.isConnected) return;
  const videos = [...new Set([...(g.videos || []), ...(g.videos?.length ? [] : g.pageVideos || [])])];
  const wiki = g.source === 'wikifr' || g.source === 'wikien';
  // Le Bus ne traite pas cette collection d'un bloc : ses sous-collections, en français, d'abord ; le wiki ensuite
  const subs = g.source !== 'bus' && g.source !== 'tc' ? await subGuidesHtml(d, ctx, id) : '';
  if (!box.isConnected) return;
  const en = frUi() && g.source === 'wikien';
  const body = g.html ? `<div class="ach-guide-body${g.bundled ? ' bm-guide' : ''}">${en ? await frenchWiki(g.html) : g.html}</div>` : subs ? '' : `<p class="small muted">${esc(t('ach.noGuide'))}</p>`;
  box.innerHTML = `${subs}
    ${wiki && (subs || en) && g.html ? foldWiki(t(en ? 'lgx.wiki.en' : 'lgx.wiki.more'), srcLine(g), body) : `${srcLine(g)}${body}`}
    ${g.intro ? `<details class="bm-intro"><summary>${esc(t('ach.busIntro'))}</summary><div class="ach-guide-body bm-guide">${g.intro}</div></details>` : ''}
    ${videos.length ? `<h5>${esc(t('ach.videos'))}</h5><div class="ach-videos">${videos.map((v) => `<button type="button" class="ach-video" data-video="${esc(v)}">${A.videoThumb(v) ? `<img src="${esc(A.videoThumb(v))}" alt="" loading="lazy">` : '<span class="ach-video-ph">▶</span>'}<span class="gw3-play" aria-hidden="true"></span></button>`).join('')}</div>` : ''}`;
}

async function fillCard(d, card) {
  const id = Number(card.dataset.achcard);
  const def = d.achDefs.get(id);
  if (!def || card.dataset.filled) return;
  card.dataset.filled = '1';
  // Contenu requis (extension / saison) d'après la catégorie du succès, vérifié sur le compte si possible
  const chips = card.querySelector('[data-content]');
  contentOf(id, d.access).then((c) => {
    if (!c || !chips.isConnected) return;
    chips.innerHTML = `<span class="lgx-chip">${esc(t('lgx.content'))} <b>${esc(c.label)}</b></span>${c.check === true ? `<span class="lgx-chip ok">✔ ${esc(t('lgx.access.ok'))}</span>` : c.check === false ? `<span class="lgx-chip warn">✖ ${esc(t('lgx.access.no', { what: c.product }))}</span>` : c.unverifiable ? `<span class="lgx-chip">${esc(t('lgx.access.lw'))}</span>` : ''}`;
  }).catch(() => {});
  // Prérequis tirés du guide du Bus Magique
  const g = await achGuide(def);
  const pre = g?.source === 'bus' || g?.source === 'wikien' ? guidePrereqs(g.html) || guidePrereqs(g.intro) : '';
  const box = card.querySelector('[data-prereq]');
  if (pre && box?.isConnected) box.innerHTML = `<div class="lgx-pre"><b>${esc(t('lgx.prereq'))}</b> <span class="small muted">(${esc(SRC()[g.source] || t('ach.src.lbm'))})</span><div class="ach-guide-body">${pre}</div></div>`;
}

/**
 * Branche les interactions du guide dans la fiche.
 * ctx : { entry, treeAch }
 */
export function bindGuide(root, d, ctx) {
  const openCard = (id) => {
    const card = root.querySelector(`[data-achcard="${id}"]`);
    if (!card) return;
    let p = card.parentElement?.closest('details'); while (p) { p.open = true; p = p.parentElement?.closest('details'); }
    card.open = true; card.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  // Dernière collection et dernier objectif ouverts : rouverts au retour (depuis la carte, par exemple)
  const mem = state.get('legOpenCard');
  if (mem?.leg === ctx.entry.id) {
    const card = root.querySelector(`[data-achcard="${mem.ach}"]`);
    if (card) { let p = card.parentElement?.closest('details'); while (p) { p.open = true; p = p.parentElement?.closest('details'); } card.open = true; }
  }
  root.querySelectorAll('[data-achcard]').forEach((card) => {
    if (card.open) fillCard(d, card);
    card.addEventListener('toggle', () => { if (card.open) { fillCard(d, card); state.set('legOpenCard', { leg: ctx.entry.id, ach: Number(card.dataset.achcard), bit: state.get('legOpenCard')?.bit || null }); } });
  });
  root.querySelectorAll('details[data-bit]').forEach((det) => det.addEventListener('toggle', () => {
    if (!det.open) return;
    state.set('legOpenCard', { leg: ctx.entry.id, ach: Number(det.dataset.bit.split(':')[0]), bit: det.dataset.bit });
    const body = det.querySelector('[data-bitbody]');
    if (!body || body.dataset.done) return;
    body.dataset.done = '1';
    const [id, i] = det.dataset.bit.split(':').map(Number);
    body.innerHTML = bitBody(d, id, i, ctx.treeAch.get(id)?.children?.[i]);
    body.querySelectorAll('[data-where]').forEach((el) => fillWhere(d, el));
    body.querySelectorAll('[data-vendor]').forEach((el) => fillVendor(el));
  }));
  root.querySelectorAll('details[data-guide]').forEach((det) => det.addEventListener('toggle', () => { if (det.open && !det.dataset.done) { det.dataset.done = '1'; fillGuide(d, det, ctx); } }));
  root.addEventListener('click', (e) => {
    const go = e.target.closest('[data-goach]');
    if (go) { e.preventDefault(); const id = Number(go.dataset.goach); if (root.querySelector(`[data-achcard="${id}"]`)) openCard(id); else A.goToAchievements({ id }); return; } // v0.92.1 : hors de cette page → onglet Succès
    const gp = e.target.closest('[data-gopage]');
    if (gp) { e.preventDefault(); A.busNodeForUrl(gp.dataset.gopage).then((n) => (n ? A.goToAchievements({ page: gp.dataset.gopage }) : openBusPage(gp.dataset.gopage))); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) { e.preventDefault(); copyWithToast(cp.dataset.copy, t('lgx.wp.copied')); return; }
    const mi = e.target.closest('[data-mapitem]');
    if (mi) { e.preventDefault(); try { openOnMap({ item: JSON.parse(mi.dataset.mapitem) }); } catch { /* ignore */ } return; }
    const mp = e.target.closest('[data-map]');
    if (mp) { e.preventDefault(); try { openOnMap(JSON.parse(mp.dataset.map)); } catch { /* ignore */ } return; }
    const v = e.target.closest('[data-video]');
    if (v) { e.preventDefault(); playVideo(v.dataset.video); return; }
    const rp = e.target.closest('[data-report]');
    if (rp) { e.preventDefault(); openFeedback({ topic: 'armory', kind: 'info', context: `${t('nav.armory', {}, 'Armurerie')} : ${ctx.entry.item.name} › ${d.achDefs.get(Number(rp.dataset.report))?.name || ''}` }); }
  });
  if (mem?.leg === ctx.entry.id && mem.bit) {
    const det = root.querySelector(`details[data-bit="${mem.bit}"]`);
    if (det) { det.open = true; requestAnimationFrame(() => det.scrollIntoView({ block: 'center' })); }
  }
  return { openCard };
}
