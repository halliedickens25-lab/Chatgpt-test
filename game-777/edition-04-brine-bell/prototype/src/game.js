/**
 * Pure deterministic turn simulation for BRINE BELL (Session 3).
 *
 * One verb (STEP). One blind enemy (Dredger). One failure (CAUGHT).
 *
 * Acoustic + maze rules:
 *   - Dry salt with dry boots adds +1 echo. When echo reaches 2, the Dredger
 *     takes 1 step and echo resets to 0.
 *   - Shallow brine splashes loudly: the Dredger lunges 2 steps immediately,
 *     echo resets to 0, and your boots soak for WET_BOOTS_TURNS steps.
 *   - Stepping onto dry salt with wet boots leaves damp prints, reduces wetTurns
 *     by 1, resets echo, and pulls 1 immediate Dredger step.
 *   - Persistent chamber memory ({ chalk, deathAt }) lets prior runs mark the
 *     salt without mutating input state or touching storage here.
 *
 * Five-node spine wired here (see prototype/src/nodes.js):
 *   1. The Hollow Answer
 *   2. Twice-Rung
 *   3. Salt-Drunk
 *   4. The Sluice Bargain
 *   5. The Toll of the Dry Boot
 */
import { buildRoom, buildEndingRoom, cloneRoom, tileAt, TILE } from './room.js';
import {
  evaluateHollowAnswer,
  evaluateTwiceRung,
  evaluateSaltDrunk,
  evaluateSluiceBargain,
  evaluateTollDryBoot,
  selectChalkDecoy,
} from './nodes.js';

export const WET_BOOTS_TURNS = 1;

export const DIRS = {
  up: { dx: 0, dy: -1, label: 'N' },
  down: { dx: 0, dy: 1, label: 'S' },
  left: { dx: -1, dy: 0, label: 'W' },
  right: { dx: 1, dy: 0, label: 'E' },
};

function normalizeMemory(memory) {
  if (!memory) {
    return { chalk: [], deathAt: null };
  }
  const chalk = Array.isArray(memory.chalk) ? memory.chalk.slice() : [];
  const deathAt =
    memory.deathAt &&
    typeof memory.deathAt.x === 'number' &&
    typeof memory.deathAt.y === 'number'
      ? { x: memory.deathAt.x, y: memory.deathAt.y }
      : null;
  return { chalk, deathAt };
}

export function createGame(seed = 0, memory = null, options = null) {
  const room = options && options.ending ? buildEndingRoom() : buildRoom(seed);
  const startKey = `${room.playerStart.x},${room.playerStart.y}`;
  const rawSalt = options && Number.isFinite(options.saltCarried) ? Math.floor(options.saltCarried) : 0;
  const saltCarried = Math.max(0, rawSalt);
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
    echo: 0, // 0 = silent, 1 = armed (moves on next dry step)
    wetTurns: 0, // remaining dry steps before soaked boots dry out
    silentGrace: 0, // remaining silent dry steps granted by The Toll of the Dry Boot
    brineStreak: 0, // consecutive brine splashes
    saltCarried, // unbanked Salt carried into this chamber
    tollPaid: 0, // Salt spent in this chamber (0 or ceil(saltCarried/2))
    pinPulled: false,
    steps: 0,
    splashes: 0,
    teeth: 0,
    hollowAnswerUsed: false,
    twiceRungUsed: false,
    saltDrunkUsed: false,
    sluiceBargainUsed: false,
    tollDryBootUsed: false,
    nodesTriggered: [],
    dampTiles: [],
    memory: normalizeMemory(memory),
    lastEvent: {
      type: 'start',
      splashed: false,
      wetStep: false,
      silentStep: false,
      pulledPin: false,
      dredgerMoved: 0,
      rippleAt: null,
      snagged: false,
      nodeId: null,
      nodeName: null,
      message: null,
      toothAt: null,
    },
    visited: [startKey],
  };
}

export function cloneState(state) {
  return {
    ...state,
    room: cloneRoom(state.room),
    player: { ...state.player },
    dredger: { ...state.dredger },
    nodesTriggered: state.nodesTriggered.slice(),
    dampTiles: state.dampTiles.slice(),
    memory: normalizeMemory(state.memory),
    lastEvent: {
      ...state.lastEvent,
      rippleAt: state.lastEvent.rippleAt ? { ...state.lastEvent.rippleAt } : null,
      toothAt: state.lastEvent.toothAt ? { ...state.lastEvent.toothAt } : null,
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

export function nextDredgerStep(state, dredgerPos = state.dredger, targetPos = state.player) {
  const dx = targetPos.x - dredgerPos.x;
  const dy = targetPos.y - dredgerPos.y;
  if (dx === 0 && dy === 0) {
    return { x: dredgerPos.x, y: dredgerPos.y, moved: false, facing: state.dredger.facing };
  }

  const stepX = dx === 0 ? 0 : Math.sign(dx);
  const stepY = dy === 0 ? 0 : Math.sign(dy);

  const candidates = [];
  if (Math.abs(dy) >= Math.abs(dx)) {
    if (stepY !== 0) {
      candidates.push({ x: dredgerPos.x, y: dredgerPos.y + stepY, facing: stepY > 0 ? 'down' : 'up' });
    }
    if (stepX !== 0) {
      candidates.push({ x: dredgerPos.x + stepX, y: dredgerPos.y, facing: stepX > 0 ? 'right' : 'left' });
    }
  } else {
    if (stepX !== 0) {
      candidates.push({ x: dredgerPos.x + stepX, y: dredgerPos.y, facing: stepX > 0 ? 'right' : 'left' });
    }
    if (stepY !== 0) {
      candidates.push({ x: dredgerPos.x, y: dredgerPos.y + stepY, facing: stepY > 0 ? 'down' : 'up' });
    }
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

  const echoBefore = currentState.echo;
  const wetTurnsBefore = currentState.wetTurns;
  const brineStreakBefore = currentState.brineStreak;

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
      wetStep: false,
      silentStep: false,
      pulledPin: false,
      dredgerMoved: 0,
      rippleAt: { x: nx, y: ny },
      snagged: false,
      nodeId: null,
      nodeName: null,
      message: null,
      toothAt: null,
    };
    return { state: next, accepted: true };
  }

  // Pull sluice pin if stepped on.
  let pulledPin = false;
  if (!next.pinPulled && nx === next.room.pin.x && ny === next.room.pin.y) {
    next.pinPulled = true;
    pulledPin = true;
  }

  // Exit if open.
  if (next.pinPulled && nx === next.room.exit.x && ny === next.room.exit.y) {
    next.status = 'cleared';
    next.dredger.lastStride = 0;
    next.lastEvent = {
      type: 'cleared',
      splashed: false,
      wetStep: false,
      silentStep: false,
      pulledPin,
      dredgerMoved: 0,
      rippleAt: null,
      snagged: false,
      nodeId: null,
      nodeName: null,
      message: null,
      toothAt: null,
    };
    return { state: next, accepted: true };
  }

  const tile = tileAt(next.room, nx, ny);
  const splashed = tile === TILE.BRINE;
  next.brineStreak = splashed ? brineStreakBefore + 1 : 0;

  // Node 4: "The Sluice Bargain" — wet boots slamming the pin stun the Dredger.
  const bargain = evaluateSluiceBargain({
    alreadyTriggered: next.sluiceBargainUsed,
    pulledPin,
    wetTurnsBefore,
  });
  if (bargain.triggered) {
    next.sluiceBargainUsed = true;
    next.nodesTriggered.push(bargain.nodeId);
    next.echo = bargain.echoNext;
    next.wetTurns = bargain.wetTurnsNext;
    next.brineStreak = 0;
    next.dredger.lastStride = 0;
    next.lastEvent = {
      type: 'node',
      splashed,
      wetStep: false,
      silentStep: false,
      pulledPin: true,
      dredgerMoved: 0,
      rippleAt: { x: nx, y: ny },
      snagged: false,
      nodeId: bargain.nodeId,
      nodeName: bargain.name,
      message: bargain.message,
      toothAt: null,
    };
    return { state: next, accepted: true };
  }

  // Node 5: "The Toll of the Dry Boot" — dry pin pull with >= 2 unbanked Salt.
  const toll = evaluateTollDryBoot({
    alreadyTriggered: next.tollDryBootUsed,
    pulledPin,
    wetTurnsBefore,
    splashed,
    saltCarried: next.saltCarried,
  });
  if (toll.triggered) {
    next.tollDryBootUsed = true;
    next.nodesTriggered.push(toll.nodeId);
    next.tollPaid += toll.tollPaid;
    next.saltCarried = toll.saltNext;
    next.silentGrace = toll.silentGrace;
    next.echo = 0;
    next.dredger.lastStride = 0;
    next.lastEvent = {
      type: 'node',
      splashed: false,
      wetStep: false,
      silentStep: true,
      pulledPin: true,
      dredgerMoved: 0,
      rippleAt: { x: nx, y: ny },
      snagged: false,
      nodeId: toll.nodeId,
      nodeName: toll.name,
      message: toll.message,
      toothAt: null,
    };
    return { state: next, accepted: true };
  }

  // Node 1: "The Hollow Answer" — quiet dry flank beside blind Dredger.
  const hollow = evaluateHollowAnswer({
    room: next.room,
    playerAfter: next.player,
    dredger: next.dredger,
    echoBefore,
    wetTurnsBefore,
    splashed,
    alreadyTriggered: next.hollowAnswerUsed,
  });
  if (hollow.triggered) {
    next.hollowAnswerUsed = true;
    next.nodesTriggered.push(hollow.nodeId);
    next.teeth += 1;
    next.echo = hollow.echoNext;
    next.dredger = { ...hollow.dredgerNext };
    next.lastEvent = {
      type: 'node',
      splashed: false,
      wetStep: false,
      silentStep: false,
      pulledPin,
      dredgerMoved: hollow.dredgerNext.lastStride,
      rippleAt: { x: nx, y: ny },
      snagged: false,
      nodeId: hollow.nodeId,
      nodeName: hollow.name,
      message: hollow.message,
      toothAt: hollow.toothAt,
    };
    return { state: next, accepted: true };
  }

  // Acoustic + wet-boots rule + silentGrace + Nodes 2 & 3.
  let strideBudget = 0;
  let wetStep = false;
  let silentStep = false;
  let enemyTarget = next.player;
  let activeNode = null;
  let rippleAt = splashed || pulledPin ? { x: nx, y: ny } : null;

  if (splashed) {
    next.splashes += 1;
    next.wetTurns = WET_BOOTS_TURNS;
    next.silentGrace = 0; // splashing breaks the hush
    next.echo = 0;
    strideBudget = 2;

    // Node 3: "Salt-Drunk" — back-to-back brine slides you 1 bonus tile forward.
    const bonusPos = { x: nx + dir.dx, y: ny + dir.dy };
    const bonusOpen =
      isWalkableForPlayer(next, bonusPos.x, bonusPos.y) &&
      !(bonusPos.x === next.dredger.x && bonusPos.y === next.dredger.y);
    const drunk = evaluateSaltDrunk({
      alreadyTriggered: next.saltDrunkUsed,
      splashed: true,
      brineStreakBefore,
      bonusPos,
      bonusOpen,
    });
    if (drunk.triggered) {
      next.saltDrunkUsed = true;
      next.nodesTriggered.push(drunk.nodeId);
      activeNode = drunk;
      enemyTarget = { x: nx, y: ny }; // Dredger still chases the splash origin!
      next.player = { ...drunk.playerNext };
      const bonusKey = `${next.player.x},${next.player.y}`;
      if (!next.visited.includes(bonusKey)) next.visited.push(bonusKey);

      if (!next.pinPulled && next.player.x === next.room.pin.x && next.player.y === next.room.pin.y) {
        next.pinPulled = true;
        pulledPin = true;
      }
      if (next.pinPulled && next.player.x === next.room.exit.x && next.player.y === next.room.exit.y) {
        next.status = 'cleared';
        next.dredger.lastStride = 0;
        next.lastEvent = {
          type: 'cleared',
          splashed: true,
          wetStep: false,
          silentStep: false,
          pulledPin,
          dredgerMoved: 0,
          rippleAt: { x: nx, y: ny },
          snagged: false,
          nodeId: drunk.nodeId,
          nodeName: drunk.name,
          message: drunk.message,
          toothAt: null,
        };
        return { state: next, accepted: true };
      }
    }
  } else if (wetTurnsBefore > 0) {
    wetStep = true;
    next.wetTurns = wetTurnsBefore - 1;
    next.echo = 0;
    strideBudget = 1;
    if (!next.dampTiles.includes(visitKey)) {
      next.dampTiles.push(visitKey);
    }
  } else if (currentState.silentGrace > 0) {
    // Toll hush: silent dry step leaves echo at 0 and Dredger motionless.
    silentStep = true;
    next.silentGrace = currentState.silentGrace - 1;
    next.echo = 0;
    strideBudget = 0;
  } else {
    next.echo += 1;
    if (next.echo >= 2) {
      next.echo = 0;
      strideBudget = 1;

      // Node 2: "Twice-Rung" — dry chalk echo throws sound to farthest old chalk tile.
      const onChalk = next.memory.chalk.includes(visitKey);
      const decoyCandidate = onChalk ? selectChalkDecoy(next.room, next.memory.chalk, next.player) : null;
      const twice = evaluateTwiceRung({
        alreadyTriggered: next.twiceRungUsed,
        onChalk,
        splashed: false,
        wetTurnsBefore,
        echoBefore,
        decoyTarget: decoyCandidate,
      });
      if (twice.triggered) {
        next.twiceRungUsed = true;
        next.nodesTriggered.push(twice.nodeId);
        activeNode = twice;
        enemyTarget = twice.decoyTarget;
        rippleAt = twice.decoyTarget;
      }
    }
  }

  let moved = 0;
  let snagged = false;
  for (let i = 0; i < strideBudget; i++) {
    const step = nextDredgerStep(next, next.dredger, enemyTarget);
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
    type:
      next.status === 'caught'
        ? 'caught'
        : activeNode
          ? 'node'
          : splashed
            ? 'splash'
            : pulledPin
              ? 'pin'
              : wetStep
                ? 'wet-step'
                : 'step',
    splashed,
    wetStep,
    silentStep,
    pulledPin,
    dredgerMoved: moved,
    rippleAt,
    snagged,
    nodeId: activeNode ? activeNode.nodeId : null,
    nodeName: activeNode ? activeNode.name : null,
    message: activeNode ? activeNode.message : null,
    toothAt: null,
  };

  return { state: next, accepted: true };
}

export function previewDredgerIntent(state) {
  if (state.status !== 'playing') return null;
  const step = nextDredgerStep(state, state.dredger, state.player);
  return {
    x: step.x,
    y: step.y,
    facing: step.facing,
    blocked: !step.moved,
    armed: state.silentGrace === 0 && (state.echo === 1 || state.wetTurns > 0),
  };
}
