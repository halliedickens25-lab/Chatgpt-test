// ASHBELL — edition 05 — canvas shell around src/game.js.
// Touch first: drag anywhere to walk (one thumb). Keyboard second.
import {
  createGame,
  start,
  step,
  TILE,
  COLS,
  ROWS,
  MAP,
  WICK_MAX,
} from './game.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const W = COLS * TILE; // 240
const H = ROWS * TILE; // 144

// Restrained palette: 11 values, flat, no fake depth.
const P = {
  floor: '#1a1a26',
  floorDot: '#22222f',
  wall: '#332f47',
  wallTop: '#484263',
  door: '#e8b34c',
  doorDark: '#a97b2c',
  flesh: '#f2d8a8',
  lantern: '#ffdf9e',
  hollow: '#111019',
  eye: '#c22f44',
  text: '#e8e2d4',
};

const game = createGame();

// --- input: one thumb (pointer drag = virtual stick), then keyboard ---
const stick = { active: false, id: -1, ox: 0, oy: 0, x: 0, y: 0 };
const keys = new Set();

function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  if (game.state !== 'play') {
    start(game);
    return;
  }
  const p = toLogical(e);
  stick.active = true;
  stick.id = e.pointerId;
  stick.ox = p.x;
  stick.oy = p.y;
  stick.x = p.x;
  stick.y = p.y;
});
canvas.addEventListener('pointermove', (e) => {
  if (!stick.active || e.pointerId !== stick.id) return;
  const p = toLogical(e);
  stick.x = p.x;
  stick.y = p.y;
});
function endStick(e) {
  if (e.pointerId === stick.id) stick.active = false;
}
canvas.addEventListener('pointerup', endStick);
canvas.addEventListener('pointercancel', endStick);

addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
    e.preventDefault();
  }
  if (game.state !== 'play' && (e.key === ' ' || e.key === 'Enter')) {
    start(game);
    return;
  }
  keys.add(e.key);
});
addEventListener('keyup', (e) => keys.delete(e.key));

function readInput() {
  let dx = 0;
  let dy = 0;
  if (keys.has('ArrowLeft') || keys.has('a')) dx -= 1;
  if (keys.has('ArrowRight') || keys.has('d')) dx += 1;
  if (keys.has('ArrowUp') || keys.has('w')) dy -= 1;
  if (keys.has('ArrowDown') || keys.has('s')) dy += 1;
  if (stick.active) {
    const kx = (stick.x - stick.ox) / 28;
    const ky = (stick.y - stick.oy) / 28;
    const m = Math.hypot(kx, ky);
    if (m > 0.15) {
      const s = m > 1 ? 1 / m : 1;
      dx = kx * s;
      dy = ky * s;
    }
  }
  return { dx, dy };
}

// --- render: flat pixel art, readable at phone size ---
function render() {
  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const ch = MAP[ty][tx];
      const x = tx * TILE;
      const y = ty * TILE;
      if (ch === '#') {
        ctx.fillStyle = P.wall;
        ctx.fillRect(x, y, TILE, TILE);
        ctx.fillStyle = P.wallTop;
        ctx.fillRect(x, y, TILE, 2);
      } else {
        ctx.fillStyle = P.floor;
        ctx.fillRect(x, y, TILE, TILE);
        if ((tx * 7 + ty * 13) % 5 === 0) {
          ctx.fillStyle = P.floorDot;
          ctx.fillRect(x + 3, y + 3, 2, 2);
        }
        if (ch === 'D') {
          ctx.fillStyle = P.door;
          ctx.fillRect(x + 2, y + 1, 12, 15);
          ctx.fillStyle = P.doorDark;
          ctx.fillRect(x + 6, y + 8, 4, 7);
        }
      }
    }
  }

  // Lantern pool (flat 2D light under the sprites). The pool shrinks with
  // the wick — the clock is legible without reading anything.
  const px = game.player.x;
  const py = game.player.y;
  const r = 24 + 28 * Math.max(0, game.wick / WICK_MAX);
  const g = ctx.createRadialGradient(px, py, 4, px, py, r);
  g.addColorStop(0, 'rgba(255, 223, 158, 0.20)');
  g.addColorStop(1, 'rgba(255, 223, 158, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(px - r, py - r, r * 2, r * 2);

  // Player: lantern-bearer.
  const bx = Math.round(px) - 3;
  const by = Math.round(py) - 4;
  ctx.fillStyle = P.flesh;
  ctx.fillRect(bx, by, 6, 8);
  ctx.fillStyle = P.lantern;
  ctx.fillRect(bx + 5, by + 3, 2, 2);

  // Enemy: the Hollow. When it hunts (THE GUTTERING) it wears a red edge —
  // it is not a body, and the walls mean nothing to it.
  const hx = Math.round(game.hollow.x) - 4;
  const hy = Math.round(game.hollow.y) - 5;
  if (game.hunting) {
    ctx.fillStyle = P.eye;
    ctx.fillRect(hx - 1, hy - 1, 10, 12);
  }
  ctx.fillStyle = P.hollow;
  ctx.fillRect(hx, hy, 8, 10);
  ctx.fillStyle = P.eye;
  ctx.fillRect(hx + 1, hy + 2, 2, 2);
  ctx.fillRect(hx + 5, hy + 2, 2, 2);

  // Wick meter (the clock) and vault counter.
  ctx.fillStyle = 'rgba(232, 226, 212, 0.18)';
  ctx.fillRect(4, 4, 44, 4);
  ctx.fillStyle = game.wick / WICK_MAX < 0.25 ? P.eye : P.lantern;
  ctx.fillRect(4, 4, Math.round((44 * Math.max(0, game.wick)) / WICK_MAX), 4);
  ctx.fillStyle = P.text;
  ctx.font = '8px monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText(`vault ${game.depth + 1}`, W - 4, 3);

  // Virtual stick indicator.
  if (stick.active) {
    ctx.fillStyle = 'rgba(232, 226, 212, 0.22)';
    ctx.beginPath();
    ctx.arc(stick.ox, stick.oy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(stick.x, stick.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // State overlay.
  if (game.state !== 'play') {
    ctx.fillStyle = 'rgba(7, 7, 12, 0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = P.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines =
      game.state === 'title'
        ? [
            'ASHBELL',
            'drag to walk · walking burns wick',
            'reach the door before the light dies',
            'tap to begin',
          ]
        : game.state === 'taken'
          ? [
              'TAKEN',
              game.lastCause === 'dark' ? 'the light went out' : 'the Hollow has you',
              `vault ${game.depth + 1} — tap to try again`,
            ]
          : [
              'THE DOOR OPENS',
              game.tithe ? 'the Hollow took its tithe' : 'the payout is yours',
              `vault ${game.depth + 1} cleared`,
              'tap to descend',
            ];
    const y0 = H / 2 - (lines.length - 1) * 8;
    lines.forEach((line, i) => {
      ctx.font = i === 0 ? 'bold 11px monospace' : '9px monospace';
      ctx.fillText(line, W / 2, y0 + i * 16);
    });
  }
}

// --- loop ---
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  step(game, dt, readInput());
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
