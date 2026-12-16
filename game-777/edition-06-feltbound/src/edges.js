export const FREE_CUSHION = Object.freeze({
  id: 'free-cushion',
  name: 'Free Cushion',
  oneSentence: 'On your first banked roll while the Marker is at either end of its lap, it holds still for one beat.',
});

export const THIRD_RAIL = Object.freeze({
  id: 'third-rail',
  name: 'Third Rail',
  oneSentence: 'Once per run, a two-square bank becomes a three-square bank when the Marker is mid-lap and the third square is open.',
});

export const SHORT_RAIL = Object.freeze({
  id: 'short-rail',
  name: 'Short Rail',
  oneSentence: 'Once per run, a blocked two-square bank becomes a one-square bank when its first square is open and the Marker is mid-lap.',
});

export const DOUBLE_POCKET = Object.freeze({
  id: 'double-pocket',
  name: 'Double Pocket',
  oneSentence: 'Reaching the rack while the Marker rests at either end of its lap scores a Double Pocket finish.',
});

export const NODE_CATALOG = Object.freeze([
  FREE_CUSHION,
  THIRD_RAIL,
  SHORT_RAIL,
  DOUBLE_POCKET,
]);

export function evaluateFreeCushion({ banked, markerAtEnd, alreadyUsed }) {
  const used = Boolean(alreadyUsed);
  const triggered = Boolean(banked && markerAtEnd && !used);
  return {
    triggered,
    nodeId: triggered ? FREE_CUSHION.id : null,
    usedNext: used || triggered,
  };
}

export function evaluateThirdRail({ banked, markerAtMidpoint, thirdSquareOpen, alreadyUsed }) {
  const used = Boolean(alreadyUsed);
  const triggered = Boolean(banked && markerAtMidpoint && thirdSquareOpen && !used);
  return {
    triggered,
    nodeId: triggered ? THIRD_RAIL.id : null,
    usedNext: used || triggered,
  };
}

export function evaluateShortRail({ bankAttempt, firstSquareOpen, secondSquareOpen, markerAtMidpoint, alreadyUsed }) {
  const used = Boolean(alreadyUsed);
  const triggered = Boolean(
    bankAttempt &&
    firstSquareOpen &&
    !secondSquareOpen &&
    markerAtMidpoint &&
    !used
  );
  return {
    triggered,
    nodeId: triggered ? SHORT_RAIL.id : null,
    usedNext: used || triggered,
  };
}

export function evaluateDoublePocket({ reachedRack, markerAtEnd }) {
  const triggered = Boolean(reachedRack && markerAtEnd);
  return {
    triggered,
    nodeId: triggered ? DOUBLE_POCKET.id : null,
    ending: triggered ? DOUBLE_POCKET.id : 'clean-rack',
  };
}
