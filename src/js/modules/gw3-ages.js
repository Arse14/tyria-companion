// Guild Wars 3 — « Orr à travers les âges » : le pont lore entre les trois jeux.
// Trois volets : l'Âge d'or (Guild Wars 3, confirmé par ArenaNet), le Cataclysme (Guild Wars, rappel),
// le Réveil (Guild Wars 2, rappel). Le rappel des jeux précédents est signalé comme tel (règle du CDCF GW3).

import { t, getLang } from '../i18n.js';
import { esc } from '../util.js';
import { img } from '../gw3/data.js';
import { EG_ASSETS } from '../data/eg-assets.js';

const L = (fr, en) => ({ fr, en });
const T = (o) => (getLang() === 'en' ? o.en : o.fr);
// Chemin absolu : une URL relative dans une variable CSS se résout par rapport à la feuille de style (css/), pas à la page
const local = (key) => (EG_ASSETS.has(key) ? new URL(`assets/gw2/eg/${key}.webp`, document.baseURI).href : null);

// v0.93 — logo officiel de chaque jeu sur son onglet d'âge
const LOGOS = { gw3: 'assets/gw3/logo.webp', gw1: 'assets/games/gw1.webp', gw2: 'assets/games/gw2.webp' };

const AGES = [
  {
    id: 'golden', game: 'gw3', tone: '#3f8a5a', recall: false,
    when: L('Plus de mille ans avant Guild Wars', 'Over a thousand years before Guild Wars'),
    title: L('L’Âge d’or', 'The Golden Age'),
    sub: L('Guild Wars 3 — ce qu’ArenaNet a confirmé', 'Guild Wars 3 — what ArenaNet has confirmed'),
    image: img('b4nxr3xgnqawjjsx1vbb3fj3-farmartboard.full.jpg', 'two-thirds'),
    body: [
      L('Les Dragons anciens dorment profondément et la magie s’épanouit librement : des esprits de la nature, les vaels, peuplent les terres sauvages d’Orr.', 'The Elder Dragons sleep deeply and magic blooms freely: nature spirits, the Vael, inhabit Orr’s magical wilds.'),
      L('Orr est une frontière sauvage et inachevée, dominée par Arah, la cité des dieux. Les humains, arrivés en Tyrie 700 ans plus tôt, y fondent leurs premières colonies ; Cantha, Elona et Ascalon existent déjà.', 'Orr is a wild, unfinished frontier overlooked by Arah, city of the gods. Humans, who reached Tyria 700 years earlier, plant their first settlements there; Cantha, Elona and Ascalon already exist.'),
      L('L’Ordre des vaels, plus ancienne guilde d’Orr, protège les esprits avec l’aval de Melandru et de Dwayna, grâce aux signets, premier accès des mortels à la magie. Face à lui, les Maîtres-Bâtisseurs veulent capturer cette magie pour « le progrès ».', 'The Order of the Vael, Orr’s oldest guild, protects the spirits with Melandru’s and Dwayna’s blessing through signets, the first mortal access to magic. Against it, the Mavenwrights want to harness that magic for “progress”.'),
      L('Les Kodans se sont installés au nord-ouest d’Orr, les Asuras ont fondé Rata Pten en surface. ArenaNet annonce que le jeu éclairera l’Exode des dieux et d’autres mystères des jeux suivants.', 'The Kodan settled north-west Orr, the Asura founded Rata Pten on the surface. ArenaNet says the game will shed light on the Exodus of the gods and other mysteries of the later games.'),
    ],
    links: [['https://www.guildwars3.com/en/news/guild-wars-3-stepping-into-ancient-orr', L('Stepping into Ancient Orr', 'Stepping into Ancient Orr')], ['#/gw3-lore', L('Lore officiel', 'Official lore')], ['#/gw3-known', L('Registre « Monde et histoire »', '“World & story” register')]],
  },
  {
    id: 'cataclysm', game: 'gw1', tone: '#a8431f', recall: true,
    when: L('1071 AE — Guild Wars Prophecies', '1071 AE — Guild Wars Prophecies'),
    title: L('Le Cataclysme', 'The Cataclysm'),
    sub: L('Guild Wars — rappel du premier jeu', 'Guild Wars — recap of the first game'),
    image: local('orr-gw1-khilbron'), fit: 'contain',
    body: [
      L('Un millénaire plus tard, Orr est l’un des trois grands royaumes humains avec Ascalon et Kryte, et Arah sa capitale sacrée. En 1070 AE, les Charrs déferlent sur Ascalon (la Fournaise) puis marchent sur Orr.', 'A millennium later Orr is one of the three great human kingdoms with Ascalon and Kryta, and Arah its sacred capital. In 1070 AE the Charr overrun Ascalon (the Searing) and march on Orr.'),
      L('Pour sauver le royaume, le vizir Khilbron lit les Parchemins perdus : le Cataclysme engloutit Orr tout entier sous les flots. Le vizir, maudit, revient sous la forme de la Liche qui manipule le héros de Prophecies jusqu’à la Bouche d’Abaddon.', 'To save the realm, Vizier Khilbron reads the Lost Scrolls: the Cataclysm sinks all of Orr beneath the waves. The cursed vizier returns as the Lich who manipulates the Prophecies hero up to Abaddon’s Mouth.'),
      L('Dans Guild Wars, Orr n’est jamais explorable : on ne le connaît que par ses ruines englouties, ses survivants dispersés et l’ombre de la Liche.', 'In Guild Wars, Orr is never explorable: it is known only through its sunken ruins, scattered survivors and the Lich’s shadow.'),
    ],
    links: [['#/gw1-grimoire', L('Grimoire Guild Wars', 'Guild Wars skill book')], ['https://wiki.guildwars.com/wiki/Orr', L('Orr sur le wiki Guild Wars', 'Orr on the Guild Wars wiki')]],
  },
  {
    id: 'risen', game: 'gw2', tone: '#2f7f8a', recall: true,
    when: L('1219 → 1325 AE et après — Guild Wars 2', '1219 → 1325 AE and after — Guild Wars 2'),
    title: L('Le Réveil', 'The Rising'),
    sub: L('Guild Wars 2 — rappel du deuxième jeu, et le pont annoncé', 'Guild Wars 2 — recap of the second game, and the announced bridge'),
    image: local('orr-gw2-cursed_shore') || local('orr-gw2-malchors_leap') || local('orr-gw2-straits'),
    body: [
      L('En 1219 AE, le Dragon ancien Zhaitan s’éveille et soulève Orr des profondeurs : le royaume englouti ressurgit, peuplé de morts-vivants, les Revenants. Le Détroit de la Dévastation, le Saut de Malchor et le Rivage maudit sont les trois cartes d’Orr de Guild Wars 2 ; Arah en ruine en est le donjon final.', 'In 1219 AE the Elder Dragon Zhaitan awakens and raises Orr from the depths: the sunken kingdom resurfaces, peopled by the undead Risen. Straits of Devastation, Malchor’s Leap and Cursed Shore are Guild Wars 2’s three Orr maps; the ruined Arah is its final dungeon.'),
      L('En 1325 AE, le Pacte mené par le Commandant abat Zhaitan au-dessus d’Arah. Orr commence lentement à guérir ; dans le Monde vivant, le Mouillage de la Sirène montre une Orr qui se purifie, où les ruines de l’Âge d’or redeviennent lisibles.', 'In 1325 AE the Pact led by the Commander brings Zhaitan down above Arah. Orr slowly starts to heal; in the Living World, Siren’s Landing shows an Orr being cleansed, where the ruins of the Golden Age can be read again.'),
      L('Le pont vers Guild Wars 3 est officiel : ArenaNet a annoncé pour Guild Wars 2 une nouvelle zone d’Orr qui « fait le lien » avec le nouveau jeu, en plus des mises à jour de confort et d’une nouvelle carte de Monde contre Monde.', 'The bridge to Guild Wars 3 is official: ArenaNet announced a new Orr zone for Guild Wars 2 that “bridges” to the new game, alongside quality-of-life updates and a new World versus World map.'),
    ],
    links: [['#/map', L('Carte Guild Wars 2', 'Guild Wars 2 map')], ['https://wiki.guildwars2.com/wiki/Orr', L('Orr sur le wiki Guild Wars 2', 'Orr on the Guild Wars 2 wiki')]],
  },
];

const MARKS = [
  L('≈ −1000 · Âge d’or (GW3)', '≈ −1000 · Golden Age (GW3)'), L('0 AE · Exode des dieux', '0 AE · Exodus of the gods'), L('1070 AE · Fournaise', '1070 AE · Searing'),
  L('1071 AE · Cataclysme', '1071 AE · Cataclysm'), L('1219 AE · Réveil de Zhaitan', '1219 AE · Zhaitan rises'), L('1325 AE · Chute de Zhaitan', '1325 AE · Zhaitan falls'), L('2026 · Nouvelle zone d’Orr (GW2)', '2026 · New Orr zone (GW2)'),
];

export async function mount(root) {
  let cur = 'golden';
  root.innerHTML = `
    <section class="card gw3a-intro">
      <h2>${esc(T(L('Orr, trois fois', 'Orr, three times')))}</h2>
      <p>${esc(T(L('Guild Wars 3 se joue à Orr plus de mille ans avant le premier Guild Wars. Cette page relie les trois jeux : ce qu’ArenaNet a confirmé pour l’Âge d’or, puis le rappel de ce que Guild Wars et Guild Wars 2 ont raconté du même lieu.', 'Guild Wars 3 takes place in Orr over a thousand years before the first Guild Wars. This page links the three games: what ArenaNet has confirmed for the Golden Age, then a recap of what Guild Wars and Guild Wars 2 told about the same place.')))}</p>
      <ol class="gw3a-marks">${MARKS.map((m) => `<li>${esc(T(m))}</li>`).join('')}</ol>
    </section>
    <div class="gw3a-tabs" id="a-tabs">${AGES.map((a) => `<button class="gw3a-tab ${a.id === cur ? 'on' : ''}" data-age="${a.id}" style="--tone:${a.tone}"><img class="gw3a-logo ${a.game}" src="${LOGOS[a.game]}" alt=""><span class="gw3a-tt"><span class="gw3a-game">${a.game.toUpperCase().replace('GW', 'Guild Wars ')}</span><b>${esc(T(a.title))}</b><small>${esc(T(a.when))}</small></span></button>`).join('')}</div>
    <div id="a-body"></div>`;
  const render = () => {
    const a = AGES.find((x) => x.id === cur);
    root.querySelector('#a-body').innerHTML = `
      <section class="card gw3a-age" style="--tone:${a.tone}">
        <div class="gw3a-img ${a.fit || ''}" style="${a.image ? `--img:url('${esc(a.image)}')` : ''}"><span class="gw3a-when">${esc(T(a.when))}</span></div>
        <div class="gw3a-txt">
          <h2>${esc(T(a.title))} ${a.recall ? `<span class="gw1-status">${esc(t('gw3.recall'))}</span>` : `<span class="gw3k-st confirmed"><i class="gw3k-th confirmed" style="background-image:url('assets/gw3/status/confirmed.webp')" aria-hidden="true"></i><small>${esc(t('gw3k.st.confirmed'))}</small></span>`}</h2>
          <p class="gw3a-sub">${esc(T(a.sub))}</p>
          ${a.body.map((p) => `<p>${esc(T(p))}</p>`).join('')}
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">${a.links.map(([u, l]) => `<a class="btn" href="${esc(u)}" ${u.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${esc(T(l))}</a>`).join('')}</div>
        </div>
      </section>
      <p class="small muted" style="margin-top:12px">${esc(T(L('Le volet Guild Wars 3 ne contient que des éléments publiés par ArenaNet. Les volets Guild Wars et Guild Wars 2 rappellent l’histoire des jeux précédents (wikis officiels) et ne préjugent pas de ce que Guild Wars 3 racontera.', 'The Guild Wars 3 panel only holds elements published by ArenaNet. The Guild Wars and Guild Wars 2 panels recap the earlier games’ story (official wikis) and do not prejudge what Guild Wars 3 will tell.')))}</p>`;
  };
  root.querySelector('#a-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-age]'); if (!b) return;
    cur = b.dataset.age;
    root.querySelectorAll('.gw3a-tab').forEach((x) => x.classList.toggle('on', x === b));
    render();
  });
  render();
}
