// THE SILENCE TOLL — decision node 2 of edition 05.
//
// One sentence: while the Hollow is within earshot and you hold still,
// the dark charges for the silence — wick burns while you wait.
//
// Finite states (still / moving x earshot / far, boundary strictly less
// than EARSHOT_RADIUS), deterministic.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  start,
  step,
  hollowInEarshot,
  WICK_MAX,
  EARSHOT_RADIUS,
  SILENCE_RATE,
  WICK_PER_PX,
} from '../src/game.js';

test('THE SILENCE TOLL: earshot is a finite state with a strict boundary', () => {
  assert.equal(hollowInEarshot(0, 0, EARSHOT_RADIUS - 0.01, 0), true);
  assert.equal(hollowInEarshot(0, 0, EARSHOT_RADIUS, 0), false);
  assert.equal(hollowInEarshot(0, 0, EARSHOT_RADIUS + 0.01, 0), false);
});

test('THE SILENCE TOLL: holding still while the Hollow is in earshot burns wick', () => {
  const g = createGame();
  start(g);
  for (let i = 0; i < 8; i++) {
    g.hollow.x = 30; // re-pin: within earshot of the spawn corner
    g.hollow.y = 40;
    step(g, 0.25, { dx: 0, dy: 0 });
  }
  assert.equal(g.wick, WICK_MAX - 8 * 0.25 * SILENCE_RATE); // exact: 0.25s steps
});

test('THE SILENCE TOLL: moving while the Hollow is in earshot pays only the road toll', () => {
  const g = createGame();
  start(g);
  for (let i = 0; i < 2; i++) {
    g.hollow.x = 30;
    g.hollow.y = 40; // stays in earshot of the player's walk east
    step(g, 0.25, { dx: 1, dy: 0 });
  }
  // 2 x 12px walked = 24px of road toll, zero silence.
  assert.ok(Math.abs(g.wick - (WICK_MAX - 24 * WICK_PER_PX)) < 1e-9);
});

test('THE SILENCE TOLL: holding still while the Hollow is far is free', () => {
  const g = createGame();
  start(g);
  g.player.x = 216;
  g.player.y = 24;
  for (let i = 0; i < 8; i++) step(g, 0.25, { dx: 0, dy: 0 });
  assert.equal(g.wick, WICK_MAX);
});

test('THE SILENCE TOLL: the charge stops the moment one of you moves out of it', () => {
  const g = createGame();
  start(g);
  g.hollow.x = 30;
  g.hollow.y = 40;
  step(g, 0.25, { dx: 0, dy: 0 }); // charged 0.25
  assert.equal(g.wick, WICK_MAX - 0.25 * SILENCE_RATE);
  g.player.x = 216; // you flee the corner (test state move)
  g.player.y = 24;
  step(g, 0.25, { dx: 0, dy: 0 }); // far now — free
  assert.equal(g.wick, WICK_MAX - 0.25 * SILENCE_RATE);
});
