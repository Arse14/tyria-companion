// Guild Wars 1 — Template Codes de compétences (format officiel du jeu).
// Référence : https://wiki.guildwars.com/wiki/Skill_template_format
// Base64 (alphabet standard) où chaque caractère porte 6 bits, bit de poids faible en premier.
// En-tête : type (4 bits, 14 = compétences) + version (4 bits) ; les anciens codes n'ont que le type (0).

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

// Attribut primaire de chaque profession : il ne peut pas être porté par la profession secondaire.
const PRIMARY_ATTR = { 1: 17, 2: 23, 3: 16, 4: 6, 5: 0, 6: 12, 7: 35, 8: 36, 9: 40, 10: 44 };
const ATTR_PROF = {
  0: 5, 1: 5, 2: 5, 3: 5, 4: 4, 5: 4, 6: 4, 7: 4, 8: 6, 9: 6, 10: 6, 11: 6, 12: 6, 13: 3, 14: 3, 15: 3, 16: 3,
  17: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 2, 23: 2, 24: 2, 25: 2, 29: 7, 30: 7, 31: 7, 32: 8, 33: 8, 34: 8, 35: 7,
  36: 8, 37: 9, 38: 9, 39: 9, 40: 9, 41: 10, 42: 10, 43: 10, 44: 10,
};

class BitReader {
  constructor(code) {
    this.bits = [];
    for (const ch of code) {
      const v = B64.indexOf(ch);
      if (v < 0) throw new Error('caractère invalide');
      for (let i = 0; i < 6; i++) this.bits.push((v >> i) & 1);
    }
    this.pos = 0;
  }
  read(n) {
    if (this.pos + n > this.bits.length) throw new Error('code tronqué');
    let v = 0;
    for (let i = 0; i < n; i++) v |= this.bits[this.pos++] << i;
    return v;
  }
}

/** Nettoie un code collé (gère aussi le format chat « [nom;code] »). */
export function cleanCode(input) {
  let s = String(input || '').trim();
  const chat = /^\[[^;\]]*;([A-Za-z0-9+/ =]+)\]$/.exec(s);
  if (chat) s = chat[1];
  return s.replace(/ /g, '+').replace(/=+$/, '');
}

/**
 * Décode un Template Code de compétences.
 * @returns {{ primary:number, secondary:number, attributes:Object<number,number>, skills:number[] }}
 */
export function decodeSkillTemplate(input) {
  const code = cleanCode(input);
  if (!code) throw new Error('code vide');
  const r = new BitReader(code);
  const type = r.read(4);
  if (type === 14) r.read(4);          // version
  else if (type !== 0) throw new Error(type === 15 || type === 1 ? 'code d’équipement, pas de compétences' : 'type de code inconnu');
  const pl = r.read(2) * 2 + 4;
  const primary = r.read(pl);
  const secondary = r.read(pl);
  if (primary < 1 || primary > 10 || secondary > 10) throw new Error('profession invalide');
  const count = r.read(4);
  const al = r.read(4) + 4;
  const attributes = {};
  for (let i = 0; i < count; i++) { const id = r.read(al); attributes[id] = r.read(4); }
  const sl = r.read(4) + 8;
  const skills = [];
  for (let i = 0; i < 8; i++) skills.push(r.read(sl));
  return { primary, secondary, attributes, skills };
}

/** Encode une barre de compétences en Template Code (format récent, type 14). */
export function encodeSkillTemplate({ primary, secondary = 0, attributes = {}, skills = [] }) {
  if (!(primary in PRIMARY_ATTR)) throw new Error('profession primaire requise');
  if (!(secondary in PRIMARY_ATTR) || secondary === primary) secondary = 0;
  const attrs = Object.entries(attributes)
    .map(([id, v]) => [Number(id), Math.max(0, Math.min(12, Number(v) || 0))])
    .filter(([id, v]) => v > 0 && (ATTR_PROF[id] === primary || (ATTR_PROF[id] === secondary && id !== PRIMARY_ATTR[secondary])));
  const bar = Array.from({ length: 8 }, (_, i) => Number(skills[i]) || 0);
  const bits = [];
  const w = (v, n) => { for (let i = 0; i < n; i++) bits.push((v >> i) & 1); };
  const width = (nums, min) => { let n = min; nums.forEach((x) => { while (x >= 2 ** n) n++; }); return n; };
  w(14, 4); w(0, 4);
  const pl = width([primary, secondary], 4); const plc = Math.ceil((pl - 4) / 2);
  w(plc, 2); w(primary, plc * 2 + 4); w(secondary, plc * 2 + 4);
  w(attrs.length, 4);
  const al = width(attrs.map(([id]) => id), 5);
  w(al - 4, 4);
  attrs.forEach(([id, v]) => { w(id, al); w(v, 4); });
  const sl = width(bar, 9);
  w(sl - 8, 4);
  bar.forEach((id) => w(id, sl));
  while (bits.length % 6) bits.push(0);
  let out = '';
  for (let i = 0; i < bits.length; i += 6) {
    let v = 0;
    for (let j = 0; j < 6; j++) v |= bits[i + j] << j;
    out += B64[v];
  }
  return out;
}

export { PRIMARY_ATTR, ATTR_PROF };
