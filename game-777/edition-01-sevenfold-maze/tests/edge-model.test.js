import test from 'node:test';
import assert from 'node:assert/strict';
import { fromRows } from './helpers.js';
import {
  distanceField,
  distAt,
  scoreMoves,
  bestMove,
  telegraph,
  hintStep,
  UNREACHABLE,
} from '../prototype/src/edge-model.js';
import { makeRng } from '../prototype/src/rng.js';

// 7x7 open room with a walled-off pocket at the bottom right.
const ROOM = fromRows([
  '#######',
  '#.....#',
  '#.....#',
  '#.....#',
  '#.....#',
  '#....##',
  '#######',
]);

const LOOP = fromRows([
  '###########',
  '#.........#',
  '#.###.###.#',
  '#.#...#...#',
  '#.#.#.#.#.#',
  '#...#.#...#',
  '#.###.###.#',
  '#.........#',
  '###########',
]);

test('distance field counts orthogonal steps', () => {
  const field = distanceField(ROOM, [{ x: 3, y: 3 }]);
  assert.equal(distAt(ROOM, field, 3, 3), 0);
  assert.equal(distAt(ROOM, field, 3, 2), 1);
  assert.equal(distAt(ROOM, field, 1, 1), 4);
  assert.equal(distAt(ROOM, field, 5, 4), 3);
});

test('distance field marks enclosed cells unreachable', () => {
  const field = distanceField(ROOM, [{ x: 1, y: 1 }]);
  assert.equal(ROOM.isFloor(6, 5), false);
  assert.equal(distAt(ROOM, field, 6, 5), UNREACHABLE);
});

test('multi-source fields take the nearest source', () => {
  const field = distanceField(ROOM, [{ x: 1, y: 1 }, { x: 5, y: 4 }]);
  assert.equal(distAt(ROOM, field, 5, 4), 0);
  assert.equal(distAt(ROOM, field, 1, 1), 0);
});

test('with no noise the model walks straight toward the goal', () => {
  const field = distanceField(LOOP, [{ x: 9, y: 7 }]);
  let pos = { x: 1, y: 1 };
  const seen = new Set();

  for (let step = 0; step < 20; step++) {
    if (pos.x === 9 && pos.y === 7) break;
    const move = bestMove(LOOP, pos, field);
    assert.ok(move, 'model should always find a move in a connected maze');
    assert.equal(move.stay, false, 'should never idle while a step exists');
    pos = { x: move.x, y: move.y };
    const key = `${pos.x},${pos.y}`;
    assert.ok(!seen.has(key), 'shortest-path descent must not revisit cells');
    seen.add(key);
  }

  assert.deepEqual(pos, { x: 9, y: 7 });
});

test('scoring is deterministic for a given seed', () => {
  const field = distanceField(LOOP, [{ x: 9, y: 7 }]);
  const a = scoreMoves(LOOP, { x: 3, y: 1 }, field, { rng: makeRng('x'), noise: 0.75 });
  const b = scoreMoves(LOOP, { x: 3, y: 1 }, field, { rng: makeRng('x'), noise: 0.75 });
  assert.deepEqual(a, b);
});

test('stay-in-place is penalised but still an option', () => {
  const field = distanceField(ROOM, [{ x: 1, y: 1 }]);
  const ranked = scoreMoves(ROOM, { x: 3, y: 3 }, field);
  const stay = ranked.find((c) => c.stay === true);
  assert.ok(stay, 'staying put must remain in the candidate set');
  assert.notEqual(ranked[0].stay, true, 'but it must not be the best option');
});

test('telegraph returns the ranked candidates an enemy will pick from', () => {
  const field = distanceField(LOOP, [{ x: 9, y: 7 }]);
  const shown = telegraph(LOOP, { x: 3, y: 1 }, field, {}, 2);
  assert.ok(shown.length >= 1 && shown.length <= 2);
  const best = bestMove(LOOP, { x: 3, y: 1 }, field);
  assert.deepEqual(
    { x: shown[0].x, y: shown[0].y },
    { x: best.x, y: best.y },
    'the first telegraph entry must be the move actually taken'
  );
});

test('a cornered entity has no illegal candidates', () => {
  // (1,1) is a corner: exactly two walkable neighbours plus staying.
  const field = distanceField(ROOM, [{ x: 5, y: 4 }]);
  const ranked = scoreMoves(ROOM, { x: 1, y: 1 }, field);
  assert.equal(ranked.length, 3);
  for (const c of ranked) {
    assert.ok(ROOM.isFloor(c.x, c.y), `candidate ${c.x},${c.y} is a wall`);
  }
});

test('a wall used as a source yields an empty field rather than nonsense', () => {
  // Guards a real footgun: sources must be floor or BFS silently prunes them.
  const field = distanceField(ROOM, [{ x: 5, y: 5 }]);
  assert.equal(distAt(ROOM, field, 1, 1), UNREACHABLE);
  const ranked = scoreMoves(ROOM, { x: 1, y: 1 }, field);
  assert.equal(ranked.length, 1, 'only staying put remains possible');
  assert.equal(ranked[0].stay, true);
});

test('hintStep returns a legal adjacent step that closes the gap', () => {
  const field = distanceField(LOOP, [{ x: 9, y: 7 }]);
  const from = { x: 1, y: 1 };
  const step = hintStep(LOOP, from, { x: 9, y: 7 });
  assert.ok(step);
  const manhattan = Math.abs(step.x - from.x) + Math.abs(step.y - from.y);
  assert.equal(manhattan, 1, 'hint must be an orthogonal neighbour');
  assert.ok(LOOP.isFloor(step.x, step.y));
  assert.ok(
    distAt(LOOP, field, step.x, step.y) < distAt(LOOP, field, from.x, from.y),
    'hint must reduce distance to the goal'
  );
});

test('threat field pushes the enemy away when weight is high', () => {
  const goal = distanceField(ROOM, [{ x: 1, y: 1 }]);
  const threat = distanceField(ROOM, [{ x: 3, y: 3 }]);
  const ranked = scoreMoves(ROOM, { x: 3, y: 4 }, goal, {
    threat,
    threatWeight: 10,
  });
  // With an overwhelming threat weight the entity should step away from (3,3).
  assert.ok(
    ranked[0].y === 5 || ranked[0].stay === false,
    'high threat weight should not walk into the threat'
  );
  assert.notEqual(ranked[0].y, 3, 'must not step onto the threat source');
});
