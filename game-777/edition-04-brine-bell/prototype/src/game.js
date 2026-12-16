/**
 * Pure deterministic turn simulation for BRINE BELL (Session 1).
 *
 * One room. One verb (STEP). One enemy (the blind Dredger). One failure (caught).
 *
 * Acoustic rule:
 *   - Stepping onto dry salt makes a soft scrape (+1 echo). When echo reaches 2,
 *     the blind Dredger takes 1 step and echo resets to 0.
 *   - Stepping into shallow brine splashes loudly: the Dredger immediately lunges
 *     2 steps toward you and echo resets to 0.
 *
 * The Dredger is blind and hunts greedily along the louder axis toward the player,
 * sliding onto the secondary axis if a pillar blocks it. It cannot plan detours,
 * so sharp players can both out-pace it on dry salt and snag it behind pillars.
 */
import { buildRoom, cloneRoom, tileAt, TILE } from './room.js';

export const DIRS = {
  up: { dx: 0, dy: -1, label: 'N' },
  down: { dx: 0, dy: 1, label: 'S' },
  left: { dx: -1, dy: 0, label: 'W' },
  right: { dx: 1, dy: 0, label: 'E' },
};

export function createGame(seed = 0) {
  const room = buildRoom(seed);
  return {
    room,
    seed: room.seed,
    status: 'playing', // 'playing' | 'cleared' | 'caught'
    player: { x: room.playerStart.x, y: room.playerStart.y },
    dredger: {
      x: room.dredgerStart.x,
      y: room.dredgerStart.y,
      facing: 'down',
      lastStride: 0,
    },
    echo: 0, // 0 = quiet, 1 = Dredger heard a scrape and moves on next dry step
    pinPulled: false,
    steps: 0,
    splashes: 0,
    lastEvent: {
      type: 'start',
      splashed: false,
      pulledPin: false,
      dredgerMoved: 0,
      rippleAt: null,
      snagged: false,
    },
    visited: [`${room.playerStart.x},${room.playerStart.y}`],
  };
}

export function cloneState(state) {
  return {
    ...state,
    room: cloneRoom(state.room),
    player: { ...state.player },
    dredger: { ...state.dredger },
    lastEvent: {
      ...state.lastEvent,
      rippleAt: state.lastEvent.rippleAt ? { ...state.lastEvent.rippleAt } : null,
    },
    visited: state.visited.slice(),
  };
}

export function isWalkableForPlayer(state, x, y) {
  const t = tileAt(state.room, x, y);
  if (t === TILE.WALL) return false;
  if (t === TILE.EXIT && !state.pinPulled) return false;
  return true;
}

export function isWalkableForDredger(state, x, y) {
  const t = tileAt(state.room, x, y);
  return t !== TILE.WALL && t !== TILE.EXIT;
}

function chooseFacing(dx, dy, fallback) {
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx > 0) return 'right';
    if (dx < 0) return 'left';
  }
  if (dy > 0) return 'down';
  if (dy < 0) return 'up';
  return fallback;
}

/**
 * Computes one blind greedy step for the Dredger toward target.
 * No pathfinding! It commits to the dominant axis; if blocked by a pillar,
 * it tries the secondary axis toward the target; if both are blocked, it snags.
 */
export function nextDredgerStep(state, dredgerPos = state.dredger, targetPos = state.player) {
  const dx = targetPos.x - dredgerPos.x;
  const dy = targetPos.y - dredgerPos.y;
  if (dx === 0 && dy === 0) return { x: dredgerPos.x, y: dredgerPos.y, moved: false, facing: state.dredger.facing };

  const stepX = dx === 0 ? 0 : Math.sign(dx);
  const stepY = dy === 0 ? 0 : Math.sign(dy);

  const candidates = [];
  if (Math.abs(dy) >= Math.abs(dx)) {
    if (stepY !== 0) candidates.push({ x: dredgerPos.x, y: dredgerPos.y + stepY, facing: stepY > 0 ? 'down' : 'up' });
    if (stepX !== 0) candidates.push({ x: dredgerPos.x + stepX, y: dredgerPos.y, facing: stepX > 0 ? 'right' : 'left' });
  } else {
    if (stepX !== 0) candidates.push({ x: dredgerPos.x + stepX, y: dredgerPos.y, facing: stepX > 0 ? 'right' : 'left' });
    if (stepY !== 0) candidates.push({ x: dredgerPos.x, y: dredgerPos.y + stepY, facing: stepY > 0 ? 'down' : 'up' });
  }

  for (const c of candidates) {
    if (isWalkableForDredger(state, c.x, c.y)) {
      return { x: c.x, y: c.y, moved: true, facing: c.facing };
    }
  }

  return {
    x: dredgerPos.x,
    y: dredgerPos.y,
    moved: false,
    facing: chooseFacing(dx, dy, state.dredger.facing),
  };
}

/**
 * List valid cardinal player actions from current state (does not mutate).
 */
export function legalMoves(state) {
  if (state.status !== 'playing') return [];
  const moves = [];
  for (const [name, dir] of Object.entries(DIRS)) {
    const nx = state.player.x + dir.dx;
    const ny = state.player.y + dir.dy;
    if (isWalkableForPlayer(state, nx, ny)) {
      moves.push(name);
    }
  }
  return moves;
}

/**
 * Pure transition: applies one player STEP.
 * Returns { state, accepted } without mutating input state.
 * Walking into a wall or locked exit is rejected without consuming a turn.
 */
export function stepPlayer(currentState, dirName) {
  const dir = DIRS[dirName];
  if (!dir || currentState.status !== 'playing') {
    return { state: currentState, accepted: false };
  }

  const nx = currentState.player.x + dir.dx;
  const ny = currentState.player.y + dir.dy;
  if (!isWalkableForPlayer(currentState, nx, ny)) {
    return { state: currentState, accepted: false };
  }

  const next = cloneState(currentState);
  next.player = { x: nx, y: ny };
  next.steps += 1;

  const visitKey = `${nx},${ny}`;
  if (!next.visited.includes(visitKey)) {
    next.visited.push(visitKey);
  }

  // Stepping directly onto the Dredger catches the player immediately.
  if (next.player.x === next.dredger.x && next.player.y === next.dredger.y) {
    next.status = 'caught';
    next.dredger.lastStride = 0;
    next.lastEvent = {
      type: 'caught',
      splashed: false,
      pulledPin: false,
      dredgerMoved: 0,
      rippleAt: { x: nx, y: ny },
      snagged: false,
    };
    return { state: next, accepted: true };
  }

  // Check if player pulled the sluice pin.
  let pulledPin = false;
  if (!next.pinPulled && nx === next.room.pin.x && ny === next.room.pin.y) {
    next.pinPulled = true;
    pulledPin = true;
  }

  // Check if player stepped out through the unlocked north sluice exit.
  if (next.pinPulled && nx === next.room.exit.x && ny === next.room.exit.y) {
    next.status = 'cleared';
    next.dredger.lastStride = 0;
    next.lastEvent = {
      type: 'cleared',
      splashed: false,
      pulledPin,
      dredgerMoved: 0,
      rippleAt: null,
      snagged: false,
    };
    return { state: next, accepted: true };
  }

  // Acoustic rule: dry salt = +1 echo (Dredger moves 1 at echo 2); brine = lunge 2 now.
  const tile = tileAt(next.room, nx, ny);
  const splashed = tile === TILE.BRINE;
  let strideBudget = 0;
  if (splashed) {
    next.splashes += 1;
    next.echo = 0;
    strideBudget = 2;
  } else {
    next.echo += 1;
    if (next.echo >= 2) {
      next.echo = 0;
      strideBudget = 1;
    }
  }

  let moved = 0;
  let snagged = false;
  for (let i = 0; i < strideBudget; i++) {
    const step = nextDredgerStep(next, next.dredger, next.player);
    next.dredger.facing = step.facing;
    if (step.moved) {
      next.dredger.x = step.x;
      next.dredger.y = step.y;
      moved += 1;
    } else {
      snagged = true;
      break;
    }
    if (next.dredger.x === next.player.x && next.dredger.y === next.player.y) {
      next.status = 'caught';
      break;
    }
  }

  next.dredger.lastStride = moved;
  next.lastEvent = {
    type: next.status === 'caught' ? 'caught' : splashed ? 'splash' : pulledPin ? 'pin' : 'step',
    splashed,
    pulledPin,
    dredgerMoved: moved,
    rippleAt: splashed || pulledPin ? { x: nx, y: ny } : null,
    snagged,
  };

  return { state: next, accepted: true };
}

/**
 * Preview where the Dredger would step if the player lands at (px, py).
 * Used for the honest telegraph arrow — never cheats because it calls nextDredgerStep.
 */
export function previewDredgerIntent(state) {
  if (state.status !== 'playing') return null;
  const step = nextDredgerStep(state, state.dredger, state.player);
  return {
    x: step.x,
    y: step.y,
    facing: step.facing,
    blocked: !step.moved,
    armed: state.echo === 1,
  };
}
