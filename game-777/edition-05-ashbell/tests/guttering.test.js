// THE GUTTERING — decision node 3 of edition 05.
//
// One sentence: while the lantern gutters and the Hollow can see the
// light, it walks through the stone straight at you.
//
// Finite states (guttering / bright x seen / unseen, boundary strictly
// less than SIGHT_RADIUS), deterministic. It is not a body: the hunt
// passes through walls; breaking its sight returns it to its circuit.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  start,
  step,
  tileAt,
  WICK_MAX,
  GUTTER_WICK,
  HUNT_SPEED,
  PATROL,
} from '../src/game.js';

test('THE GUTTERING: bright lantern + the Hollow near => it keeps its patrol', () => {
  const g = createGame();
  start(g);
  step(g, 0.5, { dx: 0, dy: 0 });
  assert.equal(g.hunting, false);
  assert.equal(g.hollow.y, PATROL.y);
  assert.ok(g.hollow.x > PATROL.min); // patrolling, not homing
});

test('THE GUTTERING: guttering lantern + the Hollow far => it keeps its patrol', () => {
  const g = createGame();
  start(g);
  g.wick = 1; // guttering
  g.player.x = 216; // far corner — beyond sight
  g.player.y = 24;
  step(g, 0.5, { dx: 0, dy: 0 });
  assert.equal(g.hunting, false);
  assert.equal(g.hollow.y, PATROL.y);
});

test('THE GUTTERING: both conditions => it leaves the patrol and comes at you', () => {
  const g = createGame();
  start(g);
  g.wick = 1; // guttering (and still above zero)
  // spawn corner vs patrol start: 57.6px — seen and in earshot
  step(g, 0.5, { dx: 0, dy: 0 });
  assert.equal(g.hunting, true);
  // it moved toward the player: up and left of its patrol line
  assert.ok(g.hollow.y < PATROL.y);
  assert.ok(g.hollow.x < PATROL.min + 20);
});

test('THE GUTTERING: the hunt walks through the stone', () => {
  const g = createGame();
  start(g);
  g.wick = 2;
  g.player.x = 24;
  g.player.y = 120; // behind the west pillar block from the Hollow
  g.hollow.x = 56;
  g.hollow.y = 72;
  step(g, 0.5, { dx: 0, dy: 0 });
  assert.equal(g.hunting, true);
  const tx = Math.floor(g.hollow.x / 16);
  const ty = Math.floor(g.hollow.y / 16);
  assert.equal(tileAt(tx, ty), '#'); // inside the pillar — no body, no wall
});

test('THE GUTTERING: breaking its sight returns it to its circuit', () => {
  const g = createGame();
  start(g);
  g.wick = 1;
  step(g, 0.1, { dx: 0, dy: 0 });
  assert.equal(g.hunting, true);
  g.player.x = 216; // flee beyond sight
  g.player.y = 24;
  step(g, 0.1, { dx: 0, dy: 0 });
  assert.equal(g.hunting, false);
  // back on the circuit: y settles toward the patrol line again
  assert.ok(g.hollow.y > 60);
  assert.ok(g.hollow.y <= PATROL.y);
});

test('THE GUTTERING: the hunt is slower than you (36 < 48) — escape is possible', () => {
  assert.ok(HUNT_SPEED < 48);
  assert.ok(WICK_MAX > GUTTER_WICK);
});
