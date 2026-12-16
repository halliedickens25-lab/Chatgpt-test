import {
  resolveDoorGuest,
  resolveGlassFlinch,
  resolveOutOfSync,
  resolveReversedOrbit,
  resolveSecondMoth,
} from './edge-nodes.js';
import { resolveSilverPaneStep } from './maze-rules.js';

export const SIZE = 9;
export const START = Object.freeze({ x: 1, y: 7 });
export const EXIT = Object.freeze({ x: 7, y: 7 });

// Fern Room: fixed walls, glass tiles, and a deterministic pane-moth loop.
export const ROOM = Object.freeze([
  '#########',
  '#.......#',
  '#.##.#..#',
  '#.......#',
  '#.##.##.#',
  '#.......#',
  '#..##...#',
  '#.......#',
  '#########',
]);

export const SILVER_PANES = Object.freeze([
  Object.freeze({ x: 2, y: 5 }),
  Object.freeze({ x: 4, y: 2 }),
  Object.freeze({ x: 7, y: 2 }),
  Object.freeze({ x: 6, y: 3 }),
]);

export const PATROL = Object.freeze([
  Object.freeze({ x: 5, y: 1 }),
  Object.freeze({ x: 6, y: 1 }),
  Object.freeze({ x: 7, y: 1 }),
  Object.freeze({ x: 7, y: 2 }),
  Object.freeze({ x: 7, y: 3 }),
  Object.freeze({ x: 6, y: 3 }),
  Object.freeze({ x: 5, y: 3 }),
  Object.freeze({ x: 4, y: 3 }),
  Object.freeze({ x: 4, y: 2 }),
  Object.freeze({ x: 4, y: 1 }),
]);

export const DELTA = Object.freeze({
  up: Object.freeze({ x: 0, y: -1 }),
  down: Object.freeze({ x: 0, y: 1 }),
  left: Object.freeze({ x: -1, y: 0 }),
  right: Object.freeze({ x: 1, y: 0 }),
});

export function isSilverPane(position) {
  return SILVER_PANES.some((pane) => pane.x === position.x && pane.y === position.y);
}

export function createGame() {
  return {
    player: { ...START },
    mothIndex: 0,
    turns: 0,
    phase: 'playing',
    lastEvent: null,
    endingMoment: null,
  };
}

export function mothPosition(state) {
  return PATROL[state.mothIndex];
}

export function step(state, direction) {
  if (state.phase !== 'playing' || !DELTA[direction]) return state;

  const playerWasOnSilver = isSilverPane(state.player);
  const routedDirection = resolveSilverPaneStep(direction, playerWasOnSilver);
  const delta = DELTA[routedDirection];
  const next = { x: state.player.x + delta.x, y: state.player.y + delta.y };
  if (ROOM[next.y]?.[next.x] !== '.') return state;

  // The moth reads the panes after the courier moves but before its own beat.
  const mothBefore = mothPosition(state);
  const mothOnSilver = isSilverPane(mothBefore);
  const playerOnSilver = isSilverPane(next);
  const reflection = resolveSecondMoth({ playerOnSilverPane: playerOnSilver, mothOnSilverPane: mothOnSilver });
  const flinch = resolveGlassFlinch({
    playerLeftSilverPane: playerWasOnSilver && !playerOnSilver,
    mothOnSilverPane: mothOnSilver,
  });
  const sync = resolveOutOfSync({
    playerLandedOnSilverPane: !playerWasOnSilver && playerOnSilver,
    mothOnSilverPane: mothOnSilver,
  });
  const distanceBefore = Math.abs(state.player.x - mothBefore.x) + Math.abs(state.player.y - mothBefore.y);
  const distanceAfter = Math.abs(next.x - mothBefore.x) + Math.abs(next.y - mothBefore.y);
  const reversedOrbit = resolveReversedOrbit({
    playerLeftSilverPane: playerWasOnSilver && !playerOnSilver,
    mothOnSilverPane: mothOnSilver,
    movedAwayFromMoth: distanceAfter > distanceBefore,
  });

  let mothIndex = (state.mothIndex + 1) % PATROL.length;
  let lastEvent = null;
  if (reflection === 'PAUSE_FOR_REFLECTION') {
    mothIndex = state.mothIndex;
    lastEvent = reflection;
  } else if (flinch === 'RETREAT_ONE') {
    mothIndex = (state.mothIndex + PATROL.length - 1) % PATROL.length;
    lastEvent = 'GLASS_FLINCH';
  } else if (sync === 'LEAP_TWO') {
    mothIndex = (state.mothIndex + 2) % PATROL.length;
    lastEvent = 'OUT_OF_SYNC';
  } else if (reversedOrbit === 'REVERSE_ONE') {
    mothIndex = (state.mothIndex + PATROL.length - 1) % PATROL.length;
    lastEvent = 'REVERSED_ORBIT';
  }

  const moved = {
    ...state,
    player: next,
    mothIndex,
    turns: state.turns + 1,
    phase: 'playing',
    lastEvent,
    endingMoment: null,
  };

  const moth = mothPosition(moved);
  if (next.x === moth.x && next.y === moth.y) moved.phase = 'caught';
  else if (next.x === EXIT.x && next.y === EXIT.y) {
    moved.phase = 'won';
    moved.endingMoment = resolveDoorGuest({
      reachedGoldDoor: true,
      mothOnSilverPane: isSilverPane(moth),
    });
  }
  return moved;
}
