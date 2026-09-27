// Guild Wars 1 — Kamadan Trade (PRO-05) : connexion au flux public de kamadan.decltype.org.
// Protocole du site (WebSocket) :
//  - wss://kamadan.decltype.org/ws/notify/ : chaque nouveau message du canal Commerce de Kamadan
//    (district anglais américain 1) arrive sous la forme { op: "append", id, timestamp, name, message } ;
//  - on envoie { query, offset, suggest: 0 } → réponse { query, offset, num_results, results: [...] }
//    (25 messages par page, du plus récent au plus ancien ; query vide = derniers messages).

import * as state from '../state.js';
import { notify } from '../native.js';

const URL = 'wss://kamadan.decltype.org/ws/notify/';
export const PAGE_SIZE = 25;

let socket = null;
let status = 'off';           // off | connecting | on
let retry = 1000, retryTimer = 0;
const listeners = new Set();  // (event) => void ; event = { type: 'status'|'append'|'results', ... }
const pending = [];           // requêtes en attente de réponse, dans l'ordre d'envoi
let recent = [];              // derniers messages reçus en direct (le plus récent en premier)

const emit = (e) => listeners.forEach((fn) => { try { fn(e); } catch (err) { console.error(err); } });
const setStatus = (s) => { status = s; emit({ type: 'status', status: s }); };

function connect() {
  clearTimeout(retryTimer);
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) return;
  setStatus('connecting');
  try { socket = new WebSocket(URL); } catch { scheduleRetry(); return; }
  socket.onopen = () => {
    retry = 1000; setStatus('on');
    pending.forEach((p) => { if (!p.sent) { socket.send(JSON.stringify(p.req)); p.sent = true; } });
  };
  socket.onclose = () => { setStatus('off'); pending.forEach((p) => { p.sent = false; }); scheduleRetry(); };
  socket.onerror = () => {};
  socket.onmessage = (ev) => {
    let d;
    try { d = JSON.parse(ev.data); } catch { return; }
    if (d.query !== undefined) {
      const i = pending.findIndex((p) => p.req.query === d.query && Number(p.req.offset) === Number(d.offset));
      const p = i >= 0 ? pending.splice(i, 1)[0] : pending.shift();
      const res = { query: d.query, offset: Number(d.offset), total: Number(d.num_results), results: (d.results || []).map(norm) };
      p?.resolve(res);
      emit({ type: 'results', ...res });
    } else if (d.op === 'append' || d.message) {
      const m = norm(d);
      recent = [m, ...recent].slice(0, 200);
      emit({ type: 'append', message: m });
      checkAlerts(m);
    }
  };
}
function scheduleRetry() {
  clearTimeout(retryTimer);
  if (!listeners.size && !hasAlerts()) return; // personne n'écoute : on reste déconnecté
  retryTimer = setTimeout(connect, retry);
  retry = Math.min(retry * 2, 30000);
}
const norm = (r) => ({ id: Number(r.id), ts: Number(r.timestamp) * 1000, name: r.name || '', message: r.message || '' });

/** S'abonner aux événements (démarre la connexion). Renvoie la fonction de désabonnement. */
export function subscribe(fn) {
  listeners.add(fn);
  connect();
  fn({ type: 'status', status });
  return () => { listeners.delete(fn); };
}
export const getStatus = () => status;
export const getRecent = () => recent;

/** Recherche (query vide = derniers messages). */
export function search(query = '', offset = 0) {
  return new Promise((resolve, reject) => {
    const p = { req: { query, offset, suggest: 0 }, resolve, sent: false };
    pending.push(p);
    connect();
    if (socket?.readyState === WebSocket.OPEN) { socket.send(JSON.stringify(p.req)); p.sent = true; }
    setTimeout(() => { const i = pending.indexOf(p); if (i >= 0) { pending.splice(i, 1); reject(new Error('timeout')); } }, 15000);
  });
}

// ---------------------------------------------------------------- alertes (mots-clés)
const hasAlerts = () => (state.get('gw1TradeAlerts') || []).length > 0;
/** Toutes les expressions d'une alerte doivent apparaître dans le message (insensible à la casse). */
export const matches = (text, q) => {
  const t = String(text).toLowerCase();
  return String(q).toLowerCase().split(/\s+/).filter(Boolean).every((w) => t.includes(w));
};
function checkAlerts(m) {
  const alerts = state.get('gw1TradeAlerts') || [];
  const hit = alerts.find((a) => a.on !== false && matches(m.message, a.q));
  if (hit) notify(`Kamadan — ${hit.q}`, `${m.name} : ${m.message}`);
}
/** À appeler au démarrage : garde la connexion ouverte s'il y a des alertes, même onglet fermé. */
export function startAlertWatch() { if (hasAlerts()) connect(); }

// ---------------------------------------------------------------- prix indiqués dans les messages
// Unités courantes du commerce GW1 : k = milliers de pièces d'or, e = Ectoplasme (Globs of Ectoplasm),
// a = Armbrace of Harrowing, z = clés Zaishen, p/plat = platine.
const PRICE_RE = /(\d+(?:[.,]\d+)?)\s*(k|e|ecto|ectos|a|arm|armbrace|z|zkeys?|plat|p)(?![a-z])(?!\s*=)/gi; // « 8 ecto = 100k » : 8 est une quantité, pas un prix
const UNIT = { k: 'k', e: 'e', ecto: 'e', ectos: 'e', a: 'a', arm: 'a', armbrace: 'a', z: 'z', zkey: 'z', zkeys: 'z', plat: 'p', p: 'p' };
export function extractPrices(message) {
  const out = [];
  for (const m of String(message).matchAll(PRICE_RE)) {
    const v = Number(m[1].replace(',', '.'));
    if (!v || v > 100000) continue;
    out.push({ value: v, unit: UNIT[m[2].toLowerCase()] });
  }
  return out;
}
/** Intention du message (premier mot-clé rencontré) : vente, achat, échange. */
export function intent(msg) {
  const m = /\b(WTS|WTB|WTT|selling|buying)\b/i.exec(msg);
  if (!m) return 'other';
  const k = m[1].toUpperCase();
  return k === 'WTS' || k === 'SELLING' ? 'sell' : k === 'WTB' || k === 'BUYING' ? 'buy' : 'trade';
}
