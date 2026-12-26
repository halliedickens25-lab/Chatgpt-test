const DIRECTIONS = Object.freeze(['up', 'right', 'down', 'left']);

/**
 * Turnglass maze rule:
 * A directional input made while standing on a silver pane is reflected one
 * quarter-turn clockwise; from every other tile, the input stays unchanged.
 */
export function resolveSilverPaneStep(direction, standingOnSilverPane) {
  if (!DIRECTIONS.includes(direction)) {
    throw new RangeError(`Unknown direction: ${direction}`);
  }
  if (typeof standingOnSilverPane !== 'boolean') {
    throw new TypeError('standingOnSilverPane must be a boolean');
  }
  if (!standingOnSilverPane) return direction;
  return DIRECTIONS[(DIRECTIONS.indexOf(direction) + 1) % DIRECTIONS.length];
}
