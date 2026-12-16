// THE HOLLOW'S TITHE — decision node 1 — and THE DOUBLE TITHE — node 4.
//
// Node 1, one sentence: if the Hollow is near when you reach the door, it
// takes its tithe out of the payout — you enter the next vault one cut dimmer.
//
// Node 4, one sentence: reach the door while the Hollow is near and your
// light is guttering, and the door takes a double tithe.
//
// Finite states (near / far x bright / guttering, boundaries strict),
// deterministic, no randomness in the decision itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  start,
  step,
  hollowIsNear,
  WICK_MAX,
  TITHE_RADIUS,
  TITHE_CUT,
  GUTTER_WICK,
} from '../src/game.js';

// Reach the door with the Hollow at a chosen spot. step() moves the player
// first, then the Hollow (patrol or — when guttering — the hunt), so pick
// spots with that in mind.
function reachDoor(g, hollowX, hollowY) {
  g.player.x = 120;
  g.player.y = 120; // just above the door tile (7,8)
  g.hollow.x = hollowX;
  g.hollow.y = hollowY;
  g.hollow.dir = 1;
  step(g, 0.2, { dx: 0, dy: 1 });
}

test("THE HOLLOW'S TITHE: near/far is a finite state with a strict boundary", () => {
  assert.equal(hollowIsNear(0, 0, TITHE_RADIUS - 0.01, 0), true);
  assert.equal(hollowIsNear(0, 0, TITHE_RADIUS, 0), false);
  assert.equal(hollowIsNear(0, 0, TITHE_RADIUS + 0.01, 0), false);
});

test("THE HOLLOW'S TITHE: the Hollow far from the door takes nothing", () => {
  const g = createGame();
  start(g);
  reachDoor(g, 56, 72); // patrol start — far from the door
  assert.equal(g.state, 'open');
  assert.equal(g.tithe, false);
  assert.equal(g.titheCut, 0);
  assert.equal(g.wick, WICK_MAX);
});

test("THE HOLLOW'S TITHE: the Hollow near the door takes its single cut of the payout", () => {
  const g = createGame();
  start(g);
  reachDoor(g, 90, 120); // near (but not touching) the door tile, bright lantern
  assert.equal(g.state, 'open');
  assert.equal(g.tithe, true);
  assert.equal(g.titheCut, TITHE_CUT);
  assert.equal(g.wick, WICK_MAX - TITHE_CUT);
});

test("THE HOLLOW'S TITHE: the cut carries into the next vault", () => {
  const g = createGame();
  start(g);
  reachDoor(g, 90, 120);
  assert.equal(g.tithe, true);
  start(g); // descend
  assert.equal(g.state, 'play');
  assert.equal(g.depth, 1);
  assert.equal(g.wick, WICK_MAX - TITHE_CUT); // one cut dimmer
});

test("THE HOLLOW'S TITHE: contact still fires before the door — being caught is not a tithe", () => {
  const g = createGame();
  start(g);
  reachDoor(g, 112, 132); // after its patrol move it lands within TOUCH_RADIUS
  assert.equal(g.state, 'taken');
  assert.equal(g.lastCause, 'hollow');
  assert.equal(g.tithe, false);
});

test('THE DOUBLE TITHE: near AND guttering at the door takes double', () => {
  const g = createGame();
  start(g);
  g.wick = 2; // arriving guttering (below GUTTER_WICK)
  reachDoor(g, 90, 120);
  assert.equal(g.state, 'open');
  assert.equal(g.tithe, true);
  assert.equal(g.titheCut, 2 * TITHE_CUT);
  assert.equal(g.wick, WICK_MAX - 2 * TITHE_CUT);
});

test('THE DOUBLE TITHE: guttering but far at the door pays full — both conditions must coincide', () => {
  const g = createGame();
  start(g);
  g.wick = 2; // guttering, but the Hollow is far (it hunts, it does not arrive)
  reachDoor(g, 56, 72);
  assert.equal(g.state, 'open');
  assert.equal(g.tithe, false);
  assert.equal(g.titheCut, 0);
  assert.equal(g.wick, WICK_MAX);
});

test('THE DOUBLE TITHE: near but bright at the door takes the single cut — both conditions must coincide', () => {
  const g = createGame();
  start(g);
  assert.ok(g.wick > GUTTER_WICK);
  reachDoor(g, 90, 120);
  assert.equal(g.titheCut, TITHE_CUT);
});
