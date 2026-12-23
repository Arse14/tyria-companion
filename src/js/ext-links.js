// v0.92.1 — Liens externes des guides (Bus Magique, wiki…) : jamais de navigation hors de l'appli.
// Dans le jeu (extension Nexus), la fenêtre ne peut pas revenir en arrière : un lien suivi « en place »
// remplaçait l'appli par le site (gw2treasures.com…) sans moyen de le fermer. Désormais :
//  - un objet, une apparence, une monnaie, un succès pointés sur gw2treasures.com s'affichent dans une petite
//    fenêtre de l'appli, d'après l'API officielle (api.guildwars2.com, icônes render.guildwars2.com) : croix et
//    Échap pour la fermer, en jeu comme sur le bureau ;
//  - les autres liens externes s'ouvrent dans le navigateur sur le bureau ; en jeu, l'adresse est copiée et un
//    message le dit, l'appli reste affichée.
// Les liens vers les pages du Bus Magique dans un guide sont lus dans l'appli par bus-reader.js (avant ce fichier) ;
// ailleurs, ils mènent à l'arborescence des succès de l'appli (ou à la page lue dans l'appli).

import { t, getLang } from './i18n.js';
import { esc, coins, bytesToB64, rarityClass } from './util.js';
import { toast, loading } from './ui.js';
import { modal } from './gw3/ui.js';
import * as api from './api.js';
import * as native from './native.js';
import * as A from './achievements.js';
import { openBusPage } from './bus-reader.js';

const TREASURES = /^https?:\/\/(?:[a-z]{2}\.)?gw2treasures\.com\/(item|skin|currency|achievement|skill|minis?)\/(\d+)/i;
const BUS = /^https?:\/\/(www\.)?lebusmagique\.fr\//i;

/** Description de l'API (balises <c=@flavor>…</c>, retours à la ligne) → HTML sûr. */
export function apiText(s) {
  return esc(String(s || '')).replace(/&lt;c=@?(\w+)&gt;/g, (m, k) => `<span class="api-${esc(k)}">`).replace(/&lt;\/c&gt;/g, '</span>').replace(/\n/g, '<br>');
}

/** Lien de discussion d'un objet ([&Ag…]). */
export function itemChatLink(id, qty = 1) {
  return `[&${bytesToB64(Uint8Array.from([2, qty & 0xff, id & 0xff, (id >> 8) & 0xff, (id >> 16) & 0xff, 0]))}]`;
}

const WIKI = (name) => `${getLang() === 'en' ? 'https://wiki.guildwars2.com' : 'https://wiki-fr.guildwars2.com'}/wiki/${encodeURIComponent(String(name).replace(/ /g, '_'))}`;
const kindLabel = (kind) => t(`item.kind.${kind}`) === `item.kind.${kind}` ? kind : t(`item.kind.${kind}`);

async function cardHtml(kind, id) {
  if (kind === 'item') {
    const it = await api.get(`/v2/items/${id}`);
    const price = await api.get(`/v2/commerce/prices/${id}`, { ttl: api.TTL.PRICES, lang: false }).catch(() => null);
    const flags = (it.flags || []).filter((f) => /AccountBound|SoulbindOnAcquire|SoulBindOnUse|NoSell|AccountBindOnUse/.test(f)).map((f) => t(`item.flag.${f}`));
    return `<div class="tc-item-head"><img class="icon lg" src="${esc(it.icon || '')}" alt=""><div>
        <h3 class="${rarityClass(it.rarity)}">${esc(it.name)}</h3>
        <div class="small muted">${esc([t(`item.rarity.${it.rarity}`) === `item.rarity.${it.rarity}` ? it.rarity : t(`item.rarity.${it.rarity}`), kindLabel(it.type), it.details?.type ? kindLabel(it.details.type) : '', it.level ? t('item.level', { n: it.level }) : ''].filter(Boolean).join(' · '))}</div></div></div>
      ${it.description ? `<p class="tc-item-desc">${apiText(it.description)}</p>` : ''}
      <dl class="tc-item-dl">
        ${price?.sells?.unit_price ? `<dt>${esc(t('item.tp'))}</dt><dd>${coins(price.sells.unit_price)} <span class="small muted">(${esc(t('item.tpBuy'))} ${coins(price.buys?.unit_price || 0)})</span></dd>` : ''}
        ${it.vendor_value ? `<dt>${esc(t('item.vendor'))}</dt><dd>${coins(it.vendor_value)}</dd>` : ''}
        ${flags.length ? `<dt>${esc(t('item.binding'))}</dt><dd>${esc(flags.join(', '))}</dd>` : ''}
        <dt>${esc(t('item.chat'))}</dt><dd><button type="button" class="linkish" data-copy="${esc(itemChatLink(id))}"><code>${esc(itemChatLink(id))}</code> 📋</button></dd>
      </dl>
      <div class="gw3-modal-foot tc-item-foot"><span class="small muted">${esc(t('item.src'))}</span>
        ${native.inGame ? '' : `<a class="btn small" href="${esc(WIKI(it.name))}" target="_blank" rel="noopener">🌐 Wiki</a><a class="btn small" href="https://${getLang() === 'en' ? 'en' : 'fr'}.gw2treasures.com/item/${id}" target="_blank" rel="noopener">gw2treasures ↗</a>`}</div>`;
  }
  if (kind === 'skin') {
    const sk = await api.get(`/v2/skins/${id}`);
    return `<div class="tc-item-head"><img class="icon lg" src="${esc(sk.icon || '')}" alt=""><div><h3 class="${rarityClass(sk.rarity)}">${esc(sk.name)}</h3>
        <div class="small muted">${esc([t('item.skin'), kindLabel(sk.type), sk.details?.type ? kindLabel(sk.details.type) : ''].filter(Boolean).join(' · '))}</div></div></div>
      ${sk.description ? `<p class="tc-item-desc">${apiText(sk.description)}</p>` : ''}
      <div class="gw3-modal-foot tc-item-foot"><span class="small muted">${esc(t('item.src'))}</span>${native.inGame ? '' : `<a class="btn small" href="${esc(WIKI(sk.name))}" target="_blank" rel="noopener">🌐 Wiki</a>`}</div>`;
  }
  if (kind === 'currency') {
    const c = await api.get(`/v2/currencies/${id}`);
    return `<div class="tc-item-head"><img class="icon lg" src="${esc(c.icon || '')}" alt=""><div><h3>${esc(c.name)}</h3><div class="small muted">${esc(t('item.currency'))}</div></div></div>
      ${c.description ? `<p class="tc-item-desc">${apiText(c.description)}</p>` : ''}
      <div class="gw3-modal-foot tc-item-foot"><span class="small muted">${esc(t('item.src'))}</span>${native.inGame ? '' : `<a class="btn small" href="${esc(WIKI(c.name))}" target="_blank" rel="noopener">🌐 Wiki</a>`}</div>`;
  }
  if (kind === 'achievement') {
    const a = await api.get(`/v2/achievements/${id}`);
    const tiers = (a.tiers || []).map((x) => `${x.count} → ${x.points} ${t('ach.pts')}`).join(' · ');
    return `<div class="tc-item-head">${a.icon ? `<img class="icon lg" src="${esc(a.icon)}" alt="">` : ''}<div><h3>${esc(a.name)}</h3><div class="small muted">${esc(t('item.achievement'))}${tiers ? ` · ${esc(tiers)}` : ''}</div></div></div>
      ${a.description ? `<p class="tc-item-desc">${apiText(a.description)}</p>` : ''}${a.requirement ? `<p class="small">${apiText(a.requirement)}</p>` : ''}
      <div class="gw3-modal-foot tc-item-foot"><span class="small muted">${esc(t('item.src'))}</span><button type="button" class="btn small primary" data-findach="${esc(a.name)}">🏆 ${esc(t('item.findAch'))}</button></div>`;
  }
  if (kind === 'skill') {
    const s = await api.get(`/v2/skills/${id}`);
    return `<div class="tc-item-head"><img class="icon lg" src="${esc(s.icon || '')}" alt=""><div><h3>${esc(s.name)}</h3><div class="small muted">${esc([t('item.skill'), s.profession, s.type].filter(Boolean).join(' · '))}</div></div></div>
      ${s.description ? `<p class="tc-item-desc">${apiText(s.description)}</p>` : ''}
      <div class="gw3-modal-foot tc-item-foot"><span class="small muted">${esc(t('item.src'))}</span></div>`;
  }
  const m = await api.get(`/v2/minis/${id}`);
  return `<div class="tc-item-head"><img class="icon lg" src="${esc(m.icon || '')}" alt=""><div><h3>${esc(m.name)}</h3><div class="small muted">${esc(t('item.mini'))}</div></div></div>
    ${m.unlock ? `<p class="tc-item-desc">${apiText(m.unlock)}</p>` : ''}
    <div class="gw3-modal-foot tc-item-foot"><span class="small muted">${esc(t('item.src'))}</span></div>`;
}

/** Fiche d'un objet (ou apparence, monnaie, succès, compétence, mini) dans une fenêtre de l'appli. */
export async function openCard(kind, id) {
  const el = modal(`<div class="tc-item">${loading()}</div>`, 'item');
  const box = el.querySelector('.tc-item');
  try {
    box.innerHTML = await cardHtml(kind, id);
  } catch (e) {
    box.innerHTML = `<p class="notice warn">${esc(t('item.unavailable'))}</p>`;
  }
  box.addEventListener('click', (e) => {
    const cp = e.target.closest('[data-copy]');
    if (cp) { navigator.clipboard?.writeText(cp.dataset.copy).then(() => toast(t('item.copied'))).catch(() => {}); return; }
    const f = e.target.closest('[data-findach]');
    if (f) {
      el._close?.();
      location.hash = '#/achievements';
      const name = f.dataset.findach;
      const tryFill = (n) => { const q = document.querySelector('#ac-q'); if (q) { q.value = name; q.dispatchEvent(new Event('input', { bubbles: true })); } else if (n) setTimeout(() => tryFill(n - 1), 200); };
      setTimeout(() => tryFill(10), 200);
    }
  });
}

// Clic sur un lien externe : capture, après bus-reader.js (pages du Bus) et zoom.js (images)
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a) return;
  const href = a.href || '';
  if (!/^https?:/i.test(href) || href.startsWith(location.origin + '/')) return;
  if (BUS.test(href)) {
    if (a.closest('.bm-guide') && /lebusmagique\.fr\/pages\//i.test(href)) return; // bus-reader.js : lu dans l'appli
    if (/lebusmagique\.fr\/pages\//i.test(href)) {
      // v0.92.1 — page du Bus citée dans l'appli (prérequis de l'Armurerie…) : l'arborescence des succès si elle
      // connaît la page, sinon la page lue dans l'appli ; jamais le site (demande d'ArseniK)
      e.preventDefault(); e.stopPropagation();
      A.busNodeForUrl(href).then((n) => (n ? A.goToAchievements({ page: href }) : openBusPage(href)));
      return;
    }
    if (e.target.closest('img')) return; // image du Bus : zoom.js
  }
  if (e.target.closest('img') && a.closest('.bm-guide, .ach-guide-body, [data-zoom]')) return; // zoom.js
  const m = href.match(TREASURES);
  if (m) {
    e.preventDefault(); e.stopPropagation();
    openCard(m[1].toLowerCase().replace(/^minis$/, 'mini'), Number(m[2]));
    return;
  }
  if (native.inGame) {
    e.preventDefault(); e.stopPropagation();
    native.openUrl(href); // en jeu : adresse copiée + message (tc:external)
    return;
  }
  if (a.target !== '_blank') { e.preventDefault(); e.stopPropagation(); native.openUrl(href); } // sinon native.js s'en charge
}, true);

// En jeu, un lien externe demandé par l'appli (native.openUrl) : message, l'adresse est déjà copiée
document.addEventListener('tc:external', (e) => {
  let host = e.detail?.url || ''; try { host = new URL(host).hostname.replace(/^www\./, ''); } catch { /* ignore */ }
  toast(esc(t('ext.ingame', { host })));
});
