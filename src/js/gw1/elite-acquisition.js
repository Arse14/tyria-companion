// v0.48 — Grimoire GW1 : mode d'obtention des compétences d'élite absentes de la liste des boss (assets/gw1/bosses.json).
// Relevé sur le Guild Wars Wiki (section « Acquisition » de chaque compétence + pages des quêtes, 30/09/2026) :
//  - boss qui n'apparaissent que dans des zones sans position connue ou pendant une quête ;
//  - bénédictions norn : récompenses de quêtes (pas de capture) ;
//  - compétences d'élite « JcE uniquement » (Time Ward, Soul Taker…) : capture seulement si un membre du groupe porte une
//    Preuve de triomphe — les tomes d'élite ne fonctionnent pas.
// Chaque lieu est un nom de map.json (zone ou lieu) : la carte y pose un repère ; approx = position estimée.

const t = (fr, en) => ({ fr, en });
const Q = {
  thenNow: { name: 'Then and Now, Here and There', giver: 'Gwen', at: 'Hall of Monuments', c: 1, camp: 'Eye of the North' },
  badFortune: { name: 'Bad Fortune', giver: 'Imperial Captain Shi Wang', at: 'Gate of Fear', c: 5, camp: 'Nightfall' },
  tradingBlows: { name: 'Trading Blows', giver: 'Guardsman Qao Lin', at: 'Kaineng Center', c: 2, camp: 'Winds of Change' },
  cleansingZen: { name: 'Cleansing Zen Daijun', giver: 'Initiate Tsuriai', at: 'Seitung Harbor', c: 2, camp: 'Winds of Change' },
  battleLA: { name: 'The Battle for Lion\'s Arch', giver: 'Princess Salma', at: 'Lion\'s Arch', c: 1, camp: 'War in Kryta', approx: true },
};
const PROOF = t(
  'Il faut qu’un membre du groupe porte une Preuve de triomphe (échangée contre 5 Preuves de légende auprès de l’Armurier de l’anniversaire, à la Plage d’embarquement, pendant la fête d’anniversaire ; elle n’est pas consommée). Compétence JcE uniquement : les tomes d’élite ne l’apprennent pas.',
  'A party member must carry a Proof of Triumph (5 Proofs of Legend at the Ancient Anniversary Weaponsmith, Embark Beach, during the Anniversary Celebration; it is not consumed). PvE-only skill: elite tomes cannot teach it.');
const boss = (name, place, c, extra = {}) => ({ kind: 'boss', name, place, c, ...extra });
const quest = (name, giver, at, c, extra = {}) => ({ kind: 'quest', name, giver, at, c, ...extra });

export const ELITE_ACQ = {
  364: [boss("Balthazaar's Cursed", 'Perdition Rock', 1), boss('Dahgar, the Eye of Flame', 'Old Ascalon', 1, { quest: Q.thenNow }),
    boss('Jacqui The Reaver', 'Gyala Hatchery', 2), boss('Merki The Reaver', 'Unwaking Waters', 2), boss('Sunreach Warmaker', 'Morostav Trail', 2),
    boss('Shak-Jarin the Justicebringer', 'Vehjin Mines', 3)],
  365: [boss('Jono Yawpyawl', 'Talus Chute', 1, { also: 'Spearhead Peak' }), boss('Sakalo Yawpyawl', "Witman's Folly", 1)],
  409: [boss('Thul Boulderrain', 'Snake Dance', 1)],
  570: [boss('Chimor the Lightblooded', 'Nightfallen Jahai', 5)],
  933: [boss('Mina Shatter Storm', 'Vizunah Square (Local Quarter)', 2, { area: 'The Undercity', approx: true })],
  953: [boss('Vision of Despair', 'Domain of Pain', 5), boss('Demonic Fortune Teller', 'Domain of Fear', 5, { quest: Q.badFortune })],
  1339: [boss('Wieshur the Inspiring', 'Domain of Secrets', 5), boss('Silver Vaettir', 'Drakkar Lake', 1, { note: t('N’apparaît que dans certaines conditions.', 'Only spawns under specific circumstances.') })],
  1346: [boss('Shepherd of Dementia', 'Nightfallen Jahai', 5)],
  1373: [boss('Joknang Earthturner', 'Bahdok Caverns', 3)],
  1394: [boss('Bringer of Deceit', 'Domain of Pain', 5)],
  1479: [boss('Shakahm the Summoner', 'Domain of Secrets', 5)],
  1553: [boss('Initiate Shen Wojong', 'Mourning Veil Falls', 2, { quest: Q.tradingBlows }), boss('Oath of Profanity', 'Nightfallen Jahai', 5)],
  1587: [boss('Shakor Firespear', 'Dasha Vestibule', 3, { also: 'The Hidden City of Ahdashim' })],
  1599: [boss('Churkeh the Defiant', 'The Alkali Pan', 3)],
  1643: [boss('Faveo Aggredior', 'Nightfallen Jahai', 5)],
  1688: [boss('Flame of Fervor', 'Domain of Fear', 5), boss('Diseased Zunraa', 'Zen Daijun', 2, { quest: Q.cleansingZen })],
  1724: [boss('Confessor Isaiah', "Lion's Arch", 1, { quest: Q.battleLA, area: 'The Battle for Lion\'s Arch' }),
    boss('Bansheh, Gatherer of Branches', 'Resplendent Makuun', 3, { note: t('Peut ne pas apparaître.', 'May not spawn.') })],
  1744: [boss('Hautoh the Pilferer', 'Domain of Secrets', 5)],
  1750: [boss('Consort of Ruin', 'Depths of Madness', 5)],
  1769: [boss('Wandalz the Angry', 'Bahdok Caverns', 3)],
  // Bénédictions norn : récompenses de quêtes de Hogni Truthseeker (Lac Drakkar)
  2374: [quest("A Hunter's Pride", 'Hogni Truthseeker', 'Drakkar Lake', 1, { where: 'Jaga Moraine', after: 'Blood Washes Blood',
    how: t('Au Moraine de Jaga, portez la branche de miel jusqu’aux chasseurs : l’ours polaire les fait fuir (5). Récompense : la compétence.', 'In Jaga Moraine, carry the honey branch to the hunters: the polar bear drives them away (5). Reward: the skill.') })],
  2379: [quest('Leader of the Pack', 'Hogni Truthseeker', 'Drakkar Lake', 1, { where: 'Bjora Marches', after: 'Curse of the Nornbear',
    how: t('Dans les Marches de Bjora, ralliez les 6 loups de la toundra puis repoussez l’assaut des Destructeurs au sud. Récompense : la compétence.', 'In Bjora Marches, rally the 6 tundra wolves, then defeat the Destroyer onslaught to the south. Reward: the skill.') })],
  2384: [quest('Shadows in the Night', 'Hogni Truthseeker', 'Drakkar Lake', 1, { where: "Raven's Point", after: 'A Gate Too Far',
    how: t('Depuis Olafstead, rejoignez le donjon de la Pointe du Corbeau et vainquez le Rejeton de l’ombre. Récompense : la compétence.', 'From Olafstead, reach the Raven\'s Point dungeon and defeat the Shadow Spawn. Reward: the skill.') })],
  // Élites JcE « légendaires » : capture avec une Preuve de triomphe
  3422: [boss('Fureyst Sharpsight', 'Sacnoth Valley', 1, { proof: true })],
  3427: [boss('Fureyst Sharpsight', 'Sacnoth Valley', 1, { proof: true })],
  3423: [boss("Abaddon's Cursed", 'Perdition Rock', 1, { proof: true })],
  3424: [boss("Abaddon's Cursed", 'Perdition Rock', 1, { proof: true })],
  3425: [boss('Yoannh the Rebuilder', 'The Ruptured Heart', 3, { proof: true })],
  3430: [boss('Yoannh the Rebuilder', 'The Ruptured Heart', 3, { proof: true })],
  3431: [boss('Yoannh the Rebuilder', 'The Ruptured Heart', 3, { proof: true })],
  3426: [boss('Blade Ancient Syu-Shai', 'Raisu Palace', 2, { proof: true })],
  3428: [boss('Blade Ancient Syu-Shai', 'Raisu Palace', 2, { proof: true })],
  3429: [boss('Blade Ancient Syu-Shai', 'Raisu Palace', 2, { proof: true })],
};
export { PROOF };
