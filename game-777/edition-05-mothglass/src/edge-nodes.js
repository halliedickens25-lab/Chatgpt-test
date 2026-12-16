/**
 * The Second Moth:
 * If the courier's lantern is lit and the pane-moth is on a silver pane, the
 * moth chases its reflection for one beat instead of the courier; otherwise it
 * keeps its patrol.
 */
export function resolveSecondMoth({ lanternLit, mothOnSilverPane }) {
  if (typeof lanternLit !== 'boolean' || typeof mothOnSilverPane !== 'boolean') {
    throw new TypeError('The Second Moth accepts two boolean state flags');
  }
  return lanternLit && mothOnSilverPane
    ? 'CHASE_REFLECTION'
    : 'KEEP_PATROL';
}
