// v0.92 — Guides « Tyria Companion » des succès arrivés avec Code of Creation (Visions of Eternity, 15/09/2026),
// pour les succès que le référentiel du Bus Magique (relevé du 28/09/2026) ne traite pas encore.
//
//  - Identifiants, noms FR/EN, objectifs : API officielle (/v2/achievements, /v2/achievements/categories,
//    relevée le 14/10/2026) — catégories 485 « Code de la création », 486 « Crevasses aux sources des lignes
//    de force », 484 « Fractale du trône solitaire », 487 « Convergence : Cœur de l’éternité »,
//    488 « Cœur de l’éternité » (raid), et les nouveautés des catégories Culture de Castora, Sources de
//    connaissance de maîtrise, Cœurs de renommée, Chasse aux brèches, Collections, Armes légendaires.
//  - Étapes : recoupées entre les objectifs de l’API et les guides cités dans `SRC` (GuildJen, Hardstuck,
//    annonce officielle). Les codes entre crochets ([&…=]) sont les liens de chat des points de passage
//    et points d’intérêt : à coller dans la discussion du jeu.
//  - Arborescence : `tcTree()` donne la rubrique « Code of Creation » rangée sous Visions of Eternity dans
//    l’arborescence du Bus (js/achievements.js, loadBus) ; les succès que le Bus traitera plus tard
//    (prochain relevé) en sont retirés automatiquement, sa page passe alors devant ce guide.
//  - Succès d’histoire cachés absents de l’API (non affichables) : « Home Again » (« De retour à la
//    maison ») et « All Is Forgiven (Again?) » — cités dans le guide de la maîtrise du chapitre.

/** Page « Chroniques » du Bus Magique pour ce chapitre (publiée après le relevé du 28/09/2026). */
export const BUS_CHRONICLE = '/pages/extension/gw2-voe/chroniques/visions-of-eternity-code-de-la-creation.html';

export const SRC = {
  story: { t: 'GuildJen — Code of Creation Story Achievements', u: 'https://guildjen.com/code-of-creation-story-achievements-guide/' },
  map: { t: 'GuildJen — Leyspring Hollows Achievements', u: 'https://guildjen.com/leyspring-hollows-achievements-guide/' },
  culture: { t: 'GuildJen — Castoran Culture Achievements', u: 'https://guildjen.com/castoran-culture-achievements-guide/' },
  insights: { t: 'GuildJen — Leyspring Hollows Mastery Insights', u: 'https://guildjen.com/leyspring-hollows-mastery-insights-guide/' },
  fractal: { t: 'Hardstuck — Solitary Throne', u: 'https://hardstuck.gg/gw2/guides/fractal-maps/solitary-throne/' },
  news: { t: 'ArenaNet — Code of Creation', u: 'https://www.guildwars2.com/en/news/play-the-finale-of-visions-of-eternity-today-with-code-of-creation/' },
  api: { t: 'API GW2 /v2/achievements', u: 'https://api.guildwars2.com/v2/achievements' },
};

// ------------------------------------------------------------------ arborescence
// Chaque nœud : t (titre), h (titre long, facultatif), p (page du Bus Magique, facultatif), a (ids), c (enfants).
const L = (fr, en) => ({ fr, en });
const TREE = {
  t: L('Code of Creation', 'Code of Creation'), h: L('Visions of Eternity : Code de la création', 'Visions of Eternity: Code of Creation'),
  c: [
    { t: L('Chroniques : Code de la création', 'Story: Code of Creation'), p: BUS_CHRONICLE, a: [9354], c: [
      { t: L('Révélations approfondies', 'Deeper Revelations'), p: BUS_CHRONICLE, a: [9292, 9418, 9469, 9375] },
      { t: L('Sous pression', 'Under Pressure'), p: BUS_CHRONICLE, a: [9463, 9419, 9350, 9471] },
      { t: L('Des ondes dans l’étang', 'Ripples in the Pond'), p: BUS_CHRONICLE, a: [9380, 9353, 9429, 9461] },
      { t: L('Le fardeau de la vision', 'The Burden of Seeing'), p: BUS_CHRONICLE, a: [9386, 9451, 9450, 9411, 9458] },
      { t: L('Ainsi soit-il', 'So Be It'), p: BUS_CHRONICLE, a: [9421, 9371, 9445, 9403] },
      { t: L('Tout ce que nous sommes', 'Everything That We Are'), p: BUS_CHRONICLE, a: [9400, 9358, 9432] },
    ] },
    { t: L('Crevasses aux sources des lignes de force', 'Leyspring Hollows'), a: [9417, 9002], c: [
      { t: L('Méta-événement : Les profondeurs de la cruauté', 'Meta-event: Depths of Cruelty'), a: [9457, 9473, 9474, 9356, 9408, 9424, 9462] },
      { t: L('Succès de carte', 'Map achievements'), a: [9434, 9455, 9452, 9425, 9430, 9399] },
      { t: L('Fléau de l’Enqueste', 'Bane of Inquest'), a: [9401, 9366] },
      { t: L('Historien de la source des lignes de force', 'Historian of the Leyspring'), a: [9377, 9367, 9442, 9431, 9360, 9351, 9374, 9407, 9383] },
      { t: L('Au nom de l’alliance', 'On Behalf of the Alliance'), a: [9470, 9464, 9372, 9390, 9438] },
      { t: L('Spéléologue', 'Speleologist'), a: [9393, 9355, 9446] },
      { t: L('Puzzles de saut et mini donjon', 'Jumping puzzles and minidungeon'), a: [9468, 9467, 9420, 9443, 9441, 9410, 9439, 9428, 9466, 9427] },
      { t: L('Aventures', 'Adventures'), a: [9448, 9465, 9415, 9392, 9460] },
      { t: L('Sources de connaissance de maîtrise', 'Mastery insights'), a: [9391, 9364, 9359, 9381, 9376, 9436, 9406] },
      { t: L('Cœurs de renommée', 'Renown hearts'), a: [9378, 9369, 9413, 9426] },
      { t: L('Chasse aux brèches', 'Rift hunting'), a: [9362, 9402] },
    ] },
    { t: L('Culture de Castora', 'Castoran Culture'), a: [9368, 9433, 9397] },
    { t: L('Amplification des brèches', 'Rift Amplification'), a: [9396, 9389, 9404] },
    { t: L('Fractale du trône solitaire', 'Solitary Throne Fractal'), a: [9352, 9459, 9453, 9444, 9357, 9449, 9456, 9370, 9379] },
    { t: L('Cœur de l’éternité (raid)', 'Nexus of Eternity (raid)'), a: [9387, 9414, 9398, 9472, 9478] },
    { t: L('Convergence : Cœur de l’éternité', 'Convergence: Nexus of Eternity'), a: [9349, 9394, 9435, 9405, 9409, 9447, 9422] },
    { t: L('Collections, légendaire et maîtrises', 'Collections, legendary and masteries'), a: [9416, 9437, 9361, 9454] },
  ],
};

/** Rubrique « Code of Creation » dans la langue voulue (copie neuve à chaque appel). */
export function tcTree(lang = 'fr') {
  const k = lang === 'en' ? 'en' : 'fr';
  const conv = (n) => ({ t: n.t[k], ...(n.h ? { h: n.h[k] } : {}), ...(n.p ? { p: n.p } : {}), a: [...(n.a || [])], c: (n.c || []).map(conv), tc: true });
  return conv(TREE);
}
/** Tous les succès de la rubrique. */
export const TC_IDS = (() => { const s = new Set(); const w = (n) => { (n.a || []).forEach((id) => s.add(id)); (n.c || []).forEach(w); }; w(TREE); return s; })();

// ------------------------------------------------------------------ guides
// Format : { src:[clés de SRC], fr:{ p, ol:[étapes], tips:[astuces] }, en:{ … } } — HTML simple, rédigé ici.
const G = {};
const def = (ids, g) => [].concat(ids).forEach((id) => { G[id] = g; });

// ---------- Chroniques : méta du chapitre
def(9354, { src: ['story', 'api'],
  fr: { p: 'Méta-succès du chapitre : 10 points, un point de maîtrise (Castora) et une relique (<i>Relic of the Last Tyrant</i>). Il faut terminer <b>25 succès éligibles</b> du chapitre Code of Creation (journal d’histoire de Visions of Eternity).',
    ol: ['Jouez les six chapitres dans l’ordre : Révélations approfondies, Sous pression, Des ondes dans l’étang, Le fardeau de la vision, Ainsi soit-il, Tout ce que nous sommes. Chaque fin de chapitre compte.',
      'Faites les succès annexes de chaque chapitre en même temps (voir les rubriques du chapitre) : la plupart ne se tentent qu’à un moment précis de l’instance.',
      'Un succès raté se rejoue : journal d’histoire › chapitre › « Rejouer ce chapitre ».'],
    tips: ['Deux succès cachés du chapitre comptent aussi mais n’apparaissent pas dans l’API (donc pas dans cette liste) : <i>All Is Forgiven (Again?)</i> (dans « Tout ce que nous sommes », parlez à Zeba avant de lire les papiers et avouez-lui votre supercherie) et <b>De retour à la maison</b> (<i>Home Again</i> : après le dernier chapitre, rendez visite à un vieil ami dans votre instance personnelle, PNJ signalé par une bulle sur la carte ; il rapporte une relique).',
      'Cette relique fait partie de la collection « Reliques : ensemble de Visions of Eternity n° 4 ».'] },
  en: { p: 'Chapter meta achievement: 10 points, one mastery point (Castora) and the <b>Relic of the Last Tyrant</b>. Complete <b>25 eligible achievements</b> from the Code of Creation chapter (Visions of Eternity story journal).',
    ol: ['Play the six chapters in order: Deeper Revelations, Under Pressure, Ripples in the Pond, The Burden of Seeing, So Be It, Everything That We Are. Each chapter completion counts.',
      'Do the side achievements of each chapter on the way (see each chapter’s section): most can only be attempted at a given moment of the instance.',
      'A missed achievement can be replayed: story journal › chapter › “Replay this chapter”.'],
    tips: ['Two hidden story achievements also count but are not exposed by the API (so they are not listed here): <i>All Is Forgiven (Again?)</i> (in “Everything That We Are”, talk to Zeba before reading the paperwork and confess your deception) and <i>Home Again</i> (after the last chapter, visit an old friend in your home instance — NPC marked with a speech bubble on the map; it rewards a relic).',
      'The Relic of the Last Tyrant is part of the “Relics—Visions of Eternity Set 4” collection.'] } });

// ---------- Révélations approfondies
def(9292, { src: ['story'],
  fr: { p: 'Succès de fin du chapitre 1 « Révélations approfondies » : atteindre les Crevasses aux sources des lignes de force. Il se termine en suivant l’histoire.',
    ol: ['Terminez « Le seul chemin » (acte précédent) puis lancez « Révélations approfondies » depuis le journal d’histoire.', 'Suivez l’enquête devant le Conseil des arcanes, puis le passage des Aruspices jusqu’à la nouvelle carte.'],
    tips: ['Profitez de ce chapitre pour « Efficacité des enquêtes », « Dans les tréfonds » et « Porte-flambeau ».'] },
  en: { p: 'Completion achievement of chapter 1 “Deeper Revelations”: reach Leyspring Hollows. It is earned by following the story.',
    ol: ['Finish “The Only Way” (previous act), then start “Deeper Revelations” from the story journal.', 'Go through the Arcane Council investigation, then the seer passageway down to the new map.'],
    tips: ['Do “Investigative Efficiency”, “Into the Depths” and “Torchbearer” during this chapter.'] } });
def(9418, { src: ['story'],
  fr: { p: 'Pendant l’audience devant le Conseil des arcanes, il faut présenter <b>chaque fois la bonne preuve avant la fin du premier chrono</b>.',
    ol: ['1re question : les <b>reçus d’achats de matériaux</b> (<i>Receipts for Material Purchases</i>).', '2e question : la copie du dossier <b>9C-0204L</b> — ordre d’audit du terminal de l’autorité portuaire (<i>FILE 9C-0204L: Port Authority Terminal Audit Order</i>).', '3e question : l’<b>enregistrement audio retrouvé à Castora</b> (<i>Audio Log Recovered on Castora</i>).'],
    tips: ['Lisez les questions à l’avance : une seule hésitation qui laisse filer le chrono fait échouer le succès. Rejouez le chapitre en cas d’erreur.'] },
  en: { p: 'During the hearing before the Arcane Council, present <b>the correct evidence each time before the initial timer runs out</b>.',
    ol: ['1st question: <b>Receipts for Material Purchases</b>.', '2nd question: the copy of <b>FILE 9C-0204L: Port Authority Terminal Audit Order</b>.', '3rd question: the <b>Audio Log Recovered on Castora</b>.'],
    tips: ['Any hesitation that lets the timer expire fails the achievement. Replay the chapter if needed.'] } });
def(9469, { src: ['story', 'api'],
  fr: { p: 'Quatre tablettes des Aruspices à trouver dans le Jardin de l’éternité et les Crevasses aux sources des lignes de force, <b>pendant l’étape correspondante de l’histoire</b>.',
    ol: ['<b>Avant-poste du Bois profond</b> (Jardin de l’éternité) : sur une table derrière Isgarren — « découverte récente d’un érudit de la Garde astrale ».', '<b>Près de l’Atelier de Gardesano</b> : au sol, à l’étage au-dessus de l’atelier.', '<b>Aiguillon de l’exaltation</b> : dans l’instance du Temple du manteau béni, une fois que le haut-intendant Fillics a ouvert le passage vers la suite.', '<b>Crevasses aux sources des lignes de force</b> : au bout du long passage sombre et sinueux (celui du flambeau), sur la paroi de gauche.'],
    tips: ['Les deux tablettes de monde ouvert n’apparaissent que pendant l’étape d’histoire qui les concerne : si elles manquent, rejouez le chapitre.'] },
  en: { p: 'Four seer tablets to find in Eternity’s Garden and Leyspring Hollows, <b>during the matching story step</b>.',
    ol: ['<b>Deepwood Outpost</b> (Eternity’s Garden): on a table behind Isgarren.', '<b>Near Gardesano’s Atelier</b>: on the floor above the atelier.', '<b>Spire of Exaltation</b>: inside the Temple of the Blessed Mantle instance, after High Steward Fillics opens the way forward.', '<b>Leyspring Hollows</b>: at the end of the long dark winding passage (the torch run), on the left wall.'],
    tips: ['The two open-world tablets only spawn during their story step: replay the chapter if they are missing.'] } });
def(9375, { src: ['story'],
  fr: { p: 'Porter le flambeau d’un bout à l’autre du couloir des Aruspices sans qu’il s’éteigne. Le flambeau tient <b>15 secondes</b>.',
    ol: ['Prenez le flambeau à l’entrée du passage.', 'Rallumez-le à chaque <b>pilier enflammé</b> : la durée repart à 15 s.', 'Enchaînez jusqu’au bout du passage sans détour (la dernière tablette de « Dans les tréfonds » est au bout, à gauche).'],
    tips: ['Le couloir est très sombre : montez la luminosité et le gamma dans les options graphiques. Si le flambeau s’éteint, recommencez depuis le début du passage.'] },
  en: { p: 'Carry the torch through the seer passageway without letting it go out. The torch lasts <b>15 seconds</b>.',
    ol: ['Pick up the torch at the start of the passage.', 'Relight it at every <b>burning pillar</b>: the timer resets to 15 s.', 'Keep going to the end without detours (the last “Into the Depths” tablet is there, on the left).'],
    tips: ['The corridor is very dark: raise brightness and gamma in the graphics options. If the torch goes out, restart the passage.'] } });

// ---------- Sous pression
def(9463, { src: ['story'],
  fr: { p: 'Succès de fin du chapitre 2 « Sous pression » : dévoiler la menace que l’Enqueste fait peser sur les Crevasses aux sources des lignes de force.',
    ol: ['Lancez « Sous pression » après « Révélations approfondies ».', 'Suivez l’enquête jusqu’à la base secrète de l’Enqueste et terminez le chapitre.'],
    tips: ['Dans ce chapitre : « Enquête sur l’Enqueste » et « Conjecture de mot de passe » ; « Intention malveillante » se fait en monde ouvert.'] },
  en: { p: 'Completion achievement of chapter 2 “Under Pressure”: uncover the Inquest threat to Leyspring Hollows.',
    ol: ['Start “Under Pressure” after “Deeper Revelations”.', 'Follow the investigation into the Inquest’s secret base and finish the chapter.'],
    tips: ['In this chapter: “Inquest Investigator” and “Password Guesser”; “Malicious Intent” is done in the open world.'] } });
def(9419, { src: ['story'],
  fr: { p: 'Fouiller la base secrète de l’Enqueste et examiner tous les indices.',
    ol: ['Après avoir franchi la brèche vers le laboratoire secret, interagissez avec les six objets : <b>bloc-données de l’Enqueste</b>, <b>golem de l’Enqueste</b>, <b>cellule de confinement</b>, <b>hoverbike</b> (moto volante), <b>tourelle</b> et <b>module d’alimentation</b>.'],
    tips: ['Faites le tour de la salle avant de poursuivre l’objectif : la suite de l’histoire peut fermer l’accès.'] },
  en: { p: 'Search the Inquest’s secret base and examine every clue.',
    ol: ['After going through the rift into the secret lab, interact with the six objects: <b>Inquest Datapad</b>, <b>Inquest Golem</b>, <b>Inquest Containment Cell</b>, <b>Inquest Hoverbike</b>, <b>Inquest Turret</b> and <b>Inquest Power Module</b>.'],
    tips: ['Check the whole room before moving on with the objective: the story can close the area.'] } });
def(9350, { src: ['story', 'api'],
  fr: { p: 'Cinq enregistrements audio de Kuda à écouter en monde ouvert, dans les Crevasses aux sources des lignes de force.',
    ol: ['Parmi les consoles de l’Enqueste près de la <b>Chambre d’harmonisation</b>.', 'Dans le complexe de l’Enqueste à l’intérieur du <b>Dépôt d’artillerie</b>.', 'Loin au-dessus du <b>Vestibule scellé</b>, sur une grande excroissance fongique (monture volante ou voldécume conseillés).', 'Sur un affleurement rocheux juste au sud du <b>Noyau du Navarium</b>.', 'Parmi les technologies de l’Enqueste dans l’<b>Auguratorium</b>.'],
    tips: ['Le succès compte pour la maîtrise du chapitre : il se fait à tout moment après l’arrivée sur la carte.'] },
  en: { p: 'Five Kuda audio logs to listen to in the open world, in Leyspring Hollows.',
    ol: ['Among the Inquest consoles near the <b>Attuning Chamber</b>.', 'In the Inquest facility inside the <b>Ordnance Depot</b>.', 'High above the <b>Sealed Vestibule</b>, on a large fungal growth (flying mount or skimmer recommended).', 'On a rocky outcrop just south of the <b>Navarium Core</b>.', 'Among the Inquest technology in the <b>Auguratorium</b>.'],
    tips: ['It counts toward the chapter meta and can be done any time after reaching the map.'] } });
def(9471, { src: ['story'],
  fr: { p: 'Saisir le mot de passe de Kuda sans erreur à la console.',
    ol: ['Choisissez dans l’ordre : <b>Rata</b>, puis <b>Café</b>, puis <b>Dolyak</b> (<i>Rata, Coffee, Dolyak</i> dans le client anglais).'],
    tips: ['Une seule mauvaise réponse fait échouer le succès : rejouez le chapitre.'] },
  en: { p: 'Enter Kuda’s password at the console without a wrong guess.',
    ol: ['Pick, in this order: <b>Rata</b>, then <b>Coffee</b>, then <b>Dolyak</b>.'],
    tips: ['One wrong answer fails the achievement: replay the chapter.'] } });

// ---------- Des ondes dans l'étang
def(9380, { src: ['story'],
  fr: { p: 'Succès de fin du chapitre 3 « Des ondes dans l’étang » : chercher et affronter votre adversaire (Vloxx).',
    ol: ['Lancez le chapitre après « Sous pression » et suivez la piste magique de Vloxx jusqu’à la confrontation.'],
    tips: ['Dans ce chapitre : « Études sur les chaks », « Dites ce que vous pensez » et « Intrépide ».'] },
  en: { p: 'Completion achievement of chapter 3 “Ripples in the Pond”: find and confront your adversary (Vloxx).',
    ol: ['Start the chapter after “Under Pressure” and follow Vloxx’s magical trail to the confrontation.'],
    tips: ['In this chapter: “Chak Studies”, “Speak Your Truth” and “Undaunted”.'] } });
def(9353, { src: ['story', 'api'],
  fr: { p: 'Trois notes de terrain d’une érudite aruspice, visibles <b>uniquement avec l’Étherlocalisation du voldécume</b>.',
    ol: ['Quelque part dans les <b>Canaux infestés</b>.', 'Là où l’eau tombe dans un bassin peu profond à l’est du <b>Défluent des lignes de force</b>.', 'Sur un belvédère au sud du <b>Noyau du Navarium</b>.'],
    tips: ['Utilisez l’Étherlocalisation du voldécume pour suivre les « ondes » des signatures magiques de Vloxx : les notes sont tout près.'] },
  en: { p: 'Three field notes of a seer scholar, <b>only revealed by the skimmer’s Aetherlocation skill</b>.',
    ol: ['Somewhere in the <b>Infested Sluiceways</b>.', 'Where water falls into a shallow pool east of the <b>Ley Distributary</b>.', 'On an overlook south of the <b>Navarium Core</b>.'],
    tips: ['Use the skimmer’s Aetherlocation to follow the ripples of Vloxx’s magical signatures: the notes are nearby.'] } });
def(9429, { src: ['story'],
  fr: { p: 'Faire comprendre vos vrais sentiments à Vloxx par une emote.',
    ol: ['Quand l’occasion se présente face à Vloxx, tapez <b>/oui</b> (<i>/yes</i>).'],
    tips: [] },
  en: { p: 'Convey your true feelings to Vloxx with an emote.',
    ol: ['When the opportunity arises in front of Vloxx, use <b>/yes</b>.'],
    tips: [] } });
def(9461, { src: ['story'],
  fr: { p: 'Survivre à la horde de chaks renforcés sans être mis à terre.',
    ol: ['Vloxx vous accorde un effet protecteur : gardez-le actif.', 'Après chaque vague vous êtes remis en selle automatiquement : suivez les flèches vertes jusqu’au combat suivant.', 'Restez mobile, esquivez les attaques de zone et éliminez les chaks un par un.'],
    tips: ['Prenez un build de monde ouvert solide (soins, robustesse ou vol de vie). Si vous tombez, rejouez le chapitre.'] },
  en: { p: 'Survive the empowered chak horde without being downed.',
    ol: ['Vloxx grants you a protective buff: keep it up.', 'You are mounted automatically after each wave: follow the green arrows to the next fight.', 'Keep moving, dodge area attacks and take the chak down one by one.'],
    tips: ['Bring a sturdy open-world build (healing, toughness or life steal). Replay the chapter if you go down.'] } });

// ---------- Le fardeau de la vision
def(9386, { src: ['story'],
  fr: { p: 'Succès de fin du chapitre 4 « Le fardeau de la vision » : se préparer au combat à venir.',
    ol: ['Terminez la collection « Derniers préparatifs » : elle est <b>obligatoire</b> pour avancer dans ce chapitre.', 'Revenez au Scriptorium et terminez le chapitre (scénario d’Isgarren).'],
    tips: ['Dans ce chapitre : « Exploration de doyen » et « Jugement impeccable ».'] },
  en: { p: 'Completion achievement of chapter 4 “The Burden of Seeing”: prepare for the confrontation ahead.',
    ol: ['Complete the “Final Preparations” collection: it is <b>required</b> to progress in this chapter.', 'Return to the Scriptorium and finish the chapter (Isgarren’s scenario).'],
    tips: ['In this chapter: “Doyen Explorer” and “Impeccable Judgment”.'] } });
def(9451, { src: ['story', 'api'],
  fr: { p: 'Collection d’histoire (2 points) : s’imprégner de la magie de Castora. Huit étapes, dans l’ordre de l’API :',
    ol: ['Recevoir la bénédiction des sorciers auprès d’<b>Aube languissante</b>.', 'Aux <b>Sables du sénéchal</b> (Rive aux épaves), recevoir un puissant artefact de <b>Kela, sénéchal des vagues</b>.', 'Au <b>Bois étoilé</b>, Canopée du suaire céleste, au sud du <b>Lac des lys</b> : recevoir la bénédiction des gwyldell.', 'Terminer « Derniers préparatifs : créatures de Castora » (cinq créatures du Jardin de l’éternité).', 'À l’<b>Œil du Nord</b>, regarder une scène du passé au <b>bassin de divination d’Aurene</b> (salle intérieure).', 'Près de l’<b>Auguratorium</b> (Crevasses), se vider l’esprit devant un bassin mystique : acceptez l’invite d’emote (/oui) pour méditer.', 'Dans le <b>Scriptorium</b>, trouver une clé qui complète une énigme.', 'Placer la clé au bon endroit du Scriptorium pour activer les dalles secrètes du bureau de Sidony.'],
    tips: ['Les étapes sont signalées sur la carte quand la collection est active : voyagez par points de passage, puis volez (griffon ou voldécume) pour les étapes de Castora.', 'Elle se termine en même temps que « Derniers préparatifs : créatures de Castora ».'] },
  en: { p: 'Story collection (2 points): attune yourself to Castora’s magic. Eight steps, in the API order:',
    ol: ['Receive the wizards’ blessing from <b>Waiting Dawn</b>.', 'At <b>Seneschal Sands</b> (Shipwreck Strand), receive a powerful artifact from <b>Kela, Seneschal of Waves</b>.', 'In <b>Starlit Weald</b>, Skyshroud Canopy, south of the <b>Lake of Lillies</b>: receive the gwyldell’s blessing.', 'Complete “Final Preparations: Castoran Creatures” (five creatures in Eternity’s Garden).', 'At the <b>Eye of the North</b>, view a scene from the past at <b>Aurene’s scrying pool</b> (inner hall).', 'Near the <b>Auguratorium</b> (Leyspring Hollows), clear your mind at a mystical pool: accept the emote prompt (/yes) to meditate.', 'In the <b>Scriptorium</b>, find a key that completes a puzzle.', 'Put the key in the right place in the Scriptorium to activate the secret tiles of Sidony’s office.'],
    tips: ['Steps are marked on the map while the collection is active: use waypoints, then fly (griffon or skimmer) for the Castora steps.', 'It completes together with “Final Preparations: Castoran Creatures”.'] } });
def(9450, { src: ['story', 'api'],
  fr: { p: 'Trouver les cinq créatures amicales de Castora dans le <b>Jardin de l’éternité</b>.',
    ol: ['Zone sud de la <b>Carrière gorgée des lignes de force</b> (au sol).', 'Lisière nord du <b>Marais aux phalènes</b> (une phalène au-dessus des arbres : approchez par la canopée).', 'Zone immergée au nord de la <b>Carrière gorgée des lignes de force</b> (un crabe sur une corniche sous l’eau : plongez à la verticale).', 'Confins nord du <b>Bois profond</b> (un scarabée dans le feuillage rouge).', 'Plages au sud du <b>Temple du manteau béni</b> (à découvert sur le sable).'],
    tips: ['Étape obligatoire de « Derniers préparatifs ».'] },
  en: { p: 'Find the five friendly Castoran creatures in <b>Eternity’s Garden</b>.',
    ol: ['Southern area of the <b>Ley-Drowned Quarry</b> (on land).', 'Northern fringes of the <b>Mothmarsh</b> (a moth above the treeline: come in from the canopy).', 'Northern underwater area of the <b>Ley-Drowned Quarry</b> (a crab on a submerged ledge: dive straight down).', 'Northern corners of the <b>Deepwood</b> (a beetle in the red canopy).', 'Southern beaches of the <b>Temple of the Blessed Mantle</b> (out in the open on the sand).'],
    tips: ['Required step of “Final Preparations”.'] } });
def(9411, { src: ['story', 'api'],
  fr: { p: 'Fouiller le bureau de Sidony dans le Scriptorium.',
    ol: ['Après avoir activé les boucliers qui atténuent les Brumes, interagissez avec les sept éléments : <b>statue du doyen Sidony</b>, <b>tableau aruspice</b>, <b>miroir aruspice</b>, <b>cachet aruspice</b>, livres <b>« Le fardeau d’un doyen »</b>, <b>« Justice immortelle »</b> et <b>« Justification de la non-ingérence – Une introduction »</b>.'],
    tips: [] },
  en: { p: 'Search Sidony’s office in the Scriptorium.',
    ol: ['After activating the Mists-dampening shields, interact with the seven items: <b>Statue of Doyen Sidony</b>, <b>Seer Painting</b>, <b>Seer Mirror</b>, <b>Seer Sigil</b>, books <b>“A Doyen’s Burden”</b>, <b>“Immortal Justice”</b> and <b>“Noninterventionist Rationalization: A Primer”</b>.'],
    tips: [] } });
def(9458, { src: ['story'],
  fr: { p: 'Dans le dernier scénario présenté par Isgarren, n’accuser <b>que des individus corrompus</b> : 10 suspects, 7 bonnes accusations nécessaires.',
    ol: ['Lisez chaque rapport : deux suspects sont alors désignés.', 'Parlez aux deux et lisez leurs informations.', 'Accusez celui dont les informations contredisent le rapport (le corrompu) ; ne désignez jamais l’autre.'],
    tips: ['Une seule fausse accusation rend le succès impossible pour cette tentative : rejouez le chapitre.'] },
  en: { p: 'During Isgarren’s final scenario, accuse <b>only corrupt individuals</b>: 10 suspects, 7 correct accusations needed.',
    ol: ['Read each report: two suspects get marked.', 'Talk to both and read their information.', 'Accuse the one whose information contradicts the report (the corrupt one); never accuse the other.'],
    tips: ['A single wrong accusation fails the attempt: replay the chapter.'] } });

// ---------- Ainsi soit-il
def(9421, { src: ['story', 'api'],
  fr: { p: 'Succès de fin du chapitre 5 « Ainsi soit-il » : affronter une dernière fois votre adversaire. Il rapporte un point de maîtrise et la <b>Constellation naissante</b>, base de l’épée légendaire Gage des étoiles.',
    ol: ['Lancez le chapitre après « Le fardeau de la vision » et menez le combat final à son terme.'],
    tips: ['Dans ce chapitre : « Commandant ultime », « Ruée du Magus » et « Protocole de confinement ».'] },
  en: { p: 'Completion achievement of chapter 5 “So Be It”: make a final stand against your adversary. It awards a mastery point and the <b>Fledgling Constellation</b>, base of the legendary sword Wages of Stars.',
    ol: ['Start the chapter after “The Burden of Seeing” and finish the final encounter.'],
    tips: ['In this chapter: “Ultimate Commander”, “Magus Rush” and “Containment Protocol”.'] } });
def(9371, { src: ['story', 'api'],
  fr: { p: 'Utiliser votre compétence « Ascension » <b>8 fois au total</b> pendant le combat final (toutes phases confondues). Récompense : une relique.',
    ol: ['Dès que la compétence spéciale est disponible, utilisez-la.', 'Le compteur se cumule sur toutes les phases du combat.'],
    tips: ['La célérité réduit le temps de recharge et aide à atteindre 8 utilisations.'] },
  en: { p: 'Use your ascension skill <b>8 times in total</b> during the final encounter (any phase). Reward: a relic.',
    ol: ['Use the special skill as soon as it is available.', 'The count adds up over every phase of the fight.'],
    tips: ['Alacrity shortens the recharge and helps reach 8 uses.'] } });
def(9445, { src: ['story'],
  fr: { p: 'Évacuer le barrage Magus qui s’effondre dans le temps imparti (<b>3 minutes</b>).',
    ol: ['Dès le début de l’évacuation, allez droit vers chaque PNJ à secourir et aidez-le à sortir.', 'Ne vous attardez pas sur les ennemis qui ne bloquent pas le passage.'],
    tips: ['Repérez le trajet lors d’une première tentative, puis rejouez le chapitre pour le succès si besoin.'] },
  en: { p: 'Evacuate the collapsing Magus Dam within the time limit (<b>3 minutes</b>).',
    ol: ['As the evacuation starts, go straight to each NPC to rescue and help them out.', 'Ignore enemies that are not blocking the way.'],
    tips: ['Learn the route on a first run, then replay the chapter for the achievement if needed.'] } });
def(9403, { src: ['story'],
  fr: { p: 'Empêcher les scarabées du Fléau de se multiplier jusqu’à former dix essaims.',
    ol: ['Tuez les scarabées dès qu’ils apparaissent, avant qu’ils se multiplient.', 'Utilisez votre compétence spéciale pour vous téléporter sur eux et les éliminer plus vite.'],
    tips: ['Les dégâts de zone sont précieux ici.'] },
  en: { p: 'Stop the plague scarabs from multiplying into ten swarms.',
    ol: ['Kill the scarabs as soon as they appear, before they multiply.', 'Use your special skill to port onto them and finish them faster.'],
    tips: ['Area damage helps a lot here.'] } });

// ---------- Tout ce que nous sommes
def(9400, { src: ['story', 'api'],
  fr: { p: 'Succès de fin du chapitre 6 « Tout ce que nous sommes » : clore ce chapitre et trouver un nouveau sens à votre destinée. Point de maîtrise à la clé.',
    ol: ['Lancez le dernier chapitre et terminez-le (scènes d’adieu au Pub Canach).'],
    tips: ['Avant de quitter l’instance : « Départ », « Présentations en bonne et due forme » et le succès caché <i>All Is Forgiven (Again?)</i> (Zeba). Ensuite, « De retour à la maison » se fait dans votre instance personnelle.'] },
  en: { p: 'Completion achievement of chapter 6 “Everything That We Are”: close this chapter and find a renewed sense of purpose. Awards a mastery point.',
    ol: ['Start the last chapter and finish it (farewell scenes at Pub Canach).'],
    tips: ['Before leaving the instance: “Leave-Taking”, “Proper Introductions” and the hidden <i>All Is Forgiven (Again?)</i> (Zeba). Afterwards, “Home Again” is done in your home instance.'] } });
def(9358, { src: ['story', 'api'],
  fr: { p: 'Parler à tous vos amis et alliés au <b>Pub Canach</b>.',
    ol: ['Parlez à <b>Ellen Kiel</b>.', 'Parlez au <b>haut-intendant Fillics</b>.', 'Parlez à <b>Rytlock</b>.', 'Parlez à <b>Sayida</b>.', 'Parlez à <b>Pete Fauconde et Westergard</b>.'],
    tips: ['Les PNJ concernés portent une bulle de dialogue sur la carte : faites-les tous avant de quitter l’instance.'] },
  en: { p: 'Speak with all your friends and allies at <b>Pub Canach</b>.',
    ol: ['Speak with <b>Ellen Kiel</b>.', 'Speak with <b>High Steward Fillics</b>.', 'Speak with <b>Rytlock</b>.', 'Speak with <b>Sayida</b>.', 'Speak with <b>Wavehawk Pete and Westergard</b>.'],
    tips: ['The NPCs have a speech-bubble icon on the map: talk to all of them before leaving the instance.'] } });
def(9432, { src: ['story'],
  fr: { p: 'Vous présenter par votre nom à <b>Pete Fauconde</b>.',
    ol: ['Choisissez l’option de dialogue où vous vous présentez quand elle apparaît.', 'Si vous l’avez manquée, reparlez à Pete avant de quitter l’instance et donnez-lui votre nom.'],
    tips: [] },
  en: { p: 'Introduce yourself by name to <b>Wavehawk Pete</b>.',
    ol: ['Pick the dialogue option where you introduce yourself when it shows up.', 'If you missed it, talk to Pete again before leaving the instance and tell him your name.'],
    tips: [] } });

// ---------- Crevasses aux sources des lignes de force : méta, exploration
def(9417, { src: ['map', 'api'],
  fr: { p: 'Méta-succès de la carte : <b>36 succès</b> de carte des Crevasses aux sources des lignes de force. Récompenses : point de maîtrise, relique <i>Relic of Eternal Alchemy</i> (palier), coffre de jeton de la Garde ténébreuse et <b>Miroir de divination des Brumes</b> (composant du Don de la réalité, pour Gage des étoiles).',
    ol: ['Faites le méta-événement « Les profondeurs de la cruauté » (toutes les 3 h) et ses succès.', 'Terminez les groupes d’événements (Fléau de l’Enqueste, Historien…, Au nom de l’alliance, Spéléologue) et leurs succès liés.', 'Ajoutez puzzles de saut, mini donjon et aventures.'],
    tips: ['Point de passage central : Hall d’assemblée [&BDYQAAA=].'] },
  en: { p: 'Map meta achievement: <b>36 map achievements</b> in Leyspring Hollows. Rewards: mastery point, <b>Relic of Eternal Alchemy</b> (tier), Tenebral Ward token chest and the <b>Mists Scrying Mirror</b> (component of the Gift of Reality, for Wages of Stars).',
    ol: ['Do the Depths of Cruelty meta-event (every 3 hours) and its achievements.', 'Complete the event groups (Bane of Inquest, Historian…, On Behalf of the Alliance, Speleologist) and their related achievements.', 'Add jumping puzzles, the minidungeon and adventures.'],
    tips: ['Central waypoint: Hall of Assemblage [&BDYQAAA=].'] } });
def(9002, { src: ['api', 'map'],
  fr: { p: 'Explorer les neuf zones de la carte. Succès caché ; récompense : une relique (ensemble n° 4) et l’exploration nécessaire au <b>Don des Crevasses aux sources des lignes de force</b>.',
    ol: ['Hall d’assemblée', 'Défluent des lignes de force', 'Canaux infestés', 'Dépôt d’artillerie', 'Vestibule scellé', 'Sanctuaire enraciné', 'Noyau du Navarium', 'Adyton du doyen', 'L’Auguratorium'],
    tips: ['Il suffit d’entrer dans chaque zone (nom affiché à l’écran). La carte est sur plusieurs niveaux : cherchez les passages souterrains.'] },
  en: { p: 'Explore the nine areas of the map. Hidden achievement; reward: a relic (set 4), and exploration needed for the <b>Gift of Leyspring Hollows Exploration</b>.',
    ol: ['Hall of Assemblage', 'Ley Distributary', 'Infested Sluiceways', 'Ordnance Depot', 'Sealed Vestibule', 'Rooted Sanctuary', 'Navarium Core', 'Doyen’s Adytum', 'The Auguratorium'],
    tips: ['Entering each area (name shown on screen) is enough. The map has several levels: look for underground passages.'] } });

// ---------- Méta-événement
const META_FR = 'Méta-événement « Les profondeurs de la cruauté » : toutes les <b>3 heures</b>, départ au point de passage du Hall d’assemblée [&BDYQAAA=].';
const META_EN = 'Depths of Cruelty meta-event: every <b>3 hours</b>, starting at the Hall of Assemblage Waypoint [&BDYQAAA=].';
def([9457, 9473, 9474], { src: ['map', 'api'],
  fr: { p: `Vaincre la directrice Kuda durant le méta-événement (10 points ; titres <b>Héritière / Héritier / Enfant du désordre</b> selon le personnage). ${META_FR}`,
    ol: ['<b>Brèches</b> : séparez-vous en trois groupes et capturez trois positions pour ouvrir les brèches vers le Noyau du Navarium.', '<b>Golem Mark III</b> : défendez puis abattez-le ; les groupes tournent à 75 % et 50 % de vie, à 25 % toutes les brèches s’ouvrent.', '<b>Noyau du Navarium</b> : deux groupes — plate-forme ouest contre <i>Project 5388</i>, plate-forme est contre <i>Subject Gamma</i>. Restez ensuite pour détruire les chambres et libérer les alliés.', '<b>Plate-forme supérieure</b> (création déformée) : suivez les lignes de force vers le haut. Le boss devient invulnérable à 66 %, 33 % et 10 % : une partie du groupe détruit les chambres, l’autre brise le bouclier avec les débris flottants. Ne restez pas groupés près du cercle orange (épées volantes).'],
    tips: ['Les titres « Héritier du désordre » et « Enfant du désordre » sont des variantes cachées du même succès.'] },
  en: { p: `Defeat Director Kuda during the meta-event (10 points; titles <b>Daughter / Son / Progeny of Misrule</b> depending on the character). ${META_EN}`,
    ol: ['<b>Rifts</b>: split into three groups and capture three locations to open the rifts to the Navarium Core.', '<b>Golem Mark III</b>: defend, then kill it; groups rotate at 75% and 50% health, at 25% all rifts open.', '<b>Navarium Core</b>: two groups — west platform vs <i>Project 5388</i>, east platform vs <i>Subject Gamma</i>. Stay afterwards to destroy chambers and rescue allies.', '<b>Upper platform</b> (twisted creation): follow the ley lines up. The boss is invulnerable at 66%, 33% and 10%: part of the group destroys chambers, the rest breaks the shield with floating debris. Avoid stacking near the orange circle (floating swords).'],
    tips: ['“Son of Misrule” and “Progeny of Misrule” are hidden variants of the same achievement.'] } });
def(9356, { src: ['map'],
  fr: { p: `Détruire <b>20 canons de l’Enqueste</b> autour des brèches, au début du méta-événement. ${META_FR}`, ol: ['Pendant la capture des trois positions, ciblez les canons en priorité.'], tips: ['Le compteur se cumule d’un méta à l’autre.'] },
  en: { p: `Destroy <b>20 Inquest cannons</b> around the rifts at the start of the meta-event. ${META_EN}`, ol: ['While capturing the three locations, prioritise the cannons.'], tips: ['Progress carries over between metas.'] } });
def(9408, { src: ['map'],
  fr: { p: `Empêcher les orbes de toucher le sol : <b>20 fois</b>, sur la plate-forme est (Subject Gamma). ${META_FR}`, ol: ['Pendant l’attaque de division de Subject Gamma, placez-vous sous les orbes rouges pour qu’ils rebondissent sur vous.'], tips: ['Le compteur se cumule d’un méta à l’autre.'] },
  en: { p: `Keep the orbs from hitting the ground: <b>20 times</b>, on the east platform (Subject Gamma). ${META_EN}`, ol: ['During Subject Gamma’s split attack, stand under the red orbs so they bounce off you.'], tips: ['Progress carries over between metas.'] } });
def(9424, { src: ['map'],
  fr: { p: `Libérer vos alliés des chambres mutagènes : <b>20 chambres</b>, sur la plate-forme ouest (Project 5388). ${META_FR}`, ol: ['Détruisez les chambres mutagènes qui emprisonnent les joueurs pendant le combat contre Project 5388.'], tips: ['Une libération trop lente fait apparaître des mutations de rang champion.'] },
  en: { p: `Break your allies out of the mutagenic chambers: <b>20 chambers</b>, on the west platform (Project 5388). ${META_EN}`, ol: ['Destroy the mutagenic chambers trapping players during the Project 5388 fight.'], tips: ['Slow rescues spawn champion mutations.'] } });
def(9462, { src: ['map', 'api'],
  fr: { p: 'Obtenir <b>20 pages de manuel de jeu d’acteur pour Aruspices</b> (1 point). Récompense : tome d’emote « /FingerGuns ».', ol: ['Une page se trouve dans le coffre quotidien du méta-événement « Les profondeurs de la cruauté ».', 'Comptez au moins 20 jours de méta réussi.'], tips: [] },
  en: { p: 'Acquire <b>20 Seer Acting Manual Pages</b> (1 point). Reward: “/FingerGuns” emote tome.', ol: ['One page comes from the daily chest of the Depths of Cruelty meta-event.', 'Plan for at least 20 days of successful metas.'], tips: [] } });

// ---------- Succès de carte
def(9434, { src: ['map'],
  fr: { p: 'Aider la Garde astrale à chasser les chaks du Hall d’assemblée : <b>20 chaks</b> tués.', ol: ['Tuez les chaks autour du Hall d’assemblée tant que le cœur de renommée n’est pas terminé.', 'Les nids de chaks sont dans la partie sud.'], tips: [] },
  en: { p: 'Help the Astral Ward clear chak out of the Hall of Assemblage: <b>20 chak</b> killed.', ol: ['Kill chak around the Hall of Assemblage while the renown heart is not complete.', 'Chak nests are in the southern part.'], tips: [] } });
def(9455, { src: ['map', 'api'],
  fr: { p: 'Remettre les six livres aux intendants du Hall d’assemblée.', ol: ['Prenez les livres à côté de l’historienne de la Garde Ailys.', 'Les intendants sont signalés par une icône jaune sur la carte ; survolez les icônes d’effet pour voir quel livre vous portez et lequel chacun réclame.', 'Livrez au moins une fois chacun des six livres : journal de l’expédition de l’Enqueste vers Castora, rapport de l’alliance sur la Garde astrale, livre sur l’alliance tyrienne, dossier de l’Ordre des Soupirs sur Vloxx, livre sur la mission de l’alliance à Castora, livre sur la guerre Aruspices–Mursaats.'], tips: [] },
  en: { p: 'Deliver all six books to the stewards in the Hall of Assemblage.', ol: ['Pick up books next to Ward Historian Ailys.', 'Stewards have a yellow map icon; hover the buff icons to see which book you carry and which one each steward wants.', 'Deliver each of the six books at least once: Inquest expedition journal, alliance report on the Astral Ward, book on the Tyrian Alliance, Order of Whispers dossier on Vloxx, book on the alliance’s mission in Castora, book on the seer–mursaat war.'], tips: [] } });
def(9452, { src: ['map'],
  fr: { p: 'Livrer des provisions sabotées à l’Enqueste : <b>20 livraisons</b> avec au moins 10 charges.', ol: ['Prenez un déguisement au <i>Storage Cellar</i> [&BCUQAAA=] et entrez dans le bâtiment de l’Enqueste, en bas.', 'Parlez au PNJ à l’icône de panier, prenez l’objet demandé.', 'Appuyez sur la compétence 1 juste après l’avoir pris pour cumuler des charges, puis livrez avant la fin du chrono du PNJ.'], tips: ['Trop de suspicion vous fait expulser : reprenez un déguisement et recommencez.'] },
  en: { p: 'Deliver sabotaged supplies to the Inquest: <b>20 deliveries</b> with at least 10 stacks.', ol: ['Get a disguise at the Storage Cellar [&BCUQAAA=] and go into the Inquest building downstairs.', 'Talk to the basket-icon NPC and pick up the requested item.', 'Press skill 1 right after pickup to build stacks, then deliver before the NPC’s timer runs out.'], tips: ['High suspicion gets you ejected: grab a new disguise and restart.'] } });
def(9425, { src: ['map', 'api'],
  fr: { p: 'Saper le moral de l’Enqueste <b>ou</b> entraîner des Goussardiniers au Dépôt d’artillerie (une seule des deux options suffit).', ol: ['Option 1 : terminer la chaîne d’événements qui part de <i>Proving Grounds</i> [&BBIQAAA=] (entraîner les volontaires de Goussardin et mener l’assaut).', 'Option 2 : prendre un déguisement près du <i>Storage Cellar</i> [&BCUQAAA=] et parler au PNJ de l’Enqueste autour de Primus Minor ; l’option de dialogue « Charisme » (cœur) valide l’étape.'], tips: [] },
  en: { p: 'Disrupt Inquest morale <b>or</b> train Hullgardeners in the Ordnance Depot (either option is enough).', ol: ['Option 1: finish the event chain starting at Proving Grounds [&BBIQAAA=] (train Hullgardener volunteers and lead the charge).', 'Option 2: get a disguise near the Storage Cellar [&BCUQAAA=] and talk to the Inquest NPC around Primus Minor; the Charisma (heart) dialogue option gives credit.'], tips: [] } });
def(9430, { src: ['map', 'api'],
  fr: { p: 'Vaincre les cinq chaks au nom étrange de la carte.', ol: ['« Insetto l’Ingère-cœur »', '« Cimice la Crève-intendant »', '« Mosca la Mord-mur »', '« Zanzara la Zappe-ligne »', '« Vespa la Vexe-atelier »'], tips: ['Ce sont des chaks d’élite isolés ; leurs surnoms indiquent leur coin de carte (cœur du Navarium, intendants, murs, lignes de force, atelier). Ils réapparaissent après un délai.'] },
  en: { p: 'Defeat the five curiously named chak around the map.', ol: ['“Insetto the Core-Eater”', '“Cimice the Steward-Slayer”', '“Mosca the Wall-Crusher”', '“Zanzara the Ley-Hunter”', '“Vespa the Atelier-Vandal”'], tips: ['They are lone elite chak; their nicknames hint at their area (Navarium core, stewards, walls, ley lines, atelier). They respawn after a while.'] } });
def(9399, { src: ['map'],
  fr: { p: 'Succès caché : se faire consumer par l’énergie de la racine de force.', ol: ['Allez à l’<i>Exposed Ley Root</i> [&BBQQAAA=] (Sanctuaire enraciné).', 'Restez dans le flux d’énergie des lignes de force jusqu’à la mort.'], tips: [] },
  en: { p: 'Hidden achievement: be consumed by the ley root’s energy.', ol: ['Go to the Exposed Ley Root [&BBQQAAA=] (Rooted Sanctuary).', 'Stay in the ley energy flow until you die.'], tips: [] } });

// ---------- Fléau de l'Enqueste
def(9401, { src: ['map', 'api'],
  fr: { p: 'Terminer les <b>7 événements</b> contre l’Enqueste.', ol: ['Se déguiser et détruire les appareils de communication près du Dépôt d’artillerie (<i>Storage Cellar</i> [&BCUQAAA=] : piratage des terminaux par couleurs).', 'Défendre la <b>Cour crépusculaire</b> [&BDQQAAA=].', 'Chasser les espions et détruire leur matériel près de l’<b>Adyton du doyen</b> (au nord de <i>Natural Arch</i> [&BC0QAAA=]).', 'Même chose près du <b>Vestibule scellé</b> (à l’est de <i>Path of the Uncloaked</i> [&BC4QAAA=]).', 'Défendre l’<b>Auguratorium</b> (<i>Tactician’s Chantry</i> [&BA4QAAA=]).', 'Aider la mage de la Garde astrale <b>Piera</b> à tenir un point d’étranglement (au nord du point de passage du Hall d’assemblée).', 'Aider la Garde astrale à préparer une embuscade (au nord de <i>Subterranean Corridor</i> [&BDUQAAA=]).'], tips: [] },
  en: { p: 'Complete the <b>7 Inquest events</b>.', ol: ['Disguise yourself and destroy communication devices near the Ordnance Depot (Storage Cellar [&BCUQAAA=]: hack terminals by matching colours).', 'Defend the <b>Gloamlit Courtyard</b> [&BDQQAAA=].', 'Clear spies and destroy their equipment near <b>Doyen’s Adytum</b> (north of Natural Arch [&BC0QAAA=]).', 'Same near the <b>Sealed Vestibule</b> (east of Path of the Uncloaked [&BC4QAAA=]).', 'Defend the <b>Auguratorium</b> (Tactician’s Chantry [&BA4QAAA=]).', 'Help Astral Ward Mage <b>Piera</b> hold a choke point (north of the Hall of Assemblage Waypoint).', 'Help the Astral Ward set up an ambush (north of Subterranean Corridor [&BDUQAAA=]).'], tips: [] } });
def(9366, { src: ['map'],
  fr: { p: 'Pirater ou détruire <b>20 terminaux</b> de l’Enqueste.', ol: ['Pendant l’événement du <i>Storage Cellar</i> [&BCUQAAA=], déguisé, piratez les terminaux en reproduisant les couleurs.', 'Les terminaux détruits pendant les autres événements de l’Enqueste comptent aussi.'], tips: [] },
  en: { p: 'Hack or destroy <b>20 Inquest terminals</b>.', ol: ['During the Storage Cellar event [&BCUQAAA=], disguised, hack terminals by matching the colours.', 'Terminals destroyed during other Inquest events count too.'], tips: [] } });

// ---------- Historien de la source des lignes de force
def(9377, { src: ['map', 'api'],
  fr: { p: 'Terminer les <b>8 événements</b> de l’histoire des Aruspices.', ol: ['Trier les intendants selon leur alignement magique près du <b>Vestibule scellé</b> (<i>Ley Altar</i> [&BA0QAAA=]) : tuez les chaks, ramassez l’orbe coloré et donnez-le à l’intendant de même couleur.', 'Même tri près de l’<b>Auguratorium</b> (<i>Tactician’s Chantry</i>).', 'Rétrécir pour réparer un intendant de l’intérieur avec l’ingénieure arcanique <b>Grania</b> (à l’est du <i>Storage Cellar</i>, près de l’eau).', 'Livrer tomes et missives aux fantômes des anciens (<i>Tactician’s Chantry</i> [&BA4QAAA=]).', 'Aider l’intendant anxieux à se préparer au retour de son créateur (<b>Chambres de songe</b> [&BBUQAAA=], intendant Tesoro).', 'Aider les intendants à entretenir le jardin souterrain (<b>Chambre d’harmonisation</b> [&BCQQAAA=]).', 'Aider l’intendant <b>Isnard</b> à stabiliser l’atelier (<i>Augmented Atelier</i> [&BCkQAAA=]).', 'Assister l’intendant <b>Divo</b> dans la dernière œuvre de son créateur (<b>Chaire du pleureur</b> [&BBoQAAA=]).'], tips: [] },
  en: { p: 'Complete the <b>8 seer history events</b>.', ol: ['Sort stewards by magical alignment near the <b>Sealed Vestibule</b> (Ley Altar [&BA0QAAA=]): kill chak, grab the coloured orb and give it to the matching steward.', 'Same sorting near the <b>Auguratorium</b> (Tactician’s Chantry).', 'Shrink down to repair a steward from the inside with Arcane Engineer <b>Grania</b> (east of Storage Cellar, by the water).', 'Deliver tomes and missives to the elders’ ghosts (Tactician’s Chantry [&BA4QAAA=]).', 'Help the anxious steward prepare for his creator’s return (<b>Dreaming Chambers</b> [&BBUQAAA=], Steward Tesoro).', 'Help the stewards tend the subterranean garden (<b>Attuning Chamber</b> [&BCQQAAA=]).', 'Help Steward <b>Isnard</b> stabilise the atelier (Augmented Atelier [&BCkQAAA=]).', 'Assist Steward <b>Divo</b> in his creator’s last work (<b>Wailer’s Pulpit</b> [&BBoQAAA=]).'], tips: [] } });
def(9367, { src: ['map'],
  fr: { p: 'Livrer les bons tomes et missives aux anciens <b>10 fois de suite sans erreur</b>.', ol: ['À <i>Tactician’s Chantry</i> [&BA4QAAA=] (Auguratorium), pendant l’événement des fantômes des anciens.', 'Lisez ce que chaque ancien réclame avant de livrer.'], tips: ['Une erreur remet la série à zéro.'] },
  en: { p: 'Deliver the right tomes and missives to the elders <b>10 times in a row without a mistake</b>.', ol: ['At Tactician’s Chantry [&BA4QAAA=] (Auguratorium), during the elders’ ghosts event.', 'Read what each elder asks for before delivering.'], tips: ['A mistake resets the streak.'] } });
def(9442, { src: ['map'],
  fr: { p: 'Succès caché : verser de l’eau sur l’intendant <b>Tesoro</b> pendant le rangement des <b>Chambres de songe</b> [&BBUQAAA=].', ol: [], tips: [] },
  en: { p: 'Hidden achievement: pour water on Steward <b>Tesoro</b> while tidying the <b>Dreaming Chambers</b> [&BBUQAAA=].', ol: [], tips: [] } });
def(9431, { src: ['map', 'api'],
  fr: { p: 'Alimenter chaque intendant avec sa magie : <b>Ymilia</b>, <b>Berto</b> et <b>Rufes</b>.', ol: ['À la <b>Chambre d’harmonisation</b> [&BCQQAAA=], avec l’érudite de la Garde Cinthus.', 'Donnez au moins une fois la bonne couleur à chacun des trois intendants.'], tips: [] },
  en: { p: 'Energize each steward with its ley magic: <b>Ymilia</b>, <b>Berto</b> and <b>Rufes</b>.', ol: ['At the <b>Attuning Chamber</b> [&BCQQAAA=], with Ward Scholar Cinthus.', 'Give each of the three stewards the right colour at least once.'], tips: [] } });
def(9360, { src: ['map'],
  fr: { p: 'Projeter la magie instable des poissons expérimentaux <b>25 fois</b> en aidant l’intendant Isnard.', ol: ['À l’<i>Augmented Atelier</i> [&BCkQAAA=], pendant l’événement d’Isnard, utilisez la compétence spéciale du poisson.'], tips: ['Le compteur se cumule sur plusieurs événements.'] },
  en: { p: 'Fire unstable ley magic from the experimental fish <b>25 times</b> while helping Steward Isnard.', ol: ['At the Augmented Atelier [&BCkQAAA=], during Isnard’s event, use the fish special skill.'], tips: ['Progress adds up over several events.'] } });
def(9351, { src: ['map'],
  fr: { p: 'Rapporter le poisson flapi dans l’eau.', ol: ['Après le boss de l’atelier (<i>Augmented Atelier</i> [&BCkQAAA=]), ramassez le poisson qui frétille dans un coin de la salle.', 'Portez-le jusqu’à l’eau.'], tips: [] },
  en: { p: 'Return the flopping fish to the water.', ol: ['After the atelier boss (Augmented Atelier [&BCkQAAA=]), pick up the flopping fish in a corner of the room.', 'Carry it into the water.'], tips: [] } });
def(9374, { src: ['map'],
  fr: { p: 'Livrer <b>20 orbes de magie</b> à l’intendant Divo pendant son spectacle.', ol: ['À la <b>Chaire du pleureur</b> [&BBoQAAA=].', 'Les orbes tombent des chaks ou sortent du distributeur de magie.'], tips: [] },
  en: { p: 'Deliver <b>20 magic orbs</b> to Steward Divo during his performance.', ol: ['At <b>Wailer’s Pulpit</b> [&BBoQAAA=].', 'Orbs drop from chak or come from the Magic Dispenser.'], tips: [] } });
def(9407, { src: ['map'],
  fr: { p: 'Succès caché (0 point) : caresser le chak captivé qui regarde le spectacle de Divo, près des escaliers de la <b>Chaire du pleureur</b> [&BBoQAAA=].', ol: [], tips: [] },
  en: { p: 'Hidden achievement (0 points): pet the captivated chak watching Divo’s show, near the stairs of <b>Wailer’s Pulpit</b> [&BBoQAAA=].', ol: [], tips: [] } });
def(9383, { src: ['map', 'api'],
  fr: { p: 'Participer à <b>toutes les phases</b> du spectacle de l’intendant Divo (<b>Chaire du pleureur</b> [&BBoQAAA=]).', ol: ['Alimenter les intendants comédiens.', 'Méditer sur les alliés qui ont tourné le dos au doyen.', 'Dégager les débris de la scène.', 'Vaincre les illusions pour faire monter la tension.', 'Acclamer les comédiens (emote /acclamer, <i>/cheer</i>).'], tips: [] },
  en: { p: 'Take part in <b>every phase</b> of Steward Divo’s performance (<b>Wailer’s Pulpit</b> [&BBoQAAA=]).', ol: ['Energize the steward performers.', 'Ponder the doyen’s allies turning their backs.', 'Clear debris from the stage.', 'Defeat illusions to raise the tension.', 'Cheer for the performers (/cheer).'], tips: [] } });

// ---------- Au nom de l'alliance
def(9470, { src: ['map', 'api'],
  fr: { p: 'Terminer les <b>6 événements</b> de soutien à l’alliance.', ol: ['Aider Larsson le Goussardinier à livrer des provisions près du <b>Vestibule scellé</b> (au sud du point de passage du Hall d’assemblée).', 'Vaincre votre reflet près de l’<b>Adyton du doyen</b>.', 'Vaincre votre reflet près de l’<b>Auguratorium</b>.', 'Vaincre votre reflet près du <b>Sanctuaire enraciné</b>.', 'Chercher et goûter des champignons près du <b>Hall d’assemblée</b> (<i>Subterranean Corridor</i> [&BDUQAAA=]).', 'Protéger les Goussardiniers qui rapportent d’anciens documents (<b>Chambre d’harmonisation</b> [&BCQQAAA=]).'], tips: ['Les trois reflets sont détaillés dans « Introspection ».'] },
  en: { p: 'Complete the <b>6 alliance support events</b>.', ol: ['Help Hullgardener Larsson deliver supplies near the <b>Sealed Vestibule</b> (south of the Hall of Assemblage Waypoint).', 'Defeat your reflection near <b>Doyen’s Adytum</b>.', 'Defeat your reflection near the <b>Auguratorium</b>.', 'Defeat your reflection near the <b>Rooted Sanctuary</b>.', 'Forage and taste mushrooms near the <b>Hall of Assemblage</b> (Subterranean Corridor [&BDUQAAA=]).', 'Protect the Hullgardeners bringing back ancient texts (<b>Attuning Chamber</b> [&BCQQAAA=]).'], tips: ['The three reflections are detailed under “Introspection”.'] } });
def(9464, { src: ['map'],
  fr: { p: 'Livrer les provisions de voldécume de Larsson le Goussardinier <b>sans toucher un seul piège</b>.', ol: ['Au sud du point de passage du Hall d’assemblée, vers le Vestibule scellé.', 'Repérez les pièges avant de partir et contournez-les largement.'], tips: [] },
  en: { p: 'Deliver Hullgardener Larsson’s skimmer supplies <b>without hitting any trap</b>.', ol: ['South of the Hall of Assemblage Waypoint, toward the Sealed Vestibule.', 'Spot the traps before you go and give them a wide berth.'], tips: [] } });
def(9372, { src: ['map', 'api'],
  fr: { p: 'Trouver trois miroirs brisés et vaincre vos terrifiants reflets.', ol: ['Près de l’<b>Adyton du doyen</b> : au sud de <i>Alliance Listening Post</i> [&BBMQAAA=].', 'Près de l’<b>Auguratorium</b> : au nord-est de <i>Sequen Cromatica</i> [&BCAQAAA=].', 'Au <b>Sanctuaire enraciné</b> : à l’est de l’<i>Exposed Ley Root</i> [&BBQQAAA=].'], tips: ['Le reflet copie votre profession : gardez vos défenses pour ses grosses attaques.'] },
  en: { p: 'Find three broken mirrors and defeat your haunting reflections.', ol: ['Near <b>Doyen’s Adytum</b>: south of Alliance Listening Post [&BBMQAAA=].', 'Near the <b>Auguratorium</b>: northeast of Sequen Cromatica [&BCAQAAA=].', 'In the <b>Rooted Sanctuary</b>: east of the Exposed Ley Root [&BBQQAAA=].'], tips: ['The reflection copies your profession: save your defences for its big hits.'] } });
def(9390, { src: ['map'],
  fr: { p: 'Se transformer en champignon, ou ramasser quelqu’un qui l’est déjà.', ol: ['À <i>Subterranean Corridor</i> [&BDUQAAA=], pendant l’événement des champignons : cueillez les champignons verts pour le PNJ.', 'Trouvez et ramassez le <b>champignon doré</b> pour vous transformer — ou ramassez un joueur déjà transformé.'], tips: [] },
  en: { p: 'Turn into a mushroom, or pick up someone already transformed.', ol: ['At Subterranean Corridor [&BDUQAAA=], during the mushroom event: pick green mushrooms for the NPC.', 'Find and pick the <b>Golden Mushroom</b> to transform — or pick up a player who already is one.'], tips: [] } });
def(9438, { src: ['map'],
  fr: { p: 'Escorter les Goussardiniers chargés de livres hors de la Chambre d’harmonisation <b>sans en perdre un seul</b> (les cinq doivent survivre).', ol: ['<b>Chambre d’harmonisation</b> [&BCQQAAA=], Défluent des lignes de force.', 'Restez près d’eux et attirez les ennemis sur vous.'], tips: [] },
  en: { p: 'Escort the book-burdened Hullgardeners out of the Attuning Chamber <b>without losing any</b> (all five must survive).', ol: ['<b>Attuning Chamber</b> [&BCQQAAA=], Ley Distributary.', 'Stay close and pull enemies onto yourself.'], tips: [] } });

// ---------- Spéléologue
def(9393, { src: ['map', 'api'],
  fr: { p: 'Terminer les <b>7 événements</b> des profondeurs.', ol: ['Aider le chasseur de brèche Cressus à entraîner des Goussardiniers près du Hall d’assemblée (<i>Proving Grounds</i> [&BBIQAAA=]), puis les escorter contre l’Enqueste.', 'Attirer des chaks jusqu’à une annexe de l’Enqueste près des Canaux infestés (<i>Skittering Corridor</i> [&BCsQAAA=]).', 'Lire le grimoire arcanique (à l’ouest de <i>Chak Hive</i>) pour briser l’armure des chaks.', 'Aider l’infirmier de la Garde Taliesin à déblayer et chercher des survivants (au nord de <i>Chak Hive</i>).', 'Vaincre le coléoptère en cristal au <b>Nid cristallin</b> [&BBcQAAA=].', 'Vaincre le coléoptère en cristal à l’<b>Écu cristallin</b> [&BCEQAAA=].', 'Escorter Seamus le Goussardinier curieux de <i>Chak Hive</i> [&BAsQAAA=] jusqu’au combat final.'], tips: [] },
  en: { p: 'Complete the <b>7 depths events</b>.', ol: ['Help Rift Hunter Cressus train Hullgardeners near the Hall of Assemblage (Proving Grounds [&BBIQAAA=]), then escort them against the Inquest.', 'Lure chak to an Inquest annex near the Infested Sluiceways (Skittering Corridor [&BCsQAAA=]).', 'Read the arcane grimoire (west of Chak Hive) to break chak armour.', 'Help Ward Medic Taliesin clear debris and look for survivors (north of Chak Hive).', 'Defeat the Crystal Coleopteran at the <b>Crystalline Nidus</b> [&BBcQAAA=].', 'Defeat the Crystal Coleopteran at the <b>Crystalline Crest</b> [&BCEQAAA=].', 'Escort Seamus the Curious Hullgardener from Chak Hive [&BAsQAAA=] to the final fight.'], tips: [] } });
def(9355, { src: ['map'],
  fr: { p: 'Saluer les chaks pendant qu’ils submergent l’annexe de l’Enqueste.', ol: ['À <i>Skittering Corridor</i> [&BCsQAAA=], faites l’événement qui attire les chaks vers l’annexe de l’Enqueste (Canaux infestés).', 'Quand les chaks attaquent l’Enqueste, tapez <b>/saluer</b> (<i>/salute</i>).'], tips: [] },
  en: { p: 'Salute the chak as they overwhelm the Inquest annex.', ol: ['At Skittering Corridor [&BCsQAAA=], do the event luring chak to the Inquest annex (Infested Sluiceways).', 'When the chak start fighting the Inquest, use <b>/salute</b>.'], tips: [] } });
def(9446, { src: ['map'],
  fr: { p: 'Aider Seamus à poser des pièges pour le Colosse des lignes de force : <b>10 pièges</b> au total (succès à paliers).', ol: ['Escortez Seamus le Goussardinier curieux depuis <i>Chak Hive</i> [&BAsQAAA=] jusqu’au combat final à <i>Ley Barbican</i> [&BDIQAAA=].', 'Pendant le combat, lancez les pièges sur le Colosse avec la compétence 1.'], tips: ['Le combat final est parfois sauté, ce qui empêche la progression : refaites l’événement.'] },
  en: { p: 'Help Seamus set traps for the Ley Colossal: <b>10 traps</b> in total (tiered).', ol: ['Escort Seamus the Curious Hullgardener from Chak Hive [&BAsQAAA=] to the final fight at Ley Barbican [&BDIQAAA=].', 'During the fight, throw traps at the Colossal with skill 1.'], tips: ['The final fight is sometimes skipped, which blocks credit: redo the event.'] } });

// ---------- Puzzles de saut et mini donjon
def([9468, 9467], { src: ['map', 'insights', 'api'],
  fr: { p: 'Puzzle de saut « Caverne aux coléoptères » : obtenir un cristal des lignes de force étrange pour <b>Narcisse</b>. La version permanente rapporte 10 points et un point de maîtrise ; la version quotidienne, un coffre.',
    ol: ['Parlez à Narcisse à <i>Hidden Burrow</i> [&BDMQAAA=] et utilisez la compétence 1 pour devenir un cavaleur de cristal.', 'Entrez dans le terrier et franchissez le premier puis le deuxième point de contrôle.', 'Ramassez le cristal des lignes de force étrange au fond de la caverne.'],
    tips: ['Ni téléportation ni points de passage utilisables dans le puzzle.', 'La source de connaissance de maîtrise « Adyton du doyen » est juste après le deuxième point de contrôle.'] },
  en: { p: 'Coleopteran Cavern jumping puzzle: get a curious ley crystal for <b>Narcisse</b>. The permanent version gives 10 points and a mastery point; the daily one, a chest.',
    ol: ['Talk to Narcisse at Hidden Burrow [&BDMQAAA=] and use skill 1 to become a crystal scuttler.', 'Enter the burrow and pass the first then second checkpoint.', 'Collect the curious ley crystal deep in the cavern.'],
    tips: ['No teleports or waypoints can be used inside.', 'The “Doyen’s Adytum” mastery insight is right after the second checkpoint.'] } });
def(9420, { src: ['map'],
  fr: { p: 'Terminer le puzzle de la caverne aux coléoptères <b>sans vous téléporter</b>.', ol: ['Faites le parcours d’une traite, sans compétence de téléportation ni portail.'], tips: [] },
  en: { p: 'Complete the Coleopteran Cavern jumping puzzle <b>without teleporting</b>.', ol: ['Do the whole route in one go, with no teleport skill or portal.'], tips: [] } });
def(9443, { src: ['map', 'api'],
  fr: { p: 'Récupérer les <b>trois coffres bonus</b> du puzzle de la caverne aux coléoptères (5 points).', ol: ['Premier coffre', 'Deuxième coffre', 'Troisième coffre'], tips: ['Ils sont sur les embranchements les plus difficiles du parcours : c’est l’itinéraire « tous succès », le plus exigeant.'] },
  en: { p: 'Collect the <b>three bonus chests</b> of the Coleopteran Cavern puzzle (5 points).', ol: ['First chest', 'Second chest', 'Third chest'], tips: ['They sit on the hardest branches of the route.'] } });
def([9441, 9410], { src: ['map', 'insights', 'api'],
  fr: { p: 'Puzzle de saut « Cache de l’Enqueste » : obtenir la carte magnétique et le mot de passe de la cache secrète. Version permanente : point de maîtrise ; version quotidienne : un coffre.',
    ol: ['Prenez la <b>carte magnétique</b> sur la console déverrouillée à la <b>Chambre d’harmonisation</b> [&BCQQAAA=] (indispensable pour les indices et le coffre final).', 'Trouvez la première couleur du mot de passe.', 'Trouvez la deuxième couleur.', 'Trouvez la troisième couleur.', 'Déverrouillez la cache de l’Enqueste.'],
    tips: ['Une zone cachée au-dessus du puzzle abrite « Sécurité hors du commun » et la source de connaissance « Défluent des lignes de force ».'] },
  en: { p: 'Inquest Cache jumping puzzle: get the keycard and passcode for the hidden cache. Permanent version: mastery point; daily version: a chest.',
    ol: ['Take the <b>keycard</b> from the unlocked console at the <b>Attuning Chamber</b> [&BCQQAAA=] (needed for the hints and the final chest).', 'Find the first passcode colour.', 'Find the second colour.', 'Find the third colour.', 'Unlock the Inquest cache.'],
    tips: ['A hidden area above the puzzle holds “Above and Beyond Security” and the “Ley Distributary” mastery insight.'] } });
def(9439, { src: ['map'],
  fr: { p: 'Terminer le puzzle « Cache de l’Enqueste » <b>sans vous téléporter</b> : n’utilisez jamais la compétence 1 du puzzle ni de téléportation.', ol: [], tips: [] },
  en: { p: 'Complete the Inquest Cache puzzle <b>without teleporting</b>: never use the puzzle’s skill 1 or any teleport.', ol: [], tips: [] } });
def(9428, { src: ['map', 'insights'],
  fr: { p: 'Succès caché : trouver le journal caché <b>au-dessus</b> du puzzle « Cache de l’Enqueste ».', ol: ['Au bout du puzzle, cherchez l’accès à la zone cachée en hauteur ; le journal y est, avec la source de connaissance « Défluent des lignes de force ».'], tips: [] },
  en: { p: 'Hidden achievement: find the hidden journal <b>above</b> the Inquest Cache puzzle.', ol: ['At the end of the puzzle, look for the way up to the hidden area; the journal is there, next to the “Ley Distributary” mastery insight.'], tips: [] } });
def([9466, 9427], { src: ['map', 'insights'],
  fr: { p: 'Mini donjon « De ruine à richesse » (version permanente et quotidienne).', ol: ['Parlez à <b>Dougal Keane</b> au <i>Sealed Vault</i> [&BCoQAAA=].', 'Résolvez les énigmes des quatre salles.', 'Allez au bout pour le coffre.'], tips: ['La source de connaissance « Noyau du Navarium » est dans le couloir juste avant la fin.'] },
  en: { p: 'From Ruins to Riches minidungeon (permanent and daily versions).', ol: ['Talk to <b>Dougal Keane</b> at the Sealed Vault [&BCoQAAA=].', 'Solve the puzzles of the four rooms.', 'Reach the end for the chest.'], tips: ['The “Navarium Core” mastery insight is in the hallway right before the end.'] } });

// ---------- Aventures
def([9448, 9465], { src: ['map'],
  fr: { p: 'Aventure « Détective par étherlocalisation » : argent = <b>12 orbes</b> (point de maîtrise), or = <b>20 orbes</b>, en <b>2 min 30</b>.', ol: ['Départ au nord du point de passage du Vestibule scellé [&BBYQAAA=].', 'Il faut un voldécume avec l’Étherlocalisation.', 'Révélez et ramassez les orbes en enchaînant les détections.'], tips: [] },
  en: { p: '“Aetherlocation Detective” adventure: silver = <b>12 orbs</b> (mastery point), gold = <b>20 orbs</b>, within <b>2:30</b>.', ol: ['Starts north of the Sealed Vestibule Waypoint [&BBYQAAA=].', 'You need a skimmer with Aetherlocation.', 'Reveal and collect orbs by chaining detections.'], tips: [] } });
def([9392, 9415, 9460], { src: ['map'],
  fr: { p: 'Aventure « Simulateur de serpent » : argent = <b>25 nœuds</b> (point de maîtrise), or = <b>38 nœuds</b> (titre), en 12 minutes. Succès caché « Le bout » : <b>81 nœuds</b> (titre « Longest Serpent »).', ol: ['Prenez un déguisement au <i>Storage Cellar</i> [&BCUQAAA=].', 'Utilisez la console au nord de l’ingénieur de simulation.', 'Dirigez le serpent avec ZQSD/WASD et mangez les nœuds nutritifs blancs sans vous mordre la queue.'], tips: [] },
  en: { p: '“Serpent Simulator” adventure: silver = <b>25 nodes</b> (mastery point), gold = <b>38 nodes</b> (title), within 12 minutes. Hidden “The Tail End”: <b>81 nodes</b> (“Longest Serpent” title).', ol: ['Get a disguise at the Storage Cellar [&BCUQAAA=].', 'Use the console north of the Simulation Engineer.', 'Steer with WASD and eat the white nutrition nodes without biting your tail.'], tips: [] } });

// ---------- Sources de connaissance
const INS = {
  9391: ['Vestibule scellé', 'Sealed Vestibule', 'Point de passage du Vestibule scellé [&BBYQAAA=].', 'Sealed Vestibule Waypoint [&BBYQAAA=].'],
  9364: ['L’Auguratorium', 'The Auguratorium', 'Depuis le point de passage du Hall d’assemblée [&BDYQAAA=], vers l’Auguratorium.', 'From the Hall of Assemblage Waypoint [&BDYQAAA=], toward the Auguratorium.'],
  9359: ['Dépôt d’artillerie', 'Ordnance Depot', 'Depuis le point de passage du Hall d’assemblée [&BDYQAAA=], dans le Dépôt d’artillerie.', 'From the Hall of Assemblage Waypoint [&BDYQAAA=], in the Ordnance Depot.'],
  9381: ['Sanctuaire enraciné', 'Rooted Sanctuary', 'Depuis le point de passage du Hall d’assemblée [&BDYQAAA=], dans le Sanctuaire enraciné.', 'From the Hall of Assemblage Waypoint [&BDYQAAA=], in the Rooted Sanctuary.'],
  9376: ['Adyton du doyen', 'Doyen’s Adytum', 'Dans le puzzle de saut de la caverne aux coléoptères, juste après le deuxième point de contrôle (point de passage de l’Adyton du doyen [&BB8QAAA=]).', 'Inside the Coleopteran Cavern jumping puzzle, right after the second checkpoint (Doyen’s Adytum Waypoint [&BB8QAAA=]).'],
  9436: ['Défluent des lignes de force', 'Ley Distributary', 'Au-dessus de la fin du puzzle de saut « Cache de l’Enqueste », dans la zone cachée.', 'Above the end of the Inquest Cache jumping puzzle, in the hidden area.'],
  9406: ['Noyau du Navarium', 'Navarium Core', 'Dans le couloir juste avant la fin du mini donjon « De ruine à richesse ».', 'In the hallway right before the end of the From Ruins to Riches minidungeon.'],
};
Object.entries(INS).forEach(([id, [fr, en, wfr, wen]]) => def(Number(id), { src: ['insights'],
  fr: { p: `Source de connaissance de maîtrise « ${fr} » : un point de maîtrise de Castora.`, ol: [wfr, 'Interagissez avec la source (icône de maîtrise sur la carte quand vous êtes proche).'], tips: [] },
  en: { p: `“${en}” mastery insight: one Castora mastery point.`, ol: [wen, 'Interact with the insight (mastery icon on the map when nearby).'], tips: [] } }));

// ---------- Cœurs de renommée et chasse aux brèches
def([9378, 9413], { src: ['api'],
  fr: { p: 'Cœur de renommée du <b>Camp de l’alliance de l’assemblée</b> (Hall d’assemblée [&BDYQAAA=]) : s’entraîner avec la Garde astrale et aider au camp. La maîtrise de renom achète tous les articles du marchand (titre) ; la version répétable compte les jours distincts où le cœur est terminé.', ol: ['Terminez le cœur (une fois par jour pour la version répétable).', 'Achetez les articles du marchand de renom avec la monnaie de la carte.'], tips: ['Les marchands de cœur vendent les armes de la Garde lumineuse.'] },
  en: { p: '<b>Assemblage Alliance Camp</b> renown heart (Hall of Assemblage [&BDYQAAA=]): train with the Astral Ward and help around camp. The renown mastery means buying every item from the heart vendor (title); the repeatable counts distinct days the heart is completed.', ol: ['Complete the heart (once a day for the repeatable).', 'Buy the heart vendor’s items with the map currency.'], tips: ['Heart vendors sell the Shining Ward weapons.'] } });
def([9369, 9426], { src: ['api'],
  fr: { p: 'Cœur de renommée de <b>sabotage de l’Enqueste</b> : aider l’agent de la Garde astrale Gronde-corneille à saboter la base de l’Enqueste. La maîtrise de renom achète tous les articles du marchand (titre) ; la version répétable compte les jours distincts.', ol: ['Terminez le cœur (une fois par jour pour la version répétable).', 'Achetez les articles du marchand de renom.'], tips: [] },
  en: { p: '<b>Inquest Saboteur</b> renown heart: help Astral Ward Agent Snarlcrow sabotage the Inquest base. The renown mastery means buying every item from the heart vendor (title); the repeatable counts distinct days.', ol: ['Complete the heart (once a day for the repeatable).', 'Buy the heart vendor’s items.'], tips: [] } });
def(9362, { src: ['api', 'news'],
  fr: { p: 'Éliminer une cible de chasse aux brèches de niveau 1, 2 et 3 dans les Crevasses aux sources des lignes de force.', ol: ['Ouvrez une brèche avec le Cœur de l’Obscur et une essence du niveau voulu (niveau 1, puis 2, puis 3).', 'Vainquez la cible avec un groupe.'], tips: ['Avec l’Amplification des brèches, les <b>déchirures de brèche</b> téléportent vers une brèche active.'] },
  en: { p: 'Take down a tier 1, 2 and 3 rift hunt target in Leyspring Hollows.', ol: ['Open a rift with the Heart of the Obscure and an essence of the right tier (tier 1, then 2, then 3).', 'Defeat the target with a group.'], tips: ['With Rift Amplification, <b>rift tears</b> teleport you to an active rift.'] } });
def(9402, { src: ['api'],
  fr: { p: 'Succès hebdomadaire de la chasse aux brèches : s’occuper des incursions de brèches des Crevasses aux sources des lignes de force.', ol: ['Faites les incursions proposées dans la semaine (même fonctionnement que les incursions des autres cartes de Castora).'], tips: ['Remis à zéro chaque semaine.'] },
  en: { p: 'Weekly rift hunting achievement: deal with the Leyspring Hollows rift incursions.', ol: ['Do the incursions offered during the week (same as on the other Castora maps).'], tips: ['Resets weekly.'] } });

// ---------- Culture de Castora
def(9368, { src: ['culture', 'api'],
  fr: { p: 'Collection (12 points) : trouver l’objet idéal pour que MPT joue à « va chercher » avec Zeke. Treize étapes :',
    ol: ['Parler à <b>MPT</b> au Hall d’assemblée [&BDYQAAA=].', 'Bâton ancien : au <b>Scriptorium</b>, bureau de Sidony (point de passage de l’Adyton du doyen [&BB8QAAA=]).', 'Orbe de métal compacté : terminer l’événement « réparer un intendant de l’intérieur » au sud-est du Dépôt d’artillerie ; l’orbe apparaît près de l’ingénieure Grania.', 'Parchemin roulé : terminer l’événement des tomes et missives des anciens à l’Auguratorium ; il apparaît près des anciens.', 'Rapporter les objets à MPT et jouer avec Zeke (touche d’action spéciale).', 'Levier d’artificier : à l’<i>Augmented Atelier</i> [&BCkQAAA=], terminer l’événement d’Isnard puis vaincre la biomancienne principale Zmelle ; le levier est près de la table au bloc-données.', 'Papyrus fossilisé : terminer le spectacle de l’intendant Divo (Chaire du pleureur).', 'Branche pétrifiée : terminer l’événement du jardin souterrain à la Chambre d’harmonisation [&BCQQAAA=].', 'Deuxième essai avec MPT et Zeke.', 'Disque d’ardoise : au <b>Jardin de l’éternité</b>, salle du mini-jeu de la <i>Steward Trial Chamber</i> [&BPcPAAA=] : utilisez le matérialiseur d’intendant, puis le mini-intendant pour ramasser le disque.', 'Babiole brillante : à <i>Quarry Depths</i> [&BPYPAAA=] (Carrière gorgée des lignes de force), terminer l’événement des reliques dans la boue ; un coffre apparaît à côté.', 'Cordelette usée : terminer la chaîne d’événements d’Isgarren dans la <b>Basilique perdue</b> (Bois étoilé, <i>The Last Vault</i> [&BMgPAAA=]).', 'Troisième essai avec MPT et Zeke au Hall d’assemblée.'],
    tips: ['Beaucoup d’étapes reprennent des événements déjà faits pour les succès de carte : notez-les au passage.'] },
  en: { p: 'Collection (12 points): find the perfect object for PTM to play fetch with Zeke. Thirteen steps:',
    ol: ['Talk to <b>PTM</b> at the Hall of Assemblage [&BDYQAAA=].', 'Ancient stick: in the <b>Scriptorium</b>, Sidony’s office (Doyen’s Adytum Waypoint [&BB8QAAA=]).', 'Compacted metal orb: finish the “repair a steward from the inside” event southeast of the Ordnance Depot; the orb appears near Engineer Grania.', 'Rolled-up scroll: finish the elders’ tomes and missives event at the Auguratorium; it appears near the elders.', 'Bring the objects back to PTM and play fetch with Zeke (special action key).', 'Artificer’s lever: at the Augmented Atelier [&BCkQAAA=], finish Isnard’s event then defeat Senior Biomancer Zmelle; the lever is by the table with the datapad.', 'Fossilized papyrus: finish Steward Divo’s performance (Wailer’s Pulpit).', 'Petrified branch: finish the subterranean garden event at the Attuning Chamber [&BCQQAAA=].', 'Second try with PTM and Zeke.', 'Slate disc: in <b>Eternity’s Garden</b>, minigame room of the Steward Trial Chamber [&BPcPAAA=]: use the Steward Materializer, then the mini steward to pick up the disc.', 'Shiny bauble: at Quarry Depths [&BPYPAAA=] (Ley-Drowned Quarry), finish the seer relics in the muck event; a chest appears nearby.', 'Tattered cord: finish Isgarren’s event chain in the <b>Lost Basilica</b> (Starlit Weald, The Last Vault [&BMgPAAA=]).', 'Third try with PTM and Zeke at the Hall of Assemblage.'],
    tips: ['Many steps reuse events you already did for map achievements.'] } });
def(9433, { src: ['culture', 'api'],
  fr: { p: 'Collection (3 points) : aider Bessie, une vache brune égarée, à rentrer chez elle.',
    ol: ['Trouver la vache au sud du point de passage de l’Adyton du doyen [&BB8QAAA=] et lui parler.', 'Examiner la brèche étrange à côté, puis y entrer.', 'À <i>Yak’s Bend</i> (<i>Frostgorge Sound</i>), chercher un indice : parlez à la vachère au sud-ouest du point de passage [&BIQCAAA=].', 'Trouver l’éleveur <b>Cantis Sparksmelt</b> sur le Plateau de Diessa (départ : point de passage [&BJoDAAA=]) et lui parler.', 'Ramasser le jouet de Bessie.', 'Avec le Cœur de l’Obscur, invoquer une nouvelle brèche grâce au jouet.', 'Prendre la brèche harmonisée pour retrouver Bessie aux Crevasses.', 'Utiliser le jouet pour la convaincre de repasser la brèche, puis la suivre.', 'Reparler à Cantis Sparksmelt.'], tips: [] },
  en: { p: 'Collection (3 points): help Bessie, a lost brown cow, find her way home.',
    ol: ['Find the cow south of the Doyen’s Adytum Waypoint [&BB8QAAA=] and talk to her.', 'Examine the strange rift nearby, then enter it.', 'At <b>Yak’s Bend</b> (Frostgorge Sound), look for a clue: talk to the ranch hand southwest of the waypoint [&BIQCAAA=].', 'Find rancher <b>Cantis Sparksmelt</b> in Diessa Plateau (start at waypoint [&BJoDAAA=]) and talk to him.', 'Pick up Bessie’s toy.', 'Use the Heart of the Obscure to summon a new rift with the toy.', 'Take the attuned rift back to Bessie in Leyspring Hollows.', 'Use the toy to convince her to go back through the rift, then follow her.', 'Speak with Cantis Sparksmelt again.'], tips: [] } });
def(9397, { src: ['culture', 'api'],
  fr: { p: 'Collection (5 points) : aider l’agent Blaff de l’Œil des arcanes à piéger Drugga, criminelle de l’Enqueste.',
    ol: ['Parler à l’agent <b>Blaff</b> près du cœur de renommée du Dépôt d’artillerie.', 'Pirater un ordinateur de l’Enqueste au sud du point de passage de l’Adyton du doyen [&BB8QAAA=].', 'Parler à l’agente <b>Zada</b> (au sud de la Cour crépusculaire [&BDQQAAA=]) puis à Blaff pour choisir les rumeurs.', 'Peindre trois fausses runes (marqueurs au nord-ouest de la Cour crépusculaire).', 'Parler à Blaff, puis traverser les marques sur l’équipement de l’Enqueste à <i>Primus Minor Research Annex</i> [&BBwQAAA=] pour tendre la ligne de traçage.', 'Poser quatre faux artefacts (pris auprès de Blaff à l’est d’<i>Alliance Listening Post</i> [&BBMQAAA=]) : côté ouest de ce poste près de l’asura endormi ; coin sud de la Chaire du pleureur [&BBoQAAA=] ; près des escaliers à l’ouest de l’<i>Augmented Atelier</i> [&BCkQAAA=] ; au nord-ouest du point de passage de l’Adyton du doyen.', 'Construire trois bloqueurs holographiques : parler à Blaff au nord-ouest de <i>Fool’s Maze</i> [&BAwQAAA=] ; le premier au nord par le tunnel (vers <i>Hidden Burrow</i> [&BDMQAAA=]), le deuxième au sud-ouest de Hidden Burrow, le dernier à l’ouest de Blaff.', 'Examiner le corps au <b>Scriptorium</b> [&BC8QAAA=] pour voir si le plan a marché.'], tips: [] },
  en: { p: 'Collection (5 points): help Arcane Eye Agent Blaff trap Drugga, an Inquest criminal.',
    ol: ['Talk to Agent <b>Blaff</b> near the Ordnance Depot renown heart.', 'Hack an Inquest computer south of the Doyen’s Adytum Waypoint [&BB8QAAA=].', 'Talk to Agent <b>Zada</b> (south of Gloamlit Courtyard [&BDQQAAA=]) then Blaff to pick rumours.', 'Paint three fake runes (markers northwest of Gloamlit Courtyard).', 'Talk to Blaff, then walk through the marks on the Inquest equipment at Primus Minor Research Annex [&BBwQAAA=] to spread the tracking line.', 'Place four imitation artifacts (from Blaff east of Alliance Listening Post [&BBMQAAA=]): west side of that post by the sleeping asura; south corner of Wailer’s Pulpit [&BBoQAAA=]; by the stairs west of the Augmented Atelier [&BCkQAAA=]; northwest of the Doyen’s Adytum Waypoint.', 'Build three holographic blockers: talk to Blaff northwest of Fool’s Maze [&BAwQAAA=]; first one north through the tunnel (toward Hidden Burrow [&BDMQAAA=]), second southwest of Hidden Burrow, last west of Blaff.', 'Examine the body at the <b>Scriptorium</b> [&BC8QAAA=] to see whether the plan worked.'], tips: [] } });

// ---------- Amplification des brèches
def(9396, { src: ['news', 'api'],
  fr: { p: 'Utiliser une <b>déchirure de brèche</b> dans chaque région de la Tyrie (paliers 1, 4, 8, 11). Nécessite la maîtrise <b>Amplification des brèches</b> (« Tearing Across Tyria » : déchirures utilisables partout).', ol: ['Chaîne des Cimefroides', 'Ascalon', 'Kryte', 'Côte ternie et Chaîne de Pointebrume', 'Ruines d’Orr et Cercle de feu', 'Cœur de Maguuma', 'Désert de cristal', 'Cantha', 'Corne de Maguuma', 'Janthir', 'Castora'], tips: ['Les déchirures se repèrent avec le Cœur de l’Obscur dans les zones de brèche inactives et téléportent vers la brèche active.'] },
  en: { p: 'Use a <b>rift tear</b> in every region of Tyria (tiers 1, 4, 8, 11). Requires the <b>Rift Amplification</b> mastery (“Tearing Across Tyria”: tears usable everywhere).', ol: ['Shiverpeak Mountains', 'Ascalon', 'Kryta', 'Tarnished Coast & Steamspur Mountains', 'Ruins of Orr & Ring of Fire', 'Heart of Maguuma', 'Crystal Desert', 'Cantha', 'Horn of Maguuma', 'Janthir', 'Castora'], tips: ['Tears are found with the Heart of the Obscure in inactive rift areas and teleport you to the active rift.'] } });
def([9389, 9404], { src: ['news', 'api'],
  fr: { p: 'Brèches <b>surchargées</b> (maîtrise Amplification des brèches) : « Exterminateur de surcharge » = une cible surchargée de niveau 1, 2 et 3 ; « Exécuteur de surcharge » = 25 cibles surchargées (paliers 1, 5, 10, 25, répétable).', ol: ['Après la première partie d’un événement de brèche, surchargez la brèche avant l’arrivée du boss.', 'Vainquez le boss renforcé (plus d’instabilités, meilleures récompenses).', 'Avec « Overcharge Tyria », toutes les brèches de Tyrie ouvrables au Cœur de l’Obscur peuvent être surchargées.'], tips: [] },
  en: { p: '<b>Overcharged</b> rifts (Rift Amplification mastery): “Overcharged Exterminator” = one overcharged tier 1, 2 and 3 target; “Overcharged Executioner” = 25 overcharged targets (tiers 1, 5, 10, 25, repeatable).', ol: ['After the first part of a rift event, overcharge the rift before the boss appears.', 'Defeat the empowered boss (more instabilities, better rewards).', 'With “Overcharge Tyria”, every Heart-of-the-Obscure rift in Tyria can be overcharged.'], tips: [] } });

// ---------- Fractale du trône solitaire
const FR_FR = 'Fractale du trône solitaire : quatre plates-formes élémentaires (feu : murs de flammes tournants ; glace : sprite de givre à contrôler ; terre : onde de choc à esquiver ; vent : zones rouges à écarter du groupe), puis Isgarren, le Tyran éternel, sur la plate-forme centrale.';
const FR_EN = 'Solitary Throne fractal: four elemental platforms (fire: rotating firewalls; ice: rime sprite to crowd-control; earth: shockwave to dodge; wind: red AoEs to move away from the group), then Isgarren, the Eternal Tyrant, on the central platform.';
def(9352, { src: ['fractal', 'api'],
  fr: { p: `Méta-succès : terminer tous les succès de la fractale. ${FR_FR}`, ol: ['Terminez la fractale (n’importe quel niveau, puis niveau Maître).', 'Faites les succès de mécanique (Gardien de but, Maître des airs professionnel, Les pieds sur terre).', 'Puis ceux du défi du présage (mode défi).'], tips: [] },
  en: { p: `Meta: complete every Solitary Throne achievement. ${FR_EN}`, ol: ['Complete the fractal (any tier, then Master tier).', 'Do the mechanic achievements (Goalkeeper, Professional Aerialist, Kept Your Feet on the Ground).', 'Then the harbinger’s challenge (challenge mode) ones.'], tips: [] } });
def([9459, 9453], { src: ['fractal'],
  fr: { p: `Terminer la fractale du trône solitaire (n’importe quel niveau / niveau Maître). ${FR_FR}`, ol: ['Plates-formes : restez près de la cible du groupe et traversez les murs de feu au bon moment ; contrôlez immédiatement le sprite de glace ; esquivez l’onde de terre ; écartez-vous avec la zone de vent puis esquivez.', 'Isgarren : la boule à tête chercheuse crée un tremplin sous qui elle touche ; le joueur marqué d’une zone orange dépose les trous noirs au bord de l’arène.', 'À 70 % et 40 % : élémentaires depuis les quatre bords — tuez-les avant qu’ils l’atteignent, puis montez sur un tremplin pour être en l’air quand l’attaque fatale part.', 'Sous 40 % : les mécaniques des plates-formes reviennent au hasard ; à 1 %, nouvelle attaque fatale, plus rapide et sans élémentaires (tremplins).'], tips: ['Niveau Maître : prévoyez l’agonie conseillée pour l’échelle jouée.'] },
  en: { p: `Complete the Solitary Throne fractal (any tier / Master tier). ${FR_EN}`, ol: ['Platforms: stay on the group’s target and cross firewalls at the right time; CC the ice sprite at once; dodge the earth wave; move out with the wind AoE then dodge.', 'Isgarren: the homing ball creates a jump pad under whoever it hits; the player with the orange AoE drops black holes at the arena edge.', 'At 70% and 40%: elementals from the four edges — kill them before they reach him, then use a jump pad to be airborne when the lethal channel lands.', 'Below 40%: platform mechanics return at random; at 1%, another lethal channel, faster and without elementals (use pads).'], tips: ['Master tier: bring the recommended agony resistance for your scale.'] } });
def(9444, { src: ['fractal'],
  fr: { p: 'Empêcher <b>tout</b> élémentaire d’atteindre Isgarren (phases à 70 % et 40 %), à n’importe quel niveau.', ol: ['Répartissez le groupe sur les quatre bords (nord, est, sud, ouest) avant la phase.', 'Concentrez les dégâts et contrôles sur les élémentaires dès leur apparition.'], tips: ['Chaque élémentaire tué laisse un tremplin : utilisez-le pour l’attaque fatale.'] },
  en: { p: 'Keep <b>every</b> elemental from reaching Isgarren (70% and 40% phases), any tier.', ol: ['Spread the group over the four edges (north, east, south, west) before the phase.', 'Focus damage and CC on elementals as they spawn.'], tips: ['Each dead elemental leaves a jump pad: use it for the lethal channel.'] } });
def(9357, { src: ['fractal'],
  fr: { p: 'Atteindre la dernière plate-forme en <b>moins de 8 minutes</b>.', ol: ['Enchaînez les quatre plates-formes sans temps mort : dégâts de zone, avantages partagés, pas d’attente entre les vagues.'], tips: [] },
  en: { p: 'Reach the final platform in <b>under 8 minutes</b>.', ol: ['Chain the four platforms without downtime: area damage, shared boons, no waiting between waves.'], tips: [] } });
def(9449, { src: ['fractal'],
  fr: { p: 'Vaincre Isgarren au niveau Maître <b>sans mourir</b> ni être éjecté de la plate-forme <b>plus de trois fois</b>.', ol: ['N’utilisez les tremplins que pour l’attaque fatale ; évitez la boule à tête chercheuse (esquive, blocage ou destruction du projectile).', 'Éloignez-vous des trous noirs.'], tips: [] },
  en: { p: 'Defeat Isgarren on Master tier <b>without dying</b> or being launched off the platform <b>more than three times</b>.', ol: ['Use jump pads only for the lethal channel; avoid the homing ball (dodge, block or destroy the projectile).', 'Stay away from black holes.'], tips: [] } });
def([9456, 9370, 9379], { src: ['fractal', 'api'],
  fr: { p: '<b>Défi du présage</b> (mode défi) du trône solitaire : « Regard dans l’infini » = vaincre le dernier boss avec le défi ; « Résolution astrale » = finir le défi sans qu’aucun membre ne soit vaincu ; « Pas cette fois, Isgarren ! » = 25 réussites en mode défi.', ol: ['Activez le défi auprès du présage au début de la fractale, à l’échelle Maître qui le propose.', 'Les mécaniques sont celles du mode normal, plus punitives : maîtrisez-les d’abord en normal.'], tips: ['Mode défi ajouté le 29/09/2026.'] },
  en: { p: 'Solitary Throne <b>harbinger’s challenge</b> (challenge mode): “Gaze into Infinity” = defeat the final boss with the challenge; “Astral Resolution” = finish it with no one in the group defeated; “Not This Time, Isgarren!” = 25 challenge mode clears.', ol: ['Accept the harbinger’s challenge at the start of the fractal, on the Master scale that offers it.', 'Mechanics are the normal ones, harsher: master them in normal mode first.'], tips: ['Challenge mode added on 2026-09-29.'] } });

// ---------- Cœur de l'éternité (raid) et convergence
def(9387, { src: ['news', 'api'],
  fr: { p: 'Vaincre <b>Vloxx</b> dans le raid du Cœur de l’éternité.', ol: ['Escouade de 10 en mode raid ; entrée par le portail de raid de l’Aérodrome de l’Arche du Lion.', 'Il faut Visions of Eternity et le niveau 80.'], tips: ['Les objets du raid (et le marchand) donnent notamment l’infusion Volatile Ascension et des toniques de Vloxx.'] },
  en: { p: 'Defeat <b>Vloxx</b> in the Nexus of Eternity raid.', ol: ['10-player squad in raid mode; enter through the raid portal in the Lion’s Arch Aerodrome.', 'Requires Visions of Eternity and level 80.'], tips: ['Raid loot includes the Volatile Ascension infusion and Vloxx tonics.'] } });
def([9414, 9398, 9472, 9478], { src: ['news', 'api'],
  fr: { p: 'Succès de la <b>particule de défi</b> du raid : « Cœur de l’éternité légendaire » = vaincre Vloxx avec la particule active ; « Véritable visionnaire » = avec toutes les charges d’Ascension ; « Une vision brisée » = quand Vloxx a moins de 10 charges de Surpuissance ; « Conquérant légendaire de Vloxx » (titre) = avec un défi légendaire choisi à la particule.', ol: ['Activez la particule de défi avant le combat.', 'Pour « Véritable visionnaire », gardez vos 10 charges d’Ascension jusqu’à la fin ; pour « Une vision brisée », empêchez Vloxx d’accumuler 10 charges de Surpuissance.'], tips: ['Modes défi au 29/09/2026, mode légendaire au 13/10/2026.'] },
  en: { p: 'Raid <b>challenge mote</b> achievements: “Legendary Nexus of Eternity” = defeat Vloxx with the mote active; “A True Visionary” = with 10 Ascension stacks; “A Shattered Vision” = while Vloxx has fewer than 10 Empowered stacks; “Legendary Conqueror of Vloxx” (title) = with a legendary challenge picked at the mote.', ol: ['Activate the challenge mote before the fight.', 'For “A True Visionary”, keep your 10 Ascension stacks to the end; for “A Shattered Vision”, keep Vloxx under 10 Empowered stacks.'], tips: ['Challenge modes on 2026-09-29, legendary mode on 2026-10-13.'] } });
def([9349, 9447, 9422], { src: ['news', 'api'],
  fr: { p: 'Convergence du <b>Cœur de l’éternité</b> (jusqu’à 50 joueurs, combat en plusieurs phases contre Vloxx). « Conquérant de convergences » se termine par paliers (relique au palier) ; les succès hebdomadaires se remettent à zéro chaque semaine.', ol: ['Rejoignez la convergence à son ouverture (portail de convergence).', 'Terminez-la avec succès ; en mode défi pour la version hebdomadaire « mode défi ».'], tips: [] },
  en: { p: '<b>Nexus of Eternity</b> Convergence (up to 50 players, multi-phase fight against Vloxx). “Convergence Conqueror” is tiered (relic at a tier); weekly achievements reset every week.', ol: ['Join the convergence when it opens (convergence portal).', 'Complete it; with challenge mode active for the weekly challenge-mode one.'], tips: [] } });
def([9394, 9435], { src: ['api'],
  fr: { p: 'Convergence en <b>mode défi</b> : obtenir un temps argent (ou mieux) puis or contre cette créature légendaire.', ol: ['Activez le mode défi de la convergence.', 'Accélérez les phases : dégâts de groupe, avantages permanents, pas de temps mort.'], tips: [] },
  en: { p: 'Convergence <b>challenge mode</b>: get silver (or better) then gold timing against this legendary creature.', ol: ['Activate the convergence challenge mode.', 'Speed up the phases: group damage, permanent boons, no downtime.'], tips: [] } });
def([9405, 9409], { src: ['news', 'api'],
  fr: { p: 'Succès répétables de la convergence : utiliser la compétence d’ascension de votre profession / rassembler de l’essence. Chaque complétion rapporte un objet.', ol: ['Ramassez l’essence jusqu’au maximum de charges avant la fin : elle débloque la puissante compétence d’ascension.', 'Utilisez cette compétence dès qu’elle est prête.'], tips: [] },
  en: { p: 'Repeatable convergence achievements: use your profession’s ascended skill / collect essence. Each completion gives an item.', ol: ['Collect essence to max stacks before the end: it unlocks the powerful ascended skill.', 'Use the skill whenever it is ready.'], tips: [] } });

// ---------- Collections, légendaire, maîtrises
def(9416, { src: ['api', 'news'],
  fr: { p: 'Fabriquer l’épée légendaire <b>Gage des étoiles</b> (<i>Wages of Stars</i>) : Constellation naissante + Don de la Garde ténébreuse + Don de la réalité + Hommage mystique, à la Forge mystique.',
    ol: ['<b>Constellation naissante</b> : récompense de « Ainsi soit-il » (fin du chapitre 5).', '<b>Don de la Garde ténébreuse</b> : Bannière de la Garde ténébreuse + Don des armes lumineuses (collection « Collectionneur d’armes de la Garde lumineuse ») + Don d’armure ténébreuse + Pierre de rune aruspice + Don des Brumes.', '<b>Don de la réalité</b> : Miroir de divination des Brumes (maîtrise des Crevasses) + Don des Crevasses aux sources des lignes de force (exploration de la carte) + Cristal de données de recherche avancée.', '<b>Hommage mystique</b> : Don de pouvoir condensé + Don de magie condensée + trèfles mystiques + pièces mystiques.'],
    tips: ['Le succès suit chaque composant : ouvrez la liste des objectifs pour voir ceux qui manquent.'] },
  en: { p: 'Craft the legendary sword <b>Wages of Stars</b>: Fledgling Constellation + Gift of the Tenebral Ward + Gift of Reality + Mystic Tribute, in the Mystic Forge.',
    ol: ['<b>Fledgling Constellation</b>: reward of “So Be It” (end of chapter 5).', '<b>Gift of the Tenebral Ward</b>: Banner of the Tenebral Ward + Gift of Shining Arms (“Shining Ward Weapon Collector” collection) + Gift of Tenebral Armor + Seer Runestone + Gift of the Mists.', '<b>Gift of Reality</b>: Mists Scrying Mirror (Leyspring Hollows Mastery) + Gift of Leyspring Hollows Exploration (map exploration) + Advanced Research Data Crystal.', '<b>Mystic Tribute</b>: Gift of Condensed Might + Gift of Condensed Magic + Mystic Clovers + Mystic Coins.'],
    tips: ['The achievement tracks each component: open the objectives list to see what is missing.'] } });
def(9437, { src: ['api'],
  fr: { p: 'Débloquer les 17 apparences d’armes de la <b>Garde lumineuse</b>. Récompense : <b>Don des armes lumineuses</b> (pour Gage des étoiles).', ol: ['Achetez-les aux marchands des cœurs de renommée des Crevasses aux sources des lignes de force…', '…ou fabriquez-les après avoir appris leurs recettes.'], tips: [] },
  en: { p: 'Unlock the 17 <b>Shining Ward</b> weapon skins. Reward: <b>Gift of Shining Arms</b> (for Wages of Stars).', ol: ['Buy them from the Leyspring Hollows renown heart vendors…', '…or craft them after learning their recipes.'], tips: [] } });
def(9361, { src: ['api'],
  fr: { p: 'Collection des reliques de l’ensemble n° 4 de Visions of Eternity (aussi en vente chez les marchands de reliques et sur la piste de récompense).', ol: ['Maîtrise de « Visions of Eternity : Code de la création ».', 'De retour à la maison (succès d’histoire caché, instance personnelle).', 'Maîtrise des Crevasses aux sources des lignes de force (palier).', 'Explorateur des Crevasses aux sources des lignes de force.', 'Commandant ultime (chapitre « Ainsi soit-il »).', 'Cœur de l’éternité : Conquérant de convergences (palier).'], tips: [] },
  en: { p: 'Collection of the Visions of Eternity Set 4 relics (also sold by relic vendors and on the reward track).', ol: ['Visions of Eternity: Code of Creation Mastery.', 'Home Again (hidden story achievement, home instance).', 'Leyspring Hollows Mastery (tier).', 'Leyspring Hollows Explorer.', 'Ultimate Commander (“So Be It” chapter).', 'Nexus of Eternity: Convergence Conqueror (tier).'], tips: [] } });
def(9454, { src: ['api'],
  fr: { p: 'Terminer des succès de maîtrise de Visions of Eternity (maîtrises de Castora, dont la nouvelle ligne <b>Amplification des brèches</b>).', ol: ['Dépensez vos points de maîtrise de Castora pour terminer les lignes de maîtrise de l’extension.'], tips: ['Les points de maîtrise viennent des sources de connaissance, des méta-succès et des aventures : voir les rubriques ci-dessus.'] },
  en: { p: 'Complete Visions of Eternity mastery achievements (Castora masteries, including the new <b>Rift Amplification</b> line).', ol: ['Spend your Castora mastery points to finish the expansion’s mastery lines.'], tips: ['Mastery points come from insights, meta achievements and adventures: see the sections above.'] } });

/** Guide « Tyria Companion » d’un succès, en HTML simple, ou null. */
export function tcGuideHtml(id, lang = 'fr') {
  const g = G[id];
  if (!g) return null;
  const x = g[lang === 'en' ? 'en' : 'fr'] || g.fr;
  const src = (g.src || []).map((k) => SRC[k]).filter(Boolean);
  return [
    x.p ? `<p>${x.p}</p>` : '',
    x.ol?.length ? `<ol>${x.ol.map((s) => `<li>${s}</li>`).join('')}</ol>` : '',
    x.tips?.length ? `<ul>${x.tips.map((s) => `<li>💡 ${s}</li>`).join('')}</ul>` : '',
    src.length ? `<p><small>Sources : ${src.map((s) => `<a href="${s.u}" target="_blank" rel="noopener">${s.t}</a>`).join(' · ')}</small></p>` : '',
  ].join('');
}
export const TC_GUIDE_IDS = () => Object.keys(G).map(Number);
