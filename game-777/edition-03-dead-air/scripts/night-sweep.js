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
  report as nightReport
} from '../prototype/src/station.js';
import { VISIBLE_SEGMENTS, segmentTarget, isActive } from '../prototype/src/audience.js';
import { makePilot } from '../prototype/src/pilot.js';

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
    grade: nightReport(state).grade,
    inBand: nightReport(state).inBand,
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
    const grades = { S: 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
    for (const r of rows) grades[r.grade] = (grades[r.grade] ?? 0) + 1;
    const avgInBand = rows.length
      ? Number((rows.reduce((a, r) => a + r.inBand, 0) / rows.length).toFixed(1))
      : 0;
    return {
      pilot: pilot.name,
      nights: rows.length,
      wins,
      winRate: Number((wins / rows.length).toFixed(3)),
      expected: pilot.expect,
      avgInBand,
      grades,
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
      const ladder = Object.entries(p.grades)
        .filter(([, n]) => n > 0)
        .map(([g, n]) => `${g}:${n}`)
        .join(' ');
      console.log(
        `  ${p.pilot.padEnd(7)} ${String(p.wins).padStart(3)}/${p.nights} survived ` +
          `(${(p.winRate * 100).toFixed(0)}%, wanted ${(p.expected * 100).toFixed(0)}%)` +
          `   in band ${String(p.avgInBand).padStart(5)}%` +
          (ladder ? `   grades ${ladder}` : '') +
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
