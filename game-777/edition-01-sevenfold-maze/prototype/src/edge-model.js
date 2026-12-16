/**
 * The "edge model".
 *
 * A deliberately tiny decision model: a breadth-first distance field plus a
 * one-ply utility score over the handful of adjacent tiles. No ML, no network,
 * no dependency, sub-millisecond on a phone.
 *
 * This is the whole trick behind the game's enemies feeling fair: the model
 * scores a *small* set of options and exposes its ranking, so the game can show
 * the player what the enemy is about to do. The telegraph is not an artist's
 * guess at the AI's intent — it is the AI's actual output. The AI cannot cheat
 * because it has nothing to hide behind.
 *
 * See docs/03-SYSTEMS-AI.md for why this replaces an LLM in the core loop.
 */

export const UNREACHABLE = -1;

/**
 * Multi-source BFS. Returns an Int32Array of step-distances from the nearest
 * source, or UNREACHABLE for cells with no path.
 */
export function distanceField(maze, sources) {
  const { w, h } = maze;
  const dist = new Int32Array(w * h).fill(UNREACHABLE);
  const queue = [];

  for (const src of sources) {
    if (!maze.isFloor(src.x, src.y)) continue;
    const i = src.y * w + src.x;
    if (dist[i] !== UNREACHABLE) continue;
    dist[i] = 0;
    queue.push(src);
  }

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const d = dist[cur.y * w + cur.x];
    const next = [
      { x: cur.x + 1, y: cur.y },
      { x: cur.x - 1, y: cur.y },
      { x: cur.x, y: cur.y + 1 },
      { x: cur.x, y: cur.y - 1 },
    ];
    for (const n of next) {
      if (!maze.isFloor(n.x, n.y)) continue;
      const ni = n.y * w + n.x;
      if (dist[ni] !== UNREACHABLE) continue;
      dist[ni] = d + 1;
      queue.push(n);
    }
  }

  return dist;
}

export function distAt(maze, field, x, y) {
  if (x < 0 || y < 0 || x >= maze.w || y >= maze.h) return UNREACHABLE;
  return field[y * maze.w + x];
}

/**
 * Rank the entity's legal moves (including standing still) by utility.
 *
 * @param {object} maze
 * @param {{x:number,y:number}} pos
 * @param {Int32Array} field  distance-to-goal field
 * @param {{rng?:()=>number, noise?:number, stayPenalty?:number, threat?:Int32Array, threatWeight?:number}} [opts]
 * @returns {Array<{x:number,y:number,score:number,dist:number,stay:boolean}>} best first
 */
export function scoreMoves(maze, pos, field, opts = {}) {
  const {
    rng = null,
    noise = 0,
    stayPenalty = 0.5,
    threat = null,
    threatWeight = 0.6,
  } = opts;

  const cands = [];

  const consider = (x, y, stay) => {
    const d = distAt(maze, field, x, y);
    if (!stay && d === UNREACHABLE) return;
    let score = 0;

    if (d === UNREACHABLE) {
      // Goal unreachable from here: wandering is better than freezing.
      score = -50;
    } else {
      score = -d;
    }

    if (threat) {
      const t = distAt(maze, threat, x, y);
      if (t !== UNREACHABLE) score += threatWeight * Math.min(t, 6);
    }

    if (stay) score -= stayPenalty;
    if (noise > 0 && rng) score += (rng() - 0.5) * 2 * noise;

    cands.push({ x, y, score, dist: d, stay });
  };

  consider(pos.x, pos.y, true);
  for (const n of [
    { x: pos.x + 1, y: pos.y },
    { x: pos.x - 1, y: pos.y },
    { x: pos.x, y: pos.y + 1 },
    { x: pos.x, y: pos.y - 1 },
  ]) {
    if (maze.isFloor(n.x, n.y)) consider(n.x, n.y, false);
  }

  // Stable tie-break so equal scores never flicker frame to frame.
  cands.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.stay !== b.stay) return a.stay ? 1 : -1;
    if (a.y !== b.y) return a.y - b.y;
    return a.x - b.x;
  });

  return cands;
}

/** Best single move, or null when the entity is fully boxed in. */
export function bestMove(maze, pos, field, opts) {
  const ranked = scoreMoves(maze, pos, field, opts);
  return ranked.length > 0 ? ranked[0] : null;
}

/**
 * The top `count` moves, for drawing an enemy's telegraph.
 * Includes the stand-still option, because "it is waiting" is information.
 */
export function telegraph(maze, pos, field, opts = {}, count = 2) {
  return scoreMoves(maze, pos, field, opts).slice(0, count);
}

/** Next step from `from` toward `to` along the shortest path, for hints. */
export function hintStep(maze, from, to) {
  const field = distanceField(maze, [to]);
  const ranked = scoreMoves(maze, from, field, { stayPenalty: 999 });
  const move = ranked.find((c) => !c.stay);
  return move ? { x: move.x, y: move.y } : null;
}
