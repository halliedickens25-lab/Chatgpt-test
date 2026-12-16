import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createNight,
  tick,
  pressCut,
  switchChannel,
  setBoost,
  currentOf,
  clockString,
  bandState,
  NIGHT_MS,
  BAND,
  bandAt,
  report,
} from '../prototype/src/station.js';
import { SEGMENTS, VISIBLE_SEGMENTS, segmentTarget, isActive } from '../prototype/src/audience.js';
import { advance } from '../prototype/src/programs.js';
import { makePilot } from '../prototype/src/pilot.js';

const FRAME = 16;

function run(state, ms, onFrame) {
  let t = 0;
  while (t < ms && state.mode === 'ON_AIR') {
    if (onFrame) onFrame(state, t);
    tick(state, FRAME);
    t += FRAME;
  }
  return state;
}

/** Predicted steady-state audience for a channel right now. */
function predictedViewers(state, channelIndex) {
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
  return total;
}

/**
 * A competent operator: keeps the number in the band, fixes intrusions, and
 * doesn't burn power. If this cannot survive the night, the game is unwinnable.
 */
/**
 * The operator the games are played by in these tests: the same pilot the night
 * sweep uses, with a human decision cadence and a slightly wrong read of the
 * audience. It is not an optimal player — power management and channel choice
 * are heuristics — but it is the player the balance is measured against.
 */
const pilots = new WeakMap();
function autopilot(state) {
  let p = pilots.get(state);
  if (!p) {
    p = makePilot({ reaction: 550, noise: 0.05, fumble: 0 }, String(state.seed));
    pilots.set(state, p);
  }
  p(state);
}

test('a new night starts in the band with the transmitter warmed up', () => {
  const state = createNight({ seed: 'test' });
  assert.equal(state.mode, 'ON_AIR');
  assert.ok(state.signal > 50);
  assert.ok(state.power > 90);
  assert.equal(bandState(state), 'safe');
  assert.equal(state.channels.length, 3);
});

test('the clock runs from 03:00 toward dawn', () => {
  const state = createNight({ seed: 'test' });
  assert.equal(clockString(state), '03:00');
  run(state, NIGHT_MS / 2, (s) => autopilot(s));
  assert.ok(clockString(state) >= '04:00', `got ${clockString(state)}`);
  run(state, NIGHT_MS, (s) => autopilot(s));
  assert.equal(clockString(state), '06:00');
});

test('an unpiloted station does not survive the night', () => {
  // The opening programme is deliberately safe, so doing nothing must still
  // eventually lose once the rotation moves on. Which failure comes first is
  // not the point; surviving is.
  const state = createNight({ seed: 'test' });
  run(state, NIGHT_MS);
  assert.notEqual(state.mode, 'WON');
  assert.ok(['DARK', 'ON_AIR'].includes(state.reason), `reason ${state.reason}`);
});

test('a safe programme is always available somewhere in the schedule', () => {
  // The schedule invariant the whole game rests on. Without it the player can be
  // put in an unwinnable position through no fault of their own.
  const state = createNight({ seed: 'sched' });
  const signal = 0.6;
  for (let t = 0; t <= NIGHT_MS; t += 1000) {
    const s2 = createNight({ seed: 'sched' });
    s2.elapsed = 0;
    // Fast-forward the playheads only.
    for (let k = 0; k < t; k += 100) {
      s2.playheads = s2.playheads.map((h, i) => advance(i, h.index, h.elapsed, 100, s2.channels));
    }
    const progress = Math.min(1, t / NIGHT_MS);
    // Availability is a property of the dial, not of one fixed signal. The
    // player controls signal, so the invariant that matters is: *some* setting
    // of the transmitter puts *some* programme inside the band. Asserting it at
    // a single signal would test a game nobody plays.
    const band = bandAt(progress);
    let anySafe = false;
    for (let i = 0; i < 3 && !anySafe; i++) {
      const p = s2.channels[i].programs[s2.playheads[i].index % 3];
      for (let sig = 0.4; sig <= 0.98; sig += 0.02) {
        let level = 0;
        for (const seg of VISIBLE_SEGMENTS) level += seg.share * segmentTarget(seg, p, sig);
        if (level >= band.low && level <= band.high) {
          anySafe = true;
          break;
        }
      }
    }
    assert.ok(anySafe, `no safe channel at t=${t}ms`);
  }
});

test('a competent operator survives to dawn', () => {
  const state = createNight({ seed: 'test' });
  run(state, NIGHT_MS + 2000, (s) => autopilot(s));
  assert.equal(state.mode, 'WON', `died at ${clockString(state)} / ${state.reason}`);
});

test('the grade separates operators that survival cannot', () => {
  // Survival saturates: once both edges are survivable, a careful hand and a
  // lagging hand both finish most nights. The grade is the score — how much
  // slipped — and it has to order the two, or the game has no skill signal left.
  const rank = { S: 5, A: 4, B: 3, C: 2, D: 1, F: 0 };
  const play = (params, seed) => {
    const state = createNight({ seed });
    const fly = makePilot(params, seed);
    for (let t = 0; t < NIGHT_MS && state.mode === 'ON_AIR'; t += FRAME) {
      fly(state);
      tick(state, FRAME);
    }
    return rank[report(state).grade];
  };
  const sharp = { reaction: 200, noise: 0, fumble: 0 };
  const sloppy = { reaction: 1000, noise: 0.11, fumble: 0.3 };
  const seeds = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'];
  const sum = (params) => seeds.reduce((a, sd) => a + play(params, sd), 0) / seeds.length;
  const sharpScore = sum(sharp);
  const sloppyScore = sum(sloppy);
  assert.ok(
    sharpScore > sloppyScore + 1,
    `grades did not separate the operators: sharp ${sharpScore.toFixed(2)} vs sloppy ${sloppyScore.toFixed(2)}`
  );
});

test('the night is survivable across many seeds', () => {
  // This operator reads the schedule and answers intrusions, but it does not
  // reason about power and it commits to a channel for two seconds at a time —
  // it is a good player, not an optimal one. It is expected to lose a night now
  // and then; what must never happen is losing the whole game, or dying to a
  // reason the rules do not describe. The guarantee for a *precise* operator
  // (48 nights, no losses) is enforced by the night sweep, not here.
  let won = 0;
  for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
    const state = createNight({ seed });
    run(state, NIGHT_MS + 2000, (s) => autopilot(s));
    if (state.mode === 'WON') won++;
    else assert.ok(['DARK', 'NOTICED', 'ON_AIR'].includes(state.reason), `seed ${seed} reason ${state.reason}`);
  }
  assert.ok(won >= 5, `only ${won}/6 seeds won`);
});

test('popularity is the danger: boosting a hit programme gets you noticed', () => {
  const state = createNight({ seed: 'hot' });
  // Force the western's hot episode onto air, then boost through it.
  state.playheads[0].index = 0;
  state.playheads[0].elapsed = 0;
  let peakHeat = 0;
  run(state, 75000, (s) => {
    peakHeat = Math.max(peakHeat, s.heat);
    setBoost(s, s.power > 5);
  });
  // Popularity is still the danger: boosting through a hit drives heat past the
  // limit and earns a warning. It no longer ends the night on its own (see the
  // staircase test below) — and it is not a free strategy either, because the
  // station cannot afford permanent boost and loses intrusions instead.
  assert.ok(peakHeat > 0.6, `heat should exceed the limit, peaked at ${peakHeat.toFixed(2)}`);
  assert.ok(state.warnings >= 1, 'expected at least one warning');
  assert.equal(state.mode, 'LOST');
});

test('being noticed is a staircase: one warning survives, three end the night', () => {
  // Both edges are staircases now, not cliffs. While either edge was instantly
  // lethal, an accurate operator either never touched it (100% survival) or
  // touched it once and died (0%) — no other constant could produce difficulty
  // in between. The mechanism is pinned here directly.
  const hold = (state, ms) => {
    for (let t = 0; t < ms; t += 16) {
      state.heat = 1; // hold the station above the heat limit
      tick(state, 16);
      if (state.mode !== 'ON_AIR') return;
    }
  };

  const once = createNight({ seed: 'notice' });
  hold(once, 6000);
  assert.equal(once.warnings, 1, 'one notice should issue one warning');
  assert.equal(once.mode, 'ON_AIR', 'a single notice must not end the night');

  const thrice = createNight({ seed: 'notice' });
  hold(thrice, 6000);
  hold(thrice, 6000);
  assert.equal(thrice.mode, 'ON_AIR', 'two notices must not end the night');
  hold(thrice, 6000);
  assert.equal(thrice.warnings, 3);
  assert.equal(thrice.mode, 'LOST');
  assert.equal(thrice.reason, 'NOTICED');
});

test('a dying transmitter starves the audience', () => {
  // The mirror of the test above: a clean picture is dangerous, so the loop is
  // "hold the signal mid-range", not "maximise the signal".
  const alive = createNight({ seed: 'sig' });
  setBoost(alive, true);
  run(alive, 8000, (s) => setBoost(s, true));
  const withSignal = alive.viewers;

  const fading = createNight({ seed: 'sig' });
  fading.signal = 8;
  for (const seg of VISIBLE_SEGMENTS) fading.adoption[seg.id] = 0.9;
  run(fading, 3000);
  assert.ok(
    fading.viewers < withSignal,
    `a dark picture should lose the audience (${fading.viewers.toFixed(2)} vs ${withSignal.toFixed(2)})`
  );
});

test('power never goes negative and caps at full', () => {
  const state = createNight({ seed: 'power' });
  setBoost(state, true);
  run(state, 30000, (s) => setBoost(s, true));
  assert.ok(state.power >= 0 && state.power <= 100, `power ${state.power}`);
  for (let i = 0; i < 400; i++) tick(state, FRAME);
  assert.ok(state.power <= 100);
});

test('cutting to test pattern cleans the signal and loses the audience', () => {
  const state = createNight({ seed: 'cut' });
  run(state, 6000);
  state.adoption.insomniac = 0.9;
  const before = state.adoption.insomniac;
  state.signal = 30;
  const result = pressCut(state);
  assert.equal(result, 'cut');
  assert.ok(state.signal > 30, 'signal should improve');
  assert.ok(state.adoption.insomniac < before, 'viewers should drop');
  assert.equal(pressCut(state), 'cooldown', 'cut has a cooldown');
});

test('each channel demands its own intrusion response', () => {
  const windows = createNight({ seed: 'w' }).channels.map((c) => c.intrusion.windowMs);
  assert.equal(new Set(windows).size, 3, 'windows should differ per channel');
  const presses = createNight({ seed: 'w' }).channels.map((c) => c.intrusion.presses);
  assert.deepEqual(presses, [1, 1, 2], 'the ad channel needs a double confirm');
});

test('an intrusion needs the channel-specific number of presses', () => {
  const state = createNight({ seed: 'intrude' });
  // Force an intrusion on channel 3 (2 presses).
  switchChannel(state, 2);
  state.intrusion = { t: 2000, windowMs: 2200, presses: 2, verb: 'DOUBLE CONFIRM', channel: 2 };
  assert.equal(pressCut(state), 'cut');
  assert.ok(state.intrusion, 'one press is not enough');
  assert.equal(pressCut(state), 'resolved');
  assert.equal(state.intrusion, null);
});

test('three missed intrusions end the night on air', () => {
  const state = createNight({ seed: 'miss' });
  // Keep the audience healthy so the dark timer cannot be the cause of death.
  for (const seg of VISIBLE_SEGMENTS) state.adoption[seg.id] = 0.55;
  for (let i = 0; i < 3; i++) {
    state.intrusion = { t: 1, windowMs: 100, presses: 1, verb: 'X', channel: 0 };
    tick(state, 16);
    for (const seg of VISIBLE_SEGMENTS) state.adoption[seg.id] = 0.55;
  }
  assert.equal(state.failures, 3);
  assert.equal(state.mode, 'LOST');
  assert.equal(state.reason, 'ON_AIR');
});

test('the unlisted segment grows when you miss', () => {
  const state = createNight({ seed: 'other' });
  state.adoption.other = 0;
  state.intrusion = { t: 1, windowMs: 100, presses: 1, verb: 'X', channel: 0 };
  state.viewers = 0.3;
  tick(state, 16);
  assert.ok(state.adoption.other > 0, 'noise feeds it');
});

test('no channel is a safe home for the whole night', () => {
  // Every channel rotates through a hot, a safe, and a starving programme. If
  // sitting on one channel could hold the band, the channel dial would be
  // decoration and the game would have no decisions in it.
  for (let ch = 0; ch < 3; ch++) {
    const state = createNight({ seed: 'static-home' });
    switchChannel(state, ch);
    run(state, NIGHT_MS, (s) => {
      switchChannel(s, ch);
      if (s.intrusion && s.intrusion.t < s.intrusion.windowMs * 0.8) pressCut(s);
    });
    assert.notEqual(
      state.mode,
      'WON',
      `channel ${ch} should not be survivable by sitting on it`
    );
  }
});

test('every channel has a wide spread of programme levels', () => {
  // The balance invariant behind the test above. If a channel's programmes all
  // pulled roughly the same audience, sitting on it would be a winning strategy
  // and the dial would be decoration. Asserted so schedule edits cannot quietly
  // break it.
  for (const signal of [0.7, 0.9]) {
    for (const ch of createNight({ seed: 'x' }).channels) {
      const levels = ch.programs.map((p) => {
        let total = 0;
        for (const seg of VISIBLE_SEGMENTS) total += seg.share * segmentTarget(seg, p, signal);
        return total;
      });
      const spread = Math.max(...levels) - Math.min(...levels);
      assert.ok(
        spread > 0.3,
        `${ch.name} spread is only ${spread.toFixed(2)} at signal ${signal}`
      );
    }
  }
});
