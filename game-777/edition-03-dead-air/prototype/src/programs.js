/**
 * The schedule. Three channels, three programmes each, looping.
 *
 * Tag values are 0..1 and describe what a programme *is*, not what it's called.
 * The audience model reads these directly, so adding a program is a data change.
 */

export const CHANNELS = [
  {
    id: 'ch1',
    name: 'THE LONG RANCH',
    genre: 'western serial',
    tint: '#c9702a',
    programs: [
      { title: 'THE LONG RANCH', draw: 0.98, ms: 14000, tags: { loud: 0.5, action: 0.85, weird: 0.1 } },
      { title: 'SIX-GUN SERMON', draw: 0.16, ms: 12000, tags: { calm: 0.6, wholesome: 0.75, weird: 0.2 } },
      { title: 'DUST & DEEDS', draw: 0.44, ms: 30000, tags: { weird: 0.7, calm: 0.45, action: 0.3 } },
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
      { title: 'MOONLIT FAUNA', draw: 0.92, ms: 14000, tags: { calm: 0.8, nature: 0.5, weird: 0.3 } },
      { title: 'DEEP FIELD', draw: 0.17, ms: 12000, tags: { calm: 0.9, nature: 0.9 } },
      { title: 'THE QUIET HOURS', draw: 0.46, ms: 30000, tags: { calm: 0.7, weird: 0.65 } },
    ],
    intrusion: { windowMs: 2600, presses: 1, verb: 'HOLD YOUR NERVE' },
  },
  {
    id: 'ch3',
    name: 'THE 3 A.M. SLOT',
    genre: 'ads and cartoons',
    tint: '#b8a6d9',
    programs: [
      { title: 'BUY NOW!', draw: 1.08, ms: 14000, tags: { loud: 0.95, ad: 0.9 } },
      { title: 'TEST PATTERN', draw: 0.13, ms: 12000, tags: { calm: 0.8, weird: 0.8, static: 0.9 } },
      { title: 'CARTOON PARADE', draw: 0.44, ms: 30000, tags: { loud: 0.7, action: 0.5, weird: 0.35 } },
    ],
    intrusion: { windowMs: 2200, presses: 2, verb: 'DOUBLE CONFIRM' },
  },
];

/** The programme currently airing on a channel, given its playhead. */
export function currentProgram(channelIndex, programIndex, channels = CHANNELS) {
  const ch = channels[channelIndex];
  return ch.programs[programIndex % ch.programs.length];
}

/** Advance a channel's playhead. Returns the new {index, elapsed}. */
export function advance(channelIndex, programIndex, elapsed, dt, channels = CHANNELS) {
  const list = channels[channelIndex].programs;
  let idx = programIndex;
  let e = elapsed + dt;
  let guard = 0;
  while (e >= list[idx % list.length].ms && guard < 10) {
    e -= list[idx % list.length].ms;
    idx = (idx + 1) % list.length;
    guard++;
  }
  return { index: idx, elapsed: e };
}
