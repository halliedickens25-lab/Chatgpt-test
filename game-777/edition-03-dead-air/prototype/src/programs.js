/**
 * The schedule. Three channels, three programmes each, looping.
 *
 * Tag values are 0..1 and describe what a programme *is*, not what it's called.
 * The audience model reads these directly, so adding a program is a data change.
 */

/*
 * Every programme is one of three kinds, and the kind is data, not inference:
 *   hit    — a programme people want. Pushing it on air overfills the band.
 *   rest   — the middle. Comfortable, and the one the night takes away from you.
 *   starve — a programme nobody wants. Reliable, and the floor of the band.
 * `rest` is the only kind whose length changes: it tightens toward dawn, so the
 * night stops offering you anywhere to sit.
 */
export const CHANNELS = [
  {
    id: 'ch1',
    name: 'THE LONG RANCH',
    genre: 'western serial',
    tint: '#c9702a',
    programs: [
      { title: 'THE LONG RANCH', kind: 'hit', draw: 0.98, ms: 14000, tags: { loud: 0.5, action: 0.85, weird: 0.1 } },
      { title: 'SIX-GUN SERMON', kind: 'starve', draw: 0.16, ms: 12000, tags: { calm: 0.6, wholesome: 0.75, weird: 0.2 } },
      { title: 'DUST & DEEDS', kind: 'rest', draw: 0.44, ms: 30000, tags: { weird: 0.7, calm: 0.45, action: 0.3 } },
    ],
    // Refraction-equivalent: how this channel's intrusion must be answered.
    intrusion: { windowMs: 1100, presses: 1, verb: 'QUICK DRAW' },
  },
  {
    id: 'ch2',
    name: 'DEEP FIELD',
    genre: 'nature documentary',
    tint: '#4f8f6b',
    programs: [
      { title: 'MOONLIT FAUNA', kind: 'hit', draw: 0.92, ms: 14000, tags: { calm: 0.8, nature: 0.5, weird: 0.3 } },
      { title: 'DEEP FIELD', kind: 'starve', draw: 0.17, ms: 12000, tags: { calm: 0.9, nature: 0.9 } },
      { title: 'THE QUIET HOURS', kind: 'rest', draw: 0.46, ms: 30000, tags: { calm: 0.7, weird: 0.65 } },
    ],
    intrusion: { windowMs: 2600, presses: 1, verb: 'HOLD YOUR NERVE' },
  },
  {
    id: 'ch3',
    name: 'THE 3 A.M. SLOT',
    genre: 'ads and cartoons',
    tint: '#b8a6d9',
    programs: [
      { title: 'BUY NOW!', kind: 'hit', draw: 1.08, ms: 14000, tags: { loud: 0.95, ad: 0.9 } },
      { title: 'TEST PATTERN', kind: 'starve', draw: 0.13, ms: 12000, tags: { calm: 0.8, weird: 0.8, static: 0.9 } },
      { title: 'CARTOON PARADE', kind: 'rest', draw: 0.44, ms: 30000, tags: { loud: 0.7, action: 0.5, weird: 0.35 } },
    ],
    intrusion: { windowMs: 2200, presses: 2, verb: 'DOUBLE CONFIRM' },
  },
];

/** The programme currently airing on a channel, given its playhead. */
export function currentProgram(channelIndex, programIndex, channels = CHANNELS) {
  const ch = channels[channelIndex];
  return ch.programs[programIndex % ch.programs.length];
}

/**
 * Advance a channel's playhead. Returns the new {index, elapsed}.
 *
 * `tempo` scales the *rest* programmes only: 1 is normal, 0.55 plays a rest
 * programme in 55% of its nominal time. The night tightens toward dawn (see
 * REST_TIGHTEN in station.js) so the safe programme stops being anywhere to sit.
 *
 * Scaling every programme was measured and abandoned: it shortened the
 * starvation segment too, and starvation is the lethal edge of this game, so
 * compressing the whole schedule made the night measurably *easier*.
 */
export function advance(
  channelIndex,
  programIndex,
  elapsed,
  dt,
  channels = CHANNELS,
  tempo = 1
) {
  const list = channels[channelIndex].programs;
  let idx = programIndex;
  let e = elapsed + dt;
  let guard = 0;
  const len = (p) => p.ms * (p.kind === 'rest' ? tempo : 1);
  while (e >= len(list[idx % list.length]) && guard < 20) {
    e -= len(list[idx % list.length]);
    idx = (idx + 1) % list.length;
    guard++;
  }
  return { index: idx, elapsed: e };
}
