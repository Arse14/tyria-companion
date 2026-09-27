// Événements dérivés du référentiel des cycles (data/timeline.js).
// Chaque phase nommée d'une carte devient un événement : utilisé par la liste, la grille,
// les alertes et le mode compact. La frise par région lit directement data/timeline.js.

import { MAPS, REGIONS, WORLDBOSS_API_IDS, slots } from './timeline.js';

export const EXTENSIONS = REGIONS;
export const CATEGORIES = ['boss', 'hardcore', 'meta', 'other'];

export const EVENTS = [];
MAPS.forEach((m) => {
  if (m.type === 'daynight') return;
  Object.entries(m.segs).forEach(([r, [en, fr, wp, color]]) => {
    if (!en || en === '(continued)') return;
    EVENTS.push({
      id: `${m.key}:${r}`,
      mapKey: m.key,
      r: Number(r),
      ext: m.region,
      cat: m.type,
      name: { fr: fr || en, en },
      map: m.name,
      wp: wp || null,
      color,
      apiId: WORLDBOSS_API_IDS[en] || null,
      _map: m,
    });
  });
});

/** Créneaux (ms) de l'événement entre from et to. */
export function occurrences(e, from, to) {
  return slots(e._map, from, to).filter((s) => s.r === e.r).map((s) => ({ start: s.start, end: s.end }));
}

/** État actuel : { state: 'active'|'soon'|'upcoming', start, end, secs } */
export function status(e, now = Date.now()) {
  const occ = occurrences(e, now - 6 * 3600e3, now + 2 * 86400e3);
  const active = occ.find((o) => o.start <= now && now < o.end);
  if (active) return { state: 'active', ...active, secs: (active.end - now) / 1000 };
  const next = occ.find((o) => o.start > now);
  if (!next) return { state: 'upcoming', start: now + 86400e3, end: now + 86400e3, secs: 86400 };
  const secs = (next.start - now) / 1000;
  return { state: secs <= 15 * 60 ? 'soon' : 'upcoming', ...next, secs };
}
