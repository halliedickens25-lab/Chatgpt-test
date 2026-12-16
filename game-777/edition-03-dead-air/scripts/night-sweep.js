#!/usr/bin/env node
/**
 * night-sweep — the machine plays DEAD AIR so you don't have to be awake for it
 * ============================================================================
 *
 * This is the whole point of the autonomous loop. Nobody is pinged, nothing
 * needs a human, and no agent session has to be running. It boots the real
 * night, hands the controls to three pilots of different competence, and plays
 * hundreds of nights looking for the place where the balance gives way.
 *
 * The question it answers is the one the tests cannot: *is the game still fair
 * for a human hand rather than a perfect one?* A sharp autopilot should nearly
 * always survive. A sloppy one should struggle. If the gap between them closes,
 * the game has stopped being a skill test. If the sharp one starts dying, the
 * balance has broken. Either way the sweep says so, in a file, without waking
 * anybody up.
 *
 * Run it:
 *   node scripts/night-sweep.js              # sweep and print
 *   node scripts/night-sweep.js --json       # machine-readable to stdout
 *   node scripts/night-sweep.js --seeds 200  # a longer night shift
 *
 * Exit code is 0 when the balance holds, 1 when it has broken or regressed
 * against the committed baseline. That is what turns it into a CI signal.
 *
 * Determinism: no Math.random, no Date.now, no performance.now. Same input,
 * same verdict, forever. (The repository's CI greps for exactly those.)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  createNight,
  tick,
  pressCut,
  switchChannel,
  setBoost,
  NIGHT_MS,
  BAND,
  bandAt,
} from '../prototype/src/station.js';
import { VISIBLE_SEGMENTS, segmentTarget, isActive } from '../prototype/src/audience.js';

const FRAME = 16;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPORT_DIR = path.join(HERE, '..', 'reports');
const REPORT_PATH = path.join(REPORT_DIR, 'night-sweep.json');
const BASELINE_PATH = path.join(REPORT_DIR, 'night-sweep-baseline.json');

/**
 * Pilots, from expert to careless. `reaction` is how many milliseconds pass
 * between decisions; `noise` is how badly they misjudge what a channel is about
 * to do; `fumble` is how often they simply miss an intrusion. A human is not a
 * slower computer — they are a *wronger* one, and the thing they most reliably
 * do is fail to press the button in time, so fumble carries most of the weight.
 */
const PILOTS = [
  { name: 'sharp', reaction: 200, noise: 0.0, fumble: 0.0, expect: 0.95 },
  { name: 'human', reaction: 550, noise: 0.05, fumble: 0.06, expect: 0.7 },
  { name: 'sloppy', reaction: 1000, noise: 0.11, fumble: 0.3, expect: 0.15 },
];

/** Predicted steady-state audience for a channel, as the HUD shows it. */
function predictedViewers(state, channelIndex, noise, wobble) {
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
function makePilot(pilot, seed) {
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
    const mid = (band.low + band.high) / 2;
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

function seedHash(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Play one night with one pilot. Returns the outcome. */
function playNight(seed, pilot) {
  const state = createNight({ seed });
  const fly = makePilot(pilot, seed);
  let t = 0;
  while (t < NIGHT_MS && state.mode === 'ON_AIR') {
    fly(state);
    tick(state, FRAME);
    t += FRAME;
  }
  return {
    seed,
    pilot: pilot.name,
    won: state.mode === 'WON',
    reason: state.mode === 'WON' ? null : state.reason,
    clock: state.mode === 'WON' ? '06:00' : null,
    viewers: Math.round(state.viewers * 100),
    peak: Math.round(state.peakViewers ?? state.viewers * 100),
    failures: state.failures,
    // How far into the night the wheel came off. A loss at 05:50 is a knife
    // edge; a loss at 03:20 means the opening is wrong.
    survivedMs: Math.round(t),
  };
}

/** Run the whole sweep. Pure: same arguments, same output. */
export function sweep({ count = 48 } = {}) {
  const results = [];
  for (const pilot of PILOTS) {
    for (let i = 0; i < count; i++) {
      const seed = `sweep-${pilot.name}-${String(i).padStart(4, '0')}`;
      results.push(playNight(seed, pilot));
    }
  }

  const byPilot = PILOTS.map((pilot) => {
    const rows = results.filter((r) => r.pilot === pilot.name);
    const wins = rows.filter((r) => r.won).length;
    const reasons = {};
    for (const r of rows) {
      if (r.won) continue;
      reasons[r.reason] = (reasons[r.reason] ?? 0) + 1;
    }
    const losses = rows.filter((r) => !r.won);
    const earliest = losses.length
      ? losses.reduce((a, b) => (a.survivedMs <= b.survivedMs ? a : b))
      : null;
    return {
      pilot: pilot.name,
      nights: rows.length,
      wins,
      winRate: Number((wins / rows.length).toFixed(3)),
      expected: pilot.expect,
      reasons,
      earliestLoss: earliest ? { seed: earliest.seed, atMs: earliest.survivedMs } : null,
    };
  });

  // The ordering that makes the game a skill test rather than a coin flip.
  const sharp = byPilot.find((p) => p.pilot === 'sharp');
  const human = byPilot.find((p) => p.pilot === 'human');
  const sloppy = byPilot.find((p) => p.pilot === 'sloppy');

  const problems = [];
  if (sharp.winRate < sharp.expected) {
    problems.push(
      `a sharp pilot only survived ${(sharp.winRate * 100).toFixed(0)}% of nights ` +
        `(wanted ${(sharp.expected * 100).toFixed(0)}%) — the balance has become unfair`
    );
  }
  if (human.winRate < human.expected) {
    problems.push(
      `a human-paced pilot only survived ${(human.winRate * 100).toFixed(0)}% of nights ` +
        `(wanted ${(human.expected * 100).toFixed(0)}%) — the game is no longer playable by hand`
    );
  }
  if (sloppy.winRate > 0.5) {
    problems.push(
      `a careless pilot still survived ${(sloppy.winRate * 100).toFixed(0)}% of nights — ` +
        `the night forgives too much and stops being a skill test`
    );
  }
  if (sloppy.winRate > human.winRate) {
    problems.push('carelessness is being rewarded — the sloppy pilot beats the human one');
  }
  if (sharp.winRate <= sloppy.winRate) {
    problems.push('skill makes no difference — the night is a coin flip');
  }

  return {
    generatedBy: 'scripts/night-sweep.js',
    version: 1,
    frameMs: FRAME,
    nightsPerPilot: count,
    totalNights: results.length,
    byPilot,
    results,
    verdict: problems.length === 0 ? 'HOLDS' : 'BROKEN',
    problems,
  };
}

/** Compare against the committed baseline, so a regression is loud. */
function regressions(report, baseline) {
  if (!baseline || !baseline.byPilot) return [];
  const out = [];
  for (const now of report.byPilot) {
    const before = baseline.byPilot.find((p) => p.pilot === now.pilot);
    if (!before) continue;
    const delta = now.winRate - before.winRate;
    if (delta < -0.1) {
      out.push(
        `${now.pilot} win rate fell from ${(before.winRate * 100).toFixed(0)}% to ` +
          `${(now.winRate * 100).toFixed(0)}%`
      );
    }
  }
  return out;
}

function main() {
  const argv = process.argv.slice(2);
  const json = argv.includes('--json');
  const seedsAt = argv.indexOf('--seeds');
  const count = seedsAt >= 0 ? Number(argv[seedsAt + 1]) : 48;

  const report = sweep({ count });

  let baseline = null;
  try {
    baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  } catch {
    baseline = null; // first run, or the baseline was deleted on purpose
  }
  const regression = regressions(report, baseline);
  const failed = report.verdict !== 'HOLDS' || regression.length > 0;

  fs.mkdirSync(REPORT_DIR, { recursive: true, mode: 0o755 });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + '\n');

  if (json) {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  } else {
    console.log(`night sweep — ${report.totalNights} nights, ${count} per pilot`);
    console.log('');
    for (const p of report.byPilot) {
      const reasons = Object.entries(p.reasons)
        .map(([k, v]) => `${k.toLowerCase()} ${v}`)
        .join(', ');
      console.log(
        `  ${p.pilot.padEnd(7)} ${String(p.wins).padStart(3)}/${p.nights} survived ` +
          `(${(p.winRate * 100).toFixed(0)}%, wanted ${(p.expected * 100).toFixed(0)}%)` +
          (reasons ? `   loses to: ${reasons}` : '')
      );
    }
    if (report.problems.length) {
      console.log('');
      console.log('BALANCE IS BROKEN');
      for (const p of report.problems) console.log(`  - ${p}`);
    }
    if (regression.length) {
      console.log('');
      console.log('REGRESSION AGAINST BASELINE');
      for (const r of regression) console.log(`  - ${r}`);
    }
    console.log('');
    console.log(failed ? 'verdict: not fit to ship' : 'verdict: the balance holds');
    console.log(`report: ${path.relative(process.cwd(), REPORT_PATH)}`);
  }

  process.exit(failed ? 1 : 0);
}

// Only run when invoked directly, so tests can import sweep().
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main();
}
