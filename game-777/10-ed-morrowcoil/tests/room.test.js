import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXIT, NODE_NAME, ROOM, SEAM, SHORTCUT, START, isAtExit, isStuck,
  resolveRememberedSeam, revealShortcut, stepRoom, tileKey,
} from '../src/room.js';

test('the first room is a closed, rectangular 11 by 9 map', () => {
  assert.equal(ROOM.length, 9);
  assert.ok(ROOM.every((row) => row.length === 11));
  assert.ok(ROOM[0].startsWith('##') && ROOM[0].endsWith('##'));
  assert.equal(ROOM[START.y][START.x], '.');
  assert.equal(ROOM[EXIT.y][EXIT.x], '.');
  assert.equal(ROOM[SHORTCUT.y][SHORTCUT.x], '#');
});

test('walking changes position by one open tile, but never enters a wall or used tile', () => {
  assert.deepEqual(stepRoom(ROOM, START.x, START.y, 'right'), { x: 2, y: 1 });
  assert.deepEqual(stepRoom(ROOM, 3, 1, 'right'), { x: 3, y: 1 });
  assert.deepEqual(stepRoom(ROOM, 1, 1, 'up'), { x: 1, y: 1 });
  assert.deepEqual(stepRoom(ROOM, 2, 1, 'left', new Set(['1,1'])), { x: 2, y: 1 });
});

test('unknown directions are harmless and only the doorway is the ending', () => {
  assert.deepEqual(stepRoom(ROOM, 2, 2, 'teleport'), { x: 2, y: 2 });
  assert.equal(isAtExit(EXIT.x, EXIT.y), true);
  assert.equal(isAtExit(START.x, START.y), false);
});

test(`${NODE_NAME} is exhaustive and deterministic across its three binary conditions`, () => {
  for (const atSeam of [false, true]) {
    for (const enteredFromWest of [false, true]) {
      for (const evenStep of [false, true]) {
        assert.equal(
          resolveRememberedSeam({ atSeam, enteredFromWest, evenStep }),
          atSeam && enteredFromWest && evenStep,
          `atSeam=${atSeam}, enteredFromWest=${enteredFromWest}, evenStep=${evenStep}`,
        );
      }
    }
  }
});

test('the authored edge reveals one shortcut without mutating the original room', () => {
  const revealed = revealShortcut(ROOM);
  assert.equal(revealed[SHORTCUT.y][SHORTCUT.x], '.');
  assert.equal(ROOM[SHORTCUT.y][SHORTCUT.x], '#');
  assert.deepEqual(revealed.slice(0, SHORTCUT.y), ROOM.slice(0, SHORTCUT.y));
});

test('a used-floor dead end is a clear failure state', () => {
  const deadEnd = ['###', '#..', '###'];
  assert.equal(isStuck(deadEnd, 1, 1, new Set(['1,1', '2,1'])), true);
  assert.equal(isStuck(deadEnd, 1, 1, new Set(['1,1'])), false);
});

test('a no-repeat route reaches the door and triggers the seam shortcut on step six', () => {
  const route = ['right', 'right', 'down', 'down', 'right', 'right', 'right', 'right', 'right', 'right', 'up', 'up'];
  let room = [...ROOM];
  let player = { ...START };
  let visited = new Set([tileKey(START.x, START.y)]);
  let seamOpenedAt = null;

  route.forEach((direction, index) => {
    const previous = player;
    player = stepRoom(room, player.x, player.y, direction, visited);
    assert.notDeepEqual(player, previous, `route is blocked at step ${index + 1}`);
    visited.add(tileKey(player.x, player.y));
    const step = index + 1;
    if (resolveRememberedSeam({
      atSeam: player.x === SEAM.x && player.y === SEAM.y,
      enteredFromWest: previous.y === SEAM.y && previous.x === SEAM.x - 1,
      evenStep: step % 2 === 0,
    })) {
      seamOpenedAt = step;
      room = revealShortcut(room);
    }
  });

  assert.equal(seamOpenedAt, 6);
  assert.equal(isAtExit(player.x, player.y), true);
  assert.equal(visited.size, route.length + 1);
});
