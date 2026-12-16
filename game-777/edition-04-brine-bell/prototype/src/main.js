/**
 * Browser harness for BRINE BELL (Session 2 — mobile portrait primary target).
 * Touch-first (swipe, tap relative to miner, thumb D-pad), keyboard secondary.
 * Persists chalk marks, death cairn, and Salt-Teeth locally in localStorage.
 * Zero network calls, zero audio required, zero dependencies.
 */
import { createGame, stepPlayer, previewDredgerIntent } from './game.js';
import { renderGame, TILE_PX } from './art.js';
import { ROOM_SIZE } from './room.js';
import { NODE_CATALOG } from './nodes.js';

const STORAGE_KEY = 'brine-bell-ed04-memory-v1';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const roomBadge = document.getElementById('hud-room');
const stepBadge = document.getElementById('hud-steps');
const bootsBadge = document.getElementById('hud-boots');
const pinBadge = document.getElementById('hud-pin');
const teethBadge = document.getElementById('hud-teeth');
const echoBadge = document.getElementById('hud-echo');
const nodesBtn = document.getElementById('btn-nodes');
const nodesModal = document.getElementById('nodes-modal');
const nodesList = document.getElementById('nodes-list');
const nodesCloseBtn = document.getElementById('nodes-close');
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

function readStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { rooms: {}, teethTotal: 0, nodesSeen: [] };
    const parsed = JSON.parse(raw);
    return {
      rooms: parsed.rooms && typeof parsed.rooms === 'object' ? parsed.rooms : {},
      teethTotal: Number(parsed.teethTotal) || 0,
      nodesSeen: Array.isArray(parsed.nodesSeen) ? parsed.nodesSeen : [],
    };
  } catch {
    return { rooms: {}, teethTotal: 0, nodesSeen: [] };
  }
}

function writeStore(store) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Private browsing or blocked storage — degrade silently.
  }
}

let store = readStore();
let seed = 0;
let state = createGame(seed, store.rooms[String(seed)] || null);
let tick = 0;
let rippleAge = 99;
let pointerStart = null;
let savedEndState = false;

function recordRunMemory() {
  if (savedEndState) return;
  savedEndState = true;
  const key = String(seed);
  const prev = store.rooms[key] || { chalk: [], deathAt: null };
  const chalkSet = new Set([...(prev.chalk || []), ...state.visited]);
  store.rooms[key] = {
    chalk: Array.from(chalkSet).slice(-48),
    deathAt: state.status === 'caught' ? { x: state.player.x, y: state.player.y } : null,
  };
  store.teethTotal += state.teeth;
  for (const nid of state.nodesTriggered) {
    if (!store.nodesSeen.includes(nid)) {
      store.nodesSeen.push(nid);
    }
  }
  writeStore(store);
}

function renderNodesBadge() {
  const seen = new Set([...(store.nodesSeen || []), ...(state.nodesTriggered || [])]);
  const pips = NODE_CATALOG.map((n) => (seen.has(n.id) ? '◆' : '◇')).join('');
  nodesBtn.textContent = `EDGES ${seen.size}/${NODE_CATALOG.length} ${pips}`;
}

function openNodesModal() {
  const seen = new Set([...(store.nodesSeen || []), ...(state.nodesTriggered || [])]);
  nodesList.innerHTML = '';
  for (const node of NODE_CATALOG) {
    const li = document.createElement('li');
    if (seen.has(node.id)) {
      li.className = 'is-seen';
      li.innerHTML = `<strong>${node.name}</strong><span>${node.oneSentence}</span>`;
    } else {
      li.innerHTML = `<strong>???</strong><span>Undiscovered edge condition</span>`;
    }
    nodesList.appendChild(li);
  }
  nodesModal.hidden = false;
}

function syncHud() {
  roomBadge.textContent = seed === 0 ? '00' : String(seed).padStart(2, '0');
  stepBadge.textContent = String(state.steps);
  bootsBadge.textContent = state.wetTurns > 0 ? `WET ${state.wetTurns}` : 'DRY';
  bootsBadge.classList.toggle('is-wet', state.wetTurns > 0);
  pinBadge.textContent = state.pinPulled ? 'OPEN' : 'LOCK';
  pinBadge.classList.toggle('is-open', state.pinPulled);
  teethBadge.textContent = String(store.teethTotal + state.teeth);
  echoBadge.textContent = state.wetTurns > 0 ? 'LOUD' : state.echo === 1 ? '1/2' : '0/2';
  renderNodesBadge();

  statusLine.classList.toggle('is-node', Boolean(state.lastEvent.nodeId));

  if (state.status === 'cleared') {
    recordRunMemory();
    const nodeNote = state.nodesTriggered.length > 0 ? ` · ${state.nodesTriggered.length} EDGE` : '';
    statusLine.textContent = 'SLUICE CLEARED';
    overlayTitle.textContent = 'CLEARED';
    overlayMeta.textContent = `${state.steps} steps · ${state.splashes} splash${nodeNote}`;
    primaryBtn.textContent = 'NEXT CHAMBER';
    overlay.hidden = false;
  } else if (state.status === 'caught') {
    recordRunMemory();
    statusLine.textContent = 'DREDGER CAUGHT YOU';
    overlayTitle.textContent = 'CAUGHT';
    overlayMeta.textContent = `${state.steps} steps · ${state.splashes} splash · chalk saved`;
    primaryBtn.textContent = 'RETRY';
    overlay.hidden = false;
  } else {
    overlay.hidden = true;
    if (state.lastEvent.nodeId && state.lastEvent.message) {
      statusLine.textContent = state.lastEvent.message;
    } else if (state.lastEvent.splashed) {
      statusLine.textContent = 'SPLASH! LUNGE x2 · BOOTS WET';
    } else if (state.lastEvent.wetStep) {
      statusLine.textContent = 'WET PRINT — DREDGER STEPS';
    } else if (state.lastEvent.pulledPin) {
      statusLine.textContent = 'PIN PULLED — NORTH OPEN';
    } else if (state.lastEvent.snagged) {
      statusLine.textContent = 'SNAGGED ON PILLAR';
    } else if (state.steps === 0) {
      statusLine.textContent = '2 DRY = 1 · BRINE = 2 + WET';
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
  savedEndState = false;
  state = createGame(seed, store.rooms[String(seed)] || null);
  rippleAge = 99;
  syncHud();
}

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

for (const btn of document.querySelectorAll('[data-dir]')) {
  btn.addEventListener('click', () => handleMove(btn.dataset.dir));
}

primaryBtn.addEventListener('click', () => {
  loadRoom(state.status === 'cleared' ? seed + 1 : seed);
});

retryBtn.addEventListener('click', () => loadRoom(seed));
resetTopBtn.addEventListener('click', () => loadRoom(seed));
nextTopBtn.addEventListener('click', () => loadRoom(seed + 1));
nodesBtn.addEventListener('click', openNodesModal);
nodesCloseBtn.addEventListener('click', () => {
  nodesModal.hidden = true;
});

function frame() {
  tick += 1;
  if (rippleAge < 34) rippleAge += 1;
  renderGame(ctx, state, previewDredgerIntent(state), { tick, rippleAge });
  requestAnimationFrame(frame);
}

syncHud();
requestAnimationFrame(frame);
