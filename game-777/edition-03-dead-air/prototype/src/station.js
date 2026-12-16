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

/*
 * Tuning hook.
 *
 * The headless sweep needs to try a constant without editing this file, and the
 * browser must work with no build step. Both are satisfied by reading an
 * environment variable when one exists and falling back to the shipped value.
 * The shipped value is the one documented in SYSTEMS.md; the override exists for
 * balance passes only. Rewriting this file with a regex during a sweep produced
 * two silent no-ops and one set of results that were simply wrong, so the sweep
 * no longer touches source at all.
 */
function tune(name, shipped) {
  if (typeof process === 'undefined' || !process.env) return shipped;
  const raw = process.env[name];
  if (raw === undefined) return shipped;
  const n = Number(raw);
  return Number.isFinite(n) ? n : shipped;
}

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
export const DAWN_BAND = { low: tune('DEAD_AIR_DAWN_LOW', 0.20), high: 0.44 };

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
/**
 * Being noticed, or going dark, no longer ends the night on the first offence.
 * The network issues a warning, takes something from you, and lets you continue.
 * Three warnings and the station is gone.
 *
 * This is a balance fix and a feel fix at once. While either edge was instantly
 * lethal, the night was a cliff: an accurate operator either never touched the
 * edge (100% survival) or touched it once and died (0%), and no setting of any
 * other constant could produce a difficulty in between. Warnings turn both edges
 * into a staircase, which is the only shape that can be tuned to "tense".
 */
const WARNING_LIMIT = 3;
const ADOPT_RATE = 0.55; // per second toward the target
/**
 * How much merely sitting near the ceiling heats you up by dawn. At 0.7 a
 * station parked exactly on the ceiling late in the night crosses the heat limit
 * and is noticed; the practical working ceiling drops to roughly 85% of the band
 * top, which narrows the safe window against the rising floor.
 */
const SCRUTINY_DAWN = tune('DEAD_AIR_SCRUTINY', 1.05);
/**
 * The schedule tightens toward dawn. At 03:00 there is all night to sit on a
 * quiet programme; by 05:30 the same schedule runs 30% faster, so the safe
 * programme gives roughly twenty seconds of rest instead of thirty and the hit
 * programme comes round again before you have finished recovering from it.
 *
 * This is the lever for tension. Moving the band makes the night *harder to
 * read*; compressing the schedule makes it *harder to rest*, which is what a
 * competent operator was never short of.
 */
/**
 * The rest programme tightens toward dawn: 30 s at 03:00, about 17 s by 06:00.
 * This is the lever for tension, because it takes away the operator's *rest*
 * without touching the starvation segment (which is the lethal edge — see DARK)
 * and without touching the hit programme (which is the ceiling).
 */
const REST_TIGHTEN = tune('DEAD_AIR_REST', 0.45);
/** Permanent heat added by each warning: they keep looking at you. */
const WATCH_AFTER_WARNING = tune('DEAD_AIR_WATCH', 0.25);
/**
 * How much of the intrusion gap is removed by dawn. At 0.35 the worst-case gap
 * between static events falls from about 20 s to about 13 s late in the night.
 * Intrusion presses deliberately bypass the cut cooldown (see pressCut), so a
 * tight cadence is pressure, never an impossible input.
 */
const INTRUSION_DAWN = tune('DEAD_AIR_INTRUSION', 0.35);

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
    warnings: 0,
    resolved: 0,
    bandMs: 0,
    onalMs: 0,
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

/**
 * How long the rest programme lasts at this minute: 1 at 03:00, less by dawn.
 * Only `rest` programmes are affected (see advance() in programs.js).
 */
export function nightTempo(state) {
  return 1 - REST_TIGHTEN * nightProgress(state);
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
  state.resolved = (state.resolved ?? 0) + 1;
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
  // The clock tightens toward dawn: the windows stay exactly as long, so the test
  // is still fair to a slow hand, but there is less time between them. Answering
  // an intrusion forces a cut, and a cut drops the audience toward a floor that
  // is rising — so cadence is the one lever that squeezes a lag-limited operator
  // without shortening the reaction time they are given.
  const tighten = 1 - INTRUSION_DAWN * nightProgress(state);
  state.nextIntrusion = gap * tighten * (0.75 + state.rng() * 0.5);
}

/* --------------------------------------------------------------------- tick */

export function tick(state, dt) {
  if (state.mode !== 'ON_AIR') return state;
  const s = dt / 1000;
  state.elapsed += dt;

  // Playheads advance on every channel, not just the visible one.
  state.playheads = state.playheads.map((head, i) =>
    advance(i, head.index, head.elapsed, dt, state.channels, nightTempo(state))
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

  // Broadcast quality: how much of the night the number was actually inside the
  // band. Survival alone cannot tell a clean night from a lucky one, and once
  // both edges became survivable (see the staircase), survival stopped being the
  // thing a good operator is trying to do. Holding the window is.
  state.onalMs += dt;
  if (state.viewers >= band.low && state.viewers <= band.high) state.bandMs += dt;

  const over = Math.max(0, state.viewers - band.high) / (1 - band.high);

  /*
   * Scrutiny: as dawn approaches, the top of the dial is itself suspicious. The
   * network is not waiting for you to exceed the ceiling; it is watching how
   * close you are living to it. Sitting at the ceiling late in the night
   * generates heat even though you have not technically gone over.
   *
   * This is what makes the endgame a squeeze rather than a climb. The floor is
   * rising, so you must stay popular; scrutiny is rising, so you cannot stay at
   * the top. The window between those two pressures narrows to a sliver, and the
   * player has to hold it with signal and timing rather than by parking.
   */
  const scrutiny = SCRUTINY_DAWN * nightProgress(state) * Math.min(1, state.viewers / band.high);

  /*
   * Warnings compound. Every time they notice you, the network looks closer, and
   * the dial becomes less forgiving for the rest of the night. This is what makes
   * a warning a real cost rather than a slap: two warnings and the usable part of
   * the band is narrow enough that the endgame has to be played, not parked.
   */
  // Being watched is only dangerous in proportion to having an audience. Without
  // this term, a station that twice went dark was later killed for being too
  // popular while its viewers sat at 0.06 — heat with nobody to be heated about.
  const watched =
    (state.warnings ?? 0) * WATCH_AFTER_WARNING * Math.min(1, state.viewers / band.high);

  const targetHeat = Math.min(
    1,
    over * 1.3 + otherAdoption(state.adoption) * 0.9 + scrutiny + watched
  );
  state.heat += (targetHeat - state.heat) * Math.min(1, 0.9 * s);

  // Starvation, and its mirror: being too visible. The band is a band in both
  // directions, and both edges are lethal on a timer.
  if (state.viewers < band.low) state.darkFor += dt;
  else state.darkFor = 0;

  if (state.heat >= HEAT_LIMIT) state.hotFor += dt;
  else state.hotFor = 0;

  if (state.hotFor >= HOT_GRACE_MS) {
    state.hotFor = 0;
    state.warnings += 1;
    // They saw. The penalty is a cut signal and a cooling-off period, not death.
    state.signal = Math.max(0, state.signal - 25);
    state.heat = 0.35;
    if (state.warnings >= WARNING_LIMIT) {
      state.mode = 'LOST';
      state.reason = 'NOTICED';
      say(state, 'TOO MANY PEOPLE ARE WATCHING. SOMETHING ELSE IS NOW ONE OF THEM.');
      emit(state, 'lose', 'noticed');
      return state;
    }
    say(state, 'A WARNING. THEY SAW THE TOP OF THE DIAL.');
    emit(state, 'warning', 'noticed');
  }

  // Grace grows a little as the floor climbs, so a rising band does not turn a
  // twelve-second starve segment into an automatic death.
  if (state.darkFor >= DARK_GRACE_MS * (1 + 0.6 * nightProgress(state))) {
    state.darkFor = 0;
    state.warnings += 1;
    // Dead air gets a warning too. The floor is the lethal edge of this game, so
    // it is also the edge that most needs a staircase.
    state.signal = Math.min(100, state.signal + 20);
    if (state.warnings < WARNING_LIMIT) {
      say(state, 'A WARNING. DEAD AIR. THE TRANSMITTER IS COLD.');
      emit(state, 'warning', 'dark');
      return state;
    }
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

/**
 * The grade. Survival is the floor, not the score: a night spent inside the band
 * is a different night from a night spent scrambling back into it, and the sweep
 * reports both so a change that makes the game easier cannot hide behind a
 * win rate that was already 100%.
 */
function gradeOf(won, warnings, missed) {
  if (!won) return 'F';
  const slips = warnings + missed;
  if (slips === 0) return 'S';
  if (slips === 1) return 'A';
  if (slips === 2) return 'B';
  if (slips === 3) return 'C';
  return 'D';
}

const GRADE_LINE = {
  S: 'A clean broadcast. Nothing slipped, nobody looked.',
  A: 'One wobble, covered in time.',
  B: 'The picture held. Mostly.',
  C: 'You were on air. That was about it.',
  D: 'Dawn, by luck rather than by hand.',
  F: 'The night took the station.',
};

/** Final rating, for the dawn screen. */
export function report(state) {
  const v = Math.round(state.viewers * 100);
  const inBand = state.onalMs > 0 ? state.bandMs / state.onalMs : 0;
  // The grade counts events, not geometry. Geometry was tried and abandoned: a
  // pilot that aims low on purpose — correct once the top of the dial is watched
  // — scores badly on any "distance from the middle" measure, so a margin-based
  // grade punished the right strategy and separated nobody (sharp and human both
  // landed in the same two buckets). What actually differs between a careful hand
  // and a careless one is how much slipped.
  const grade = gradeOf(state.mode === 'WON', state.warnings ?? 0, state.failures);
  return {
    viewers: v,
    failures: state.failures,
    grade,
    gradeLine: GRADE_LINE[grade],
    inBand: Math.round(inBand * 100),
    warnings: state.warnings ?? 0,
    intrusions: { resolved: state.resolved ?? 0, missed: state.failures },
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
