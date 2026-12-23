// Outils communs : DOM, formatage, codes de discussion (chat links).

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function debounce(fn, ms = 150) {
  let id;
  return (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); };
}

/**
 * v0.96 — Map à taille bornée (le plus ancien élément utilisé part en premier). Remplace les caches
 * de pages et de réponses qui grossissaient sans limite pendant toute la session.
 */
export class Lru extends Map {
  constructor(max = 100) { super(); this.max = max; }
  get(k) {
    if (!super.has(k)) return undefined;
    const v = super.get(k); super.delete(k); super.set(k, v);
    return v;
  }
  set(k, v) {
    if (super.has(k)) super.delete(k);
    super.set(k, v);
    while (this.size > this.max) super.delete(this.keys().next().value);
    return this;
  }
}

export const pad = (n) => String(n).padStart(2, '0');

/** Durée en secondes → "1h 05m 12s" / "04m 12s" */
export function fmtDuration(sec) {
  sec = Math.max(0, Math.floor(sec));
  const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60;
  return hh > 0 ? `${hh}h ${pad(mm)}m ${pad(ss)}s` : `${pad(mm)}m ${pad(ss)}s`;
}

/** Heure locale "HH:MM" d'un timestamp (gère automatiquement été/hiver — TIM-08 Gemini) */
export const fmtLocalTime = (ts) => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const fmtUtcTime = (ts) => { const d = new Date(ts); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

export function fmtNumber(n, lang = 'fr') {
  return new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US').format(n ?? 0);
}

export function fmtDate(iso, lang = 'fr') {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Cuivre → HTML "12 po 34 pa 56 pc" */
export function coins(copper) {
  const neg = copper < 0; copper = Math.abs(Math.round(copper || 0));
  const g = Math.floor(copper / 10000), s = Math.floor((copper % 10000) / 100), c = copper % 100;
  const en = document.documentElement.lang === 'en';
  const [ug, us, uc] = en ? ['g', 's', 'c'] : ['po', 'pa', 'pc'];
  let out = '';
  if (g) out += `<span class="g">${fmtNumber(g)}</span><span class="g">${ug}</span> `;
  if (g || s) out += `<span class="s">${s}</span><span class="s">${us}</span> `;
  out += `<span class="c">${c}</span><span class="c">${uc}</span>`;
  return `<span class="coin">${neg ? '−' : ''}${out}</span>`;
}

export function rarityClass(r) { return r ? `r-${r}` : ''; }

export function itemLabel(item, qty) {
  if (!item) return '<span class="muted">?</span>';
  const icon = item.icon ? `<img class="icon" src="${esc(item.icon)}" alt="" loading="lazy">` : '';
  return `${icon}<span class="${rarityClass(item.rarity)}" title="${esc(item.rarity || '')}">${qty ? `${fmtNumber(qty)} × ` : ''}${esc(item.name)}</span>`;
}

// ---------------- Codes de discussion ----------------
// Format : [&<base64>]. Octet 0 = type. 0x04 = point d'intérêt/point de passage (id uint32 LE),
// 0x02 = objet, 0x0D = modèle de build.

export function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function bytesToB64(bytes) {
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}
export function parseChatLink(link) {
  const m = /^\[&([A-Za-z0-9+/=]+)\]$/.exec(String(link || '').trim());
  if (!m) return null;
  try { return b64ToBytes(m[1]); } catch { return null; }
}
/** Renvoie l'id du point d'intérêt d'un code [&BN...] ou null */
export function poiIdFromChatLink(link) {
  const b = parseChatLink(link);
  if (!b || b.length < 5 || b[0] !== 0x04) return null;
  return b[1] | (b[2] << 8) | (b[3] << 16) | (b[4] << 24);
}
export function poiChatLink(id) {
  return `[&${bytesToB64(new Uint8Array([0x04, id & 255, (id >> 8) & 255, (id >> 16) & 255, (id >>> 24) & 255]))}]`;
}

// ---------------- Temps de jeu ----------------
export const DAY_MS = 86400000;
export function utcDayStart(ts = Date.now()) { return Math.floor(ts / DAY_MS) * DAY_MS; }
/** Prochain reset hebdomadaire : lundi 07:30 UTC */
export function nextWeeklyReset(ts = Date.now()) {
  const d = new Date(ts);
  const dayStart = utcDayStart(ts);
  const dow = d.getUTCDay(); // 0 = dimanche, 1 = lundi
  let daysUntilMonday = (1 - dow + 7) % 7;
  let reset = dayStart + daysUntilMonday * DAY_MS + 7.5 * 3600000;
  if (reset <= ts) reset += 7 * DAY_MS;
  return reset;
}
export function lastWeeklyReset(ts = Date.now()) { return nextWeeklyReset(ts) - 7 * DAY_MS; }
export function nextDailyReset(ts = Date.now()) { return utcDayStart(ts) + DAY_MS; }

export function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}
export const uniq = (arr) => [...new Set(arr)];

// v0.51 : palette de peintre — pastille des boutons de thème (vignette du fond + palette)
export const PALETTE_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1.3" fill="currentColor"/><circle cx="10" cy="7" r="1.3" fill="currentColor"/><circle cx="14.5" cy="7" r="1.3" fill="currentColor"/></svg>';
