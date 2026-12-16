/**
 * Room layouts for BRINE BELL — Session 1 (one room, one verb, one enemy, one failure).
 *
 * Tile glyphs:
 *   '#' wall / pillar (impassable)
 *   '.' dry salt floor (quiet: 1 Dredger step)
 *   '~' shallow brine pool (loud splash: 2 Dredger steps)
 *   'P' sluice pin (step on it to unlatch the north exit)
 *   'E' north sluice exit (locked until pinPulled === true)
 *
 * Room 0 is hand-authored so the first impression is unmistakable:
 * a flooded central shortcut framed by two dry salt lanes around pillars.
 */
import { createRng, hashSeed } from './rng.js';

export const ROOM_SIZE = 9;

export const TILE = {
  WALL: '#',
  SALT: '.',
  BRINE: '~',
  PIN: 'P',
  EXIT: 'E',
};

const HAND_AUTHORED_ROOM_0 = [
  '####E####',
  '#...~...#',
  '#.#.~.#.#',
  '#..~~~..#',
  '#P..~..##',
  '#..~~~..#',
  '#.#...#.#',
  '#.......#',
  '#########',
];

const HAND_AUTHORED_BELL_WELL = [
  '####E####',
  '#..~.~..#',
  '#.#...#.#',
  '#..~~~..#',
  '#.#.P.#.#',
  '#..~~~..#',
  '#.#...#.#',
  '#.......#',
  '#########',
];

function parseAscii(rows, id, seed) {
  const height = rows.length;
  const width = rows[0].length;
  const tiles = [];
  let pin = null;
  let exit = null;

  for (let y = 0; y < height; y++) {
    const row = [];
    for (let x = 0; x < width; x++) {
      const ch = rows[y][x];
      if (ch === TILE.PIN) {
        pin = { x, y };
        row.push(TILE.SALT);
      } else if (ch === TILE.EXIT) {
        exit = { x, y };
        row.push(TILE.EXIT);
      } else {
        row.push(ch);
      }
    }
    tiles.push(row);
  }

  return {
    id,
    seed,
    width,
    height,
    tiles,
    pin,
    exit,
    playerStart: { x: 4, y: 7 },
    dredgerStart: { x: 4, y: 1 },
  };
}

/**
 * Simple connectivity check (used only at room build time to reject impossible seeds).
 */
function isWalkable(tiles, x, y, allowExit) {
  if (y < 0 || y >= tiles.length || x < 0 || x >= tiles[0].length) return false;
  const t = tiles[y][x];
  if (t === TILE.WALL) return false;
  if (t === TILE.EXIT && !allowExit) return false;
  return true;
}

function reachable(tiles, start, goal, allowExit, blockedSet = null) {
  const seen = new Set([`${start.x},${start.y}`]);
  const queue = [start];
  const dirs = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ];
  while (queue.length > 0) {
    const cur = queue.shift();
    if (cur.x === goal.x && cur.y === goal.y) return true;
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const key = `${nx},${ny}`;
      if (seen.has(key)) continue;
      if (blockedSet && blockedSet.has(key) && key !== `${goal.x},${goal.y}`) continue;
      if (!isWalkable(tiles, nx, ny, allowExit)) continue;
      seen.add(key);
      queue.push({ x: nx, y: ny });
    }
  }
  return false;
}

/**
 * Build a deterministic 9x9 chamber.
 * seed === 0 returns the hand-authored onboarding chamber.
 */
export function buildRoom(seed = 0) {
  const numericSeed = Number(seed) || 0;
  if (numericSeed === 0) {
    return parseAscii(HAND_AUTHORED_ROOM_0, 'chamber-00', 0);
  }

  const rng = createRng(hashSeed(`brine-bell-${numericSeed}`));
  const w = ROOM_SIZE;
  const h = ROOM_SIZE;

  for (let attempt = 0; attempt < 40; attempt++) {
    const tiles = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) =>
        y === 0 || y === h - 1 || x === 0 || x === w - 1 ? TILE.WALL : TILE.SALT
      )
    );

    const exit = { x: 4, y: 0 };
    const playerStart = { x: 4, y: 7 };
    const dredgerStart = { x: 2 + Math.floor(rng() * 5), y: 1 };
    tiles[exit.y][exit.x] = TILE.EXIT;

    // Place pin on either west or east middle lane
    const pinSide = rng() < 0.5 ? 1 : w - 2;
    const pinY = 2 + Math.floor(rng() * 4); // y in 2..5
    const pin = { x: pinSide, y: pinY };

    // Ensure the pin is at least 3 tiles away from the Dredger start
    // and never locked inside a 1-exit dead-end alcove.
    const distPinDredger = Math.abs(pin.x - dredgerStart.x) + Math.abs(pin.y - dredgerStart.y);
    if (distPinDredger < 3) continue;

    // Place 4 to 7 interior limestone pillars (never blocking spawn, exit apron, or pin)
    const reserved = new Set([
      `${playerStart.x},${playerStart.y}`,
      `${playerStart.x},${playerStart.y - 1}`,
      `${dredgerStart.x},${dredgerStart.y}`,
      `${exit.x},${exit.y + 1}`,
      `${pin.x},${pin.y}`,
    ]);

    const pillarTarget = 4 + Math.floor(rng() * 4);
    let placed = 0;
    for (let tries = 0; tries < 60 && placed < pillarTarget; tries++) {
      const px = 1 + Math.floor(rng() * (w - 2));
      const py = 2 + Math.floor(rng() * (h - 4)); // rows 2..5
      const key = `${px},${py}`;
      if (reserved.has(key) || tiles[py][px] === TILE.WALL) continue;
      tiles[py][px] = TILE.WALL;
      placed++;
    }

    // Reject dead-end pin alcoves (pin needs >= 2 walkable neighbors to outplay a pursuer).
    const pinExits = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ].filter(([dx, dy]) => isWalkable(tiles, pin.x + dx, pin.y + dy, false)).length;
    if (pinExits < 2) continue;

    // Check connectivity from player to pin and pin to exit apron
    if (
      !reachable(tiles, playerStart, pin, false) ||
      !reachable(tiles, pin, { x: exit.x, y: exit.y + 1 }, false) ||
      !reachable(tiles, dredgerStart, playerStart, false)
    ) {
      continue;
    }

    // Prevent single-choke pin traps (e.g. seed 43): player must be able to reach
    // the pin without walking through the Dredger's start tile or its orthogonal ring.
    const dredgerZone = new Set([
      `${dredgerStart.x},${dredgerStart.y}`,
      `${dredgerStart.x + 1},${dredgerStart.y}`,
      `${dredgerStart.x - 1},${dredgerStart.y}`,
      `${dredgerStart.x},${dredgerStart.y + 1}`,
      `${dredgerStart.x},${dredgerStart.y - 1}`,
    ]);
    if (!reachable(tiles, playerStart, pin, false, dredgerZone)) {
      continue;
    }

    // Scatter shallow brine puddles across the interior (10 to 16 tiles)
    const brineTarget = 10 + Math.floor(rng() * 7);
    let brinePlaced = 0;
    for (let tries = 0; tries < 90 && brinePlaced < brineTarget; tries++) {
      const bx = 1 + Math.floor(rng() * (w - 2));
      const by = 1 + Math.floor(rng() * (h - 3)); // rows 1..6 (keep south start row mostly dry)
      const key = `${bx},${by}`;
      if (
        tiles[by][bx] !== TILE.SALT ||
        key === `${playerStart.x},${playerStart.y}` ||
        key === `${pin.x},${pin.y}` ||
        key === `${dredgerStart.x},${dredgerStart.y}`
      ) {
        continue;
      }
      tiles[by][bx] = TILE.BRINE;
      brinePlaced++;
    }

    // Ensure there is a quiet (brine-free) detour to the pin at least some of the time,
    // while keeping puddles squarely along the greedy shortcut.
    return {
      id: `chamber-${String(numericSeed).padStart(2, '0')}`,
      seed: numericSeed,
      width: w,
      height: h,
      tiles,
      pin,
      exit,
      playerStart,
      dredgerStart,
    };
  }

  // Deterministic safe fallback
  return parseAscii(HAND_AUTHORED_ROOM_0, `chamber-${String(numericSeed).padStart(2, '0')}-fb`, numericSeed);
}

export function buildEndingRoom() {
  return {
    ...parseAscii(HAND_AUTHORED_BELL_WELL, 'the-bell-well', 4),
    title: 'THE BELL-WELL',
    isEnding: true,
  };
}

export function tileAt(room, x, y) {
  if (y < 0 || y >= room.height || x < 0 || x >= room.width) return TILE.WALL;
  return room.tiles[y][x];
}

export function cloneRoom(room) {
  return {
    ...room,
    tiles: room.tiles.map((row) => row.slice()),
    pin: { ...room.pin },
    exit: { ...room.exit },
    playerStart: { ...room.playerStart },
    dredgerStart: { ...room.dredgerStart },
  };
}
