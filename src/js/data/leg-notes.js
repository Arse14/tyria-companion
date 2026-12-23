// Armurerie légendaire — données rédigées (v0.85).
//
//  - TIMEGATED : objets dont la fabrication est limitée à 1 par jour (page « Time-gating » du wiki officiel,
//    relevée le 11/10/2026), repérés par leur nom anglais ;
//  - NOTES : résumés rédigés pour les collections les plus longues (durée, pièges, limites par jour),
//    clé = nom anglais du succès. `reviewed: false` tant que les relecteurs ne les ont pas validés :
//    l'appli affiche alors « brouillon, à relire ». Sources : pages du Bus Magique intégrées quand elles
//    traitent la collection (v0.92), sinon wiki officiel (pages des collections).
//  - contentOf() : contenu requis d'un succès d'après sa catégorie (extension / saison), vérifié sur le compte
//    (/v2/account, champ access) quand c'est une extension.

import * as api from '../api.js';
import { getLang } from '../i18n.js';
import { has } from '../session.js';
import { loadGameTree } from '../achievements.js';

export const TIMEGATED = new Set([
  'Charged Quartz Crystal', 'Clay Pot', 'Glob of Elder Spirit Residue', 'Gossamer Stuffing', 'Grow Lamp', 'Heat Stone',
  'Lump of Mithrillium', 'Plate of Meaty Plant Food', 'Plate of Piquant Plant Food', 'Spool of Silk Weaving Thread',
  'Spool of Thick Elonian Cord', 'Vial of Maize Balm',
]);

const LW3_MASTER = {
  fr: `<p>Collection de carte de la saison 3 du Monde vivant : 15 objets à réunir sur la carte (succès de maîtrise de l'épisode, amis des factions locales, boss et champions, énigme de saut, ressources).</p>
    <ul><li>Les ressources propres à la carte (copeau de pierre de sang, broussin pétrifié, baie d'hiver dodue, éclat de jade crépitant, fleur d'orchidée albinos, nacre orrienne) tombent <b>au hasard</b> des nœuds de récolte de la carte : il peut falloir plusieurs jours.</li>
    <li>Les objectifs « Ami de… » demandent d'aider une faction de la carte (cœurs et événements) jusqu'au bout.</li></ul>`,
  en: `<p>Living World Season 3 map collection: 15 items gathered on the map (episode mastery achievement, local faction friends, bosses and champions, jumping puzzle, resources).</p>
    <ul><li>Map-specific resources (Bloodstone Chip, Petrified Burl, Plump Winterberry, Sparking Jade Shard, Albino Orchid Blossom, Orrian Nacre) are <b>random</b> drops from the map's gathering nodes: it may take several days.</li>
    <li>“Friend of…” objectives require helping a local faction (hearts and events) all the way.</li></ul>`,
};
const NOTES = {
  'Aurora: Awakening': {
    reviewed: false,
    fr: `<p>Première étape d'Aurora : 7 objets. La Graine sensible lance le parcours, puis chacun des 6 « Héros de… » est la récompense de la collection « Maître de… » de la carte correspondante de la saison 3 (Marais de la pierre de sang, Baie des braises, Confins de Givramer, Lac Doric, Mont Draconis, Plage des sirènes).</p>
      <ul><li><b>À lancer tôt :</b> Maître du Mont Draconis demande d'avoir fini la collection « Un cromlech loin de chez soi » (A Henge Away from Home), et 16 pierres runiques druidiques à ramasser <b>une fois par jour</b>.</li>
      <li>Confins de Givramer : le suif cristallisé tombe au hasard des coffres du Froid mordant (The Bitter Cold) (un coffre par jour et par personnage).</li>
      <li>Plage des sirènes : le chiffre ancien tombe au hasard des coffres du Reliquaire d'Abaddon (Abaddon's Reliquary) (deux par jour et par personnage).</li>
      <li>Les ressources de chaque carte tombent au hasard des nœuds de récolte : comptez plusieurs jours.</li></ul>`,
    en: `<p>First step of Aurora: 7 items. The Sentient Seed starts the journey, then each of the 6 “… Hero” items is the reward of the matching Season 3 map “… Master” collection (Bloodstone Fen, Ember Bay, Bitterfrost Frontier, Lake Doric, Draconis Mons, Siren's Landing).</p>
      <ul><li><b>Start early:</b> Draconis Mons Master requires the “A Henge Away from Home” collection, and 16 Druid Runestones that can only be collected <b>once per day</b>.</li>
      <li>Bitterfrost Frontier: Crystallized Suet is a random drop from chests in The Bitter Cold (one chest per day per character).</li>
      <li>Siren's Landing: Ancient Cipher is a random drop from chests in Abaddon's Reliquary (twice per day per character).</li>
      <li>Each map's resources are random drops from its gathering nodes: expect several days.</li></ul>`,
  },
  'Bloodstone Fen Master': { reviewed: false, ...LW3_MASTER },
  'Ember Bay Master': {
    reviewed: false,
    fr: `${LW3_MASTER.fr}<ul><li>Baie des braises : broussin pétrifié sur les souches pétrifiées, noyau pyroclastique sur la construction de jade pyroclastique (champion, Marches du calife — Caliph's Steps), fiole de larmes au bout de l'énigme de saut du Calice des larmes (Chalice of Tears), pierre brillante dans les cachettes skritt.</li></ul>`,
    en: `${LW3_MASTER.en}<ul><li>Ember Bay: Petrified Burl from petrified stumps, Pyroclastic Core from the pyroclastic jade construct (champion, Caliph's Steps), Flask of Tears at the end of the Chalice of Tears jumping puzzle, Shiny Rock from skritt stashes.</li></ul>`,
  },
  'Bitterfrost Frontier Master': {
    reviewed: false,
    fr: `${LW3_MASTER.fr}<ul><li>Le suif cristallisé tombe au hasard des coffres du Froid mordant (The Bitter Cold), un coffre par jour et par personnage.</li></ul>`,
    en: `${LW3_MASTER.en}<ul><li>Crystallized Suet is a random drop from chests in The Bitter Cold, one chest per day per character.</li></ul>`,
  },
  'Lake Doric Master': { reviewed: false, ...LW3_MASTER },
  'Draconis Mons Master': {
    reviewed: false,
    fr: `${LW3_MASTER.fr}<ul><li><b>Prérequis :</b> la collection « Un cromlech loin de chez soi » (A Henge Away from Home). En partant de zéro, il faut 16 pierres runiques druidiques, ramassables <b>une fois par jour</b> : à lancer en premier.</li></ul>`,
    en: `${LW3_MASTER.en}<ul><li><b>Prerequisite:</b> the “A Henge Away from Home” collection. From scratch it needs 16 Druid Runestones, collectable <b>once per day</b>: start it first.</li></ul>`,
  },
  "Siren's Landing Master": {
    reviewed: false,
    fr: `${LW3_MASTER.fr}<ul><li>Le chiffre ancien tombe au hasard des coffres du Reliquaire d'Abaddon (Abaddon's Reliquary) (deux par jour et par personnage). Le succès « Jet de cupidité » (Roll for Greed, 10 coffres) est facultatif si vous prenez les jambières par la piste de récompenses JcJ.</li></ul>`,
    en: `${LW3_MASTER.en}<ul><li>Ancient Cipher is a random drop from chests in Abaddon's Reliquary (twice per day per character). “Roll for Greed” (10 chests) is optional if you get the greaves from the PvP reward track.</li></ul>`,
  },
  'Vision I: Awakening': {
    reviewed: false,
    fr: `<p>Première étape de Vision, en 6 parties (une par carte de la saison 4 du Monde vivant).</p>
      <ul><li><b>Prérequis :</b> le dracaille avec la maîtrise « Réparation de faille » (Rift Repair), les 6 succès de maîtrise de la saison 4 (ou leurs pistes de récompenses JcJ / McM ; le chef du bâton de Palawa Joko ne s'obtient pas par piste), les 6 apparences d'armes astrales, la bannière du commandant (recette de Dame Camilla), l'armure Élégie, les 6 armes en sang de dragon et une armure complète d'éclats des Brumes.</li>
      <li>Il faut 6 encapsulateurs d'essence mémorielle (≈ 300 boules d'ectoplasme et 60 filigranes en orichalque au total) et les garder sur soi pendant 6 méta-événements à horaires fixes (Domaine d'Istan, Îles de Ventesable, Domaine de Kourna, Promontoire de Jahai, Pics de Chef-Tonnerre, Chute draconique). D'après le Bus Magique, chacun s'achète aux marchands de magie volatile des cartes de la saison 4 (50 boules d'ectoplasme, 10 filigranes en orichalque, 1 cristal de vision mineur, 3 lingots d'électrum Xunlai).</li>
      <li>Chaque carte a sa sous-collection « Visions de… » (Istan, Îles de Ventesable, Kourna, Jahai, Pics de Chef-Tonnerre, Chute draconique), expliquée pas à pas par le Bus Magique dans sa propre fiche ci-dessous.</li></ul>`,
    en: `<p>First step of Vision, in 6 parts (one per Living World Season 4 map).</p>
      <ul><li><b>Prerequisites:</b> Skyscale with the Rift Repair mastery, the 6 Season 4 mastery achievements (or their PvP / WvW reward tracks; Palawa Joko's Staff Head has no reward track), the 6 Astral weapon skins, the Banner of the Commander (recipe from Lady Camilla), Elegy armor, the 6 Dragonsblood weapons and a full Mist Shard armor set.</li>
      <li>You need 6 Memory Essence Encapsulators (≈ 300 Globs of Ectoplasm and 60 Orichalcum Filigree in total) and hold them during 6 timed meta events (Istan, Sandswept Isles, Kourna, Jahai Bluffs, Thunderhead Peaks, Dragonfall). Per Le Bus Magique, each is bought from the Volatile Magic merchants of the Season 4 maps (50 Globs of Ectoplasm, 10 Orichalcum Filigree, 1 Minor Vision Crystal, 3 Xunlai Electrum Ingots).</li>
      <li>Each map has its own “Visions of…” sub-collection, explained step by step by Le Bus Magique in its own card below.</li></ul>`,
  },
};

/** Résumé rédigé d'une collection (nom anglais du succès), ou null. */
export function noteFor(enName) {
  const n = NOTES[enName || ''];
  if (!n) return null;
  return { reviewed: !!n.reviewed, html: getLang() === 'en' ? n.en : n.fr };
}

// ---------------------------------------------------------------- contenu requis
const PRODUCTS = [
  [/heart of thorns/i, 'HeartOfThorns', 'Heart of Thorns'],
  [/path of fire/i, 'PathOfFire', 'Path of Fire'],
  [/end of dragons/i, 'EndOfDragons', 'End of Dragons'],
  [/secrets of the obscure/i, 'SecretsOfTheObscure', 'Secrets of the Obscure'],
  [/janthir/i, 'JanthirWilds', 'Janthir Wilds'],
  [/visions of eternity/i, 'VisionsOfEternity', 'Visions of Eternity'],
];
const LW_RE = /(monde vivant|living world|saga de la couronne de glace|icebrood saga)/i;
let treeP = null;
let accessP = null;
export function accountAccess() {
  if (!has('account')) return Promise.resolve(null);
  accessP ||= api.account('/v2/account', { lang: false }).then((a) => a.access || null).catch(() => { accessP = null; return null; });
  return accessP;
}
/** { label, product?, check: true|false|null, unverifiable? } d'après la catégorie et le groupe du succès. */
export async function contentOf(achId) {
  treeP ||= loadGameTree().catch((e) => { treeP = null; throw e; });
  const g = await treeP;
  const cat = g.achCat.get(achId);
  if (!cat) return null;
  const group = g.groups.find((gr) => (gr.categories || []).includes(cat.id));
  const label = group && group.name !== cat.name ? `${group.name} › ${cat.name}` : cat.name;
  const txt = `${group?.name || ''} ${cat.name}`;
  const p = PRODUCTS.find(([re]) => re.test(txt));
  if (p) {
    const access = await accountAccess();
    return { label, product: p[2], check: access ? access.some((a) => a === p[1] || a.replace(/\s/g, '') === p[1]) : null };
  }
  return { label, check: null, unverifiable: LW_RE.test(txt) };
}
