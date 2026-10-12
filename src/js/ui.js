// Petits composants d'interface partagés.

import { esc } from './util.js';
import { t } from './i18n.js';
import { session, has } from './session.js';
import * as api from './api.js';
import * as native from './native.js';
import * as state from './state.js';

export function toast(msg, type = 'info', ms = 3200) {
  const zone = document.getElementById('toast-zone');
  const el = document.createElement('div');
  el.className = `toast ${type === 'error' ? 'err' : ''}`;
  el.innerHTML = msg;
  zone.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

export const loading = (label = t('common.loading')) => `<div class="loading"><span class="spinner"></span>${esc(label)}</div>`;

export function errorBox(e) {
  const msg = e instanceof api.ApiError
    ? (e.status === 401 || e.status === 403 ? t('err.auth') : `${t('err.api')} (${e.status}) — ${e.message}`)
    : `${t('err.network')} — ${e.message || e}`;
  return `<div class="notice warn">${esc(msg)}</div>`;
}

/** Bloc affiché si la clé API manque ou n'a pas les permissions demandées. Renvoie '' si tout va bien. */
export function keyGate(perms = []) {
  if (session.status === 'none' || !session.key) {
    return `<div class="notice">${esc(t('key.needed'))} <a href="#/settings">${esc(t('key.goSettings'))}</a></div>`;
  }
  if (session.status === 'invalid') {
    return `<div class="notice warn">${esc(t('key.invalid'))} <a href="#/settings">${esc(t('key.goSettings'))}</a></div>`;
  }
  const missing = perms.filter((p) => !has(p) && session.status !== 'offline');
  if (missing.length) {
    return `<div class="notice warn">${esc(t('key.missing'))} : <b>${esc(missing.join(', '))}</b>. <a href="#/settings">${esc(t('key.goSettings'))}</a></div>`;
  }
  return '';
}

/** Mention de la dernière synchronisation (CDCF § 5.4). */
export function syncNote(path) {
  const s = api.lastSync(path);
  if (!s) return '';
  const d = new Date(s.t);
  const txt = `${t('common.lastSync')} ${d.toLocaleTimeString()}${s.stale ? ` — ${t('common.offlineData')}` : ''}`;
  return `<span class="small ${s.stale ? '' : 'muted'}" style="${s.stale ? 'color:var(--warn)' : ''}">${esc(txt)}</span>`;
}

export async function copyWithToast(text, extra = '') {
  const ok = await native.copyText(text);
  // v0.90.2 — appli dans le jeu : le code de discussion copié va aussi dans la barre de discussion du jeu
  const code = String(text).trim();
  if (native.inGame && state.get('chatInsert') !== false && /^\[&[A-Za-z0-9+/=]+\]$/.test(code) && await native.chatInsert(code)) {
    toast(`${esc(t('common.copiedChat'))} <b>${esc(code)}</b>${extra ? `<div class="small muted">${esc(extra)}</div>` : ''}`);
    return;
  }
  toast(ok ? `${esc(t('common.copied'))} <b>${esc(text)}</b>${extra ? `<div class="small muted">${esc(extra)}</div>` : ''}` : esc(t('common.copyFail')), ok ? 'info' : 'error');
}
