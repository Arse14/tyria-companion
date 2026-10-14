// Équivalents « vraie vie » du temps de jeu, affichés sous les heures du compte (page Compte).
// Chaque entrée : heures par unité (ou par tour complet pour les pourcentages) et une phrase par langue.
// Les durées sont des ordres de grandeur arrondis et vérifiables ; le ton reste bienveillant, jamais culpabilisant.

const s = (n, lang) => ((lang === 'en' ? n !== 1 : n >= 2) ? 's' : '');

export const PLAYTIME_FUN = [
  { per: 16, fr: (n, f) => `de quoi faire ${f} aller${s(n)}-retour${s(n)} Paris – New York en avion`, en: (n, f) => `enough for ${f} Paris – New York round trip${s(n, 'en')} by plane` },
  { per: 70, fr: (n, f) => `${f} intégrale${s(n)} de Game of Thrones, les 8 saisons d’affilée`, en: (n, f) => `${f} full binge${s(n, 'en')} of Game of Thrones, all 8 seasons` },
  { per: 4.5, fr: (n, f) => `${f} marathon${s(n)} bouclé${s(n)} en 4 h 30`, en: (n, f) => `${f} marathon${s(n, 'en')} finished in 4 h 30` },
  { per: 8015, pct: true, fr: (n, f) => `${f} % d’un tour de la Terre à pied, sans jamais s’arrêter`, en: (n, f) => `${f}% of a walk around the Earth, without a single break` },
  { per: 8, fr: (n, f) => `${f} vraie${s(n)} nuit${s(n)} de 8 h (le sommeil, c’est important aussi)`, en: (n, f) => `${f} proper 8-hour night${s(n, 'en')} of sleep (sleep matters too)` },
  { per: 1 / 40, fr: (n, f) => `${f} pizza${s(n)} napolitaine${s(n)} cuite${s(n)} 90 secondes au feu de bois`, en: (n, f) => `${f} Neapolitan pizza${s(n, 'en')}, 90 seconds each in a wood-fired oven` },
  { per: 11.4, fr: (n, f) => `${f} fois la trilogie du Seigneur des anneaux en version longue`, en: (n, f) => `${f} viewing${s(n, 'en')} of the extended Lord of the Rings trilogy` },
  { per: 19.7, fr: (n, f) => `${f} marathon${s(n)} des 8 films Harry Potter`, en: (n, f) => `${f} marathon${s(n, 'en')} of all 8 Harry Potter films` },
  { per: 40, fr: (n, f) => `lire ${f} fois Guerre et Paix — Ogden, le dernier des Nains, serait fier`, en: (n, f) => `reading War and Peace ${f} time${s(n, 'en')} — Ogden Stonehealer would be proud` },
  { per: 600, fr: (n, f) => `apprendre ${f} langue${s(n)} comme l’espagnol, selon le barème des diplomates américains (≈ 600 h)`, en: (n, f) => `learning ${f} language${s(n, 'en')} like Spanish, by the US diplomats’ yardstick (≈ 600 h)` },
  { per: 35, fr: (n, f) => `${f} permis de conduire (≈ 35 h de leçons chacun), sans griffon ni raptor`, en: (n, f) => `${f} driving licence${s(n, 'en')} (≈ 35 h of lessons each), no griffon or raptor allowed` },
  { per: 45, fr: (n, f) => `${f} brevet${s(n)} de pilote d’avion (45 h de vol minimum) — moins pratique que le planeur, mais quand même`, en: (n, f) => `${f} private pilot licence${s(n, 'en')} (45 flight hours minimum) — less handy than a glider, but still` },
  { per: 3, fr: (n, f) => `${f} bœuf${s(n)} bourguignon${s(n)} mijoté${s(n)} 3 h chacun`, en: (n, f) => `${f} beef bourguignon${s(n, 'en')}, slow-cooked 3 h each` },
  { per: 83.6, fr: (n, f) => `${f} Tour${s(n)} de France au rythme du maillot jaune`, en: (n, f) => `${f} Tour${s(n, 'en')} de France at the yellow jersey’s pace` },
  { per: 168, fr: (n, f) => `${f} traversée${s(n)} de l’Atlantique en voilier de course (≈ 7 jours)`, en: (n, f) => `${f} Atlantic crossing${s(n, 'en')} on a racing sailboat (≈ 7 days)` },
  { per: 1 / 20, fr: (n, f) => `${f} œuf${s(n)} à la coque, 3 minutes chrono`, en: (n, f) => `${f} soft-boiled egg${s(n, 'en')}, 3 minutes each` },
  { per: 76880, pct: true, fr: (n, f) => `${f} % du chemin jusqu’à la Lune, à pied`, en: (n, f) => `${f}% of the way to the Moon, on foot` },
  { per: 280, fr: (n, f) => `marcher ${f} fois de Paris à Rome (≈ 1 400 km)`, en: (n, f) => `walking from Paris to Rome ${f} time${s(n, 'en')} (≈ 1,400 km)` },
  { per: 1 / 3, fr: (n, f) => `${f} sieste${s(n)} flash de 20 minutes`, en: (n, f) => `${f} power nap${s(n, 'en')} of 20 minutes` },
  { per: 1.5, fr: (n, f) => `regarder ${f} fois Shrek — un ogre, comme un Norn mal réveillé`, en: (n, f) => `watching Shrek ${f} time${s(n, 'en')} — an ogre, much like a grumpy Norn` },
  { per: 3.2, fr: (n, f) => `${f} séance${s(n)} de Titanic (et toujours de la place sur la porte)`, en: (n, f) => `${f} screening${s(n, 'en')} of Titanic (and still room on that door)` },
  { per: 420, fr: (n, f) => `${f} fois l’anime One Piece en entier (≈ 1 100 épisodes)`, en: (n, f) => `the whole One Piece anime ${f} time${s(n, 'en')} (≈ 1,100 episodes)` },
  { per: 290, fr: (n, f) => `${f} intégrale${s(n)} des Simpson (≈ 790 épisodes)`, en: (n, f) => `${f} full run${s(n, 'en')} of The Simpsons (≈ 790 episodes)` },
  { per: 86, fr: (n, f) => `${f} intégrale${s(n)} de Friends, les 10 saisons`, en: (n, f) => `${f} full run${s(n, 'en')} of Friends, all 10 seasons` },
  { per: 2, fr: (n, f) => `${f} cycle${s(n)} jour/nuit complet${s(n)} en Tyrie (2 h chacun)`, en: (n, f) => `${f} full Tyrian day/night cycle${s(n, 'en')} (2 h each)` },
  { per: 1440, fr: (n, f) => `${f} expédition${s(n)} sur l’Everest (≈ 60 jours) — les Norns appellent ça une promenade`, en: (n, f) => `${f} Everest expedition${s(n, 'en')} (≈ 60 days) — the Norn would call it a stroll` },
  { per: 10, fr: (n, f) => `apprendre à jongler à 3 balles ${f} fois (≈ 10 h)`, en: (n, f) => `learning to juggle 3 balls ${f} time${s(n, 'en')} (≈ 10 h)` },
  { per: 1 / 3, fr: (n, f) => `${f} café${s(n)} savouré${s(n)} en terrasse, 20 minutes chacun`, en: (n, f) => `${f} coffee${s(n, 'en')} sipped on a terrace, 20 minutes each` },
  { per: 74, fr: (n, f) => `${f} intégrale${s(n)} de The Office (US), 201 épisodes`, en: (n, f) => `${f} full run${s(n, 'en')} of The Office (US), 201 episodes` },
  { per: 2, fr: (n, f) => `${f} concert${s(n)} de 2 h au premier rang`, en: (n, f) => `${f} two-hour concert${s(n, 'en')} in the front row` },
  { per: 24, fr: (n, f) => `${f} journée${s(n)} entière${s(n)}, 24 h sur 24 — un vrai Asura en plein projet`, en: (n, f) => `${f} full day${s(n, 'en')}, around the clock — a true Asura mid-project` },
];

// Tire un équivalent au hasard pour `hours` heures (en évitant `skip`, l'index précédent).
// Retourne { i, text } ou null si rien ne tombe sur au moins 1 unité (ou 1 %).
export function playtimeFun(hours, lang = 'fr', skip = -1) {
  const loc = lang === 'en' ? 'en-US' : 'fr-FR';
  const ok = PLAYTIME_FUN.map((e, i) => ({ e, i, n: e.pct ? (hours / e.per) * 100 : hours / e.per }))
    .filter((x) => x.n >= 1 && x.i !== skip);
  if (!ok.length) return null;
  const { e, i, n } = ok[Math.floor(Math.random() * ok.length)];
  const r = n < 10 ? Math.round(n * 10) / 10 : Math.round(n);
  const f = new Intl.NumberFormat(loc, { maximumFractionDigits: 1 }).format(r);
  return { i, text: (lang === 'en' ? e.en : e.fr)(r, f) };
}
