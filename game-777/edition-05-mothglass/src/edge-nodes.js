/**
 * The Second Moth:
 * If the courier and pane-moth both stand on silver panes, the moth pauses for
 * one beat to watch its reflection; otherwise it keeps its patrol.
 */
export function resolveSecondMoth({ playerOnSilverPane, mothOnSilverPane }) {
  if (typeof playerOnSilverPane !== 'boolean' || typeof mothOnSilverPane !== 'boolean') {
    throw new TypeError('The Second Moth accepts two boolean pane-state flags');
  }
  return playerOnSilverPane && mothOnSilverPane
    ? 'PAUSE_FOR_REFLECTION'
    : 'KEEP_PATROL';
}
