// Signalement d'erreur / de bug (v0.74) — demande utilisateur : « un bouton pour signaler une erreur, mis en avant
// partout sur l'appli ; un formulaire apparaît pour signaler le bug ou l'inexactitude ; tout est renvoyé à
// contactbsgaming@gmail.com ».
// v0.84 — envoi direct depuis l'appli (demande : « le signalement part de l'appli vers ma boîte mail, sans ouvrir de
// messagerie ») via le relais Web3Forms (https://web3forms.com, gratuit 250 envois / mois) : POST JSON vers
// api.web3forms.com/submit avec la clé d'accès du compte contactbsgaming@gmail.com. La clé d'accès Web3Forms est un
// identifiant public (elle ne permet que d'envoyer vers cette adresse) : elle peut figurer dans l'appli.
// Garde-fous : champ piège invisible (botcheck), 20 caractères minimum, 4 000 maximum, un envoi par minute et 10 par
// jour sur l'appareil ; hors ligne ou erreur → le rapport est mis en file et renvoyé au prochain démarrage.
// Tant que FEEDBACK_KEY est vide (ou en dernier recours), l'ancien chemin reste : messagerie (mailto:) ou « Copier ».
// Le bouton du bandeau est présent sur toutes les pages, les guides l'appellent avec leur contexte (openFeedback).

import { $, esc } from './util.js';
import { getLang, t } from './i18n.js';
import { toast } from './ui.js';
import * as native from './native.js';
import { APP_VERSION } from './version.js';

export const FEEDBACK_EMAIL = 'contactbsgaming@gmail.com';
/** Clé d'accès Web3Forms liée à FEEDBACK_EMAIL (à créer sur web3forms.com). Vide = envoi par la messagerie. */
export const FEEDBACK_KEY = 'd0e72484-cdc1-466f-9843-f9cd4d1975a0';
const ENDPOINT = 'https://api.web3forms.com/submit';
const QUEUE_KEY = 'tc.fbQueue', RATE_KEY = 'tc.fbSent';
const MIN_LEN = 20, MAX_LEN = 4000, PER_MIN = 1, PER_DAY = 10;

const S = (fr, en) => (getLang() === 'en' ? en : fr);

// v0.84 — partie de l'appli concernée : étiquette normalisée dans le sujet du mail (« [GW2-ENDGAME] »), pour trier
// les signalements d'un coup d'œil (et poser des filtres Gmail). Présélection d'après la page ouverte.
const TOPICS = [
  { game: 'Guild Wars 2', items: [['gw2-start', 'GW2-DEBUT'], ['gw2-news', 'GW2-NEWS'], ['timers', 'GW2-TIMERS'], ['account', 'GW2-COMPTE'], ['builds', 'GW2-BUILDS'], ['gw2-grimoire', 'GW2-GRIMOIRE'], ['map', 'GW2-CARTE'], ['endgame', 'GW2-ENDGAME'], ['achievements', 'GW2-SUCCES'], ['masteries', 'GW2-MAITRISE'], ['mounts', 'GW2-MONTURES'], ['armory', 'GW2-ARMURERIE'], ['wizards-vault', 'GW2-SORCIERS'], ['trading', 'GW2-HDV'], ['crafting', 'GW2-ARTISANAT']] },
  { game: 'Guild Wars', items: [['gw1-news', 'GW1-NEWS'], ['gw1-start', 'GW1-DEBUT'], ['gw1-afterlife', 'GW1-AFTERLIFE'], ['gw1-skills', 'GW1-GRIMOIRE'], ['gw1-builds', 'GW1-BUILDS'], ['gw1-heroes', 'GW1-HEROS'], ['gw1-map', 'GW1-CARTE'], ['gw1-endgame', 'GW1-ENDGAME'], ['gw1-titles', 'GW1-TITRES'], ['gw1-hom', 'GW1-PANTHEON'], ['gw1-trade', 'GW1-COMMERCE']] },
  { game: 'Guild Wars 3', items: [['gw3-home', 'GW3-NOUVELLES'], ['gw3-news', 'GW3-NEWS'], ['gw3-videos', 'GW3-VIDEOS'], ['gw3-known', 'GW3-SAVOIR'], ['gw3-species', 'GW3-ESPECES'], ['gw3-lore', 'GW3-LORE'], ['gw3-ages', 'GW3-ORR'], ['gw3-gallery', 'GW3-GALERIE'], ['gw3-legacy', 'GW3-HERITAGE'], ['gw3-sites', 'GW3-SITES']] },
  { game: null, items: [['settings', 'APP-REGLAGES'], ['@api', 'APP-CLE-API'], ['@app', 'APP-GENERAL']] },
];
const TOPIC_LABEL = { '@api': ['Clé API, données du compte', 'API key, account data'], '@app': ['Appli en général (installation, mise à jour, lenteur, affichage…)', 'App in general (install, update, slowness, display…)'] };
const topicOf = (id) => TOPICS.flatMap((g) => g.items.map(([k, tag]) => ({ k, tag, game: g.game }))).find((x) => x.k === id) || { k: '@app', tag: 'APP-GENERAL', game: null };
const topicName = (k) => (TOPIC_LABEL[k] ? S(...TOPIC_LABEL[k]) : t(`nav.${k}`) || k);
const routeId = () => (location.hash.replace(/^#\/?/, '').split(/[?/]/)[0] || '');
const SEVERITIES = [
  { id: 'P1', fr: 'Bloquant', en: 'Blocking', hint: ['impossible d’utiliser la fonction', 'the feature cannot be used'] },
  { id: 'P2', fr: 'Gênant', en: 'Annoying', hint: ['ça marche mal ou en partie', 'works badly or partly'] },
  { id: 'P3', fr: 'Mineur', en: 'Minor', hint: ['détail, affichage, faute', 'detail, display, typo'] },
];
/** Référence courte du signalement (affichée au joueur, dans le sujet et le corps). */
const newRef = () => `TC-${Date.now().toString(36).slice(-5).toUpperCase()}${Math.floor(Math.random() * 36).toString(36).toUpperCase()}`;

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

function buildReport({ kind, where, text, expected, tech, topic, sev, ref }, ctx) {
  const k = KINDS.find((x) => x.id === kind) || KINDS[0];
  const tp = topicOf(topic); const sv = SEVERITIES.find((x) => x.id === sev);
  const lines = [
    `${S('Référence', 'Reference')} : ${ref || '—'}`,
    `${S('Partie concernée', 'Area')} : ${topicName(tp.k)}${tp.game ? ` (${tp.game})` : ''} [${tp.tag}]`,
    `${S('Type', 'Type')} : ${S(k.fr, k.en)}${kind === 'bug' && sv ? ` · ${S('gravité', 'severity')} ${sv.id} ${S(sv.fr, sv.en)}` : ''}`,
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
  const topic0 = topicOf(opts.topic || routeId()).k;
  modal = document.createElement('div');
  modal.className = 'fb-modal';
  modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'fb-title');
  modal.innerHTML = `
    <form class="fb-box" novalidate>
      <button type="button" class="fb-x" aria-label="${esc(S('Fermer', 'Close'))}">✕</button>
      <h2 id="fb-title">${esc(S('Signaler une erreur', 'Report an error'))}</h2>
      <p class="fb-lead">${FEEDBACK_KEY ? esc(S('Un bug, une information inexacte, une idée ? Décrivez-la en quelques lignes : le rapport est envoyé directement depuis l’application, sans ouvrir votre messagerie.', 'A bug, an inaccuracy, an idea? Describe it in a few lines: the report is sent straight from the app, without opening your mail app.')) : `${esc(S('Un bug, une information inexacte, une idée ? Décrivez-la en quelques lignes : le rapport part par votre messagerie à', 'A bug, an inaccuracy, an idea? Describe it in a few lines: the report goes through your mail app to'))} <b>${FEEDBACK_EMAIL}</b>.`}</p>
      <div class="fb-kinds" role="radiogroup">
        ${KINDS.map((k) => `<label class="fb-kind ${k.id === kind0 ? 'on' : ''}"><input type="radio" name="kind" value="${k.id}" ${k.id === kind0 ? 'checked' : ''}><i>${k.icon}</i><span>${esc(S(k.fr, k.en))}</span></label>`).join('')}
      </div>
      <label class="fb-field"><span>${esc(S('Partie de l’appli concernée', 'Part of the app concerned'))} <em>*</em></span><select name="topic">${TOPICS.map((g) => `<optgroup label="${esc(g.game || S('Toute l’appli', 'Whole app'))}">${g.items.map(([k]) => `<option value="${k}" ${k === topic0 ? 'selected' : ''}>${esc(topicName(k))}</option>`).join('')}</optgroup>`).join('')}</select></label>
      <div class="fb-sev" ${kind0 === 'bug' ? '' : 'hidden'}><span>${esc(S('Gravité', 'Severity'))}</span>${SEVERITIES.map((v, i) => `<label class="fb-sevopt ${i === 1 ? 'on' : ''}"><input type="radio" name="sev" value="${v.id}" ${i === 1 ? 'checked' : ''}><b>${esc(S(v.fr, v.en))}</b><small>${esc(S(...v.hint))}</small></label>`).join('')}</div>
      <label class="fb-field"><span>${esc(S('Où précisément ? (écran, guide, onglet…)', 'Where exactly? (screen, guide, tab…)'))}</span><input name="where" value="${esc(where)}" autocomplete="off"></label>
      <label class="fb-field"><span>${esc(S('Description', 'Description'))} <em>*</em></span><textarea name="text" rows="5" required placeholder="${esc(S('Ce qui se passe, ce qui est faux, ou ce que vous aimeriez voir…', 'What happens, what is wrong, or what you would like to see…'))}"></textarea></label>
      <label class="fb-field"><span>${esc(S('Ce qui était attendu, ou la source (wiki, Hardstuck…)', 'What was expected, or the source (wiki, Hardstuck…)'))}</span><textarea name="expected" rows="2"></textarea></label>
      ${FEEDBACK_KEY ? `<label class="fb-field"><span>${esc(S('Votre e-mail (facultatif, seulement pour vous répondre)', 'Your e-mail (optional, only to reply to you)'))}</span><input name="email" type="email" autocomplete="email" maxlength="120" placeholder="${esc(S('laisser vide pour rester anonyme', 'leave empty to stay anonymous'))}"></label>` : ''}
      <input class="fb-hp" name="botcheck" type="checkbox" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="fb-check"><input type="checkbox" name="tech" checked> <span>${esc(S('Joindre les infos techniques (version, plateforme, écran) — aucune donnée de compte ni clé API', 'Attach technical info (version, platform, screen) — no account data or API key'))}</span></label>
      <div class="fb-foot">
        <small class="muted fb-status">${esc(S('Vous pouvez aussi copier le rapport et l’envoyer vous-même.', 'You can also copy the report and send it yourself.'))}</small>
        <div class="fb-actions">
          <button type="button" class="btn" data-act="copy">${esc(S('Copier le rapport', 'Copy report'))}</button>
          <button type="submit" class="btn primary">${esc(FEEDBACK_KEY ? S('Envoyer le signalement', 'Send the report') : S('Envoyer par e-mail', 'Send by e-mail'))}</button>
        </div>
      </div>
    </form>`;
  document.body.appendChild(modal);
  const form = modal.querySelector('form');
  const ref = newRef();
  const read = () => ({ kind: form.kind.value, where: form.where.value, text: form.text.value, expected: form.expected.value, tech: form.tech.checked, email: form.email?.value?.trim() || '', topic: form.topic.value, sev: form.sev?.value || 'P2', ref });
  const validate = () => {
    const n = form.text.value.trim().length;
    if (!n || (FEEDBACK_KEY && n < MIN_LEN)) { form.text.focus(); toast(S(`Décrivez le problème en quelques mots (${MIN_LEN} caractères minimum).`, `Describe the problem in a few words (${MIN_LEN} characters minimum).`), 'warn'); return false; }
    if (n > MAX_LEN) { form.text.focus(); toast(S(`Description trop longue (${MAX_LEN} caractères maximum).`, `Description too long (${MAX_LEN} characters max).`), 'warn'); return false; }
    if (form.email?.value && !form.email.checkValidity()) { form.email.focus(); toast(S('Adresse e-mail invalide (ou laissez le champ vide).', 'Invalid e-mail address (or leave it empty).'), 'warn'); return false; }
    return true;
  };
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.fb-x')) closeFeedback(); });
  modal.querySelectorAll('input[name="kind"]').forEach((r) => r.addEventListener('change', () => { modal.querySelectorAll('.fb-kind').forEach((l) => l.classList.toggle('on', l.querySelector('input').checked)); modal.querySelector('.fb-sev').hidden = form.kind.value !== 'bug'; }));
  modal.querySelectorAll('input[name="sev"]').forEach((r) => r.addEventListener('change', () => { modal.querySelectorAll('.fb-sevopt').forEach((l) => l.classList.toggle('on', l.querySelector('input').checked)); }));
  form.querySelector('[data-act="copy"]').addEventListener('click', async () => {
    if (!validate()) return;
    const ok = await native.copyText(`${S('À', 'To')} : ${FEEDBACK_EMAIL}\n${S('Sujet', 'Subject')} : ${subject(read(), opts)}\n\n${buildReport(read(), ctx)}`);
    toast(ok ? S('Rapport copié : collez-le dans un e-mail à ', 'Report copied: paste it into an e-mail to ') + FEEDBACK_EMAIL : t('common.copyFail'), ok ? 'ok' : 'error');
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const d = read();
    if (form.botcheck.checked) { closeFeedback(); return; } // robot : on ne dit rien
    if (FEEDBACK_KEY) {
      const wait = rateWait();
      if (wait) { toast(wait, 'warn', 5000); return; }
      const btn = form.querySelector('[type="submit"]'); const st = form.querySelector('.fb-status');
      btn.disabled = true; btn.textContent = S('Envoi…', 'Sending…');
      const payload = { subject: subject(d, opts), message: buildReport(d, ctx), email: d.email };
      const r = await sendReport(payload);
      if (r.ok) { markSent(); toast(S(`Signalement ${ref} envoyé. Merci !`, `Report ${ref} sent. Thank you!`), 'ok', 5000); closeFeedback(); return; }
      if (r.offline) { enqueue(payload); markSent(); toast(S('Pas de connexion : le signalement sera envoyé automatiquement au prochain démarrage.', 'No connection: the report will be sent automatically at next start.'), 'ok', 6000); closeFeedback(); return; }
      btn.disabled = false; btn.textContent = S('Réessayer', 'Retry');
      st.textContent = S('L’envoi a échoué', 'Sending failed') + (r.error ? ` (${r.error})` : '') + S(' — réessayez, ou utilisez « Copier le rapport ».', ' — retry, or use “Copy report”.');
      st.classList.add('err');
      return;
    }
    const url = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(subject(d, opts))}&body=${encodeURIComponent(buildReport(d, ctx))}`;
    native.openUrl(url);
    toast(S('Votre messagerie s’ouvre avec le rapport. Merci !', 'Your mail app opens with the report. Thank you!'), 'ok', 4500);
    closeFeedback();
  });
  document.addEventListener('keydown', onKey);
  setTimeout(() => form.text.focus(), 30);
}

/** Sujet normalisé, toujours dans le même ordre pour trier et filtrer : [TC 0.84.0][BUG-P1][GW2-ENDGAME] Guide : Sabetha · TC-XXXXX */
function subject(d, opts) {
  const k = KINDS.find((x) => x.id === d.kind) || KINDS[0];
  const type = { bug: `BUG-${d.sev || 'P2'}`, info: 'INFO', idea: 'IDEE' }[k.id];
  const tp = topicOf(d.topic);
  return `[TC ${APP_VERSION}][${type}][${tp.tag}] ${opts.subject || d.where || topicName(tp.k)} · ${d.ref}`.slice(0, 180);
}

// ---------------------------------------------------------------- envoi direct (Web3Forms)
async function sendReport({ subject: subj, message, email }) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, offline: true };
  try {
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 15000);
    const res = await fetch(ENDPOINT, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: FEEDBACK_KEY, subject: subj, from_name: 'Tyria Companion', message, ...(email ? { email, replyto: email } : {}), botcheck: false }),
    });
    clearTimeout(timer);
    const j = await res.json().catch(() => ({}));
    if (res.ok && j.success !== false) return { ok: true };
    return { ok: false, error: j.message || `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, offline: err?.name === 'AbortError' || err instanceof TypeError, error: String(err?.message || err) };
  }
}
const readJson = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') ?? d; } catch { return d; } };
const writeJson = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };
function rateWait() {
  const now = Date.now(); const sent = readJson(RATE_KEY, []).filter((t0) => now - t0 < 864e5);
  if (sent.filter((t0) => now - t0 < 6e4).length >= PER_MIN) return S('Un signalement vient de partir : attendez une minute avant le suivant.', 'A report was just sent: wait a minute before the next one.');
  if (sent.length >= PER_DAY) return S(`Limite de ${PER_DAY} signalements par jour atteinte sur cet appareil. Merci pour votre aide !`, `Limit of ${PER_DAY} reports per day reached on this device. Thanks for your help!`);
  return '';
}
function markSent() { const now = Date.now(); writeJson(RATE_KEY, [...readJson(RATE_KEY, []).filter((t0) => now - t0 < 864e5), now]); }
function enqueue(p) { writeJson(QUEUE_KEY, [...readJson(QUEUE_KEY, []), { ...p, at: Date.now() }].slice(-5)); }
/** Renvoie les signalements restés en file (hors ligne au moment de l'envoi). */
export async function flushFeedbackQueue() {
  if (!FEEDBACK_KEY) return;
  const q = readJson(QUEUE_KEY, []);
  if (!q.length) return;
  const left = [];
  for (const p of q) { if (Date.now() - (p.at || 0) > 14 * 864e5) continue; const r = await sendReport(p); if (!r.ok) left.push(p); }
  writeJson(QUEUE_KEY, left);
  if (q.length > left.length) toast(S('Signalement en attente envoyé. Merci !', 'Pending report sent. Thank you!'), 'ok', 4000);
}

function onKey(e) { if (e.key === 'Escape') closeFeedback(); }
export function closeFeedback() { if (modal) { modal.remove(); modal = null; document.removeEventListener('keydown', onKey); } }

/** Bouton du bandeau + délégation ; renvoie la fonction de re-libellé (à rappeler au changement de langue). `data-report` (les guides et pages peuvent poser `<button data-report="Guide : Sabetha">`). */
export function installFeedback() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-report]');
    if (!b) return;
    e.preventDefault();
    openFeedback({ context: b.dataset.report, subject: b.dataset.reportSubject || b.dataset.report, kind: b.dataset.reportKind || 'info', topic: b.dataset.reportTopic });
  });
  setTimeout(() => { flushFeedbackQueue(); }, 8000);
  window.addEventListener('online', () => { flushFeedbackQueue(); });
  const btn = $('#btn-report');
  if (!btn) return () => {};
  btn.addEventListener('click', () => openFeedback());
  const relabel = () => { btn.title = S('Signaler une erreur ou un bug', 'Report an error or a bug'); btn.setAttribute('aria-label', btn.title); const l = btn.querySelector('span'); if (l) l.textContent = S('Signaler', 'Report'); };
  relabel();
  return relabel;
}
