// Guild Wars 1 — Kamadan Trade (PRO-05) : connexion au flux public de kamadan.gwtoolbox.com.
// (Jusqu'à la 0.98.0 : kamadan.decltype.org, qui répond toujours mais ne reçoit plus rien depuis le 30/09/2026.)
// Protocole du site (WebSocket wss://kamadan.gwtoolbox.com) :
//  - chaque nouveau message arrive sous la forme { t: horodatage en ms, s: joueur, m: message, r?: horodatage du
//    message identique qu'il remplace } ; d'autres trames (faveur des dieux…) sont ignorées ;
//  - on envoie { query, from?, to? } (ms) → { query, num_results, results: [...] }, 25 messages au plus, du plus
//    récent au plus ancien (100 si la requête est vide). Pas de total ni de décalage : on remonte avec `to`.
//  - la réponse ne rappelle que `query` : une seule demande à la fois, sinon on ne saurait pas les distinguer.

import * as state from '../state.js';
import { notify } from '../native.js';

const URL = 'wss://kamadan.gwtoolbox.com';
export const PAGE_SIZE = 25;
const TIMEOUT = 20000;        // une recherche sans résultat peut prendre plusieurs secondes côté serveur

let socket = null;
let status = 'off';           // off | connecting | on
let retry = 1000, retryTimer = 0;
const listeners = new Set();  // (event) => void ; event = { type: 'status'|'append', ... }
const queue = [];             // demandes à envoyer
let current = null;           // demande en cours
let recent = [];              // derniers messages reçus en direct (le plus récent en premier)

const emit = (e) => listeners.forEach((fn) => { try { fn(e); } catch (err) { console.error(err); } });
const setStatus = (s) => { status = s; emit({ type: 'status', status: s }); };

function connect() {
  clearTimeout(retryTimer);
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) return;
  setStatus('connecting');
  let ws;
  try { ws = new WebSocket(URL); } catch { setStatus('off'); scheduleRetry(); return; }
  socket = ws;
  ws.onopen = () => { if (ws !== socket) return; retry = 1000; setStatus('on'); pump(); };
  ws.onclose = () => {
    if (ws !== socket) return;
    if (current) { queue.unshift(current); current = null; } // renvoyée à la reconnexion
    setStatus('off'); scheduleRetry();
  };
  ws.onerror = () => {};
  ws.onmessage = (ev) => {
    if (ws !== socket) return;
    let d;
    try { d = JSON.parse(ev.data); } catch { return; }
    if (Array.isArray(d?.results)) {
      if (!current || d.query !== current.req.query) return;
      const p = current; current = null;
      p.done(d.results.map(norm).filter((m) => m.id && m.message));
      pump();
    } else if (d?.t && d.m) {
      const m = norm(d);
      recent = [m, ...recent.filter((x) => x.id !== m.replaces)].slice(0, 200);
      emit({ type: 'append', message: m });
      checkAlerts(m);
    }
  };
}
function pump() {
  if (current || !queue.length || socket?.readyState !== WebSocket.OPEN) return;
  current = queue.shift();
  socket.send(JSON.stringify(current.req));
}
function scheduleRetry() {
  clearTimeout(retryTimer);
  if (!listeners.size && !hasAlerts() && !queue.length) return; // personne n'écoute : on reste déconnecté
  retryTimer = setTimeout(connect, retry);
  retry = Math.min(retry * 2, 30000);
}
// l'horodatage (ms) sert d'identifiant, comme sur le site ; crochets échappés et suffixe anti-répétition retirés
const norm = (r) => ({
  id: Number(r.t), ts: Number(r.t), name: String(r.s || '').trim(), replaces: Number(r.r) || 0,
  message: String(r.m || '').replace(/\\(\\|\[|\])/g, '$1').replace(/----\d+$/, '').trim(),
});

/** S'abonner aux événements (démarre la connexion). Renvoie la fonction de désabonnement. */
export function subscribe(fn) {
  listeners.add(fn);
  connect();
  fn({ type: 'status', status });
  return () => { listeners.delete(fn); };
}
export const getStatus = () => status;
export const getRecent = () => recent;

/** Une demande au serveur. urgent : passe devant les pages d'historique en attente. */
function ask(req, urgent) {
  return new Promise((resolve, reject) => {
    const p = { req };
    const timer = setTimeout(() => {
      const i = queue.indexOf(p);
      if (i >= 0) queue.splice(i, 1);
      // réponse trop tardive : on repart d'une connexion neuve pour ne pas la confondre avec la suivante
      if (current === p) { current = null; const old = socket; socket = null; try { old?.close(); } catch { /* déjà fermée */ } connect(); }
      reject(new Error('timeout'));
    }, TIMEOUT);
    p.done = (r) => { clearTimeout(timer); resolve(r); };
    if (urgent) queue.unshift(p); else queue.push(p);
    connect(); pump();
  });
}

/** Minuscules sans accents : « Cératadon » et « ceratadon » sont le même mot. */
export const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const phrasesOf = (q) => [...q.matchAll(/"([^"]+)"/g)].map((m) => fold(m[1]).trim()).filter(Boolean);

/**
 * Recherche (query vide = derniers messages). opts : { before, from (ms), urgent }.
 * Une expression entre guillemets est cherchée mot à mot puis filtrée ici (le site ne sait pas le faire).
 * Renvoie { query, results, next } ; next = valeur de `before` pour la page suivante, null s'il n'y en a pas.
 */
export async function search(query = '', { before = 0, from = 0, urgent = true } = {}) {
  const phrases = phrasesOf(query);
  const q = query.replace(/"/g, ' ').replace(/\s+/g, ' ').trim();
  const results = []; let next = before;
  // avec une expression exacte, on remonte jusqu'à remplir la page (8 demandes au plus)
  for (let i = 0; i < (phrases.length ? 8 : 1); i++) {
    const req = { query: q }; if (next) req.to = next; if (from) req.from = from;
    const page = await ask(req, urgent);
    results.push(...page.filter((m) => { const l = fold(m.message); return phrases.every((x) => l.includes(x)); }));
    const last = page[page.length - 1];
    const more = q && page.length >= PAGE_SIZE && last.ts !== next;
    next = more ? last.ts : null;
    if (!next || results.length >= PAGE_SIZE) break;
  }
  return { query, results, next };
}

// ---------------------------------------------------------------- alertes (mots-clés)
const hasAlerts = () => (state.get('gw1TradeAlerts') || []).length > 0;
/** Tous les mots (ou expressions entre guillemets) doivent apparaître dans le message, sans tenir compte des accents ni de la casse. */
export const matches = (text, q) => {
  const l = fold(text);
  const words = fold(q).replace(/"([^"]+)"/g, ' ').replace(/"/g, ' ').split(/\s+/).filter(Boolean);
  return phrasesOf(String(q)).every((x) => l.includes(x)) && words.every((w) => l.includes(w));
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
