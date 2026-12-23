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

// v0.96 — les étages de la carte pèsent plusieurs Mo une fois lus. Ils ne sont plus gardés en mémoire pendant
// toute la session : chaque utilisateur (carte, timers, guides) en tire ce qu'il lui faut, puis la réponse brute
// est libérée une minute après la dernière demande (IndexedDB la resservira au besoin, sans réseau).
const RELEASE_MS = 60e3;
let floorTimer = 0, worldTimer = 0;
export const bigFloor = (f, extra = {}) => api.get(`/v2/continents/${CONTINENT}/floors/${f}`, { ttl: api.TTL.STATIC, memo: false, ...extra });

export function floor() {
  const lang = document.documentElement.lang;
  if (!floorPromise || floorLang !== lang) {
    floorLang = lang;
    index = null;
    floorPromise = bigFloor(FLOOR).catch((e) => { floorPromise = null; throw e; });
  }
  clearTimeout(floorTimer);
  floorTimer = setTimeout(() => { floorPromise = null; }, RELEASE_MS);
  return floorPromise;
}

/** Index id -> point d'intérêt (avec nom de la carte). Copie réduite aux champs utiles (v0.96). */
export async function poiIndex() {
  if (index && floorLang === document.documentElement.lang) return index;
  const f = await floor();
  const idx = new Map();
  Object.values(f.regions || {}).forEach((region) => {
    Object.values(region.maps || {}).forEach((m) => {
      Object.values(m.points_of_interest || {}).forEach((p) => {
        idx.set(p.id, { id: p.id, name: p.name, type: p.type, coord: p.coord, chat_link: p.chat_link, mapName: m.name, regionName: region.name });
      });
    });
  });
  index = idx;
  return idx;
}

// ---------------------------------------------------------------- données de la carte interactive
// L'étage 1 de l'API ne contient pas les cartes de Path of Fire (Oasis de cristal, Désolation, Vabbi…) :
// elles sont publiées sur l'étage 49 du même continent, dans le même repère de coordonnées
// (vérifié : aucune superposition avec les cartes de l'étage 1, Istan leur est contigu).
export const PATCH_FLOORS = [49];
let worldPromise = null;
let worldLang = null;

/**
 * Étage 1 complété par les cartes explorables des étages PATCH_FLOORS, avec le type de chaque carte
 * (/v2/maps : Public, Instance, Pvp…) pour écarter les instances qui se superposent aux cartes ouvertes.
 * Renvoie { floor, types: Map(id → type) | null }.
 */
export function worldData() {
  const lang = document.documentElement.lang;
  if (!worldPromise || worldLang !== lang) {
    worldLang = lang;
    worldPromise = (async () => {
      const base = await floor();
      const extras = await Promise.all(PATCH_FLOORS.map((f) => bigFloor(f).catch(() => null)));
      const ids = new Set();
      Object.values(base.regions || {}).forEach((r) => Object.keys(r.maps || {}).forEach((id) => ids.add(Number(id))));
      extras.forEach((fl) => Object.values(fl?.regions || {}).forEach((r) => Object.keys(r.maps || {}).forEach((id) => ids.add(Number(id)))));
      let types = null;
      try {
        const defs = await api.getMany('/v2/maps', [...ids], { lang: false });
        if (defs.size) types = new Map([...defs.values()].map((m) => [m.id, m.type]));
      } catch { /* sans /v2/maps : toutes les cartes sont gardées */ }
      // Fusion : régions de l'étage 1 + cartes publiques absentes de l'étage 1
      const regions = {};
      Object.entries(base.regions || {}).forEach(([k, r]) => { regions[k] = { ...r, maps: { ...r.maps } }; });
      extras.forEach((fl) => Object.entries(fl?.regions || {}).forEach(([k, r]) => {
        Object.entries(r.maps || {}).forEach(([id, m]) => {
          const isPublic = types ? types.get(Number(id)) === 'Public' : false;
          if (!isPublic) return;
          if (Object.values(regions).some((rr) => rr.maps && rr.maps[id])) return;
          const target = Object.values(regions).find((rr) => rr.name === r.name) || (regions[`x${k}`] ||= { ...r, maps: {} });
          target.maps[id] = m;
        });
      }));
      return { floor: { ...base, regions }, types };
    })().catch((e) => { worldPromise = null; throw e; });
  }
  clearTimeout(worldTimer);
  worldTimer = setTimeout(() => { worldPromise = null; }, RELEASE_MS);
  return worldPromise;
}
