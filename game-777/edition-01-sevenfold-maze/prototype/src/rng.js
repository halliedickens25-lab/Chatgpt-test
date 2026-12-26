/**
 * Deterministic RNG.
 *
 * Every procedural decision in the game must flow through here. Seeded, pure,
 * and dependency-free so that a run can be reproduced from a short seed string
 * (see docs/01-GAME-DESIGN.md, "Seed sharing"). If you reach for Math.random()
 * anywhere in game logic, you have broken reproducibility and the tests.
 */

/** FNV-1a. Maps a human-readable seed ("777-EMBER") to a uint32. */
export function hashSeed(input) {
  const str = String(input);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mulberry32: tiny, fast, good enough for gameplay. Returns [0,1). */
export function mulberry32(state) {
  let a = state >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Accepts a string or number seed and returns a stateful generator. */
export function makeRng(seed) {
  const state = typeof seed === 'number' ? seed >>> 0 : hashSeed(seed);
  return mulberry32(state);
}

/** Integer in [0, n). */
export function randomInt(rng, n) {
  return Math.floor(rng() * n);
}

/** Picks one element; returns undefined for an empty list. */
export function pick(rng, list) {
  if (!list || list.length === 0) return undefined;
  return list[randomInt(rng, list.length)];
}
