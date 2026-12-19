// Réglages : clé API (CPT-01), langue, thème, alertes, affichage (AFF-01..03), cache, mentions légales.

import { current as gw1Current } from '../gw1-themes.js';
import { choice as gw2Choice } from '../gw2-themes.js';
import { current as gw3Current } from '../gw3-themes.js';
import * as state from '../state.js';
import * as api from '../api.js';
import * as native from '../native.js';
import { t } from '../i18n.js';
import { esc } from '../util.js';
import { toast } from '../ui.js';
import { arcCardHtml, bindArcCard, ingameCardHtml } from '../arcdps.js';
import { session, activate, remove, onSession } from '../session.js';
import { APP_VERSION } from '../version.js';
import * as updater from '../updater.js';

export async function mount(root) {
  const render = () => {
    const s = state.all();
    const statusLine = {
      none: t('key.none'), checking: t('key.checking'), invalid: `${t('key.invalid')} (${session.error || ''})`,
      offline: t('key.offline'), ok: `${t('key.connected')} : ${session.account}`,
    }[session.status];
    root.innerHTML = `
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(340px,1fr))">
        <div class="card stack">
          <h2>${esc(t('settings.apiKey'))}</h2>
          <p class="small muted">${esc(t('settings.apiKeyHelp'))} <a href="https://account.arena.net/applications" target="_blank" rel="noopener">account.arena.net/applications</a></p>
          <p class="small">${esc(t('settings.permissions'))} : <code>${api.REQUIRED_PERMISSIONS.join(', ')}</code></p>
          <div class="row">
            <input class="input" id="st-key" type="password" placeholder="XXXXXXXX-XXXX-...." style="flex:1" autocomplete="off" spellcheck="false">
            <button class="btn primary" id="st-save">${esc(t('settings.saveKey'))}</button>
          </div>
          <div class="row small"><span class="dot ${session.status === 'ok' ? 'ok' : session.status === 'invalid' ? 'err' : session.status === 'none' ? '' : 'warn'}"></span>${esc(statusLine)}</div>
          ${session.status === 'ok' && session.missing.length ? `<div class="notice warn small">${esc(t('key.missing'))} : <b>${esc(session.missing.join(', '))}</b></div>` : ''}
          ${session.key ? `<div class="row"><button class="btn danger" id="st-del">${esc(t('settings.deleteKey'))}</button></div>` : ''}
          <p class="small muted">${esc(native.isDesktop ? t(native.isMobile ? 'settings.keyStorageMobile' : 'settings.keyStorageDesktop') : t('settings.keyStorageBrowser'))}</p>
        </div>

        <div class="card stack">
          <h2>${esc(t('settings.general'))}</h2>
          <label class="row">${esc(t('settings.language'))}
            <select class="input" id="st-lang"><option value="fr">Français</option><option value="en">English</option></select></label>
          <label class="row">${esc(t('settings.theme'))}
            <select class="input" id="st-theme"><option value="dark">${esc(t('settings.dark'))}</option><option value="light">${esc(t('settings.light'))}</option></select></label>
          <label class="row"><input type="checkbox" id="st-sobre" ${s.sobre ? 'checked' : ''}> ${esc(t('settings.sobre'))}</label>
          <p class="small muted">${esc(t('settings.sobreHelp'))}</p>
        </div>

        <div class="card stack">
          <h2>${esc(t('settings.alerts'))}</h2>
          <label class="row">${esc(t('timers.alertLead'))}
            <select class="input" id="st-lead">${[5, 10, 15].map((m) => `<option value="${m}">${m} min</option>`).join('')}</select></label>
          <label class="row"><input type="checkbox" id="st-notify" ${s.alertNotify ? 'checked' : ''}> ${esc(t('settings.systemNotif'))}</label>
          <label class="row"><input type="checkbox" id="st-gw2n" ${s.gw2NewsNotify !== false ? 'checked' : ''}> ${esc(t('settings.gw2Notif'))}</label>
          <label class="row"><input type="checkbox" id="st-gw1n" ${s.gw1NewsNotify !== false ? 'checked' : ''}> ${esc(t('settings.gw1Notif'))}</label>
          <label class="row"><input type="checkbox" id="st-gw3" ${s.gw3Notify !== false ? 'checked' : ''}> ${esc(t('settings.gw3Notif'))}</label>
          <label class="row"><input type="checkbox" id="st-sound" ${s.alertSound ? 'checked' : ''}> ${esc(t('settings.sound'))}</label>
          <label class="row">${esc(t('settings.volume'))} <input type="range" id="st-vol" min="0" max="1" step="0.05" value="${s.alertVolume}" style="flex:1">
            <button class="btn" id="st-test">${esc(t('settings.test'))}</button></label>
          <p class="small muted">${esc(t('settings.alertsHelp'))}</p>
        </div>

        <div class="card stack">
          <h2>${esc(t('settings.display'))}</h2>
          <label class="row"><input type="checkbox" id="st-compact" ${s.compact ? 'checked' : ''}> ${esc(t('display.compact'))}</label>
          <label class="row"><input type="checkbox" id="st-fx" ${s.fx !== false ? 'checked' : ''}> ${esc(t('display.fx'))}</label>
          <label class="row">${esc(t('display.gw1Theme'))}
            <select class="input" id="st-gw1theme" style="flex:1">
              ${['tyrie', 'cantha', 'elona', 'eotn'].map((v) => `<option value="${v}" ${gw1Current() === v ? 'selected' : ''}>${esc(t('gw1theme.' + v))} — ${esc(t('gw1theme.fx.' + v))}</option>`).join('')}
            </select></label>
          <label class="row">${esc(t('display.gw2Theme'))}
            <select class="input" id="st-gw2theme" style="flex:1">
              ${['castora', 'janthir', 'horn', 'cantha', 'desert', 'maguuma', 'arche', 'random', 'aquarelle'].map((v) => `<option value="${v}" ${gw2Choice() === v ? 'selected' : ''}>${esc(t('gw2theme.' + v))}</option>`).join('')}
            </select></label>
          <label class="row">${esc(t('display.gw3Theme'))}
            <select class="input" id="st-gw3theme" style="flex:1">
              ${['orr', 'violet'].map((v) => `<option value="${v}" ${gw3Current() === v ? 'selected' : ''}>${esc(t('gw3theme.' + v))} — ${esc(t('gw3theme.fx.' + v))}</option>`).join('')}
            </select></label>
          <label class="row"><input type="checkbox" id="st-gw2fx" ${s.gw2Fx !== false ? 'checked' : ''}> ${esc(t('gw2theme.anim'))}</label>
          <label class="row"><input type="checkbox" id="st-snow" ${s.gw1Snow !== false ? 'checked' : ''}> ${esc(t('gw1theme.particles'))}</label>
          <label class="row desk-only">${esc(t('settings.transparency'))}
            <input type="range" id="st-op" min="0.2" max="1" step="0.05" value="${s.opacity}" style="flex:1" ${native.isDesktop ? '' : ''}>
            <span class="mono small" id="st-op-v">${Math.round((1 - s.opacity) * 100)} %</span></label>
          <p class="small muted desk-only">${esc(t('overlay.winResetHelp'))} <button class="btn small" id="st-win-reset" ${native.isDesktop ? '' : 'disabled'}>${esc(t('overlay.winReset'))}</button></p>
          ${native.isDesktop ? '' : `<p class="small muted">${esc(t('settings.desktopOnly'))}</p>`}
        </div>

        ${native.canOverlay ? ingameCardHtml() + arcCardHtml(s) : ''}
        ${native.inGame ? `<div class="card stack">
          <h2>${esc(t('ig.title'))}</h2>
          <label class="row"><input type="checkbox" id="st-chat" ${s.chatInsert !== false ? 'checked' : ''}> ${esc(t('ig.chat'))}</label>
          <p class="small muted">${esc(t('ig.chatHelp'))}</p>
          <label class="row">${esc(t('ig.opacity'))}
            <input type="range" id="st-igop" min="0.2" max="1" step="0.05" value="${s.igOpacity ?? 1}" style="flex:1">
            <span class="mono small" id="st-igop-v">${Math.round((1 - (s.igOpacity ?? 1)) * 100)} %</span></label>
          <p class="small muted">${esc(t('ig.opacityHelp'))}</p>
          <p class="small muted">${esc(t('ig.escHelp'))}</p>
        </div>` : ''}

        ${updater.settingsCardHtml()}

        <div class="card stack">
          <h2>${esc(t('settings.data'))}</h2>
          <p class="small muted">${esc(t('settings.cacheHelp'))}</p>
          <div class="row">
            <button class="btn" id="st-clear">${esc(t('settings.clearCache'))}</button>
            <button class="btn danger" id="st-reset">${esc(t('settings.resetAll'))}</button>
          </div>
        </div>

        <div class="card stack">
          <h2>${esc(t('settings.about'))}</h2>
          <p class="small">Tyria Companion ${esc(APP_VERSION)} — ${esc(t('settings.aboutText'))}</p>
          <p class="small muted">${esc(t('settings.legal'))}</p>
        </div>
      </div>`;

    const $ = (id) => root.querySelector(id);
    $('#st-lang').value = s.lang;
    $('#st-theme').value = s.theme;
    $('#st-lead').value = String(s.alertMinutes);

    $('#st-save').addEventListener('click', async () => {
      const key = $('#st-key').value.trim();
      if (!key) return;
      $('#st-save').disabled = true;
      await activate(key);
      if (session.status === 'ok') toast(`✔ ${esc(t('key.connected'))} : <b>${esc(session.account)}</b>`);
      else if (session.status === 'invalid') toast(esc(t('key.invalid')), 'error');
      else toast(esc(t('key.offline')), 'error');
    });
    $('#st-del')?.addEventListener('click', async () => { await remove(); toast(esc(t('settings.keyDeleted'))); });
    $('#st-lang').addEventListener('change', (e) => state.set('lang', e.target.value));
    $('#st-theme').addEventListener('change', (e) => state.set('theme', e.target.value));
    $('#st-sobre').addEventListener('change', (e) => state.set('sobre', e.target.checked));
    $('#st-lead').addEventListener('change', (e) => state.set('alertMinutes', Number(e.target.value)));
    $('#st-notify').addEventListener('change', (e) => state.set('alertNotify', e.target.checked));
    $('#st-gw2n').addEventListener('change', (e) => state.set('gw2NewsNotify', e.target.checked));
    $('#st-gw1n').addEventListener('change', (e) => state.set('gw1NewsNotify', e.target.checked));
    $('#st-gw3').addEventListener('change', (e) => state.set('gw3Notify', e.target.checked));
    $('#st-sound').addEventListener('change', (e) => state.set('alertSound', e.target.checked));
    $('#st-vol').addEventListener('input', (e) => state.set('alertVolume', Number(e.target.value)));
    $('#st-test').addEventListener('click', () => { native.beep(state.get('alertVolume')); if (state.get('alertNotify')) native.notify('Tyria Companion', t('settings.testNotif')); });
    $('#st-fx').addEventListener('change', (e) => state.set('fx', e.target.checked));
    $('#st-gw1theme').addEventListener('change', (e) => state.set('gw1Theme', e.target.value));
    $('#st-gw2theme').addEventListener('change', (e) => state.set('gw2Theme', e.target.value));
    $('#st-gw3theme').addEventListener('change', (e) => state.set('gw3Theme', e.target.value));
    $('#st-gw2fx').addEventListener('change', (e) => state.set('gw2Fx', e.target.checked));
    $('#st-snow').addEventListener('change', (e) => state.set('gw1Snow', e.target.checked));
    $('#st-compact').addEventListener('change', async (e) => { const { setCompact } = await import('../app.js'); setCompact(e.target.checked); });
    $('#st-op').addEventListener('input', (e) => { state.set('opacity', Number(e.target.value)); $('#st-op-v').textContent = `${Math.round((1 - e.target.value) * 100)} %`; });
    $('#st-win-reset')?.addEventListener('click', async () => { await (await import('../overlay.js')).resetWindow(); toast(esc(t('overlay.winResetDone'))); });
    $('#st-chat')?.addEventListener('change', (e) => state.set('chatInsert', e.target.checked));
    $('#st-igop')?.addEventListener('input', (e) => { state.set('igOpacity', Number(e.target.value)); $('#st-igop-v').textContent = `${Math.round((1 - e.target.value) * 100)} %`; native.setIngameOpacity(e.target.value); });
    bindArcCard(root);
    updater.bindSettingsCard(root);
    $('#st-clear').addEventListener('click', async () => { await api.clearCache(); toast(esc(t('settings.cacheCleared'))); });
    $('#st-reset').addEventListener('click', async () => {
      if (!window.confirm(t('settings.resetConfirm'))) return;
      await remove(); await api.clearCache(); state.resetAll(); toast(esc(t('settings.resetDone')));
    });
  };
  render();
  const off = onSession(render);
  const offUpd = updater.onStatus(() => { if (root.isConnected) render(); });
  return () => { off?.(); offUpd(); };
}
