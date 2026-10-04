// v0.65 (CDCF v2.0, lot 3 — DEB-14) : « Quelle profession pour moi ? » — chaque réponse donne des points aux professions ;
// les 2 ou 3 meilleures sont proposées. Toute combinaison propose ≥ 2 professions.
// v0.83 : 8 questions (+ « où jouer ? » et « quelles extensions ? », détectées par la clé API), pourcentage d'accord pour
// les 9 professions, « pourquoi » construit à partir des réponses, et 1 ou 2 spécialisations d'élite conseillées par
// profession, filtrées par les extensions possédées.
const P = ['Guardian', 'Warrior', 'Engineer', 'Ranger', 'Thief', 'Elementalist', 'Mesmer', 'Necromancer', 'Revenant'];
const pts = (o) => Object.fromEntries(P.map((p) => [p, o[p] || 0]));

// Chaque réponse porte aussi des « traits » (tag) utilisés pour choisir l'élite : range, role, ease, mode, exp.
export const QUIZ = [
  { id: 'range', q: ['Vous préférez combattre…', 'You prefer to fight…'], a: [
    { t: ['Au corps à corps, dans la mêlée', 'In melee, in the thick of it'], short: ['corps à corps', 'melee'], tag: { range: 'm' }, s: pts({ Guardian: 2, Warrior: 3, Revenant: 2, Thief: 1, Necromancer: 1 }) },
    { t: ['À distance, en gardant du recul', 'At range, keeping my distance'], short: ['à distance', 'ranged'], tag: { range: 'r' }, s: pts({ Ranger: 3, Elementalist: 2, Engineer: 2, Necromancer: 1, Mesmer: 1 }) },
    { t: ['Les deux, selon la situation', 'Both, depending on the situation'], short: ['mêlée et distance', 'melee and ranged'], tag: { range: 'b' }, s: pts({ Mesmer: 2, Necromancer: 2, Engineer: 1, Guardian: 1, Revenant: 1, Ranger: 1 }) },
  ] },
  { id: 'complexity', q: ['Combien de boutons voulez-vous gérer ?', 'How many buttons do you want to manage?'], a: [
    { t: ['Peu : quelques compétences fortes, bien placées', 'Few: a handful of strong, well-placed skills'], short: ['peu de boutons', 'few buttons'], tag: { ease: 1 }, s: pts({ Warrior: 3, Necromancer: 2, Ranger: 2, Guardian: 1 }) },
    { t: ['Un bon rythme, sans être submergé', 'A good rhythm without being swamped'], short: ['un rythme modéré', 'a moderate pace'], tag: { ease: 2 }, s: pts({ Guardian: 2, Revenant: 2, Thief: 2, Mesmer: 1, Ranger: 1 }) },
    { t: ['Beaucoup : j’aime enchaîner et optimiser', 'Many: I like chaining and optimizing'], short: ['beaucoup de boutons', 'many buttons'], tag: { ease: 3 }, s: pts({ Elementalist: 3, Engineer: 3, Mesmer: 1, Thief: 1 }) },
  ] },
  { id: 'role', q: ['En groupe, vous aimez…', 'In a group you like to…'], a: [
    { t: ['Faire un maximum de dégâts', 'Deal maximum damage'], short: ['les dégâts', 'damage'], tag: { role: 'dps' }, s: pts({ Thief: 2, Warrior: 2, Elementalist: 2, Necromancer: 1, Ranger: 1, Mesmer: 1 }) },
    { t: ['Soutenir et soigner les autres', 'Support and heal others'], short: ['le soutien', 'support'], tag: { role: 'support' }, s: pts({ Guardian: 3, Ranger: 2, Revenant: 2, Elementalist: 1, Mesmer: 1, Engineer: 1 }) },
    { t: ['Contrôler le combat, encaisser', 'Control the fight, tank hits'], short: ['le contrôle', 'control'], tag: { role: 'cc' }, s: pts({ Warrior: 2, Guardian: 2, Necromancer: 2, Engineer: 1, Mesmer: 1 }) },
  ] },
  { id: 'mode', q: ['Où voulez-vous surtout jouer ?', 'Where do you mostly want to play?'], hint: ['Toutes les professions font tout le contenu ; certaines brillent davantage dans un mode.', 'Every profession does all the content; some shine more in one mode.'], a: [
    { t: ['Monde ouvert et histoire', 'Open world and story'], short: ['le monde ouvert', 'the open world'], tag: { mode: 'open' }, s: pts({ Ranger: 2, Necromancer: 2, Warrior: 2, Engineer: 1, Guardian: 1 }) },
    { t: ['En groupe : fractales, rencontres, raids', 'In groups: fractals, strikes, raids'], short: ['le contenu de groupe', 'group content'], tag: { mode: 'group' }, s: pts({ Guardian: 2, Mesmer: 2, Revenant: 2, Elementalist: 1, Engineer: 1, Warrior: 1 }) },
    { t: ['Monde contre Monde (McM)', 'World vs. World (WvW)'], short: ['le McM', 'WvW'], tag: { mode: 'wvw' }, s: pts({ Guardian: 2, Necromancer: 2, Warrior: 1, Engineer: 1, Revenant: 1, Mesmer: 1 }) },
    { t: ['Joueur contre Joueur (JcJ)', 'Player vs. Player (PvP)'], short: ['le JcJ', 'PvP'], tag: { mode: 'pvp' }, s: pts({ Thief: 2, Mesmer: 2, Guardian: 1, Warrior: 1, Revenant: 1, Ranger: 1 }) },
  ] },
  { id: 'style', q: ['Quel univers vous attire ?', 'Which flavor appeals to you?'], a: [
    { t: ['Armure lourde, acier et bannières', 'Heavy armor, steel and banners'], short: ['l’armure lourde', 'heavy armor'], tag: {}, s: pts({ Warrior: 3, Guardian: 2, Revenant: 2 }) },
    { t: ['Nature, bêtes et grands espaces', 'Nature, beasts and wide open spaces'], short: ['la nature et les bêtes', 'nature and beasts'], tag: {}, s: pts({ Ranger: 3, Elementalist: 1 }) },
    { t: ['Ombre, ruse et illusions', 'Shadow, cunning and illusions'], short: ['l’ombre et la ruse', 'shadow and cunning'], tag: {}, s: pts({ Thief: 3, Mesmer: 3, Necromancer: 1 }) },
    { t: ['Magie brute, machines ou nécromancie', 'Raw magic, machines or necromancy'], short: ['la magie et les machines', 'magic and machines'], tag: {}, s: pts({ Elementalist: 3, Engineer: 3, Necromancer: 3 }) },
  ] },
  { id: 'solo', q: ['Vous jouerez surtout…', 'You will mostly play…'], a: [
    { t: ['Seul(e), à mon rythme', 'Alone, at my own pace'], short: ['le jeu en solo', 'solo play'], tag: {}, s: pts({ Ranger: 2, Necromancer: 3, Warrior: 1, Engineer: 1, Guardian: 1 }) },
    { t: ['Avec des amis ou une guilde', 'With friends or a guild'], short: ['le jeu entre amis', 'playing with friends'], tag: {}, s: pts({ Guardian: 2, Mesmer: 2, Revenant: 1, Elementalist: 1, Engineer: 1 }) },
    { t: ['Un peu des deux', 'A bit of both'], short: ['solo et groupe', 'solo and group'], tag: {}, s: pts({ Guardian: 1, Necromancer: 1, Warrior: 1, Ranger: 1, Revenant: 1, Thief: 1 }) },
  ] },
  { id: 'death', q: ['Mourir souvent au début, c’est…', 'Dying often early on is…'], a: [
    { t: ['Hors de question : je veux du solide', 'Out of the question: I want sturdy'], short: ['un personnage solide', 'a sturdy character'], tag: {}, s: pts({ Warrior: 3, Necromancer: 3, Guardian: 1, Ranger: 1, Engineer: 1 }) },
    { t: ['Acceptable si je frappe fort', 'Fine if I hit hard'], short: ['frapper fort quitte à être fragile', 'hitting hard even if fragile'], tag: {}, s: pts({ Thief: 3, Elementalist: 3, Mesmer: 1 }) },
    { t: ['Pas un souci, j’apprends vite', 'Not an issue, I learn fast'], short: ['apprendre en jouant', 'learning by playing'], tag: {}, s: pts({ Elementalist: 1, Mesmer: 2, Revenant: 2, Engineer: 1, Thief: 1 }) },
  ] },
  { id: 'exp', q: ['Quelles extensions avez-vous (ou comptez-vous prendre) ?', 'Which expansions do you own (or plan to get)?'], hint: ['Les spécialisations d’élite, qui changent la façon de jouer, viennent des extensions. Le Revenant en demande une.', 'Elite specializations, which change how you play, come from expansions. The Revenant requires one.'], a: [
    { t: ['Aucune pour l’instant (jeu de base gratuit)', 'None for now (free core game)'], short: ['le jeu de base', 'the core game'], tag: { exp: 0 }, s: pts({ Revenant: -20 }) },
    { t: ['Heart of Thorns et Path of Fire', 'Heart of Thorns and Path of Fire'], short: ['HoT et PoF', 'HoT and PoF'], tag: { exp: 2 }, s: pts({}) },
    { t: ['Toutes, ou presque', 'All of them, or nearly'], short: ['toutes les extensions', 'all expansions'], tag: { exp: 4 }, s: pts({}) },
    { t: ['Je ne sais pas encore', 'Not sure yet'], short: ['extensions à décider', 'expansions undecided'], tag: { exp: 4 }, s: pts({}) },
  ] },
];

/** Justifications par profession (fr/en). */
export const WHY = {
  Guardian: ['Solide, utile au groupe dès le début, et ses blocages pardonnent les erreurs.', 'Sturdy, useful to the group from day one, and its blocks forgive mistakes.'],
  Warrior: ['La profession la plus directe : grosse santé, gros coups, peu de pièges.', 'The most direct profession: big health, big hits, few traps.'],
  Engineer: ['Beaucoup d’outils à combiner ; le Mécaniste le rend très accessible.', 'Many tools to combine; the Mechanist makes it very accessible.'],
  Ranger: ['Un familier qui encaisse et un arc long : le confort en solo.', 'A pet that tanks and a longbow: solo comfort.'],
  Thief: ['Rapide, mobile, dévastateur — à condition d’esquiver.', 'Fast, mobile, devastating — as long as you dodge.'],
  Elementalist: ['Quatre éléments, beaucoup de compétences : exigeant mais gratifiant.', 'Four elements, lots of skills: demanding but rewarding.'],
  Mesmer: ['Illusions, portails et contrôle : le jeu malin par excellence.', 'Illusions, portals and control: clever play at its finest.'],
  Necromancer: ['Le linceul sert de seconde barre de vie : le lanceur de sorts le plus indulgent.', 'The shroud acts as a second health bar: the most forgiving caster.'],
  Revenant: ['Armure lourde et légendes à alterner ; demande une extension.', 'Heavy armor and legends to swap; requires an expansion.'],
};

// Spécialisations d'élite (id API) : facilité (1 simple … 3 exigeante), portée (m / r / b), modes où elles sont courantes,
// rang d'extension (1 HoT, 2 PoF, 3 EoD). Les rôles viennent de ELITE (professions.js). Les élites de Visions of Eternity
// (rôles encore à confirmer) ne sont pas proposées par le questionnaire.
export const ELITE_FIT = {
  Guardian: { 27: { ease: 1, range: 'b', modes: ['open', 'group', 'pvp'], x: 1 }, 62: { ease: 2, range: 'm', modes: ['group', 'wvw'], x: 2 }, 65: { ease: 2, range: 'm', modes: ['pvp', 'group'], x: 3 } },
  Warrior: { 18: { ease: 1, range: 'm', modes: ['open', 'group'], x: 1 }, 61: { ease: 2, range: 'm', modes: ['wvw', 'pvp'], x: 2 }, 68: { ease: 2, range: 'm', modes: ['group', 'open'], x: 3 } },
  Engineer: { 43: { ease: 2, range: 'm', modes: ['wvw', 'group'], x: 1 }, 57: { ease: 3, range: 'm', modes: ['group', 'pvp'], x: 2 }, 70: { ease: 1, range: 'r', modes: ['open', 'group'], x: 3 } },
  Ranger: { 5: { ease: 2, range: 'r', modes: ['group'], x: 1 }, 55: { ease: 1, range: 'b', modes: ['open', 'group', 'pvp'], x: 2 }, 72: { ease: 2, range: 'm', modes: ['group', 'pvp'], x: 3 } },
  Thief: { 7: { ease: 2, range: 'm', modes: ['open', 'pvp'], x: 1 }, 58: { ease: 1, range: 'r', modes: ['open', 'group'], x: 2 }, 71: { ease: 2, range: 'r', modes: ['group', 'wvw'], x: 3 } },
  Elementalist: { 48: { ease: 2, range: 'r', modes: ['group', 'wvw'], x: 1 }, 56: { ease: 3, range: 'b', modes: ['group', 'pvp'], x: 2 }, 67: { ease: 2, range: 'm', modes: ['open', 'group'], x: 3 } },
  Mesmer: { 40: { ease: 2, range: 'b', modes: ['group', 'wvw'], x: 1 }, 59: { ease: 2, range: 'm', modes: ['pvp', 'group'], x: 2 }, 66: { ease: 1, range: 'r', modes: ['open', 'group'], x: 3 } },
  Necromancer: { 34: { ease: 1, range: 'm', modes: ['open', 'group', 'wvw'], x: 1 }, 60: { ease: 2, range: 'r', modes: ['wvw', 'group'], x: 2 }, 64: { ease: 2, range: 'r', modes: ['group'], x: 3 } },
  Revenant: { 52: { ease: 2, range: 'm', modes: ['group', 'wvw'], x: 1 }, 63: { ease: 2, range: 'r', modes: ['group'], x: 2 }, 69: { ease: 2, range: 'm', modes: ['open', 'pvp'], x: 3 } },
};
const ROLE_OK = { dps: ['dps', 'condi'], support: ['support', 'heal'], cc: ['cc', 'tank'] };

/** Rang d'extension possédé d'après /v2/account (access) : 0 aucune, 2 HoT + PoF, 4 EoD ou plus ; null si inconnu. */
export function ownedExpRank(access) {
  if (!Array.isArray(access) || !access.length) return null;
  const a = new Set(access);
  if (a.has('EndOfDragons') || a.has('SecretsOfTheObscure') || a.has('JanthirWilds') || a.has('VisionsOfEternity')) return 4;
  if (a.has('PathOfFire') || a.has('HeartOfThorns')) return 2;
  return 0;
}
/** Index de la réponse « extensions » correspondant au compte (pour la présélection). */
export const expAnswerFor = (rank) => (rank == null ? -1 : rank === 0 ? 0 : rank === 2 ? 1 : 2);

const tagsOf = (answers) => Object.assign({}, ...QUIZ.map((q, i) => q.a[answers[i]]?.tag || {}));

/** Élites conseillées pour une profession (1 ou 2), selon les réponses et l'extension. */
export function eliteFor(prof, answers, elites = {}) {
  const tg = tagsOf(answers);
  const exp = tg.exp ?? 4;
  if (exp === 0) return [];
  const fits = Object.entries(ELITE_FIT[prof] || {}).map(([id, f]) => {
    const roles = elites[id]?.roles || [];
    let sc = 0;
    if (tg.role && roles.some((r) => ROLE_OK[tg.role].includes(r))) sc += 3;
    if (tg.ease) sc += f.ease === tg.ease ? 2 : Math.abs(f.ease - tg.ease) === 1 ? 1 : 0;
    if (tg.range) sc += f.range === tg.range || f.range === 'b' || tg.range === 'b' ? 1 : 0;
    if (tg.mode && f.modes.includes(tg.mode)) sc += 2;
    return { id: Number(id), score: sc, x: f.x };
  }).filter((e) => e.x <= (exp === 2 ? 2 : 3)).sort((a, b) => b.score - a.score || a.x - b.x);
  if (!fits.length) return [];
  return fits[1] && fits[1].score >= fits[0].score - 1 ? fits.slice(0, 2) : fits.slice(0, 1);
}

/** Score maximal atteignable par profession (pour le pourcentage d'accord). */
const MAX = Object.fromEntries(P.map((p) => [p, QUIZ.reduce((n, q) => n + Math.max(0, ...q.a.map((a) => a.s[p])), 0)]));

/**
 * Résultat : 2 ou 3 professions (toujours au moins 2) avec pourcentage d'accord et réponses qui ont compté,
 * plus le classement des 9 professions (all).
 */
export function quizResult(answers) {
  const score = Object.fromEntries(P.map((p) => [p, 0]));
  const because = Object.fromEntries(P.map((p) => [p, []]));
  QUIZ.forEach((q, i) => { const a = q.a[answers[i]]; if (a) for (const p of P) { score[p] += a.s[p]; if (a.s[p] >= 2) because[p].push(a.short); } });
  const pct = (p) => Math.max(0, Math.round((score[p] / MAX[p]) * 100));
  const all = P.map((p) => ({ prof: p, score: score[p], pct: pct(p), because: because[p] })).sort((a, b) => b.pct - a.pct || b.score - a.score);
  // Classement sur le pourcentage d'accord (ce qui est affiché) ; une 3ᵉ profession seulement si elle est à 5 points de la 2ᵉ.
  const top = all.slice(0, 3).filter((x, i) => x.score > -10 && (i < 2 || x.pct >= all[1].pct - 5));
  return Object.assign(top, { all });
}
