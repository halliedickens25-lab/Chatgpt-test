import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COLS,
  DIRECTIONS,
  MAP,
  MARKER_PATH,
  RACK,
  ROWS,
  START,
  cellAt,
  createGame,
  markerAt,
  resetGame,
  roll,
} from '../src/game.js';

const sequence = (state, directions) => directions.reduce((next, direction) => roll(next, direction), state);

const safeRoute = [
  'right', 'right',
  'down', 'down',
  'right', 'right', 'right', 'right',
  'down', 'down', 'down', 'down', 'down', 'down', 'down', 'down',
];

test('the fixed Table One is a bounded 9 by 13 maze with a legal start and rack', () => {
  assert.equal(MAP.length, ROWS);
  assert.ok(MAP.every((row) => row.length === COLS));
  assert.equal(cellAt(START.x, START.y), '.');
  assert.equal(cellAt(RACK.x, RACK.y), '.');
  assert.equal(cellAt(-1, 0), '#');
  assert.equal(cellAt(COLS, ROWS), '#');
  assert.ok(MARKER_PATH.every(({ x, y }) => cellAt(x, y) === '.'));
});

test('a rail blocks a roll without advancing the Marker or spending a roll', () => {
  const start = createGame();
  const blocked = roll(start, 'up');
  assert.equal(blocked.event, 'blocked');
  assert.equal(blocked.rolls, 0);
  assert.equal(blocked.markerIndex, start.markerIndex);
  assert.deepEqual(blocked.player, START);
  assert.deepEqual(markerAt(blocked), markerAt(start));
});

test('a legal roll moves one tile and advances the Marker along its deterministic lap', () => {
  const next = roll(createGame(), 'right');
  assert.deepEqual(next.player, { x: 2, y: 1 });
  assert.equal(next.rolls, 1);
  assert.equal(next.markerIndex, 1);
  assert.deepEqual(markerAt(next), { x: 4, y: 6 });
  assert.equal(next.event, 'rolled');
});

test('rolling onto the Marker is the single failure state', () => {
  const setup = { ...createGame(), player: { x: 4, y: 5 }, markerIndex: 1 };
  const result = roll(setup, 'down');
  assert.equal(result.status, 'caught');
  assert.equal(result.event, 'caught');
  assert.equal(result.rolls, 1);
  assert.deepEqual(result.player, { x: 4, y: 6 });
});

test('the Marker can catch a player by moving onto their new tile', () => {
  const setup = { ...createGame(), player: { x: 4, y: 5 }, markerIndex: 0 };
  const result = roll(setup, 'down');
  assert.equal(result.status, 'caught');
  assert.equal(result.markerIndex, 1);
  assert.deepEqual(markerAt(result), { x: 4, y: 6 });
});

test('the upper rail route reaches the rack without touching the Marker', () => {
  const result = sequence(createGame(), safeRoute);
  assert.equal(result.status, 'won');
  assert.equal(result.event, 'won');
  assert.deepEqual(result.player, RACK);
  assert.equal(result.rolls, safeRoute.length);
});

test('caught and won states are frozen until a clean retry', () => {
  const caught = roll({ ...createGame(), player: { x: 4, y: 5 }, markerIndex: 1 }, 'down');
  const frozen = roll(caught, 'left');
  assert.equal(frozen, caught);

  const won = sequence(createGame(), safeRoute);
  assert.equal(roll(won, 'left'), won);

  const restarted = resetGame();
  assert.deepEqual(restarted, createGame());
  assert.equal(restarted.status, 'playing');
  assert.equal(restarted.rolls, 0);
  assert.equal(restarted.freeCushionUsed, false);
  assert.equal(restarted.thirdRailUsed, false);
  assert.equal(restarted.shortRailUsed, false);
});

test('identical input sequences produce identical states', () => {
  const first = sequence(createGame(), safeRoute.slice(0, 9));
  const second = sequence(createGame(), safeRoute.slice(0, 9));
  assert.deepEqual(first, second);
  assert.equal(Object.keys(DIRECTIONS).length, 4);
});
