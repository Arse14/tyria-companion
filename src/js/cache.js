// Cache local persistant (IndexedDB) — CDCF § 5.3 / 5.4.
// Chaque entrée : { k, t (timestamp d'écriture), d (données) }.
// Repli en mémoire si IndexedDB est indisponible.

const DB_NAME = 'tyria-companion';
const STORE = 'cache';
let dbPromise = null;
const mem = new Map();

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

export async function getEntry(k) {
  if (mem.has(k)) return mem.get(k);
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    const req = db.transaction(STORE).objectStore(STORE).get(k);
    req.onsuccess = () => { if (req.result) mem.set(k, req.result); resolve(req.result || null); };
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

export async function put(k, d) {
  const e = { k, t: Date.now(), d };
  mem.set(k, e);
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
