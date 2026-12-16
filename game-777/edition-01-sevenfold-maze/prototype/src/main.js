/**
 * Rendering, input, and the frame loop. Everything visual lives here so that
 * game.js stays pure logic (see tests/).
 */

import { createGame, tick, tryMove, playerVisual, enemyVisual } from './game.js';
import { hintStep } from './edge-model.js';
import {
  PALETTE,
  drawBlock,
  drawDiamond,
  drawRing,
  drawBrackets,
  text,
  heart,
} from './art.js';

const LOGICAL_W = 360;
const LOGICAL_H = 288;
const TILE = 16;
const OX = 12;
const OY = 32;
const LIGHT_RADIUS = 4.4;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const pad = document.getElementById('pad');

function seedFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('seed') || '777';
}

let state = createGame({ seed: seedFromUrl() });
let hintFlash = null;

/* ------------------------------------------------------------------ layout */

function resize() {
  const padVisible = window.getComputedStyle(pad).display !== 'none';
  const padH = padVisible ? 190 : 44;
  const availW = window.innerWidth - 20;
  const availH = window.innerHeight - padH - 70;
  const scale = Math.max(1, Math.min(availW / LOGICAL_W, availH / LOGICAL_H));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.style.width = `${Math.round(LOGICAL_W * scale)}px`;
  canvas.style.height = `${Math.round(LOGICAL_H * scale)}px`;
  canvas.width = Math.round(LOGICAL_W * scale * dpr);
  canvas.height = Math.round(LOGICAL_H * scale * dpr);

  // All drawing below is in logical 360x288 units.
  ctx.setTransform(canvas.width / LOGICAL_W, 0, 0, canvas.height / LOGICAL_H, 0, 0);
  ctx.imageSmoothingEnabled = false;
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);

/* ------------------------------------------------------------------- input */

const held = new Set();
let touchVector = null;
let dragOrigin = null;

const KEY_DIRS = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
};

function moveOrHint(dx, dy) {
  if (state.mode === 'MAZE') tryMove(state, dx, dy);
}

window.addEventListener('keydown', (e) => {
  if (KEY_DIRS[e.code]) {
    e.preventDefault();
    held.add(e.code);
    moveOrHint(...KEY_DIRS[e.code]);
    return;
  }
  if (e.code === 'KeyR') restart();
  if (e.code === 'KeyH') doHint();
});

window.addEventListener('keyup', (e) => {
  held.delete(e.code);
});

window.addEventListener('blur', () => held.clear());

function inputVector() {
  if (touchVector) return touchVector;
  let x = 0;
  let y = 0;
  if (held.has('ArrowLeft') || held.has('KeyA')) x -= 1;
  if (held.has('ArrowRight') || held.has('KeyD')) x += 1;
  if (held.has('ArrowUp') || held.has('KeyW')) y -= 1;
  if (held.has('ArrowDown') || held.has('KeyS')) y += 1;
  if (x === 0 && y === 0) return { x: 0, y: 0 };
  const len = Math.hypot(x, y);
  return { x: x / len, y: y / len };
}

/* Touch: swipe for the grid phase, virtual stick for the refracted phase. */
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  dragOrigin = { x: e.clientX, y: e.clientY };
  if (state.mode === 'PULSE') touchVector = { x: 0, y: 0 };
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragOrigin) return;

  if (state.mode === 'PULSE') {
    const dx = e.clientX - dragOrigin.x;
    const dy = e.clientY - dragOrigin.y;
    const dist = Math.hypot(dx, dy);
    const dead = 8;
    if (dist < dead) {
      touchVector = { x: 0, y: 0 };
      return;
    }
    const mag = Math.min(1, dist / 56);
    touchVector = { x: (dx / dist) * mag, y: (dy / dist) * mag };
    return;
  }

  const dx = e.clientX - dragOrigin.x;
  const dy = e.clientY - dragOrigin.y;
  if (Math.hypot(dx, dy) < 26) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    moveOrHint(dx > 0 ? 1 : -1, 0);
  } else {
    moveOrHint(0, dy > 0 ? 1 : -1);
  }
  dragOrigin = { x: e.clientX, y: e.clientY };
});

function endDrag() {
  dragOrigin = null;
  touchVector = null;
}

canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('pointerleave', endDrag);

/* DOM D-pad (mobile). Feeds the same `held` set as the keyboard. */
const DIR_CODES = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
for (const btn of pad.querySelectorAll('button[data-dir]')) {
  const code = DIR_CODES[btn.dataset.dir];
  const press = (ev) => {
    ev.preventDefault();
    held.add(code);
    if (state.mode === 'MAZE') moveOrHint(...KEY_DIRS[code]);
  };
  const release = (ev) => {
    ev.preventDefault();
    held.delete(code);
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('pointerleave', release);
}
document.getElementById('hint').addEventListener('click', (e) => {
  e.preventDefault();
  doHint();
});

/* ------------------------------------------------------------------ intent */

function doHint() {
  if (state.mode !== 'MAZE') return;
  const p = state.player;
  const target = !state.key.taken
    ? state.key
    : !state.token.taken
      ? state.token
      : state.exit;
  const step = hintStep(state.maze, { x: p.gx, y: p.gy }, { x: target.x, y: target.y });
  if (!step) return;
  hintFlash = { x: step.x, y: step.y, until: performance.now() + 1600 };
}

function restart() {
  state = createGame({ seed: seedFromUrl() });
  hintFlash = null;
  held.clear();
}

/* ------------------------------------------------------------------ render */

function tileX(x) {
  return OX + x * TILE;
}
function tileY(y) {
  return OY + y * TILE;
}

function lightAt(x, y) {
  const v = playerVisual(state);
  const d = Math.hypot(x + 0.5 - v.x, y + 0.5 - v.y);
  if (d <= LIGHT_RADIUS) return 2;
  return state.visited[y * state.maze.w + x] === 1 ? 1 : 0;
}

function render() {
  const m = state.maze;

  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // --- maze -------------------------------------------------------------
  for (let y = 0; y < m.h; y++) {
    for (let x = 0; x < m.w; x++) {
      const light = lightAt(x, y);
      const floor = m.isFloor(x, y);

      if (floor) {
        if (light === 0) continue;
        const body = light === 2 ? PALETTE.floorLit : PALETTE.floor;
        drawBlock(ctx, tileX(x), tileY(y), TILE, body, light === 2 ? '#3d3550' : null);
      } else {
        // Walls only surface where the player has been close enough to map them.
        const near = light >= 1 || lightAt(Math.min(x + 1, m.w - 1), y) === 2 || lightAt(Math.max(x - 1, 0), y) === 2 || lightAt(x, Math.min(y + 1, m.h - 1)) === 2 || lightAt(x, Math.max(y - 1, 0)) === 2;
        if (!near) continue;
        const body = light === 2 ? PALETTE.wallLit : PALETTE.wall;
        drawBlock(ctx, tileX(x), tileY(y), TILE, body, light === 2 ? '#3a3448' : null);
      }
    }
  }

  // --- items (only when in the light) -----------------------------------
  const lit = (x, y) => lightAt(x, y) === 2;

  if (!state.key.taken && lit(state.key.x, state.key.y)) {
    drawDiamond(ctx, tileX(state.key.x) + 8, tileY(state.key.y) + 8, 3, PALETTE.brass);
  }

  for (const s of state.shards) {
    if (!s.taken && lit(s.x, s.y)) {
      drawRing(ctx, tileX(s.x) + 8, tileY(s.y) + 8, 3, PALETTE.echo, 1);
    }
  }

  if (!state.token.taken && lit(state.token.x, state.token.y)) {
    const cx = tileX(state.token.x) + 8;
    const cy = tileY(state.token.y) + 8;
    const pulse = 2 + Math.sin(performance.now() / 220) * 1.2;
    drawRing(ctx, cx, cy, 5 + pulse, PALETTE.brass, 1);
    drawDiamond(ctx, cx, cy, 3, PALETTE.brass);
  }

  // --- exit -------------------------------------------------------------
  const ex = tileX(state.exit.x);
  const ey = tileY(state.exit.y);
  if (state.exit.open) {
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(ex + 2, ey + 1, TILE - 4, TILE - 2);
    ctx.fillStyle = PALETTE.ink;
    ctx.fillRect(ex + 5, ey + 4, TILE - 10, TILE - 5);
    text(ctx, 'EXIT', ex + 8, ey - 9, { size: 6, color: PALETTE.brass, align: 'center' });
  } else if (lightAt(state.exit.x, state.exit.y) >= 1) {
    ctx.strokeStyle = PALETTE.dim;
    ctx.lineWidth = 1;
    ctx.strokeRect(ex + 3.5, ey + 2.5, TILE - 7, TILE - 4);
  }

  // --- enemies + telegraph ---------------------------------------------
  if (state.mode === 'MAZE') {
    for (const e of state.enemies) {
      const visible = lightAt(e.gx, e.gy) >= 1;
      if (!visible) continue;

      for (const mv of e.moves || []) {
        if (mv.stay) continue;
        drawBrackets(
          ctx,
          tileX(mv.x) + 8,
          tileY(mv.y) + 8,
          12,
          'rgba(87, 200, 200, 0.55)'
        );
      }

      const v = enemyVisual(e);
      drawDiamond(ctx, OX + v.x * TILE, OY + v.y * TILE, 4, PALETTE.ember);
    }
  }

  // --- player -----------------------------------------------------------
  const pv = playerVisual(state);
  const pcx = OX + pv.x * TILE;
  const pcy = OY + pv.y * TILE;
  const blinking = state.player.iframes > 0 && Math.floor(performance.now() / 90) % 2 === 0;

  if (!blinking) {
    if (state.mode === 'PULSE') {
      drawRing(ctx, pcx, pcy, 4, PALETTE.bone, 2);
      drawDiamond(ctx, pcx, pcy, 2, PALETTE.echo);
    } else {
      ctx.fillStyle = PALETTE.bone;
      ctx.fillRect(pcx - 4, pcy - 4, 8, 8);
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(pcx - 4, pcy - 4, 8, 1);
      ctx.fillRect(pcx - 4, pcy - 4, 1, 8);
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(pcx - 1, pcy, 1, 2);
      ctx.fillRect(pcx + 2, pcy, 1, 2);
    }
  }

  // --- refraction hazards ----------------------------------------------
  if (state.mode === 'PULSE') {
    for (const orb of state.pulse.orbs) {
      const ox = OX + orb.x * TILE;
      const oy = OY + orb.y * TILE;
      drawRing(ctx, ox, oy, 4, 'rgba(87, 200, 200, 0.35)', 1);
      drawDiamond(ctx, ox, oy, 2, PALETTE.echo);
    }
  }

  // --- hint flash -------------------------------------------------------
  if (hintFlash && hintFlash.until > performance.now()) {
    const hx = tileX(hintFlash.x);
    const hy = tileY(hintFlash.y);
    ctx.strokeStyle = PALETTE.echo;
    ctx.lineWidth = 1;
    ctx.strokeRect(hx + 1.5, hy + 1.5, TILE - 3, TILE - 3);
  }

  drawHud();
  drawFooter();
  drawOverlay();
}

function drawHud() {
  ctx.fillStyle = PALETTE.void;
  ctx.fillRect(0, 0, LOGICAL_W, 26);

  for (let i = 0; i < state.player.maxHp; i++) {
    heart(ctx, 12 + i * 12, 8, i < state.player.hp);
  }

  // Key slot.
  const kx = 54;
  const ky = 12;
  if (state.key.taken) {
    drawDiamond(ctx, kx, ky, 3, PALETTE.brass);
  } else {
    drawRing(ctx, kx, ky, 3, PALETTE.dim, 1);
  }

  text(ctx, `ECHO ${state.shardsFound}/3`, 68, 8, { size: 8, color: PALETTE.echo });

  const label =
    state.mode === 'PULSE'
      ? `PULSE ${(state.pulse.t / 1000).toFixed(1)}s`
      : state.mode === 'WON'
        ? 'ROUTE RESTORED'
        : state.mode === 'LOST'
          ? 'FILED'
          : 'DISTRICT 777';
  text(ctx, label, LOGICAL_W - 12, 8, {
    size: 8,
    color: state.mode === 'PULSE' ? PALETTE.echo : PALETTE.brass,
    align: 'right',
  });

  text(ctx, `seed ${state.seed}`, LOGICAL_W - 12, 18, {
    size: 6,
    color: PALETTE.dim,
    align: 'right',
  });
}

function drawFooter() {
  if (state.messageClock <= 0) return;
  const alpha = Math.min(1, state.messageClock / 500);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PALETTE.void;
  ctx.fillRect(0, LOGICAL_H - 20, LOGICAL_W, 20);
  text(ctx, state.message, LOGICAL_W / 2, LOGICAL_H - 14, {
    size: 7,
    color: PALETTE.bone,
    align: 'center',
  });
  ctx.restore();
}

function drawOverlay() {
  if (state.mode !== 'WON' && state.mode !== 'LOST') return;
  ctx.fillStyle = 'rgba(8, 7, 12, 0.86)';
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  const won = state.mode === 'WON';
  text(ctx, won ? 'ROUTE RESTORED' : 'THE ARCHIVE FILES YOU', LOGICAL_W / 2, 108, {
    size: 14,
    color: won ? PALETTE.brass : PALETTE.ember,
    align: 'center',
  });
  text(
    ctx,
    won ? 'You finished without paying anything. As intended.' : 'You were a recurring entry.',
    LOGICAL_W / 2,
    132,
    { size: 7, color: PALETTE.bone, align: 'center' }
  );
  text(ctx, `echoes ${state.shardsFound}/3`, LOGICAL_W / 2, 148, {
    size: 7,
    color: PALETTE.echo,
    align: 'center',
  });
  text(ctx, 'PRESS R TO BEGIN AGAIN', LOGICAL_W / 2, 186, {
    size: 8,
    color: PALETTE.dim,
    align: 'center',
  });
}

/* -------------------------------------------------------------------- loop */

let last = performance.now();

function frame(now) {
  let dt = now - last;
  last = now;
  // Clamp: tab-switch returns a huge delta and would teleport enemies.
  dt = Math.min(dt, 48);

  state.input = inputVector();
  tick(state, dt);
  render();

  window.__game777 = state; // debugging hook, harmless in production
  requestAnimationFrame(frame);
}

resize();
requestAnimationFrame(frame);
