import test from 'node:test';
import assert from 'node:assert/strict';
import { EXIT, ROOM, START, isAtExit, stepRoom } from '../src/room.js';

test('the first room is a closed, rectangular 11 by 9 map', () => {
  assert.equal(ROOM.length, 9);
  assert.ok(ROOM.every((row) => row.length === 11));
  assert.ok(ROOM[0].startsWith('##') && ROOM[0].endsWith('##'));
  assert.equal(ROOM[START.y][START.x], '.');
  assert.equal(ROOM[EXIT.y][EXIT.x], '.');
});

test('walking changes position by one open tile and never enters a wall', () => {
  assert.deepEqual(stepRoom(ROOM, START.x, START.y, 'right'), { x: 2, y: 1 });
  assert.deepEqual(stepRoom(ROOM, 3, 1, 'right'), { x: 3, y: 1 });
  assert.deepEqual(stepRoom(ROOM, 1, 1, 'up'), { x: 1, y: 1 });
});

test('unknown directions are harmless and the doorway is the one ending', () => {
  assert.deepEqual(stepRoom(ROOM, 2, 2, 'teleport'), { x: 2, y: 2 });
  assert.equal(isAtExit(EXIT.x, EXIT.y), true);
  assert.equal(isAtExit(START.x, START.y), false);
});

test('a player can reach the doorway using only walking', () => {
  const queue = [[START.x, START.y]];
  const seen = new Set([`${START.x},${START.y}`]);
  const directions = ['up', 'down', 'left', 'right'];
  let found = false;
  for (let index = 0; index < queue.length; index += 1) {
    const [x, y] = queue[index];
    if (isAtExit(x, y)) { found = true; break; }
    for (const direction of directions) {
      const next = stepRoom(ROOM, x, y, direction);
      const key = `${next.x},${next.y}`;
      if (!seen.has(key)) { seen.add(key); queue.push([next.x, next.y]); }
    }
  }
  assert.equal(found, true);
});
