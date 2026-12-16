export const SIZE = 9;
export const START = Object.freeze({ x: 1, y: 7 });
export const EXIT = Object.freeze({ x: 7, y: 7 });

// Fern Room: walls are fixed; the pane-moth follows a visible, deterministic loop.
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

export const PATROL = Object.freeze([
  Object.freeze({ x: 5, y: 1 }),
  Object.freeze({ x: 6, y: 1 }),
  Object.freeze({ x: 7, y: 1 }),
  Object.freeze({ x: 7, y: 2 }),
  Object.freeze({ x: 7, y: 3 }),
  Object.freeze({ x: 6, y: 3 }),
  Object.freeze({ x: 5, y: 3 }),
  Object.freeze({ x: 5, y: 2 }),
]);

export const DELTA = Object.freeze({
  up: Object.freeze({ x: 0, y: -1 }),
  down: Object.freeze({ x: 0, y: 1 }),
  left: Object.freeze({ x: -1, y: 0 }),
  right: Object.freeze({ x: 1, y: 0 }),
});

export function createGame() {
  return { player: { ...START }, mothIndex: 0, turns: 0, phase: 'playing' };
}

export function mothPosition(state) {
  return PATROL[state.mothIndex];
}

export function step(state, direction) {
  if (state.phase !== 'playing' || !DELTA[direction]) return state;
  const delta = DELTA[direction];
  const next = { x: state.player.x + delta.x, y: state.player.y + delta.y };
  if (ROOM[next.y]?.[next.x] !== '.') return state;

  const moved = {
    ...state,
    player: next,
    mothIndex: (state.mothIndex + 1) % PATROL.length,
    turns: state.turns + 1,
  };
  const moth = mothPosition(moved);
  if (next.x === moth.x && next.y === moth.y) moved.phase = 'caught';
  else if (next.x === EXIT.x && next.y === EXIT.y) moved.phase = 'won';
  return moved;
}
