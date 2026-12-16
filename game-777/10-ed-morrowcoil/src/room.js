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

const DELTAS = Object.freeze({
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
});

export function stepRoom(room, x, y, direction) {
  const delta = DELTAS[direction];
  if (!delta) return { x, y };
  const nextX = x + delta[0];
  const nextY = y + delta[1];
  if (room[nextY]?.[nextX] !== '.') return { x, y };
  return { x: nextX, y: nextY };
}

export function isAtExit(x, y) {
  return x === EXIT.x && y === EXIT.y;
}
