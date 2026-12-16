/**
 * Maze generation.
 *
 * Deterministic recursive-backtracker carve on an odd-sized grid, then a bounded
 * number of wall knock-throughs to create loops. Loops matter: a perfect maze
 * has exactly one path between any two cells, which makes chases trivial and
 * dead-ends fatal. A few loops turn navigation into a real decision.
 *
 * Grid convention: 1 = floor, 0 = wall. Borders are always wall.
 */

/** Coordinates of the walkable orthogonal neighbours of (x, y). */
export function neighbors(maze, x, y) {
  const out = [];
  if (isFloor(maze, x + 1, y)) out.push({ x: x + 1, y });
  if (isFloor(maze, x - 1, y)) out.push({ x: x - 1, y });
  if (isFloor(maze, x, y + 1)) out.push({ x, y: y + 1 });
  if (isFloor(maze, x, y - 1)) out.push({ x, y: y - 1 });
  return out;
}

export function isFloor(maze, x, y) {
  if (x < 0 || y < 0 || x >= maze.w || y >= maze.h) return false;
  return maze.cells[y * maze.w + x] === 1;
}

export function index(maze, x, y) {
  return y * maze.w + x;
}

/**
 * @param {number} width  requested cells per row (forced odd, min 5)
 * @param {number} height requested cells per column (forced odd, min 5)
 * @param {() => number} rng a makeRng() generator
 * @param {{loops?: number}} [opts] extra openings to punch (default ~4% of cells)
 */
export function generateMaze(width, height, rng, opts = {}) {
  const w = Math.max(5, width % 2 === 0 ? width - 1 : width);
  const h = Math.max(5, height % 2 === 0 ? height - 1 : height);
  const cells = new Uint8Array(w * h); // 0 = wall

  const maze = {
    w,
    h,
    cells,
    /** true when (x,y) is inside the grid and carved */
    isFloor(x, y) {
      return isFloor(maze, x, y);
    },
  };

  // Iterative depth-first carve, stepping 2 cells at a time.
  const startX = 1;
  const startY = 1;
  cells[startY * w + startX] = 1;
  const stack = [{ x: startX, y: startY }];

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const candidates = [];

    // Candidate carve directions: target must be an uncarved odd cell in bounds.
    if (cur.x + 2 <= w - 2 && cells[cur.y * w + (cur.x + 2)] === 0) {
      candidates.push({ x: cur.x + 2, y: cur.y, wx: cur.x + 1, wy: cur.y });
    }
    if (cur.x - 2 >= 1 && cells[cur.y * w + (cur.x - 2)] === 0) {
      candidates.push({ x: cur.x - 2, y: cur.y, wx: cur.x - 1, wy: cur.y });
    }
    if (cur.y + 2 <= h - 2 && cells[(cur.y + 2) * w + cur.x] === 0) {
      candidates.push({ x: cur.x, y: cur.y + 2, wx: cur.x, wy: cur.y + 1 });
    }
    if (cur.y - 2 >= 1 && cells[(cur.y - 2) * w + cur.x] === 0) {
      candidates.push({ x: cur.x, y: cur.y - 2, wx: cur.x, wy: cur.y - 1 });
    }

    if (candidates.length === 0) {
      stack.pop();
      continue;
    }

    const choice = candidates[Math.floor(rng() * candidates.length)];
    cells[choice.wy * w + choice.wx] = 1;
    cells[choice.y * w + choice.x] = 1;
    stack.push({ x: choice.x, y: choice.y });
  }

  // Punch loops: pick interior walls that separate two floors.
  const loopCount =
    opts.loops ?? Math.max(1, Math.floor((w * h) * 0.02));
  let punched = 0;
  let guard = 0;
  while (punched < loopCount && guard < loopCount * 40) {
    guard++;
    const x = 1 + Math.floor(rng() * (w - 2));
    const y = 1 + Math.floor(rng() * (h - 2));
    if (cells[y * w + x] !== 0) continue;

    const horiz =
      isFloorRaw(cells, w, x - 1, y) && isFloorRaw(cells, w, x + 1, y);
    const vert =
      isFloorRaw(cells, w, x, y - 1) && isFloorRaw(cells, w, x, y + 1);
    if (horiz || vert) {
      cells[y * w + x] = 1;
      punched++;
    }
  }

  return maze;
}

function isFloorRaw(cells, w, x, y) {
  if (x < 0 || y < 0) return false;
  return cells[y * w + x] === 1;
}

/** All floor cells, in row-major order. */
export function floorCells(maze) {
  const out = [];
  for (let y = 1; y < maze.h - 1; y++) {
    for (let x = 1; x < maze.w - 1; x++) {
      if (isFloor(maze, x, y)) out.push({ x, y });
    }
  }
  return out;
}
