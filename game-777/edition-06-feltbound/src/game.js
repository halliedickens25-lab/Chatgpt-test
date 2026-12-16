import { evaluateFreeCushion } from './edges.js';
import { BANK_PADS, CLOCKWISE, isBankPad, resolveCushionBank } from './maze.js';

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

export { BANK_PADS };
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
    freeCushionUsed: false,
    rolls: 0,
    nodeId: null,
    message: 'REACH RACK. DIAMOND + RAIL BANKS TWO CLOCKWISE.',
    event: 'start',
  };
}

function bankPath(player, attemptedDirection) {
  const bankDirection = CLOCKWISE[attemptedDirection];
  if (!bankDirection) return null;
  const vector = DIRECTIONS[bankDirection];
  const first = { x: player.x + vector.x, y: player.y + vector.y };
  const second = { x: player.x + vector.x * 2, y: player.y + vector.y * 2 };
  const twoSquaresOpen = cellAt(first.x, first.y) !== '#' && cellAt(second.x, second.y) !== '#';
  const resolvedDirection = resolveCushionBank({
    direction: attemptedDirection,
    onBankPad: isBankPad(player),
    railBlocked: true,
    twoSquaresOpen,
  });
  return resolvedDirection ? [first, second] : null;
}

export function roll(state, direction) {
  if (state.status !== 'playing') return state;
  const vector = DIRECTIONS[direction];
  if (!vector) return state;

  let path = [{ x: state.player.x + vector.x, y: state.player.y + vector.y }];
  let banked = false;
  if (cellAt(path[0].x, path[0].y) === '#') {
    const bank = bankPath(state.player, direction);
    if (!bank) {
      return {
        ...state,
        nodeId: null,
        message: isBankPad(state.player) ? 'RAIL. BANK LANE CLOSED.' : 'RAIL. NO ROLL.',
        event: 'blocked',
      };
    }
    path = bank;
    banked = true;
  }

  const rolls = state.rolls + 1;
  const markerBefore = markerAt(state);
  const contact = path.find((point) => sameTile(point, markerBefore));
  if (contact) {
    return {
      ...state,
      player: { x: contact.x, y: contact.y },
      rolls,
      nodeId: null,
      status: 'caught',
      message: 'FOULED. THE MARKER TOOK YOUR LINE.',
      event: 'caught',
    };
  }

  const rackStep = path.find((point) => sameTile(point, RACK));
  if (rackStep) {
    return {
      ...state,
      player: { x: rackStep.x, y: rackStep.y },
      rolls,
      nodeId: null,
      status: 'won',
      message: 'RACKED. CLEAN LINE.',
      event: 'won',
    };
  }

  const markerAtEnd = state.markerIndex === 0 || state.markerIndex === MARKER_PATH.length - 2;
  const edge = evaluateFreeCushion({
    banked,
    markerAtEnd,
    alreadyUsed: state.freeCushionUsed,
  });
  const markerIndex = edge.triggered
    ? state.markerIndex
    : (state.markerIndex + 1) % MARKER_PATH.length;
  const destination = path.at(-1);
  const moved = {
    ...state,
    player: { x: destination.x, y: destination.y },
    markerIndex,
    freeCushionUsed: edge.usedNext,
    rolls,
    nodeId: edge.nodeId,
    event: edge.triggered ? 'node' : banked ? 'banked' : 'rolled',
    message: edge.triggered
      ? 'FREE CUSHION. THE MARKER HOLDS ONE BEAT.'
      : banked
        ? 'BANK SHOT. THE MARKER MOVES.'
        : 'THE MARKER MOVES ON THE SEAM.',
  };

  if (!edge.triggered && sameTile(destination, markerAt(moved))) {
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
