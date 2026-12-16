export const FREE_CUSHION = Object.freeze({
  id: 'free-cushion',
  name: 'Free Cushion',
  oneSentence: 'On your first banked roll while the Marker is at either end of its lap, it holds still for one beat.',
});

export const NODE_CATALOG = Object.freeze([FREE_CUSHION]);

export function evaluateFreeCushion({ banked, markerAtEnd, alreadyUsed }) {
  const used = Boolean(alreadyUsed);
  const triggered = Boolean(banked && markerAtEnd && !used);
  return {
    triggered,
    nodeId: triggered ? FREE_CUSHION.id : null,
    usedNext: used || triggered,
  };
}
