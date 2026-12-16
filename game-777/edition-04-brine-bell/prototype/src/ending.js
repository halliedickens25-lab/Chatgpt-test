/**
 * Reachable first-ending ledger rules for BRINE BELL (Depth 05 — The Bell-Well).
 * Pure, static, deterministic, zero network or LLM calls.
 *
 * Diegetic genre-shift beat: ringing the Brine Bell shifts the game from a
 * frantic chase into the drowned mine-clerk's quiet tally sheet.
 */

export const ENDING_SEED = 4; // chambers 00, 01, 02, 03, then 04 = THE BELL-WELL (5/5)
export const BELL_BONUS_SALT = 2;

export function isEndingSeed(seed) {
  return Number(seed) === ENDING_SEED;
}

export function formatDepthLabel(seed, endless = false) {
  const n = Number(seed) || 0;
  if (!endless && n === ENDING_SEED) return 'WELL';
  if (!endless && n < ENDING_SEED) return `${n + 1}/${ENDING_SEED + 1}`;
  return String(n).padStart(2, '0');
}

export function selectEpitaph({ splashes = 0, edgesSeen = 0, deaths = 0 } = {}) {
  if (splashes === 0) {
    return 'Dry boots all the way down. The shaft never heard you.';
  }
  if (edgesSeen >= 3) {
    return 'You bent the dark three ways and kept the bell.';
  }
  if (deaths >= 1) {
    return 'You stepped across your own chalk to reach daylight.';
  }
  return 'The clapper falls. Brine settles. Keep descending?';
}
