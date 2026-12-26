/**
 * Pure deterministic turn simulation for TIDEGLASS (Session 2).
 *
 * One room (pool-00), one verb (WADE), one enemy (Glass Eel), one failure (SWEPT).
 *
 * Maze rule — THE RISING TIDE:
 *   Every accepted WADE floods the tile you just left (POOL -> DEEP).
 *   Deep water is unwalkable; you cannot wade back into it. Bumping glass
 *   does not flood. The eel swims and is unaffected. The gate never floods.
 *   Route choice is the decision: the short line and the safe line flood
 *   differently, and every step commits.
 *
 * Named edge-decision node #1 — THE GLASS RINGS:
 *   If you bump glass with the eel right beside you (Manhattan 1), the glass
 *   rings and the eel steps back one patrol tile (instead of staying).
 *   One sentence: "If you bump glass with the eel right beside you, the glass
 *   rings and the eel steps back." Finite: bump (yes/no) x adjacent (yes/no).
 *   A bump that rings spends the turn (steps+1, eel back, no flood).
 *   A bump that does not ring is free (no eel move, no steps).
 *
 * - The Glass Eel follows a fixed rectangular patrol loop, one tile per
 *   accepted WADE (forward) or per ringing bump (back). It does not
 *   pathfind, does not chase, and does not change speed.
 * - Contact (player onto eel, or eel onto player) is SWEPT. Reaching the
 *   tide-gate is CLEARED. Retry is a fresh createGame.
 * - Authored priority: swept > cleared (being caught on the gate tile is swept).
 *
 * No randomness, no DOM, no storage here. main.js owns persistence and input.
 */

export const TILE = Object.freeze({
  WALL: 0,
  POOL: 1,
  GATE: 2,
  DEEP: 3,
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
  // Session 2 still has one hand-authored room. Seed is accepted for future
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

export function manhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function isEelAdjacent(state) {
  return manhattan(state.player, state.eel) === 1;
}

/**
 * Pure node predicate for THE GLASS RINGS.
 * Returns true iff (bump is into a wall) AND (eel is Manhattan 1 away).
 * Exported for exhaustive truth-table testing.
 */
export function evaluateGlassRings(state, dirName) {
  const d = DIRS[dirName];
  if (!d) return false;
  const nx = state.player.x + d.dx;
  const ny = state.player.y + d.dy;
  const isWall = tileAt(state.room, nx, ny) === TILE.WALL;
  return isWall && isEelAdjacent(state);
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
    glassRingsUsed: 0,
    lastEvent: {
      type: 'start',
      dir: null,
      eelMoved: false,
      nodeId: null,
      nodeName: null,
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

export function prevEelStep(state) {
  const patrol = state.room.patrol;
  const prevIndex = (state.eel.patrolIndex - 1 + patrol.length) % patrol.length;
  const prev = patrol[prevIndex];
  return { x: prev.x, y: prev.y, patrolIndex: prevIndex };
}

function sameCell(a, b) {
  return a.x === b.x && a.y === b.y;
}

/**
 * Attempt one WADE. Returns { accepted, state }.
 * - Bump wall, eel not adjacent: rejected, no eel move, no steps, no flood.
 * - Bump wall, eel adjacent (THE GLASS RINGS): accepted as a turn —
 *   steps+1, eel steps back one patrol tile, no flood, check contact.
 * - Bump deep (flooded): rejected, no eel move, no steps.
 * - Wade onto pool/gate: player moves, steps+1, left tile floods to DEEP,
 *   eel advances forward, check contact, check gate.
 */
export function stepPlayer(state, dirName) {
  if (state.status !== 'playing') {
    return { accepted: false, state: cloneState(state) };
  }
  const d = DIRS[dirName];
  if (!d) return { accepted: false, state: cloneState(state) };

  const nx = state.player.x + d.dx;
  const ny = state.player.y + d.dy;
  const target = tileAt(state.room, nx, ny);

  if (target === TILE.WALL) {
    // Node #1: THE GLASS RINGS
    if (evaluateGlassRings(state, dirName)) {
      const next = cloneState(state);
      next.steps += 1;
      next.glassRingsUsed += 1;
      const back = prevEelStep(next);
      next.eel = { x: back.x, y: back.y, patrolIndex: back.patrolIndex };
      if (sameCell(next.player, next.eel)) {
        next.status = 'swept';
        next.lastEvent = {
          type: 'swept',
          dir: dirName,
          eelMoved: true,
          nodeId: 'glass-rings',
          nodeName: 'THE GLASS RINGS',
          message: 'The eel has you.',
        };
        return { accepted: true, state: next };
      }
      next.lastEvent = {
        type: 'glass-rings',
        dir: dirName,
        eelMoved: true,
        nodeId: 'glass-rings',
        nodeName: 'THE GLASS RINGS',
        message: 'The glass rings!',
      };
      return { accepted: true, state: next };
    }
    const next = cloneState(state);
    next.lastEvent = {
      type: 'blocked',
      dir: dirName,
      eelMoved: false,
      nodeId: null,
      nodeName: null,
      message: 'Glass wall.',
    };
    return { accepted: false, state: next };
  }

  if (target === TILE.DEEP) {
    const next = cloneState(state);
    next.lastEvent = {
      type: 'blocked',
      dir: dirName,
      eelMoved: false,
      nodeId: null,
      nodeName: null,
      message: 'The tide has taken it.',
    };
    return { accepted: false, state: next };
  }

  // POOL or GATE: accepted wade. Flood the tile we left.
  const next = cloneState(state);
  const leftX = next.player.x;
  const leftY = next.player.y;
  next.player = { x: nx, y: ny };
  next.steps += 1;
  // THE RISING TIDE: left tile floods (never the gate — gate is never left
  // because clearing ends the run, but guard anyway).
  if (next.room.tiles[leftY][leftX] === TILE.POOL) {
    next.room.tiles[leftY][leftX] = TILE.DEEP;
  }

  // Player onto eel: swept before eel moves.
  if (sameCell(next.player, next.eel)) {
    next.status = 'swept';
    next.lastEvent = {
      type: 'swept',
      dir: dirName,
      eelMoved: false,
      nodeId: null,
      nodeName: null,
      message: 'The eel has you.',
    };
    return { accepted: true, state: next };
  }

  // Eel advances one patrol tile forward.
  const step = nextEelStep(next);
  next.eel = { x: step.x, y: step.y, patrolIndex: step.patrolIndex };

  // Eel onto player: swept.
  if (sameCell(next.player, next.eel)) {
    next.status = 'swept';
    next.lastEvent = {
      type: 'swept',
      dir: dirName,
      eelMoved: true,
      nodeId: null,
      nodeName: null,
      message: 'The eel has you.',
    };
    return { accepted: true, state: next };
  }

  // Gate: cleared.
  if (target === TILE.GATE) {
    next.status = 'cleared';
    next.lastEvent = {
      type: 'cleared',
      dir: dirName,
      eelMoved: true,
      nodeId: null,
      nodeName: null,
      message: 'Through the tide-gate.',
    };
    return { accepted: true, state: next };
  }

  next.lastEvent = {
    type: 'wade',
    dir: dirName,
    eelMoved: true,
    nodeId: null,
    nodeName: null,
    message: null,
  };
  return { accepted: true, state: next };
}
