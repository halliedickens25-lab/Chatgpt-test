/**
 * Station rules. No DOM.
 *
 * The whole design in one sentence: you must keep the audience inside a narrow
 * band, because too few viewers and the station loses power, and too many and
 * something notices you. Every tool you have pushes the number up or down, so
 * you are always nudging, never settled.
 */

import { makeRng } from './rng.js';
import { CHANNELS, advance } from './programs.js';
import {
  SEGMENTS,
  isActive,
  segmentTarget,
  viewersPct,
  otherAdoption,
} from './audience.js';

export const NIGHT_MS = 150000; // 03:00 -> dawn, about two and a half minutes
export const BAND = { low: 0.13, high: 0.44 };

/**
 * The band is not fixed, and that is the whole game.
 *
 * At 03:00 nobody is watching and nobody cares: be quiet, keep anyone at all
 * tuned in, survive. As dawn approaches the station has to justify its licence,
 * so the audience you *need* grows towards the licence review — while the
 * audience that gets you noticed does not move. By 06:00 the safe window is a
 * knife edge: finish hot and unseen, or be switched off for being either too
 * quiet or too loud.
 *
 * This replaces a static band that made the middle of the dial permanently safe.
 * A fixed band has a placid centre; a moving one does not, so the same dial
 * needs a different answer at 03:10 and at 05:50.
 */
export const DAWN_BAND = { low: 0.2, high: 0.44 };

/** The safe window at a given point in the night, 0 (03:00) to 1 (06:00). */
export function bandAt(progress) {
  const t = Math.min(1, Math.max(0, progress));
  return {
    low: BAND.low + (DAWN_BAND.low - BAND.low) * t,
    high: BAND.high + (DAWN_BAND.high - BAND.high) * t,
  };
}

const SIGNAL_DECAY = 1.5; // per second
const BOOST_GAIN = 11; // signal per second while boosting
const BOOST_POWER = 13; // power per second while boosting
const POWER_REGEN = 3.5; // power per second while not boosting, at 03:00
/**
 * As dawn approaches the network gives the station more juice — because the
 * licence review is coming and a dying signal is not a defence. Power regen
 * therefore climbs through the night. Without this the rising band would be
 * unwinnable: the endgame asks you to push the number up, and pushing costs
 * power that a flat budget cannot supply. The mechanic and the fiction agree:
 * you are given the means to be louder exactly when being louder is dangerous.
 */
const POWER_REGEN_DAWN = 2.4; // multiplier on regen by 06:00
const POWER_DRAIN = 0.7; // baseline station draw
const CUT_SIGNAL = 22;
const CUT_VIEWER_MULT = 0.55;
const CUT_COOLDOWN_MS = 4000;
const DARK_GRACE_MS = 9000;
const HEAT_LIMIT = 0.6; // how visible you are before it counts as being seen
const HOT_GRACE_MS = 5000;
const FAILURE_LIMIT = 3;
const ADOPT_RATE = 0.55; // per second toward the target

export function createNight({ seed = '777', channels = CHANNELS } = {}) {
  const adoption = {};
  for (const seg of SEGMENTS) adoption[seg.id] = 0;

  const night = {
    seed,
    rng: makeRng(seed),
    channels,
    elapsed: 0,
    mode: 'ON_AIR', // ON_AIR | WON | LOST
    reason: null,
    channel: 0,
    // Every channel runs [hot, starve, safe]. Starting each channel on a
    // different one of those tiles the safe windows across the night, which is
    // the invariant asserted in tests ("a safe programme is always available").
    playheads: channels.map((ch, i) => ({ index: [2, 0, 1][i] ?? 0, elapsed: 0 })),
    signal: 72,
    power: 100,
    boost: false,
    adoption,
    viewers: 0,
    heat: 0,
    intrusion: null,
    nextIntrusion: 14000,
    failures: 0,
    darkFor: 0,
    hotFor: 0,
    cutCooldown: 0,
    cutFlash: 0,
    ticker: ['NIGHT ONE. THE PREVIOUS OPERATOR DID NOT LEAVE A NOTE.'],
    events: [],
  };
  // Start in equilibrium with what is already airing, so the player's first
  // action is a choice rather than an emergency.
  const opening = night.channels[0].programs[night.playheads[0].index];
  const signalNorm = night.signal / 100;
  for (const seg of SEGMENTS) {
    night.adoption[seg.id] = isActive(seg, 0)
      ? segmentTarget(seg, opening, signalNorm)
      : 0;
  }
  night.viewers = viewersPct(night.adoption);
  return night;
}

function emit(state, type, detail) {
  state.events.push({ type, detail, t: state.elapsed });
  if (state.events.length > 60) state.events.shift();
}

export function say(state, line) {
  state.ticker.unshift(line);
  if (state.ticker.length > 4) state.ticker.pop();
}

export function currentOf(state, channelIndex = state.channel) {
  const ch = state.channels[channelIndex];
  const head = state.playheads[channelIndex];
  return ch.programs[head.index % ch.programs.length];
}

export function nightProgress(state) {
  return Math.min(1, state.elapsed / NIGHT_MS);
}

export function clockString(state) {
  const minutes = Math.floor(nightProgress(state) * 180); // 03:00 -> 06:00
  const h = 3 + Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Where the audience sits relative to the safe band. */
export function bandState(state) {
  const band = bandAt(nightProgress(state));
  if (state.viewers < band.low) return 'starving';
  if (state.viewers > band.high) return 'hot';
  return 'safe';
}

/* ------------------------------------------------------------------ actions */

export function switchChannel(state, index) {
  if (state.mode !== 'ON_AIR') return false;
  if (index < 0 || index >= state.channels.length) return false;
  if (index === state.channel) return false;
  state.channel = index;
  emit(state, 'switch', index);
  return true;
}

export function setBoost(state, on) {
  if (state.mode !== 'ON_AIR') return;
  if (on && state.power <= 0) {
    state.boost = false;
    return;
  }
  state.boost = Boolean(on);
}

/**
 * The only physical verb in the game: cut to test pattern.
 *
 * It is simultaneously your panic button, your signal fix, and the thing that
 * kills your ratings. That overlap is the design.
 *
 * @returns {'cut'|'resolved'|'cooldown'|'ignored'}
 */
export function pressCut(state) {
  if (state.mode !== 'ON_AIR') return 'ignored';

  if (state.intrusion) {
    const before = state.intrusion.presses;
    state.intrusion.presses -= 1;
    if (state.intrusion.presses <= 0) {
      resolveIntrusion(state);
      return 'resolved';
    }
    emit(state, 'intrusion-press', before - 1);
    return 'cut';
  }

  if (state.cutCooldown > 0) return 'cooldown';

  state.signal = Math.min(100, state.signal + CUT_SIGNAL);
  for (const seg of SEGMENTS) {
    state.adoption[seg.id] *= CUT_VIEWER_MULT;
  }
  state.cutFlash = 900;
  state.cutCooldown = CUT_COOLDOWN_MS;
  say(state, 'CUT TO TEST PATTERN. The picture is clean. Nobody is watching.');
  emit(state, 'cut', null);
  return 'cut';
}

function resolveIntrusion(state) {
  state.intrusion = null;
  state.heat = Math.max(0, state.heat * 0.5);
  state.signal = Math.min(100, state.signal + 12);
  state.cutCooldown = CUT_COOLDOWN_MS;
  state.cutFlash = 900;
  say(state, 'Static cleared. It was only television.');
  emit(state, 'intrusion-resolved', null);
  scheduleNextIntrusion(state);
}

function missIntrusion(state) {
  state.intrusion = null;
  state.failures += 1;
  state.signal = Math.max(0, state.signal - 18);
  state.heat = 0.35;
  for (const seg of SEGMENTS) {
    state.adoption[seg.id] *= 0.7;
  }
  state.adoption.other = Math.min(1, (state.adoption.other ?? 0) + 0.15);

  if (state.failures >= FAILURE_LIMIT) {
    state.mode = 'LOST';
    state.reason = 'ON_AIR';
    say(state, 'IT IS ON AIR.');
    emit(state, 'lose', 'on-air');
    return;
  }
  say(state, 'It got three frames. Somebody saw.');
  emit(state, 'intrusion-missed', state.failures);
  scheduleNextIntrusion(state);
}

function scheduleNextIntrusion(state) {
  const minGap = 6000;
  const maxGap = 20000;
  const gap = maxGap - (maxGap - minGap) * Math.min(1, state.heat);
  state.nextIntrusion = gap * (0.75 + state.rng() * 0.5);
}

/* --------------------------------------------------------------------- tick */

export function tick(state, dt) {
  if (state.mode !== 'ON_AIR') return state;
  const s = dt / 1000;
  state.elapsed += dt;

  // Playheads advance on every channel, not just the visible one.
  state.playheads = state.playheads.map((head, i) =>
    advance(i, head.index, head.elapsed, dt, state.channels)
  );

  // Power and signal.
  state.power -= POWER_DRAIN * s;
  if (state.boost && state.power > 0) {
    state.power -= BOOST_POWER * s;
    state.signal = Math.min(100, state.signal + BOOST_GAIN * s);
  } else {
    state.boost = false;
    // Regen climbs through the night: the network gives you the means to be
    // louder exactly when the licence review makes being louder dangerous.
    const regen = POWER_REGEN * (1 + (POWER_REGEN_DAWN - 1) * nightProgress(state));
    state.power += regen * s;
  }
  state.power = Math.max(0, Math.min(100, state.power));
  state.signal = Math.max(0, Math.min(100, state.signal - SIGNAL_DECAY * s));

  if (state.cutCooldown > 0) state.cutCooldown = Math.max(0, state.cutCooldown - dt);
  if (state.cutFlash > 0) state.cutFlash = Math.max(0, state.cutFlash - dt);

  // Audience drifts toward what it wants.
  const program = currentOf(state);
  const signalNorm = state.signal / 100;
  const progress = nightProgress(state);
  for (const seg of SEGMENTS) {
    if (!isActive(seg, progress)) continue;
    const target = segmentTarget(seg, program, signalNorm);
    const cur = state.adoption[seg.id] ?? 0;
    const step = Math.min(1, ADOPT_RATE * s * (target > cur ? 1 : 0.85));
    state.adoption[seg.id] = cur + (target - cur) * step;
  }

  state.viewers = viewersPct(state.adoption);

  // Heat: popularity is the danger, and so is the noise the other one eats.
  const band = bandAt(nightProgress(state));
  const over = Math.max(0, state.viewers - band.high) / (1 - band.high);
  const targetHeat = Math.min(1, over * 1.3 + otherAdoption(state.adoption) * 0.9);
  state.heat += (targetHeat - state.heat) * Math.min(1, 0.9 * s);

  // Starvation, and its mirror: being too visible. The band is a band in both
  // directions, and both edges are lethal on a timer.
  if (state.viewers < band.low) state.darkFor += dt;
  else state.darkFor = 0;

  if (state.heat >= HEAT_LIMIT) state.hotFor += dt;
  else state.hotFor = 0;

  if (state.hotFor >= HOT_GRACE_MS) {
    state.mode = 'LOST';
    state.reason = 'NOTICED';
    say(state, 'TOO MANY PEOPLE ARE WATCHING. SOMETHING ELSE IS NOW ONE OF THEM.');
    emit(state, 'lose', 'noticed');
    return state;
  }

  // Grace grows a little as the floor climbs, so a rising band does not turn a
  // twelve-second starve segment into an automatic death.
  if (state.darkFor >= DARK_GRACE_MS * (1 + 0.6 * nightProgress(state))) {
    state.mode = 'LOST';
    state.reason = 'DARK';
    say(state, 'NOBODY IS WATCHING. THE TRANSMITTER GOES COLD.');
    emit(state, 'lose', 'dark');
    return state;
  }

  // Intrusions.
  if (state.intrusion) {
    state.intrusion.t -= dt;
    if (state.intrusion.t <= 0) missIntrusion(state);
  } else {
    state.nextIntrusion -= dt;
    if (state.nextIntrusion <= 0) spawnIntrusion(state);
  }

  if (state.elapsed >= NIGHT_MS) {
    state.mode = 'WON';
    state.reason = 'DAWN';
    say(state, '05:59. DAWN. THE SIGNAL IS STILL YOURS.');
    emit(state, 'win', null);
  }

  return state;
}

function spawnIntrusion(state) {
  const ch = state.channels[state.channel];
  state.intrusion = {
    t: ch.intrusion.windowMs,
    windowMs: ch.intrusion.windowMs,
    presses: ch.intrusion.presses,
    verb: ch.intrusion.verb,
    channel: state.channel,
  };
  say(state, `STATIC ON ${ch.name}. ${ch.intrusion.verb}.`);
  emit(state, 'intrusion', ch.id);
}

/** Final rating, for the dawn screen. */
export function report(state) {
  const v = Math.round(state.viewers * 100);
  return {
    viewers: v,
    failures: state.failures,
    peak: Math.round((state.peakViewers ?? v)),
    verdict:
      state.mode === 'WON'
        ? v >= 25
          ? 'A forgettable night. Exactly right.'
          : 'Nobody remembers it. That is a success.'
        : state.reason === 'DARK'
          ? 'Switched off.'
          : state.reason === 'NOTICED'
            ? 'Saw you.'
            : 'It is on air.',
  };
}
