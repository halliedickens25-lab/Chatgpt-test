import { EXIT, ROOM, SIZE, createGame, isSilverPane, mothPosition, step } from './game.js';

const canvas = document.querySelector('#room');
const ctx = canvas.getContext('2d');
const status = document.querySelector('#status');
const turnsLabel = document.querySelector('#turn-count');
const tile = canvas.width / SIZE;
let game = createGame();

const color = {
  floor: '#1d302f',
  floorAlt: '#213734',
  wall: '#344d46',
  wallLight: '#54705e',
  leaf: '#557b5d',
  leafDark: '#315540',
  gold: '#f2c263',
  glow: '#ffdf8c',
  moth: '#d6c7e7',
  mothShade: '#a99bc3',
  glass: '#83c4b5',
  silver: '#b5e3dc',
  silverDeep: '#426b6b',
};

function rect(x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function drawSilverPane(px, py) {
  // Flat, high-contrast diamond marks the tile whose directional input turns.
  ctx.fillStyle = color.silverDeep;
  ctx.beginPath();
  ctx.moveTo(px + 16, py + 4);
  ctx.lineTo(px + 28, py + 16);
  ctx.lineTo(px + 16, py + 28);
  ctx.lineTo(px + 4, py + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = color.silver;
  ctx.beginPath();
  ctx.moveTo(px + 16, py + 8);
  ctx.lineTo(px + 24, py + 16);
  ctx.lineTo(px + 16, py + 24);
  ctx.lineTo(px + 8, py + 16);
  ctx.closePath();
  ctx.fill();
  rect(px + 14, py + 13, 4, 6, '#32464a');
}

function drawRoom() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const px = x * tile;
      const py = y * tile;
      if (ROOM[y][x] === '#') {
        rect(px, py, tile, tile, color.wall);
        rect(px + 3, py + 3, tile - 6, 3, color.wallLight);
        rect(px + 5, py + tile - 5, tile - 10, 2, '#253b38');
      } else {
        rect(px, py, tile, tile, (x + y) % 2 ? color.floor : color.floorAlt);
        if ((x * 7 + y * 11) % 5 === 0) rect(px + 8, py + 22, 3, 2, '#324b3e');
        if ((x * 13 + y * 3) % 7 === 0) {
          rect(px + 20, py + 8, 2, 7, color.leafDark);
          rect(px + 16, py + 10, 5, 3, color.leaf);
          rect(px + 21, py + 7, 5, 3, color.leaf);
        }
        if (isSilverPane({ x, y })) drawSilverPane(px, py);
      }
    }
  }

  // The exit is a lit glass threshold, not a menu or an unexplained UI marker.
  const ex = EXIT.x * tile;
  const ey = EXIT.y * tile;
  rect(ex + 7, ey + 4, tile - 14, tile - 4, '#192b2d');
  rect(ex + 10, ey + 7, tile - 20, tile - 7, color.glass);
  rect(ex + 13, ey + 10, 4, 4, color.gold);

  const moth = mothPosition(game);
  drawMoth(moth.x * tile, moth.y * tile);
  drawCourier(game.player.x * tile, game.player.y * tile);
  if (game.lastEvent) {
    const eventColor = game.lastEvent === 'OUT_OF_SYNC' ? color.gold : color.glow;
    rect(moth.x * tile + 14, moth.y * tile + 2, 4, 4, eventColor);
  }
  if (game.endingMoment === 'TWO_SHADOWS') {
    const ex = EXIT.x * tile;
    const ey = EXIT.y * tile;
    rect(ex + 20, ey + 10, 3, 9, color.mothShade);
    rect(ex + 18, ey + 12, 2, 4, color.moth);
    rect(ex + 23, ey + 12, 2, 4, color.moth);
  }
}

function drawCourier(px, py) {
  // A lantern body and one-pixel hood: readable as a small warm sprite.
  rect(px + 10, py + 7, 12, 18, '#142320');
  rect(px + 11, py + 9, 10, 13, color.gold);
  rect(px + 13, py + 11, 6, 7, color.glow);
  rect(px + 9, py + 22, 14, 4, '#c88c49');
  rect(px + 13, py + 5, 6, 3, '#e8d6a4');
}

function drawMoth(px, py) {
  rect(px + 4, py + 10, 8, 10, color.mothShade);
  rect(px + 20, py + 10, 8, 10, color.mothShade);
  rect(px + 7, py + 8, 7, 13, color.moth);
  rect(px + 18, py + 8, 7, 13, color.moth);
  rect(px + 13, py + 11, 6, 10, '#f1e8d2');
  rect(px + 14, py + 8, 4, 3, '#a7a0bc');
  rect(px + 14, py + 13, 2, 2, '#343143');
  rect(px + 17, py + 13, 2, 2, '#343143');
}

function render() {
  drawRoom();
  turnsLabel.textContent = `STEP ${String(game.turns).padStart(2, '0')}`;
  canvas.setAttribute('aria-label', `Fern Room. Step ${game.turns}. Silver panes turn directional inputs clockwise. If courier and moth are both on silver, the moth pauses to watch its reflection. ${game.phase === 'playing' ? 'Reach the gold door.' : game.phase === 'won' ? 'You reached the door.' : 'The moth caught the lantern.'}`);
  if (game.phase === 'caught') status.textContent = 'The moth touched your lantern. Try the room again.';
  else if (game.phase === 'won' && game.endingMoment === 'TWO_SHADOWS') status.textContent = 'The glass holds two shadows. The door opens.';
  else if (game.phase === 'won') status.textContent = 'The glass holds your shadow alone. The door opens.';
  else if (game.lastEvent === 'PAUSE_FOR_REFLECTION') status.textContent = 'The moth meets its reflection and pauses for one beat.';
  else if (game.lastEvent === 'GLASS_FLINCH') status.textContent = 'The moth flinches from silver and backs up one pane.';
  else if (game.lastEvent === 'OUT_OF_SYNC') status.textContent = 'Out of Sync: the moth skips two panes ahead.';
  else if (game.lastEvent === 'REVERSED_ORBIT') status.textContent = 'You step away; the moth reverses its orbit.';
  else status.textContent = 'Find the gold door. Silver panes turn your next step clockwise.';
}

function move(direction) {
  const next = step(game, direction);
  if (next !== game) {
    game = next;
    render();
  }
}

document.querySelectorAll('[data-dir]').forEach((button) => {
  button.addEventListener('click', () => move(button.dataset.dir));
});
document.querySelector('#reset').addEventListener('click', () => {
  game = createGame();
  render();
});

const keys = {
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
};
window.addEventListener('keydown', (event) => {
  const direction = keys[event.key];
  if (!direction) return;
  event.preventDefault();
  move(direction);
});

render();
