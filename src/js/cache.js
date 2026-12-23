// Cache local persistant (IndexedDB) — CDCF § 5.3 / 5.4.
// Chaque entrée : { k, t (timestamp d'écriture), d (données) }.
// Repli en mémoire si IndexedDB est indisponible.

import { Lru } from './util.js';

const DB_NAME = 'tyria-companion';
const STORE = 'cache';
let dbPromise = null;
// v0.96 — copie en mémoire bornée : elle gardait toutes les entrées lues pendant la session (fiches d'objets,
// succès, carte du monde de plusieurs Mo…) alors qu'IndexedDB les sert déjà rapidement.
const mem = new Lru(2500);

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'k' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

/** opt.memo === false : grosse entrée lue une fois (carte du monde), pas gardée en mémoire. */
export async function getEntry(k, opt = {}) {
  if (mem.has(k)) return mem.get(k);
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    const req = db.transaction(STORE).objectStore(STORE).get(k);
    req.onsuccess = () => { if (req.result && opt.memo !== false) mem.set(k, req.result); resolve(req.result || null); };
    req.onerror = () => resolve(null);
  });
}

export async function getMany(keys) {
  const out = new Map();
  const missing = [];
  keys.forEach((k) => (mem.has(k) ? out.set(k, mem.get(k)) : missing.push(k)));
  if (!missing.length) return out;
  const db = await open();
  if (!db) return out;
  await new Promise((resolve) => {
    const store = db.transaction(STORE).objectStore(STORE);
    let left = missing.length;
    missing.forEach((k) => {
      const req = store.get(k);
      req.onsuccess = () => { if (req.result) { mem.set(k, req.result); out.set(k, req.result); } if (--left === 0) resolve(); };
      req.onerror = () => { if (--left === 0) resolve(); };
    });
  });
  return out;
}

export async function put(k, d, opt = {}) {
  const e = { k, t: Date.now(), d };
  if (opt.memo !== false) mem.set(k, e); else mem.delete(k);
  const db = await open();
  if (!db) return;
  db.transaction(STORE, 'readwrite').objectStore(STORE).put(e);
}

export async function putMany(pairs) {
  const t = Date.now();
  pairs.forEach(([k, d]) => mem.set(k, { k, t, d }));
  const db = await open();
  if (!db) return;
  const store = db.transaction(STORE, 'readwrite').objectStore(STORE);
  pairs.forEach(([k, d]) => store.put({ k, t, d }));
}

/** Supprime les entrées dont la clé commence par prefix (toutes si prefix vide). */
export async function clear(prefix = '') {
  [...mem.keys()].forEach((k) => k.startsWith(prefix) && mem.delete(k));
  const db = await open();
  if (!db) return;
  const store = db.transaction(STORE, 'readwrite').objectStore(STORE);
  if (!prefix) { store.clear(); return; }
  const req = store.openCursor();
  req.onsuccess = () => {
    const cur = req.result;
    if (!cur) return;
    if (String(cur.key).startsWith(prefix)) cur.delete();
    cur.continue();
  };
}

// v0.92 — purge au démarrage (une fois, en arrière-plan, sans bloquer) des entrées de plus de 30 jours :
// données d'anciens patchs, de clés API ou de langues plus utilisées.
const MAX_AGE = 30 * 86400e3;
let purged = false;
export function purgeOld() {
  if (purged) return;
  purged = true;
  const run = async () => {
    const db = await open();
    if (!db) return;
    const limit = Date.now() - MAX_AGE;
    try {
      const req = db.transaction(STORE, 'readwrite').objectStore(STORE).openCursor();
      req.onsuccess = () => {
        const cur = req.result;
        if (!cur) return;
        if (!(cur.value?.t >= limit)) { mem.delete(cur.key); cur.delete(); }
        cur.continue();
      };
    } catch { /* base indisponible : rien à purger */ }
  };
  const later = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 30e3 }) : (fn) => setTimeout(fn, 15e3);
  setTimeout(() => later(() => { run().catch(() => {}); }), 10e3);
}
if (typeof window !== 'undefined') purgeOld();
