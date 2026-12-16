/**
 * Pure deterministic turn simulation for TIDEGLASS (Session 1).
 *
 * One room (pool-00), one verb (WADE), one enemy (Glass Eel), one failure (SWEPT).
 *
 * - WADE is N/E/S/W one tile. Bumping a glass wall or the border rejects
 *   cleanly without spending a turn and without moving the eel.
 * - The Glass Eel follows a fixed rectangular patrol loop, one tile per
 *   accepted WADE. It does not pathfind, does not chase, and does not
 *   change speed. Pillars snag the player, never the eel — the loop is
 *   authored to stay on open pool.
 * - Contact (player onto eel, or eel onto player) is SWEPT. Reaching the
 *   tide-gate is CLEARED. Retry is a fresh createGame.
 *
 * No randomness, no DOM, no storage here. main.js owns persistence and input.
 */

export const TILE = Object.freeze({
  WALL: 0,
  POOL: 1,
  GATE: 2,
});

export const DIRS = Object.freeze({
  up: Object.freeze({ dx: 0, dy: -1, label: 'N' }),
  down: Object.freeze({ dx: 0, dy: 1, label: 'S' }),
  left: Object.freeze({ dx: -1, dy: 0, label: 'W' }),
  right: Object.freeze({ dx: 1, dy: 0, label: 'E' }),
});

export const ROOM_WIDTH = 9;
export const ROOM_HEIGHT = 11;

// Hand-authored pool-00. '#' wall, '.' pool, 'G' gate.
const MAP = [
  '#########',
  '#...G...#',
  '#.......#',
  '#.#...#.#',
  '#.......#',
  '#.......#',
  '#.......#',
  '#.#...#.#',
  '#.......#',
  '#...P...#',
  '#########',
];

// Fixed eel patrol: rectangle loop, clockwise from top-left corner.
// One step per accepted player WADE. Order is the authored rule.
export const EEL_PATROL = Object.freeze([
  { x: 1, y: 4 },
  { x: 2, y: 4 },
  { x: 3, y: 4 },
  { x: 4, y: 4 },
  { x: 5, y: 4 },
  { x: 6, y: 4 },
  { x: 7, y: 4 },
  { x: 7, y: 5 },
  { x: 7, y: 6 },
  { x: 6, y: 6 },
  { x: 5, y: 6 },
  { x: 4, y: 6 },
  { x: 3, y: 6 },
  { x: 2, y: 6 },
  { x: 1, y: 6 },
  { x: 1, y: 5 },
]);

export const EEL_START_INDEX = 8; // (7,6) — timed so holding north gets swept

export function buildRoom(seed = 0) {
  // Session 1 has one hand-authored room. Seed is accepted for future
  // seeded variants but does not change pool-00 yet.
  const tiles = [];
  let playerStart = { x: 4, y: 9 };
  let gate = { x: 4, y: 1 };
  for (let y = 0; y < ROOM_HEIGHT; y++) {
    const row = [];
    for (let x = 0; x < ROOM_WIDTH; x++) {
      const ch = MAP[y][x];
      if (ch === '#') row.push(TILE.WALL);
      else if (ch === 'G') row.push(TILE.GATE);
      else if (ch === 'P') {
        row.push(TILE.POOL);
        playerStart = { x, y };
      } else row.push(TILE.POOL);
    }
    tiles.push(row);
  }
  return {
    id: 'pool-00',
    seed,
    width: ROOM_WIDTH,
    height: ROOM_HEIGHT,
    tiles,
    playerStart,
    gate,
    eelStart: { ...EEL_PATROL[EEL_START_INDEX] },
    eelStartIndex: EEL_START_INDEX,
    patrol: EEL_PATROL.map((p) => ({ ...p })),
  };
}

export function cloneRoom(room) {
  return {
    ...room,
    tiles: room.tiles.map((r) => r.slice()),
    playerStart: { ...room.playerStart },
    gate: { ...room.gate },
    eelStart: { ...room.eelStart },
    patrol: room.patrol.map((p) => ({ ...p })),
  };
}

export function tileAt(room, x, y) {
  if (x < 0 || y < 0 || x >= room.width || y >= room.height) return TILE.WALL;
  return room.tiles[y][x];
}

export function isWalkable(room, x, y) {
  const t = tileAt(room, x, y);
  return t === TILE.POOL || t === TILE.GATE;
}

export function createGame(seed = 0) {
  const room = buildRoom(seed);
  return {
    room,
    seed: room.seed,
    status: 'playing', // 'playing' | 'cleared' | 'swept'
    player: { ...room.playerStart },
    eel: { ...room.eelStart, patrolIndex: room.eelStartIndex },
    steps: 0,
    lastEvent: {
      type: 'start',
      dir: null,
      eelMoved: false,
      message: null,
    },
  };
}

export function cloneState(state) {
  return {
    ...state,
    room: cloneRoom(state.room),
    player: { ...state.player },
    eel: { ...state.eel },
    lastEvent: { ...state.lastEvent },
  };
}

export function legalMoves(state) {
  const out = [];
  for (const [name, d] of Object.entries(DIRS)) {
    const nx = state.player.x + d.dx;
    const ny = state.player.y + d.dy;
    if (isWalkable(state.room, nx, ny)) out.push(name);
  }
  return out;
}

export function nextEelStep(state) {
  const patrol = state.room.patrol;
  const nextIndex = (state.eel.patrolIndex + 1) % patrol.length;
  const next = patrol[nextIndex];
  return { x: next.x, y: next.y, patrolIndex: nextIndex };
}

function sameCell(a, b) {
  return a.x === b.x && a.y === b.y;
}

/**
 * Attempt one WADE. Returns { accepted, state }.
 * - Rejected (wall/border): state unchanged, eel does not move.
 * - Accepted: player moves, steps+1, eel advances one patrol tile.
 * - Contact after either move: status 'swept'.
 * - Gate: status 'cleared' (eel still advances on the clearing step,
 *   but contact is checked first — being caught on the gate tile is swept,
 *   not cleared. Authored priority: swept > cleared.)
 */
export function stepPlayer(state, dirName) {
  if (state.status !== 'playing') {
    return { accepted: false, state: cloneState(state) };
  }
  const d = DIRS[dirName];
  if (!d) return { accepted: false, state: cloneState(state) };

  const nx = state.player.x + d.dx;
  const ny = state.player.y + d.dy;
  if (!isWalkable(state.room, nx, ny)) {
    const next = cloneState(state);
    next.lastEvent = { type: 'blocked', dir: dirName, eelMoved: false, message: 'Glass wall.' };
    return { accepted: false, state: next };
  }

  const next = cloneState(state);
  next.player = { x: nx, y: ny };
  next.steps += 1;

  // Player onto eel: swept before eel moves.
  if (sameCell(next.player, next.eel)) {
    next.status = 'swept';
    next.lastEvent = { type: 'swept', dir: dirName, eelMoved: false, message: 'The eel has you.' };
    return { accepted: true, state: next };
  }

  // Eel advances one patrol tile.
  const step = nextEelStep(next);
  next.eel = { x: step.x, y: step.y, patrolIndex: step.patrolIndex };

  // Eel onto player: swept.
  if (sameCell(next.player, next.eel)) {
    next.status = 'swept';
    next.lastEvent = { type: 'swept', dir: dirName, eelMoved: true, message: 'The eel has you.' };
    return { accepted: true, state: next };
  }

  // Gate: cleared.
  if (tileAt(next.room, nx, ny) === TILE.GATE) {
    next.status = 'cleared';
    next.lastEvent = { type: 'cleared', dir: dirName, eelMoved: true, message: 'Through the tide-gate.' };
    return { accepted: true, state: next };
  }

  next.lastEvent = { type: 'wade', dir: dirName, eelMoved: true, message: null };
  return { accepted: true, state: next };
}
