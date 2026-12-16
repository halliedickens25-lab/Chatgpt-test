/**
 * Authored edge-decision nodes for BRINE BELL (Edition 04).
 *
 * Design rules:
 *   - Hand-written, named moments players will retell.
 *   - Finite inputs, pure functions, deterministic, zero randomness.
 *   - Every node fits in one sentence; none may become an opaque system.
 *
 * Five-node spine (complete in Session 4):
 *   1. The Hollow Answer     (Session 2)
 *   2. Twice-Rung            (Session 3)
 *   3. Salt-Drunk            (Session 3)
 *   4. The Sluice Bargain    (Session 3)
 *   5. The Toll of the Dry Boot (Session 4)
 */
import { TILE, tileAt } from './room.js';

export const NODE_IDS = {
  HOLLOW_ANSWER: 'the-hollow-answer',
  TWICE_RUNG: 'twice-rung',
  SALT_DRUNK: 'salt-drunk',
  SLUICE_BARGAIN: 'the-sluice-bargain',
  TOLL_DRY_BOOT: 'the-toll-of-the-dry-boot',
};

export const NODE_CATALOG = [
  {
    id: NODE_IDS.HOLLOW_ANSWER,
    name: 'The Hollow Answer',
    session: 2,
    oneSentence:
      'When your boots are dry, echo is 0, and you step onto dry salt orthogonally beside the blind Dredger without splashing while its horn is turned away from you, it lunges 1 tile past you blind, echo stays 0, and it sheds a Salt-Tooth.',
  },
  {
    id: NODE_IDS.TWICE_RUNG,
    name: 'Twice-Rung',
    session: 3,
    oneSentence:
      'When you step onto an old chalk mark on dry salt with dry boots and echo reaches 2, the sound throws to the farthest walkable chalk mark from your feet, pulling the Dredger toward your past route once per chamber.',
  },
  {
    id: NODE_IDS.SALT_DRUNK,
    name: 'Salt-Drunk',
    session: 3,
    oneSentence:
      'When you splash into brine on back-to-back steps and the next tile ahead is open and unoccupied, the momentum slides you 1 bonus tile forward while the Dredger still lunges toward where you splashed, once per chamber.',
  },
  {
    id: NODE_IDS.SLUICE_BARGAIN,
    name: 'The Sluice Bargain',
    session: 3,
    oneSentence:
      'When you pull the sluice pin while your boots are wet, the wet latch tolls loud enough to stun the Dredger for the turn, dries your boots, and resets echo to 0, once per chamber.',
  },
  {
    id: NODE_IDS.TOLL_DRY_BOOT,
    name: 'The Toll of the Dry Boot',
    session: 4,
    oneSentence:
      'When you pull the sluice pin with dry boots while carrying 2 or more unbanked Salt, the dry gate claims half your Salt (rounded up) as toll and grants 2 silent dry steps where echo will not rise, once per chamber.',
  },
];

const FACING_DELTA = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

const OPPOSITE_FACING = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

function canOccupyForDredger(room, playerPos, x, y) {
  const t = tileAt(room, x, y);
  if (t === TILE.WALL || t === TILE.EXIT) return false;
  if (playerPos.x === x && playerPos.y === y) return false;
  return true;
}

export function isDredgerFacingPlayer(dredger, playerAfter) {
  const vec = FACING_DELTA[dredger.facing];
  if (!vec) return false;
  return dredger.x + vec.dx === playerAfter.x && dredger.y + vec.dy === playerAfter.y;
}

/**
 * Node 1: "The Hollow Answer".
 */
export function evaluateHollowAnswer({
  room,
  playerAfter,
  dredger,
  echoBefore,
  wetTurnsBefore,
  splashed,
  alreadyTriggered,
}) {
  const dist = Math.abs(playerAfter.x - dredger.x) + Math.abs(playerAfter.y - dredger.y);
  const facingPlayer = isDredgerFacingPlayer(dredger, playerAfter);
  const fires =
    !alreadyTriggered &&
    echoBefore === 0 &&
    wetTurnsBefore === 0 &&
    !splashed &&
    dist === 1 &&
    !facingPlayer;

  if (!fires) {
    return {
      triggered: false,
      nodeId: null,
      name: null,
      dredgerNext: null,
      echoNext: null,
      toothAt: null,
      message: null,
    };
  }

  const vec = FACING_DELTA[dredger.facing] || FACING_DELTA.down;
  const straight = { x: dredger.x + vec.dx, y: dredger.y + vec.dy, facing: dredger.facing };
  const awayX = dredger.x + Math.sign(dredger.x - playerAfter.x);
  const awayY = dredger.y + Math.sign(dredger.y - playerAfter.y);
  const awayFacing =
    dredger.x !== playerAfter.x
      ? dredger.x > playerAfter.x
        ? 'right'
        : 'left'
      : dredger.y > playerAfter.y
        ? 'down'
        : 'up';
  const away = { x: awayX, y: awayY, facing: awayFacing };

  let dredgerNext;
  if (canOccupyForDredger(room, playerAfter, straight.x, straight.y)) {
    dredgerNext = { x: straight.x, y: straight.y, facing: straight.facing, lastStride: 1 };
  } else if (
    (awayX !== dredger.x || awayY !== dredger.y) &&
    canOccupyForDredger(room, playerAfter, away.x, away.y)
  ) {
    dredgerNext = { x: away.x, y: away.y, facing: away.facing, lastStride: 1 };
  } else {
    dredgerNext = {
      x: dredger.x,
      y: dredger.y,
      facing: OPPOSITE_FACING[dredger.facing] || 'up',
      lastStride: 0,
    };
  }

  return {
    triggered: true,
    nodeId: NODE_IDS.HOLLOW_ANSWER,
    name: 'The Hollow Answer',
    dredgerNext,
    echoNext: 0,
    toothAt: { x: dredger.x, y: dredger.y },
    message: 'THE HOLLOW ANSWER — TOOTH +1',
  };
}

/**
 * Picks the deterministic farthest distinct walkable chalk tile from playerAfter.
 * Ties break by lowest y, then lowest x.
 */
export function selectChalkDecoy(room, chalkKeys, playerAfter) {
  if (!Array.isArray(chalkKeys) || chalkKeys.length === 0) return null;
  let best = null;
  let bestDist = 0;

  for (const key of chalkKeys) {
    const parts = String(key).split(',');
    if (parts.length !== 2) continue;
    const x = Number(parts[0]);
    const y = Number(parts[1]);
    if (!Number.isInteger(x) || !Number.isInteger(y)) continue;
    if (x === playerAfter.x && y === playerAfter.y) continue;
    const t = tileAt(room, x, y);
    if (t === TILE.WALL || t === TILE.EXIT) continue;

    const d = Math.abs(x - playerAfter.x) + Math.abs(y - playerAfter.y);
    if (
      d > bestDist ||
      (d === bestDist && best && (y < best.y || (y === best.y && x < best.x)))
    ) {
      bestDist = d;
      best = { x, y };
    }
  }

  return best;
}

/**
 * Node 2: "Twice-Rung".
 */
export function evaluateTwiceRung({
  alreadyTriggered,
  onChalk,
  splashed,
  wetTurnsBefore,
  echoBefore,
  decoyTarget,
}) {
  const fires =
    !alreadyTriggered &&
    onChalk &&
    !splashed &&
    wetTurnsBefore === 0 &&
    echoBefore === 1 &&
    Boolean(decoyTarget);

  if (!fires) {
    return {
      triggered: false,
      nodeId: null,
      name: null,
      decoyTarget: null,
      message: null,
    };
  }

  return {
    triggered: true,
    nodeId: NODE_IDS.TWICE_RUNG,
    name: 'Twice-Rung',
    decoyTarget: { x: decoyTarget.x, y: decoyTarget.y },
    message: 'TWICE-RUNG — ECHO THROWN',
  };
}

/**
 * Node 3: "Salt-Drunk".
 */
export function evaluateSaltDrunk({
  alreadyTriggered,
  splashed,
  brineStreakBefore,
  bonusPos,
  bonusOpen,
}) {
  const fires =
    !alreadyTriggered &&
    splashed &&
    brineStreakBefore >= 1 &&
    bonusOpen &&
    Boolean(bonusPos);

  if (!fires) {
    return {
      triggered: false,
      nodeId: null,
      name: null,
      playerNext: null,
      message: null,
    };
  }

  return {
    triggered: true,
    nodeId: NODE_IDS.SALT_DRUNK,
    name: 'Salt-Drunk',
    playerNext: { x: bonusPos.x, y: bonusPos.y },
    message: 'SALT-DRUNK — BONUS SLIDE',
  };
}

/**
 * Node 4: "The Sluice Bargain".
 */
export function evaluateSluiceBargain({
  alreadyTriggered,
  pulledPin,
  wetTurnsBefore,
}) {
  const fires = !alreadyTriggered && pulledPin && wetTurnsBefore > 0;

  if (!fires) {
    return {
      triggered: false,
      nodeId: null,
      name: null,
      echoNext: null,
      wetTurnsNext: null,
      message: null,
    };
  }

  return {
    triggered: true,
    nodeId: NODE_IDS.SLUICE_BARGAIN,
    name: 'The Sluice Bargain',
    echoNext: 0,
    wetTurnsNext: 0,
    message: 'SLUICE BARGAIN — DREDGER STUNNED',
  };
}

/**
 * Node 5: "The Toll of the Dry Boot".
 * Pure finite check: dry-boot pin pull with >= 2 unbanked Salt takes ceil(salt / 2)
 * and grants 2 silent dry steps (echo stays 0, Dredger waits).
 */
export function evaluateTollDryBoot({
  alreadyTriggered,
  pulledPin,
  wetTurnsBefore,
  splashed,
  saltCarried,
}) {
  const safeSalt = Number.isFinite(saltCarried) && saltCarried > 0 ? Math.floor(saltCarried) : 0;
  const fires =
    !alreadyTriggered &&
    pulledPin &&
    wetTurnsBefore === 0 &&
    !splashed &&
    safeSalt >= 2;

  if (!fires) {
    return {
      triggered: false,
      nodeId: null,
      name: null,
      tollPaid: 0,
      saltNext: safeSalt,
      silentGrace: 0,
      message: null,
    };
  }

  const tollPaid = Math.ceil(safeSalt / 2);
  const saltNext = Math.max(0, safeSalt - tollPaid);
  return {
    triggered: true,
    nodeId: NODE_IDS.TOLL_DRY_BOOT,
    name: 'The Toll of the Dry Boot',
    tollPaid,
    saltNext,
    silentGrace: 2,
    message: `DRY BOOT TOLL -${tollPaid} SALT · 2 SILENT`,
  };
}
