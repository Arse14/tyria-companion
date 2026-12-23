// v0.64 (CDCF Bien débuter & Grimoire v2.0, lot 2 — DEB-01 à 06, 08 à 13, 22) : « Bien débuter » (GW2).
// Décision de design (§7) : accueil = fil rouge (proposition B : jalons à cocher, étape suivante, encart « Esquivez »),
// masquable d'un clic (« Masquer mon parcours » → tuiles de chapitres) ; contenu = pages « manuel » (proposition A :
// sommaire latéral, résumé, « À retenir », « Pour aller plus loin », « Suivant »). Aucune clé API requise.

import * as state from '../state.js';
import { getLang } from '../i18n.js';
import { esc, debounce, coins, bytesToB64 } from '../util.js';
import { loading, errorBox } from '../ui.js';
import { openSub, closeSub } from '../nav-back.js';
import { PROF_COLORS } from '../data/specs.js';
import { weaponName } from '../gw2/meta-sheet.js';
import { loadGrimoire, profIndex, norm, slotLabel, catLabel } from '../gw2/grimoire-data.js';
import { skillTooltip, hideSkillHover, descHtml } from '../gw2/skill-render.js';
import { LEXICON, LEX_BY_ID, KIND_LABEL, STACK_LABEL, COMBO_FIELDS, COMBO_FINISHERS, COMBOS } from '../gw2/start/lexicon.js';
import { ARMOR, ARMOR_LABEL, HEALTH, HEALTH_LABEL, PROFS, CORE, ELITE, ROLE_LABEL, expansionOf } from '../gw2/start/professions.js';
import { FIRST_BUILDS, BUILDS_REV } from '../gw2/start/first-builds.js';
import { CHAPTERS, PAGES, PATH, REV } from '../gw2/start/pages.js';
import { QUIZ, WHY, quizResult, eliteFor, ownedExpRank, expAnswerFor } from '../gw2/start/quiz.js';
import { session } from '../session.js';
import { FAQ, FAQ_THEMES } from '../gw2/start/faq.js';
import { glossary, GLOSSARY_CATS } from '../data/glossary.js';
import { inGame } from '../native.js';
import { modal } from '../gw3/ui.js';

const tx = (fr, en) => (getLang() === 'en' ? en : fr);
const L = (a) => (Array.isArray(a) ? a[getLang() === 'en' ? 1 : 0] : (a?.[getLang() === 'en' ? 'en' : 'fr'] ?? a ?? ''));
const RAR = [['Junk', 'Camelote', 'Junk', '#aaaaaa'], ['Basic', 'Basique', 'Basic', '#ffffff'], ['Fine', 'Fin', 'Fine', '#62a4da'], ['Masterwork', 'Chef-d’œuvre', 'Masterwork', '#1a9306'], ['Rare', 'Rare', 'Rare', '#fcd00b'], ['Exotic', 'Exotique', 'Exotic', '#ffa405'], ['Ascended', 'Élevé', 'Ascended', '#fb3e8d'], ['Legendary', 'Légendaire', 'Legendary', '#4c139d']];
const STAT = { Power: ['Puissance', 'Power'], Precision: ['Précision', 'Precision'], Toughness: ['Robustesse', 'Toughness'], Vitality: ['Vitalité', 'Vitality'], CritDamage: ['Férocité', 'Ferocity'], Healing: ['Guérison', 'Healing Power'], ConditionDamage: ['Dégâts par altération', 'Condition Damage'], BoonDuration: ['Concentration', 'Concentration'], ConditionDuration: ['Expertise', 'Expertise'] };
const BEGINNER = new Set(["Berserker's", "Viper's", 'Celestial', "Soldier's", "Knight's", "Ritualist's", "Minstrel's", "Harrier's", 'Marauder', "Diviner's", "Dragon's", "Carrion", "Dire", "Cleric's", "Valkyrie", "Trailblazer's", "Plaguedoctor's", "Giver's"]);

// v0.92 — Promise.all (upgrades, itemstats, traits) mémorisé par langue, partagé entre les montages
const EXTRA_P = {};

const ui0quiz = (saved) => (Array.isArray(saved.quiz) && saved.quiz.length === QUIZ.length ? saved.quiz : null);

export async function mount(root) {
  root.innerHTML = loading();
  let G, upgrades = null, itemstats = null, traits = null, traitsEn = null;
  try { G = await loadGrimoire(); } catch (e) { root.innerHTML = errorBox(e); return; }
  if (!root.isConnected) return;
  const lang = getLang() === 'en' ? 'en' : 'fr';
  const getJson = (n) => fetch(`assets/gw2/grimoire/${n}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);

  // ---------- état ----------
  const saved = state.get('g2start') || {};
  const ui = { quiz: ui0quiz(saved) ? [...saved.quiz] : [], faqTheme: 'all', faqQ: '', glossCat: 'all', glossGame: 'all', glossQ: '' };
  const st = { quiz: ui0quiz(saved), page: PAGES.some((p) => p.id === saved.page) ? saved.page : null, hidePath: !!saved.hidePath, done: saved.done || [], prof: saved.prof || 'Guardian', buildProf: saved.buildProf || 'all' };
  // Liens profonds depuis le Grimoire et les autres modules : #/gw2-start?page=lexique&prof=Guardian
  const qs = new URLSearchParams((location.hash.split('?')[1] || ''));
  if (qs.get('page') && PAGES.some((p) => p.id === qs.get('page'))) { st.page = qs.get('page'); if (qs.get('prof') && G.prof(qs.get('prof'))) { st.prof = qs.get('prof'); st.buildProf = qs.get('prof'); } history.replaceState(null, '', '#/gw2-start'); }
  const persist = () => state.set('g2start', st);
  let q = '', tocOpen = false;
  const sk = (id) => G.skills.get(Number(id));
  const pageTitle = (p) => (p.prof ? G.name(G.prof(p.prof)) : L(p.title));
  const pageById = (id) => PAGES.find((p) => p.id === id);

  // ---------- inline : {{term:Id}} et {{page:id|label}} ----------
  function inline(html) {
    return String(html || '')
      .replace(/\{\{term:(\w+)\}\}/g, (_, id) => { const t = LEX_BY_ID.get(id); return t ? `<span class="g2s-term" data-term="${id}"><img src="${esc(t.icon)}" alt="">${esc(L([t.fr, t.en]))}</span>` : id; })
      .replace(/\{\{page:([\w-]+)\|([^}]+)\}\}/g, (_, id, label) => `<a href="#" data-page="${id}">${esc(label)}</a>`);
  }
  const termCard = (t) => `<div class="g2s-tcard" data-term="${t.id}"><img src="${esc(t.icon)}" alt=""><div><b>${esc(L([t.fr, t.en]))}</b><small class="muted">${esc(L([t.en, t.fr]))}</small><p>${esc(L(t.effect))}</p></div></div>`;
  const termTip = (t) => `<div class="g2-tip"><div class="g2-tip-head"><img class="g2-sk" src="${esc(t.icon)}" alt=""><div class="g2-tip-title"><b>${esc(L([t.fr, t.en]))}</b><small class="muted">${esc(L([t.en, t.fr]))} · ${esc(L(KIND_LABEL[t.kind]))}</small></div></div>
    <p class="g2-tip-desc">${esc(L(t.effect))}</p><div class="g2-facts"><span class="g2-fact"><i class="g2-fi"></i><span>${esc(L(t.more))}</span></span><span class="g2-fact"><i class="g2-fi"></i><span>${esc(L(STACK_LABEL[t.stack]))}</span></span></div></div>`;

  // ---------- blocs ----------
  const wvwImg = (id, name, wide) => `<button type="button" class="g2s-wimg ${wide ? 'wide' : ''}" data-wvwmap="${esc(id)}" data-cap="${esc(L(name))}" title="${esc(tx('Agrandir', 'Enlarge'))}"><img src="assets/gw2/wvw/${esc(id)}.webp" alt="${esc(L(name))}" loading="lazy"></button>`;
  const B = {
    p: (b) => `<p>${inline(L(b))}</p>`,
    tip: (b) => `<div class="g2s-tip"><b>${esc(tx('Conseil', 'Tip'))}</b> ${inline(L(b))}</div>`,
    // v0.95.3 — vidéo de démonstration : même lecteur que les vidéos d'Historien Atis (vignette, puis lecteur intégré
    // au clic), crédit de la chaîne. En jeu, aucun lien ne quitte l'appli : simple mention du titre.
    video: (b) => {
      const head = `<div class="gw3a-feat-h"><span class="gw3a-feat-k">▶ ${esc(L(b.label || ['En vidéo', 'On video']))}</span><span class="small">${esc(tx('par', 'by'))} <b>${b.by.url && !inGame ? `<a href="${esc(b.by.url)}" target="_blank" rel="noopener">${esc(b.by.name)}</a>` : esc(b.by.name)}</b></span></div>`;
      const intro = b.intro ? `<p class="small">${inline(L(b.intro))}</p>` : '';
      return `<div class="gw3a-feat" style="--tone:var(--cc)">${head}${intro}
        <div class="eg2-video" data-vid="${esc(b.id)}"><button type="button" class="eg2-vthumb" title="${esc(tx('Lire la vidéo', 'Play video'))}"><img src="https://i.ytimg.com/vi/${esc(b.id)}/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></button></div>
        <div class="gw3a-feat-m"><small class="gw3a-feat-t">${esc(b.title)}</small><a class="gw3a-feat-yt" href="https://www.youtube.com/watch?v=${esc(b.id)}" target="_blank" rel="noopener">${esc(tx('Ouvrir sur YouTube', 'Open on YouTube'))} ↗</a></div></div>`;
    },
    list: (b) => `${b.title ? `<h4>${esc(L(b.title))}</h4>` : ''}<ul class="g2s-list">${b.items.map((x) => `<li>${inline(L(x))}</li>`).join('')}</ul>`,
    table: (b) => `<div class="g2s-tablewrap"><table class="data g2s-table"><thead><tr>${b.head.map((h) => `<th>${esc(L(h))}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(L(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    // Cartes du McM : vignette cliquable, agrandie dans l'appli (data-wvwmap)
    wvwmaps: (b) => `<h4>${esc(L(b.title))}</h4><div class="g2s-wmaps">${b.items.map((m) => `<figure class="g2s-wmap">${wvwImg(m.img, m.name)}<figcaption><small>${esc(L(m.tag))}</small><b>${esc(L(m.name))}</b><p>${inline(L(m.text))}</p></figcaption></figure>`).join('')}</div>`,
    wvwbeta: (b) => `<section class="g2s-wbeta"><div class="g2s-wbimgs">${wvwImg(b.img, b.title)}</div><div class="g2s-wbtxt"><small class="g2s-wbtag">${esc(L(b.tag))}</small><h4>${esc(L(b.title))}</h4>${b.text.map((x) => `<p>${inline(L(x))}</p>`).join('')}${wvwImg(b.shot, ['Le Chaudron, au centre de la carte (image de la bêta)', 'The Cauldron, in the middle of the map (beta screenshot)'], true)}</div></section>`,
    dodge: () => `<div class="g2s-dodge"><div class="g2s-endu"><span></span><span></span></div><div><b>${esc(tx('Endurance : 2 esquives', 'Endurance: 2 dodges'))}</b><small class="muted">${esc(tx('Chaque segment se remplit en ~5 s ; la vigueur accélère.', 'Each segment refills in ~5 s; vigor speeds it up.'))}</small></div><div class="g2s-inv">${esc(tx('¾ s d’invulnérabilité', '¾ s of invulnerability'))}</div></div>`,
    terms: (b) => { const list = LEXICON.filter((t) => t.kind === b.kind); return `<h4>${esc(L(KIND_LABEL[b.kind]))} <small class="muted">${list.length}</small></h4><div class="g2s-terms">${list.map(termCard).join('')}</div>`; },
    defiance: () => `<div class="g2s-defi"><div><b>${esc(tx('La barre de défiance', 'The defiance bar'))}</b><p>${esc(tx('Les boss et champions ont, sous leur santé, une barre bleue : la barre de défiance. Ils sont immunisés aux contrôles, mais chaque contrôle l’entame (plus il est long, plus il entame). Quand elle est vide, le boss est étourdi plusieurs secondes et subit des dégâts accrus — c’est le moment de tout lâcher. Elle passe en orange quand une attaque la rend vulnérable : regardez l’écran, pas seulement vos touches.', 'Bosses and champions have a blue bar under their health: the defiance bar. They are immune to crowd control, but each control chips at it (longer controls chip more). When it is empty, the boss is stunned for several seconds and takes increased damage — time to unload. It turns orange when an attack makes it vulnerable: watch the screen, not only your keys.'))}</p></div><div class="g2s-defibar"><span></span></div></div>`,
    combos: () => `<div class="g2s-tablewrap"><table class="data g2s-table g2s-combos"><thead><tr><th>${esc(tx('Zone ↓ / Coup →', 'Field ↓ / Finisher →'))}</th>${COMBO_FINISHERS.map((f) => `<th>${esc(fin(f))}</th>`).join('')}</tr></thead><tbody>${COMBO_FIELDS.map((fl) => `<tr><th style="--fc:${FIELD_COLOR[fl]}"><i></i>${esc(fieldLbl(fl))}</th>${COMBO_FINISHERS.map((f) => { const c = COMBOS[fl][f]; const t = c[2] && LEX_BY_ID.get(c[2]); return `<td>${t ? `<span class="g2s-term" data-term="${t.id}"><img src="${esc(t.icon)}" alt="">${esc(L([c[0], c[1]]))}</span>` : esc(L([c[0], c[1]]))}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`,
    profs: () => `<div class="g2s-profs">${G.profs.map((p) => { const T = PROFS[p.id]; return `<a href="#" class="g2s-pcard" data-page="prof-${p.id}" style="--pc:${PROF_COLORS[p.id]}"><img src="${esc(p.icon_big || p.icon)}" alt=""><div><b>${esc(G.name(p))}</b><small>${esc(L(ARMOR_LABEL[ARMOR[p.id]]))} · ${esc(L(HEALTH_LABEL[HEALTH[p.id]]).replace(/ \(.*\)/, ''))}</small><p>${esc(L(T.mech))}</p></div></a>`; }).join('')}</div>`,
    prof: (b) => profPage(b.id),
    specs: () => specsBlock(),
    training: () => trainingBlock(),
    rarities: () => `<div class="g2s-rar">${RAR.map(([k, fr, en, c]) => `<div style="--rc:${c}"><b>${esc(L([fr, en]))}</b><span>${esc(RAR_TXT[k] ? L(RAR_TXT[k]) : '')}</span></div>`).join('')}</div>`,
    armor: () => `<h4>${esc(tx('Poids d’armure et santé de base', 'Armor weight and base health'))}</h4><div class="g2s-tablewrap"><table class="data g2s-table"><thead><tr><th>${esc(tx('Poids', 'Weight'))}</th><th>${esc(tx('Professions', 'Professions'))}</th></tr></thead><tbody>${['heavy', 'medium', 'light'].map((w) => `<tr><td><b>${esc(L(ARMOR_LABEL[w]))}</b></td><td>${G.profs.filter((p) => ARMOR[p.id] === w).map((p) => `<a href="#" data-page="prof-${p.id}" class="g2s-plink" style="--pc:${PROF_COLORS[p.id]}"><img src="${esc(p.icon)}" alt="">${esc(G.name(p))} <small class="muted">(${esc(L(HEALTH_LABEL[HEALTH[p.id]]))})</small></a>`).join(' ')}</td></tr>`).join('')}</tbody></table></div>`,
    prefixes: () => prefixesBlock(),
    upgrades: (b) => upgradesBlock(b),
    steps: (b) => `<ol class="g2s-steps">${b.items.map((s, i) => `<li><span class="g2s-num">${i + 1}</span><div><b>${esc(L(s.title))}</b><p>${inline(L(s.text))}</p>${s.page ? `<a href="#" data-page="${s.page}">${esc(tx('Lire la page', 'Read the page'))} →</a>` : s.route ? `<a href="#/${s.route}">${esc(tx('Ouvrir le module', 'Open the module'))} →</a>` : ''}</div></li>`).join('')}</ol>`,
    builds: () => buildsBlock(),
    quiz: () => quizBlock(),
    quizcta: () => quizCta(true),
    faq: () => faqBlock(),
    glossary: () => glossaryBlock(),
    salvage: () => salvageBlock(),
  };

  // ---------- questionnaire (DEB-14, v0.83) ----------
  const expRank = () => ownedExpRank(session.account?.access);
  const profIcon = (prof, cls = '') => { const p = G.prof(prof); return `<img class="${cls}" src="${esc(p.icon_big || p.icon)}" alt="" title="${esc(G.name(p))}" style="--pc:${PROF_COLORS[prof]}">`; };
  function quizBlock() {
    const cur = Math.min(ui.quiz.length, QUIZ.length);
    const dots = QUIZ.map((_, k) => `<span class="g2s-qdot ${k < cur ? 'done' : k === cur ? 'cur' : ''}"></span>`).join('');
    if (cur >= QUIZ.length) return quizResultHtml(dots);
    const q = QUIZ[cur];
    const det = q.id === 'exp' ? expAnswerFor(expRank()) : -1;
    return `<div class="g2s-quiz"><div class="g2s-qdots">${dots}</div><div class="small muted">${esc(tx('Question', 'Question'))} ${cur + 1} / ${QUIZ.length}</div><h4>${esc(L(q.q))}</h4>
      ${q.hint ? `<p class="small muted g2s-qhint">${esc(L(q.hint))}</p>` : ''}
      <div class="g2s-qans">${q.a.map((a, k) => `<button type="button" class="g2s-qbtn ${k === det ? 'det' : ''}" data-quiz="${k}">${esc(L(a.t))}${k === det ? `<small class="g2s-qdet">✓ ${esc(tx('détecté sur votre compte', 'detected on your account'))}</small>` : ''}</button>`).join('')}</div>
      ${cur > 0 ? `<button type="button" class="btn small" data-quiz="back">← ${esc(tx('Question précédente', 'Previous question'))}</button>` : ''}</div>`;
  }
  function quizResultHtml(dots) {
    const res = quizResult(ui.quiz);
    const exp = QUIZ.find((x) => x.id === 'exp').a[ui.quiz[QUIZ.findIndex((x) => x.id === 'exp')]]?.tag.exp ?? 4;
    const card = ({ prof, pct, because }, k) => {
      const p = G.prof(prof);
      const el = eliteFor(prof, ui.quiz, ELITE);
      const elHtml = el.length ? `<div class="g2s-qel"><div class="g2-steplbl">${esc(tx('Spécialisation d’élite conseillée', 'Suggested elite specialization'))}</div>${el.map(({ id }) => { const sp = G.specById.get(id); const ex = expansionOf(id); return `<div class="g2s-qelite"><img src="${esc(sp?.icon || '')}" alt=""><div><b>${esc(sp ? G.name(sp) : id)}</b><small class="muted">${esc(ex ? L([ex.fr, ex.en]) : '')}</small><p>${esc(L(ELITE[id]?.who || ['', '']))}</p></div></div>`; }).join('')}</div>`
        : exp === 0 ? `<div class="g2s-qel"><div class="g2-steplbl">${esc(tx('Sans extension', 'No expansion'))}</div><p class="small">${esc(tx('La profession de base suffit pour toute l’histoire et le monde ouvert ; les élites viendront avec une extension.', 'The core profession is enough for the whole story and open world; elites come with an expansion.'))}</p></div>` : '';
      const why = because.length ? `<p class="g2s-qwhy"><b>${esc(tx('Parce que vous avez choisi', 'Because you chose'))} :</b> ${because.map((b) => `<span>${esc(L(b))}</span>`).join('')}</p>` : '';
      return `<article class="g2s-qcard ${k === 0 ? 'first' : ''}" style="--pc:${PROF_COLORS[prof]}">
        <header><img src="${esc(p.icon_big || p.icon)}" alt=""><div><b>${esc(G.name(p))}${k === 0 ? ` <small class="g2s-badge">${esc(tx('meilleur accord', 'best match'))}</small>` : ''}</b><small>${esc(L(ARMOR_LABEL[ARMOR[prof]]))} · ${esc(L(HEALTH_LABEL[HEALTH[prof]]).replace(/ \(.*\)/, ''))}</small></div><span class="g2s-qpct">${pct} %</span></header>
        <p>${esc(L(WHY[prof]))}</p>${why}${elHtml}
        <div class="g2s-qcact"><a href="#" class="btn small" data-page="prof-${prof}">${esc(tx('Fiche de la profession', 'Profession page'))} →</a><a href="#" class="btn small" data-page="premier-build" data-buildprof="${prof}">${esc(tx('Ses builds « premier 80 »', 'Its “first 80” builds'))} →</a></div>
      </article>`;
    };
    const bars = `<details class="g2s-qall"><summary>${esc(tx('Accord avec les 9 professions', 'Match with all 9 professions'))}</summary>${res.all.map(({ prof, pct }) => `<a href="#" class="g2s-qbar" data-page="prof-${prof}" style="--pc:${PROF_COLORS[prof]}">${profIcon(prof)}<span>${esc(G.name(G.prof(prof)))}</span><i><b style="width:${pct}%"></b></i><em>${pct} %</em></a>`).join('')}</details>`;
    return `<div class="g2s-quiz"><div class="g2s-qdots">${dots}</div><h4>${esc(tx('Nos propositions', 'Our suggestions'))}</h4><div class="g2s-qres">${res.map(card).join('')}</div>${bars}
      <div class="g2s-tip"><b>${esc(tx('Tester sans risque', 'Try it risk-free'))}</b> ${esc(tx('Créez le personnage puis rejoignez le Cœur des Brumes (JcJ, bouton en haut à gauche) : il y est niveau 80 avec toutes ses compétences et aptitudes. Dix minutes dans l’arène d’entraînement suffisent pour sentir une profession.', 'Create the character, then join the Heart of the Mists (PvP, top-left button): there it is level 80 with all skills and traits. Ten minutes in the training area are enough to get a feel for a profession.'))}</div>
      <div class="g2s-qact"><button type="button" class="btn" data-quiz="reset">${esc(tx('Recommencer', 'Start over'))}</button><a href="#" class="btn primary" data-page="premier-build">${esc(tx('Voir les builds « premier 80 »', 'See the “first 80” builds'))} →</a></div></div>`;
  }
  /** Carte « Quelle profession pour moi ? » mise en avant (accueil, page Professions). */
  function quizCta(compact = false) {
    const res = st.quiz ? quizResult(st.quiz) : null;
    const strip = G.profs.map((p) => profIcon(p.id, 'g2s-qico')).join('');
    if (res) {
      return `<section class="card g2s-qcta done ${compact ? 'compact' : ''}"><div class="g2s-qcta-txt"><div class="g2-steplbl" style="color:var(--gold)">${esc(tx('Votre résultat · Quelle profession pour moi ?', 'Your result · Which profession for me?'))}</div>
        <div class="g2s-qcta-res">${res.map(({ prof, pct }) => `<a href="#" data-page="prof-${prof}" style="--pc:${PROF_COLORS[prof]}">${profIcon(prof)}<b>${esc(G.name(G.prof(prof)))}</b><small>${pct} %</small></a>`).join('')}</div></div>
        <div class="g2s-qcta-act"><a href="#" class="btn primary" data-page="questionnaire">${esc(tx('Revoir le détail', 'See the details'))} →</a><button type="button" class="btn" data-quiz="restart">${esc(tx('Refaire', 'Retake'))}</button></div></section>`;
    }
    return `<section class="card g2s-qcta ${compact ? 'compact' : ''}"><div class="g2s-qcta-txt"><div class="g2-steplbl" style="color:var(--gold)">${esc(tx('Avant de créer votre personnage', 'Before creating your character'))}</div>
      <h2>${esc(tx('Quelle profession pour moi ?', 'Which profession for me?'))}</h2>
      <p>${esc(tx(`${QUIZ.length} questions, 2 minutes : 2 ou 3 professions proposées, la spécialisation d’élite qui vous correspond et le build pour démarrer.`, `${QUIZ.length} questions, 2 minutes: we suggest 2 or 3 professions, the elite specialization that suits you and a build to start with.`))}</p>
      <div class="g2s-qstrip">${strip}</div></div>
      <div class="g2s-qcta-act"><a href="#" class="btn primary" data-page="questionnaire">${esc(tx('Commencer le questionnaire', 'Start the quiz'))} →</a></div></section>`;
  }

  // ---------- FAQ (DEB-20) ----------
  function faqBlock() {
    const nq = norm(ui.faqQ);
    const list = FAQ.filter((f) => (ui.faqTheme === 'all' || f.theme === ui.faqTheme) && (!nq || norm(`${L(f.q)} ${L(f.a)}`).includes(nq)));
    const themes = `<div class="g2s-chips"><button type="button" class="g2-wchip ${ui.faqTheme === 'all' ? 'on' : ''}" data-faqtheme="all">${esc(tx('Tout', 'All'))} <small>${FAQ.length}</small></button>${FAQ_THEMES.map(([id, fr, en]) => `<button type="button" class="g2-wchip ${ui.faqTheme === id ? 'on' : ''}" data-faqtheme="${id}">${esc(L([fr, en]))} <small>${FAQ.filter((f) => f.theme === id).length}</small></button>`).join('')}</div>`;
    const link = (l) => (l.page ? `<a href="#" data-page="${l.page}">${esc(pageTitle(pageById(l.page)))} →</a>` : l.route ? `<a href="#/${l.route}">${esc(tx('Ouvrir le module', 'Open the module'))} →</a>` : '');
    return `<input class="input" data-faqq="1" type="search" value="${esc(ui.faqQ)}" placeholder="${esc(tx('Chercher une question (ex. « extension », « sac plein », « monture »)…', 'Search a question (e.g. “expansion”, “bags full”, “mount”)…'))}">${themes}
      <div class="g2s-faq">${list.map((f) => `<details class="g2s-faqitem" ${nq ? 'open' : ''}><summary>${esc(L(f.q))}<small class="muted">${esc(L(FAQ_THEMES.find((t) => t[0] === f.theme).slice(1)))}</small></summary><p>${esc(L(f.a))}</p>${f.links.length ? `<div class="g2s-faqlinks">${f.links.map(link).join('')}</div>` : ''}</details>`).join('') || `<p class="muted">${esc(tx('Aucune question ne correspond.', 'No matching question.'))}</p>`}</div>`;
  }

  // ---------- glossaire commun (DEB-21) ----------
  function glossaryBlock() {
    const all = glossary(); const nq = norm(ui.glossQ);
    const list = all.filter((t) => (ui.glossCat === 'all' || t.cat === ui.glossCat) && (ui.glossGame === 'all' || t.game === ui.glossGame) && (!nq || norm(`${t.term} ${t.termEn || ''} ${t.long} ${L(t.def)}`).includes(nq)));
    const cats = `<div class="g2s-chips"><button type="button" class="g2-wchip ${ui.glossCat === 'all' ? 'on' : ''}" data-glosscat="all">${esc(tx('Toutes', 'All'))} <small>${all.length}</small></button>${GLOSSARY_CATS.map(([id, fr, en]) => `<button type="button" class="g2-wchip ${ui.glossCat === id ? 'on' : ''}" data-glosscat="${id}">${esc(L([fr, en]))} <small>${all.filter((t) => t.cat === id).length}</small></button>`).join('')}</div>
      <div class="g2s-chips"><span class="small muted">${esc(tx('Jeu', 'Game'))}</span>${[['all', tx('Tous', 'All')], ['gw2', 'Guild Wars 2'], ['gw1', 'Guild Wars 1']].map(([v, l]) => `<button type="button" class="g2-wchip ${ui.glossGame === v ? 'on' : ''}" data-glossgame="${v}">${esc(l)}</button>`).join('')}</div>`;
    const sorted = list.sort((a, b) => a.term.localeCompare(b.term, lang));
    return `<input class="input" data-glossq="1" type="search" value="${esc(ui.glossQ)}" placeholder="${esc(tx('Chercher un terme…', 'Search a term…'))}">${cats}
      <div class="g2s-gloss">${sorted.slice(0, 200).map((t) => `<div class="g2s-gterm">${t.icon ? `<img src="${esc(t.icon)}" alt="">` : ''}<div><div class="g2s-gthead"><b>${esc(lang === 'en' && t.termEn ? t.termEn : t.term)}</b>${t.long ? `<small class="muted">${esc(t.long)}</small>` : ''}${t.termEn && lang !== 'en' ? `<small class="muted">${esc(t.termEn)}</small>` : ''}<span class="badge">${esc(L(GLOSSARY_CATS.find((c) => c[0] === t.cat)?.slice(1) || [t.cat, t.cat]))}${t.game === 'gw1' ? ' · GW1' : ''}</span></div><p>${esc(L(t.def))}</p>${t.ex ? `<small class="muted">${esc(tx('Ex.', 'E.g.'))} ${esc(L(t.ex))}</small>` : ''}</div></div>`).join('')}${sorted.length > 200 ? `<p class="small muted">${sorted.length - 200} ${esc(tx('autres termes : affinez la recherche.', 'more terms: refine the search.'))}</p>` : ''}</div>`;
  }

  // ---------- kits de recyclage (DEB-16) ----------
  function salvageBlock() {
    if (!upgrades) return `<div class="small muted">${esc(tx('Chargement…', 'Loading…'))}</div>`;
    const name = (x) => (lang === 'en' ? x.name : x.name_fr || x.name);
    const want = ['Basic Salvage Kit', 'Copper-Fed Salvage-o-Matic', "Master's Salvage Kit", 'Silver-Fed Salvage-o-Matic', 'Mystic Salvage Kit', 'Black Lion Salvage Kit', 'Ascended Salvage Tool'];
    const seen = new Set(); const kits = want.map((n) => upgrades.items.find((x) => x.type === 'Salvage' && x.name === n && !seen.has(n) && seen.add(n))).filter(Boolean);
    const USE = { 'Basic Salvage Kit': ['Blanc, bleu, vert. Pas cher chez tout marchand.', 'White, blue, green. Cheap at any merchant.'], 'Copper-Fed Salvage-o-Matic': ['Le même, infini (boutique aux gemmes) : l’achat de confort n° 1.', 'Same, infinite (gem store): the number one comfort purchase.'], "Master's Salvage Kit": ['Jaune (rare) 68+ pour les ectoplasmes ; récupère souvent l’amélioration.', 'Yellow (rare) 68+ for ectoplasm; often recovers the upgrade.'], 'Silver-Fed Salvage-o-Matic': ['Kit de maître infini (gemmes).', 'Infinite master’s kit (gems).'], 'Mystic Salvage Kit': ['250 charges au prix du maître : via la Forge mystique (3 kits + cristal).', '250 charges at master’s odds: through the Mystic Forge (3 kits + crystal).'], 'Black Lion Salvage Kit': ['Récupère l’amélioration à coup sûr : pour les runes et cachets chers.', 'Always recovers the upgrade: for expensive runes and sigils.'], 'Ascended Salvage Tool': ['Pour l’équipement élevé uniquement (matériaux élevés).', 'For ascended gear only (ascended materials).'] };
    return `<h4>${esc(tx('Quel kit de recyclage ?', 'Which salvage kit?'))} <small class="muted">/v2/items</small></h4><div class="g2s-upgs">${kits.map((x) => `<div class="g2s-upg"><img src="${esc(x.icon)}" alt=""><div><div class="g2s-upghead"><b class="r-${x.rarity}">${esc(name(x))}</b>${x.charges ? `<span class="small muted">${x.charges} ${esc(tx('charges', 'charges'))}</span>` : ''}</div><p>${esc(L(USE[x.name] || ['', '']))}</p><div class="small muted">${descHtml(lang === 'en' ? x.description : x.description_fr || x.description)}</div></div></div>`).join('')}</div>`;
  }
  const FIELD_COLOR = { Dark: '#6b4fa0', Ethereal: '#c48bff', Fire: '#ff6a3a', Ice: '#9ad8ea', Light: '#fff2b0', Lightning: '#c9a0ff', Poison: '#7fd18a', Smoke: '#9a9a9a', Water: '#4ea3d9' };
  const fieldLbl = (f) => L([{ Dark: 'Ténèbres', Ethereal: 'Éthérée', Fire: 'Feu', Ice: 'Glace', Light: 'Lumière', Lightning: 'Foudre', Poison: 'Poison', Smoke: 'Fumée', Water: 'Eau' }[f], f]);
  const fin = (f) => L([{ Blast: 'Explosion', Leap: 'Saut', Projectile: 'Projectile', Whirl: 'Tourbillon' }[f], f]);
  const RAR_TXT = { Junk: ['À vendre au marchand.', 'Sell to a merchant.'], Basic: ['Niveaux 1–80, sans amélioration.', 'Levels 1–80, no upgrade.'], Fine: ['Butin courant.', 'Common loot.'], Masterwork: ['Butin fréquent, bonnes stats en montant.', 'Frequent loot, good stats while leveling.'], Rare: ['À recycler pour les ectoplasmes au 80.', 'Salvage for ectoplasm at 80.'], Exotic: ['L’objectif au niveau 80. Suffit partout.', 'The level-80 goal. Enough everywhere.'], Ascended: ['+5 % de stats, emplacements d’infusion.', '+5% stats, infusion slots.'], Legendary: ['Stats de l’élevé, changement à volonté, partagé.', 'Ascended stats, swap at will, shared.'] };

  // ---------- page profession (DEB-01) ----------
  function profPage(id) {
    const p = G.prof(id); const T = PROFS[id]; const I = profIndex(G, id);
    const elites = G.specsOf(id).filter((s) => s.elite);
    const wrows = I.weapons.sort((a, b) => weaponName(a.key).localeCompare(weaponName(b.key))).map((w) => {
      const hands = w.flags.includes('TwoHand') ? tx('Deux mains', 'Two-handed') : w.flags.filter((f) => f !== 'Aquatic').map((f) => ({ Mainhand: tx('Main droite', 'Main hand'), Offhand: tx('Main gauche', 'Off hand') }[f])).join(' / ');
      const req = w.spec ? `<span class="g2s-req"><img src="${esc(G.specById.get(w.spec)?.icon)}" alt="">${esc(G.name(G.specById.get(w.spec)))}</span>` : `<span class="muted">${esc(tx('Base', 'Core'))}</span>`;
      const aqua = w.flags.includes('Aquatic') ? ` · ${esc(w.key === 'Spear' ? tx('terre et sous l’eau (Janthir Wilds)', 'land and underwater (Janthir Wilds)') : tx('sous l’eau', 'underwater'))}` : '';
      return `<tr><td><b>${esc(weaponName(w.key))}</b></td><td>${esc(hands)}${aqua}</td><td>${req}</td></tr>`;
    }).join('');
    const mech = I.mech.filter((e) => e.node === 0 && /^Profession_/.test(e.slot)); const seen = new Set();
    const mechTiles = mech.filter((e) => { const s = sk(e.id); if (!s || seen.has(s.name)) return false; seen.add(s.name); return true; }).slice(0, 8).map((e) => `<button type="button" class="g2-tile f" data-skill="${e.id}" aria-label="${esc(sk(e.id).name)}"><img src="${esc(sk(e.id).icon)}" alt=""><span class="g2-key">${esc(slotLabel(e.slot))}</span></button>`).join('');
    return `<div class="g2s-profhead" style="--pc:${PROF_COLORS[id]}"><img src="${esc(p.icon_big || p.icon)}" alt=""><div><div class="g2s-chips"><span class="g2-wchip on">${esc(L(ARMOR_LABEL[ARMOR[id]]))}</span><span class="g2-wchip">${esc(L(HEALTH_LABEL[HEALTH[id]]))}</span>${elites.map((s) => `<span class="g2-wchip"><img src="${esc(s.icon)}" alt="">${esc(G.name(s))}</span>`).join('')}</div></div></div>
      <p class="g2s-lore">${esc(L(T.lore))}</p>
      <h4>${esc(tx('Style de jeu', 'Playstyle'))}</h4><p>${esc(L(T.style))}</p>
      <h4>${esc(tx('Mécanique de profession', 'Profession mechanic'))}</h4><p>${esc(L(T.mech))}</p>
      ${mechTiles ? `<div class="g2s-mech">${mechTiles}</div><p class="small muted">${esc(tx('Survolez ou touchez une compétence : données de l’API.', 'Hover or tap a skill: API data.'))}</p>` : ''}
      <h4>${esc(tx('Armes équipables', 'Usable weapons'))} <small class="muted">${I.weapons.length} · /v2/professions</small></h4>
      <div class="g2s-tablewrap"><table class="data g2s-table"><thead><tr><th>${esc(tx('Arme', 'Weapon'))}</th><th>${esc(tx('Mains', 'Hands'))}</th><th>${esc(tx('Requiert', 'Requires'))}</th></tr></thead><tbody>${wrows}</tbody></table></div>
      <h4>${esc(tx('Pour qui ?', 'For whom?'))}</h4><p>${esc(L(T.forWho))}</p>`;
  }

  // ---------- spécialisations (DEB-03) ----------
  function specsBlock() {
    const p = G.prof(st.prof); const specs = G.specsOf(st.prof); const I = profIndex(G, st.prof);
    const sel = `<div class="g2s-profsel">${G.profs.map((x) => `<button type="button" class="g2-prof ${x.id === st.prof ? 'on' : ''}" data-specprof="${x.id}" style="--pc:${PROF_COLORS[x.id]}" title="${esc(G.name(x))}"><img src="${esc(x.icon_big || x.icon)}" alt=""><span>${esc(G.name(x))}</span></button>`).join('')}</div>`;
    const core = specs.filter((s) => !s.elite).map((s) => `<div class="g2s-spec core"><img src="${esc(s.icon)}" alt=""><div><b>${esc(G.name(s))}</b><p>${esc(L(CORE[s.id] || ['', '']))}</p></div></div>`).join('');
    const elite = specs.filter((s) => s.elite).map((s) => {
      const E = ELITE[s.id] || { roles: [], text: ['', ''], who: ['', ''] }; const ex = expansionOf(s.id);
      const weap = I.weapons.filter((w) => w.spec === s.id).map((w) => weaponName(w.key));
      const mech = [...new Map(I.mech.filter((e) => e.node === s.id && /^Profession_/.test(e.slot)).map((e) => [sk(e.id).name, sk(e.id)])).values()].slice(0, 5);
      const cats = [...new Set([...I.heal, ...I.utility, ...I.elite].filter((e) => e.node === s.id).flatMap((e) => sk(e.id).categories || []))].map((c) => catLabel(c));
      const hu = [...I.heal, ...I.utility, ...I.elite].filter((e) => e.node === s.id).map((e) => sk(e.id)).slice(0, 7);
      return `<div class="g2s-spec elite ${E.recent ? 'recent' : ''}" style="--bg:url('${esc(s.background)}')"><div class="g2s-spechead"><img src="${esc(s.icon)}" alt=""><div><b>${esc(G.name(s))}</b><small>${ex ? `${esc(L([ex.fr, ex.en]))} (${ex.year})` : ''} · ${esc(tx('niveau 80, 250 points de héros', 'level 80, 250 hero points'))}</small></div><div class="g2s-roles">${E.roles.map((r) => `<span>${esc(L(ROLE_LABEL[r]))}</span>`).join('')}</div></div>
        <p>${esc(L(E.text))}</p>
        <dl class="g2s-dl"><dt>${esc(tx('Arme ajoutée', 'Added weapon'))}</dt><dd>${weap.length ? esc(weap.join(', ')) : `<span class="muted">${esc(tx('aucune (nouvelles compétences seulement)', 'none (new skills only)'))}</span>`}</dd>
        <dt>${esc(tx('Mécanique', 'Mechanic'))}</dt><dd>${mech.length ? mech.map((m) => `<button type="button" class="g2s-sk" data-skill="${m.id}"><img src="${esc(m.icon)}" alt="">${esc(m.name)}</button>`).join('') : `<span class="muted">${esc(tx('mécanique de base modifiée par les aptitudes', 'core mechanic modified by traits'))}</span>`}</dd>
        <dt>${esc(tx('Compétences', 'Skills'))}</dt><dd>${cats.length ? `<span class="muted">${esc(cats.join(' · '))}</span> ` : ''}${hu.map((m) => `<button type="button" class="g2s-sk" data-skill="${m.id}"><img src="${esc(m.icon)}" alt="">${esc(m.name)}</button>`).join('')}</dd>
        <dt>${esc(tx('Pour qui ?', 'For whom?'))}</dt><dd>${esc(L(E.who))}</dd></dl>
        <div class="g2s-specact"><a href="#/gw2-grimoire">${esc(tx('Voir dans le Grimoire', 'See in the Skill book'))} →</a>${E.recent ? `<span class="g2s-recent">${esc(tx('Spécialisation récente : conseils à compléter', 'Recent specialization: advice to be completed'))}</span>` : ''}</div></div>`;
    }).join('');
    return `${sel}<h4 style="--pc:${PROF_COLORS[st.prof]}">${esc(G.name(p))} — ${esc(tx('5 lignes de base', '5 core lines'))}</h4><div class="g2s-cores">${core}</div><h4>${esc(tx('Spécialisations d’élite', 'Elite specializations'))} <small class="muted">${specs.filter((s) => s.elite).length}</small></h4><div class="g2s-elites">${elite}</div>`;
  }

  // ---------- points de héros (DEB-02) ----------
  function trainingBlock() {
    const rows = G.profs.map((p) => {
      const byCat = { Skills: 0, Specializations: 0, EliteSpecializations: 0 }; const n = { Skills: 0, Specializations: 0, EliteSpecializations: 0 };
      for (const t of p.training || []) { const c = t.track.reduce((a, x) => a + (x.cost || 0), 0); byCat[t.category] = (byCat[t.category] || 0) + c; n[t.category] = (n[t.category] || 0) + 1; }
      const elite = (p.training || []).filter((t) => t.category === 'EliteSpecializations');
      const perElite = elite.length ? Math.round(byCat.EliteSpecializations / elite.length) : 0;
      return `<tr><td><a href="#" data-page="prof-${p.id}" class="g2s-plink" style="--pc:${PROF_COLORS[p.id]}"><img src="${esc(p.icon)}" alt="">${esc(G.name(p))}</a></td><td>${byCat.Skills} <small class="muted">(${n.Skills} ${tx('pistes', 'tracks')})</small></td><td>${byCat.Specializations} <small class="muted">(${n.Specializations})</small></td><td>${perElite} <small class="muted">× ${elite.length}</small></td></tr>`;
    }).join('');
    return `<h4>${esc(tx('Coût total des pistes d’entraînement', 'Total cost of training tracks'))} <small class="muted">/v2/professions · ${esc(tx('points de héros', 'hero points'))}</small></h4><div class="g2s-tablewrap"><table class="data g2s-table"><thead><tr><th>${esc(tx('Profession', 'Profession'))}</th><th>${esc(tx('Compétences de base', 'Core skills'))}</th><th>${esc(tx('Lignes de base', 'Core lines'))}</th><th>${esc(tx('Par spécialisation d’élite', 'Per elite specialization'))}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="small muted">${esc(tx('Les valeurs de l’API sont exprimées en unités internes ; en jeu, une spécialisation d’élite complète coûte 250 points de héros.', 'API values are expressed in internal units; in game, a full elite specialization costs 250 hero points.'))}</p>`;
  }

  // ---------- préfixes (DEB-09) ----------
  let prefixAll = false;
  function prefixesBlock() {
    if (!itemstats) return `<div class="small muted" id="g2s-prefwait">${esc(tx('Chargement des préfixes…', 'Loading prefixes…'))}</div>`;
    const seen = new Map();
    for (const s of itemstats) { if (!s.attributes?.length || s.attributes.every((a) => !a.multiplier)) continue; const key = s.name; if (!seen.has(key)) seen.set(key, s); }
    let list = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
    if (!prefixAll) list = list.filter((s) => BEGINNER.has(s.name));
    const rows = list.map((s) => { const at = [...s.attributes].sort((a, b) => b.multiplier - a.multiplier); const max = at[0].multiplier; return `<tr><td><b>${esc(lang === 'en' ? s.name : (s.name_fr ? s.name_fr.charAt(0).toUpperCase() + s.name_fr.slice(1) : s.name))}</b>${lang !== 'en' ? `<br><small class="muted">${esc(s.name)}</small>` : ''}</td><td>${at.map((a) => `<span class="g2s-stat ${a.multiplier === max && at.filter((x) => x.multiplier === max).length < at.length ? 'major' : ''}">${esc(L(STAT[a.attribute] || [a.attribute, a.attribute]))}</span>`).join(' ')}</td><td>${at.length}</td></tr>`; }).join('');
    return `<div class="g2s-prefbar"><h4>${esc(tx('Tous les préfixes', 'All prefixes'))} <small class="muted">/v2/itemstats · ${seen.size}</small></h4><label class="small"><input type="checkbox" id="g2s-prefall" ${prefixAll ? 'checked' : ''}> ${esc(tx('Afficher tout (sinon : adaptés aux débutants)', 'Show all (otherwise: beginner-friendly)'))}</label></div><div class="g2s-tablewrap"><table class="data g2s-table"><thead><tr><th>${esc(tx('Préfixe', 'Prefix'))}</th><th>${esc(tx('Statistiques (majeure en gras)', 'Stats (major in bold)'))}</th><th>#</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // ---------- améliorations (DEB-10) ----------
  const upgSearch = {};
  function upgradesBlock(b) {
    if (!upgrades) return `<div class="small muted">${esc(tx('Chargement…', 'Loading…'))}</div>`;
    const items = upgrades.items.filter((x) => x.type === b.kind);
    const name = (x) => (lang === 'en' ? x.name : x.name_fr || x.name);
    const picks = b.picks.map((n) => items.find((x) => x.name === n)).filter(Boolean);
    const price = (x) => (x.price?.sell ? `<span class="g2s-price" title="${esc(tx('Prix de vente au comptoir', 'Trading post sell price'))}">${coins(x.price.sell)}</span>` : `<span class="muted small">${esc(tx('hors comptoir', 'not on TP'))}</span>`);
    const bon = (x) => (x.bonuses ? `<ol class="g2s-bon">${(lang === 'en' ? x.bonuses : x.bonuses_fr || x.bonuses).map((s) => `<li>${descHtml(s)}</li>`).join('')}</ol>` : `<p>${descHtml(lang === 'en' ? x.buff || x.description : x.buff_fr || x.description_fr || x.buff || x.description)}</p>`);
    const card = (x) => `<div class="g2s-upg"><img src="${esc(x.icon)}" alt=""><div><div class="g2s-upghead"><b class="r-${x.rarity}">${esc(name(x))}</b>${price(x)}</div>${bon(x)}<div class="small muted"><code>${esc(x.chat_link || '')}</code>${lang !== 'en' ? ` · ${esc(x.name)}` : ''}</div></div></div>`;
    const qk = upgSearch[b.kind] || '';
    const found = qk.length >= 2 ? items.filter((x) => norm(name(x)).includes(norm(qk)) || norm(x.name).includes(norm(qk))).slice(0, 12) : [];
    const kindLbl = { Rune: tx('Runes supérieures', 'Superior runes'), Sigil: tx('Cachets supérieurs', 'Superior sigils'), Relic: tx('Reliques', 'Relics'), Salvage: tx('Kits de recyclage', 'Salvage kits') }[b.kind];
    return `<h4>${esc(kindLbl)} <small class="muted">${items.length} · /v2/items</small></h4>${b.intro ? `<p>${esc(L(b.intro))}</p>` : ''}<div class="g2s-upgs">${picks.map(card).join('')}</div>
      <div class="g2s-upgsearch"><input class="input" data-upgq="${b.kind}" type="search" value="${esc(qk)}" placeholder="${esc(tx('Chercher parmi tous les', 'Search all'))} ${esc(kindLbl.toLowerCase())}…"></div>${found.length ? `<div class="g2s-upgs">${found.map(card).join('')}</div>` : ''}`;
  }

  // ---------- builds « premier 80 » (DEB-06) ----------
  function resolveBuild(b) {
    const prof = G.prof(b.prof); const I = profIndex(G, b.prof);
    const specs = b.specs.map(([id, names]) => {
      const spec = G.specById.get(id); const picks = names.map((n, tier) => { const tierIds = spec.major_traits.slice(tier * 3, tier * 3 + 3); const found = tierIds.find((tid) => traitsEn?.[tid]?.name === n || traits?.[tid]?.name === n); return found || tierIds[1]; });
      return { spec, picks, choices: picks.map((tid) => (spec.major_traits.indexOf(tid) % 3) + 1) };
    });
    const all = [...I.heal, ...I.utility, ...I.elite].map((e) => sk(e.id)).filter(Boolean);
    const byName = (n) => all.find((s) => s.name === n || s.altName === n || s.name_en === n) || [...G.skills.values()].find((s) => (s.name === n || s.name_en === n || s.altName === n) && (s.professions || []).includes(b.prof));
    let skills = (b.skills || []).map(byName);
    let legends = [];
    if (b.legends) { legends = b.legends.map((id) => G.legends.find((l) => l.id === id)).filter(Boolean); const l = legends[0]; if (l) skills = [sk(l.heal), ...l.utilities.map(sk), sk(l.elite)]; }
    const pets = (b.pets || []).map((n) => G.pets.find((p) => p.name === n || p.name_fr === n)).filter(Boolean);
    return { prof, specs, skills, legends, pets };
  }
  function encodeBuild(b, R) {
    const bytes = new Uint8Array(44); const dv = new DataView(bytes.buffer);
    bytes[0] = 0x0d; bytes[1] = R.prof.code;
    R.specs.forEach((s, i) => { bytes[2 + i * 2] = s.spec.id; bytes[3 + i * 2] = s.choices.reduce((acc, c, tier) => acc | (c << (tier * 2)), 0); });
    const pal = new Map((R.prof.skills_by_palette || []).map(([p, id]) => [id, p]));
    const seq = [R.skills[0], null, R.skills[1], null, R.skills[2], null, R.skills[3], null, R.skills[4], null];
    seq.forEach((s, i) => dv.setUint16(8 + i * 2, s ? pal.get(s.id) || 0 : 0, true));
    if (b.pets) R.pets.forEach((p, i) => { if (i < 2) bytes[28 + i] = p.id; });
    if (b.legends) R.legends.forEach((l, i) => { if (i < 2) bytes[28 + i] = l.code; });
    return `[&${bytesToB64(bytes)}]`;
  }
  function buildsBlock() {
    if (!traits) return `<div class="small muted">${esc(tx('Chargement des aptitudes…', 'Loading traits…'))}</div>`;
    const list = FIRST_BUILDS.filter((b) => st.buildProf === 'all' || b.prof === st.buildProf);
    const sel = `<div class="g2s-profsel"><button type="button" class="g2-wchip ${st.buildProf === 'all' ? 'on' : ''}" data-buildprof="all">${esc(tx('Toutes', 'All'))}</button>${G.profs.map((x) => `<button type="button" class="g2-prof ${x.id === st.buildProf ? 'on' : ''}" data-buildprof="${x.id}" style="--pc:${PROF_COLORS[x.id]}" title="${esc(G.name(x))}"><img src="${esc(x.icon_big || x.icon)}" alt=""><span>${esc(G.name(x))}</span></button>`).join('')}</div>`;
    const cards = list.map((b) => {
      const R = resolveBuild(b); const code = encodeBuild(b, R); const ex = b.elite ? expansionOf(b.elite) : null;
      const specHtml = R.specs.map((s) => `<div class="g2s-bspec"><img src="${esc(s.spec.icon)}" alt="" title="${esc(G.name(s.spec))}"><div>${s.picks.map((tid) => { const t = traits[tid]; return t ? `<span class="g2s-trait" data-trait="${tid}"><img src="${esc(t.icon)}" alt="">${esc(t.name)}</span>` : ''; }).join('')}</div></div>`).join('');
      const bar = R.skills.map((s, i) => (s ? `<button type="button" class="g2-tile ${i === 0 ? 'heal' : i === 4 ? 'elite' : 'util'}" data-skill="${s.id}" aria-label="${esc(s.name)}"><img src="${esc(s.icon)}" alt=""><span class="g2-key">${['6', '7', '8', '9', '0'][i]}</span></button>` : `<span class="g2-tile empty"><span>?</span></span>`)).join('');
      const weap = b.weapons.map((w) => w.map(weaponName).join(' + ')).join(' ⇄ ');
      const extra = R.pets.length ? `<div class="small muted">${esc(tx('Familiers', 'Pets'))} : ${R.pets.map((p) => `<img class="g2s-pet" src="${esc(p.icon)}" alt="" title="${esc(G.name(p))}"> ${esc(G.name(p))}`).join(', ')}</div>` : R.legends.length ? `<div class="small muted">${esc(tx('Légendes', 'Legends'))} : ${R.legends.map((l) => esc(sk(l.swap)?.name || l.id)).join(' ⇄ ')}</div>` : '';
      return `<article class="g2s-build" style="--pc:${PROF_COLORS[b.prof]}">
        <header><img src="${esc(b.elite ? G.specById.get(b.elite)?.icon : R.prof.icon)}" alt=""><div><b>${esc(L(b.name))}</b><small>${esc(G.name(R.prof))} · ${esc(L(ROLE_LABEL[b.role]))}${ex ? ` · ${esc(L([ex.fr, ex.en]))}` : ` · ${esc(tx('sans extension', 'no expansion'))}`}</small></div></header>
        <div class="g2s-bweap">${esc(weap)}</div>
        <div class="g2s-bbar">${bar}</div>
        <div class="g2s-bspecs">${specHtml}</div>${extra}
        <p>${esc(L(b.tip))}</p>
        <div class="g2s-bcode"><button type="button" class="btn" data-copy="${esc(code)}">${esc(tx('Copier le code de modèle', 'Copy template code'))}</button><code>${esc(code)}</code></div>
      </article>`;
    }).join('');
    return `<h4>${esc(tx('27 builds « premier 80 »', '27 “first 80” builds'))} <small class="muted">${esc(tx('révision', 'revision'))} ${BUILDS_REV}</small></h4><p class="small muted">${esc(tx('Simples et robustes pour le monde ouvert, à copier dans le panneau Héros → Build (icône de code). Équipement conseillé : Berserker (dégâts), Céleste ou Soldat (survie), Vipérin (altérations). Survolez ou touchez une compétence ou une aptitude pour lire sa fiche.', 'Simple and sturdy for the open world, to paste in Hero panel → Build (code icon). Suggested gear: Berserker (damage), Celestial or Soldier (survival), Viper (conditions). Hover or tap a skill or trait to read its sheet.'))}</p>${sel}<div class="g2s-builds">${cards}</div>`;
  }

  // ---------- accueil (fil rouge, DEB-13) ----------
  const done = () => new Set(st.done);
  function homeHtml() {
    const d = done(); const next = PATH.find((s) => !d.has(s.id)); const n = PATH.filter((s) => d.has(s.id)).length; const pct = Math.round((n / PATH.length) * 100);
    const esq = pageById('esquive');
    const encart = `<section class="card g2s-encart"><div><div class="g2-steplbl" style="color:#ffb2a4">${esc(tx('Avant tout : la première compétence à apprendre', 'First of all: the first skill to learn'))}</div><h2>${esc(tx('Esquivez.', 'Dodge.'))}</h2><p>${esc(tx('Deux esquives d’affilée, une barre d’endurance qui se recharge seule, et pendant la roulade vous êtes invulnérable. Les cercles rouges au sol annoncent les coups à esquiver. Tout le reste du jeu se construit là-dessus.', 'Two dodges in a row, an endurance bar that refills on its own, and during the roll you are invulnerable. Red circles on the ground announce the hits to dodge. The whole game is built on this.'))}</p></div><div class="g2s-encart-side">${B.dodge()}<a href="#" class="btn primary" data-page="esquive">${esc(tx('Lire la page « L’esquive »', 'Read “Dodging”'))} (${esq.minutes} min)</a></div></section>`;
    const stepHtml = (s, i) => { const ok = d.has(s.id); const isNext = next?.id === s.id; const page = s.page && pageById(s.page); return `<div class="g2s-step ${ok ? 'done' : ''} ${isNext ? 'next' : ''}"><button type="button" class="g2s-dot" data-done="${s.id}" aria-pressed="${ok}" title="${esc(ok ? tx('Décocher', 'Uncheck') : tx('Marquer comme fait', 'Mark as done'))}">${ok ? '✓' : i + 1}</button><div><div class="g2s-steptitle"><b>${esc(L(s.title))}</b><span class="small muted">${esc(L(s.when))}</span></div><div class="small muted">${esc(L(s.sub))}</div></div>${page ? `<a href="#" data-page="${s.page}">${esc(ok ? tx('Relire', 'Reread') : tx('Lire la page', 'Read the page'))} →</a>` : `<a href="#/${s.route}">${esc(tx('Ouvrir', 'Open'))} →</a>`}</div>`; };
    const nextCard = next ? `<section class="card g2s-next"><div class="g2-steplbl" style="color:var(--gold)">${esc(tx('Étape suivante', 'Next step'))}</div><h3>${esc(L(next.title))}</h3><p class="muted">${esc(L(next.sub))} · ${esc(L(next.when))}</p>${next.page ? `<a href="#" class="btn primary" data-page="${next.page}">${esc(tx('Lire', 'Read'))} · ${pageById(next.page).minutes} min →</a>` : `<a href="#/${next.route}" class="btn primary">${esc(tx('Ouvrir le module', 'Open the module'))} →</a>`}</section>` : `<section class="card g2s-next"><div class="g2-steplbl" style="color:var(--gold)">${esc(tx('Parcours terminé', 'Path complete'))}</div><p>${esc(tx('Bravo ! Les chapitres restent là pour relire, et le module End game vous attend.', 'Well done! The chapters remain for rereading, and the End game module awaits.'))}</p></section>`;
    const chapters = `<section class="card"><div class="g2-steplbl">${esc(tx('Les chapitres', 'Chapters'))}</div><div class="g2s-chaplist">${CHAPTERS.map((c) => `<div><b style="color:${c.color}">${esc(L(c.title))}</b>${PAGES.filter((p) => p.chap === c.id && !p.prof).map((p) => `<a href="#" data-page="${p.id}">${esc(pageTitle(p))}</a>`).join('')}</div>`).join('')}</div></section>`;
    if (st.hidePath) {
      return `<div class="g2s-home">${quizCta()}${encart}
        <div class="g2s-homebar"><span class="small muted">${n} / ${PATH.length} ${esc(tx('jalons', 'milestones'))}</span><button type="button" class="btn" id="g2s-showpath">${esc(tx('Afficher mon parcours', 'Show my path'))}</button></div>
        <div class="g2s-tiles">${CHAPTERS.map((c) => { const pg = PAGES.filter((p) => p.chap === c.id && !p.prof); return `<a href="#" class="g2s-tile" data-page="${pg[0].id}" style="border-top-color:${c.color}"><b>${esc(L(c.title))}</b><span>${pg.map((p) => esc(pageTitle(p))).join(' · ')}</span><small>${pg.length} ${esc(tx('pages', 'pages'))} · ${pg.reduce((a, p) => a + p.minutes, 0)} min</small></a>`; }).join('')}</div></div>`;
    }
    return `<div class="g2s-home">
      <header class="g2s-head"><div><div class="g2-steplbl">${esc(tx('Bien débuter · votre fil rouge', 'Getting started · your path'))}</div><h1>${esc(tx('Bienvenue en Tyrie', 'Welcome to Tyria'))}</h1></div><div class="g2s-prog"><span class="muted">${esc(tx('Progression', 'Progress'))}</span><span class="g2s-bar"><span style="width:${pct}%"></span></span><b>${n} / ${PATH.length}</b></div></header>
      ${quizCta()}
      ${encart}
      <div class="g2s-cols">
        <section class="card g2s-path"><div class="g2s-pathhead"><h2>${esc(tx('Votre parcours', 'Your path'))}</h2><span class="small muted">${esc(tx('cochez au fil du jeu · mémorisé sur cet appareil', 'tick as you play · saved on this device'))}</span><button type="button" class="btn small" id="g2s-hidepath">${esc(tx('Masquer mon parcours', 'Hide my path'))}</button></div>${PATH.map(stepHtml).join('')}</section>
        <div class="g2s-side">${nextCard}${chapters}</div>
      </div></div>`;
  }

  // ---------- page (gabarit A, DEB-22) ----------
  function tocHtml() {
    return `<aside class="card g2s-toc ${tocOpen ? 'open' : ''}"><input class="input" id="g2s-q" type="search" placeholder="${esc(tx('Rechercher dans Bien débuter…', 'Search Getting started…'))}" value="${esc(q)}" autocomplete="off">
      <a href="#" class="g2s-tochome ${st.page ? '' : 'on'}" data-home="1">⌂ ${esc(tx('Accueil · mon parcours', 'Home · my path'))}</a>
      <button type="button" class="btn small g2s-tocbtn" id="g2s-tocbtn" aria-expanded="${tocOpen}">${esc(tx('Sommaire', 'Contents'))} ${tocOpen ? '▴' : '▾'}</button>
      ${CHAPTERS.map((c) => `<div class="g2s-tocchap"><b style="color:${c.color}">${esc(L(c.title))}</b>${PAGES.filter((p) => p.chap === c.id).map((p) => `<a href="#" class="${st.page === p.id ? 'on' : ''} ${p.prof ? 'sub' : ''}" data-page="${p.id}">${p.prof ? `<img src="${esc(G.prof(p.prof).icon)}" alt="">` : ''}${esc(pageTitle(p))}${done().size && PATH.some((s) => s.page === p.id && done().has(s.id)) ? ' <i class="g2s-ok">✓</i>' : ''}</a>`).join('')}</div>`).join('')}
      <p class="small muted g2s-rev">${esc(tx('Révision', 'Revision'))} ${REV} · ${esc(tx('sources : wiki officiel', 'sources: official wiki'))}</p></aside>`;
  }
  function searchHtml() {
    const nq = norm(q); const hits = [];
    for (const p of PAGES) { const text = norm([pageTitle(p), ...(lang === 'en' ? p.summaryEn || [] : p.summary || []), ...(p.blocks || []).flatMap((b) => [L(b), ...(b.items || []).flatMap((x) => (x.text && x.name ? [L(x.name), L(x.text)] : [L(x.title || x)])), ...(Array.isArray(b.text) ? b.text.map(L) : []), ...(b.rows || []).flat().map(L)]), ...(p.remember || []).map(L)].join(' ').replace(/<[^>]+>/g, '')); if (text.includes(nq)) hits.push({ p, kind: 'page' }); }
    const terms = LEXICON.filter((t) => norm(`${t.fr} ${t.en} ${L(t.effect)}`).includes(nq));
    const builds = FIRST_BUILDS.filter((b) => norm(L(b.name)).includes(nq));
    const faq = FAQ.filter((f) => norm(`${L(f.q)} ${L(f.a)}`).includes(nq)).slice(0, 8);
    const gl = glossary().filter((t) => norm(`${t.term} ${t.termEn || ''} ${t.long}`).includes(nq)).slice(0, 12);
    return `<article class="card g2s-article"><h1>${esc(tx('Résultats pour', 'Results for'))} « ${esc(q)} »</h1>
      ${faq.length ? `<h4>${esc(tx('Foire aux questions', 'FAQ'))}</h4><div class="g2s-faq">${faq.map((f) => `<details class="g2s-faqitem" open><summary>${esc(L(f.q))}</summary><p>${esc(L(f.a))}</p></details>`).join('')}</div>` : ''}
      ${gl.length ? `<h4>${esc(tx('Glossaire', 'Glossary'))}</h4><div class="g2s-gloss">${gl.map((t) => `<div class="g2s-gterm">${t.icon ? `<img src="${esc(t.icon)}" alt="">` : ''}<div><b>${esc(lang === 'en' && t.termEn ? t.termEn : t.term)}</b><p>${esc(L(t.def))}</p></div></div>`).join('')}</div>` : ''}
      ${hits.length ? `<h4>${esc(tx('Pages', 'Pages'))}</h4><div class="g2s-hits">${hits.map(({ p }) => `<a href="#" data-page="${p.id}"><b>${esc(pageTitle(p))}</b><small>${esc(L(CHAPTERS.find((c) => c.id === p.chap).title))}${p.prof ? '' : ` · ${esc((lang === 'en' ? p.summaryEn : p.summary)[0])}`}</small></a>`).join('')}</div>` : ''}
      ${terms.length ? `<h4>${esc(tx('Lexique', 'Lexicon'))}</h4><div class="g2s-terms">${terms.map(termCard).join('')}</div>` : ''}
      ${builds.length ? `<h4>${esc(tx('Builds', 'Builds'))}</h4><div class="g2s-hits">${builds.map((b) => `<a href="#" data-page="premier-build" data-buildprof="${b.prof}"><b>${esc(L(b.name))}</b><small>${esc(G.name(G.prof(b.prof)))}</small></a>`).join('')}</div>` : ''}
      ${!hits.length && !terms.length && !builds.length && !faq.length && !gl.length ? `<p class="muted">${esc(tx('Aucun résultat.', 'No result.'))}</p>` : ''}</article>`;
  }
  function articleHtml(p) {
    const i = PAGES.indexOf(p); const prev = PAGES[i - 1]; const next = PAGES[i + 1];
    const chap = CHAPTERS.find((c) => c.id === p.chap);
    const summary = lang === 'en' ? p.summaryEn : p.summary;
    const further = (p.further || []).map((f) => { const label = esc(L(f.label)); if (f.url) return `<a class="btn" href="${esc(f.prof ? f.url[lang].replace(/[^/]+$/, encodeURIComponent(G.name(G.prof(p.prof)).replace(/ /g, '_'))) : f.url[lang])}" target="_blank" rel="noopener">${label} ↗</a>`; if (f.route) return `<a class="btn" href="#/${f.route}${f.prof ? `?prof=${f.prof}` : ''}">${label} →</a>`; if (f.page) return `<a class="btn" href="#" data-page="${f.page}" ${f.prof ? `data-buildprof="${f.prof}"` : ''}>${label} →</a>`; return ''; }).join('');
    return `<article class="card g2s-article" style="--cc:${chap.color}">
      <div class="g2s-crumb"><a href="#" data-home="1">${esc(tx('Bien débuter', 'Getting started'))}</a> › <span style="color:${chap.color}">${esc(L(chap.title))}</span>${p.req ? ` <span class="badge" title="${esc(tx('Exigence du cahier des charges', 'Specification requirement'))}">${esc(p.req)}</span>` : ''} <span class="small muted">· ${p.minutes} min</span></div>
      <h1>${esc(pageTitle(p))}</h1>
      ${summary ? `<ul class="g2s-summary">${summary.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      <div class="g2s-body">${(p.blocks || []).map((b) => (B[b.t] ? B[b.t](b) : '')).join('')}</div>
      ${p.remember ? `<section class="g2s-remember"><div class="g2-steplbl">${esc(tx('À retenir', 'Key takeaways'))}</div><ul>${p.remember.map((r) => `<li>${inline(L(r))}</li>`).join('')}</ul></section>` : ''}
      ${further ? `<section class="g2s-further"><div class="g2-steplbl">${esc(tx('Pour aller plus loin', 'To go further'))}</div><div class="g2s-furtherlinks">${further}</div></section>` : ''}
      <nav class="g2s-pager">${prev ? `<a href="#" class="btn" data-page="${prev.id}">← ${esc(pageTitle(prev))}</a>` : '<span></span>'}${next ? `<a href="#" class="btn primary" data-page="${next.id}">${esc(tx('Suivant', 'Next'))} : ${esc(pageTitle(next))} →</a>` : `<a href="#" class="btn primary" data-home="1">${esc(tx('Retour à mon parcours', 'Back to my path'))}</a>`}</nav>
      <p class="small muted">${esc(tx('Sources : wiki officiel de Guild Wars 2 (FR / EN) et API officielle. Icônes © ArenaNet. Révision', 'Sources: official Guild Wars 2 wiki (FR / EN) and official API. Icons © ArenaNet. Revision'))} ${REV}.</p>
    </article>`;
  }

  // ---------- rendu ----------
  function render() {
    const page = st.page && pageById(st.page);
    const body = q.trim().length >= 2 ? searchHtml() : page ? articleHtml(page) : homeHtml();
    root.innerHTML = `<div class="g2s ${page || q.trim().length >= 2 ? 'reading' : 'home'}">${tocHtml()}<main class="g2s-main">${body}</main></div>`;
    root.closest('#view')?.scrollTo?.(0, 0);
  }
  function goPage(id, { sub = true } = {}) {
    if (!pageById(id)) return;
    const wasHome = !st.page;
    st.page = id; persist(); q = ''; render();
    if (sub && wasHome && narrow.matches) openSub('g2start', () => { st.page = null; persist(); render(); });
  }
  function goHome() { st.page = null; persist(); q = ''; closeSub('g2start'); render(); }
  const narrow = window.matchMedia('(max-width: 1100px)');

  // ---------- événements ----------
  root.addEventListener('click', async (ev) => {
    const t = ev.target;
    const pg = t.closest('[data-page]'); if (pg) { ev.preventDefault(); if (pg.dataset.buildprof) { st.buildProf = pg.dataset.buildprof; } goPage(pg.dataset.page); return; }
    if (t.closest('[data-home]')) { ev.preventDefault(); goHome(); return; }
    const wm = t.closest('[data-wvwmap]'); if (wm) { modal(`<figure class="g2s-wbig"><img src="assets/gw2/wvw/${esc(wm.dataset.wvwmap)}.webp" alt=""><figcaption>${esc(wm.dataset.cap)}</figcaption></figure>`, 'g2s-wmodal'); return; }
    const vt = t.closest('.eg2-vthumb'); if (vt) { vt.outerHTML = `<div class="eg2-vframe"><iframe src="https://www.youtube-nocookie.com/embed/${esc(vt.closest('.eg2-video').dataset.vid)}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`; return; }
    const dn = t.closest('[data-done]'); if (dn) { const id = dn.dataset.done; const s = new Set(st.done); if (s.has(id)) s.delete(id); else s.add(id); st.done = [...s]; persist(); render(); return; }
    if (t.closest('#g2s-tocbtn')) { tocOpen = !tocOpen; root.querySelector('.g2s-toc')?.classList.toggle('open', tocOpen); const bt = root.querySelector('#g2s-tocbtn'); bt.setAttribute('aria-expanded', tocOpen); bt.textContent = `${tx('Sommaire', 'Contents')} ${tocOpen ? '▴' : '▾'}`; return; }
    if (t.closest('#g2s-hidepath')) { st.hidePath = true; persist(); render(); return; }
    if (t.closest('#g2s-showpath')) { st.hidePath = false; persist(); render(); return; }
    const qz = t.closest('[data-quiz]'); if (qz) { const v = qz.dataset.quiz; if (v === 'reset' || v === 'restart') { ui.quiz = []; st.quiz = null; } else if (v === 'back') ui.quiz.pop(); else ui.quiz.push(Number(v)); if (ui.quiz.length === QUIZ.length) st.quiz = [...ui.quiz]; persist(); if (v === 'restart') { goPage('questionnaire'); return; } render(); return; }
    const ft = t.closest('[data-faqtheme]'); if (ft) { ui.faqTheme = ft.dataset.faqtheme; render(); return; }
    const gc = t.closest('[data-glosscat]'); if (gc) { ui.glossCat = gc.dataset.glosscat; render(); return; }
    const gg = t.closest('[data-glossgame]'); if (gg) { ui.glossGame = gg.dataset.glossgame; render(); return; }
    const sp = t.closest('[data-specprof]'); if (sp) { st.prof = sp.dataset.specprof; persist(); render(); return; }
    const bp = t.closest('[data-buildprof]'); if (bp && !bp.dataset.page) { st.buildProf = bp.dataset.buildprof; persist(); render(); return; }
    const cp = t.closest('[data-copy]'); if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy); const old = cp.textContent; cp.textContent = tx('Copié !', 'Copied!'); setTimeout(() => { cp.textContent = old; }, 1200); } catch { /* presse-papiers indisponible */ } return; }
    if (t.closest('.g-sheet-x')) { closeSheet(); return; }
    const skEl = t.closest('[data-skill], [data-term], [data-trait]');
    if (skEl && narrow.matches) { openSheet(sheetFor(skEl)); return; }
  });
  root.addEventListener('change', (ev) => { if (ev.target.id === 'g2s-prefall') { prefixAll = ev.target.checked; render(); } });
  root.addEventListener('input', debounce((ev) => {
    if (ev.target.id === 'g2s-q') { q = ev.target.value; render(); const el = root.querySelector('#g2s-q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
    if (ev.target.dataset?.faqq) { ui.faqQ = ev.target.value; render(); const el = root.querySelector('[data-faqq]'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } return; }
    if (ev.target.dataset?.glossq) { ui.glossQ = ev.target.value; render(); const el = root.querySelector('[data-glossq]'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } return; }
    const uk = ev.target.dataset?.upgq; if (uk) { upgSearch[uk] = ev.target.value; render(); const el = root.querySelector(`[data-upgq="${uk}"]`); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
  }, 180));

  // fiches : survol (souris) via la bulle commune ; au doigt, panneau bas
  const sheetFor = (el) => (el.dataset.skill ? skillTooltip(G, sk(el.dataset.skill), { compact: true }) : el.dataset.term ? termTip(LEX_BY_ID.get(el.dataset.term)) : traitTip(traits?.[el.dataset.trait]));
  const traitTip = (t) => (t ? `<div class="g2-tip"><div class="g2-tip-head"><img class="g2-sk" src="${esc(t.icon)}" alt=""><div class="g2-tip-title"><b>${esc(t.name)}</b><small class="muted">${esc(tx('Aptitude', 'Trait'))} · ${esc(G.name(G.specById.get(t.specialization)) || '')} · ${esc(t.slot === 'Major' ? tx('majeure', 'major') : tx('mineure', 'minor'))}</small></div></div><p class="g2-tip-desc">${descHtml(t.description)}</p></div>` : '');
  // bulle générique (compétence, terme, aptitude) — même nœud flottant que le Grimoire
  let floatEl = null;
  const over = (ev) => { if (ev.pointerType !== 'mouse') return; const el = ev.target.closest('[data-skill], [data-term], [data-trait]'); if (!el) return; if (!floatEl) { floatEl = document.createElement('div'); floatEl.className = 'g2-float'; document.body.appendChild(floatEl); } floatEl.innerHTML = sheetFor(el); floatEl.hidden = false; move(ev); };
  const move = (ev) => { if (!floatEl || floatEl.hidden) return; const w = floatEl.offsetWidth, h = floatEl.offsetHeight; let x = ev.clientX + 16, y = ev.clientY + 16; if (x + w > window.innerWidth - 8) x = Math.max(8, ev.clientX - w - 16); if (y + h > window.innerHeight - 8) y = Math.max(8, window.innerHeight - h - 8); floatEl.style.transform = `translate(${x}px, ${y}px)`; };
  const out = (ev) => { if (ev.pointerType === 'mouse' && floatEl && ev.target.closest('[data-skill], [data-term], [data-trait]')) floatEl.hidden = true; };
  root.addEventListener('pointerover', over); root.addEventListener('pointermove', move); root.addEventListener('pointerout', out); root.addEventListener('pointerdown', () => { if (floatEl) floatEl.hidden = true; });
  let sheet = null;
  function openSheet(html) {
    if (!sheet) { sheet = document.createElement('section'); sheet.className = 'card g2-sheet sheet g2s-sheet'; document.body.appendChild(sheet); }
    sheet.innerHTML = `<button class="g-sheet-x" aria-label="${esc(tx('Fermer', 'Close'))}">✕</button>${html}`; sheet.hidden = false;
    openSub('g2start-sheet', closeSheet);
    setTimeout(() => document.addEventListener('pointerdown', sheetOutside, true));
  }
  function closeSheet() { closeSub('g2start-sheet'); if (sheet) sheet.hidden = true; document.removeEventListener('pointerdown', sheetOutside, true); }
  function sheetOutside(ev) { if (!root.isConnected) { document.removeEventListener('pointerdown', sheetOutside, true); return; } if (sheet?.contains(ev.target) || ev.target.closest?.('[data-skill], [data-term], [data-trait], #btn-back')) return; closeSheet(); }
  // v0.92 — écouteur nommé, retiré au démontage (il s'accumulait à chaque visite de l'onglet)
  const onSheetX = (ev) => { if (sheet && ev.target.closest('.g-sheet-x') && sheet.contains(ev.target)) closeSheet(); };
  document.addEventListener('click', onSheetX);

  render();
  // données secondaires, chargées après le premier rendu
  // v0.92 — chargement mémorisé au niveau du module (par langue) : plus de re-téléchargement à chaque montage
  if (!EXTRA_P[lang]) EXTRA_P[lang] = Promise.all([getJson('upgrades.json'), getJson('itemstats.json'), getJson(`traits-${lang}.json`), lang === 'en' ? null : getJson('traits-en.json')]).then((r) => { if (r.slice(0, 3).some((x) => !x)) delete EXTRA_P[lang]; return r; });
  EXTRA_P[lang].then(([u, i, t, te]) => { upgrades = u; itemstats = i; traits = t; traitsEn = te || t; if (root.isConnected && (st.page || q)) render(); });

  return () => { hideSkillHover(); root.removeEventListener('pointerover', over); if (floatEl) floatEl.remove(); if (sheet) sheet.remove(); document.removeEventListener('pointerdown', sheetOutside, true); document.removeEventListener('click', onSheetX); };
}
