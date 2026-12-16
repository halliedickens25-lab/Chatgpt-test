/**
 * Browser harness for BRINE BELL (Session 1).
 * Touch-first (swipe or tap tile direction or thumb D-pad), keyboard secondary.
 * Zero network calls, zero audio required, zero dependencies.
 */
import { createGame, stepPlayer, previewDredgerIntent } from './game.js';
import { renderGame, TILE_PX } from './art.js';
import { ROOM_SIZE } from './room.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const roomBadge = document.getElementById('hud-room');
const stepBadge = document.getElementById('hud-steps');
const splashBadge = document.getElementById('hud-splashes');
const pinBadge = document.getElementById('hud-pin');
const statusLine = document.getElementById('status-line');
const overlay = document.getElementById('end-overlay');
const overlayTitle = document.getElementById('end-title');
const overlayMeta = document.getElementById('end-meta');
const primaryBtn = document.getElementById('end-primary');
const retryBtn = document.getElementById('end-retry');
const resetTopBtn = document.getElementById('btn-reset');
const nextTopBtn = document.getElementById('btn-next');

canvas.width = ROOM_SIZE * TILE_PX;
canvas.height = ROOM_SIZE * TILE_PX;

let seed = 0;
let state = createGame(seed);
let tick = 0;
let rippleAge = 99;
let pointerStart = null;

function syncHud() {
  roomBadge.textContent = seed === 0 ? '00' : String(seed).padStart(2, '0');
  stepBadge.textContent = String(state.steps);
  splashBadge.textContent = String(state.splashes);
  pinBadge.textContent = state.pinPulled ? 'OPEN' : 'LOCKED';
  pinBadge.classList.toggle('is-open', state.pinPulled);

  if (state.status === 'cleared') {
    statusLine.textContent = 'SLUICE CLEARED';
    overlayTitle.textContent = 'CLEARED';
    overlayMeta.textContent = `${state.steps} steps · ${state.splashes} splash`;
    primaryBtn.textContent = 'NEXT CHAMBER';
    overlay.hidden = false;
  } else if (state.status === 'caught') {
    statusLine.textContent = 'DREDGER CAUGHT YOU';
    overlayTitle.textContent = 'CAUGHT';
    overlayMeta.textContent = `${state.steps} steps · ${state.splashes} splash`;
    primaryBtn.textContent = 'RETRY';
    overlay.hidden = false;
  } else {
    overlay.hidden = true;
    if (state.lastEvent.splashed) {
      statusLine.textContent = 'SPLASH! DREDGER x2';
    } else if (state.lastEvent.pulledPin) {
      statusLine.textContent = 'PIN PULLED — NORTH OPEN';
    } else if (state.lastEvent.snagged) {
      statusLine.textContent = 'SNAGGED ON PILLAR';
    } else if (state.steps === 0) {
      statusLine.textContent = '2 SALT = 1 · BRINE = 2';
    } else if (state.echo === 1) {
      statusLine.textContent = 'HEARING YOU — NEXT STEP';
    } else {
      statusLine.textContent = state.pinPulled ? 'EXIT NORTH' : 'TAKE PIN';
    }
  }
}

function handleMove(dir) {
  if (state.status !== 'playing') return;
  const result = stepPlayer(state, dir);
  if (!result.accepted) return;
  state = result.state;
  if (state.lastEvent.rippleAt) {
    rippleAge = 0;
  }
  syncHud();
}

function loadRoom(nextSeed) {
  seed = nextSeed;
  state = createGame(seed);
  rippleAge = 99;
  syncHud();
}

// Keyboard controls
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (state.status !== 'playing' && (key === 'enter' || key === ' ')) {
    e.preventDefault();
    loadRoom(state.status === 'cleared' ? seed + 1 : seed);
    return;
  }
  if (key === 'r') {
    e.preventDefault();
    loadRoom(seed);
    return;
  }
  const map = {
    arrowup: 'up',
    w: 'up',
    arrowdown: 'down',
    s: 'down',
    arrowleft: 'left',
    a: 'left',
    arrowright: 'right',
    d: 'right',
  };
  if (map[key]) {
    e.preventDefault();
    handleMove(map[key]);
  }
});

// Touch / pointer swipe OR tap relative to player on canvas
canvas.addEventListener('pointerdown', (e) => {
  if (state.status !== 'playing') return;
  pointerStart = { x: e.clientX, y: e.clientY };
});

canvas.addEventListener('pointerup', (e) => {
  if (!pointerStart || state.status !== 'playing') {
    pointerStart = null;
    return;
  }
  const dx = e.clientX - pointerStart.x;
  const dy = e.clientY - pointerStart.y;
  pointerStart = null;

  const dist = Math.hypot(dx, dy);
  if (dist >= 18) {
    if (Math.abs(dx) >= Math.abs(dy)) {
      handleMove(dx > 0 ? 'right' : 'left');
    } else {
      handleMove(dy > 0 ? 'down' : 'up');
    }
    return;
  }

  // Short tap: step toward tapped quadrant relative to player cell
  const rect = canvas.getBoundingClientRect();
  const tx = ((e.clientX - rect.left) / rect.width) * ROOM_SIZE;
  const ty = ((e.clientY - rect.top) / rect.height) * ROOM_SIZE;
  const rdx = tx - (state.player.x + 0.5);
  const rdy = ty - (state.player.y + 0.5);
  if (Math.abs(rdx) < 0.2 && Math.abs(rdy) < 0.2) return;
  if (Math.abs(rdx) >= Math.abs(rdy)) {
    handleMove(rdx > 0 ? 'right' : 'left');
  } else {
    handleMove(rdy > 0 ? 'down' : 'up');
  }
});

// Thumb D-pad buttons
for (const btn of document.querySelectorAll('[data-dir]')) {
  btn.addEventListener('click', () => handleMove(btn.dataset.dir));
}

primaryBtn.addEventListener('click', () => {
  loadRoom(state.status === 'cleared' ? seed + 1 : seed);
});

retryBtn.addEventListener('click', () => loadRoom(seed));
resetTopBtn.addEventListener('click', () => loadRoom(seed));
nextTopBtn.addEventListener('click', () => loadRoom(seed + 1));

function frame() {
  tick += 1;
  if (rippleAge < 30) rippleAge += 1;
  renderGame(ctx, state, previewDredgerIntent(state), { tick, rippleAge });
  requestAnimationFrame(frame);
}

syncHud();
requestAnimationFrame(frame);
