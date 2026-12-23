// À quel jeu appartient une actualité ? Règle : une actualité = un seul jeu, celui dont elle parle vraiment.
// Seule exception (ArseniK, 23/12/2026) : le Panthéon, ouvert dans GW2 et récompensé dans GW3, figure dans les deux.
// Citer un autre jeu en passant (récompenses, liens de bas de page, mots-dièse) ne suffit pas à y figurer.
//  1. le titre nomme un jeu (ou un sujet propre à un jeu) : c'est lui ; s'il en nomme plusieurs, le premier ;
//  2. sinon, le jeu dont le texte parle le plus, à condition qu'il dépasse Guild Wars 2 ;
//  3. sinon Guild Wars 2 (guildwars2.com et la chaîne « Guild Wars » en parlent par défaut).

const TERMS = {
  gw3: String.raw`guild\s*wars\W{0,3}(?:3|iii)\b|\bgw\s?3\b|guildwars3|gardevaels?|vaelwardens?`,
  gw1: String.raw`guild\s*wars\W{0,3}(?:1|one|reforged|afterlife|prophecies|factions|nightfall|eye of the north)\b|guildwars(?:1|reforged|afterlife)\b|\bgw\s?1\b|\breforged\b|\bafterlife\b|\bxotecha\b|(?:original|premier) guild\s*wars\b(?!\W{0,3}[23])`,
  gw2: String.raw`guild\s*wars\W{0,3}(?:2|ii)\b|\bgw\s?2\b|guildwars2`,
};
const PANTHEON = 'hall of monuments|panthéon des hauts faits';
const find = (rx, s) => { const i = s.search(new RegExp(rx, 'i')); return i < 0 ? Infinity : i; };
const count = (rx, s) => (s.match(new RegExp(rx, 'gi')) || []).length;

/** Jeu nommé par le titre, ou null. */
export function gameInTitle(title) {
  const s = String(title || '');
  const [game, at] = [['gw1', find(TERMS.gw1, s)], ['gw2', find(`${TERMS.gw2}|${PANTHEON}`, s)], ['gw3', find(TERMS.gw3, s)]]
    .sort((a, b) => a[1] - b[1])[0];
  return at === Infinity ? null : game;
}

/** Jeu principal d'une actualité officielle : 'gw1', 'gw2' ou 'gw3'. */
function gameOf(title, text = '') {
  const named = gameInTitle(title);
  if (named) return named;
  // Les adresses (« Suivez-nous… », boutique) citent tous les jeux : elles ne comptent pas.
  const s = String(text).replace(/https?:\/\/\S+|\bwww\.\S+/gi, ' ');
  const n = { gw1: count(TERMS.gw1, s), gw2: count(TERMS.gw2, s), gw3: count(TERMS.gw3, s) };
  const best = n.gw3 > n.gw1 ? 'gw3' : 'gw1';
  return n[best] > n.gw2 ? best : 'gw2';
}

/** L'actualité a-t-elle sa place dans la section de ce jeu ? */
export function isAbout(game, title, text = '') {
  const main = gameOf(title, text);
  return main === game || (game !== 'gw1' && main !== 'gw1' && find(PANTHEON, String(title || '')) !== Infinity);
}

// Sources lues par plusieurs sections : elles seules ont besoin du tri.
const SHARED = new Set(['gw2news', 'youtube']);
/** Tri des éléments déjà enregistrés (y compris ceux relevés avant ce tri, sans champ « game »). */
export const belongs = (item, game) => !SHARED.has(item.source) || item.seed || (item.game ? item.game === game : isAbout(game, item.title, item.summary));
