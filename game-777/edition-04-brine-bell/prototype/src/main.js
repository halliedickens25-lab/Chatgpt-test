/**
 * Browser harness for BRINE BELL (Session 5 — 5-node spine, Depth 05 ending,
 * optional mute-default Web Audio, mobile portrait).
 * Touch-first (swipe, tap relative to miner, thumb D-pad), keyboard secondary.
 * Persists chalk marks, death cairn, banked Salt, Salt-Teeth, completions, and
 * discovered edge decisions locally in localStorage.
 * Zero network calls, zero audio required, zero dependencies.
 */
import { createGame, stepPlayer, previewDredgerIntent } from './game.js';
import { renderGame, TILE_PX } from './art.js';
import { ROOM_SIZE } from './room.js';
import { NODE_CATALOG } from './nodes.js';
import {
  ENDING_SEED,
  BELL_BONUS_SALT,
  isEndingSeed,
  formatDepthLabel,
  selectEpitaph,
} from './ending.js';
import { toggleSound, playStep } from './audio.js';

const STORAGE_KEY = 'brine-bell-ed04-memory-v1';

const canvas = document.getElementById('game-canvas');
const stageEl = canvas.closest('.stage');
const ctx = canvas.getContext('2d');
const roomBadge = document.getElementById('hud-room');
const stepBadge = document.getElementById('hud-steps');
const bootsBadge = document.getElementById('hud-boots');
const pinBadge = document.getElementById('hud-pin');
const saltBadge = document.getElementById('hud-salt');
const teethBadge = document.getElementById('hud-teeth');
const echoBadge = document.getElementById('hud-echo');
const nodesBtn = document.getElementById('btn-nodes');
const nodesModal = document.getElementById('nodes-modal');
const nodesList = document.getElementById('nodes-list');
const nodesCloseBtn = document.getElementById('nodes-close');
const victoryModal = document.getElementById('victory-modal');
const victoryLedger = document.getElementById('victory-ledger');
const victoryEpitaph = document.getElementById('victory-epitaph');
const victoryNewBtn = document.getElementById('victory-new');
const victoryDelveBtn = document.getElementById('victory-delve');
const statusLine = document.getElementById('status-line');
const overlay = document.getElementById('end-overlay');
const overlayTitle = document.getElementById('end-title');
const overlayMeta = document.getElementById('end-meta');
const primaryBtn = document.getElementById('end-primary');
const retryBtn = document.getElementById('end-retry');
const resetTopBtn = document.getElementById('btn-reset');
const nextTopBtn = document.getElementById('btn-next');
const sfxTopBtn = document.getElementById('btn-sfx');

canvas.width = ROOM_SIZE * TILE_PX;
canvas.height = ROOM_SIZE * TILE_PX;

function readStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { rooms: {}, teethTotal: 0, saltBanked: 0, completions: 0, nodesSeen: [] };
    }
    const parsed = JSON.parse(raw);
    return {
      rooms: parsed.rooms && typeof parsed.rooms === 'object' ? parsed.rooms : {},
      teethTotal: Number(parsed.teethTotal) || 0,
      saltBanked: Number(parsed.saltBanked) || 0,
      completions: Number(parsed.completions) || 0,
      nodesSeen: Array.isArray(parsed.nodesSeen) ? parsed.nodesSeen : [],
    };
  } catch {
    return { rooms: {}, teethTotal: 0, saltBanked: 0, completions: 0, nodesSeen: [] };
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
let endless = false;
let saltCarried = 0; // unbanked push-your-luck Salt carried across chained clears
let runStats = { steps: 0, splashes: 0, deaths: 0 };
let state = createGame(seed, store.rooms[String(seed)] || null, { saltCarried, ending: false });
let tick = 0;
let rippleAge = 99;
let pointerStart = null;
let savedEndState = false;

function memoryKey(s, isEnd) {
  return isEnd ? 'bell-well' : String(s);
}

function recordRunMemory() {
  if (savedEndState) return;
  savedEndState = true;
  const key = memoryKey(seed, Boolean(state.room.isEnding));
  const prev = store.rooms[key] || { chalk: [], deathAt: null };
  const chalkSet = new Set([...(prev.chalk || []), ...state.visited]);
  store.rooms[key] = {
    chalk: Array.from(chalkSet).slice(-48),
    deathAt: state.status === 'caught' ? { x: state.player.x, y: state.player.y } : null,
  };
  store.teethTotal += state.teeth;
  runStats.steps += state.steps;
  runStats.splashes += state.splashes;
  for (const nid of state.nodesTriggered) {
    if (!store.nodesSeen.includes(nid)) {
      store.nodesSeen.push(nid);
    }
  }
  if (state.status === 'cleared') {
    if (state.room.isEnding) {
      store.saltBanked += state.saltCarried + BELL_BONUS_SALT;
      store.completions += 1;
      saltCarried = 0;
    } else {
      saltCarried = state.saltCarried + 1;
    }
  } else if (state.status === 'caught') {
    runStats.deaths += 1;
    saltCarried = 0;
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
    const title = document.createElement('strong');
    const desc = document.createElement('span');
    if (seen.has(node.id)) {
      li.className = 'is-seen';
      title.textContent = node.name;
      desc.textContent = node.oneSentence;
    } else {
      title.textContent = '???';
      desc.textContent = 'Undiscovered edge condition';
    }
    li.appendChild(title);
    li.appendChild(desc);
    nodesList.appendChild(li);
  }
  nodesModal.hidden = false;
}

function showVictoryLedger() {
  const seen = new Set([...(store.nodesSeen || []), ...(state.nodesTriggered || [])]);
  const pips = NODE_CATALOG.map((n) => (seen.has(n.id) ? '◆' : '◇')).join('');
  const rows = [
    ['DEPTH', `${ENDING_SEED + 1}/${ENDING_SEED + 1}`],
    ['STEPS', String(runStats.steps)],
    ['SPLASHES', String(runStats.splashes)],
    ['DEATHS', String(runStats.deaths)],
    ['BANKED SALT', `${store.saltBanked} (+${BELL_BONUS_SALT} BELL)`],
    ['TEETH', String(store.teethTotal)],
    ['EDGES', `${seen.size}/${NODE_CATALOG.length} ${pips}`],
    ['BELLS RUNG', String(store.completions)],
  ];
  victoryLedger.innerHTML = '';
  for (const [label, value] of rows) {
    const row = document.createElement('div');
    row.className = 'ledger-row';
    const k = document.createElement('span');
    const v = document.createElement('strong');
    k.textContent = label;
    v.textContent = value;
    row.appendChild(k);
    row.appendChild(v);
    victoryLedger.appendChild(row);
  }
  victoryEpitaph.textContent = selectEpitaph({
    splashes: runStats.splashes,
    edgesSeen: seen.size,
    deaths: runStats.deaths,
  });
  victoryModal.hidden = false;
  overlay.hidden = true;
}

function syncHud() {
  roomBadge.textContent = formatDepthLabel(seed, endless);
  stepBadge.textContent = String(state.steps);
  bootsBadge.textContent = state.wetTurns > 0 ? `WET ${state.wetTurns}` : 'DRY';
  bootsBadge.classList.toggle('is-wet', state.wetTurns > 0);
  pinBadge.textContent = state.pinPulled ? 'OPEN' : state.room.isEnding ? 'BELL' : 'LOCK';
  pinBadge.classList.toggle('is-open', state.pinPulled);
  saltBadge.textContent = `${state.status === 'cleared' ? saltCarried : state.saltCarried}/${store.saltBanked}`;
  teethBadge.textContent = String(store.teethTotal + state.teeth);
  echoBadge.textContent =
    state.silentGrace > 0
      ? `HUSH ${state.silentGrace}`
      : state.wetTurns > 0
        ? 'LOUD'
        : state.echo === 1
          ? '1/2'
          : '0/2';
  renderNodesBadge();

  statusLine.classList.toggle('is-node', Boolean(state.lastEvent.nodeId) || Boolean(state.room.isEnding && state.pinPulled));

  if (state.status === 'cleared') {
    recordRunMemory();
    saltBadge.textContent = `${saltCarried}/${store.saltBanked}`;
    if (state.room.isEnding) {
      statusLine.textContent = 'THE BELL RANG';
      showVictoryLedger();
    } else {
      victoryModal.hidden = true;
      const nodeNote = state.nodesTriggered.length > 0 ? ` · ${state.nodesTriggered.length} EDGE` : '';
      statusLine.textContent = 'SLUICE CLEARED';
      overlayTitle.textContent = 'CLEARED';
      overlayMeta.textContent = `${state.steps} steps · ${saltCarried} unbanked Salt${nodeNote}`;
      primaryBtn.textContent = !endless && seed + 1 === ENDING_SEED ? 'ENTER BELL-WELL' : 'DESCEND (+1 SALT)';
      retryBtn.textContent = 'BANK SALT';
      overlay.hidden = false;
    }
  } else if (state.status === 'caught') {
    recordRunMemory();
    victoryModal.hidden = true;
    saltBadge.textContent = `0/${store.saltBanked}`;
    statusLine.textContent = 'DREDGER CAUGHT YOU';
    overlayTitle.textContent = 'CAUGHT';
    overlayMeta.textContent = `${state.steps} steps · unbanked lost · chalk saved`;
    primaryBtn.textContent = 'RETRY';
    retryBtn.textContent = 'CHAMBER 00';
    overlay.hidden = false;
  } else {
    overlay.hidden = true;
    victoryModal.hidden = true;
    if (state.lastEvent.nodeId && state.lastEvent.message) {
      statusLine.textContent = state.lastEvent.message;
    } else if (state.room.isEnding && state.lastEvent.pulledPin) {
      statusLine.textContent = 'BELL RUNG — EXIT NORTH';
    } else if (state.lastEvent.splashed) {
      statusLine.textContent = 'SPLASH! LUNGE x2 · BOOTS WET';
    } else if (state.lastEvent.silentStep) {
      statusLine.textContent = `SILENT STEP (${state.silentGrace} LEFT)`;
    } else if (state.lastEvent.wetStep) {
      statusLine.textContent = 'WET PRINT — DREDGER STEPS';
    } else if (state.lastEvent.pulledPin) {
      statusLine.textContent = 'PIN PULLED — NORTH OPEN';
    } else if (state.lastEvent.snagged) {
      statusLine.textContent = 'SNAGGED ON PILLAR';
    } else if (state.steps === 0) {
      statusLine.textContent = state.room.isEnding
        ? 'DEPTH 05 — RING THE BELL'
        : '2 DRY = 1 · BRINE = 2 + WET';
    } else if (state.echo === 1) {
      statusLine.textContent = 'HEARING YOU — NEXT STEP';
    } else {
      statusLine.textContent = state.pinPulled ? 'EXIT NORTH' : state.room.isEnding ? 'RING BELL' : 'TAKE PIN';
    }
  }
}

function flashStage(kind) {
  if (!stageEl) return;
  if (kind === 'shake' || kind === 'caught') {
    stageEl.classList.remove('is-shaking');
    void stageEl.offsetWidth;
    stageEl.classList.add('is-shaking');
    setTimeout(() => stageEl.classList.remove('is-shaking'), 160);
  }
  if (kind === 'node' || kind === 'bell') {
    stageEl.classList.add('is-node-flash');
    setTimeout(() => stageEl.classList.remove('is-node-flash'), 420);
  }
  if (kind === 'caught') {
    stageEl.classList.add('is-caught-flash');
    setTimeout(() => stageEl.classList.remove('is-caught-flash'), 420);
  }
}

function handleMove(dir) {
  if (state.status !== 'playing' || !nodesModal.hidden || !victoryModal.hidden) return;
  const result = stepPlayer(state, dir);
  if (!result.accepted) return;
  state = result.state;
  if (state.lastEvent.rippleAt) {
    rippleAge = 0;
  }
  const bellNow = Boolean(
    state.room.isEnding && (state.lastEvent.pulledPin || state.status === 'cleared')
  );
  if (state.status === 'caught') {
    flashStage('caught');
  } else if (state.lastEvent.nodeId) {
    flashStage('node');
    flashStage('shake');
  } else if (bellNow) {
    flashStage('bell');
    flashStage('shake');
  } else if (state.lastEvent.splashed) {
    flashStage('shake');
  }
  playStep({
    splashed: state.lastEvent.splashed,
    wetStep: state.lastEvent.wetStep,
    silentStep: state.lastEvent.silentStep,
    pulledPin: state.lastEvent.pulledPin,
    node: Boolean(state.lastEvent.nodeId),
    caught: state.status === 'caught',
    bell: bellNow,
  });
  syncHud();
}

function loadRoom(nextSeed, opts = {}) {
  seed = nextSeed;
  if (typeof opts.endless === 'boolean') {
    endless = opts.endless;
  }
  if (opts.resetRunStats) {
    runStats = { steps: 0, splashes: 0, deaths: 0 };
  }
  savedEndState = false;
  const useEnding = !endless && isEndingSeed(seed);
  state = createGame(seed, store.rooms[memoryKey(seed, useEnding)] || null, {
    saltCarried,
    ending: useEnding,
  });
  rippleAge = 99;
  syncHud();
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (!nodesModal.hidden && key === 'escape') {
    nodesModal.hidden = true;
    return;
  }
  if (!victoryModal.hidden && (key === 'enter' || key === ' ')) {
    e.preventDefault();
    saltCarried = 0;
    loadRoom(0, { endless: false, resetRunStats: true });
    return;
  }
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

retryBtn.addEventListener('click', () => {
  if (state.status === 'cleared') {
    store.saltBanked += saltCarried;
    saltCarried = 0;
    writeStore(store);
    loadRoom(0, { endless: false, resetRunStats: true });
  } else {
    loadRoom(0, { endless: false, resetRunStats: true });
  }
});

victoryNewBtn.addEventListener('click', () => {
  saltCarried = 0;
  loadRoom(0, { endless: false, resetRunStats: true });
});

victoryDelveBtn.addEventListener('click', () => {
  saltCarried = 0;
  loadRoom(ENDING_SEED + 1, { endless: true });
});

resetTopBtn.addEventListener('click', () => loadRoom(seed));
nextTopBtn.addEventListener('click', () => loadRoom(seed + 1));
sfxTopBtn.addEventListener('click', () => {
  const on = toggleSound();
  sfxTopBtn.setAttribute('aria-pressed', String(on));
  sfxTopBtn.classList.toggle('is-on', on);
  sfxTopBtn.textContent = on ? '♫' : '×';
});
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
