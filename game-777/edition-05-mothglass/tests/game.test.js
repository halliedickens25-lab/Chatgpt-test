import test from 'node:test';
import assert from 'node:assert/strict';
import { PATROL, createGame, mothPosition, step } from '../src/game.js';

test('a clear step moves the courier and advances the moth one patrol mark', () => {
  const start = createGame();
  const next = step(start, 'up');
  assert.deepEqual(next.player, { x: 1, y: 6 });
  assert.equal(next.turns, 1);
  assert.equal(next.mothIndex, 1);
  assert.deepEqual(mothPosition(next), PATROL[1]);
});

test('a blocked step costs no turn and does not advance the moth', () => {
  const start = createGame();
  const blocked = step(start, 'left');
  assert.equal(blocked, start);
  assert.equal(blocked.turns, 0);
  assert.equal(blocked.mothIndex, 0);
});

test('the room has a deterministic patrol loop', () => {
  let state = createGame();
  for (const direction of ['up', 'down', 'up', 'down', 'up', 'down', 'up', 'down']) {
    state = step(state, direction);
  }
  assert.equal(state.mothIndex, 0);
  assert.deepEqual(mothPosition(state), PATROL[0]);
});

test('entering the moth tile is the single failure state', () => {
  // Finite, explicit edge state: from (5,2), step up while the patrol wraps to (5,1).
  const beforeCapture = { player: { x: 5, y: 2 }, mothIndex: PATROL.length - 1, turns: 11, phase: 'playing' };
  const state = step(beforeCapture, 'up');
  assert.deepEqual(state.player, PATROL[0]);
  assert.equal(state.phase, 'caught');
});

test('reaching the gold door completes the crossing and terminal states cannot move', () => {
  let state = createGame();
  for (let i = 0; i < 6; i += 1) state = step(state, 'right');
  assert.equal(state.phase, 'won');
  assert.equal(step(state, 'left'), state);
});
