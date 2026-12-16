import { EXIT, ROOM, START, isAtExit, stepRoom } from './room.js';

const roomElement = document.querySelector('#room');
const statusElement = document.querySelector('#status');
const stepsElement = document.querySelector('#steps');
let player = { ...START };
let steps = 0;
let finished = false;

function draw() {
  roomElement.replaceChildren();
  roomElement.style.setProperty('--cols', String(ROOM[0].length));
  ROOM.forEach((row, y) => {
    [...row].forEach((cell, x) => {
      const tile = document.createElement('span');
      tile.className = `tile ${cell === '#' ? 'wall' : 'floor'}`;
      if (x === EXIT.x && y === EXIT.y) tile.classList.add('exit');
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
  if (finished) return;
  const next = stepRoom(ROOM, player.x, player.y, direction);
  if (next.x === player.x && next.y === player.y) return;
  player = next;
  steps += 1;
  stepsElement.textContent = String(steps).padStart(2, '0');
  if (isAtExit(player.x, player.y)) {
    finished = true;
    statusElement.textContent = `Door found in ${steps} steps. This room is yours to cross again.`;
    statusElement.classList.add('won');
  }
  draw();
}

function reset() {
  player = { ...START };
  steps = 0;
  finished = false;
  stepsElement.textContent = '00';
  statusElement.textContent = 'One room. One verb. Find the pale doorway.';
  statusElement.classList.remove('won');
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

draw();
