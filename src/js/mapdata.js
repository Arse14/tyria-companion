// Données de carte partagées (continent Tyrie, étage 1) : utilisées par la carte interactive
// et par les timers (vérification des codes de points de passage).

import * as api from './api.js';

let floorPromise = null;
let floorLang = null;
let index = null;

export const CONTINENT = 1;
export const FLOOR = 1;

export function continentInfo() {
  return api.get(`/v2/continents/${CONTINENT}`, { ttl: api.TTL.STATIC });
}

export function floor() {
  const lang = document.documentElement.lang;
  if (!floorPromise || floorLang !== lang) {
    floorLang = lang;
    index = null;
    floorPromise = api.get(`/v2/continents/${CONTINENT}/floors/${FLOOR}`, { ttl: api.TTL.STATIC })
      .catch((e) => { floorPromise = null; throw e; });
  }
  return floorPromise;
}

/** Index id -> point d'intérêt (avec nom de la carte). */
export async function poiIndex() {
  if (index) return index;
  const f = await floor();
  const idx = new Map();
  Object.values(f.regions || {}).forEach((region) => {
    Object.values(region.maps || {}).forEach((m) => {
      Object.values(m.points_of_interest || {}).forEach((p) => {
        idx.set(p.id, { ...p, mapName: m.name, regionName: region.name });
      });
    });
  });
  index = idx;
  return idx;
}
