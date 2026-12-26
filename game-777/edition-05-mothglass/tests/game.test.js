import test from 'node:test';
import assert from 'node:assert/strict';
import { PATROL, ROOM, SILVER_PANES, createGame, mothPosition, step } from '../src/game.js';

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
  for (const direction of ['up', 'down', 'up', 'down', 'up', 'down', 'up', 'down', 'up', 'down']) {
    state = step(state, direction);
  }
  assert.equal(state.mothIndex, 0);
  assert.deepEqual(mothPosition(state), PATROL[0]);
});

test('every moth patrol and silver pane tile is walkable, and patrol steps are adjacent', () => {
  for (const point of [...PATROL, ...SILVER_PANES]) {
    assert.equal(ROOM[point.y][point.x], '.', `walkable tile at ${point.x},${point.y}`);
  }
  for (let i = 0; i < PATROL.length; i += 1) {
    const here = PATROL[i];
    const next = PATROL[(i + 1) % PATROL.length];
    assert.equal(Math.abs(here.x - next.x) + Math.abs(here.y - next.y), 1,
      `adjacent patrol step from ${here.x},${here.y} to ${next.x},${next.y}`);
  }
});

test('a silver pane rotates the courier input before movement', () => {
  const onPane = { ...createGame(), player: { x: 2, y: 5 } };
  const state = step(onPane, 'up');
  assert.deepEqual(state.player, { x: 3, y: 5 });
  assert.equal(state.turns, 1);
});

test('a blocked reflected step still costs no turn', () => {
  const onPane = { ...createGame(), player: { x: 2, y: 5 } };
  const blocked = step(onPane, 'left'); // left reflects to up, into a wall
  assert.equal(blocked, onPane);
  assert.equal(blocked.turns, 0);
  assert.equal(blocked.mothIndex, 0);
});

test('The Second Moth pauses the patrol when both actors occupy silver panes', () => {
  const approach = { ...createGame(), player: { x: 1, y: 5 }, mothIndex: 8 };
  const state = step(approach, 'right');
  assert.deepEqual(state.player, { x: 2, y: 5 });
  assert.equal(state.mothIndex, 8);
  assert.equal(state.lastEvent, 'PAUSE_FOR_REFLECTION');
  assert.equal(state.turns, 1);
});

test('Glass Flinch makes a silver moth retreat when the courier leaves silver', () => {
  const departure = { ...createGame(), player: { x: 2, y: 5 }, mothIndex: 3 };
  const state = step(departure, 'down'); // down turns left, off the pane
  assert.deepEqual(state.player, { x: 1, y: 5 });
  assert.equal(state.mothIndex, 2);
  assert.equal(state.lastEvent, 'GLASS_FLINCH');
});

test('The Reversed Orbit sends a non-silver moth backward when the courier leaves silver and increases distance', () => {
  const departure = { ...createGame(), player: { x: 2, y: 5 }, mothIndex: 0 };
  const state = step(departure, 'down'); // down reflects left, farther from the moth at (5,1)
  assert.deepEqual(state.player, { x: 1, y: 5 });
  assert.equal(state.mothIndex, PATROL.length - 1);
  assert.equal(state.lastEvent, 'REVERSED_ORBIT');
});

test('Out of Sync makes a non-silver moth leap when the courier lands on silver', () => {
  const approach = { ...createGame(), player: { x: 1, y: 5 }, mothIndex: 0 };
  const state = step(approach, 'right');
  assert.deepEqual(state.player, { x: 2, y: 5 });
  assert.equal(state.mothIndex, 2);
  assert.equal(state.lastEvent, 'OUT_OF_SYNC');
});

test('entering the moth tile is the single failure state', () => {
  // The move lands on the moth's silver pane and triggers its reflection pause.
  const beforeCapture = { ...createGame(), player: { x: 4, y: 1 }, mothIndex: 8 };
  const state = step(beforeCapture, 'down');
  assert.deepEqual(state.player, PATROL[8]);
  assert.equal(state.phase, 'caught');
  assert.equal(state.lastEvent, 'PAUSE_FOR_REFLECTION');
});

test('reaching the gold door completes the crossing and terminal states cannot move', () => {
  let state = createGame();
  for (let i = 0; i < 6; i += 1) state = step(state, 'right');
  assert.equal(state.phase, 'won');
  assert.equal(state.endingMoment, 'ONE_SHADOW');
  assert.equal(step(state, 'left'), state);
});

test('The Door Guest preserves the win and selects the two-shadow ending when the moth is on silver', () => {
  const beforeDoor = { ...createGame(), player: { x: 6, y: 7 }, mothIndex: 2 };
  const state = step(beforeDoor, 'right');
  assert.equal(state.phase, 'won');
  assert.equal(state.endingMoment, 'TWO_SHADOWS');
});
