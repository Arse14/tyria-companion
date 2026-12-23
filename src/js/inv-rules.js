// v0.99 — Tri d'inventaire : les règles. Une fonction pure, judge(pile, ctx) → { v, fr, en, value }, sans réseau ni
// affichage (testable avec Node). L'appli conseille seulement : l'API officielle ne permet ni de vendre ni de déplacer.
//
// Principe : en cas de doute, ne jamais conseiller de se séparer d'un objet. Tout ce que les règles ne reconnaissent
// pas part dans « À vérifier », et « Peut être supprimé » n'est dit que d'un objet de collection terminée ou d'un
// déblocage déjà acquis.

/** Verdicts, dans l'ordre où il vaut mieux les faire : ouvrir et recycler donnent des matériaux à déposer ensuite. */
export const VERDICTS = ['open', 'use', 'salvage', 'deposit', 'tp', 'vendor', 'check', 'keep'];
/** Verdicts qui libèrent une case. */
export const FREES = new Set(['open', 'use', 'salvage', 'deposit', 'tp', 'vendor']);

export const ECTO = 19721;
const ECTO_PER_ITEM = 0.9;      // rare ou exotique de niveau 68 et plus, kit de maître ou mystique (wiki GW2, « Glob of Ectoplasm »)
const GEAR_MARGIN = 500;        // 5 pa : en dessous, recycler un équipement vaut mieux que l'annoncer au comptoir
const LUCK = new Set([45175, 45176, 45177, 45178, 45179]);
export const LUCK_CAP = 4295450; // chance totale pour 300 % de découverte de magie (wiki GW2, « Luck »)
const UNIDENTIFIED = new Set([83008, 84731, 85016]);
const BL_CHEST = 20316;
const STORAGE_STEP = 250;

/** Objectifs « objet » d'une liste de succès : Map(id objet → [[succès, n° d'objectif], …]). */
export function itemBits(defs) {
  const m = new Map();
  defs.forEach((a) => {
    if ((a.flags || []).includes('Repeatable')) return;
    (a.bits || []).forEach((b, k) => { if (b.type === 'Item' && b.id) { if (!m.has(b.id)) m.set(b.id, []); m.get(b.id).push([a.id, k]); } });
  });
  return m;
}

/** Prix net au comptoir (15 % de taxes). Annonce sans rapport avec la demande : on retient l'offre d'achat. */
export function netPrice(p) {
  const sell = p?.sells?.unit_price || 0, buy = p?.buys?.unit_price || 0;
  return Math.floor((buy && sell > 5 * buy ? buy : sell || buy) * 0.85);
}

/** Place par matériau : l'API ne la donne pas. On la déduit de la plus grosse pile stockée (paliers de 250). */
export function storageCap(materials) {
  const max = Math.max(0, ...materials.map((m) => m.count || 0));
  return Math.max(STORAGE_STEP, Math.ceil(max / STORAGE_STEP) * STORAGE_STEP);
}

const COLLECTION_ONLY = /only has value (as|when) part of a collection|no value outside of a collection|de (la )?valeur que s'il fait partie d'une collection|pas de valeur en dehors d'une collection|aucune valeur, sauf pour un collectionneur/i;
const SALVAGE_ITEM = /^(Salvage Item|Objet recyclable)|Salvage for unbound magic|recycler pour obtenir de la magie déliée/i;
const DECORATION = /decoration schematic|guild's decoration storage|plan de décoration|(entrepôt|stock|stockage|réserve) de décorations?/i;
const OPENABLE = /double-click to (open(?! and read)|choose|pick your|select|unpack)|(double-cliquez (dessus )?|double-clic )pour (l'ouvrir|ouvrir|choisir|sélectionner)/i;
const GEAR = new Set(['Weapon', 'Armor', 'Trinket', 'Back']);
const plain = (s) => String(s || '').replace(/<[^>]*>/g, '').trim();

/**
 * `fr` / `en` : raison propre à l'objet, vide quand le nom du conseil suffit.
 * @param {{ id, count, where, binding?, bound_to?, upgrades?, infusions? }} e pile d'objets
 * @param {object} ctx
 *   items Map, prices Map, mats Set (objets du stockage de matériaux), matCount Map (quantités stockées), cap,
 *   bits Map(id → [[succès, objectif]]), ach Map(id → progression) | null, achName(id), legUses Set, goals Map(id → nom),
 *   unlocks { skins, recipes, dyes, minis } (Set | null), unlockItems Map(id objet → débloqué ?), luck, keep Set, noPrices
 */
export function judge(e, ctx) {
  const r = decide(e, ctx), it = ctx.items.get(e.id);
  // Sans les prix, un objet de valeur passerait pour bon à recycler
  if (ctx.noPrices && (r.v === 'salvage' || r.v === 'vendor') && it.rarity !== 'Junk' && !e.binding && !(it.flags || []).includes('AccountBound')) {
    return { v: 'check', fr: 'Prix du comptoir indisponible.', en: 'Trading post price unavailable.', value: 0 };
  }
  return r;
}
function decide(e, ctx) {
  const it = ctx.items.get(e.id);
  const out = (v, fr, en, unit = 0) => ({ v, fr, en, value: unit * (e.count || 1) });
  if (!it) return out('check', 'Objet inconnu de l’API officielle.', 'The official API does not know this item.');
  if (ctx.keep?.has(e.id)) return out('keep', 'Marqué « toujours garder ».', 'Marked “always keep”.');

  const flags = new Set(it.flags || []);
  const d = it.details || {};
  const desc = plain(it.description);
  const bound = !!e.binding || flags.has('AccountBound') || flags.has('SoulbindOnAcquire');
  const net = bound ? 0 : netPrice(ctx.prices.get(e.id));
  const vend = flags.has('NoSell') ? 0 : it.vendor_value || 0;
  const canSalvage = !flags.has('NoSalvage');
  const goal = ctx.goals?.get(e.id);
  const tp = (fr = '', en = '') => out('tp', fr, en, net);
  const vendor = (fr, en) => out('vendor', fr, en, vend);
  const toGoal = () => out('keep', `Sert à votre objectif légendaire : ${goal}.`, `Needed for your legendary goal: ${goal}.`);

  // ---- matériaux d'artisanat rangeables : le dépôt passe avant tout
  if (ctx.mats.has(e.id)) {
    const room = ctx.cap - (ctx.matCount.get(e.id) || 0);
    if (room > 0) {
      return room >= e.count ? out('deposit', '', '')
        : out('deposit', `Il reste ${room} places dans le stockage de matériaux.`, `Material storage has room for ${room} more.`);
    }
    if (goal) return toGoal();
    if (net > vend) return tp('Le stockage de matériaux semble plein pour cet objet.', 'Material storage looks full for this item.');
    return out('check', 'Le stockage de matériaux semble plein pour cet objet : à utiliser en artisanat.', 'Material storage looks full for this item: use it in crafting.');
  }

  if (it.rarity === 'Legendary' && (GEAR.has(it.type) || it.type === 'UpgradeComponent' || it.type === 'Relic')) {
    return out('keep', 'Légendaire : à ranger dans l’armurerie légendaire.', 'Legendary: add it to the legendary armory.');
  }

  // ---- rebut
  if (it.rarity === 'Junk' && vend) {
    const open = openBits(e.id, ctx);
    if (open) return open;
    return vendor('Rebut.', 'Junk.');
  }

  // ---- déblocages (apparences, recettes, teintures, minis, tenues…)
  const un = unlocked(it, ctx);
  if (un !== null) {
    if (!un) return out('use', 'Pas encore débloqué sur le compte.', 'Not unlocked on this account yet.');
    if (net > vend) return tp('Déjà débloqué sur le compte.', 'Already unlocked on this account.');
    if (vend) return vendor('Déjà débloqué sur le compte.', 'Already unlocked on this account.');
    return out('check', 'Déjà débloqué sur le compte : peut être supprimé.', 'Already unlocked on this account: can be deleted.');
  }

  if (GEAR.has(it.type)) return gear();

  switch (it.type) {
    case 'Container':
      if (e.id === BL_CHEST) return out('keep', 'Demande une clé du Lion noir.', 'Needs a Black Lion key.');
      if (flags.has('Tonic') || flags.has('DeleteWarning') && net) return tp('Objet de collection qui se vend au comptoir.', 'Collectible that sells on the trading post.');
      if (UNIDENTIFIED.has(e.id)) return out('open', `Identifier, puis recycler ce qui ne sert pas.${net ? ' Se vend aussi tel quel au comptoir.' : ''}`, `Identify, then salvage what you don’t need.${net ? ' Also sells as is on the trading post.' : ''}`);
      return out('open', net ? 'Se vend aussi tel quel au comptoir.' : '', net ? 'Also sells as is on the trading post.' : '');
    case 'Consumable': return consumable();
    case 'UpgradeComponent': case 'Relic': {
      if (goal) return toGoal();
      if (d.infusion_upgrade_flags?.length) return net > vend ? tp() : out('keep', 'Infusion : à placer sur un équipement élevé.', 'Infusion: slot it into ascended gear.');
      if (net > vend + 100) return tp();
      const open = openBits(e.id, ctx); if (open) return open;
      if (it.type === 'Relic' && !canSalvage) return out('keep', 'Relique : à équiper selon le build.', 'Relic: equip it to suit your build.');
      if (canSalvage) return out('salvage', 'Vaut peu au comptoir : donne des particules luisantes.', 'Worth little on the trading post: yields Lucent Motes.');
      return vend ? vendor('Ne se recycle pas et ne se vend pas mieux ailleurs.', 'Cannot be salvaged and sells for no more elsewhere.') : unsure();
    }
    case 'Tool': case 'Gathering': return out('keep', 'Outil.', 'Tool.');
    case 'Bag': return net > vend ? tp('Sac non installé : à équiper, sinon à vendre.', 'Unused bag: equip it, or sell it.') : out('check', 'Sac non installé : à équiper sur un personnage.', 'Unused bag: equip it on a character.');
    case 'Gizmo': case 'Key': {
      if (DECORATION.test(desc)) return decoration();
      if (net > vend) return tp('Objet utilisable qui se vend au comptoir.', 'Usable item that sells on the trading post.');
      const open = openBits(e.id, ctx); if (open) return open;
      if (OPENABLE.test(desc)) return out('open', '', '');
      return out('keep', d.type === 'ContainerKey' || it.type === 'Key' ? 'Clé.' : 'Objet utilisable, sans revente possible au comptoir.', d.type === 'ContainerKey' || it.type === 'Key' ? 'Key.' : 'Usable item that cannot be sold on the trading post.');
    }
    case 'JadeTechModule': case 'PowerCore':
      return net > vend ? tp('Module de jade non installé : à équiper, sinon à vendre.', 'Unused jade module: equip it, or sell it.') : out('keep', 'Module pour le robot de jade.', 'Jade bot module.');
    default: return trophy();
  }

  // ---------------------------------------------------------------- équipement
  function gear() {
    const who = e.binding === 'Character' && e.bound_to && e.where !== `char:${e.bound_to}` ? e.bound_to : null;
    const forWho = who ? [` Lié à ${who}.`, ` Soulbound to ${who}.`] : ['', ''];
    if (it.rarity === 'Ascended') return out('keep', `Élevé : à garder pour un build.${forWho[0]}`, `Ascended: keep it for a build.${forWho[1]}`);
    if (goal) return toGoal();
    const open = openBits(e.id, ctx); if (open) return open;
    if ((e.infusions || []).length) return out('check', 'Porte une infusion : la récupérer avant de s’en séparer.', 'Holds an infusion: recover it before parting with it.');
    const top = it.rarity === 'Exotic' && it.level >= 80;
    // Déjà porté (donc lié) : peut appartenir à un second équipement
    if (bound && top) return out('check', `Exotique de niveau 80 lié : à garder s’il sert à un build, sinon à recycler.${forWho[0]}`, `Bound level 80 exotic: keep it if a build uses it, otherwise salvage it.${forWho[1]}`);
    const isNew = ctx.unlocks.skins && it.default_skin && !ctx.unlocks.skins.has(it.default_skin);
    const skin = isNew && !bound ? [' L’apparence sera débloquée.', ' This also unlocks its skin.'] : ['', ''];
    const lostSkin = isNew && !bound ? ['Attention : son apparence n’est pas encore débloquée.', 'Note: its skin is not unlocked yet.'] : ['', ''];
    const ecto = canSalvage && it.level >= 68 && (it.rarity === 'Rare' || it.rarity === 'Exotic') ? Math.floor(netPrice(ctx.prices.get(ECTO)) * ECTO_PER_ITEM) : 0;
    if (net > Math.max(vend, ecto) + (canSalvage ? GEAR_MARGIN : 0)) return tp(lostSkin[0], lostSkin[1]);
    if (canSalvage) {
      if (ecto) return out('salvage', `Donne en moyenne 0,9 ectoplasme.${skin[0]}${forWho[0]}`, `Yields 0.9 ectoplasm on average.${skin[1]}${forWho[1]}`, ecto);
      return out('salvage', `Donne des matériaux${it.rarity === 'Basic' ? '' : ' et de la chance'}.${skin[0]}${forWho[0]}`, `Yields materials${it.rarity === 'Basic' ? '' : ' and luck'}.${skin[1]}${forWho[1]}`);
    }
    if (net > vend) return tp();
    if (vend) return vendor(`Ne se recycle pas. ${lostSkin[0]}`.trim(), `Cannot be salvaged. ${lostSkin[1]}`.trim());
    return out('check', `Ne se recycle pas et ne se vend pas.${forWho[0]}`, `Cannot be salvaged or sold.${forWho[1]}`);
  }

  // ---------------------------------------------------------------- consommables
  function consumable() {
    if (LUCK.has(e.id)) {
      return ctx.luck != null && ctx.luck >= LUCK_CAP
        ? out('keep', 'Chance déjà au maximum : utile en artisanat (Don de recherche).', 'Luck is already maxed: useful for crafting (Gift of Research).')
        : out('use', 'Augmente la découverte de magie du compte.', 'Raises the account’s magic find.');
    }
    if (DECORATION.test(desc)) return decoration();
    if (goal) return toGoal();
    switch (d.type) {
      case 'Food': case 'Utility':
        if (it.level >= 80 || !net) return out('keep', it.level >= 80 ? 'Bonus de niveau 80 : utile en combat.' : 'Nourriture ou bonus à consommer en jouant.', it.level >= 80 ? 'Level 80 buff: useful in combat.' : 'Food or buff to use while playing.');
        return net > vend ? tp('Bonus de bas niveau.', 'Low-level buff.') : vend ? vendor('Bonus de bas niveau.', 'Low-level buff.') : out('use', 'Bonus de bas niveau.', 'Low-level buff.');
      case 'AppearanceChange': case 'ContractNpc': case 'TeleportToFriend': case 'UpgradeRemoval': case 'Halloween':
        return out('keep', 'Service ou bonus : à garder pour le bon moment.', 'Service or booster: keep it for the right moment.');
      case 'RandomUnlock': case 'MountRandomUnlock': return out('use', 'Débloque un élément pour le compte.', 'Unlocks something for the account.');
      case 'Unlock': return out('use', 'Déblocage pour le compte.', 'Account unlock.');
      case 'Immediate': case 'Currency': return out('use', 'S’ajoute au compte dès l’utilisation.', 'Added to the account when used.');
      default:
    }
    if (net > vend) return tp('Consommable qui se vend au comptoir.', 'Consumable that sells on the trading post.');
    if (flags.has('BulkConsume')) return out('use', 'Se consomme par pile entière. Certains s’échangent aussi chez un marchand : lire la fiche.', 'The whole stack can be consumed at once. Some can also be traded to a vendor: read the card.');
    if (flags.has('DeleteWarning')) return out('keep', 'Consommable de valeur : à garder pour le bon moment.', 'Valuable consumable: keep it for the right moment.');
    return out('check', 'Consommable : à utiliser s’il sert encore.', 'Consumable: use it if it still serves you.');
  }
  function decoration() {
    return out('use', 'Décoration : à déposer dans le hall de guilde.', 'Decoration: deposit it in the guild hall.');
  }

  // ---------------------------------------------------------------- trophées et matériaux sans place réservée
  function trophy() {
    if (goal) return toGoal();
    const open = openBits(e.id, ctx); if (open) return open;
    if (COLLECTION_ONLY.test(desc)) {
      if (net > vend) return tp('Ne sert qu’à une collection.', 'Only used for a collection.');
      const refs = ctx.bits.get(e.id) || [];
      if (!ctx.ach || !refs.length) return out('check', 'Ne sert qu’à une collection.', 'Only used for a collection.');
      const names = [...new Set(refs.map(([a]) => a))].map((a) => ctx.achName(a)).filter(Boolean);
      const col = names.length ? ` « ${names[0]} »` : '', colEn = names.length ? ` “${names[0]}”` : '';
      if (!refs.every(([a]) => ctx.ach.get(a)?.done)) return out('keep', `Compté dans la collection${col}, à garder jusqu’à la fin.`, `Counted in the collection${colEn}: keep it until you finish.`);
      return vend ? vendor(`Collection${col} terminée.`, `Collection${colEn} complete.`) : out('check', `Collection${col} terminée : peut être supprimé.`, `Collection${colEn} complete: can be deleted.`);
    }
    if (canSalvage && SALVAGE_ITEM.test(desc)) {
      return net > vend + GEAR_MARGIN ? tp() : out('salvage', 'Objet fait pour être recyclé.', 'Made to be salvaged.');
    }
    if (net > vend) return tp();
    if (ctx.legUses?.has(e.id)) return out('keep', 'Entre dans la fabrication d’objets légendaires.', 'Used to craft legendary items.');
    return unsure();
  }
  function unsure() {
    return out('check', 'Usage non précisé par l’API : lire sa fiche avant de décider.', 'The API does not say what it is for: read its card before deciding.');
  }
}

/** Objet attendu par une collection que le compte n'a pas validée. */
function openBits(id, ctx) {
  const refs = ctx.bits.get(id);
  if (!refs) return null;
  // Progression illisible : l'objet peut manquer à une collection, on ne conseille pas de s'en séparer
  if (!ctx.ach) return { v: 'check', fr: 'Cité par une collection, mais la progression des succès n’a pas pu être lue.', en: 'Listed in a collection, but achievement progress could not be read.', value: 0 };
  const open = refs.find(([a, k]) => { const p = ctx.ach.get(a); return !p?.done && !(p?.bits || []).includes(k); });
  if (!open) return null;
  const n = ctx.achName(open[0]);
  return { v: 'keep', fr: `Demandé par une collection à terminer${n ? ` : « ${n} »` : ''}.`, en: `Needed for an unfinished collection${n ? `: “${n}”` : ''}.`, value: 0, ach: open[0] };
}

/** true / false = débloqué ou non sur le compte ; null = pas un déblocage, ou information indisponible. */
function unlocked(it, ctx) {
  const d = it.details || {}, u = ctx.unlocks;
  const all = (set, ids) => (set && ids.length ? ids.every((x) => set.has(x)) : null);
  if (it.type === 'MiniPet') return all(u.minis, [d.minipet_id].filter(Boolean));
  if (it.type === 'Consumable' && d.type === 'Transmutation') return all(u.skins, d.skins || []);
  if (d.unlock_type === 'CraftingRecipe') return all(u.recipes, [d.recipe_id, ...(d.extra_recipe_ids || [])].filter(Boolean));
  if (d.unlock_type === 'Dye') return all(u.dyes, [d.color_id].filter(Boolean));
  return ctx.unlockItems?.has(it.id) ? ctx.unlockItems.get(it.id) : null;
}
