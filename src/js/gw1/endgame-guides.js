// v0.42 — Guild Wars 1 : contenu « End game » (zones d'élite et armes d'élite), bilingue.
// Faits vérifiés sur le Guild Wars Wiki (The Fissure of Woe, Guide to The Fissure of Woe, The Underworld,
// Urgoz's Warren, The Deep, Domain of Anguish, Gate of Anguish, Mallyx the Unyielding (quest), gemstones,
// Armbrace of Truth, Spirit of Truth, Deacon of Whispers, Keeper of Whispers, Destroyer weapons, Balthor Coalforge).
// Les noms de quêtes restent en anglais (tels qu'affichés par le wiki) ; illustrations © ArenaNet via le wiki.

const W = 'https://wiki.guildwars.com/images/';
const t = (fr, en) => ({ fr, en });
export const IMG = {
  fow: `${W}7/79/The_Fissure_of_Woe.jpg`, uw: `${W}f/f6/The_Underworld.jpg`, urgozRoom: `${W}6/6d/Urgoz%27s_Warren_walkthrough_room_6.jpg`,
  urgoz: `${W}f/ff/Urgoz.jpg`, kanaxai: `${W}c/cb/Kanaxai.jpg`, dhuum: `${W}d/d9/Dhuum.jpg`, doa: `${W}9/9e/Domain_of_Anguish.jpg`,
  goa: `${W}4/4e/Gate_of_Anguish.jpg`, mallyx: `${W}e/e5/Mallyx_the_Unyielding.jpg`, forgemaster: `${W}e/e2/Eternal_Forgemaster.jpg`,
  slavers: `${W}1/11/Slavers%27_Exile_page.jpg`, plat: `${W}a/ac/Platinum.png`, gold: `${W}1/10/Gold.png`,
  margonite: `${W}f/fc/Margonite_Gemstone.png`, stygian: `${W}b/b4/Stygian_Gemstone.png`, titan: `${W}8/8c/Titan_Gemstone.png`, torment: `${W}d/d1/Torment_Gemstone.png`,
  armbrace: `${W}6/62/Armbrace_of_Truth.png`, coffer: `${W}f/fc/Coffer_of_Whispers.png`, ecto: `${W}9/9b/Glob_of_Ectoplasm.png`, obsidian: `${W}f/f1/Obsidian_Shard.png`,
  amber: `${W}7/76/Amber_Chunk.png`, jadeite: `${W}1/12/Jadeite_Shard.png`,
  scrollFow: `${W}1/16/Passage_Scroll_to_the_Fissure_of_Woe.png`, scrollUw: `${W}3/3e/Passage_Scroll_to_the_Underworld.png`,
  scrollUrgoz: `${W}0/0f/Passage_Scroll_to_Urgoz%27s_Warren.png`, scrollDeep: `${W}3/39/Passage_Scroll_to_the_Deep.png`,
};

const ACCESS_GODS = t(
  'Tous les joueurs du groupe doivent être <b>Ascensionnés</b> (Prophecies) ou <b>Weh no Su</b> (Factions) ; un personnage de Nightfall peut à la place terminer la quête <i>Hunted!</i>. Les héros sont acceptés, pas les mercenaires.',
  'Every player must be <b>Ascended</b> (Prophecies) or <b>Weh no Su</b> (Factions); a Nightfall character may instead complete the quest <i>Hunted!</i>. Heroes are allowed, henchmen are not.');

export const ZONES = [
  // ------------------------------------------------------------------ Fissure du Malheur
  {
    id: 'fow', name: t('Fissure du Malheur', 'The Fissure of Woe'), short: 'FoW', img: IMG.fow, boss: IMG.forgemaster, wiki: 'Guide_to_The_Fissure_of_Woe',
    tag: t('Royaume de Balthazar · zone d’élite « Core »', 'Balthazar’s realm · core elite area'),
    facts: [[t('Groupe', 'Party'), t('8 joueurs / héros', '8 players / heroes')], [t('Durée', 'Duration'), t('≈ 2 h (3–4 h en mode difficile)', '≈ 2 h (3–4 h in hard mode)')], [t('Quêtes', 'Quests'), '11']],
    intro: t(
      'Le royaume de guerre de Balthazar, où ses Éternels combattent l’Armée des ombres de Menzies. C’est le <b>seul endroit où l’on fabrique l’armure d’Obsidienne</b>, et l’une des rares sources d’éclats d’obsidienne et d’armes d’ombre.',
      'Balthazar’s realm of war, where his Eternals fight Menzies’ Shadow Army. It is the <b>only place to craft Obsidian armor</b>, and one of the few sources of Obsidian Shards and Shadow weapons.'),
    access: {
      text: t(
        `${ACCESS_GODS.fr} Payez <b>1 platine</b> au Champion de Balthazar (statue de Balthazar) ou utilisez un <b>Parchemin de passage vers la Fissure du Malheur</b>. Entrée gratuite pendant le bonus hebdomadaire du Panthéon.`,
        `${ACCESS_GODS.en} Pay <b>1 platinum</b> to the Champion of Balthazar (statue of Balthazar) or use a <b>Passage Scroll to the Fissure of Woe</b>. Free entry during the Pantheon weekly bonus.`),
      pins: ['fow', 'chantry', 'zinku', 'embark'], scroll: IMG.scrollFow,
    },
    warn: t('Tout se fait en une seule visite : pas d’autel de résurrection. Si tout le groupe meurt, si un PNJ important tombe ou en cas de déconnexion, la progression est perdue.',
      'Everything happens in one visit: there is no resurrection shrine. A full wipe, the death of a key NPC or a disconnection resets your progress.'),
    steps: [
      { q: 'Tower of Courage', who: 'Rastigan the Eternal', d: t('Détruisez les 5 groupes de l’Armée des ombres autour de la Tour du Courage, puis le Seigneur des ombres à l’intérieur. Ne réveillez pas les Abyssaux trop tôt : Rastigan foncerait et mourrait. Gardez la suite (The Wailing Lord) pour plus tard.', 'Destroy the 5 Shadow Army groups around the Tower of Courage, then the Shadow Lord inside. Don’t pull Abyssals too early or Rastigan charges and dies. Keep the follow-up (The Wailing Lord) for later.') },
      { q: 'The Eternal Forgemaster', who: 'Eternal Weaponsmith', d: t('À l’ouest du Grand champ de bataille, videz le camp des ombres : le Forgeron éternel apparaît. Nettoyez ensuite le Temple de la Guerre et rejoignez le Maître forgeron. Prenez aussi « Army of Darkness » (Kromril) pour plus tard.', 'West of the Great Battle Field, clear the shadow camp: the Eternal Weaponsmith appears. Then clear the Temple of War and meet the Forgemaster. Also take “Army of Darkness” (Kromril) for later.') },
      { q: 'Defend the Temple of War', who: 'Eternal Forgemaster', d: t('Repoussez les 12 groupes de l’Armée des ombres qui attaquent le Temple de la Guerre. Le Maître forgeron doit survivre.', 'Repel the 12 Shadow Army groups attacking the Temple of War. The Forgemaster must survive.') },
      { q: 'Restore the Temple of War', who: 'Eternal Forgemaster', d: t('Détruisez les 5 Graines de corruption dans la Grotte des araignées, au sud. <b>L’armure d’Obsidienne se fabrique alors auprès du Maître forgeron éternel.</b> Ayez les matériaux et l’or sur vous avant d’entrer.', 'Destroy the 5 Seeds of Corruption in the Spider Cave, to the south. <b>Obsidian armor can now be crafted at the Eternal Forgemaster.</b> Bring the materials and gold with you.') },
      { q: 'Khobay the Betrayer', who: 'Eternal Forgemaster', d: t('Au Lac de feu, au sud-est du temple, abattez Lord Khobay et ses gardes traîtres (prime Zaishen).', 'At the Lake of Fire, south-east of the temple, strike down Lord Khobay and his traitorous guards (Zaishen bounty).') },
      { q: 'Tower of Strength', who: 'Eternal Lord Taeres', d: t('Éliminez les 5 patrouilles d’ombres sur le chemin, puis le Seigneur des ombres dans la Tour de la Force.', 'Clear the 5 Shadow Patrols on the way, then the Shadow Lord inside the Tower of Strength.') },
      { q: 'Army of Darkness', who: 'Kromril the Eternal', d: t('Tuez le Prêtre de Menzies dans son camp, à l’est du champ de bataille, et rapportez le texte impie à Kromril.', 'Kill the Priest of Menzies in his camp east of the battlefield and bring the unholy text to Kromril.') },
      { q: 'The Wailing Lord', who: 'Rastigan the Eternal', d: t('Au nord-ouest, dans sa forêt : détruisez les 5 Banshees sans toucher au Seigneur gémissant.', 'In his north-western forest: destroy the 5 forest Banshees without harming the Wailing Lord.') },
      { q: 'A Gift of Griffons', who: 'Wailing Lord', d: t('Escortez les trois griffons de la forêt jusqu’à la Tour du Courage.', 'Escort the three Forest Griffons to the Tower of Courage.') },
      { q: 'Slaves of Menzies', who: 'Miko the Unchained', d: t('Détruisez les 4 Suzerains des ombres (nettoyez la Forêt brûlante avant).', 'Destroy the 4 Shadow Overlords (clear the Burning Forest first).') },
      { q: 'The Hunt', who: 'Nimros the Hunter', d: t('Tuez les 7 Loups d’éclats dispersés dans les grandes zones autour du temple.', 'Kill the 7 Shard Wolves scattered across the main areas around the temple.') },
    ],
    finale: t('Les 11 quêtes faites, retournez à la forge du Temple de la Guerre : le <b>Coffre du Malheur</b> vous attend.', 'With all 11 quests done, go back to the forge in the Temple of War to claim the <b>Chest of Woe</b>.'),
    rewards: [
      { img: IMG.obsidian, text: t('Éclats d’obsidienne (drakes des fournaises, coffres) — indispensables à l’armure d’Obsidienne', 'Obsidian Shards (Furnace Drakes, chests) — needed for Obsidian armor') },
      { img: IMG.ecto, text: t('Armes d’ombre, objets violets des coffres non verrouillés, rares Boules d’ectoplasme', 'Shadow weapons, purple items from unlocked chests, rare Globs of Ectoplasm') },
    ],
    tips: [
      t('Les coffres non verrouillés donnent <b>un</b> objet violet à un membre au hasard : éloignez vos héros avant d’ouvrir.', 'Unlocked chests drop <b>one</b> purple item to a random member: flag your heroes away before opening.'),
      t('Priorisez les trois quêtes du Maître forgeron si vous venez pour l’armure : le reste peut attendre une autre visite.', 'Prioritise the three Forgemaster quests if you came for the armor: the rest can wait for another run.'),
    ],
  },
  // ------------------------------------------------------------------ Outre-monde
  {
    id: 'uw', name: t('Outre-monde', 'The Underworld'), short: 'UW', img: IMG.uw, boss: IMG.dhuum, wiki: 'The_Underworld',
    tag: t('Royaume de Grenth · zone d’élite « Core »', 'Grenth’s realm · core elite area'),
    facts: [[t('Groupe', 'Party'), t('8 joueurs / héros', '8 players / heroes')], [t('Durée', 'Duration'), t('2 à 4 h pour une complétion', '2–4 h for a full clear')], [t('Quêtes', 'Quests'), '10 + Dhuum']],
    intro: t(
      'Le royaume de Grenth, envahi par les serviteurs de Dhuum. Considérée comme <b>la zone la plus difficile du jeu</b> : dix quêtes exigeantes, souvent des escortes où la mort du PNJ renvoie tout le groupe, puis le combat contre Dhuum. C’est aussi <b>la principale source de Boules d’ectoplasme</b>.',
      'Grenth’s realm, overrun by Dhuum’s servants. Regarded as <b>the hardest area in the game</b>: ten demanding quests, often escorts where the NPC’s death sends the whole party out, then the fight against Dhuum. It is also <b>the main source of Globs of Ectoplasm</b>.'),
    access: {
      text: t(
        `${ACCESS_GODS.fr} Payez <b>1 platine</b> à la Voix de Grenth (statue de Grenth : Temple des Âges, Chapelle des secrets, Couloir de Zin Ku, coin sud-est du Col de Lornar) ou utilisez un <b>Parchemin de passage vers l’Outre-monde</b> (aussi à la Plage d’embarquement, sans statue).`,
        `${ACCESS_GODS.en} Pay <b>1 platinum</b> to the Voice of Grenth (statue of Grenth: Temple of the Ages, Chantry of Secrets, Zin Ku Corridor, south-east corner of Lornar’s Pass) or use a <b>Passage Scroll to the Underworld</b> (also at Embark Beach, scroll only).`),
      pins: ['fow', 'chantry', 'zinku', 'lornar', 'embark'], scroll: IMG.scrollUw,
    },
    warn: t('Plusieurs quêtes échouent si le PNJ protégé meurt, ce qui téléporte tout le groupe dehors. Préparez un build d’équipe adapté (tank, soins, dégâts de zone).',
      'Several quests fail if the protected NPC dies, which teleports the whole party out. Bring a suitable team build (tank, healing, area damage).'),
    steps: [
      { q: 'Clear the Chamber', who: 'Lost Soul', d: t('Éliminez les 3 groupes d’Obscurités rampantes de la Chambre, puis les Terrorwebs autour de la statue de Grenth : le Faucheur du Labyrinthe apparaît.', 'Clear the 3 Grasping Darkness groups in the Chamber, then the Terrorwebs around Grenth’s statue: the Reaper of the Labyrinth appears.') },
      { q: 'Restoring Grenth’s Monuments', who: 'Reaper of the Labyrinth', d: t('Rejoignez chaque monument de Grenth pour invoquer son faucheur : <b>indispensable pour faire apparaître les 6 autres faucheurs</b> (et donc leurs quêtes).', 'Reach each of Grenth’s monuments to summon its reaper: <b>required to spawn the other 6 reapers</b> (and their quests).') },
      { q: 'Escort of Souls', who: 'Reaper of the Labyrinth', d: t('Escortez les âmes jusqu’au Maire Alegheri dans la Vallée oubliée ; des Spectres lame-esprit surgissent en chemin. Dégagez la route avant de lancer la quête.', 'Escort the souls to Mayor Alegheri in the Forgotten Vale; Mindblade Spectres pop along the way. Clear the route before starting.') },
      { q: 'Unwanted Guests', who: 'Reaper of the Labyrinth', d: t('Nettoyez le Labyrinthe des 6 groupes de Dryders envahisseurs (Gardiens des âmes).', 'Clear the Labyrinth of the 6 invading Dryder groups (Keepers of Souls).') },
      { q: 'Wrathful Spirits', who: 'Reaper of the Forgotten Vale', d: t('Vallée oubliée : éliminez les Esprits courroucés avant qu’ils ne tuent tous les villageois.', 'Forgotten Vale: eliminate the Wrathful Spirits before they destroy all the villagers.') },
      { q: 'Servants of Grenth', who: 'Reaper of the Ice Wastes', d: t('Étendues glacées : défendez le Roi Frozenwind pendant qu’il invoque des Élémentaires de glace, et protégez le faucheur.', 'Ice Wastes: defend King Frozenwind while he summons Ice Elementals, and protect the reaper.') },
      { q: 'Imprisoned Spirits', who: 'Reaper of the Bone Pits', d: t('Fosses d’os : protégez les esprits libérés pendant leur fuite puis leur trajet jusqu’au faucheur.', 'Bone Pits: protect the released spirits as they escape and travel to the reaper.') },
      { q: 'The Four Horsemen', who: 'Reaper of the Chaos Planes', d: t('Plans du chaos : détruisez les quatre Cavaliers (Madruk, Thul Za, Ghozer et Kazhad Dhuum) qui marchent sur le faucheur.', 'Chaos Planes: destroy the four Horsemen (Madruk, Thul Za, Ghozer and Kazhad Dhuum) marching on the reaper.') },
      { q: 'Demon Assassin', who: 'Reaper of the Twin Serpent Mountains', d: t('Monts des Serpents jumeaux : détruisez le Tueur de faucheurs avant qu’il n’atteigne le sommet.', 'Twin Serpent Mountains: destroy the Reaper Slayer before it reaches the mountain top.') },
      { q: 'Terrorweb Queen', who: 'Reaper of the Spawning Pools', d: t('Bassins de ponte : tuez la Reine Terrorweb, escortée de quatre Gardiens d’obsidienne dans un étroit passage.', 'Spawning Pools: kill the Terrorweb Queen, guarded by four Obsidian Guardians in a narrow passage.') },
      { q: 'The Nightman Cometh', who: 'King Frozenwind', d: t('Les 10 quêtes faites, le Roi Frozenwind propose le combat final contre <b>Dhuum</b>, dieu déchu de la mort. Tout le groupe entre dans le Hall du Jugement, puis protège les faucheurs qui canalisent le « Repos de Dhuum ». Long combat : gardez vos consommables pour lui.', 'With all 10 quests done, King Frozenwind offers the final fight against <b>Dhuum</b>, the fallen god of death. The whole party enters the Hall of Judgment, then protects the reapers channelling “Dhuum’s Rest”. A long fight: save your consumables for it.') },
    ],
    finale: t('Dhuum vaincu, retournez au Hall du Jugement pour réclamer la récompense de Grenth.', 'With Dhuum defeated, return to the Hall of Judgement to claim Grenth’s reward.'),
    rewards: [
      { img: IMG.ecto, text: t('Boules d’ectoplasme : la monnaie de référence du commerce entre joueurs et un composant de l’armure d’Obsidienne', 'Globs of Ectoplasm: the reference currency of player trading and an Obsidian armor component') },
    ],
    tips: [
      t('Faites toujours « Restoring Grenth’s Monuments » en premier après la Chambre : sans elle, les autres faucheurs n’apparaissent pas.', 'Always do “Restoring Grenth’s Monuments” first after the Chamber: without it the other reapers never spawn.'),
      t('Les Aatxes à lames et les Obscurités rampantes frappent fort : tirez les groupes un par un.', 'Bladed Aatxes and Grasping Darkness hit hard: pull groups one at a time.'),
    ],
  },
  // ------------------------------------------------------------------ Terrier d'Urgoz
  {
    id: 'urgoz', name: t('Terrier d’Urgoz', 'Urgoz’s Warren'), short: 'Urgoz', img: IMG.urgozRoom, boss: IMG.urgoz, wiki: 'Urgoz%27s_Warren',
    tag: t('Mission d’élite de Factions · côté Kurzick', 'Factions elite mission · Kurzick side'),
    facts: [[t('Groupe', 'Party'), t('jusqu’à 12', 'up to 12')], [t('Durée', 'Duration'), t('30 min (rodé) à 2 h', '30 min (experienced) to 2 h')], [t('Sections', 'Sections'), '11']],
    intro: t(
      'Un dédale souterrain de la forêt d’Echovald. Des <b>Écorces tordues</b> créent des effets d’environnement ; chaque salle est fermée par une grille qui s’ouvre en tuant un <b>Serpent gardien</b>. Au bout : Urgoz et ses deux Grands serpents.',
      'An underground maze below the Echovald Forest. <b>Twisted Barks</b> create environmental effects; each room is closed by a gate that opens when a <b>Guardian Serpent</b> dies. At the end: Urgoz and his two Greater Serpents.'),
    access: {
      text: t(
        'Parlez à <b>Vash</b> dans la Maison zu Heltzer si votre alliance contrôle la ville (sinon, faites-vous « ferry » par un membre de l’alliance), ou utilisez un <b>Parchemin de passage vers le Terrier d’Urgoz</b>. Pendant le bonus hebdomadaire « Factions Elite », Vash est aussi au Centre de Kaineng, ouvert à tous.',
        'Talk to <b>Vash</b> in House zu Heltzer if your alliance controls the town (otherwise get ferried by an alliance member), or use a <b>Passage Scroll to Urgoz’s Warren</b>. During the Factions Elite weekly bonus Vash also stands in Kaineng Center, open to everyone.'),
      pins: ['vash'], scroll: IMG.scrollUrgoz,
    },
    warn: t('Effets des Écorces tordues (à portée) : Faiblesse, −15 de régénération de santé, Épuisement à chaque sort, −4 de régénération d’énergie. Tuez-les en priorité ou combattez hors de leur portée.',
      'Twisted Bark effects (in range): Weakness, −15 health degeneration, Overcast on every spell, −4 energy degeneration. Kill them first or fight outside their range.'),
    steps: [
      { q: t('Section 1 · Faiblesse', 'Section 1 · Weakness'), d: t('Des Vampires sauteurs et Voleurs de pensées surgissent au départ (sorts suicides qui vident santé ou énergie) : reculez dans la grande salle et tuez-les à distance. Tirez ensuite les Dragueurs hors de la zone de Faiblesse.', 'Hopping Vampires and Thought Stealers pop at the start (suicide spells draining health or energy): back into the large room and kill them at range. Then pull the Dredge out of the Weakness zone.') },
      { q: t('Sections 2 à 7', 'Sections 2 to 7'), d: t('Alternez dégénérations de santé et d’énergie et Épuisement : un puller attire les groupes vers l’équipe restée hors de portée des Écorces. Tuez le Serpent gardien de chaque salle pour ouvrir la grille.', 'Health and energy degeneration and Exhaustion alternate: a puller brings groups back to the team waiting outside the Barks’ range. Kill each room’s Guardian Serpent to open the gate.') },
      { q: t('Sections 8 à 10', 'Sections 8 to 10'), d: t('Effets combinés (Épuisement + Faiblesse) en section 8 : c’est la salle la plus dangereuse. Avancez lentement, groupe par groupe.', 'Combined effects (Exhaustion + Weakness) in section 8: the most dangerous room. Move slowly, one group at a time.') },
      { q: t('Section 11 · Urgoz', 'Section 11 · Urgoz'), d: t('Urgoz, au centre, lie ses cibles de très loin (Forest’s Binding). En approchant, des <b>Excroissances explosives</b> apparaissent et explosent au bout de quelques secondes (300 dégâts) : ne restez jamais immobile, tuez-les, et tournez autour de la salle.', 'Urgoz, in the centre, binds targets from very far away (Forest’s Binding). Near him, <b>Explosive Growths</b> spawn and burst after a few seconds (300 damage): never stand still, kill them and keep circling the room.') },
    ],
    finale: t('Urgoz vaincu, son coffre apparaît. La faction Kurzick récompense aussi chaque ennemi (5 000 pour Urgoz, 10 000 en difficile).', 'Once Urgoz dies his chest appears. Each kill also grants Kurzick faction (5,000 for Urgoz, 10,000 in hard mode).'),
    rewards: [
      { img: IMG.amber, text: t('Coffre d’Urgoz : 3 Morceaux d’ambre (6 en difficile), 1 Pierre d’invocation mystique, 1 objet rare (2 en difficile), dont les arcs uniques d’Urgoz', 'Urgoz’s Chest: 3 Amber Chunks (6 in hard mode), 1 Mystical Summoning Stone, 1 rare item (2 in hard mode), including Urgoz’s unique bows') },
      { img: IMG.scrollUrgoz, text: t('En mode difficile : un Parchemin de passage pour revenir', 'Hard mode: a Passage Scroll to come back') },
    ],
    tips: [t('Apparences rares partagées avec l’Abîme : dagues cérémonielles, hache à crête de dragon, armes du Zodiaque…', 'Rare skins shared with the Deep: Ceremonial Daggers, Dragoncrest Axe, Zodiac weapons…')],
  },
  // ------------------------------------------------------------------ L'Abîme
  {
    id: 'deep', name: t('L’Abîme', 'The Deep'), short: t('Abîme', 'Deep'), img: IMG.kanaxai, boss: IMG.kanaxai, wiki: 'The_Deep',
    tag: t('Mission d’élite de Factions · côté Luxon', 'Factions elite mission · Luxon side'),
    facts: [[t('Groupe', 'Party'), t('jusqu’à 12', 'up to 12')], [t('Durée', 'Duration'), t('1 à 2 h', '1–2 h')], [t('Salles', 'Rooms'), '13']],
    intro: t(
      'Sous la Mer de Jade, le repaire de Kanaxai. Chaque salle impose un <b>Aspect</b> (dégénération, sorts interdits, enchantements interdits, téléportation…) qui dure tant que l’Aspect de Kanaxai de la salle est en vie. Les <b>renversements</b> sont indispensables.',
      'Below the Jade Sea lies Kanaxai’s lair. Each room applies an <b>Aspect</b> (degeneration, no spells, no enchantments, teleports…) that lasts while that room’s Aspect of Kanaxai lives. <b>Knockdowns</b> are mandatory.'),
    access: {
      text: t(
        'Parlez à <b>Eurayle</b> à Cavalon si votre alliance contrôle la ville (sinon « ferry » par un membre), ou utilisez un <b>Parchemin de passage vers l’Abîme</b> (à Cavalon ou à la Plage d’embarquement). Pendant le bonus « Factions Elite », Eurayle est aussi au Centre de Kaineng.',
        'Talk to <b>Eurayle</b> in Cavalon if your alliance controls the town (otherwise get ferried), or use a <b>Passage Scroll to the Deep</b> (in Cavalon or Embark Beach). During the Factions Elite bonus Eurayle also stands in Kaineng Center.'),
      pins: ['eurayle', 'embark'], scroll: IMG.scrollDeep,
    },
    warn: t('Salle 0 : le groupe doit se séparer en <b>4 équipes de 3</b>, chacune passant par un portail différent. Décidez des équipes avant d’entrer (idéalement un renversement par équipe).',
      'Room 0: the party must split into <b>4 teams of 3</b>, each taking a different portal. Decide teams before entering (ideally one knockdown per team).'),
    steps: [
      { q: t('Salle 0 · Épuisement', 'Room 0 · Overcast'), d: t('Ne traînez pas : l’Épuisement s’accumule. Chaque trio prend son portail dès qu’il s’active (de droite à gauche).', 'Don’t linger: Overcast stacks up. Each trio takes its portal as soon as it opens (right to left).') },
      { q: t('Salles 1 à 11', 'Rooms 1 to 11'), d: t('Dégénération, ralentissement, perte d’énergie, sorts interdits, enchantements interdits, téléportation et renversement, dégâts en mouvement… Méthode classique : un tank tire les ennemis vers un « mur » (tanks, esprits, serviteurs). Tuer l’Aspect de la salle supprime son effet.', 'Degeneration, slow, energy loss, no spells, no enchantments, teleport and knockdown, damage while moving… Classic method: a tank pulls foes into a “wall” (tanks, spirits, minions). Killing the room’s Aspect removes its effect.') },
      { q: t('Salle 12 · Kanaxai', 'Room 12 · Kanaxai'), d: t('−8 de dégénération permanente : soins de groupe obligatoires. Retirez <b>Nightmare Refuge</b> (sinon il se soigne de 1 000). Kanaxai cesse de subir des dégâts à 80, 60, 40 et 20 % : il faut le <b>renverser</b> pour reprendre, ce qui fait apparaître 12 cauchemars.', 'Permanent −8 degeneration: party healing is required. Remove <b>Nightmare Refuge</b> (or he heals 1,000). Kanaxai stops taking damage at 80, 60, 40 and 20%: <b>knock him down</b> to resume, which spawns 12 nightmares.') },
    ],
    finale: t('Kanaxai vaincu, son coffre apparaît. La faction Luxon récompense chaque ennemi (5 000 pour Kanaxai, 10 000 en difficile).', 'Once Kanaxai dies his chest appears. Each kill grants Luxon faction (5,000 for Kanaxai, 10,000 in hard mode).'),
    rewards: [
      { img: IMG.jadeite, text: t('Coffre de Kanaxai : 3 Éclats de jadéite (6 en difficile), 1 Pierre d’invocation démoniaque, 1 objet rare (2 en difficile), dont les armes uniques de Kanaxai', 'Kanaxai’s Chest: 3 Jadeite Shards (6 in hard mode), 1 Demonic Summoning Stone, 1 rare item (2 in hard mode), including Kanaxai’s unique weapons') },
      { img: IMG.scrollDeep, text: t('En mode difficile : un Parchemin de passage pour revenir', 'Hard mode: a Passage Scroll to come back') },
    ],
    tips: [t('« You Move Like a Dwarf! » (cri PvE, toutes professions) est un renversement instantané très pratique ici. Revealed Enchantment retire Nightmare Refuge.', '“You Move Like a Dwarf!” (PvE shout, all professions) is a handy instant knockdown here. Revealed Enchantment removes Nightmare Refuge.')],
  },
  // ------------------------------------------------------------------ Domaine de l'angoisse
  {
    id: 'doa', name: t('Domaine de l’angoisse', 'Domain of Anguish'), short: 'DoA', img: IMG.doa, boss: IMG.mallyx, wiki: 'Domain_of_Anguish',
    tag: t('Zone d’élite de Nightfall · Royaume du Tourment', 'Nightfall elite area · Realm of Torment'),
    facts: [[t('Groupe', 'Party'), t('8 joueurs / héros', '8 players / heroes')], [t('Zones', 'Areas'), '4 + Citadelle'], [t('Récompense clé', 'Key reward'), t('Gemmes → armes tourmentées', 'Gems → Tormented weapons')]],
    intro: t(
      'Quatre zones — la Fonderie des créations ratées, la Cité de Torc’qua, le Voile stygien et les Ténèbres de Cœur-de-Corbeau — puis la Citadelle d’ébène de Mallyx. C’est le <b>seul endroit où l’on obtient les gemmes de l’angoisse</b>, donc les armes tourmentées.',
      'Four areas — the Foundry of Failed Creations, the City of Torc’qua, the Stygian Veil and Ravenheart Gloom — then Mallyx’s Ebony Citadel. It is the <b>only place to get Anguish gemstones</b>, hence Tormented weapons.'),
    access: {
      text: t(
        'Terminez la campagne <b>Nightfall</b> (mission Abaddon’s Gate). À la Chapelle des secrets, parlez au Gardien des murmures pour entrer dans l’enclos, faites <b>/kneel</b> devant la statue de la Déesse de la Vérité et parlez au Voyant de la Vérité : vous arrivez à la <b>Porte de l’angoisse</b>, ensuite accessible depuis la carte. Héros acceptés, pas de mercenaires.',
        'Finish the <b>Nightfall</b> campaign (Abaddon’s Gate mission). In the Chantry of Secrets, talk to the Guardian of Whispers to enter the gated area, <b>/kneel</b> before the statue of the Goddess of Truth and talk to the Seer of Truth: you reach the <b>Gate of Anguish</b>, then available from the map. Heroes allowed, no henchmen.'),
      pins: ['chantry', 'goa'],
    },
    warn: t('Les ennemis y sont parmi les plus dangereux du jeu : un groupe non préparé est balayé en quelques secondes. Les zones se déverrouillent l’une après l’autre (sens antihoraire) ; une zone faite reste ouverte.',
      'Foes are among the deadliest in the game: an unprepared party is wiped in seconds. Areas unlock one after another (counter-clockwise); a completed area stays open.'),
    steps: [
      { q: 'Mallyx the Unyielding', who: 'High Priest Zhellix', d: t('Prenez la quête à la Porte de l’angoisse. Elle demande de vaincre les quatre Seigneurs de l’angoisse, dans l’ordre de votre choix.', 'Take the quest at the Gate of Anguish. It asks you to defeat the four Lords of Anguish, in any order.') },
      { q: t('Fonderie des créations ratées → The Fury', 'Foundry of Failed Creations → The Fury'), d: t('Vagues de Titans (Anguish, Despair, Dementia, Fury, Misery, Rage) puis The Fury. Coffre des Titans : <b>gemmes de Titan</b>.', 'Waves of Titans (Anguish, Despair, Dementia, Fury, Misery, Rage), then The Fury. Titan Chest: <b>Titan gemstones</b>.'), gem: 'titan' },
      { q: t('Cité de Torc’qua → Lord Jadoth', 'City of Torc’qua → Lord Jadoth'), d: t('Quatre vagues de Margonites (dont les boss Shaunur le Divin et Turep) devant la porte du Voile stygien, puis Lord Jadoth. Tirez depuis l’intérieur des murs. Coffre de Torc’qua : <b>gemmes margonites</b>.', 'Four waves of Margonites (including bosses Shaunur the Divine and Turep) at the Stygian Veil gate, then Lord Jadoth. Pull from inside the walls. Torc’qua Chest: <b>Margonite gemstones</b>.'), gem: 'margonite' },
      { q: t('Voile stygien → Dreadspawn Maw', 'Stygian Veil → Dreadspawn Maw'), d: t('Stygiens (Seigneurs, Sous-seigneurs, Horreurs…) puis la Gueule du Fléau. Coffre stygien : <b>gemmes stygiennes</b>.', 'Stygians (Lords, Underlords, Horrors…) then the Dreadspawn Maw. Stygian Chest: <b>Stygian gemstones</b>.'), gem: 'stygian' },
      { q: t('Ténèbres de Cœur-de-Corbeau → The Greater Darkness', 'Ravenheart Gloom → The Greater Darkness'), d: t('Tourmenteurs et créatures des Ténèbres, puis la Grande Ténèbre. Coffre de Cœur-de-Corbeau : <b>gemmes de tourment</b>.', 'Tormentors and creatures of Darkness, then The Greater Darkness. Ravenheart Chest: <b>Torment gemstones</b>.'), gem: 'torment' },
      { q: t('Citadelle d’ébène → Mallyx', 'Ebony Citadel → Mallyx'), d: t('Rapportez vos victoires au Grand prêtre Zhellix, qui lance l’assaut de la Citadelle d’ébène. Vaincre Mallyx l’Inflexible termine la quête (4 gemmes, une de chaque, en récompense).', 'Report to High Priest Zhellix, who launches the assault on the Ebony Citadel. Defeating Mallyx the Unyielding completes the quest (4 gemstones, one of each, as reward).') },
    ],
    finale: t('Chaque Seigneur vaincu fait apparaître un coffre avec 1 à 8 gemmes par joueur, selon le nombre de Seigneurs déjà tués pendant la visite et le mode (normal ou difficile) : enchaîner les zones rapporte plus.', 'Each Lord spawns a chest with 1 to 8 gemstones per player, depending on how many Lords were already killed during the visit and the mode (normal or hard): chaining areas pays more.'),
    gems: [
      { id: 'titan', img: IMG.titan, name: t('Gemme de Titan', 'Titan Gemstone'), where: t('Fonderie des créations ratées : Titans, The Fury (Coffre des Titans)', 'Foundry of Failed Creations: Titans, The Fury (Titan Chest)') },
      { id: 'margonite', img: IMG.margonite, name: t('Gemme margonite', 'Margonite Gemstone'), where: t('Cité de Torc’qua (et Fonderie) : Margonites Anur, Lord Jadoth (Coffre de Torc’qua)', 'City of Torc’qua (and Foundry): Margonite Anurs, Lord Jadoth (Torc’qua Chest)') },
      { id: 'stygian', img: IMG.stygian, name: t('Gemme stygienne', 'Stygian Gemstone'), where: t('Voile stygien : Stygiens, Dreadspawn Maw (Coffre stygien)', 'Stygian Veil: Stygians, Dreadspawn Maw (Stygian Chest)') },
      { id: 'torment', img: IMG.torment, name: t('Gemme de tourment', 'Torment Gemstone'), where: t('Ténèbres de Cœur-de-Corbeau : Tourmenteurs, The Greater Darkness (Coffre de Cœur-de-Corbeau)', 'Ravenheart Gloom: Tormentors, The Greater Darkness (Ravenheart Chest)') },
    ],
    trades: [
      { give: t('1 gemme de chaque type (4)', '1 of each gemstone (4)'), get: t('Coffret des murmures (récompense aléatoire)', 'Coffer of Whispers (random reward)'), img: IMG.coffer, npc: t('Gardien des murmures — Porte de l’angoisse', 'Keeper of Whispers — Gate of Anguish') },
      { give: t('15 gemmes de chaque type (60)', '15 of each gemstone (60)'), get: t('Brassard de vérité', 'Armbrace of Truth'), img: IMG.armbrace, npc: t('Esprit de vérité — il apparaît à côté de chaque coffre du Domaine', 'Spirit of Truth — appears next to each Domain chest') },
      { give: t('1 Brassard de vérité', '1 Armbrace of Truth'), get: t('1 arme tourmentée au choix', '1 Tormented weapon of your choice'), img: IMG.armbrace, npc: t('Diacre des murmures — Porte de l’angoisse', 'Deacon of Whispers — Gate of Anguish'), wpn: 'tormented' },
    ],
    rewards: [
      { img: IMG.armbrace, text: t('Brassards de vérité : armes tourmentées, et monnaie d’échange de grande valeur entre joueurs', 'Armbraces of Truth: Tormented weapons, and a high-value trading currency') },
      { img: IMG.coffer, text: t('Armes uniques des zones (Stygiennes, Nihil, Menzies…) et armure de héros primitive', 'Unique area weapons (Stygian, Nihil, Menzies…) and primeval hero armor') },
    ],
    tips: [t('Les primes Zaishen du Domaine (Lord Jadoth, The Greater Darkness, The Black Beast of Arrgh…) donnent une raison de plus d’y retourner.', 'Zaishen bounties in the Domain (Lord Jadoth, The Greater Darkness, The Black Beast of Arrgh…) are another reason to come back.')],
  },
];

// ------------------------------------------------------------------ armes d'élite
const D = (f) => `${W}${f}`;
export const WEAPONS = [
  {
    id: 'destroyer', name: t('Armes du Destructeur', 'Destroyer weapons'), camp: 'Eye of the North', pin: 'balthor', img: IMG.slavers,
    how: t(
      'Fabriquées par <b>Balthor Coalforge</b>, forgeron norn installé au niveau 1 de l’<b>Exil des esclavagistes</b> (Profondeurs de Tyrie). Arme exigence 9, statistiques maximales, affichable dans le monument « Valeur » du Panthéon des Héros. Ne se revend pas et ne se récupère pas.',
      'Crafted by <b>Balthor Coalforge</b>, a Norn weaponsmith on level 1 of <b>Slavers’ Exile</b> (Depths of Tyria). Requirement 9, max stats, can be displayed in the Hall of Monuments “Valor” monument. Cannot be sold or salvaged.'),
    cost: { plat: 5, mats: [[250, 'Granite Slab'], [100, 'Iron Ingot'], [10, 'Onyx Gemstone'], [10, 'Diamond']] },
    mods: t('Armes martiales : inscription « Strength and Honor » (+15 % de dégâts si santé > 50 %). Boucliers : poignée de Fortitude. Sceptres : bandelette de Mémoire. Focus : cœur de Fortitude. Bâtons : inscription « Hale and Hearty ». Les améliorations sont remplaçables.',
      'Martial weapons: “Strength and Honor” inscription (+15% damage while health > 50%). Shields: Shield Handle of Fortitude. Scepters: Wand Wrapping of Memory. Foci: Focus Core of Fortitude. Staves: “Hale and Hearty”. Upgrades are replaceable.'),
    items: [
      [t('Hache', 'Axe'), D('e/e2/Destroyer_Axe_1.jpg')], [t('Marteau', 'Maul'), D('2/2d/Destroyer_Maul_1.jpg')], [t('Épée', 'Sword'), D('b/b0/Destroyer_Sword_1.jpg')],
      [t('Dagues', 'Daggers'), D('e/ea/Destroyer_Daggers_1.jpg')], [t('Faux', 'Scythe'), D('7/77/Destroyer_Scythe_1.jpg')], [t('Lance', 'Spear'), D('d/d3/Destroyer_Spear_1.jpg')],
      [t('Bouclier (4 attributs)', 'Shield (4 attributes)'), D('1/1a/Destroyer_Shield_1.jpg')], [t('Arc (5 types)', 'Bow (5 types)'), D('1/19/Destroyer_Bow.jpg')],
      [t('Sceptre (tous attributs)', 'Scepter (all attributes)'), D('b/b3/Destroyer_Scepter_1.jpg')], [t('Focus (tous attributs)', 'Focus (all attributes)'), D('3/3e/Destroyer_Focus_1.jpg')],
      [t('Bâton (tous attributs)', 'Staff (all attributes)'), D('d/d3/Destroyer_Staff_1.jpg')],
    ],
  },
  {
    id: 'tormented', name: t('Armes tourmentées', 'Tormented weapons'), camp: 'Nightfall', pin: 'goa', img: IMG.goa,
    how: t(
      'Échangées contre <b>1 Brassard de vérité</b> auprès du <b>Diacre des murmures</b>, à la Porte de l’angoisse. Le brassard s’obtient contre 15 gemmes de chacun des 4 types (60) auprès d’un Esprit de vérité dans le Domaine de l’angoisse, ou aléatoirement dans un Coffret des murmures. Également possible via un cadeau de la Rêverie du voyageur (événement). Affichables dans le monument « Valeur ».',
      'Traded for <b>1 Armbrace of Truth</b> at the <b>Deacon of Whispers</b>, Gate of Anguish. An armbrace costs 15 of each of the 4 gemstones (60) at a Spirit of Truth in the Domain of Anguish, or drops at random from a Coffer of Whispers. Also available from a Wayfarer’s Reverie gift (event). Displayable in the “Valor” monument.'),
    cost: { armbrace: 1, gems: 15 },
    mods: t('Armes martiales (y compris les 5 types d’arcs) : inscription « Strength and Honor » parfaite ; les dagues infligent des dégâts tranchants. Boucliers : poignée de Fortitude + emplacement d’inscription libre. Focus : cœur de Fortitude + inscription libre. Sceptres : bandelette de Mémoire + inscription libre. Bâtons : « Hale and Hearty ».',
      'Martial weapons (including all 5 bow types): perfect “Strength and Honor” inscription; daggers deal slashing damage. Shields: Shield Handle of Fortitude + empty inscription slot. Foci: Focus Core of Fortitude + empty inscription. Scepters: Wand Wrapping of Memory + empty inscription. Staves: “Hale and Hearty”.'),
    items: [
      [t('Hache', 'Axe'), D('2/28/Tormented_Axe.jpg')], [t('Marteau', 'Maul'), D('0/06/Tormented_Maul.jpg')], [t('Épée', 'Sword'), D('f/fb/Tormented_Sword.jpg')],
      [t('Dagues', 'Daggers'), D('7/70/Tormented_Daggers.jpg')], [t('Faux', 'Scythe'), D('9/9e/Tormented_Scythe.jpg')], [t('Lance', 'Spear'), D('d/d1/Tormented_Spear.jpg')],
      [t('Bouclier', 'Shield'), D('0/0c/Tormented_Shield.jpg')], [t('Arc (5 types)', 'Bow (5 types)'), D('f/f9/Tormented_Longbow.jpg')],
      [t('Sceptre', 'Scepter'), D('3/34/Tormented_Scepter.jpg')], [t('Focus', 'Focus'), D('8/8c/Tormented_Focus.jpg')], [t('Bâton', 'Staff'), D('7/7b/Tormented_Staff.png')],
    ],
  },
];

// Noms français des lieux utilisés par les épingles de la carte
export const PLACE_FR = {
  'The Granite Citadel': 'Citadelle de granit', "Marhan's Grotto": 'Grotte de Marhan', 'Vasburg Armory': 'Armurerie de Vasburg', 'Leviathan Pits': 'Fosses du Léviathan',
  'Divine Path': 'Chemin divin', 'Command Post': 'Poste de commandement', 'The Kodash Bazaar': 'Bazar de Kodash', 'Bone Palace': 'Palais d’os',
  'Throne of Secrets': 'Trône des secrets', 'Rata Sum': 'Rata Sum', 'Eye of the North': 'Œil du Nord', "Gunnar's Hold": 'Fort de Gunnar',
  'Central Transfer Chamber': 'Chambre de transfert centrale', "Slavers' Exile": 'Exil des esclavagistes', 'Gate of Anguish': 'Porte de l’angoisse',
  'Temple of the Ages': 'Temple des Âges', 'Chantry of Secrets': 'Chapelle des secrets', 'Zin Ku Corridor': 'Couloir de Zin Ku', 'Embark Beach': 'Plage d’embarquement',
  'House zu Heltzer': 'Maison zu Heltzer', Cavalon: 'Cavalon', "Lornar's Pass": 'Col de Lornar', 'Fissure of Woe': 'Fissure du Malheur',
};
