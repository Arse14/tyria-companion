// v0.35 (EVO-02) — Spécialisations d'élite de Guild Wars 2 : icônes officielles (/v2/specializations, champs icon et
// profession_icon), noms FR/EN, et couleurs officielles des professions (palette du Guild Wars 2 Wiki).
// Instantané du 30/09/2026 ; une spécialisation inconnue retombe sur l'emblème de la profession.
const F = 'https://render.guildwars2.com/file/';

export const PROF_COLORS = {
  Guardian: '#72C1D9', Revenant: '#D16E5A', Warrior: '#FFD166', Engineer: '#D09C59', Ranger: '#8CDC82',
  Thief: '#C08F95', Elementalist: '#F68A87', Mesmer: '#B679D5', Necromancer: '#52A76F',
};

/** Emblème de chaque profession (spécialisation de base). */
export const PROF_EMBLEMS = {
  Guardian: F + 'C32BE61FC55C962524624F643897ECF1A9C80462/156634.png',
  Warrior: F + '0A97E13F29B3597A447EEC04A09BE5BD699A2250/156643.png',
  Engineer: F + '5CCB361F44CCC7256132405D31E3A24DACCF440A/156632.png',
  Ranger: F + '49B10316B424F4E20139EB5E51ADCF24A8724E9B/156640.png',
  Thief: F + 'F9EC00E23F630D6DB20CDA985592EC010E2A5705/156641.png',
  Elementalist: F + '77B793123251931AFF9FCA24C07E0F704BC4DA49/156630.png',
  Mesmer: F + 'E43730AD49A903C3A1B4F27E41DE04EA51A775EC/156636.png',
  Necromancer: F + 'AE56F8670807B87CF6EEE3FC7E6CB9710959E004/156638.png',
  Revenant: F + '7C9309BE7A2A48C6A9FBCC70CC1EBEBFD7593C05/961390.png',
};

/** Spécialisations d'élite, par id. */
export const ELITES = {
  5: { prof: 'Ranger', en: 'Druid', fr: 'Druide', icon: F + 'BE10CB10D8446208729934F3F1BD3A54BEED9AD6/1012013.png', emblem: F + '033CFD3270277F38215AE60574BCC2000873BDFF/1128575.png' },
  7: { prof: 'Thief', en: 'Daredevil', fr: 'Fracasseur', icon: F + 'F1985D4E1CE043D7145E030C0AC4CFDABED73A59/1012025.png', emblem: F + 'CEA6755F350FAAE9A7D8796CF8CC10FA1E33081D/1128571.png' },
  18: { prof: 'Warrior', en: 'Berserker', fr: 'Berserker', icon: F + 'B706475993F16D0BD7DFDF3BB30AA144051CDC94/1029935.png', emblem: F + '3111C4ACA223F8B654B3453A42F7539D64EE953A/1128567.png' },
  27: { prof: 'Guardian', en: 'Dragonhunter', fr: 'Draconnier', icon: F + '736DB02E6DA2ACFAD3B9B0F4655113AD214FFA40/1011994.png', emblem: F + '4161C630AA50667FDCBF01042D07021CE44451C9/1128573.png' },
  34: { prof: 'Necromancer', en: 'Reaper', fr: 'Faucheur', icon: F + '530A582BD864B73AF5CC6C44F9C61954322D9A15/1012009.png', emblem: F + '6E9C230241E83DFCAA0B0C11ED32ED0CB605C0EC/1128579.png' },
  40: { prof: 'Mesmer', en: 'Chronomancer', fr: 'Chronomancien', icon: F + 'D9C960059A69F4DB6604DAD6AF06D0F940E76754/1012001.png', emblem: F + 'B0A3C5B4097705AE21E9CB78E53045E327F1C7C9/1128569.png' },
  43: { prof: 'Engineer', en: 'Scrapper', fr: 'Mécatronicien', icon: F + 'FEB1B8C559DDB5A04F9C0579F741080259FEF841/1011991.png', emblem: F + '5749382E61E622D8E9E00FA60D4CEAADA3E12715/1128581.png' },
  48: { prof: 'Elementalist', en: 'Tempest', fr: 'Cataclyste', icon: F + 'D1970ABC09D07B4275C7E47DDD0EDC0F4CFC050C/1029930.png', emblem: F + 'BC1D0645C1304238F6154C9F366DEBD014FD7AD4/1128583.png' },
  52: { prof: 'Revenant', en: 'Herald', fr: 'Héraut', icon: F + '78496E9E95C46527F8E0B974530A07A017DC9B79/1058520.png', emblem: F + '0D29C2DC29FFD156082572B41310D00914029E6C/1128577.png' },
  55: { prof: 'Ranger', en: 'Soulbeast', fr: 'Animorphe', icon: F + '0AA4A2C62C4F2D0E0D59DBEE9C63EB4AF472F0C5/1769893.png', emblem: F + 'F80AC2AFAAF55C0F7F012C7EBECC90FD01F27FE9/1770215.png' },
  56: { prof: 'Elementalist', en: 'Weaver', fr: 'Tissesort', icon: F + '02FAA82BF2F5BF3E3AD89BCF05FF56B4C86139F4/1769888.png', emblem: F + 'C4B549D62A43E1BF490197E212B21879C4214008/1670506.png' },
  57: { prof: 'Engineer', en: 'Holosmith', fr: 'Holographiste', icon: F + 'F41CDEE4603FC0741669A7F2A7E977D36123DF7C/1769889.png', emblem: F + '5DCFFC66A63466DFEBD29ACFA605CF00C708CBF3/1770225.png' },
  58: { prof: 'Thief', en: 'Deadeye', fr: 'Sniper', icon: F + 'F93EF1717238E9ACC1CA330D4416D324AE08585D/1769895.png', emblem: F + 'E4CDA974AF47D2336E02211E4667FE5C9579774F/1770213.png' },
  59: { prof: 'Mesmer', en: 'Mirage', fr: 'Mirage', icon: F + '6403ECA8E6C1683E2C9D075A39C154ED3A7C04A1/1769891.png', emblem: F + '52285431289AE4FE39E8A21D4333E137A5EF0921/1770217.png' },
  60: { prof: 'Necromancer', en: 'Scourge', fr: 'Fléau', icon: F + '1407ADE7787A6BF6E457F5FA6DFA1062A5FA93FD/1769892.png', emblem: F + 'B10D1AB5AA0B0CFE7D26A142E99414C26244359C/1770221.png' },
  61: { prof: 'Warrior', en: 'Spellbreaker', fr: 'Brisesort', icon: F + '06DFB7E3F267ADD0BB43C7383251343858371D02/1769896.png', emblem: F + 'C105F67C30BBD0FE0A26CB97E90B481419927D50/1770223.png' },
  62: { prof: 'Guardian', en: 'Firebrand', fr: 'Incendiaire', icon: F + '6D18B2D3EE0BFA0E4BC851A7D3C39D4330250916/1769890.png', emblem: F + 'A1287D0FD1159CAC3A58C212C94A4BD0AB32A8D3/1770211.png' },
  63: { prof: 'Revenant', en: 'Renegade', fr: 'Renégat', icon: F + '0152279F7DD0FCFA21F2D1CC17DE21B2BD58EFF3/1769894.png', emblem: F + 'A347E09ED9C6537C7D13EC212229468078C0F0E9/1770219.png' },
  64: { prof: 'Necromancer', en: 'Harbinger', fr: 'Augure', icon: F + '75B05DF5ED51D0153838EC134CEFCFC80D97DA0E/2479304.png', emblem: F + '14D0900962F99600047D73242F0AD0D3AC986EB7/2479361.png' },
  65: { prof: 'Guardian', en: 'Willbender', fr: 'Subjugueur', icon: F + '117F4659C3AD0AF6625D51013F03D541BEF2E8A6/2479302.png', emblem: F + '0AF79DC205A1E14422720079BBAC05E35BCDB07E/2479353.png' },
  66: { prof: 'Mesmer', en: 'Virtuoso', fr: 'Virtuose', icon: F + '7B0F5E48320F35C0C6A2013ACF63F4C17B1105A5/2479303.png', emblem: F + 'C6480FD498E66EE5AEFBAF01EDF944631947DBA5/2479357.png' },
  67: { prof: 'Elementalist', en: 'Catalyst', fr: 'Catalyseur', icon: F + '1DF8CD361899081107B504A02B01C9B3B3645970/2491507.png', emblem: F + '220F40016450052CAEB4E5BC7A5A9A6078F0F124/2491557.png' },
  68: { prof: 'Warrior', en: 'Bladesworn', fr: 'Jurelame', icon: F + '9D0ADEDFDEACCCD2B27103A944B1E7F6C21DCBE2/2491509.png', emblem: F + 'F73D52559DEA5FC92CD4FAF2557E050BC1516A7C/2491565.png' },
  69: { prof: 'Revenant', en: 'Vindicator', fr: 'Justicier', icon: F + '4FE40FD1ECD6C4EC45A32A2A740AC2E2A147E04F/2491508.png', emblem: F + 'D9549F115AF045C846E9EFC4D51BF527B1F7F2F7/2491561.png' },
  70: { prof: 'Engineer', en: 'Mechanist', fr: 'Méchamancien', icon: F + 'F86CDF34404C0B5A01CD0CBB9D7D0DC1D8CC48CF/2503608.png', emblem: F + 'CA303ADC0BBE9F9591C5C4A2C4740FD59E6EEE55/2503658.png' },
  71: { prof: 'Thief', en: 'Specter', fr: 'Spectre', icon: F + 'E915E494C64037C93AB53FB6F2D414B468DBCA48/2503610.png', emblem: F + 'DD5E09D55662BEBFE1CF4FA32C28E4023A2D09EB/2503666.png' },
  72: { prof: 'Ranger', en: 'Untamed', fr: 'Indomptable', icon: F + 'D219A813B5312BA9D1D10A74C10E9E5F3F54936B/2503609.png', emblem: F + 'E208D91FD7A1D1035364D252F24D75F9FCC706C6/2503662.png' },
  73: { prof: 'Mesmer', en: 'Troubadour', fr: 'Troubadour', icon: F + '0FDD99E8B7A7FB4B06186C0756E02C0515520F75/3679899.png', emblem: F + '1ACAEDF680C0FAF9081780D8F925B5E854DFA9F4/3680073.png' },
  74: { prof: 'Warrior', en: 'Paragon', fr: 'Parangon', icon: F + 'B915D599CB40733130F7121B5CDE0BE42ED9E06C/3679904.png', emblem: F + 'C9CB4FD2DA9B7B3DA3A706C4B991E15E9D6B0CB8/3680093.png' },
  75: { prof: 'Engineer', en: 'Amalgam', fr: 'Amalgame', icon: F + '67AA599996662C5BA8427FA7BA6FF8B4ED221B0D/3679897.png', emblem: F + '0AF363EC11D1A4B6E507F8D92FA116619B1B3B0E/3680065.png' },
  76: { prof: 'Necromancer', en: 'Ritualist', fr: 'Ritualiste', icon: F + '9064C22D08E4A7686FFB0256DDF42B97055EB144/3679900.png', emblem: F + '0B54AE3EC9D45BA3010803A308F5B67F30BC34FF/3680077.png' },
  77: { prof: 'Thief', en: 'Antiquary', fr: 'Antiquaire', icon: F + '569D3C9A9E7121939844809F0D05E81480C8F6F8/3679903.png', emblem: F + '411B80D69C4324E84D9C050955B0040F66D7DFA1/3680089.png' },
  78: { prof: 'Ranger', en: 'Galeshot', fr: 'Ventireur', icon: F + '1E0DE9DF219380B3DD15AD35466461C935930515/3679901.png', emblem: F + '229C6E937EEDFF36AACF360F37059FC1D401D7F6/3680081.png' },
  79: { prof: 'Revenant', en: 'Conduit', fr: 'Conduit', icon: F + '63DD70A26845681B9B993A51987F60A2F7970C52/3679902.png', emblem: F + 'A0449B6C2253DB48E0B60E3AA9D55AF130ED2528/3680085.png' },
  80: { prof: 'Elementalist', en: 'Evoker', fr: 'Évocateur', icon: F + 'A80E0721636B027711E408BF0ADFDCD3330920AA/3679896.png', emblem: F + 'B4132092D803E7BC12A6E0DC756CED4F945197D2/3680061.png' },
  81: { prof: 'Guardian', en: 'Luminary', fr: 'Luminescence', icon: F + '034C203DBD60CFF19D3D5CE9E71B27CA0103F50D/3679898.png', emblem: F + 'F6BDFD499FD0DAE1A436AAC36E5A970A3A782509/3680069.png' },
};

const byName = new Map(Object.entries(ELITES).map(([id, s]) => [s.en.toLowerCase(), Number(id)]));
/** Id d'élite d'après un nom anglais présent dans un titre (« Power Dragonhunter Radiance » → 27). */
export function eliteFromText(text) {
  const low = String(text || '').toLowerCase();
  for (const [n, id] of byName) if (new RegExp(`\\b${n}\\b`).test(low)) return id;
  return null;
}

/** Id d'élite contenu dans un code de modèle [&D…] (3e ligne de spécialisation), ou null. */
export function eliteFromCode(code) {
  try {
    const b64 = String(code || '').replace(/^\[&|\]$/g, '');
    const bin = atob(b64);
    if (bin.charCodeAt(0) !== 0x0d) return null;
    const id = bin.charCodeAt(6);
    return ELITES[id] ? id : null;
  } catch { return null; }
}

/**
 * Pastille de spécialisation : emblème officiel sur la couleur de la profession.
 * @param {string} prof  profession (nom anglais de l'API)
 * @param {number|null} eliteId  spécialisation d'élite, ou null pour la profession de base
 */
export function specBadge(prof, eliteId, { size = 22, lang = 'fr', label = false } = {}) {
  const e = eliteId ? ELITES[eliteId] : null;
  const p = e?.prof || prof;
  const name = e ? (lang === 'en' ? e.en : e.fr) : '';
  const src = e ? e.emblem : PROF_EMBLEMS[p];
  const col = PROF_COLORS[p] || '#999';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return `<span class="spec-badge${e ? ' elite' : ''}" style="--pc:${col};--sz:${size}px" title="${esc(name || p)}">`
    + (src ? `<img src="${src}" alt="" loading="lazy">` : '')
    + (label && name ? `<b>${esc(name)}</b>` : '') + '</span>';
}

/** Spécialisation d'élite active d'un personnage (/v2/characters : onglet de build actif), ou null. */
export function charElite(c) {
  const tab = (c?.build_tabs || []).find((b) => b.is_active) || c?.build_tabs?.[0];
  const id = tab?.build?.specializations?.[2]?.id || c?.specializations?.pve?.[2]?.id;
  return ELITES[id] ? id : null;
}
