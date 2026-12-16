/**
 * Game state and rules. No DOM, no canvas, no globals — so it can be reasoned
 * about and tested. Rendering lives in main.js.
 *
 * Prototype scope (milestone M1 in docs/06-ROADMAP.md):
 *   explore -> find key -> find the 777 token -> REFRACTION (genre switch)
 *   -> survive the pulse -> exit opens -> finish.
 */

import { generateMaze, floorCells } from './maze.js';
import { makeRng, randomInt } from './rng.js';
import { distanceField, distAt, telegraph } from './edge-model.js';

export const MOVE_MS = 115; // player grid step duration
export const ENEMY_MS = 520; // one enemy decision + step
export const PULSE_MS = 12000; // how long the refracted phase lasts
export const IFRAMES_MS = 1100;

export const LORE = {
  vestibule:
    'The Bell says the archive is stable. The Bell says it every time I ask.',
  shard1:
    'Echo 03: a queue for a train that never arrived. Everyone is calm. Everyone is very calm.',
  shard2:
    'Echo 11: the archivist writes the same sentence four hundred times, then corrects one word.',
  shard3:
    'Echo 29: someone has scratched the number 777 into the inside of a door. The door is not in any plan.',
  token:
    'The token is warm. The district does not want to be a maze anymore.',
  refraction:
    'Refraction: a district may only be remembered in one medium at a time.',
  pulseSurvived:
    'Survived. The corridor returns, slightly rearranged, as if embarrassed.',
  win: 'Route restored. Somewhere far above, a moon declines to comment.',
  dead: 'The archive files you under "recurring".',
};

export function createGame({ seed = '777', cols = 21, rows = 15, enemies = 2 } = {}) {
  const rng = makeRng(seed);
  const maze = generateMaze(cols, rows, rng);
  const floors = floorCells(maze);

  // Start in the corner nearest the top-left; gives a readable first room.
  const start = floors.reduce(
    (best, c) => (c.x + c.y < best.x + best.y ? c : best),
    floors[0]
  );
  const fromStart = distanceField(maze, [start]);

  const used = new Set([`${start.x},${start.y}`]);

  const take = (minDist, prefer = 'any') => {
    const open = floors.filter(
      (c) => !used.has(`${c.x},${c.y}`) && distAt(maze, fromStart, c.x, c.y) >= minDist
    );
    const pool =
      prefer === 'far'
        ? open.sort(
            (a, b) =>
              distAt(maze, fromStart, b.x, b.y) - distAt(maze, fromStart, a.x, a.y)
          )
        : open;
    const pick = pool.length > 0 ? pool[Math.floor(rng() * Math.min(pool.length, 12))] : start;
    used.add(`${pick.x},${pick.y}`);
    return { x: pick.x, y: pick.y };
  };

  const exit = take(4, 'far');
  const token = take(5, 'far');
  const key = take(3);
  const shards = [take(2), take(3), take(4)].map((c, i) => ({ ...c, id: i + 1, taken: false }));

  const enemyList = [];
  for (let i = 0; i < enemies; i++) {
    const spot = take(6);
    enemyList.push({
      gx: spot.x,
      gy: spot.y,
      fx: spot.x,
      fy: spot.y,
      progress: 1,
      moves: [],
      glyph: i === 0 ? 'listener' : 'corrector',
    });
  }

  return {
    seed,
    maze,
    rng,
    mode: 'MAZE', // MAZE | PULSE | WON | LOST
    started: false,
    time: 0,
    turn: 0,
    enemies: enemyList,
    player: {
      gx: start.x,
      gy: start.y,
      fx: start.x,
      fy: start.y,
      progress: 1,
      hp: 3,
      maxHp: 3,
      iframes: 0,
      px: start.x + 0.5,
      py: start.y + 0.5,
    },
    key: { ...key, taken: false },
    token: { ...token, taken: false },
    exit: { ...exit, open: false },
    shards,
    shardsFound: 0,
    enemyClock: 0,
    pulse: { t: 0, orbs: [], spawnClock: 0 },
    message: 'Find the brass key. Everything else is optional.',
    messageClock: 4200,
    visited: markVisited(maze, start, new Uint8Array(maze.w * maze.h)),
    events: [],
  };
}

export function say(state, text, ms = 4200) {
  state.message = text;
  state.messageClock = ms;
}

function markVisited(maze, at, visited) {
  visited[at.y * maze.w + at.x] = 1;
  return visited;
}

function emit(state, type, detail) {
  state.events.push({ type, detail, t: state.time });
  if (state.events.length > 40) state.events.shift();
}

/** Player asks to step one tile. Ignored mid-step or when not exploring. */
export function tryMove(state, dx, dy) {
  if (state.mode !== 'MAZE') return false;
  const p = state.player;
  if (p.progress < 1) return false;

  const nx = p.gx + dx;
  const ny = p.gy + dy;
  if (!state.maze.isFloor(nx, ny)) return false;

  p.fx = p.gx;
  p.fy = p.gy;
  p.gx = nx;
  p.gy = ny;
  p.progress = 0;
  state.turn++;
  onPlayerStep(state, nx, ny);
  return true;
}

function onPlayerStep(state, x, y) {
  markVisited(state.maze, { x, y }, state.visited);

  if (!state.key.taken && state.key.x === x && state.key.y === y) {
    state.key.taken = true;
    say(state, 'Key recovered. The door remembers being a door.');
    emit(state, 'pickup', 'key');
  }

  if (!state.token.taken && state.token.x === x && state.token.y === y) {
    state.token.taken = true;
    startPulse(state);
    return;
  }

  for (const shard of state.shards) {
    if (!shard.taken && shard.x === x && shard.y === y) {
      shard.taken = true;
      state.shardsFound++;
      say(state, `Echo fragment ${state.shardsFound}/3 logged. Optional, and a little sad.`);
      emit(state, 'pickup', `shard${shard.id}`);
    }
  }

  if (state.exit.open && state.exit.x === x && state.exit.y === y) {
    state.mode = 'WON';
    say(state, LORE.win, 999999);
    emit(state, 'win', null);
  }
}

function startPulse(state) {
  state.mode = 'PULSE';
  state.pulse.t = PULSE_MS;
  state.pulse.orbs = [];
  state.pulse.spawnClock = 0;
  const p = state.player;
  p.px = p.gx + 0.5;
  p.py = p.gy + 0.5;
  p.iframes = 0;
  say(state, LORE.refraction + ' Do not be where they are.', 5200);
  emit(state, 'refraction', null);
}

function endPulse(state) {
  state.mode = 'MAZE';
  state.pulse.orbs = [];
  state.exit.open = true;
  state.player.gx = Math.floor(state.player.px);
  state.player.gy = Math.floor(state.player.py);
  state.player.fx = state.player.gx;
  state.player.fy = state.player.gy;
  state.player.progress = 1;
  say(state, LORE.pulseSurvived + ' The exit is open.', 5200);
  emit(state, 'pulse', 'survived');
}

function nearestFloor(maze, px, py) {
  const cx = Math.max(1, Math.min(maze.w - 2, Math.floor(px)));
  const cy = Math.max(1, Math.min(maze.h - 2, Math.floor(py)));
  if (maze.isFloor(cx, cy)) return { x: cx, y: cy };

  for (let r = 1; r < Math.max(maze.w, maze.h); r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (maze.isFloor(cx + dx, cy + dy)) return { x: cx + dx, y: cy + dy };
      }
    }
  }
  return { x: 1, y: 1 };
}

function damage(state, amount = 1) {
  const p = state.player;
  if (p.iframes > 0 || state.mode === 'WON' || state.mode === 'LOST') return;
  p.hp -= amount;
  p.iframes = IFRAMES_MS;
  emit(state, 'hurt', p.hp);
  if (p.hp <= 0) {
    p.hp = 0;
    state.mode = 'LOST';
    say(state, LORE.dead, 999999);
    emit(state, 'lose', null);
  } else {
    say(state, 'That was a memory. It took something.', 2200);
  }
}

/**
 * Advance the simulation. `dt` is milliseconds, already clamped by the caller.
 */
export function tick(state, dt) {
  if (state.mode === 'WON' || state.mode === 'LOST') {
    state.time += dt;
    return state;
  }

  state.time += dt;
  state.messageClock = Math.max(0, state.messageClock - dt);
  if (state.player.iframes > 0) state.player.iframes = Math.max(0, state.player.iframes - dt);

  if (state.mode === 'PULSE') {
    tickPulse(state, dt);
    return state;
  }

  // Grid movement tween.
  const p = state.player;
  if (p.progress < 1) {
    p.progress = Math.min(1, p.progress + dt / MOVE_MS);
    if (p.progress < 0.6) markVisited(state.maze, { x: p.gx, y: p.gy }, state.visited);
  }

  // Enemies decide on a fixed cadence, not every frame.
  state.enemyClock += dt;
  if (state.enemyClock >= ENEMY_MS) {
    state.enemyClock -= ENEMY_MS;
    stepEnemies(state);
  }

  for (const e of state.enemies) {
    if (e.progress < 1) e.progress = Math.min(1, e.progress + dt / ENEMY_MS);
  }

  return state;
}

function stepEnemies(state) {
  const p = state.player;
  const field = distanceField(state.maze, [{ x: p.gx, y: p.gy }]);

  for (const e of state.enemies) {
    // The telegraph is the model's real output, computed the same way as the move.
    e.moves = telegraph(
      state.maze,
      { x: e.gx, y: e.gy },
      field,
      { rng: state.rng, noise: 0.35 },
      2
    );

    const chosen = e.moves[0];
    if (!chosen) continue;

    if (chosen.stay) continue;

    e.fx = e.gx;
    e.fy = e.gy;
    e.gx = chosen.x;
    e.gy = chosen.y;
    e.progress = 0;

    if (e.gx === p.gx && e.gy === p.gy) {
      damage(state, 1);
      // Recoil so a cornered player is not deleted in 600ms.
      const away = distanceField(state.maze, [{ x: p.gx, y: p.gy }]);
      const back = [...floorCells(state.maze)]
        .filter((c) => {
          const d = distAt(state.maze, away, c.x, c.y);
          return d >= 4 && d <= 6;
        })
        .sort((a, b) => (a.x + a.y) - (b.x + b.y))[0];
      if (back) {
        e.gx = back.x;
        e.gy = back.y;
        e.fx = back.x;
        e.fy = back.y;
        e.progress = 1;
      }
    }
  }
}

function tickPulse(state, dt) {
  const p = state.player;
  state.pulse.t = Math.max(0, state.pulse.t - dt);
  state.pulse.spawnClock -= dt;

  // Spawn cadence tightens as the phase runs down.
  const elapsed = PULSE_MS - state.pulse.t;
  const every = Math.max(150, 430 - elapsed * 0.022);
  if (state.pulse.spawnClock <= 0 && state.pulse.orbs.length < 26) {
    state.pulse.spawnClock = every;
    spawnOrb(state);
  }

  // Free movement: this is the genre switch. Same avatar, different verbs.
  const speed = 5.2 / 1000; // tiles per ms
  const input = state.input || { x: 0, y: 0 };
  p.px += input.x * speed * dt;
  p.py += input.y * speed * dt;

  // Keep inside the walkable band; walls still exist in the refraction.
  const tx = Math.floor(p.px);
  const ty = Math.floor(p.py);
  if (!state.maze.isFloor(tx, ty)) {
    // Slide back toward the last legal tile centre.
    p.px += (tx + 0.5 - p.px) * 0.5;
    p.py += (ty + 0.5 - p.py) * 0.5;
    if (!state.maze.isFloor(Math.floor(p.px), Math.floor(p.py))) {
      p.px = Math.max(1, Math.min(state.maze.w - 2, p.px));
      p.py = Math.max(1, Math.min(state.maze.h - 2, p.py));
    }
  }

  for (const orb of state.pulse.orbs) {
    orb.x += orb.vx * dt * 0.001;
    orb.y += orb.vy * dt * 0.001;
  }

  for (const orb of state.pulse.orbs) {
    const dx = orb.x - p.px;
    const dy = orb.y - p.py;
    if (dx * dx + dy * dy < 0.16) {
      orb.dead = true;
      damage(state, 1);
    }
  }
  state.pulse.orbs = state.pulse.orbs.filter(
    (o) => !o.dead && o.x > -1 && o.y > -1 && o.x < state.maze.w + 1 && o.y < state.maze.h + 1
  );

  if (state.pulse.t <= 0) endPulse(state);
}

function spawnOrb(state) {
  const p = state.player;
  const edge = randomInt(state.rng, 4);
  const m = state.maze;
  let x = 0;
  let y = 0;
  if (edge === 0) {
    x = 1 + state.rng() * (m.w - 2);
    y = 1;
  } else if (edge === 1) {
    x = 1 + state.rng() * (m.w - 2);
    y = m.h - 2;
  } else if (edge === 2) {
    x = 1;
    y = 1 + state.rng() * (m.h - 2);
  } else {
    x = m.w - 2;
    y = 1 + state.rng() * (m.h - 2);
  }

  const dx = p.px - x;
  const dy = p.py - y;
  const len = Math.hypot(dx, dy) || 1;
  const speed = 2.1 + state.rng() * 0.9;
  state.pulse.orbs.push({
    x,
    y,
    vx: (dx / len) * speed,
    vy: (dy / len) * speed,
    dead: false,
  });
}

/** Visual position of the player, in tile units. */
export function playerVisual(state) {
  const p = state.player;
  if (state.mode === 'PULSE') return { x: p.px, y: p.py, px: true };
  const t = easeOutQuad(p.progress);
  return {
    x: p.fx + (p.gx - p.fx) * t + 0.5,
    y: p.fy + (p.gy - p.fy) * t + 0.5,
    px: false,
  };
}

export function enemyVisual(e) {
  const t = easeOutQuad(e.progress);
  return {
    x: e.fx + (e.gx - e.fx) * t + 0.5,
    y: e.fy + (e.gy - e.fy) * t + 0.5,
  };
}

export function easeOutQuad(t) {
  return t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) * (1 - t);
}

export function restart(seed) {
  return createGame({ seed });
}
