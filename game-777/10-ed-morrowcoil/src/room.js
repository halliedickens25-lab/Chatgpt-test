export const ROOM = Object.freeze([
  '###########',
  '#...#.....#',
  '#.#.#.##..#',
  '#.#...#...#',
  '#.#.#.#.#.#',
  '#...#...#.#',
  '###.#.##..#',
  '#.........#',
  '###########',
]);

export const START = Object.freeze({ x: 1, y: 1 });
export const EXIT = Object.freeze({ x: 9, y: 1 });
export const SEAM = Object.freeze({ x: 5, y: 3 });
export const SHORTCUT = Object.freeze({ x: 6, y: 3 });
export const NODE_NAME = 'The Remembered Seam';

const DELTAS = Object.freeze({
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
});

export function tileKey(x, y) {
  return `${x},${y}`;
}

export function stepRoom(room, x, y, direction, visited = new Set()) {
  const delta = DELTAS[direction];
  if (!delta) return { x, y };
  const nextX = x + delta[0];
  const nextY = y + delta[1];
  if (room[nextY]?.[nextX] !== '.' || visited.has(tileKey(nextX, nextY))) {
    return { x, y };
  }
  return { x: nextX, y: nextY };
}

// Authored edge: at the seam, an even-step arrival from the west opens the east wall.
export function resolveRememberedSeam({ atSeam, enteredFromWest, evenStep }) {
  return Boolean(atSeam && enteredFromWest && evenStep);
}

export function revealShortcut(room) {
  return room.map((row, y) => {
    if (y !== SHORTCUT.y) return row;
    return `${row.slice(0, SHORTCUT.x)}.${row.slice(SHORTCUT.x + 1)}`;
  });
}

export function isAtExit(x, y) {
  return x === EXIT.x && y === EXIT.y;
}

export function isStuck(room, x, y, visited) {
  return Object.keys(DELTAS).every((direction) => {
    const next = stepRoom(room, x, y, direction, visited);
    return next.x === x && next.y === y;
  });
}
