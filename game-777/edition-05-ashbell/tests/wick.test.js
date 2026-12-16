// THE WICK ROAD — the maze rule: walking burns wick, the light is the clock.
// Run with: npm test  (node --test, zero dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  start,
  step,
  WICK_MAX,
  WICK_PER_PX,
  PLAYER_SPEED,
} from '../src/game.js';

test('THE WICK ROAD: walking burns wick in proportion to distance', () => {
  const g = createGame();
  start(g);
  step(g, 1, { dx: 1, dy: 0 }); // 48px walked
  assert.equal(g.wick, WICK_MAX - 48 * WICK_PER_PX);
});

test('THE WICK ROAD: standing still is free while the Hollow is far — the Hollow is not', () => {
  const g = createGame();
  start(g);
  g.player.x = 216; // far corner, outside the Hollow's earshot
  g.player.y = 24;
  for (let i = 0; i < 10; i++) step(g, 0.1, { dx: 0, dy: 0 });
  assert.equal(g.wick, WICK_MAX);
  assert.ok(Math.abs(g.hollow.x - 88) < 1e-9); // it kept patrolling
});

test('THE WICK ROAD: pushing against a wall burns nothing but the silence — only distance costs', () => {
  const g = createGame();
  start(g);
  g.player.x = 216; // against the east wall, far from the patrol line
  g.player.y = 24;
  for (let i = 0; i < 10; i++) step(g, 0.1, { dx: 1, dy: 0 });
  assert.equal(g.player.x, 216); // blocked
  assert.equal(g.wick, WICK_MAX);
});

test('THE WICK ROAD: when the light dies, the dark takes its tithe', () => {
  const g = createGame();
  start(g);
  g.wick = 0.01;
  step(g, 1, { dx: 1, dy: 0 }); // walks 48px, burns 1.44 — more than is left
  assert.equal(g.state, 'taken');
  assert.equal(g.lastCause, 'dark');
  assert.equal(g.wick, 0);
});

test('THE WICK ROAD: a full tank buys a window pinned between 6s and 20s of walking', () => {
  const seconds = WICK_MAX / (PLAYER_SPEED * WICK_PER_PX);
  assert.ok(seconds > 6 && seconds < 20, `tank = ${seconds.toFixed(1)}s of walking`);
});

test('THE WICK ROAD: the door pays out a full tank when the Hollow is far', () => {
  const g = createGame();
  start(g);
  g.player.x = 120;
  g.player.y = 120;
  g.wick = 5;
  step(g, 0.2, { dx: 0, dy: 1 }); // onto the door tile
  assert.equal(g.state, 'open');
  assert.equal(g.tithe, false);
  assert.equal(g.titheCut, 0);
  assert.equal(g.wick, WICK_MAX);
});

test('THE WICK ROAD: descending keeps the payout; dying restarts the run', () => {
  const g = createGame();
  start(g);
  g.player.x = 120;
  g.player.y = 120;
  g.wick = 5;
  step(g, 0.2, { dx: 0, dy: 1 }); // door pays out
  start(g); // descend
  assert.equal(g.state, 'play');
  assert.equal(g.depth, 1);
  assert.equal(g.wick, WICK_MAX);
  g.wick = 0.01;
  step(g, 1, { dx: 1, dy: 0 });
  assert.equal(g.state, 'taken');
  start(g); // fresh run
  assert.equal(g.depth, 0);
  assert.equal(g.wick, WICK_MAX);
});
