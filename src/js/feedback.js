// Signalement d'erreur / de bug (v0.74) — demande utilisateur : « un bouton pour signaler une erreur, mis en avant
// partout sur l'appli ; un formulaire apparaît pour signaler le bug ou l'inexactitude ; tout est renvoyé à
// contactbsgaming@gmail.com ».
// Pas de serveur : le rapport part par la messagerie de l'utilisateur (lien mailto: ouvert par le système) ;
// repli « Copier le rapport » pour le coller où l'on veut. Le bouton du bandeau est présent sur toutes les pages,
// les guides End-Game l'appellent avec leur contexte (openFeedback({ context, subject })).

import { $, esc } from './util.js';
import { getLang, t } from './i18n.js';
import { toast } from './ui.js';
import * as native from './native.js';
import { APP_VERSION } from './version.js';

export const FEEDBACK_EMAIL = 'contactbsgaming@gmail.com';

const S = (fr, en) => (getLang() === 'en' ? en : fr);

const KINDS = [
  { id: 'bug', fr: 'Bug / dysfonctionnement', en: 'Bug / malfunction', icon: '🐞' },
  { id: 'info', fr: 'Information inexacte', en: 'Inaccurate information', icon: '📝' },
  { id: 'idea', fr: 'Suggestion', en: 'Suggestion', icon: '💡' },
];

/** Contexte automatique : où est l'utilisateur, sur quoi, avec quelle version. */
function autoContext() {
  const game = document.body.dataset.game || '';
  const title = $('#page-title')?.textContent?.trim() || '';
  const eyebrow = $('#page-eyebrow')?.textContent?.trim() || '';
  return {
    where: [eyebrow, title].filter(Boolean).join(' › '),
    hash: location.hash || '#/',
    game,
    version: APP_VERSION,
    platform: native.isDesktop ? (native.isMobile ? 'Android' : 'Windows') : S('navigateur (aperçu)', 'browser (preview)'),
    lang: getLang(),
    theme: document.documentElement.dataset.theme || document.body.dataset.theme || '—',
    screen: `${window.innerWidth}×${window.innerHeight}`,
    ua: navigator.userAgent,
  };
}

function buildReport({ kind, where, text, expected, tech }, ctx) {
  const k = KINDS.find((x) => x.id === kind) || KINDS[0];
  const lines = [
    `${S('Type', 'Type')} : ${S(k.fr, k.en)}`,
    `${S('Où', 'Where')} : ${where || ctx.where || '—'}`,
    '',
    `${S('Description', 'Description')} :`,
    text.trim(),
  ];
  if (expected?.trim()) lines.push('', `${S('Attendu / source', 'Expected / source')} :`, expected.trim());
  if (tech) {
    lines.push('', '--- ' + S('Infos techniques', 'Technical info') + ' ---',
      `Tyria Companion ${ctx.version} · ${ctx.platform} · ${ctx.lang} · ${S('thème', 'theme')} ${ctx.theme} · ${ctx.screen}`,
      `${S('Écran', 'Screen')} : ${ctx.hash}${ctx.game ? ` (${ctx.game})` : ''}`,
      ctx.ua);
  }
  return lines.join('\n');
}

let modal = null;

/**
 * Ouvre le formulaire de signalement.
 * @param {{ context?: string, subject?: string, kind?: 'bug'|'info'|'idea' }} opts
 *   context : texte pré-rempli du champ « Où » (ex. « Guide : Sabetha ») ; subject : complément du sujet du mail.
 */
export function openFeedback(opts = {}) {
  closeFeedback();
  const ctx = autoContext();
  const where = opts.context || ctx.where;
  const kind0 = opts.kind || 'info';
  modal = document.createElement('div');
  modal.className = 'fb-modal';
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'fb-title');
  modal.innerHTML = `
    <form class="fb-box" novalidate>
      <button type="button" class="fb-x" aria-label="${esc(S('Fermer', 'Close'))}">✕</button>
      <h2 id="fb-title">${esc(S('Signaler une erreur', 'Report an error'))}</h2>
      <p class="fb-lead">${esc(S('Un bug, une information inexacte, une idée ? Décrivez-la en quelques lignes : le rapport part par votre messagerie à', 'A bug, an inaccuracy, an idea? Describe it in a few lines: the report goes through your mail app to'))} <b>${FEEDBACK_EMAIL}</b>.</p>
      <div class="fb-kinds" role="radiogroup">
        ${KINDS.map((k) => `<label class="fb-kind ${k.id === kind0 ? 'on' : ''}"><input type="radio" name="kind" value="${k.id}" ${k.id === kind0 ? 'checked' : ''}><i>${k.icon}</i><span>${esc(S(k.fr, k.en))}</span></label>`).join('')}
      </div>
      <label class="fb-field"><span>${esc(S('Où ? (écran, guide, onglet…)', 'Where? (screen, guide, tab…)'))}</span><input name="where" value="${esc(where)}" autocomplete="off"></label>
      <label class="fb-field"><span>${esc(S('Description', 'Description'))} <em>*</em></span><textarea name="text" rows="5" required placeholder="${esc(S('Ce qui se passe, ce qui est faux, ou ce que vous aimeriez voir…', 'What happens, what is wrong, or what you would like to see…'))}"></textarea></label>
      <label class="fb-field"><span>${esc(S('Ce qui était attendu, ou la source (wiki, Hardstuck…)', 'What was expected, or the source (wiki, Hardstuck…)'))}</span><textarea name="expected" rows="2"></textarea></label>
      <label class="fb-check"><input type="checkbox" name="tech" checked> <span>${esc(S('Joindre les infos techniques (version, plateforme, écran) — aucune donnée de compte ni clé API', 'Attach technical info (version, platform, screen) — no account data or API key'))}</span></label>
      <div class="fb-foot">
        <small class="muted">${esc(S('Vous pouvez aussi copier le rapport et l’envoyer vous-même.', 'You can also copy the report and send it yourself.'))}</small>
        <div class="fb-actions">
          <button type="button" class="btn" data-act="copy">${esc(S('Copier le rapport', 'Copy report'))}</button>
          <button type="submit" class="btn primary">${esc(S('Envoyer par e-mail', 'Send by e-mail'))}</button>
        </div>
      </div>
    </form>`;
  document.body.appendChild(modal);
  const form = modal.querySelector('form');
  const read = () => ({ kind: form.kind.value, where: form.where.value, text: form.text.value, expected: form.expected.value, tech: form.tech.checked });
  const validate = () => { if (!form.text.value.trim()) { form.text.focus(); toast(S('Décrivez le problème en quelques mots.', 'Describe the problem in a few words.'), 'warn'); return false; } return true; };
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.fb-x')) closeFeedback(); });
  modal.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener('change', () => { modal.querySelectorAll('.fb-kind').forEach((l) => l.classList.toggle('on', l.querySelector('input').checked)); }));
  form.querySelector('[data-act="copy"]').addEventListener('click', async () => {
    if (!validate()) return;
    const ok = await native.copyText(`${S('À', 'To')} : ${FEEDBACK_EMAIL}\n${S('Sujet', 'Subject')} : ${subject(read(), opts)}\n\n${buildReport(read(), ctx)}`);
    toast(ok ? S('Rapport copié : collez-le dans un e-mail à ', 'Report copied: paste it into an e-mail to ') + FEEDBACK_EMAIL : t('common.copyFail'), ok ? 'ok' : 'error');
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;
    const d = read();
    const url = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject(d, opts))}&body=${encodeURIComponent(buildReport(d, ctx))}`;
    native.openUrl(url);
    toast(S('Votre messagerie s’ouvre avec le rapport. Merci !', 'Your mail app opens with the report. Thank you!'), 'ok', 4500);
    closeFeedback();
  });
  document.addEventListener('keydown', onKey);
  setTimeout(() => form.text.focus(), 30);
}

function subject(d, opts) {
  const k = KINDS.find((x) => x.id === d.kind) || KINDS[0];
  const tag = { bug: 'Bug', info: S('Inexactitude', 'Inaccuracy'), idea: S('Suggestion', 'Suggestion') }[k.id];
  return `[Tyria Companion ${APP_VERSION}] ${tag} — ${opts.subject || d.where || S('général', 'general')}`.slice(0, 180);
}

function onKey(e) { if (e.key === 'Escape') closeFeedback(); }
export function closeFeedback() { if (modal) { modal.remove(); modal = null; document.removeEventListener('keydown', onKey); } }

/** Bouton du bandeau + délégation ; renvoie la fonction de re-libellé (à rappeler au changement de langue). `data-report` (les guides et pages peuvent poser `<button data-report="Guide : Sabetha">`). */
export function installFeedback() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-report]');
    if (!b) return;
    e.preventDefault();
    openFeedback({ context: b.dataset.report, subject: b.dataset.reportSubject || b.dataset.report, kind: b.dataset.reportKind || 'info' });
  });
  const btn = $('#btn-report');
  if (!btn) return () => {};
  btn.addEventListener('click', () => openFeedback());
  const relabel = () => { btn.title = S('Signaler une erreur ou un bug', 'Report an error or a bug'); btn.setAttribute('aria-label', btn.title); const l = btn.querySelector('span'); if (l) l.textContent = S('Signaler', 'Report'); };
  relabel();
  return relabel;
}
