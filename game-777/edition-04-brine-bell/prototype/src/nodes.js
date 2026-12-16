/**
 * Authored edge-decision nodes for BRINE BELL (Edition 04).
 *
 * Design rules:
 *   - Hand-written, named moments players will retell.
 *   - Finite inputs, pure function, deterministic, zero randomness.
 *   - If a node cannot be stated in one sentence, it does not belong here.
 */
import { TILE, tileAt } from './room.js';

export const NODE_IDS = {
  HOLLOW_ANSWER: 'the-hollow-answer',
};

export const NODE_CATALOG = [
  {
    id: NODE_IDS.HOLLOW_ANSWER,
    name: 'The Hollow Answer',
    session: 2,
    oneSentence:
      'When your boots are dry, echo is 0, and you step onto dry salt orthogonally beside the blind Dredger without splashing while its horn is turned away from you, it lunges 1 tile past you blind, echo stays 0, and it sheds a Salt-Tooth.',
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
 * Evaluates Node 1: "The Hollow Answer".
 *
 * Pure and exhaustive over finite discrete conditions:
 *   - alreadyTriggered === false
 *   - echoBefore === 0
 *   - wetTurnsBefore === 0
 *   - splashed === false
 *   - manhattan(playerAfter, dredger) === 1
 *   - dredger is NOT facing straight at playerAfter (slipped into its blind flank)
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

  // Blind lunge continues past the player along current facing if open;
  // otherwise tries turning perpendicular away from the player; if boxed in, faces away.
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
