// ASHBELL — edition 05 — pure game logic (Session 1 slice: vault 0).
// No DOM, no wall clock, no randomness: the same state + (dt, input)
// always yields the same next state, so every behaviour is exhaustively
// testable. Rendering and input live in main.js.

export const TILE = 16;
export const COLS = 15;
export const ROWS = 9;

// Balance constants. Never change one without a test that pins the new
// behaviour (see SUB_AGENT_TASKS.md — rules of engagement).
export const PLAYER_SPEED = 48; // px/s — 3 tiles/s
export const HOLLOW_SPEED = 32; // px/s — 2 tiles/s
export const TOUCH_RADIUS = 12; // px — the Hollow takes you inside this

// The vault. '#' wall, '.' floor, 'D' door (the goal tile).
export const MAP = [
  '###############',
  '#.............#',
  '#.###.....###.#',
  '#.#.........#.#',
  '#.#.........#.#',
  '#.#.........#.#',
  '#.###.....###.#',
  '#.............#',
  '#######D#######',
];

export const SPAWN = { x: 24, y: 24 }; // tile (1,1), top-left corner
export const PATROL = { min: 56, max: 184, y: 72 }; // row 4, between the pillars

export function tileAt(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return '#';
  return MAP[ty][tx];
}

export function isSolid(tx, ty) {
  return tileAt(tx, ty) === '#';
}

// Player and Hollow are 10x10 boxes centred on (x, y).
const HALF = 5;

function boxHitsWall(x, y) {
  const l = Math.floor((x - HALF) / TILE);
  const r = Math.floor((x + HALF) / TILE);
  const t = Math.floor((y - HALF) / TILE);
  const b = Math.floor((y + HALF) / TILE);
  for (let ty = t; ty <= b; ty++) {
    for (let tx = l; tx <= r; tx++) {
      if (isSolid(tx, ty)) return true;
    }
  }
  return false;
}

export function createGame() {
  return {
    state: 'title', // 'title' | 'play' | 'taken' | 'open'
    t: 0,
    player: { x: SPAWN.x, y: SPAWN.y },
    hollow: { x: PATROL.min, y: PATROL.y, dir: 1 },
  };
}

// Any tap/keypress: title -> play, taken -> retry, open -> walk again.
// Every entry is a fresh run.
export function start(s) {
  s.state = 'play';
  s.t = 0;
  s.player.x = SPAWN.x;
  s.player.y = SPAWN.y;
  s.hollow.x = PATROL.min;
  s.hollow.y = PATROL.y;
  s.hollow.dir = 1;
  return s;
}

// Advance one tick. dt in seconds; input is a direction vector
// ({dx, dy}, each axis in [-1, 1], magnitude clamped to 1).
export function step(s, dt, input) {
  if (s.state !== 'play' || dt <= 0) return s;

  // 1. The player walks. STEP is the one verb of vault 0.
  let dx = input?.dx ?? 0;
  let dy = input?.dy ?? 0;
  const len = Math.hypot(dx, dy);
  if (len > 1) {
    dx /= len;
    dy /= len;
  }
  const nx = s.player.x + dx * PLAYER_SPEED * dt;
  if (!boxHitsWall(nx, s.player.y)) s.player.x = nx;
  const ny = s.player.y + dy * PLAYER_SPEED * dt;
  if (!boxHitsWall(s.player.x, ny)) s.player.y = ny;

  // 2. The Hollow patrols its fixed circuit. Deterministic, no randomness.
  let hnx = s.hollow.x + s.hollow.dir * HOLLOW_SPEED * dt;
  if (hnx > PATROL.max) {
    hnx = PATROL.max;
    s.hollow.dir = -1;
  } else if (hnx < PATROL.min) {
    hnx = PATROL.min;
    s.hollow.dir = 1;
  }
  s.hollow.x = hnx;

  s.t += dt;

  // 3. The one failure: the Hollow takes you (contact).
  const d = Math.hypot(s.player.x - s.hollow.x, s.player.y - s.hollow.y);
  if (d < TOUCH_RADIUS) {
    s.state = 'taken';
    return s;
  }

  // 4. The goal: stepping onto the door tile opens the door.
  const ptx = Math.floor(s.player.x / TILE);
  const pty = Math.floor(s.player.y / TILE);
  if (tileAt(ptx, pty) === 'D') {
    s.state = 'open';
  }
  return s;
}
