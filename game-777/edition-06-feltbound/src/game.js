import {
  evaluateDoublePocket,
  evaluateFreeCushion,
  evaluateShortRail,
  evaluateThirdRail,
} from './edges.js';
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
const markerAtEnd = (index) => index === 0 || index === MARKER_PATH.length - 2;
const markerAtMidpoint = (index) => index === 1 || index === MARKER_PATH.length - 1;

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
    thirdRailUsed: false,
    shortRailUsed: false,
    rolls: 0,
    nodeId: null,
    ending: null,
    message: 'REACH RACK. DIAMOND + RAIL BANKS TWO CLOCKWISE.',
    event: 'start',
  };
}

function bankPath(state, attemptedDirection) {
  const bankDirection = CLOCKWISE[attemptedDirection];
  if (!bankDirection || !isBankPad(state.player)) return null;

  const vector = DIRECTIONS[bankDirection];
  const first = { x: state.player.x + vector.x, y: state.player.y + vector.y };
  const second = { x: state.player.x + vector.x * 2, y: state.player.y + vector.y * 2 };
  const third = { x: state.player.x + vector.x * 3, y: state.player.y + vector.y * 3 };
  const firstSquareOpen = cellAt(first.x, first.y) !== '#';
  const secondSquareOpen = firstSquareOpen && cellAt(second.x, second.y) !== '#';
  const atMidpoint = markerAtMidpoint(state.markerIndex);

  const shortRail = evaluateShortRail({
    bankAttempt: true,
    firstSquareOpen,
    secondSquareOpen,
    markerAtMidpoint: atMidpoint,
    alreadyUsed: state.shortRailUsed,
  });
  if (shortRail.triggered) {
    return {
      path: [first],
      nodeId: shortRail.nodeId,
      shortRailUsedNext: shortRail.usedNext,
      thirdRailUsedNext: state.thirdRailUsed,
    };
  }

  const resolvedDirection = resolveCushionBank({
    direction: attemptedDirection,
    onBankPad: true,
    railBlocked: true,
    twoSquaresOpen: secondSquareOpen,
  });
  if (!resolvedDirection) return null;

  const thirdRail = evaluateThirdRail({
    banked: true,
    markerAtMidpoint: atMidpoint,
    thirdSquareOpen: cellAt(third.x, third.y) !== '#',
    alreadyUsed: state.thirdRailUsed,
  });

  return {
    path: thirdRail.triggered ? [first, second, third] : [first, second],
    nodeId: thirdRail.nodeId,
    shortRailUsedNext: state.shortRailUsed,
    thirdRailUsedNext: thirdRail.usedNext,
  };
}

function nodeMessage(nodeId, banked) {
  if (nodeId === 'free-cushion') return 'FREE CUSHION. THE MARKER HOLDS ONE BEAT.';
  if (nodeId === 'third-rail') return 'THIRD RAIL. THREE SQUARES, ONE ROLL.';
  if (nodeId === 'short-rail') return 'SHORT RAIL. ONE SQUARE IS ENOUGH.';
  return banked ? 'BANK SHOT. THE MARKER MOVES.' : 'THE MARKER MOVES ON THE SEAM.';
}

export function roll(state, direction) {
  if (state.status !== 'playing') return state;
  const vector = DIRECTIONS[direction];
  if (!vector) return state;

  let path = [{ x: state.player.x + vector.x, y: state.player.y + vector.y }];
  let banked = false;
  let bankNodeId = null;
  let shortRailUsed = state.shortRailUsed;
  let thirdRailUsed = state.thirdRailUsed;

  if (cellAt(path[0].x, path[0].y) === '#') {
    const bank = bankPath(state, direction);
    if (!bank) {
      return {
        ...state,
        nodeId: null,
        message: isBankPad(state.player) ? 'RAIL. BANK LANE CLOSED.' : 'RAIL. NO ROLL.',
        event: 'blocked',
      };
    }
    path = bank.path;
    banked = true;
    bankNodeId = bank.nodeId;
    shortRailUsed = bank.shortRailUsedNext;
    thirdRailUsed = bank.thirdRailUsedNext;
  }

  const rolls = state.rolls + 1;
  const markerBefore = markerAt(state);
  const contact = path.find((point) => sameTile(point, markerBefore));
  if (contact) {
    return {
      ...state,
      player: { x: contact.x, y: contact.y },
      shortRailUsed,
      thirdRailUsed,
      rolls,
      nodeId: bankNodeId,
      status: 'caught',
      message: 'FOULED. THE MARKER TOOK YOUR LINE.',
      event: 'caught',
    };
  }

  const rackStep = path.find((point) => sameTile(point, RACK));
  if (rackStep) {
    const doublePocket = evaluateDoublePocket({
      reachedRack: true,
      markerAtEnd: markerAtEnd(state.markerIndex),
    });
    return {
      ...state,
      player: { x: rackStep.x, y: rackStep.y },
      shortRailUsed,
      thirdRailUsed,
      rolls,
      nodeId: doublePocket.nodeId ?? bankNodeId,
      ending: doublePocket.ending,
      status: 'won',
      message: doublePocket.triggered ? 'DOUBLE POCKET. THE HOUSE COUNTS TWO.' : 'RACKED. CLEAN LINE.',
      event: doublePocket.triggered ? 'node' : 'won',
    };
  }

  const freeCushion = evaluateFreeCushion({
    banked,
    markerAtEnd: markerAtEnd(state.markerIndex),
    alreadyUsed: state.freeCushionUsed,
  });
  const nodeId = bankNodeId ?? freeCushion.nodeId;
  const markerIndex = freeCushion.triggered
    ? state.markerIndex
    : (state.markerIndex + 1) % MARKER_PATH.length;
  const destination = path.at(-1);
  const moved = {
    ...state,
    player: { x: destination.x, y: destination.y },
    markerIndex,
    freeCushionUsed: freeCushion.usedNext,
    shortRailUsed,
    thirdRailUsed,
    rolls,
    nodeId,
    ending: null,
    event: nodeId ? 'node' : banked ? 'banked' : 'rolled',
    message: nodeMessage(nodeId, banked),
  };

  if (!freeCushion.triggered && sameTile(destination, markerAt(moved))) {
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
