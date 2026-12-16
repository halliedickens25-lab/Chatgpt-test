import test from 'node:test';
import assert from 'node:assert/strict';
import { generateMaze, isFloor, neighbors, floorCells } from '../prototype/src/maze.js';
import { makeRng } from '../prototype/src/rng.js';

const SEED = '777-VESTIBULE';

test('maze dimensions are forced odd and at least 5', () => {
  const maze = generateMaze(20, 14, makeRng(SEED));
  assert.equal(maze.w % 2, 1);
  assert.equal(maze.h % 2, 1);
  assert.ok(maze.w >= 5 && maze.h >= 5);

  const tiny = generateMaze(2, 2, makeRng(SEED));
  assert.equal(tiny.w, 5);
  assert.equal(tiny.h, 5);
});

test('same seed produces an identical maze', () => {
  const a = generateMaze(31, 21, makeRng(SEED));
  const b = generateMaze(31, 21, makeRng(SEED));
  assert.deepEqual(Array.from(a.cells), Array.from(b.cells));
});

test('different seeds produce different mazes', () => {
  const a = generateMaze(31, 21, makeRng('alpha'));
  const b = generateMaze(31, 21, makeRng('beta'));
  assert.notDeepEqual(Array.from(a.cells), Array.from(b.cells));
});

test('the border is always solid wall', () => {
  const maze = generateMaze(21, 15, makeRng(SEED));
  for (let x = 0; x < maze.w; x++) {
    assert.equal(isFloor(maze, x, 0), false, `top edge at ${x}`);
    assert.equal(isFloor(maze, x, maze.h - 1), false, `bottom edge at ${x}`);
  }
  for (let y = 0; y < maze.h; y++) {
    assert.equal(isFloor(maze, 0, y), false, `left edge at ${y}`);
    assert.equal(isFloor(maze, maze.w - 1, y), false, `right edge at ${y}`);
  }
});

test('every floor cell is reachable from the start (no orphan pockets)', () => {
  for (const seed of ['a', 'b', 'c', 'd', 'e']) {
    const maze = generateMaze(31, 21, makeRng(seed));
    const seen = new Set();
    const queue = [{ x: 1, y: 1 }];
    seen.add(1 * maze.w + 1);

    while (queue.length > 0) {
      const cur = queue.shift();
      for (const n of neighbors(maze, cur.x, cur.y)) {
        const key = n.y * maze.w + n.x;
        if (!seen.has(key)) {
          seen.add(key);
          queue.push(n);
        }
      }
    }

    const floors = floorCells(maze);
    assert.equal(seen.size, floors.length, `seed ${seed} left cells stranded`);
  }
});

test('loop punching creates cycles, so chases are not single-path', () => {
  const maze = generateMaze(31, 21, makeRng(SEED));
  const floors = floorCells(maze);

  // Count undirected floor-to-floor edges.
  let edges = 0;
  for (const c of floors) {
    if (isFloor(maze, c.x + 1, c.y)) edges++;
    if (isFloor(maze, c.x, c.y + 1)) edges++;
  }

  // A perfect maze is a spanning tree: edges === nodes - 1.
  assert.ok(
    edges > floors.length - 1,
    `expected loops (edges ${edges} vs nodes ${floors.length})`
  );
});
