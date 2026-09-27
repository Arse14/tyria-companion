// Session du joueur : clé API chargée, compte, permissions (CPT-01).

import * as api from './api.js';
import * as native from './native.js';

export const session = { key: null, account: null, permissions: [], missing: [], status: 'none', error: null };
const listeners = new Set();
export const onSession = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((fn) => fn(session));

export const has = (perm) => session.status === 'ok' && session.permissions.includes(perm);

export async function init() {
  try {
    const key = await native.loadApiKey();
    if (key) await activate(key, { save: false });
  } catch (e) {
    console.warn('Lecture de la clé impossible', e);
  }
  emit();
}

/** Vérifie puis active une clé. Lève une erreur si la clé est invalide. */
export async function activate(key, { save = true } = {}) {
  key = key.trim();
  session.status = 'checking';
  emit();
  api.setKey(key);
  session.key = key;
  try {
    const info = await api.checkKey(key);
    Object.assign(session, { account: info.account, permissions: info.permissions, missing: info.missing, status: 'ok', error: null });
    if (save) await native.saveApiKey(key);
  } catch (e) {
    if (e instanceof api.ApiError) {
      // Clé refusée par l'API
      Object.assign(session, { account: null, permissions: [], missing: [], status: 'invalid', error: e.message });
      if (save) { api.setKey(null); session.key = null; }
    } else {
      // Réseau indisponible : on garde la clé, les données en cache restent consultables
      Object.assign(session, { status: 'offline', error: e.message, permissions: api.REQUIRED_PERMISSIONS, missing: [] });
      if (save) await native.saveApiKey(key);
    }
  }
  emit();
  return session;
}

export async function remove() {
  await native.deleteApiKey();
  await api.clearCache('account');
  api.setKey(null);
  Object.assign(session, { key: null, account: null, permissions: [], missing: [], status: 'none', error: null });
  emit();
}
