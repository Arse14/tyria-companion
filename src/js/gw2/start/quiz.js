// v0.65 (CDCF v2.0, lot 3 — DEB-14) : « Quelle profession pour moi ? » — 6 questions, chaque réponse donne des points
// aux professions ; les 2 ou 3 meilleures sont proposées avec une justification. Toute combinaison propose ≥ 2 professions.
const P = ['Guardian', 'Warrior', 'Engineer', 'Ranger', 'Thief', 'Elementalist', 'Mesmer', 'Necromancer', 'Revenant'];
const pts = (o) => Object.fromEntries(P.map((p) => [p, o[p] || 0]));
export const QUIZ = [
  { id: 'range', q: ['Vous préférez combattre…', 'You prefer to fight…'], a: [
    { t: ['Au corps à corps, dans la mêlée', 'In melee, in the thick of it'], s: pts({ Guardian: 2, Warrior: 3, Revenant: 2, Thief: 1, Necromancer: 1 }) },
    { t: ['À distance, en gardant du recul', 'At range, keeping my distance'], s: pts({ Ranger: 3, Elementalist: 2, Engineer: 2, Necromancer: 1, Mesmer: 1 }) },
    { t: ['Les deux, selon la situation', 'Both, depending on the situation'], s: pts({ Mesmer: 2, Necromancer: 2, Engineer: 1, Guardian: 1, Revenant: 1, Ranger: 1 }) },
  ] },
  { id: 'complexity', q: ['Combien de boutons voulez-vous gérer ?', 'How many buttons do you want to manage?'], a: [
    { t: ['Peu : quelques compétences fortes, bien placées', 'Few: a handful of strong, well-placed skills'], s: pts({ Warrior: 3, Necromancer: 2, Ranger: 2, Guardian: 1 }) },
    { t: ['Un bon rythme, sans être submergé', 'A good rhythm without being swamped'], s: pts({ Guardian: 2, Revenant: 2, Thief: 2, Mesmer: 1, Ranger: 1 }) },
    { t: ['Beaucoup : j’aime enchaîner et optimiser', 'Many: I like chaining and optimizing'], s: pts({ Elementalist: 3, Engineer: 3, Mesmer: 1, Thief: 1 }) },
  ] },
  { id: 'role', q: ['En groupe, vous aimez…', 'In a group you like to…'], a: [
    { t: ['Faire un maximum de dégâts', 'Deal maximum damage'], s: pts({ Thief: 2, Warrior: 2, Elementalist: 2, Necromancer: 1, Ranger: 1, Mesmer: 1 }) },
    { t: ['Soutenir et soigner les autres', 'Support and heal others'], s: pts({ Guardian: 3, Ranger: 2, Revenant: 2, Elementalist: 1, Mesmer: 1, Engineer: 1 }) },
    { t: ['Contrôler le combat, encaisser', 'Control the fight, tank hits'], s: pts({ Warrior: 2, Guardian: 2, Necromancer: 2, Engineer: 1, Mesmer: 1 }) },
  ] },
  { id: 'style', q: ['Quel univers vous attire ?', 'Which flavor appeals to you?'], a: [
    { t: ['Armure lourde, acier et bannières', 'Heavy armor, steel and banners'], s: pts({ Warrior: 3, Guardian: 2, Revenant: 2 }) },
    { t: ['Nature, bêtes et grands espaces', 'Nature, beasts and wide open spaces'], s: pts({ Ranger: 3, Elementalist: 1 }) },
    { t: ['Ombre, ruse et illusions', 'Shadow, cunning and illusions'], s: pts({ Thief: 3, Mesmer: 3, Necromancer: 1 }) },
    { t: ['Magie brute, machines ou nécromancie', 'Raw magic, machines or necromancy'], s: pts({ Elementalist: 3, Engineer: 3, Necromancer: 3 }) },
  ] },
  { id: 'solo', q: ['Vous jouerez surtout…', 'You will mostly play…'], a: [
    { t: ['Seul(e), à mon rythme', 'Alone, at my own pace'], s: pts({ Ranger: 2, Necromancer: 3, Warrior: 1, Engineer: 1, Guardian: 1 }) },
    { t: ['Avec des amis ou une guilde', 'With friends or a guild'], s: pts({ Guardian: 2, Mesmer: 2, Revenant: 1, Elementalist: 1, Engineer: 1 }) },
    { t: ['Un peu des deux', 'A bit of both'], s: pts({ Guardian: 1, Necromancer: 1, Warrior: 1, Ranger: 1, Revenant: 1, Thief: 1 }) },
  ] },
  { id: 'death', q: ['Mourir souvent au début, c’est…', 'Dying often early on is…'], a: [
    { t: ['Hors de question : je veux du solide', 'Out of the question: I want sturdy'], s: pts({ Warrior: 3, Necromancer: 3, Guardian: 1, Ranger: 1, Engineer: 1 }) },
    { t: ['Acceptable si je frappe fort', 'Fine if I hit hard'], s: pts({ Thief: 3, Elementalist: 3, Mesmer: 1 }) },
    { t: ['Pas un souci, j’apprends vite', 'Not an issue, I learn fast'], s: pts({ Elementalist: 1, Mesmer: 2, Revenant: 2, Engineer: 1, Thief: 1 }) },
  ] },
];

/** Justifications par profession, choisies selon la réponse dominante (fr/en). */
export const WHY = {
  Guardian: ['Solide, utile au groupe dès le début, et ses blocages pardonnent les erreurs.', 'Sturdy, useful to the group from day one, and its blocks forgive mistakes.'],
  Warrior: ['La profession la plus directe : grosse santé, gros coups, peu de pièges.', 'The most direct profession: big health, big hits, few traps.'],
  Engineer: ['Beaucoup d’outils à combiner ; le Méchamancien le rend très accessible.', 'Many tools to combine; the Mechanist makes it very accessible.'],
  Ranger: ['Un familier qui encaisse et un arc long : le confort en solo.', 'A pet that tanks and a longbow: solo comfort.'],
  Thief: ['Rapide, mobile, dévastateur — à condition d’esquiver.', 'Fast, mobile, devastating — as long as you dodge.'],
  Elementalist: ['Quatre éléments, beaucoup de compétences : exigeant mais gratifiant.', 'Four elements, lots of skills: demanding but rewarding.'],
  Mesmer: ['Illusions, portails et contrôle : le jeu malin par excellence.', 'Illusions, portals and control: clever play at its finest.'],
  Necromancer: ['Le linceul sert de seconde barre de vie : le lanceur de sorts le plus indulgent.', 'The shroud acts as a second health bar: the most forgiving caster.'],
  Revenant: ['Armure lourde et légendes à alterner ; demande une extension.', 'Heavy armor and legends to swap; requires an expansion.'],
};

/** Score → 2 ou 3 professions (toujours au moins 2). */
export function quizResult(answers) {
  const score = Object.fromEntries(P.map((p) => [p, 0]));
  QUIZ.forEach((q, i) => { const a = q.a[answers[i]]; if (a) for (const p of P) score[p] += a.s[p]; });
  const sorted = P.map((p) => [p, score[p]]).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 3).filter(([, s], i) => i < 2 || s >= sorted[1][1] - 1);
  return top.map(([p, s]) => ({ prof: p, score: s }));
}
