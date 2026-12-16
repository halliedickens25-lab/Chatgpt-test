function requireFlags(nodeName, flags) {
  if (Object.values(flags).some((value) => typeof value !== 'boolean')) {
    throw new TypeError(`${nodeName} accepts boolean state flags only`);
  }
}

/**
 * The Second Moth:
 * If the courier and pane-moth both stand on silver panes, the moth pauses for
 * one beat to watch its reflection; otherwise it keeps its patrol.
 */
export function resolveSecondMoth({ playerOnSilverPane, mothOnSilverPane }) {
  const flags = { playerOnSilverPane, mothOnSilverPane };
  requireFlags('The Second Moth', flags);
  return playerOnSilverPane && mothOnSilverPane
    ? 'PAUSE_FOR_REFLECTION'
    : 'KEEP_PATROL';
}

/**
 * Glass Flinch:
 * If the courier leaves a silver pane while the moth is on one, it retreats
 * one place on its loop instead of advancing; otherwise it keeps its patrol.
 */
export function resolveGlassFlinch({ playerLeftSilverPane, mothOnSilverPane }) {
  const flags = { playerLeftSilverPane, mothOnSilverPane };
  requireFlags('Glass Flinch', flags);
  return playerLeftSilverPane && mothOnSilverPane
    ? 'RETREAT_ONE'
    : 'KEEP_PATROL';
}

/**
 * Out of Sync:
 * If the courier lands on silver while the moth is not on silver, the moth
 * skips ahead two places; otherwise it keeps its patrol.
 */
export function resolveOutOfSync({ playerLandedOnSilverPane, mothOnSilverPane }) {
  const flags = { playerLandedOnSilverPane, mothOnSilverPane };
  requireFlags('Out of Sync', flags);
  return playerLandedOnSilverPane && !mothOnSilverPane
    ? 'LEAP_TWO'
    : 'KEEP_PATROL';
}

/**
 * The Reversed Orbit:
 * If the courier leaves silver while moving away from a moth that is not on
 * silver, the moth retreats one place instead of advancing; otherwise it keeps
 * its patrol.
 */
export function resolveReversedOrbit({ playerLeftSilverPane, mothOnSilverPane, movedAwayFromMoth }) {
  const flags = { playerLeftSilverPane, mothOnSilverPane, movedAwayFromMoth };
  requireFlags('The Reversed Orbit', flags);
  return playerLeftSilverPane && !mothOnSilverPane && movedAwayFromMoth
    ? 'REVERSE_ONE'
    : 'KEEP_PATROL';
}

/**
 * The Door Guest:
 * If the courier reaches the gold door while the moth is on silver, the glass
 * shows two shadows before opening; otherwise it shows the courier alone.
 */
export function resolveDoorGuest({ reachedGoldDoor, mothOnSilverPane }) {
  const flags = { reachedGoldDoor, mothOnSilverPane };
  requireFlags('The Door Guest', flags);
  return reachedGoldDoor && mothOnSilverPane
    ? 'TWO_SHADOWS'
    : 'ONE_SHADOW';
}
