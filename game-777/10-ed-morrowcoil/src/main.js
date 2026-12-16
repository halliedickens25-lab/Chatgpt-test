import {
  EXIT, NODE_NAME, ROOM, SEAM, SHORTCUT, START, isAtExit, isStuck,
  resolveRememberedSeam, revealShortcut, stepRoom, tileKey,
} from './room.js';

const roomElement = document.querySelector('#room');
const statusElement = document.querySelector('#status');
const stepsElement = document.querySelector('#steps');
let player;
let visited;
let room;
let steps;
let shortcutOpen;
let finished;
let failed;

function draw() {
  roomElement.replaceChildren();
  roomElement.style.setProperty('--cols', String(room[0].length));
  room.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      const tile = document.createElement('span');
      const key = tileKey(x, y);
      tile.className = `tile ${cell === '#' ? 'wall' : 'floor'}`;
      if (visited.has(key) && !(x === player.x && y === player.y)) tile.classList.add('trail');
      if (x === EXIT.x && y === EXIT.y) tile.classList.add('exit');
      if (x === SEAM.x && y === SEAM.y) tile.classList.add('seam');
      if (x === SHORTCUT.x && y === SHORTCUT.y && shortcutOpen) tile.classList.add('opened');
      if (x === player.x && y === player.y) {
        tile.classList.add('player');
        const sprite = document.createElement('i');
        sprite.className = 'player-sprite';
        tile.append(sprite);
      }
      roomElement.append(tile);
    });
  });
}

function walk(direction) {
  if (finished || failed) return;
  const previous = player;
  const next = stepRoom(room, player.x, player.y, direction, visited);
  if (next.x === player.x && next.y === player.y) return;

  player = next;
  steps += 1;
  visited.add(tileKey(player.x, player.y));
  stepsElement.textContent = String(steps).padStart(2, '0');

  const triggered = resolveRememberedSeam({
    atSeam: player.x === SEAM.x && player.y === SEAM.y,
    enteredFromWest: previous.y === SEAM.y && previous.x === SEAM.x - 1,
    evenStep: steps % 2 === 0,
  });
  if (triggered) {
    shortcutOpen = true;
    room = revealShortcut(room);
    statusElement.textContent = `${NODE_NAME}: a fresh passage opens to the east.`;
  }

  if (isAtExit(player.x, player.y)) {
    finished = true;
    statusElement.textContent = `Door found in ${steps} steps. The room is yours to cross again.`;
    statusElement.classList.add('won');
  } else if (isStuck(room, player.x, player.y, visited)) {
    failed = true;
    statusElement.textContent = 'No fresh floor remains. Reset and try another route.';
    statusElement.classList.add('failed');
  }
  draw();
}

function reset() {
  player = { ...START };
  visited = new Set([tileKey(START.x, START.y)]);
  room = [...ROOM];
  steps = 0;
  shortcutOpen = false;
  finished = false;
  failed = false;
  stepsElement.textContent = '00';
  statusElement.textContent = 'Each tile gets one step. Reach the pale doorway.';
  statusElement.classList.remove('won', 'failed');
  draw();
}

document.querySelectorAll('[data-direction]').forEach((button) => {
  button.addEventListener('click', () => walk(button.dataset.direction));
});
document.querySelector('#reset').addEventListener('click', reset);

const keyboardDirections = {
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
};
window.addEventListener('keydown', (event) => {
  if (keyboardDirections[event.key]) {
    event.preventDefault();
    walk(keyboardDirections[event.key]);
  } else if (event.key.toLowerCase() === 'r') {
    reset();
  }
});

reset();
