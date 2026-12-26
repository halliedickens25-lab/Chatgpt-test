// ASHBELL — edition 05 — pure game logic.
// Vault 0 + THE WICK ROAD (maze rule) + decision nodes 1-4:
//   1. THE HOLLOW'S TITHE   2. THE SILENCE TOLL
//   3. THE GUTTERING        4. THE DOUBLE TITHE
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

// THE WICK ROAD (the maze rule): every pixel walked burns wick. The light
// is the clock; when it dies the dark takes its tithe (failure: TAKEN).
// Standing still and blocked movement carry no road-toll — but see the
// SILENCE TOLL below for what the dark charges when it is listening.
export const WICK_MAX = 12; // flame units in a full lantern (~8s of walking)
export const WICK_PER_PX = 0.03; // flame units per pixel walked (48px/s => 1.44/s)

// THE HOLLOW'S TITHE (decision node 1): if the Hollow is near when you
// reach the door, it takes its cut of the payout before the door opens —
// you enter the next vault one cut dimmer. If it is far, the payout is full.
export const TITHE_RADIUS = 48; // px — "near" at the door (strictly less than)
export const TITHE_CUT = 3; // flame units taken out of the payout

// THE SILENCE TOLL (decision node 2): while the Hollow is within earshot
// and you hold still, the dark charges for the silence — wick burns at
// SILENCE_RATE for as long as you wait.
export const EARSHOT_RADIUS = 64; // px — "within earshot" (strictly less than)
export const SILENCE_RATE = 1; // flame units per second of charged silence

// THE GUTTERING (decision node 3): while the lantern gutters and the
// Hollow can see the light, it leaves its patrol and walks through the
// stone straight at you (it is not a body). Break its sight to end it.
export const GUTTER_WICK = WICK_MAX / 4; // 3 — below this the lantern gutters
export const SIGHT_RADIUS = 96; // px — it can see the light (strictly less than)
export const HUNT_SPEED = 36; // px/s — through the stone

// THE DOUBLE TITHE (decision node 4): reach the door while the Hollow is
// near AND your light is guttering, and the door takes a double tithe
// (2 x TITHE_CUT out of the payout) — the city charges the desperate twice.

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

// Node 1's finite state: is the Hollow "near"? Boundary is strict.
export function hollowIsNear(px, py, hx, hy) {
  return Math.hypot(px - hx, py - hy) < TITHE_RADIUS;
}

// Node 2's finite state: is the Hollow "within earshot"? Boundary is strict.
export function hollowInEarshot(px, py, hx, hy) {
  return Math.hypot(px - hx, py - hy) < EARSHOT_RADIUS;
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
    depth: 0, // vaults already cleared — the arcade run
    wick: WICK_MAX,
    hunting: false, // node 3: the Hollow has left its patrol for the light
    tithe: false, // node 1/4: did the door that just opened take its cut?
    titheCut: 0, // how much the door took (0 | TITHE_CUT | 2 x TITHE_CUT)
    lastCause: null, // 'dark' | 'hollow' — which failure fired
    player: { x: SPAWN.x, y: SPAWN.y },
    hollow: { x: PATROL.min, y: PATROL.y, dir: 1 },
  };
}

// Any tap/keypress: title -> play, taken -> retry, open -> descend.
// Descending keeps the door's payout (and its cut); a fresh run gets a
// full tank and resets the depth.
export function start(s) {
  const continuing = s.state === 'open';
  s.state = 'play';
  s.t = 0;
  s.hunting = false;
  s.tithe = false;
  s.titheCut = 0;
  s.lastCause = null;
  if (continuing) {
    s.depth += 1; // wick keeps the payout the door already applied
  } else {
    s.depth = 0;
    s.wick = WICK_MAX;
  }
  s.player.x = SPAWN.x;
  s.player.y = SPAWN.y;
  s.hollow.x = PATROL.min;
  s.hollow.y = PATROL.y;
  s.hollow.dir = 1;
  return s;
}

// Advance one tick. dt in seconds; input is a direction vector
// ({dx, dy}, each axis in [-1, 1], magnitude clamped to 1).
// Authored check order (pinned by tests): wick-out -> contact -> door.
export function step(s, dt, input) {
  if (s.state !== 'play' || dt <= 0) return s;

  // 1. The player walks. STEP is the one verb; distance is the cost.
  let dx = input?.dx ?? 0;
  let dy = input?.dy ?? 0;
  const len = Math.hypot(dx, dy);
  if (len > 1) {
    dx /= len;
    dy /= len;
  }
  const ox = s.player.x;
  const oy = s.player.y;
  const nx = s.player.x + dx * PLAYER_SPEED * dt;
  if (!boxHitsWall(nx, s.player.y)) s.player.x = nx;
  const ny = s.player.y + dy * PLAYER_SPEED * dt;
  if (!boxHitsWall(s.player.x, ny)) s.player.y = ny;

  // 2. THE WICK ROAD: distance walked burns wick. Blocked movement is free.
  const moved = Math.hypot(s.player.x - ox, s.player.y - oy);
  s.wick -= moved * WICK_PER_PX;

  // 2b. THE SILENCE TOLL (node 2): hold still while the Hollow is within
  //     earshot and the dark charges for the silence.
  if (moved === 0 && hollowInEarshot(s.player.x, s.player.y, s.hollow.x, s.hollow.y)) {
    s.wick -= SILENCE_RATE * dt;
  }

  // 3. The Hollow: THE GUTTERING (node 3) may take it off its patrol.
  const d0 = Math.hypot(s.player.x - s.hollow.x, s.player.y - s.hollow.y);
  s.hunting = s.wick < GUTTER_WICK && d0 < SIGHT_RADIUS;
  if (s.hunting && d0 > 0) {
    // It is not a body: it walks through the stone toward the light.
    s.hollow.x += ((s.player.x - s.hollow.x) / d0) * HUNT_SPEED * dt;
    s.hollow.y += ((s.player.y - s.hollow.y) / d0) * HUNT_SPEED * dt;
  } else {
    // Its circuit: x patrols; y settles back to the patrol line.
    let hnx = s.hollow.x + s.hollow.dir * HOLLOW_SPEED * dt;
    if (hnx > PATROL.max) {
      hnx = PATROL.max;
      s.hollow.dir = -1;
    } else if (hnx < PATROL.min) {
      hnx = PATROL.min;
      s.hollow.dir = 1;
    }
    s.hollow.x = hnx;
    const dy2 = PATROL.y - s.hollow.y;
    s.hollow.y += Math.sign(dy2) * Math.min(Math.abs(dy2), HOLLOW_SPEED * dt);
  }

  s.t += dt;

  // 4. The light dying fires before anything else — dying on the
  //    threshold still means TAKEN.
  if (s.wick <= 0) {
    s.wick = 0;
    s.state = 'taken';
    s.lastCause = 'dark';
    return s;
  }

  // 5. The one failure: the Hollow takes you (contact).
  const d = Math.hypot(s.player.x - s.hollow.x, s.player.y - s.hollow.y);
  if (d < TOUCH_RADIUS) {
    s.state = 'taken';
    s.lastCause = 'hollow';
    return s;
  }

  // 6. The goal + the door's tolls (nodes 1 and 4): the door pays out
  //    light; a near Hollow takes its cut first; a near Hollow on a
  //    guttering lantern takes a double tithe.
  const ptx = Math.floor(s.player.x / TILE);
  const pty = Math.floor(s.player.y / TILE);
  if (tileAt(ptx, pty) === 'D') {
    const near = hollowIsNear(s.player.x, s.player.y, s.hollow.x, s.hollow.y);
    const arrivedGuttering = s.wick < GUTTER_WICK;
    const cut = near ? (arrivedGuttering ? 2 * TITHE_CUT : TITHE_CUT) : 0;
    s.tithe = cut > 0;
    s.titheCut = cut;
    s.wick = WICK_MAX - cut;
    s.state = 'open';
  }
  return s;
}
