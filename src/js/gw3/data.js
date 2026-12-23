// Guild Wars 3 — contenu de référence (CDCF GW3). Relevé le 27/09/2026 sur les sources officielles :
// guildwars3.com (articles du blog de développement), chaîne YouTube « Guild Wars », actualités ArenaNet.
// Les textes des sections Races et Lore sont des synthèses : chaque bloc renvoie à l'article officiel d'origine.
// Le contenu dynamique (actualités, vidéos, nouvelles illustrations) est complété au démarrage par gw3/feed.js.

const L = (fr, en) => ({ fr, en });
const IMG = 'https://d169gnos68toqd.cloudfront.net/moon-announce/attachments/';
export const img = (id, size = 'one-half') => `${IMG}${id.replace('.full.', `.${size}.`)}`;
const art = (slug) => ({ fr: `https://www.guildwars3.com/fr/news/${slug}`, en: `https://www.guildwars3.com/en/news/${slug}` });

// ---------------------------------------------------------------- sources de la veille (GW3-09)
export const SOURCES = {
  gw3: { name: 'GuildWars3.com', official: true, url: (lang) => `https://www.guildwars3.com/${lang}/__data.json` },
  gw2news: { name: L('Actualités ArenaNet', 'ArenaNet news'), official: true, url: (lang) => `https://www.guildwars2.com/${lang}/feed/` },
  youtube: { name: L('YouTube · Guild Wars', 'YouTube · Guild Wars'), official: true, url: () => 'https://www.youtube.com/feeds/videos.xml?channel_id=UCP_FgMqOxp_VsM0UfrL-DxA' },
  // v0.69 — veille élargie : presse et communauté (flux RSS / Atom génériques, filtrés sur GW3, jamais notifiés)
  mop: { name: 'MassivelyOP', community: true, url: () => 'https://massivelyop.com/tag/guild-wars-3/feed/' },
  pcgamer: { name: 'PC Gamer', community: true, url: () => 'https://www.pcgamer.com/rss/' },
  gw3blog: { name: 'Guild Wars 3 Blog', community: true, url: () => 'https://guildwars3.blog/feed/' },
  reddit: { name: 'Reddit · r/GuildWars3', community: true, url: () => 'https://www.reddit.com/r/GuildWars3/.rss' },
};
export const KEYWORDS = ['guild wars 3', 'arenanet', 'MMO'];

// ---------------------------------------------------------------- faits clés
export const FACTS = [
  { k: L('Annonce', 'Announced'), v: L('5 juin 2026, Summer Game Fest', 'June 5, 2026, Summer Game Fest') },
  { k: L('Plateformes', 'Platforms'), v: L('PC (Steam, ArenaNet) et PlayStation 5', 'PC (Steam, ArenaNet) and PlayStation 5') },
  { k: L('Époque', 'Era'), v: L('Orr, plus de 1 000 ans avant Guild Wars', 'Orr, over 1,000 years before Guild Wars') },
  { k: L('Espèces', 'Species'), v: L('4 au lancement : Humains, Asuras, Kodans et Vahtis (dévoilés le 17 décembre 2026)', '4 at launch: Humans, Asura, Kodan and Vahti (revealed December 17, 2026)') },
  { k: L('Professions montrées', 'Professions shown'), v: L('Guerrier et Nécromant (démo gamescom) ; rôles tank / soin / dégâts', 'Warrior and Necromancer (gamescom demo); tank / healer / damage roles') },
  { k: L('Modèle', 'Model'), v: L('Achat unique, sans abonnement ni battle pass ; pas de McM prévu', 'Buy-to-play, no subscription or battle pass; no WvW planned') },
  { k: L('Bêta', 'Beta'), v: L('Première bêta à l’automne 2027 (inscription via la newsletter)', 'First beta in fall 2027 (newsletter sign-up)') },
  { k: L('Sortie', 'Release'), v: L('Date et prix non annoncés', 'Date and price not announced') },
];

// ---------------------------------------------------------------- annuaire (GW3-01)
export const SITE_GROUPS = [
  { id: 'official', name: L('Officiel', 'Official') },
  { id: 'social', name: L('Réseaux officiels', 'Official social') },
  { id: 'wiki', name: L('Wiki', 'Wiki') },
  { id: 'community', name: L('Communauté et médias (non officiel)', 'Community & media (unofficial)') },
];
export const SITES = [
  { g: 'official', name: 'GuildWars3.com', url: L('https://www.guildwars3.com/fr/', 'https://www.guildwars3.com/en/'), lang: 'FR · EN · DE · ES',
    desc: L('Site officiel : blog de développement, bande-annonce, inscription à la newsletter et à la bêta.', 'Official site: dev blog, trailer, newsletter and beta sign-up.') },
  { g: 'official', name: 'Steam', url: L('https://store.steampowered.com/app/4743930', 'https://store.steampowered.com/app/4743930'), lang: 'FR · EN',
    desc: L('Page du jeu sur Steam : ajout à la liste de souhaits.', 'Steam store page: add to wishlist.') },
  { g: 'official', name: 'PlayStation Store', url: L('https://store.playstation.com/concept/10019646', 'https://store.playstation.com/concept/10019646'), lang: 'FR · EN',
    desc: L('Page du jeu sur PlayStation 5 : ajout à la liste de souhaits.', 'PlayStation 5 page: add to wishlist.') },
  { g: 'official', name: L('Actualités ArenaNet (guildwars2.com)', 'ArenaNet news (guildwars2.com)'), url: L('https://www.guildwars2.com/fr/news/', 'https://www.guildwars2.com/en/news/'), lang: 'FR · EN',
    desc: L('ArenaNet y publie aussi les annonces sur l’avenir de la franchise, dont Guild Wars 3.', 'ArenaNet also posts franchise-wide news there, including Guild Wars 3.') },
  { g: 'official', name: L('Espace presse ArenaNet', 'ArenaNet press'), url: L('https://www.arena.net/fr/press', 'https://www.arena.net/press'), lang: 'FR · EN',
    desc: L('Kit presse officiel : logos, illustrations et captures.', 'Official press kit: logos, art and screenshots.') },
  { g: 'social', name: 'YouTube · Guild Wars', url: L('https://www.youtube.com/@guildwars2', 'https://www.youtube.com/@guildwars2'), lang: 'EN',
    desc: L('Chaîne officielle commune à la franchise : bandes-annonces et vidéos de GW3.', 'Official franchise channel: GW3 trailers and videos.') },
  { g: 'social', name: 'X · @PlayGuildWars3', url: L('https://x.com/PlayGuildWars3', 'https://x.com/PlayGuildWars3'), lang: 'EN', desc: L('Compte officiel Guild Wars 3.', 'Official Guild Wars 3 account.') },
  { g: 'social', name: 'Instagram · GuildWars3', url: L('https://www.instagram.com/GuildWars3', 'https://www.instagram.com/GuildWars3'), lang: 'EN', desc: L('Illustrations et coulisses.', 'Art and behind the scenes.') },
  { g: 'social', name: 'Discord Guild Wars', url: L('https://discord.gg/guildwars', 'https://discord.gg/guildwars'), lang: 'FR · EN', desc: L('Serveur Discord officiel de la franchise.', 'Official franchise Discord server.') },
  { g: 'social', name: 'Reddit · r/GuildWars3', url: L('https://www.reddit.com/r/GuildWars3/', 'https://www.reddit.com/r/GuildWars3/'), lang: 'EN', desc: L('Communauté Reddit mise en avant par le site officiel.', 'Reddit community linked from the official site.') },
  { g: 'social', name: 'Twitch · guildwars2', url: L('https://www.twitch.tv/guildwars2', 'https://www.twitch.tv/guildwars2'), lang: 'EN', desc: L('Directs officiels d’ArenaNet.', 'Official ArenaNet streams.') },
  { g: 'social', name: 'Bluesky · guildwars2.com', url: L('https://bsky.app/profile/guildwars2.com', 'https://bsky.app/profile/guildwars2.com'), lang: 'EN', desc: L('Compte officiel de la franchise.', 'Official franchise account.') },
  { g: 'wiki', name: L('Guild Wars 2 Wiki — page Guild Wars 3', 'Guild Wars 2 Wiki — Guild Wars 3 page'), url: L('https://wiki.guildwars2.com/wiki/Guild_Wars_3', 'https://wiki.guildwars2.com/wiki/Guild_Wars_3'), lang: 'EN',
    desc: L('Wiki officiel de la communauté (hébergé par ArenaNet) : tout ce qui est annoncé sur GW3, avec les sources.', 'Official community wiki (hosted by ArenaNet): everything announced, with sources.') },
  { g: 'community', name: 'MetaForge — Guild Wars 3', url: L('https://metaforge.app/guild-wars-3', 'https://metaforge.app/guild-wars-3'), lang: 'EN',
    desc: L('Récapitulatifs de tout ce qui est connu sur le jeu.', 'Round-ups of everything known about the game.') },
  { g: 'community', name: 'GuildJen', url: L('https://guildjen.com/', 'https://guildjen.com/'), lang: 'EN', desc: L('Site communautaire historique : actualités et guides Guild Wars.', 'Long-running fan site: Guild Wars news and guides.') },
  { g: 'community', name: 'Guild Wars 3 Blog', url: L('https://guildwars3.blog/', 'https://guildwars3.blog/'), lang: 'EN', desc: L('Site de fans consacré aux annonces de GW3.', 'Fan site covering GW3 announcements.') },
];

// ---------------------------------------------------------------- espèces jouables (GW3-02)
export const SPECIES_INTRO = {
  source: art('our-approach-to-playable-species-in-guild-wars-3'),
  points: [
    L('ArenaNet parle désormais d’« espèces jouables » plutôt que de « races ».', 'ArenaNet now says “playable species” rather than “races”.'),
    L('Quatre espèces au lancement : Humains, Asuras, Kodans et Vahtis, la nouvelle espèce née des vaels, dévoilée le 17 décembre 2026.', 'Four species at launch: Humans, Asura, Kodan and Vahti, the new species born of the Vael, revealed on December 17, 2026.'),
    L('Même histoire pour tous au lancement : chaque personnage est un Gardevael.', 'Same story for everyone at launch: every character is a Vaelwarden.'),
    L('Statistiques et mécaniques identiques : l’espèce est un choix d’identité, jamais un avantage.', 'Identical stats and mechanics: species is an identity choice, never an advantage.'),
    L('Le jeu est conçu pour ajouter d’autres espèces plus tard (sauf morphologies très atypiques, comme les Oubliés).', 'Built to add more species later (except very unusual body shapes such as the Forgotten).'),
  ],
};
// v0.97.0 — vidéo officielle commune aux trois premières espèces (31 août 2026)
const SPOTLIGHT = { id: 'T7-M7g9B4hA', title: 'Guild Wars 3 | Playable Species Spotlight', date: '2026-08-31' };
export const SPECIES = [
  { id: 'human', video: SPOTLIGHT, name: L('Humains', 'Humans'), status: 'confirmed', image: `${IMG}g36xw8btppjtareaue29y67u-gw3-human.one-half.png`, source: art('playable-species-spotlight-humans'), date: '2026-08-13',
    tagline: L('Des nouveaux venus venus des Brumes, explorateurs et rêveurs.', 'Newcomers from the Mists, explorers and dreamers.'),
    points: [
      L('Arrivés en Tyrie plus de 700 ans avant le début du jeu, guidés par leurs six dieux.', 'Arrived in Tyria over 700 years before the game, led by their six gods.'),
      L('Cantha est leur plus ancien royaume, Elona est florissante et Ascalon la plus jeune, marquée par ses clans et sa fierté militaire.', 'Cantha is their oldest realm, Elona is thriving and Ascalon is the youngest, shaped by clans and military pride.'),
      L('Orr est leur grande frontière : sauvage, inachevée, dominée par Arah, la cité des dieux.', 'Orr is their great frontier: wild, unfinished, overlooked by Arah, city of the gods.'),
      L('Leur rapport aux vaels oscille entre émerveillement et convoitise, jusqu’aux ambitions des Maîtres-Bâtisseurs.', 'Their view of the vaels swings between wonder and greed, up to the Mavenwrights’ ambitions.'),
    ] },
  { id: 'asura', video: SPOTLIGHT, name: L('Asuras', 'Asura'), status: 'confirmed', image: `${IMG}v31somtgiisrrk7gw7ypknem-gw3-species-blog-asura-1920x1080.one-half.jpg`, source: art('playable-species-spotlight-asura'), date: '2026-08-27',
    tagline: L('Des érudits aventureux, partis de leurs tunnels pour la magie d’Orr.', 'Adventurous scholars who left their tunnels for Orr’s magic.'),
    points: [
      L('Un peu plus grands et plus velus que leurs descendants de GW1 et GW2, et plus tournés vers la surface.', 'A bit taller and furrier than their GW1/GW2 descendants, and more at ease on the surface.'),
      L('Leurs tunnels vers Orr échouaient sans cesse : ils ont finalement fondé Rata Pten, un avant-poste en surface.', 'Their tunnels to Orr kept failing, so they founded Rata Pten, a surface outpost.'),
      L('L’expédition de Niommi « la Pionnière » a atteint Orr, où ils ont découvert les vaels.', 'Niommi “the Trailblazer” led the expedition that reached Orr and discovered the vaels.'),
      L('D’abord vus comme des intrus par les Gardevaels, certains ont rejoint l’Ordre pour apprendre l’art des signets.', 'First seen as intruders by the Vaelwardens, some joined the Order to learn signet crafting.'),
    ] },
  { id: 'kodan', video: SPOTLIGHT, name: L('Kodans', 'Kodan'), status: 'confirmed', image: `${IMG}huekh9b6ibf9hv7xz1v27k5m-gw3-kodan.one-half.png`, source: art('playable-species-spotlight-kodan'), date: '2026-08-20',
    tagline: L('Le peuple ursin, jouable pour la première fois, rappelé à sa foi par Koda.', 'The bear-like people, playable for the first time, called back to their faith by Koda.'),
    points: [
      L('Descendants des Kodans des îles de Janthir, qui avaient renié Koda, leur dieu créateur.', 'Descended from the Janthir Kodan, who had turned away from Koda, their creator god.'),
      L('Après une catastrophe dans le bassin de Tughra, certains ont entendu l’appel de Koda et ont migré vers Orr.', 'After a disaster in the Tughra basin, some heard Koda’s call and migrated to Orr.'),
      L('Installés dans le nord-ouest d’Orr depuis plus d’un siècle, ils veulent soigner et protéger ces terres.', 'Settled in north-west Orr for over a century, they seek to heal and protect the land.'),
      L('Longtemps tenus à l’écart par l’Ordre, ils sont devenus ses alliés les plus fidèles.', 'Long kept at arm’s length by the Order, they became its most loyal allies.'),
    ] },
  // v0.97.0 — la quatrième espèce, dévoilée le 17 décembre 2026 (article « Playable Species Spotlight: Vahti » et vidéo
  // présentée par Aaron Linde, Narrative Lead, et Lexxy Douglass, Concept Artist). L'article officiel est court : le lore
  // ci-dessous résume ce que dit la vidéo, d'après les comptes rendus de la presse cités en sources.
  { id: 'vahti', isNew: true, name: L('Vahtis', 'Vahti'), status: 'confirmed', image: `${IMG}ttjyvd7v83b0ym6iqe4x0d89-gw3-species-blog-vahti-3480x2160.one-half.jpg`, source: art('playable-species-spotlight-vahti'), date: '2026-12-17',
    video: { id: 'B2UnqDz4D84', title: 'Guild Wars 3 | Playable Species Spotlight: Vahti', date: '2026-12-17', by: L('Aaron Linde (narration) et Lexxy Douglass (concept art)', 'Aaron Linde (Narrative Lead) and Lexxy Douglass (Concept Artist)') },
    tagline: L('Un peuple nomade né des vaels, revenu défendre la terre de ses ancêtres.', 'A nomadic people born of the Vael, returned to defend their ancestral land.'),
    points: [
      L('Nouvelle espèce, jamais vue dans la série : quatrième et dernière espèce jouable au lancement.', 'A brand-new species, never seen in the series: the fourth and final playable species at launch.'),
      L('Descendants d’esprits vaels d’Orr qui ont pris forme physique, puis perdu leur magie innée en devenant mortels.', 'Descended from Orrian Vael spirits who took physical form, then lost their innate magic as they became mortal.'),
      L('Après des milliers d’années d’errance en Tyrie, ils sont revenus à Orr pour protéger les vaels.', 'After thousands of years wandering Tyria, they came back to Orr to protect the Vael.'),
      L('Ce sont eux qui ont fondé les Gardevaels, la guilde dont fait partie chaque personnage.', 'They founded the Vaelwardens, the guild every character belongs to.'),
    ],
    lore: [
      { h: L('Nés des vaels', 'Born of the Vael'),
        p: L('Les ancêtres des Vahtis étaient des esprits qui parcouraient Orr. Selon leur mythe des origines, ils descendent des « Vael Sprites », les plus petits et les plus simples des esprits vaels. Avec le temps, ces esprits ont pris forme physique et sont devenus un peuple à part entière.', 'The Vahti’s ancestors were spirits roaming Orr. Their creation myth says they descend from Vael Sprites, the smallest and simplest of the Vael spirits. Over time these spirits took physical form and became a people of their own.') },
      { h: L('Des millénaires d’errance', 'Thousands of years of wandering'),
        p: L('Nomades et repliés sur eux-mêmes, les Vahtis ont erré en Tyrie pendant des milliers d’années. Au fil des siècles, ils ont perdu leur magie innée, sont devenus mortels et ne faisaient plus partie des vaels.', 'Nomadic and insular, the Vahti wandered Tyria for thousands of years. Over the centuries they lost their innate magic, became mortal and were no longer part of the Vael.') },
      { h: L('Le tabou d’Orr', 'The taboo of Orr'),
        p: L('Pour les Vahtis, Orr était une terre trop sacrée pour y poser le pied ou s’y installer : ils la vénéraient et la protégeaient de loin.', 'To the Vahti, Orr was too sacred to set foot on or settle: they revered and protected it from afar.') },
      { h: L('Les dieux et la naissance des Gardevaels', 'The gods and the birth of the Vaelwardens'),
        p: L('Le tabou tombe après l’arrivée des dieux humains. Quand Balthazar tue l’ancien géant vael Orr Thulon, les Vahtis entrent dans Orr pour protéger les vaels. Une délégation rencontre Melandru et Dwayna, qui les autorisent à fonder les Gardevaels et leur confient les signets, des sceaux magiques pour protéger les esprits.', 'The taboo ends after the human gods arrive. When Balthazar slays the ancient Vael giant Orr Thulon, the Vahti enter Orr to protect the Vael. A delegation meets Melandru and Dwayna, who allow them to found the Vaelwardens and entrust them with signets, magical seals to protect the spirits.') },
      { h: L('L’Ordre s’ouvre aux autres espèces', 'The Order opens to other species'),
        p: L('Au fil des siècles, les factions venues chercher des ressources à Orr abîment les vaels et l’Ordre subit de lourdes pertes : ses rangs fondent plus vite qu’ils ne se renouvellent. Ces dernières décennies, pour la première fois, il accepte des membres qui ne sont pas Vahtis. C’est là que commence l’histoire de chaque joueur.', 'Over the centuries, factions coming to Orr for its resources damage the Vael and the Order suffers heavy losses: its ranks shrink faster than they can be refilled. In recent decades, for the first time, it has accepted members who are not Vahti. That is where every player’s story begins.') },
      { h: L('Apparence', 'Appearance'),
        p: L('Grands et élégants, aux corps anguleux et sculptés, tout en lignes qui s’élèvent comme s’ils ne pesaient rien. Leur magie les fait briller : la lumière passe par leurs yeux, leurs cheveux, leur peau nue et leurs piercings d’ornement. Des masques vestigiaux sur leur visage rappellent leur passé d’esprits, un motif repris dans leurs vêtements et leur architecture. Ce ne sont ni des Sylvaris ni des elfes.', 'Tall and elegant, with angular, sculpted bodies and upward-reaching lines that feel weightless. Their magic makes them glow: light shines through their eyes, hair, bare skin and ornamental piercings. Vestigial masks on their faces recall their spirit past, a motif carried into their clothing and architecture. They are neither Sylvari nor elves.') },
    ],
    open: L('Les Vahtis n’apparaissent ni dans Guild Wars ni dans Guild Wars 2. ArenaNet dit seulement que leur destin est resté inconnu des générations suivantes de la Tyrie : ce qui leur est arrivé reste une question ouverte.', 'The Vahti appear in neither Guild Wars nor Guild Wars 2. ArenaNet only says their fate remained unknown to later generations of Tyria: what happened to them is an open question.'),
    refs: [
      { name: 'Inven Global', url: 'https://www.invenglobal.com/articles/30205/fourth-playable-race-arrives-guild-wars-3-unveils-mysterious-nomad-species-vahti' },
      { name: 'MassivelyOP', url: 'https://massivelyop.com/2026/12/17/guild-wars-3-officially-unveils-its-all-new-playable-species-the-vahti/' },
    ] },
  { id: 'tengu', name: L('Tengu', 'Tengu'), status: 'wished', image: null, source: L('https://massivelyop.com/2026/09/12/guild-wars-3-discusses-its-more-approachable-setting-and-being-meaningfully-multiplayer/', 'https://massivelyop.com/2026/09/12/guild-wars-3-discusses-its-more-approachable-setting-and-being-meaningfully-multiplayer/'), date: '2026-09-12', press: 'MassivelyOP',
    tagline: L('Le peuple-oiseau que les joueurs réclament depuis Guild Wars 2.', 'The bird-folk players have asked for since Guild Wars 2.'),
    points: [
      L('En interview, les développeurs disent « souhaiter » les ajouter un jour : rien de confirmé, pas de date.', 'In interviews the developers say they would “like” to add them one day: nothing confirmed, no date.'),
      L('Le jeu est conçu pour accueillir d’autres espèces après le lancement.', 'The game is built to add more species after launch.'),
    ] },
];

// ---------------------------------------------------------------- lore officiel (GW3-07)
export const LORE = [
  { id: 'era', title: L('L’époque : l’âge d’or d’Orr', 'The era: Orr’s Golden Age'), source: art('guild-wars-3-stepping-into-ancient-orr'), image: `${IMG}me3hzx3vl93winew9d3x193z-balth.one-half.jpg`,
    body: [
      L('Le jeu se déroule sur le continent d’Orr, plus de mille ans avant Guild Wars Reforged, avant l’Exode des dieux humains et avant la Première Guerre des guildes.', 'The game is set in Orr, over a thousand years before Guild Wars Reforged, before the human gods’ Exodus and the First Guild War.'),
      L('Les dragons ancestraux dorment : la magie est si abondante en Orr que les dieux humains ont quitté les Brumes pour s’y installer, dans leur cité d’Arah.', 'The Elder Dragons sleep: magic is so abundant in Orr that the human gods left the Mists to settle there, in their city of Arah.'),
      L('L’ancien dieu de la mort, Dhuum, vient d’être destitué ; les guildes rivales se disputent influence et richesses.', 'The former god of death, Dhuum, has just been overthrown; rival guilds compete for influence and wealth.'),
      L('L’histoire est volontairement centrée sur une seule région, plus détaillée et d’un seul tenant, avec moins d’écrans de chargement.', 'The story deliberately focuses on one region, more detailed and contiguous, with fewer loading screens.'),
    ] },
  { id: 'vaels', title: L('Les vaels et les animages', 'Vaels and animages'), source: art('the-vaelwardens-of-the-orrian-golden-age'), image: `${IMG}xrg6ryo86mg7p9jllb34c0ol-gw3-vaelwardens-blog-1920x1080.one-half.jpg`,
    body: [
      L('Les vaels forment un écosystème d’esprits magiques propre à cette époque, né de la magie libre qui parcourt Orr.', 'Vaels are an ecosystem of magical spirits unique to this era, born of the free magic flowing through Orr.'),
      L('Les animages sont des esprits vaels qui servent de monture au joueur et le relient à la magie de la région.', 'Animages are vael spirits that serve as the player’s mount and bind them to the region’s magic.'),
      L('On se déplace en planant, en courant sur les murs et en chevauchant ces créatures.', 'Traversal combines gliding, wall-running and riding these creatures.'),
    ] },
  { id: 'order', title: L('Les Gardevaels (l’Ordre des vaels)', 'The Vaelwardens (Order of the Vael)'), source: art('the-vaelwardens-of-the-orrian-golden-age'), image: `${IMG}xrg6ryo86mg7p9jllb34c0ol-gw3-vaelwardens-blog-1920x1080.one-half.jpg`,
    body: [
      L('La plus ancienne guilde d’Orr, fondée après un cataclysme qui avait décimé les vaels. Le joueur en fait partie.', 'Orr’s oldest guild, founded after a cataclysm that devastated the vaels. The player belongs to it.'),
      L('Les déesses Melandru et Dwayna lui ont confié le pouvoir de créer des signets : pour la première fois, des mortels maniaient la magie.', 'The goddesses Melandru and Dwayna granted it the power to craft signets: for the first time, mortals wielded magic.'),
      L('Installé dans l’est du bassin de Tughra, l’Ordre veille sur les vaels depuis plus de 150 ans, mais il est en déclin et vu comme un groupe de fanatiques.', 'Based in the eastern Tughra basin, the Order has watched over the vaels for 150+ years, but it is in decline and seen as fanatics.'),
      L('Au début du jeu, il ouvre enfin ses rangs à tous : c’est là qu’arrive le joueur.', 'At the start of the game it finally opens its ranks to all: that is where the player comes in.'),
    ] },
  { id: 'signets', title: L('Les signets, une magie convoitée', 'Signets, a coveted magic'), source: art('the-vaelwardens-of-the-orrian-golden-age'), image: `${IMG}zi3g6iifb82p9ijbnzlj0okx-combatcrop.one-half.jpg`,
    body: [
      L('Un signet est une petite gemme qui fixe une manifestation de magie ; plusieurs signets liés à une arme la rendent puissante et polyvalente.', 'A signet is a small gem holding a manifestation of magic; binding several to a weapon makes it powerful and versatile.'),
      L('D’autres guildes ont obtenu le droit d’en fabriquer : ils s’achètent, se volent et circulent au marché noir.', 'Other guilds were allowed to craft them: they are bought, stolen and traded on black markets.'),
      L('Le combat mêle action et optimisation de build propre à Guild Wars : compétences, placement et déplacements.', 'Combat blends action with Guild Wars-style build crafting: skills, positioning and movement.'),
    ] },
  { id: 'mavenwrights', title: L('Les Maîtres-Bâtisseurs', 'The Mavenwrights'), source: art('meet-the-mavenwrights'), image: `${IMG}eoioguwj8s6owlzuv9od33ft-gw3-mavenwrights-blog-1920x1080.one-half.jpg`,
    body: [
      L('Guilde humaine de bâtisseurs et d’industriels fondée une vingtaine d’années avant le jeu par Ricken « le Marteau » Oberon, originaire du Passage de Callen.', 'Human guild of builders and industrialists founded some twenty years before the game by Ricken “the Hammer” Oberon of Callen’s Pass.'),
      L('Pour eux, la magie d’Orr doit servir le progrès : ils veulent s’approprier la puissance des vaels.', 'To them, Orr’s magic must serve progress: they want to harness the vaels’ power.'),
      L('Déchus de leur statut de guilde par le Haut-conseil des dieux, ils ont perdu le droit de fabriquer des signets et se sont tournés vers la contrebande et des machines qui arrachent la magie aux vaels.', 'Stripped of guild status by the gods’ High Council, they lost signet rights and turned to smuggling and machines that rip magic from vaels.'),
      L('Leur rivalité avec les Gardevaels a tourné au conflit ouvert.', 'Their rivalry with the Vaelwardens has become open conflict.'),
    ] },
  { id: 'humans', title: L('Le monde humain de l’époque', 'The human world at the time'), source: art('playable-species-spotlight-humans'), image: `${IMG}g36xw8btppjtareaue29y67u-gw3-human.one-half.png`,
    body: [
      L('Cantha, Elona et Ascalon existent déjà ; les Margonites, adorateurs d’Abaddon, dominent la mer de Cristal.', 'Cantha, Elona and Ascalon already exist; the Margonites, worshippers of Abaddon, rule the Crystal Sea.'),
      L('Orr est la frontière de l’humanité, sous le regard des dieux depuis Arah.', 'Orr is humanity’s frontier, watched over by the gods from Arah.'),
    ] },
  { id: 'links', title: L('Liens avec Guild Wars 1 et 2', 'Links with Guild Wars 1 and 2'), source: art('guild-wars-3-stepping-into-ancient-orr'), image: `${IMG}o680yxcg8pzpra3v2r8vhrvl-zhaitanconcept.one-half.jpg`, recall: true,
    body: [
      L('Rappel (jeux précédents) : dans Guild Wars, Orr est engloutie lors du Cataclysme ; dans Guild Wars 2, Zhaïtan la fait remonter à la surface, en ruines.', 'Reminder (earlier games): in Guild Wars, Orr sinks in the Cataclysm; in Guild Wars 2, Zhaitan raises its ruins from the sea.'),
      L('ArenaNet annonce que GW3 éclairera les origines de nombreux mystères : l’Exode des dieux, les Guerres des guildes, l’avènement de Grenth et la chute de Dhuum, l’arc d’Abaddon (Nightfall).', 'ArenaNet says GW3 will shed light on many mysteries: the gods’ Exodus, the Guild Wars, Grenth’s rise and Dhuum’s fall, Abaddon’s arc (Nightfall).'),
      L('Guild Wars 2 et Guild Wars Reforged continuent d’être développés en parallèle.', 'Guild Wars 2 and Guild Wars Reforged remain in development alongside.'),
    ] },
];

// ---------------------------------------------------------------- vidéos officielles déjà parues (GW3-04)
// Le flux YouTube ne renvoie que les 15 dernières vidéos de la chaîne : cette liste garde les plus anciennes.
export const VIDEOS_SEED = [
  { id: 'ITPzxITngqA', title: 'Guild Wars 3 | Announcement Trailer', date: '2026-06-05T17:00:00Z', lang: 'en' },
  { id: 'GkowORl8Q4w', title: 'Guild Wars 3 | Bande-annonce', date: '2026-06-05T17:00:00Z', lang: 'fr' },
  { id: 'sybTVg0LuGo', title: 'The Future of Guild Wars: Our Commitment to Tyria', date: '2026-06-04T17:00:00Z' },
  { id: 'rJE9gsDJtu0', title: 'Guild Wars 3 | Main Theme Reveal', date: '2026-07-30T10:00:00Z' },
  { id: '9PwlQpujo04', title: 'Guild Wars 3 | Behind the Music with Kazuma Jinnouchi', date: '2026-07-30T10:00:00Z' },
  { id: 'T7-M7g9B4hA', title: 'Guild Wars 3 | Playable Species Spotlight', date: '2026-08-31T17:20:37Z' },
  { id: 'oSpWmCbLsmE', title: 'Guild Wars 3 | Gamescom #shorts', date: '2026-09-11T16:00:27Z' },
  { id: 'B2UnqDz4D84', title: 'Guild Wars 3 | Playable Species Spotlight: Vahti', date: '2026-12-17T20:00:00Z' },
  { id: 'z95vwutt_IQ', title: 'Guild Wars 3: Welcome to Warden\'s Watch Marketplace', date: '2026-09-24T17:26:08Z' },
];

// ---------------------------------------------------------------- illustrations officielles (GW3-03)
const W = (id, fr, en, w, h) => ({ id, title: L(fr, en), w, h, full: `${IMG}${id}`, thumb: img(id) });
export const WALLPAPERS = [
  W('ttjyvd7v83b0ym6iqe4x0d89-gw3-species-blog-vahti-3480x2160.full.jpg', 'Vahtis (article du 17 décembre 2026)', 'Vahti (December 17, 2026 article)', 3480, 2160),
  W('fs5zghsr8s4p6rzznkebvt1j-gw3-wardens-watch-blog-1920x1080.full.jpg', 'Warden’s Watch, premier grand lieu de rencontre', 'Warden’s Watch, the first social hub', 1920, 1080),
  W('jbtdlzmbkba491wpw65iwcfn-gw3-wardens-watch-blog-inline-1920x1080.full.jpg', 'Warden’s Watch (article du 15 octobre 2026)', 'Warden’s Watch (October 15, 2026 article)', 1920, 1080),
  W('b4nxr3xgnqawjjsx1vbb3fj3-farmartboard.full.jpg', 'Ferme sous l’arche naturelle (concept art)', 'Farm under the natural arch (concept art)', 1920, 1080),
  W('a70s8q43cjxrww91bwi6bcmw-gw3vista.full.png', 'Aventuriers face à l’horizon', 'Adventurers facing the horizon', 1920, 1080),
  W('me3hzx3vl93winew9d3x193z-balth.full.jpg', 'Balthazar', 'Balthazar', 1920, 1153),
  W('nlxuygbsbut8icmm8qxfafec-rings-concept.full.jpg', 'Vallée aux anneaux flottants (concept art)', 'Valley of floating rings (concept art)', 2264, 1418),
  W('zi3g6iifb82p9ijbnzlj0okx-combatcrop.full.jpg', 'Combat', 'Combat', 1920, 1080),
  W('cqvh9gy8phnhoeo9qst01qou-party.full.jpg', 'Groupe d’aventuriers', 'Adventuring party', 1729, 1760),
  W('g36xw8btppjtareaue29y67u-gw3-human.full.png', 'Humaine', 'Human', 3840, 2160),
  W('huekh9b6ibf9hv7xz1v27k5m-gw3-kodan.full.png', 'Kodan', 'Kodan', 3840, 2160),
  W('v31somtgiisrrk7gw7ypknem-gw3-species-blog-asura-1920x1080.full.jpg', 'Asura', 'Asura', 1920, 1080),
  W('ancwk9h1md7wc9foe8b9z9ed-gw3-species-blog-1920x1080.full.jpg', 'Les espèces jouables', 'Playable species', 1920, 1080),
  W('xrg6ryo86mg7p9jllb34c0ol-gw3-vaelwardens-blog-1920x1080.full.jpg', 'Les Gardevaels', 'The Vaelwardens', 1920, 1080),
  W('eoioguwj8s6owlzuv9od33ft-gw3-mavenwrights-blog-1920x1080.full.jpg', 'Les Maîtres-Bâtisseurs', 'The Mavenwrights', 1920, 1080),
  W('ydoikz9sicvcdglbb85lomqb-project-moon-core-philosophy-blog-1920x1080.full.jpg', 'La philosophie Guild Wars', 'Our Guild Wars philosophy', 1920, 1080),
  W('cgofcxdyznm4o9b412e6e7au-gw3-behind-the-music-textless-with-logo-1920x1080.full.jpg', 'Thème principal', 'Main theme', 1920, 1080),
  W('o680yxcg8pzpra3v2r8vhrvl-zhaitanconcept.full.jpg', 'Silhouette d’un dragon (concept art)', 'Dragon silhouette (concept art)', 1188, 699),
];
export const HERO_IMAGE = `${IMG}b4nxr3xgnqawjjsx1vbb3fj3-farmartboard.two-thirds.jpg`;
