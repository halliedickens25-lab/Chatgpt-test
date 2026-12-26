/**
 * The pilot — one operator, many hands.
 *
 * This is the only piece of DEAD AIR that is allowed to be shared between the
 * tests and the balance sweep, because the whole value of the sweep depends on
 * it flying the same way the tests say a player flies. It was duplicated once:
 * the sweep's operator read the schedule and managed power, the test's operator
 * did neither, and the two disagreed loudly — the sweep reported a 98% survivor
 * while the test watched the same night end in dead air. That disagreement was
 * the instrument, not the game. Now there is one pilot and the disagreement
 * cannot happen again.
 *
 * Competence is parameters, not code: `reaction` is a decision cadence in ms,
 * `noise` is how wrong the operator's read of the audience is, `fumble` is the
 * chance of freezing on an intrusion. Everything else is deterministic.
 */

import {
  NIGHT_MS,
  bandAt,
  pressCut,
  switchChannel,
  setBoost,
} from './station.js';
import { VISIBLE_SEGMENTS, segmentTarget, isActive } from './audience.js';

/** Predicted steady-state audience for a channel, as the HUD shows it. */
export function predictedViewers(state, channelIndex, noise, wobble) {
  const ch = state.channels[channelIndex];
  const head = state.playheads[channelIndex];
  const program = ch.programs[head.index % ch.programs.length];
  const signalNorm = state.signal / 100;
  const progress = Math.min(1, state.elapsed / NIGHT_MS);
  let total = 0;
  for (const seg of VISIBLE_SEGMENTS) {
    if (!isActive(seg, progress)) continue;
    total += seg.share * segmentTarget(seg, program, signalNorm);
  }
  // A careless pilot sees a slightly wrong station.
  return total * (1 + noise * wobble);
}

/**
 * Build a pilot. Deterministic wobble comes from the seed, not from a random
 * number generator, so a sloppy night is reproducible.
 */
export function makePilot(pilot, seed) {
  let wobble = 0;
  let nextDecision = 0;

  return function fly(state) {
    if (state.elapsed < nextDecision) return;
    nextDecision = state.elapsed + pilot.reaction;
    wobble = ((state.elapsed * 2654435761 + seedHash(seed)) % 2000) / 1000 - 1;

    // Intrusions are the only terminal threat on a short clock. Answer them —
    // unless this pilot is the kind that freezes. The coin is deterministic, so
    // the same seed always fumbles the same press.
    if (state.intrusion && state.intrusion.t < state.intrusion.windowMs * 0.75) {
      const coin = ((seedHash(seed + ':fumble:' + state.failures + ':' + state.intrusion.t) % 1000) / 1000);
      if (coin >= pilot.fumble) pressCut(state);
      return;
    }

    // The band moves, so the pilot has to read it at the current minute rather
    // than carry one number through the night.
    const band = bandAt(state.elapsed / NIGHT_MS);
    // Aim low in the window, and lower as the night goes on. Once the top of the
    // band is itself watched, the midpoint is a losing target; and because both
    // scrutiny and the warnings already on your record push heat up, the safe
    // target drifts toward the floor. A player learns to follow it down.
    const aim = 0.45 - 0.3 * (state.elapsed / NIGHT_MS);
    const mid = band.low + aim * (band.high - band.low);
    const here = predictedViewers(state, state.channel, pilot.noise, wobble);

    // Direction matters as much as distance. A pilot that only ever bails out of
    // hot programmes has no verb for the second half of the night, when the job
    // is to get the number UP without tripping the heat. Two kinds of mistake:
    // being under the band (dark) and over it (noticed).
    const under = here < band.low + 0.015;
    const over = here > band.high - 0.015;

    if ((under || over) && state.cutCooldown <= 0) {
      // Look for a channel that moves the number the way it needs to go.
      let best = state.channel;
      let bestScore = here;
      for (let i = 0; i < state.channels.length; i++) {
        if (i === state.channel) continue;
        const level = predictedViewers(state, i, pilot.noise, wobble);
        const better = under ? level > bestScore : level < bestScore;
        if (better) {
          bestScore = level;
          best = i;
        }
      }
      if (best !== state.channel) switchChannel(state, best);
    } else if (Math.abs(here - mid) > 0.05) {
      // Comfortable enough to optimise: sit near the middle of the window.
      let best = state.channel;
      let bestErr = Math.abs(here - mid);
      for (let i = 0; i < state.channels.length; i++) {
        if (i === state.channel) continue;
        const err = Math.abs(predictedViewers(state, i, pilot.noise, wobble) - mid);
        if (err < bestErr) {
          bestErr = err;
          best = i;
        }
      }
      if (best !== state.channel && bestErr + 0.02 < Math.abs(here - mid)) {
        switchChannel(state, best);
      }
    }

    // Signal is the fine control: it raises or lowers what the programme pulls.
    // Never boost into a hit programme, but do boost to *reach* a band that has
    // climbed past where the station currently sits.
    const now = predictedViewers(state, state.channel, pilot.noise, wobble);
    const wantMore = now < mid;
    setBoost(state, state.signal < 62 && state.power > 30 && (wantMore ? now < band.high - 0.02 : now < band.high - 0.05));
  };
}

export function seedHash(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
