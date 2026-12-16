// ASHBELL — edition 05 — deterministic tests for vault 0.
// Run with: npm test  (node --test, zero dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  start,
  step,
  MAP,
  TILE,
  COLS,
  ROWS,
  PLAYER_SPEED,
  HOLLOW_SPEED,
  TOUCH_RADIUS,
  SPAWN,
  PATROL,
  isSolid,
} from '../src/game.js';

test('map is a 15x9 rectangle with exactly one door', () => {
  assert.equal(MAP.length, ROWS);
  for (const row of MAP) assert.equal(row.length, COLS);
  const doors = MAP.join('').split('').filter((ch) => ch === 'D');
  assert.equal(doors.length, 1);
});

test('createGame: title state, spawn and patrol start pinned', () => {
  const g = createGame();
  assert.equal(g.state, 'title');
  assert.deepEqual(g.player, { x: SPAWN.x, y: SPAWN.y });
  assert.deepEqual(g.hollow, { x: PATROL.min, y: PATROL.y, dir: 1 });
  assert.equal(isSolid(0, 0), true);
  assert.equal(isSolid(1, 1), false);
});

test('start enters play', () => {
  const g = createGame();
  start(g);
  assert.equal(g.state, 'play');
});

test('STEP: player walks east at PLAYER_SPEED', () => {
  const g = createGame();
  start(g);
  step(g, 1, { dx: 1, dy: 0 });
  assert.equal(g.player.x, SPAWN.x + PLAYER_SPEED);
  assert.equal(g.player.y, SPAWN.y);
});

test('STEP: diagonal input is normalized to one unit of speed', () => {
  const g = createGame();
  start(g);
  step(g, 1, { dx: 1, dy: 1 });
  assert.ok(Math.abs(g.player.x - (SPAWN.x + PLAYER_SPEED / Math.SQRT2)) < 1e-9);
  assert.ok(Math.abs(g.player.y - (SPAWN.y + PLAYER_SPEED / Math.SQRT2)) < 1e-9);
});

test('STEP: oversized input is clamped, not multiplied', () => {
  const g = createGame();
  start(g);
  g.player.x = 72; // open centre of the vault, no walls on either axis
  g.player.y = 72;
  step(g, 1, { dx: 3, dy: 4 });
  assert.ok(Math.abs(g.player.x - (72 + PLAYER_SPEED * 0.6)) < 1e-9);
  assert.ok(Math.abs(g.player.y - (72 + PLAYER_SPEED * 0.8)) < 1e-9);
});

test('walls block the player (pillar wall is solid)', () => {
  const g = createGame();
  start(g);
  g.player.x = 80; // tile (5,2), just east of the west pillar block
  g.player.y = 40;
  for (let i = 0; i < 10; i++) step(g, 0.1, { dx: -1, dy: 0 });
  assert.equal(g.player.x, 80); // never entered tile (4,2) = '#'
  assert.equal(g.player.y, 40);
});

test('the Hollow patrols and flips at the ends of its circuit', () => {
  const g = createGame();
  start(g);
  step(g, 4, { dx: 0, dy: 0 });
  assert.equal(g.hollow.x, PATROL.min + HOLLOW_SPEED * 4); // exactly the east end
  assert.equal(g.hollow.dir, 1);
  step(g, 0.1, { dx: 0, dy: 0 });
  assert.equal(g.hollow.x, PATROL.max); // clamped, turned around
  assert.equal(g.hollow.dir, -1);
  step(g, 1, { dx: 0, dy: 0 });
  assert.equal(g.hollow.x, PATROL.max - HOLLOW_SPEED);
});

test('one failure: contact with the Hollow => taken', () => {
  const g = createGame();
  start(g);
  g.player.x = g.hollow.x + TOUCH_RADIUS / 2;
  g.player.y = g.hollow.y;
  step(g, 0.1, { dx: 0, dy: 0 });
  assert.equal(g.state, 'taken');
});

test('taken run restarts fresh', () => {
  const g = createGame();
  start(g);
  g.player.x = g.hollow.x + TOUCH_RADIUS / 2;
  g.player.y = g.hollow.y;
  step(g, 0.1, { dx: 0, dy: 0 });
  assert.equal(g.state, 'taken');
  start(g);
  assert.equal(g.state, 'play');
  assert.deepEqual(g.player, { x: SPAWN.x, y: SPAWN.y });
  assert.deepEqual(g.hollow, { x: PATROL.min, y: PATROL.y, dir: 1 });
});

test('goal: stepping onto the door tile opens the door', () => {
  const g = createGame();
  start(g);
  g.player.x = 7.5 * TILE; // above the door, tile (7,7)
  g.player.y = 7.5 * TILE;
  step(g, 0.2, { dx: 0, dy: 1 });
  assert.equal(g.state, 'open');
});

test('nothing moves while the game is not playing', () => {
  const g = createGame();
  step(g, 1, { dx: 1, dy: 0 });
  assert.equal(g.state, 'title');
  assert.deepEqual(g.player, { x: SPAWN.x, y: SPAWN.y });
  step(g, -1, { dx: 1, dy: 0 }); // negative dt is a no-op
  assert.deepEqual(g.player, { x: SPAWN.x, y: SPAWN.y });
});
