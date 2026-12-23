// Guild Wars 3 — « Orr à travers les âges » : la chronique d'Orr sur les trois jeux.
// v0.94 : huit époques sur une frise, l'essentiel avant GW3, les fils rouges, des fiches, la carte en
// trois époques et les questions ouvertes (contenu : gw3/orr-lore.js). Le confirmé GW3, le rappel des
// jeux précédents et les théories restent distincts (règle du CDCF GW3).

import { t, getLang } from '../i18n.js';
import { esc } from '../util.js';
import { EG_ASSETS } from '../data/eg-assets.js';
import { modal } from '../gw3/ui.js';
import { inGame } from '../native.js';
import { ERAS, PRIMERS, THREADS, CARDS, PLACES, THEORIES, CREATORS, CAMPAIGNS, SPECIALS, WATCH } from '../gw3/orr-lore.js';

const L = (fr, en) => ({ fr, en });
const T = (o) => (getLang() === 'en' ? o.en : o.fr);
// Chemin absolu : une URL relative dans une variable CSS se résout par rapport à la feuille de style (css/), pas à la page
const local = (key) => (EG_ASSETS.has(key) ? new URL(`assets/gw2/eg/${key}.webp`, document.baseURI).href : null);
/** Une image est soit une clé d'illustration embarquée (orr-…), soit une adresse. */
const pic = (v) => (!v ? null : /^https?:/.test(v) ? v : local(v));

// v0.93 — logo officiel de chaque jeu
const LOGOS = { gw3: 'assets/gw3/logo.webp', gw1: 'assets/games/gw1.webp', gw2: 'assets/games/gw2.webp' };
const GAME = { gw3: 'Guild Wars 3', gw1: 'Guild Wars', gw2: 'Guild Wars 2' };
const logo = (g, cls = '') => `<img class="gw3a-logo ${g} ${cls}" src="${LOGOS[g]}" alt="${GAME[g]}" title="${GAME[g]}">`;

const thumb = (st) => `<i class="gw3k-th ${st}" style="background-image:url('assets/gw3/status/${st}.webp')" aria-hidden="true"></i>`;
const confirmed = () => `<span class="gw3k-st confirmed">${thumb('confirmed')}<small>${esc(t('gw3k.st.confirmed'))}</small></span>`;
const recall = () => `<span class="gw1-status">${esc(T(L('Rappel', 'Recap')))}</span>`;
const theory = () => `<span class="gw3k-st theory">${thumb('theory')}<small>${esc(T(L('Théorie', 'Theory')))}</small></span>`;
const nature = (n) => (n === 'confirmed' ? confirmed() : n === 'mixed' ? `${recall()} ${confirmed()}` : recall());

const CATS = [
  { id: 'place', name: L('Lieux', 'Places') },
  { id: 'person', name: L('Personnages et groupes', 'Characters and groups') },
  { id: 'god', name: L('Dieux', 'Gods') },
  { id: 'event', name: L('Événements', 'Events') },
];
const SECTIONS = [
  ['a-eras', L('Les huit époques', 'The eight eras')], ['a-primers', L('L’essentiel avant GW3', 'Before GW3: the essentials')],
  ['a-camps', L('Les campagnes, jeu par jeu', 'The campaigns, game by game')], ['a-specials', L('Hors-série', 'Specials')],
  ['a-threads', L('Ce qui relie les jeux', 'What links the games')], ['a-cards', L('Fiches', 'Profiles')],
  ['a-places', L('La même carte, trois époques', 'One map, three eras')], ['a-theories', L('Questions ouvertes', 'Open questions')],
  ['a-watch', L('Tout le lore en vidéo', 'All the lore on video')],
];
// v0.96 — vidéos déjà vues (parcours « Tout le lore en vidéo ») : propre à l'appareil, comme une préférence d'affichage
const SEEN_KEY = 'gw3.atisSeen';
const seen = (() => { try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { return new Set(); } })();
const saveSeen = () => { try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen])); } catch { /* stockage indisponible */ } };
// v0.95 — vidéos de lore, mises en avant en tête de chaque époque, campagne ou fiche : même lecteur que les
// guides GW2 (vignette, puis lecteur YouTube intégré au clic), le nom de la chaîne et un lien vers la vidéo ;
// une vidéo en plusieurs parties a un bouton par partie. En jeu, aucun lien ne quitte l'appli : simple mention.
const creator = (v) => CREATORS[v.by] || { name: v.by };
const chan = (c) => (c.url && !inGame ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name));
const ytUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
const ytFrame = (id) => `<div class="eg2-vframe"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
const ytThumb = (id) => `<button type="button" class="eg2-vthumb" title="${esc(T(L('Lire la vidéo', 'Play video')))}"><img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy"><span>▶</span></button>`;
const videos = (list) => {
  if (!list?.length) return '';
  const v = list[0], c = creator(v);
  const head = `<div class="gw3a-feat-h"><span class="gw3a-feat-k">▶ ${esc(T(L('Le récit en vidéo', 'The story on video')))}</span><span class="small">${esc(T(L('par', 'by')))} <b>${chan(c)}</b></span></div>`;
  return `<div class="gw3a-feat" data-videos='${esc(JSON.stringify(list.map((x) => [x.id, x.title])))}'>${head}
    <div class="eg2-video" data-vid="${esc(v.id)}">${ytThumb(v.id)}</div>
    <div class="gw3a-feat-m"><small class="gw3a-feat-t">${esc(v.title)}</small><a class="gw3a-feat-yt" href="${esc(ytUrl(v.id))}" target="_blank" rel="noopener">${esc(T(L('Ouvrir sur YouTube', 'Open on YouTube')))} ↗</a></div>
    ${list.length > 1 ? `<div class="gw3a-parts">${list.map((x, i) => `<button type="button" class="chip ${i ? '' : 'on'}" data-part="${i}" title="${esc(x.title)}">${x.tag ? esc(T(x.tag)) : `${esc(T(L('Partie', 'Part')))} ${i + 1}`}</button>`).join('')}</div>` : ''}
  </div>`;
};
const playVideo = (e) => {
  const part = e.target.closest('[data-part]');
  if (part) {
    const f = part.closest('.gw3a-feat');
    const [id, title] = JSON.parse(f.dataset.videos)[+part.dataset.part];
    f.querySelectorAll('[data-part]').forEach((x) => x.classList.toggle('on', x === part));
    const v = f.querySelector('.eg2-video'); v.dataset.vid = id; v.innerHTML = ytFrame(id); markSeen(id);
    f.querySelector('.gw3a-feat-t').textContent = title;
    f.querySelector('.gw3a-feat-yt').href = ytUrl(id);
    return true;
  }
  const b = e.target.closest('.eg2-vthumb'); if (!b) return false;
  const id = b.closest('.eg2-video').dataset.vid;
  b.outerHTML = ytFrame(id); markSeen(id);
  return true;
};
// Une vidéo lancée n'importe où sur la page compte comme vue ; la case du parcours se met à jour.
const markSeen = (id) => {
  if (seen.has(id)) return;
  seen.add(id); saveSeen();
  document.querySelectorAll(`.gw3a-w-row[data-w="${CSS.escape(id)}"]`).forEach((r) => { r.classList.add('seen'); r.querySelector('input').checked = true; });
  document.querySelectorAll('.gw3a-w-count').forEach(watchCount);
};
const watchCount = (el) => {
  const n = WATCH.filter((w) => seen.has(w.id)).length;
  el.querySelector('b').textContent = `${n} / ${WATCH.length}`;
  el.querySelector('i').style.width = `${Math.round((n / WATCH.length) * 100)}%`;
};
const card = (id) => CARDS.find((c) => c.id === id);
// v0.99 — parcours vidéo : le titre d'Atis se coupe en « titre » et « série » (« Histoire GUILD WARS #5 »), et on dit où la vidéo est présentée
const splitTitle = (t) => { const m = t.match(/^(.*?)\s+—\s+(Histoire GUILD WARS #\d+)$/); return m ? [m[1], m[2]] : [t, '']; };
const whereLabel = ([k, id]) => {
  if (k === 'era') return `${T(L('Époque', 'Era'))} · ${T(era(id).short)}`;
  if (k === 'card') return `${T(L('Fiche', 'Profile'))} · ${T(card(id).title)}`;
  const c = (k === 'sp' ? SPECIALS : CAMPAIGNS).find((x) => x.id === id);
  return `${T(k === 'sp' ? L('Hors-série', 'Special') : L('Campagne', 'Campaign'))} · ${c.tab ? T(c.tab) : T(c.title).replace('Guild Wars ', '')}`;
};
const era = (id) => ERAS.find((e) => e.id === id);

export async function mount(root) {
  let cur = 'golden';
  // v0.95 — deux volets à onglets (campagnes, hors-série) partagent le même rendu
  const PANELS = { camp: { list: CAMPAIGNS, cur: 'prophecies', box: '#a-camp', sec: '#a-camps' }, sp: { list: SPECIALS, cur: SPECIALS[0].id, box: '#a-sp', sec: '#a-specials' } };
  // hors-série : onglets rangés par groupe (événements, Guild Wars, Guild Wars 2)
  const SP_GROUPS = [['event', L('Événements', 'Events')], ['gw1', L('Guild Wars', 'Guild Wars')], ['gw2', L('Guild Wars 2', 'Guild Wars 2')]];
  const ctabs = (k) => (k === 'sp'
    ? SP_GROUPS.map(([g, n]) => `<h3 class="gw3a-h3 gw3a-tgroup">${esc(T(n))}</h3>${tabRow(k, PANELS[k].list.filter((c) => c.group === g))}`).join('')
    : tabRow(k, PANELS[k].list));
  const tabRow = (k, list) => `<div class="gw3a-tabs gw3a-ctabs" role="tablist">${list.map((c) => `<button class="gw3a-tab ${c.id === PANELS[k].cur ? 'on' : ''}" data-camp="${c.id}" data-panel="${k}" role="tab" style="--tone:${c.tone}">${logo(c.game || 'gw1')}<span class="gw3a-tt"><span class="gw3a-game">${esc(typeof c.released === 'object' ? T(c.released) : c.released)}</span><b>${esc(c.tab ? T(c.tab) : T(c.title).replace('Guild Wars ', ''))}</b><small>${esc(T(c.when))}</small></span></button>`).join('')}</div>`;
  root.innerHTML = `
    <section class="card gw3a-intro">
      <h2>${esc(T(L('Orr, de l’Âge d’or à aujourd’hui', 'Orr, from the Golden Age to today')))}</h2>
      <p>${esc(T(L('Guild Wars 3 se joue à Orr plus de mille ans avant le premier Guild Wars. Cette page raconte l’histoire d’Orr à travers les trois jeux : ce qu’ArenaNet a confirmé pour l’Âge d’or, puis ce que Guild Wars et Guild Wars 2 ont raconté du même lieu, et ce qui relie les trois.', 'Guild Wars 3 takes place in Orr over a thousand years before the first Guild Wars. This page tells Orr’s story across the three games: what ArenaNet has confirmed for the Golden Age, what Guild Wars and Guild Wars 2 told about the same place, and what ties the three together.')))}</p>
      <div class="gw3k-legend">
        <span>${confirmed()} ${esc(T(L('publié par ArenaNet pour Guild Wars 3', 'published by ArenaNet for Guild Wars 3')))}</span>
        <span>${recall()} ${esc(T(L('histoire de Guild Wars et Guild Wars 2', 'story of Guild Wars and Guild Wars 2')))}</span>
        <span>${theory()} ${esc(T(L('question ouverte, pas un fait', 'open question, not a fact')))}</span>
      </div>
    </section>
    <section class="card gw3a-thanks">
      <span class="gw3a-thanks-i" aria-hidden="true">▶</span>
      <div><b>${esc(T(L('Merci à Historien Atis', 'Thanks to Historien Atis')))}</b>
      <p>${esc(T(L('Les vidéos de cette page sont celles d’Historien Atis, qui raconte en vidéo toute l’histoire de la Tyrie. Merci pour ce travail passionné et pour avoir accepté qu’on les intègre ici. Allez soutenir sa chaîne !', 'The videos on this page are by Historien Atis, who tells the whole history of Tyria on video. Thank you for this passionate work and for letting us include it here. Go and support the channel!')))}</p>
      ${inGame ? '' : `<a class="btn small" href="${esc(CREATORS.atis.url)}" target="_blank" rel="noopener">${esc(T(L('La chaîne YouTube', 'The YouTube channel')))} ↗</a>`}</div>
    </section>
    <nav class="chips gw3-toc" id="a-toc">${SECTIONS.map(([id, n]) => `<a class="chip" href="#" data-go="${id}">${esc(T(n))}</a>`).join('')}</nav>

    <h2 class="gw3a-h" id="a-eras">${esc(T(SECTIONS[0][1]))}</h2>
    <div class="gw3a-tabs" id="a-tabs" role="tablist">${ERAS.map((a) => `<button class="gw3a-tab ${a.id === cur ? 'on' : ''}" data-age="${a.id}" role="tab" style="--tone:${a.tone}">${logo(a.game)}<span class="gw3a-tt"><span class="gw3a-game">${GAME[a.game]}</span><b>${esc(T(a.short))}</b><small>${esc(T(a.when).split(' — ')[0])}</small></span></button>`).join('')}</div>
    <div id="a-body"></div>

    <h2 class="gw3a-h" id="a-primers">${esc(T(SECTIONS[1][1]))}</h2>
    <p class="muted gw3a-lead">${esc(T(L('Chaque campagne de Guild Wars et chaque grande partie de Guild Wars 2 en quelques phrases, pour qui découvre la licence avec Guild Wars 3.', 'Each Guild Wars campaign and each major part of Guild Wars 2 in a few sentences, for anyone discovering the franchise with Guild Wars 3.')))}</p>
    <div class="gw3a-primers">${PRIMERS.map((p) => `<article class="card gw3a-primer">
        <header>${logo(p.game, 'sm')}<div><b>${esc(T(p.title))}</b><small class="muted">${esc(T(p.when))}</small></div></header>
        <p>${esc(T(p.text))}</p>
        <div class="row" style="gap:6px;flex-wrap:wrap">${p.camp ? `<button class="btn small" data-camp-go="${p.camp}">${esc(T(L('Lire la campagne', 'Read the campaign')))}</button>` : ''}<button class="btn small" data-age-go="${p.era}">${esc(T(L('Voir l’époque', 'See the era')))} · ${esc(T(era(p.era).short))}</button></div>
      </article>`).join('')}</div>

    <h2 class="gw3a-h" id="a-camps">${esc(T(SECTIONS[2][1]))}</h2>
    <p class="muted gw3a-lead">${esc(T(L('Les campagnes de Guild Wars et les grandes parties de Guild Wars 2, chacune avec son époque, ses enjeux et ce qu’elle dit d’Orr, accompagnées des vidéos d’Historien Atis.', 'The Guild Wars campaigns and the major parts of Guild Wars 2, each with its era, its stakes and what it says about Orr, with videos by Historien Atis.')))}</p>
    ${ctabs('camp')}
    <div id="a-camp"></div>

    <h2 class="gw3a-h" id="a-specials">${esc(T(SECTIONS[3][1]))}</h2>
    <p class="muted gw3a-lead">${esc(T(L('Des sujets plus ciblés de l’univers Guild Wars, racontés de la même façon, avec la vidéo d’Historien Atis qui leur est consacrée.', 'More focused topics from the Guild Wars universe, told the same way, with Historien Atis’s video on each.')))}</p>
    <div class="gw3a-spwrap">${ctabs('sp')}
    <div id="a-sp"></div></div>

    <h2 class="gw3a-h" id="a-threads">${esc(T(SECTIONS[4][1]))}</h2>
    <p class="muted gw3a-lead">${esc(T(L('Chaque élément de Guild Wars 3 suivi à travers les deux premiers jeux.', 'Each Guild Wars 3 element followed through the first two games.')))}</p>
    <div class="gw3a-grid gw3a-threads">
      <div class="gw3a-gh"><span></span><span>${logo('gw3', 'xs')} ${esc(T(L('Âge d’or', 'Golden Age')))}</span><span>${logo('gw1', 'xs')} Guild Wars</span><span>${logo('gw2', 'xs')} Guild Wars 2</span></div>
      ${THREADS.map((th) => `<div class="gw3a-gr">
        <b>${th.card ? `<a href="#" data-card="${th.card}">${esc(T(th.title))}</a>` : esc(T(th.title))}</b>
        <span data-l="Guild Wars 3">${esc(T(th.gw3))}</span><span data-l="Guild Wars">${esc(T(th.gw1))}</span><span data-l="Guild Wars 2">${esc(T(th.gw2))}</span>
        ${th.link ? `<p class="gw3a-link">${thumb('theory')} ${esc(T(th.link))}</p>` : ''}
      </div>`).join('')}
    </div>

    <h2 class="gw3a-h" id="a-cards">${esc(T(SECTIONS[5][1]))}</h2>
    ${CATS.map((c) => `<h3 class="gw3a-h3">${esc(T(c.name))}</h3>
      <div class="gw3a-cards">${CARDS.filter((x) => x.cat === c.id).map((x) => {
        const im = pic(x.image);
        return `<button class="gw3a-card" data-card="${x.id}"><span class="gw3a-ci" style="${im ? `--img:url('${esc(im)}')` : ''}">${im ? '' : logo(x.games[0])}</span>
          <span class="gw3a-ct"><b>${esc(T(x.title))}</b><span class="gw3a-cg">${x.games.map((g) => logo(g, 'xs')).join('')}</span></span></button>`;
      }).join('')}</div>`).join('')}

    <h2 class="gw3a-h" id="a-places">${esc(T(SECTIONS[6][1]))}</h2>
    <p class="muted gw3a-lead">${esc(T(L('Les mêmes lieux d’Orr à l’Âge d’or, dans Guild Wars et dans Guild Wars 2.', 'The same places in Orr during the Golden Age, in Guild Wars and in Guild Wars 2.')))}</p>
    <div class="gw3a-grid">
      <div class="gw3a-gh"><span></span><span>${logo('gw3', 'xs')} ${esc(T(L('Âge d’or', 'Golden Age')))}</span><span>${logo('gw1', 'xs')} Guild Wars</span><span>${logo('gw2', 'xs')} Guild Wars 2</span></div>
      ${PLACES.map((pl) => `<div class="gw3a-gr">
        <b>${pl.card ? `<a href="#" data-card="${pl.card}">${esc(T(pl.name))}</a>` : esc(T(pl.name))}</b>
        <span data-l="Guild Wars 3">${esc(T(pl.gw3))}</span><span data-l="Guild Wars">${esc(T(pl.gw1))}</span><span data-l="Guild Wars 2">${esc(T(pl.gw2))}</span>
      </div>`).join('')}
    </div>

    <h2 class="gw3a-h" id="a-theories">${esc(T(SECTIONS[7][1]))}</h2>
    <p class="muted gw3a-lead">${esc(T(L('Ce que les joueurs se demandent. Rien ici n’est confirmé par ArenaNet.', 'What players are wondering. Nothing here is confirmed by ArenaNet.')))}</p>
    <ul class="gw3k-list gw3a-theories">${THEORIES.map((q) => `<li class="theory"><div class="gw3k-row">${theory()}<p>${esc(T(q))}</p></div></li>`).join('')}</ul>

    <h2 class="gw3a-h" id="a-watch">${esc(T(SECTIONS[8][1]))}</h2>
    <p class="muted gw3a-lead">${esc(T(L('La série « L’histoire complète de Guild Wars » d’Historien Atis, rangée dans l’ordre de l’histoire de la Tyrie. Cochez les vidéos au fur et à mesure : une vidéo lancée sur cette page est cochée toute seule.', 'Historien Atis’s “complete history of Guild Wars” series, in the order of Tyria’s history. Tick the videos as you go: a video played on this page is ticked automatically.')))}</p>
    <div class="gw3a-w-count"><span>${esc(T(L('Vues', 'Watched')))} <b></b></span><span class="gw3a-w-bar"><i></i></span></div>
    <ol class="gw3a-watch">${WATCH.map((w, i) => `<li class="gw3a-w-row ${seen.has(w.id) ? 'seen' : ''}" data-w="${esc(w.id)}">
        <label class="gw3a-w-ck" title="${esc(T(L('Vue', 'Watched')))}"><input type="checkbox" ${seen.has(w.id) ? 'checked' : ''}><span>${i + 1}</span></label>
        ${inGame ? `<span class="gw3a-w-th"><img src="https://i.ytimg.com/vi/${esc(w.id)}/mqdefault.jpg" alt="" loading="lazy"></span>` : `<button type="button" class="gw3a-w-th" data-wplay="${i}" title="${esc(T(L('Lire la vidéo', 'Play video')))}"><img src="https://i.ytimg.com/vi/${esc(w.id)}/mqdefault.jpg" alt="" loading="lazy"><span class="gw3a-w-pl" aria-hidden="true">▶</span><span class="gw3a-w-seen">✓ ${esc(T(L('Vue', 'Watched')))}</span></button>`}
        <span class="gw3a-w-t">${(([t, ser]) => `<b>${esc(t)}</b>${ser ? `<small>${esc(ser)}</small>` : ''}`)(splitTitle(w.title))}${w.go ? `<small class="gw3a-w-where">📍 ${esc(whereLabel(w.go))}</small>` : ''}</span>
        <span class="gw3a-w-a">${w.go ? `<button type="button" class="chip" data-wgo="${i}">${esc(T(L('Dans la page', 'On this page')))}</button>` : ''}</span>
      </li>`).join('')}</ol>

    <p class="small muted" style="margin-top:16px">${esc(T(L('Les éléments marqués « Confirmé » ne viennent que de sources publiées par ArenaNet. Les rappels résument les jeux précédents d’après les wikis officiels et la chronologie officielle de Guild Wars 2 ; ils ne préjugent pas de ce que Guild Wars 3 racontera. Illustrations © ArenaNet.', 'Items marked “Confirmed” only come from sources published by ArenaNet. Recaps summarise the earlier games from the official wikis and Guild Wars 2’s official timeline; they do not prejudge what Guild Wars 3 will tell. Artwork © ArenaNet.')))}</p>`;

  const render = () => {
    const a = era(cur);
    const im = pic(a.image);
    root.querySelector('#a-body').innerHTML = `
      <section class="card gw3a-age" style="--tone:${a.tone}">
        <div class="gw3a-img ${im ? a.fit || '' : 'nologo'}" style="${im ? `--img:url('${esc(im)}')` : ''}">${im ? '' : logo(a.game, 'big')}<span class="gw3a-when">${esc(T(a.when))}</span></div>
        <div class="gw3a-txt">
          <h2>${esc(T(a.title))} ${nature(a.nature)}</h2>
          <p class="gw3a-sub">${esc(T(a.sub))}</p>
          ${videos(a.videos)}
          ${a.body.map((p) => `<p>${esc(T(p))}</p>`).join('')}
          ${a.cards?.length ? `<div class="gw3a-rel"><span class="small muted">${esc(T(L('Fiches', 'Profiles')))}</span>${a.cards.map((id) => `<button class="chip" data-card="${id}">${esc(T(card(id).title))}</button>`).join('')}</div>` : ''}
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">${a.links.map(([u, l]) => `<a class="btn" href="${esc(u)}" ${u.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${esc(T(l))}</a>`).join('')}</div>
        </div>
      </section>`;
  };
  const renderCamp = (k = 'camp') => {
    const P = PANELS[k];
    const c = P.list.find((x) => x.id === P.cur);
    const im = pic(c.image);
    root.querySelector(P.box).innerHTML = `
      <section class="card gw3a-age gw3a-camp" style="--tone:${c.tone}">
        <div class="gw3a-img ${im ? c.fit || '' : 'nologo'}" style="${im ? `--img:url('${esc(im)}')` : ''}">${im ? '' : logo(c.game || 'gw1', 'big')}<span class="gw3a-when">${esc(T(c.when))}</span></div>
        <div class="gw3a-txt">
          <h2>${esc(T(c.title))} ${recall()}</h2>
          <p class="gw3a-sub">${esc(T(c.tagline))}</p>
          <p class="small muted">📍 ${esc(T(c.where))}</p>
          ${videos(c.videos)}
          <h3 class="gw3a-h3">${esc(T(c.ctxHead || L('L’époque', 'The era')))}</h3>
          ${c.era_txt.map((p) => `<p>${esc(T(p))}</p>`).join('')}
          <h3 class="gw3a-h3">${esc(T(L('Les enjeux', 'What is at stake')))}</h3>
          <ul class="gw3a-stakes">${c.stakes.map((p) => `<li>${esc(T(p))}</li>`).join('')}</ul>
          <h3 class="gw3a-h3">${esc(T(c.orrHead || L('Et Orr ?', 'And Orr?')))}</h3>
          <p>${esc(T(c.orr))}</p>
          ${c.era || c.cards.length ? `<div class="gw3a-rel"><span class="small muted">${esc(T(L('Voir aussi', 'See also')))}</span>${c.era ? `<button class="chip" data-age-go="${c.era}">${esc(T(era(c.era).short))}</button>` : ''}${c.cards.map((id) => `<button class="chip" data-card="${id}">${esc(T(card(id).title))}</button>`).join('')}</div>` : ''}
        </div>
      </section>`;
  };
  const showCamp = (id, scroll, k = 'camp') => {
    PANELS[k].cur = id;
    root.querySelectorAll(`[data-panel="${k}"]`).forEach((x) => x.classList.toggle('on', x.dataset.camp === id));
    renderCamp(k);
    if (scroll) root.querySelector(PANELS[k].sec).scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const show = (id, scroll) => {
    cur = id;
    root.querySelectorAll('.gw3a-tab').forEach((x) => x.classList.toggle('on', x.dataset.age === id));
    render();
    if (scroll) root.querySelector('#a-eras').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const openCard = (id) => {
    const c = card(id); if (!c) return;
    const im = pic(c.image);
    const m = modal(`<div class="gw3a-modal">
      ${im ? `<div class="gw3a-mimg" style="--img:url('${esc(im)}')"></div>` : ''}
      <h2>${esc(T(c.title))}</h2>
      <div class="gw3a-cg">${c.games.map((g) => `${logo(g, 'xs')} <span class="small muted">${GAME[g]}</span>`).join(' ')}</div>
      ${videos(c.videos)}
      ${c.body.map((p) => `<p>${esc(T(p))}</p>`).join('')}
      <div class="gw3a-rel"><span class="small muted">${esc(T(L('Époques', 'Eras')))}</span>${c.eras.map((e) => `<button class="chip" data-age-go="${e}" data-close>${esc(T(era(e).short))}</button>`).join('')}</div>
    </div>`, 'gw3a-m');
    m.addEventListener('click', (e) => { if (playVideo(e)) return; const b = e.target.closest('[data-age-go]'); if (b) show(b.dataset.ageGo, true); });
  };

  root.addEventListener('click', (e) => {
    if (playVideo(e)) return;
    const wp = e.target.closest('[data-wplay]');
    if (wp) {
      const w = WATCH[+wp.dataset.wplay];
      const m = modal(`<div class="gw3a-modal"><h2>${esc(w.title)}</h2>${videos([w])}</div>`, 'gw3a-m');
      m.addEventListener('click', playVideo);
      m.querySelector('.eg2-vthumb')?.click();
      return;
    }
    const wg = e.target.closest('[data-wgo]');
    if (wg) {
      const [k, id] = WATCH[+wg.dataset.wgo].go;
      if (k === 'era') show(id, true); else if (k === 'card') openCard(id); else showCamp(id, true, k);
      return;
    }
    const ck = e.target.closest('.gw3a-w-ck input');
    if (ck) {
      const row = ck.closest('.gw3a-w-row'), id = row.dataset.w;
      if (ck.checked) seen.add(id); else seen.delete(id);
      saveSeen(); row.classList.toggle('seen', ck.checked);
      root.querySelectorAll('.gw3a-w-count').forEach(watchCount);
      return;
    }
    const ct = e.target.closest('[data-camp]');
    if (ct) { showCamp(ct.dataset.camp, false, ct.dataset.panel); return; }
    const cg = e.target.closest('[data-camp-go]');
    if (cg) { showCamp(cg.dataset.campGo, true); return; }
    const tab = e.target.closest('[data-age]');
    if (tab) { show(tab.dataset.age); return; }
    const go = e.target.closest('[data-age-go]');
    if (go) { show(go.dataset.ageGo, true); return; }
    const c = e.target.closest('[data-card]');
    if (c) { e.preventDefault(); openCard(c.dataset.card); return; }
    const toc = e.target.closest('[data-go]');
    if (toc) { e.preventDefault(); root.querySelector(`#${toc.dataset.go}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  render();
  renderCamp('camp');
  renderCamp('sp');
  root.querySelectorAll('.gw3a-w-count').forEach(watchCount);
}
