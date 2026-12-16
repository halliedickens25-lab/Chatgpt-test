import { resolveSecondMoth } from './edge-nodes.js';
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
  return { player: { ...START }, mothIndex: 0, turns: 0, phase: 'playing', lastEvent: null };
}

export function mothPosition(state) {
  return PATROL[state.mothIndex];
}

export function step(state, direction) {
  if (state.phase !== 'playing' || !DELTA[direction]) return state;

  const routedDirection = resolveSilverPaneStep(direction, isSilverPane(state.player));
  const delta = DELTA[routedDirection];
  const next = { x: state.player.x + delta.x, y: state.player.y + delta.y };
  if (ROOM[next.y]?.[next.x] !== '.') return state;

  // The moth reads the panes after the courier moves but before its own beat.
  const mothBefore = mothPosition(state);
  const nodeResult = resolveSecondMoth({
    playerOnSilverPane: isSilverPane(next),
    mothOnSilverPane: isSilverPane(mothBefore),
  });
  const pausesForReflection = nodeResult === 'PAUSE_FOR_REFLECTION';
  const moved = {
    ...state,
    player: next,
    mothIndex: pausesForReflection ? state.mothIndex : (state.mothIndex + 1) % PATROL.length,
    turns: state.turns + 1,
    lastEvent: pausesForReflection ? nodeResult : null,
  };

  const moth = mothPosition(moved);
  if (next.x === moth.x && next.y === moth.y) moved.phase = 'caught';
  else if (next.x === EXIT.x && next.y === EXIT.y) moved.phase = 'won';
  return moved;
}
