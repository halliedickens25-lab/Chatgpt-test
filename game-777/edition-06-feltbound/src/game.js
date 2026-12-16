export const TILE = 16;
export const COLS = 9;
export const ROWS = 13;

// A fixed room: walls are rails; dots are playable cloth.
export const MAP = Object.freeze([
  '#########',
  '#.......#',
  '#.#.###.#',
  '#.#.....#',
  '#...#.#.#',
  '###.#.#.#',
  '#.......#',
  '#.#.#.#.#',
  '#.#...#.#',
  '#...#...#',
  '#.###.#.#',
  '#.......#',
  '#########',
]);

export const START = Object.freeze({ x: 1, y: 1 });
export const RACK = Object.freeze({ x: 7, y: 11 });

// The Marker runs this short, legible lap along the centre seam.
export const MARKER_PATH = Object.freeze([
  Object.freeze({ x: 3, y: 6 }),
  Object.freeze({ x: 4, y: 6 }),
  Object.freeze({ x: 5, y: 6 }),
  Object.freeze({ x: 4, y: 6 }),
]);

export const DIRECTIONS = Object.freeze({
  up: Object.freeze({ x: 0, y: -1 }),
  right: Object.freeze({ x: 1, y: 0 }),
  down: Object.freeze({ x: 0, y: 1 }),
  left: Object.freeze({ x: -1, y: 0 }),
});

const sameTile = (a, b) => a.x === b.x && a.y === b.y;

export function cellAt(x, y) {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= COLS || y >= ROWS) return '#';
  return MAP[y][x];
}

export function markerAt(state) {
  const point = MARKER_PATH[state.markerIndex];
  return { x: point.x, y: point.y };
}

export function createGame() {
  return {
    status: 'playing',
    player: { x: START.x, y: START.y },
    markerIndex: 0,
    rolls: 0,
    message: 'ROLL TO THE RACK. AVOID THE MARKER.',
    event: 'start',
  };
}

export function roll(state, direction) {
  if (state.status !== 'playing') return state;
  const vector = DIRECTIONS[direction];
  if (!vector) return state;

  const destination = {
    x: state.player.x + vector.x,
    y: state.player.y + vector.y,
  };

  // A rail rejects the roll without moving the Marker or spending a turn.
  if (cellAt(destination.x, destination.y) === '#') {
    return { ...state, message: 'RAIL. NO ROLL.', event: 'blocked' };
  }

  const rolls = state.rolls + 1;
  const markerBefore = markerAt(state);
  if (sameTile(destination, markerBefore)) {
    return {
      ...state,
      player: destination,
      rolls,
      status: 'caught',
      message: 'FOULED. THE MARKER TOOK YOUR LINE.',
      event: 'caught',
    };
  }

  if (sameTile(destination, RACK)) {
    return {
      ...state,
      player: destination,
      rolls,
      status: 'won',
      message: 'RACKED. CLEAN LINE.',
      event: 'won',
    };
  }

  const markerIndex = (state.markerIndex + 1) % MARKER_PATH.length;
  const moved = {
    ...state,
    player: destination,
    markerIndex,
    rolls,
    message: 'THE MARKER MOVES ON THE SEAM.',
    event: 'rolled',
  };

  if (sameTile(destination, markerAt(moved))) {
    return {
      ...moved,
      status: 'caught',
      message: 'FOULED. THE MARKER TOOK YOUR LINE.',
      event: 'caught',
    };
  }

  return moved;
}

export function resetGame() {
  return createGame();
}
