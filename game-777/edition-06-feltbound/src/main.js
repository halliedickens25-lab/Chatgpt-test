import {
  MARKER_PATH,
  RACK,
  ROWS,
  TILE,
  cellAt,
  createGame,
  markerAt,
  resetGame,
  roll,
} from './game.js';
import { isBankPad } from './maze.js';

const canvas = document.querySelector('#table');
const context = canvas.getContext('2d', { alpha: false });
const statusLine = document.querySelector('#status');
const rollCount = document.querySelector('#roll-count');
const dpad = document.querySelector('.dpad');
const retryButton = document.querySelector('#retry');

const COLORS = {
  void: '#171526',
  cloth: '#302b49',
  clothMark: '#494265',
  rail: '#8e7ca9',
  railEdge: '#c4afd8',
  lime: '#d7f06b',
  coral: '#ff7664',
  mint: '#79e0c6',
  cushion: '#c196ff',
  paper: '#f1e9d4',
  track: '#574961',
};

let game = createGame();
let pointerOrigin = null;

function drawTile(x, y) {
  const px = x * TILE;
  const py = y * TILE;
  if (cellAt(x, y) === '#') {
    context.fillStyle = COLORS.rail;
    context.fillRect(px, py, TILE, TILE);
    context.fillStyle = COLORS.railEdge;
    context.fillRect(px, py, TILE, 2);
    context.fillRect(px, py, 2, TILE);
    context.fillStyle = '#75638f';
    context.fillRect(px + 4, py + 5, 3, 3);
    context.fillRect(px + 10, py + 11, 2, 2);
    return;
  }

  context.fillStyle = COLORS.cloth;
  context.fillRect(px, py, TILE, TILE);
  context.fillStyle = COLORS.clothMark;
  context.fillRect(px + ((x + y) % 2 ? 3 : 11), py + 7, 1, 1);
  if (isBankPad({ x, y })) {
    context.fillStyle = COLORS.cushion;
    context.fillRect(px + 7, py + 3, 2, 2);
    context.fillRect(px + 5, py + 5, 6, 2);
    context.fillRect(px + 3, py + 7, 10, 2);
    context.fillRect(px + 5, py + 9, 6, 2);
    context.fillRect(px + 7, py + 11, 2, 2);
  }
}

function drawMarkerTrack() {
  for (const point of MARKER_PATH) {
    const px = point.x * TILE + 7;
    const py = point.y * TILE + 7;
    context.fillStyle = COLORS.track;
    context.fillRect(px, py, 2, 2);
  }
}

function drawRack() {
  const px = RACK.x * TILE;
  const py = RACK.y * TILE;
  context.fillStyle = COLORS.mint;
  context.fillRect(px + 2, py + 2, 12, 12);
  context.fillStyle = COLORS.cloth;
  context.fillRect(px + 5, py + 5, 6, 6);
  context.fillStyle = COLORS.paper;
  context.fillRect(px + 7, py + 3, 2, 10);
  context.fillRect(px + 3, py + 7, 10, 2);
}

function drawPlayer() {
  const px = game.player.x * TILE;
  const py = game.player.y * TILE;
  // A flat, pixel-stepped ball silhouette; the one-pixel cut marks its face.
  context.fillStyle = COLORS.lime;
  context.fillRect(px + 5, py + 3, 6, 2);
  context.fillRect(px + 3, py + 5, 10, 6);
  context.fillRect(px + 5, py + 11, 6, 2);
  context.fillStyle = COLORS.void;
  context.fillRect(px + 9, py + 6, 2, 2);
}

function drawMarker() {
  const point = markerAt(game);
  const px = point.x * TILE;
  const py = point.y * TILE;
  context.fillStyle = COLORS.coral;
  context.fillRect(px + 4, py + 2, 8, 12);
  context.fillRect(px + 2, py + 4, 12, 8);
  context.fillStyle = COLORS.paper;
  context.fillRect(px + 7, py + 4, 2, 8);
}

function drawRoom() {
  context.imageSmoothingEnabled = false;
  context.fillStyle = COLORS.void;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) drawTile(x, y);
  }
  drawMarkerTrack();
  drawRack();
  drawMarker();
  drawPlayer();
}

function render() {
  drawRoom();
  statusLine.textContent = game.message;
  rollCount.textContent = String(game.rolls).padStart(2, '0');
  const ended = game.status !== 'playing';
  dpad.hidden = ended;
  retryButton.hidden = !ended;
  retryButton.textContent = game.status === 'won' ? 'RACK AGAIN' : 'TAKE THE BREAK';
  canvas.setAttribute('aria-label', `Maze table. ${game.status}. Diamond pads bank two squares clockwise on railward rolls. ${game.message} Rolls: ${game.rolls}.`);
}

function makeRoll(direction) {
  game = roll(game, direction);
  render();
}

document.querySelectorAll('[data-direction]').forEach((button) => {
  button.addEventListener('click', () => makeRoll(button.dataset.direction));
});

retryButton.addEventListener('click', () => {
  game = resetGame();
  render();
});

const keyDirections = {
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowRight: 'right', d: 'right', D: 'right',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left',
};

document.addEventListener('keydown', (event) => {
  const direction = keyDirections[event.key];
  if (!direction) return;
  event.preventDefault();
  makeRoll(direction);
});

canvas.addEventListener('pointerdown', (event) => {
  pointerOrigin = { x: event.clientX, y: event.clientY };
  canvas.setPointerCapture?.(event.pointerId);
});

canvas.addEventListener('pointerup', (event) => {
  if (!pointerOrigin) return;
  const dx = event.clientX - pointerOrigin.x;
  const dy = event.clientY - pointerOrigin.y;
  pointerOrigin = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
  makeRoll(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
});

canvas.addEventListener('pointercancel', () => { pointerOrigin = null; });

render();
