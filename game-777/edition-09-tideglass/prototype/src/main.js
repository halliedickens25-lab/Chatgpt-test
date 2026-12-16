import { createGame, stepPlayer, legalMoves, TILE } from './game.js';
import { drawTile, drawKeeper, drawEel, PALETTE } from './art.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const hudSteps = document.getElementById('hud-steps');
const hudPool = document.getElementById('hud-pool');
const statusEl = document.getElementById('status');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayBody = document.getElementById('overlay-body');
const overlayBtn = document.getElementById('overlay-btn');
const dpad = document.getElementById('dpad');

let state = createGame(0);
let best = null;
try {
  const raw = localStorage.getItem('tideglass-best');
  if (raw) best = JSON.parse(raw);
} catch { best = null; }

function saveBest() {
  try {
    localStorage.setItem('tideglass-best', JSON.stringify(best));
  } catch { /* private mode: ignore */ }
}

function eelFacing() {
  // Cosmetic only: compare eel to previous patrol cell.
  const patrol = state.room.patrol;
  const prev = patrol[(state.eel.patrolIndex - 1 + patrol.length) % patrol.length];
  if (state.eel.x < prev.x) return 'left';
  if (state.eel.x > prev.x) return 'right';
  return 'right';
}

function render() {
  const { width, height } = state.room;
  const cell = Math.floor(Math.min(canvas.width / width, canvas.height / height));
  const ox = Math.floor((canvas.width - cell * width) / 2);
  const oy = Math.floor((canvas.height - cell * height) / 2);

  ctx.fillStyle = PALETTE.abyss;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      drawTile(ctx, state.room.tiles[y][x], ox + x * cell, oy + y * cell, cell);
    }
  }

  drawEel(ctx, ox + state.eel.x * cell, oy + state.eel.y * cell, cell, eelFacing());
  drawKeeper(ctx, ox + state.player.x * cell, oy + state.player.y * cell, cell);

  hudSteps.textContent = `STEPS ${state.steps}`;
  hudPool.textContent = `POOL 00`;
  statusEl.textContent =
    state.status === 'playing'
      ? (state.lastEvent.message ?? '')
      : state.status === 'cleared'
        ? 'Cleared.'
        : 'Swept.';

  if (state.status === 'playing') {
    overlay.hidden = true;
  } else {
    overlay.hidden = false;
    if (state.status === 'swept') {
      overlayTitle.textContent = 'SWEPT';
      overlayBody.textContent = `The Glass Eel has you in ${state.steps} steps. Tap to wade again.`;
      overlayBtn.textContent = 'WADE AGAIN';
    } else {
      overlayTitle.textContent = 'CLEARED';
      overlayBody.textContent = `Through the tide-gate in ${state.steps} steps. Pool 00 holds — more pools later.`;
      overlayBtn.textContent = 'WADE AGAIN';
      if (!best || state.steps < best.steps) {
        best = { steps: state.steps };
        saveBest();
      }
    }
  }
}

function doStep(dir) {
  const res = stepPlayer(state, dir);
  state = res.state;
  render();
}

function retry() {
  state = createGame(0);
  render();
}

// Keyboard (second). Touch is primary.
window.addEventListener('keydown', (e) => {
  const map = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right',
    W: 'up', S: 'down', A: 'left', D: 'right',
  };
  if (map[e.key]) {
    e.preventDefault();
    if (state.status === 'playing') doStep(map[e.key]);
  } else if (e.key === 'r' || e.key === 'R') {
    retry();
  } else if ((e.key === 'Enter' || e.key === ' ') && state.status !== 'playing') {
    e.preventDefault();
    retry();
  }
});

// Touch: swipe anywhere on canvas, or tap relative to keeper, or D-pad.
let touchStart = null;
canvas.addEventListener('touchstart', (e) => {
  const t = e.changedTouches[0];
  touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });

canvas.addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  touchStart = null;
  if (state.status !== 'playing') return;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);
  if (Math.max(adx, ady) < 18) return; // tap, not swipe: ignore (D-pad covers taps)
  if (adx > ady) doStep(dx > 0 ? 'right' : 'left');
  else doStep(dy > 0 ? 'down' : 'up');
}, { passive: true });

canvas.addEventListener('click', (e) => {
  if (state.status !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  const cx = (e.clientX - rect.left) * (canvas.width / rect.width);
  const cy = (e.clientY - rect.top) * (canvas.height / rect.height);
  const { width, height } = state.room;
  const cell = Math.floor(Math.min(canvas.width / width, canvas.height / height));
  const ox = Math.floor((canvas.width - cell * width) / 2);
  const oy = Math.floor((canvas.height - cell * height) / 2);
  const px = ox + state.player.x * cell + cell / 2;
  const py = oy + state.player.y * cell + cell / 2;
  const dx = cx - px;
  const dy = cy - py;
  if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
  if (Math.abs(dx) > Math.abs(dy)) doStep(dx > 0 ? 'right' : 'left');
  else doStep(dy > 0 ? 'down' : 'up');
});

dpad.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-dir]');
  if (!btn) return;
  if (state.status !== 'playing') return;
  doStep(btn.dataset.dir);
});

overlayBtn.addEventListener('click', retry);
overlay.addEventListener('click', (e) => {
  if (e.target === overlay) retry();
});

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(270, Math.floor(rect.width * dpr));
  canvas.height = Math.max(330, Math.floor(rect.height * dpr));
  render();
}

window.addEventListener('resize', fitCanvas);
fitCanvas();
render();

// Expose for tests / debugging (no DOM in game.js).
window.__tideglass = { get state() { return state; }, legalMoves: () => legalMoves(state) };
