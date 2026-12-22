// v0.97.2 — fenêtre « Quoi de neuf » : au premier lancement après une mise à jour, les notes de la version
// installée s'affichent une seule fois (appli de bureau, Android et appli en jeu).
// Les notes sont embarquées avec l'appli (src/notes/v<version>.md, les mêmes que dans la release GitHub) :
// rien à télécharger, ça marche hors connexion et dans le jeu.
// Version anglaise facultative : src/notes/v<version>.en.md (sinon le texte français est affiché).

import * as state from './state.js';
import { tr } from './i18n.js';
import { esc } from './util.js';
import { APP_VERSION } from './version.js';

const L = (fr, en) => tr({ fr, en });
// Réglages déjà présents avant ce lancement = l'appli était déjà installée (les versions d'avant la 0.97.2 ne notaient pas leur numéro)
const hadSettings = (() => { try { return !!localStorage.getItem('tc.settings.v1'); } catch { return false; } })();

/** Mini-Markdown des notes : titres « ## », listes « - », gras « ** », paragraphes. */
export function notesToHtml(md) {
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  let html = '';
  let list = false;
  for (const raw of String(md || '').split('\n')) {
    const l = raw.trim();
    const li = /^[-*•]\s+(.*)$/.exec(l);
    if (!li && list) { html += '</ul>'; list = false; }
    if (!l) continue;
    if (li) { if (!list) { html += '<ul>'; list = true; } html += `<li>${inline(li[1])}</li>`; continue; }
    const h = /^#{1,4}\s+(.*)$/.exec(l);
    if (h) html += `<h3>${inline(h[1])}</h3>`;
    else html += `<p>${inline(l)}</p>`;
  }
  return html + (list ? '</ul>' : '');
}

async function loadNotes(version) {
  const get = async (f) => { const r = await fetch(`notes/${f}`, { cache: 'no-store' }); if (!r.ok) throw new Error(String(r.status)); return r.text(); };
  if (state.get('lang') === 'en') { try { return await get(`v${version}.en.md`); } catch { /* repli français */ } }
  return get(`v${version}.md`);
}

/** Au lancement (app.js) : fenêtre affichée si la version a changé depuis le dernier lancement. */
export async function showIfUpdated() {
  const last = state.get('lastVersion');
  state.set('lastVersion', APP_VERSION);
  if (last === APP_VERSION || (!last && !hadSettings)) return; // même version, ou toute première installation
  if (window.__TC_WHATSNEW_OFF__) return;
  let md = '';
  try { md = await loadNotes(APP_VERSION); } catch { return; } // pas de notes pour cette version : rien à montrer
  show(APP_VERSION, md);
}

export function show(version, md) {
  document.querySelector('.wn-modal')?.remove();
  const box = document.createElement('div');
  box.className = 'upd-modal wn-modal';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = `<div class="upd-box wn-box">
    <div class="upd-head">
      <img class="upd-logo" src="assets/logo.png" alt="">
      <div>
        <div class="upd-kicker">${esc(L('Mise à jour installée', 'Update installed'))}</div>
        <h2>${esc(L('Quoi de neuf dans la', 'What’s new in'))} <span class="wn-v">${esc(version)}</span></h2>
      </div>
    </div>
    <div class="wn-notes">${notesToHtml(md)}</div>
    <div class="row upd-btns"><button class="btn primary" id="wn-ok">${esc(L('C’est parti !', 'Let’s go!'))}</button></div>
  </div>`;
  document.body.appendChild(box);
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  box.querySelector('#wn-ok').addEventListener('click', close);
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  document.addEventListener('keydown', onKey);
  box.querySelector('#wn-ok').focus();
}
