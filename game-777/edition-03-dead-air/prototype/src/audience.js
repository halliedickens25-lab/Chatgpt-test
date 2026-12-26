/**
 * The audience model.
 *
 * Five viewer segments, each a tiny utility function over the programme that is
 * currently airing. Nobody is a character; nobody has a script. Each segment
 * simply scores "is this worth my night" and drifts toward tuning in or out.
 *
 * This is the edition's whole intelligence budget: no enemies, no pathfinding,
 * no combat AI. The thing you are reading and managing is an audience. It is
 * also the reason the game can be honest about its tension — you can *see* every
 * segment's preference, so a lost viewer is always a legible consequence.
 */

export const SEGMENTS = [
  {
    id: 'insomniac',
    label: 'INSOMNIAC',
    share: 0.27,
    bias: 0.55,
    signalBias: 0.9,
    pref: { calm: 0.9, weird: 0.4, loud: -0.6 },
  },
  {
    id: 'nightshift',
    label: 'NIGHT SHIFT',
    share: 0.23,
    bias: 0.5,
    signalBias: 0.5,
    pref: { loud: 0.9, action: 0.8, calm: -0.7 },
  },
  {
    id: 'kid',
    label: 'AWAKE KID',
    share: 0.19,
    bias: 0.3,
    signalBias: 0.3,
    pref: { loud: 0.8, action: 0.5, weird: -0.3 },
  },
  {
    id: 'devout',
    label: 'THE DEVOUT',
    share: 0.17,
    bias: 0.25,
    signalBias: 0.7,
    pref: { calm: 0.8, wholesome: 0.9, weird: -0.8 },
  },
  {
    id: 'drifter',
    label: 'DRIFTER',
    share: 0.14,
    bias: 0.15,
    signalBias: 0.2,
    pref: { weird: 0.9, calm: 0.3, wholesome: -0.4 },
  },
  {
    // Not a viewer. It listens to the noise between channels, so a clean signal
    // starves it. It has no share of the audience and never appears in the count.
    id: 'other',
    label: '???',
    share: 0,
    bias: -2.6,
    signalBias: -3.4,
    after: 0.32,
    hidden: true,
    pref: { static: 1.2, calm: -0.6, loud: -0.4 },
  },
];

export const VISIBLE_SEGMENTS = SEGMENTS.filter((s) => !s.hidden);

/**
 * Picture quality gates the whole audience, hard.
 *
 * Without this, a transmitter left to die becomes a *safe* state: every segment
 * converges on a middling number and the night passes. Gating makes a dead
 * signal mean nobody is watching, which is what actually forces the player to
 * spend power — and therefore what makes spending power dangerous.
 */
export function signalGate(signalNorm) {
  return Math.pow(Math.max(0, Math.min(1, signalNorm)), 1.5);
}

/** True once a segment is present in the night. */
export function isActive(segment, nightProgress) {
  return segment.after === undefined || nightProgress >= segment.after;
}

/**
 * How much this segment wants to be watching right now, as a 0..1 target.
 *
 * @param {object} segment
 * @param {{tags: Record<string, number>}} program
 * @param {number} signalNorm 0..1 picture quality
 */
export function segmentTarget(segment, program, signalNorm) {
  let affinity = 0;
  for (const [tag, weight] of Object.entries(segment.pref)) {
    affinity += weight * (program.tags?.[tag] ?? 0);
  }
  const signalTerm = segment.signalBias * (signalNorm - 0.5) * 2;
  const utility = affinity + signalTerm + segment.bias;
  const affinityPart = 1 / (1 + Math.exp(-1.7 * utility));

  // `draw` is how many people this programme pulls; the logistic above decides
  // *who* they are and how hard the picture quality pushes them. Keeping those
  // two concerns apart is what makes the schedule authorable at all: tags alone
  // cancel out across segments, so level must be a separate authored number.
  const level = program.draw ?? 1;
  // The unlisted segment is not gated: it feeds on a bad picture, so a dead
  // signal makes it stronger rather than weaker.
  const gate = segment.hidden ? 1 : signalGate(signalNorm);
  return Math.max(0, Math.min(1, affinityPart * level * gate));
}

/** Sum of segment shares × adoption. This is the number the band is about. */
export function viewersPct(adoption) {
  let total = 0;
  for (const seg of VISIBLE_SEGMENTS) {
    total += seg.share * (adoption[seg.id] ?? 0);
  }
  return total;
}

/** How present the unlisted segment is, 0..1. Feeds dread, not ratings. */
export function otherAdoption(adoption) {
  return adoption.other ?? 0;
}

/** The audience's opinion of a channel, for UI hints and the test autopilot. */
export function channelAppeal(adoptionSegments, program, signalNorm) {
  let total = 0;
  let weight = 0;
  for (const seg of VISIBLE_SEGMENTS) {
    total += seg.share * segmentTarget(seg, program, signalNorm);
    weight += seg.share;
  }
  return total / weight;
}
