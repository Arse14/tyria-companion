// Guild Wars 3 — « Annonce officielle » (ex « Ce qu'on sait ») : registre des faits annoncés et chronologie des annonces.
// Relevé le 04/10/2026. Chaque fait porte un statut et sa source datée :
//   confirmed  écrit ou dit officiellement par ArenaNet (site, vidéo, interview citée)
//   shown      montré dans la démo pré-alpha de la gamescom 2026 (rapporté par la presse)
//   said       évoqué par les développeurs en interview, sans engagement
//   ruledout   écarté par ArenaNet
//   tba        annoncé comme « à venir », pas encore détaillé
// Les faits sur GW1 / GW2 ne sont là que lorsqu'ArenaNet les a liés à GW3.

const L = (fr, en) => ({ fr, en });
const art = (slug) => `https://www.guildwars3.com/en/news/${slug}`;

// ---------------------------------------------------------------- sources
export const SRC = {
  future: { name: L('Vidéo « The Future of Guild Wars »', 'Video “The Future of Guild Wars”'), date: '2026-06-04', url: 'https://www.youtube.com/watch?v=sybTVg0LuGo', official: true },
  announce: { name: L('Annonce officielle', 'Official announcement'), date: '2026-06-05', url: art('announcing-guild-wars-3'), official: true },
  site: { name: 'GuildWars3.com', date: '2026-06-05', url: 'https://www.guildwars3.com/en', official: true },
  setting: { name: L('Article « Stepping into Ancient Orr »', 'Article “Stepping into Ancient Orr”'), date: '2026-06-05', url: art('guild-wars-3-stepping-into-ancient-orr'), official: true },
  mop0606: { name: L('MassivelyOP — entretien avec Colin Johanson', 'MassivelyOP — Colin Johanson interview'), date: '2026-06-06', url: 'https://massivelyop.com/2026/06/06/we-are-not-replacing-your-favorite-games-says-guild-wars-boss-colin-johanson-heres-how/' },
  pcg: { name: L('PC Gamer — « Everything we know »', 'PC Gamer — “Everything we know”'), date: '2026-06-09', url: 'https://www.pcgamer.com/games/mmo/guild-wars-3-guide/' },
  philo: { name: L('Article « Our Guild Wars Philosophy »', 'Article “Our Guild Wars Philosophy”'), date: '2026-06-16', url: art('our-guild-wars-philosophy'), official: true },
  vael: { name: L('Article « The Vaelwardens of the Orrian Golden Age »', 'Article “The Vaelwardens of the Orrian Golden Age”'), date: '2026-07-23', url: art('the-vaelwardens-of-the-orrian-golden-age'), official: true },
  music: { name: L('Thème principal — Behind the Music', 'Main theme — Behind the Music'), date: '2026-07-30', url: art('behind-the-music-video-guild-wars-3-main-theme-reveal'), official: true },
  species: { name: L('Article « Our Approach to Playable Species »', 'Article “Our Approach to Playable Species”'), date: '2026-08-05', url: art('our-approach-to-playable-species-in-guild-wars-3'), official: true },
  humans: { name: L('Espèce jouable : Humains', 'Playable species: Humans'), date: '2026-08-13', url: art('playable-species-spotlight-humans'), official: true },
  kodan: { name: L('Espèce jouable : Kodans', 'Playable species: Kodan'), date: '2026-08-20', url: art('playable-species-spotlight-kodan'), official: true },
  asura: { name: L('Espèce jouable : Asuras', 'Playable species: Asura'), date: '2026-08-27', url: art('playable-species-spotlight-asura'), official: true },
  wcc: { name: L('Wccftech — Q&R gamescom (C. Johanson, K. Stocker)', 'Wccftech — gamescom Q&A (C. Johanson, K. Stocker)'), date: '2026-09-03', url: 'https://wccftech.com/guild-wars-3-gamescom-qa-defined-roles/' },
  mf: { name: L('MetaForge — démo gamescom', 'MetaForge — gamescom demo'), date: '2026-09-03', url: 'https://metaforge.app/guild-wars-3/guild-wars-3-gamescom-demo-everything-confirmed-so-far' },
  mop0912: { name: L('MassivelyOP — « meaningfully multiplayer »', 'MassivelyOP — “meaningfully multiplayer”'), date: '2026-09-12', url: 'https://massivelyop.com/2026/09/12/guild-wars-3-discusses-its-more-approachable-setting-and-being-meaningfully-multiplayer/' },
  maven: { name: L('Article « Meet the Mavenwrights »', 'Article “Meet the Mavenwrights”'), date: '2026-09-17', url: art('meet-the-mavenwrights'), official: true },
  market: { name: L('Vidéo « Welcome to Warden’s Watch Marketplace »', 'Video “Welcome to Warden’s Watch Marketplace”'), date: '2026-09-24', url: 'https://www.youtube.com/watch?v=z95vwutt_IQ', official: true },
  gw2future: { name: L('Article GW2 « The Future of the Guild Wars Franchise »', 'GW2 article “The Future of the Guild Wars Franchise”'), date: '2026-06-06', url: 'https://www.guildwars2.com/en/news/future-of-the-guild-wars-franchise/', official: true },
  roadmap: { name: L('Feuille de route GW2 « Code of Creation »', 'GW2 “Code of Creation” roadmap'), date: '2026-09-08', url: 'https://www.guildwars2.com/en/news/code-of-creation-concludes-visions-of-eternity-on-september-15/', official: true },
  homdate: { name: L('Comptes officiels GW2 : date du Panthéon (relayé par GW3info)', 'Official GW2 accounts: Hall of Monuments date (relayed by GW3info)'), date: '2026-11-25', url: 'https://gw3info.com/hall-of-monuments/', official: true },
  pcgames: { name: L('PC Games — premiers succès qualifiants du Panthéon', 'PC Games — first qualifying Hall achievements'), date: '2026-11-26', url: 'https://www.pcgames.de/Guild-Wars-3-Spiel-78202/News/Guild-Wars-3-rewards-your-hard-work-in-GW2-first-qualifying-achievements-revealed-1561169/' },
  vahti: { name: L('Espèce jouable : Vahtis (article et vidéo)', 'Playable species: Vahti (article and video)'), date: '2026-12-17', url: art('playable-species-spotlight-vahti'), official: true },
  wardens: { name: L('Article « Discover Warden’s Watch »', 'Article “Discover Warden’s Watch”'), date: '2026-10-15', url: art('discover-wardens-watch'), official: true },
};

// ---------------------------------------------------------------- thèmes du registre
export const THEMES = [
  { id: 'world', name: L('Monde et histoire', 'World & story'), icon: '🌿' },
  { id: 'species', name: L('Espèces jouables', 'Playable species'), icon: '👥' },
  { id: 'prof', name: L('Professions et compétences', 'Professions & skills'), icon: '⚔️' },
  { id: 'combat', name: L('Combat et mouvement', 'Combat & movement'), icon: '🌀' },
  { id: 'group', name: L('Multijoueur et rôles', 'Multiplayer & roles'), icon: '🛡️' },
  { id: 'pvp', name: L('PvP et fin de jeu', 'PvP & endgame'), icon: '🏆' },
  { id: 'model', name: L('Modèle et temps de jeu', 'Business model & time'), icon: '⏳' },
  { id: 'tech', name: L('Plateformes et technique', 'Platforms & tech'), icon: '🖥️' },
  { id: 'legacy', name: L('Héritage GW1 / GW2', 'GW1 / GW2 legacy'), icon: '🏛️' },
  { id: 'calendar', name: L('Calendrier', 'Timeline'), icon: '📅' },
];

export const STATUS = ['confirmed', 'shown', 'said', 'tba', 'ruledout'];

const F = (theme, status, fr, en, ...src) => ({ theme, status, text: L(fr, en), src });

// ---------------------------------------------------------------- registre
export const REGISTER = [
  // Monde et histoire
  F('world', 'confirmed', 'Le jeu se déroule à Orr, plus de mille ans avant Guild Wars, pendant l’« âge d’or » : les Dragons anciens dorment profondément et la magie s’épanouit librement.', 'Set in Orr, over a thousand years before Guild Wars, during the “golden age”: the Elder Dragons sleep deeply and magic blooms freely.', 'setting', 'vael'),
  F('world', 'confirmed', 'Orr est une frontière sauvage et inachevée, dominée par Arah, la cité des dieux.', 'Orr is a wild, unfinished frontier, overlooked by Arah, city of the gods.', 'humans'),
  F('world', 'confirmed', 'Chaque joueur est un Gardevael : membre de l’Ordre des vaels, la plus ancienne guilde d’Orr, créée avec l’aval de Melandru et de Dwayna pour protéger les esprits vaels et les terres magiques.', 'Every player is a Vaelwarden: a member of the Order of the Vael, Orr’s oldest guild, chartered with Melandru’s and Dwayna’s blessing to protect the Vael spirits and the magical wilds.', 'vael', 'species'),
  F('world', 'confirmed', 'Les signets sont des gemmes qui enferment une expression magique fixe : le premier accès des mortels à une magie jusque-là réservée aux dieux et aux espèces anciennes.', 'Signets are gems holding a fixed magical expression: the first time mortals received magic previously held by gods and elder species.', 'vael'),
  F('world', 'confirmed', 'Après plus de 150 ans de veille, l’Ordre décline : membres moins nombreux, grands vaels perdus. Le joueur en est l’un des derniers défenseurs.', 'After 150+ years of vigil the Order is declining: fewer members, powerful Vael lost. The player is one of its last defenders.', 'vael'),
  F('world', 'confirmed', 'Les Maîtres-Bâtisseurs (Mavenwrights) : guilde humaine de bâtisseurs et d’industriels fondée par Ricken « le Marteau » Oberon vingt ans avant le jeu. Ils capturent des vaels pour alimenter des armes (lance-flammes) et ne savent fabriquer que des armes à signet unique.', 'The Mavenwrights: a human-founded guild of builders and industrialists created by Ricken “the Hammer” Oberon twenty years before the game. They capture Vael to power weapons (flamethrowers) and can only craft single-signet weapons.', 'maven'),
  F('world', 'confirmed', 'Le Chercheur (Seeker) est à la fois la monture du personnage et son lien spirituel avec la magie vael ; la relation s’approfondit au fil du jeu.', 'The Seeker is both the character’s mount and their spiritual link to Vael magic; the bond deepens over the game.', 'announce', 'vael'),
  F('world', 'confirmed', 'Même histoire pour tous au lancement ; Guild Wars 3 éclairera des mystères des jeux précédents (Exode des dieux, Guerres des guildes, Grenth et Dhuum, arc d’Abaddon…).', 'Same story for everyone at launch; Guild Wars 3 will shed light on mysteries of the earlier games (Exodus of the gods, the Guild Wars, Grenth and Dhuum, the Abaddon arc…).', 'setting', 'species'),
  F('world', 'confirmed', 'Warden’s Watch Marketplace : un premier lieu présenté en vidéo.', 'Warden’s Watch Marketplace: a first location shown on video.', 'market'),
  F('world', 'confirmed', 'Warden’s Watch : premier grand lieu de rencontre, siège des Gardevaels dans le Bassin de Tughra, bâti autour d’une tour des Oubliés ; l’esprit Orr Thulon y a été tué en 205 av. E., peu après l’arrivée des humains à Orr.', 'Warden’s Watch: the first major social hub, the Vaelwardens’ seat in Tughra Basin, built around a Forgotten tower; the spirit Orr Thulon was killed there in 205 BE, shortly after humans reached Orr.', 'wardens'),
  F('world', 'tba', 'Événements dynamiques de monde ouvert, rôle des montures en jeu, économie : réservés à de prochaines présentations.', 'Dynamic open-world events, mounts’ gameplay integration, economy: saved for later reveals.', 'wcc'),

  // Espèces
  F('species', 'confirmed', 'Quatre espèces au lancement : Humains, Asuras, Kodans et Vahtis, la nouvelle espèce liée au passé oublié d’Orr.', 'Four species at launch: Humans, Asura, Kodan and Vahti, the new species tied to Orr’s forgotten past.', 'species', 'vahti'),
  F('species', 'confirmed', 'Humains : arrivés en Tyrie 700 ans plus tôt ; Cantha, Elona et Ascalon existent déjà, Orr est leur frontière.', 'Humans: arrived in Tyria 700 years earlier; Cantha, Elona and Ascalon already exist, Orr is their frontier.', 'humans'),
  F('species', 'confirmed', 'Kodans : jouables pour la première fois, installés au nord-ouest d’Orr depuis plus d’un siècle, alliés les plus fidèles de l’Ordre.', 'Kodan: playable for the first time, settled in north-west Orr for over a century, the Order’s most loyal allies.', 'kodan'),
  F('species', 'confirmed', 'Asuras : plus grands et plus velus que leurs descendants, venus en surface à Rata Pten ; certains ont rejoint l’Ordre.', 'Asura: taller and furrier than their descendants, surfaced at Rata Pten; some joined the Order.', 'asura'),
  F('species', 'confirmed', 'L’espèce est un choix d’identité : statistiques et mécaniques identiques, jamais un avantage. Le jeu est conçu pour en ajouter d’autres plus tard.', 'Species is an identity choice: identical stats and mechanics, never an advantage. Built to add more later.', 'species'),
  F('species', 'confirmed', 'Vahtis : peuple nomade né des vaels, descendant d’esprits d’Orr devenus mortels ; ce sont eux qui ont fondé les Gardevaels avec l’accord de Melandru et Dwayna. Quatrième et dernière espèce du lancement.', 'Vahti: a nomadic people born of the Vael, descended from Orrian spirits who became mortal; they founded the Vaelwardens with Melandru and Dwayna’s blessing. Fourth and final launch species.', 'vahti'),
  F('species', 'said', 'Les Tengu : les développeurs disent les « souhaiter » à l’avenir, sans rien confirmer.', 'Tengu: developers say they would “like” to add them in the future, nothing confirmed.', 'mop0912'),

  // Professions
  F('prof', 'confirmed', 'Un jeu « d’action-aventure MMORPG » mêlant combat action, construction de personnage et collection de compétences.', 'An “action-adventure MMORPG” blending action combat, character building and skill collection.', 'site'),
  F('prof', 'shown', 'Guerrier et Nécromant joués dans la démo pré-alpha de la gamescom ; le système repose sur des professions, pas sur un jeu sans classe.', 'Warrior and Necromancer played in the gamescom pre-alpha demo; the game uses professions, not a classless system.', 'mf', 'wcc'),
  F('prof', 'said', 'Le Rôdeur a été évoqué : un courant d’air qui se combine avec une attaque plongeante du Guerrier.', 'Ranger was mentioned: a wind current combining with a Warrior slam attack.', 'mop0912'),
  F('prof', 'tba', 'Liste complète des professions, nombre de compétences, détail des armes : non annoncés.', 'Full profession list, skill counts and weapon details: not announced.', 'wcc'),

  // Combat et mouvement
  F('combat', 'shown', 'Combat action : esquive et positionnement comptent ; points faibles physiques sur les ennemis ; interactions élémentaires (des araignées vulnérables au feu).', 'Action combat: dodging and positioning matter; physical weak points on enemies; elemental interactions (spiders vulnerable to fire).', 'mf'),
  F('combat', 'shown', 'Mouvement à élan : planer, course murale, escalade, glissade et saut s’enchaînent sans animation d’atterrissage ; une attaque lancée à pleine vitesse fait plus de dégâts.', 'Momentum movement: gliding, wall running, climbing, sliding and leaping chain without a landing animation; an attack launched at speed hits harder.', 'mf', 'announce'),
  F('combat', 'shown', 'Projeter un ennemi contre un mur ou une falaise l’étourdit ou le blesse.', 'Knocking an enemy into a wall or cliff stuns or damages it.', 'mf'),
  F('combat', 'confirmed', '« Ce qui rend le mouvement génial, ce ne sont pas les capacités, ce sont les transitions entre elles » (Colin Johanson). Le combat action est en gestation depuis Heart of Thorns (2015).', '“What makes movement awesome is not the individual abilities, it’s the transitions between them” (Colin Johanson). Action combat has been in the works since Heart of Thorns (2015).', 'wcc'),
  F('combat', 'tba', 'L’interface montrée est provisoire ; l’objectif est moins de barres d’altérations et de temps de recharge, plus de lecture visuelle.', 'The UI shown is temporary; the goal is fewer buff and cooldown bars, more visual readability.', 'wcc', 'pcg'),

  // Multijoueur et rôles
  F('group', 'confirmed', 'Retour de rôles plus définis — tank, soin, dégâts — « comme Guild Wars 1 » ; plusieurs professions peuvent tenir un même rôle, chacune à sa façon.', 'More defined roles return — tank, healing, damage — “like Guild Wars 1”; several professions can fill a role, each in its own way.', 'wcc'),
  F('group', 'said', 'Groupe de quatre joueurs ; une vingtaine de joueurs au maximum pour les grandes rencontres (davantage en ville) ; la difficulté des boss s’adapte au nombre.', 'Four-player parties; about twenty players at most for major encounters (more in towns); boss difficulty scales with player count.', 'mop0912', 'mf'),
  F('group', 'confirmed', 'Positionné « vers le milieu » : entre Guild Wars Reforged (petites équipes) et Guild Wars 2 (grands événements de monde). Jeu solo et coopératif.', 'Positioned “near the middle”: between Guild Wars Reforged (small teams) and Guild Wars 2 (large world events). Solo and cooperative play.', 'philo', 'site'),
  F('group', 'said', 'Les compétences des professions se combinent pour le mouvement comme pour le combat (« meaningfully multiplayer »).', 'Profession abilities combine for movement as well as combat (“meaningfully multiplayer”).', 'mop0912'),

  // PvP et fin de jeu
  F('pvp', 'confirmed', 'Du PvP est prévu ; ses formats ne sont pas annoncés.', 'PvP is planned; formats are not announced.', 'pcg', 'mf'),
  F('pvp', 'ruledout', 'Le Monde contre Monde et le PvP de masse ne sont « pas prévus actuellement ».', 'World versus World and large-scale PvP are “not currently planned”.', 'mf'),
  F('pvp', 'said', 'Boss de monde, rencontres de type donjon et activités de monde ouvert sont évoqués pour la fin de jeu.', 'World bosses, dungeon-style encounters and open-world activities are mentioned for endgame.', 'mf'),

  // Modèle et temps de jeu
  F('model', 'confirmed', 'Achat unique : « pas d’abonnement mensuel, pas de battle pass ». Cosmétiques et objets de confort en boutique, jamais d’avantage payant ; extensions payantes « si elles en valent la peine ».', 'Buy-to-play: “no monthly fees and no battle pass”. Cosmetics and convenience items in the shop, never pay-to-win; paid expansions “if they are worth it”.', 'philo'),
  F('model', 'confirmed', '« Pas un second travail » : progresser vraiment en vingt minutes, revenir après des mois de pause sans être largué.', '“Not a second job”: real progress in a twenty-minute session, coming back after months away without falling behind.', 'wcc', 'philo'),
  F('model', 'confirmed', 'Le développement est pensé comme « une conversation entre les développeurs et la communauté » (réseaux, Discord).', 'Development is framed as “a conversation between developers and the community” (social channels, Discord).', 'philo'),

  // Plateformes et technique
  F('tech', 'confirmed', 'PC (Steam et ArenaNet) et PlayStation 5 : premier jeu de la série sur console. Steam dès le premier jour.', 'PC (Steam and ArenaNet) and PlayStation 5: first game in the series on console. Steam from day one.', 'announce', 'mop0912'),
  F('tech', 'shown', 'Conçu pour la manette comme pour clavier-souris ; les deux ont été utilisés dans la démo.', 'Built for gamepad as well as mouse and keyboard; both were used in the demo.', 'mf', 'pcg'),
  F('tech', 'confirmed', 'Musique : thème principal composé par Kazuma Jinnouchi.', 'Music: main theme composed by Kazuma Jinnouchi.', 'music'),
  F('tech', 'tba', 'Configuration requise, éditions et prix : non annoncés. Classification ESRB en attente.', 'System requirements, editions and price: not announced. ESRB rating pending.', 'site'),

  // Héritage GW1 / GW2
  F('legacy', 'confirmed', 'Panthéon (Hall of Monuments) : un système reliera les comptes Guild Wars 2 à Guild Wars 3 et récompensera l’investissement passé dans la franchise.', 'Hall of Monuments: a legacy system will connect Guild Wars 2 accounts to Guild Wars 3 and reward prior investment in the franchise.', 'philo', 'pcg'),
  F('legacy', 'confirmed', 'Le Panthéon étendu ouvre dans Guild Wars 2 le 8 décembre 2026 et permet de « commencer à gagner des récompenses pour Guild Wars 3 ». Les progrès déjà faits comptent.', 'The expanded Hall of Monuments opens in Guild Wars 2 on December 8, 2026 and lets players “start earning rewards for Guild Wars 3”. Existing progress counts.', 'roadmap', 'homdate'),
  F('legacy', 'shown', 'Premier ensemble « Fondamentaux » : niveau 80, carte de la Tyrie centrale, 100 panoramas, 5 000 points de succès, trois armes légendaires, Incursions fractales, garde-robe. Une récompense tous les 7 objectifs.', 'First “Fundamentals” set: level 80, core Tyria map, 100 vistas, 5,000 achievement points, three legendary weapons, Fractal Incursions, wardrobe. One reward every 7 objectives.', 'homdate', 'pcgames'),
  F('legacy', 'said', 'Le Panthéon grandira pendant près d’un an, époque par époque ; « Tyrie centrale » est annoncée pour février 2027.', 'The Hall will grow for nearly a year, era by era; “Central Tyria” is slated for February 2027.', 'gw2future', 'homdate'),
  F('legacy', 'tba', 'Les récompenses de Guild Wars 3, leur nombre et la liaison des comptes ne sont pas annoncés ; rien n’indique que le Panthéon de GW1 compte.', 'The Guild Wars 3 rewards, their number and account linking are not announced; nothing says the GW1 Hall counts.', 'homdate', 'pcgames'),
  F('legacy', 'confirmed', 'Guild Wars 2 et Guild Wars Reforged continuent d’être développés ; « nous ne remplaçons pas vos jeux préférés ».', 'Guild Wars 2 and Guild Wars Reforged remain in development; “we are not replacing your favorite games”.', 'announce', 'mop0606'),
  F('legacy', 'confirmed', 'Guild Wars 2 : pause des extensions au profit de mises à jour de confort, une nouvelle carte de Monde contre Monde et une nouvelle zone d’Orr faisant le pont vers Guild Wars 3.', 'Guild Wars 2: expansions paused in favour of quality-of-life updates, a new World versus World map and a new Orr zone bridging to Guild Wars 3.', 'future', 'pcg'),

  // Calendrier
  F('calendar', 'confirmed', 'Annoncé le 5 juin 2026 au Summer Game Fest, avec bande-annonce, site officiel et pages Steam / PlayStation Store.', 'Announced on June 5, 2026 at Summer Game Fest, with a trailer, official site and Steam / PlayStation Store pages.', 'announce'),
  F('calendar', 'confirmed', 'Première bêta à l’automne 2027, réservée aux inscrits à la newsletter.', 'First beta in fall 2027, for newsletter subscribers.', 'announce', 'wcc'),
  F('calendar', 'tba', 'Date de sortie et prix annoncés plus tard.', 'Release date and price to be announced later.', 'announce'),
];

// ---------------------------------------------------------------- chronologie des annonces
const T = (date, kind, fr, en, src, sfr = '', sen = '') => ({ date, kind, title: L(fr, en), src, summary: sfr ? L(sfr, sen) : null });
export const TIMELINE = [
  T('2026-06-04', 'official', 'Vidéo « The Future of Guild Wars »', 'Video “The Future of Guild Wars”', 'future', 'ArenaNet présente l’avenir de la franchise : GW2, Guild Wars Reforged et un nouveau jeu.', 'ArenaNet lays out the franchise’s future: GW2, Guild Wars Reforged and a new game.'),
  T('2026-06-05', 'event', 'Annonce au Summer Game Fest', 'Announcement at Summer Game Fest', 'announce', 'Bande-annonce, site officiel, pages Steam et PlayStation 5, article sur l’Orr antique.', 'Trailer, official site, Steam and PlayStation 5 pages, article on ancient Orr.'),
  T('2026-06-06', 'press', 'Entretien MassivelyOP avec Colin Johanson', 'MassivelyOP interview with Colin Johanson', 'mop0606', '« Nous ne remplaçons pas vos jeux préférés. »', '“We are not replacing your favorite games.”'),
  T('2026-06-09', 'press', 'PC Gamer : tout ce que l’on sait', 'PC Gamer: everything we know', 'pcg', 'Achat unique, pas de battle pass, Panthéon, ~20 joueurs pour les grands combats.', 'Buy-to-play, no battle pass, Hall of Monuments, ~20 players for big fights.'),
  T('2026-06-16', 'official', 'Article « Our Guild Wars Philosophy »', 'Article “Our Guild Wars Philosophy”', 'philo', 'Modèle économique, respect du temps de jeu, Panthéon pour les comptes GW2.', 'Business model, respect for player time, Hall of Monuments for GW2 accounts.'),
  T('2026-07-23', 'official', 'Article « The Vaelwardens of the Orrian Golden Age »', 'Article “The Vaelwardens of the Orrian Golden Age”', 'vael', 'L’Ordre des vaels, les signets, le Chercheur, le déclin de l’Ordre.', 'The Order of the Vael, signets, the Seeker, the Order’s decline.'),
  T('2026-07-30', 'official', 'Révélation du thème principal', 'Main theme reveal', 'music', 'Kazuma Jinnouchi présente la musique du jeu.', 'Kazuma Jinnouchi presents the game’s music.'),
  T('2026-08-05', 'official', 'Article « Our Approach to Playable Species »', 'Article “Our Approach to Playable Species”', 'species', 'Quatre espèces au lancement, dont une nouvelle ; l’espèce n’est jamais un avantage.', 'Four species at launch, one of them new; species is never an advantage.'),
  T('2026-08-13', 'official', 'Espèce jouable : Humains', 'Playable species: Humans', 'humans'),
  T('2026-08-20', 'official', 'Espèce jouable : Kodans', 'Playable species: Kodan', 'kodan'),
  T('2026-08-21', 'event', 'gamescom 2026 : démo pré-alpha à huis clos', 'gamescom 2026: closed-doors pre-alpha demo', 'mf', 'Quinze minutes de jeu commentées par Colin Johanson : Guerrier, Nécromant, mouvement à élan, rôles définis.', 'Fifteen minutes of play narrated by Colin Johanson: Warrior, Necromancer, momentum movement, defined roles.'),
  T('2026-08-27', 'official', 'Espèce jouable : Asuras', 'Playable species: Asura', 'asura'),
  T('2026-09-03', 'press', 'Comptes rendus de la gamescom', 'gamescom write-ups', 'wcc', 'Wccftech (Q&R avec Colin Johanson et Kevin Stocker), MetaForge : pas de McM prévu, bêta visée fin 2027.', 'Wccftech (Q&A with Colin Johanson and Kevin Stocker), MetaForge: no WvW planned, beta targeted for late 2027.'),
  T('2026-09-12', 'press', 'Entretien PC Gamer / MassivelyOP', 'PC Gamer / MassivelyOP interview', 'mop0912', 'Groupes de 4, ~20 joueurs en monde ouvert, Tengu « souhaités ».', 'Four-player parties, ~20 players in the open world, Tengu “wished for”.'),
  T('2026-09-17', 'official', 'Article « Meet the Mavenwrights »', 'Article “Meet the Mavenwrights”', 'maven', 'La guilde antagoniste de Ricken « le Marteau » Oberon.', 'The antagonist guild of Ricken “the Hammer” Oberon.'),
  T('2026-09-24', 'official', 'Vidéo « Welcome to Warden’s Watch Marketplace »', 'Video “Welcome to Warden’s Watch Marketplace”', 'market'),
  T('2026-10-15', 'official', 'Article « Discover Warden’s Watch »', 'Article “Discover Warden’s Watch”', 'wardens', 'Le premier grand lieu de rencontre, son histoire et ses quartiers.', 'The first social hub, its history and districts.'),
  T('2026-09-08', 'official', 'Feuille de route GW2 : le Panthéon commence en décembre', 'GW2 roadmap: the Hall of Monuments begins in December', 'roadmap', '« Permettre aux joueurs de commencer à gagner des récompenses pour Guild Wars 3. »', '“Allowing players to start earning rewards for Guild Wars 3.”'),
  T('2026-11-25', 'official', 'Le Panthéon étendu ouvrira le 8 décembre', 'The expanded Hall of Monuments opens on December 8', 'homdate', 'Les progrès déjà faits dans GW2 comptent.', 'Progress already made in GW2 counts.'),
  T('2026-11-26', 'press', 'PC Games : premiers succès qualifiants', 'PC Games: first qualifying achievements', 'pcgames', 'Niveau 80, carte, points de succès, armes légendaires, Incursions fractales ; concepts d’armures.', 'Level 80, map, achievement points, legendary weapons, Fractal Incursions; armour concepts.'),
  T('2026-12-08', 'future', 'Ouverture du Panthéon dans Guild Wars 2', 'Hall of Monuments opens in Guild Wars 2', 'homdate', 'Ensemble « Fondamentaux ». Détail dans « Mon héritage ».', '“Fundamentals” set. Details in “My legacy”.'),
  T('2027-02', 'future', 'Panthéon : ensemble « Tyrie centrale » (rapporté)', 'Hall of Monuments: “Central Tyria” set (reported)', 'homdate'),
  T('2026-12-17', 'official', 'Espèce jouable : Vahtis', 'Playable species: Vahti', 'vahti', 'La quatrième espèce dévoilée en vidéo par Aaron Linde et Lexxy Douglass : un peuple nomade né des vaels.', 'The fourth species revealed on video by Aaron Linde and Lexxy Douglass: a nomadic people born of the Vael.'),
  T('2027-09', 'future', 'Première bêta (automne 2027, inscrits à la newsletter)', 'First beta (fall 2027, newsletter subscribers)', 'announce'),
  T('', 'future', 'Date de sortie et prix', 'Release date and price', 'announce', 'Non annoncés.', 'Not announced.'),
];
