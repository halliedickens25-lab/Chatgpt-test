import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DOUBLE_POCKET,
  FREE_CUSHION,
  NODE_CATALOG,
  SHORT_RAIL,
  THIRD_RAIL,
  evaluateDoublePocket,
  evaluateFreeCushion,
  evaluateShortRail,
  evaluateThirdRail,
} from '../src/edges.js';
import { createGame, roll } from '../src/game.js';

test('the four authored nodes have names and exactly one-sentence rules', () => {
  assert.equal(NODE_CATALOG.length, 4);
  assert.deepEqual(NODE_CATALOG.map((node) => node.id), [
    'free-cushion',
    'third-rail',
    'short-rail',
    'double-pocket',
  ]);
  for (const node of NODE_CATALOG) {
    assert.ok(node.name.length > 0);
    assert.equal(node.oneSentence.trim().endsWith('.'), true);
    assert.equal(node.oneSentence.split('. ').length, 1);
  }
});

test('Free Cushion has an exhaustive 8-state truth table', () => {
  for (const banked of [false, true]) {
    for (const markerAtEnd of [false, true]) {
      for (const alreadyUsed of [false, true]) {
        const result = evaluateFreeCushion({ banked, markerAtEnd, alreadyUsed });
        const expected = banked && markerAtEnd && !alreadyUsed;
        assert.equal(result.triggered, expected);
        assert.equal(result.nodeId, expected ? FREE_CUSHION.id : null);
        assert.equal(result.usedNext, alreadyUsed || expected);
      }
    }
  }
});

test('Third Rail has an exhaustive 16-state truth table', () => {
  for (const banked of [false, true]) {
    for (const markerAtMidpoint of [false, true]) {
      for (const thirdSquareOpen of [false, true]) {
        for (const alreadyUsed of [false, true]) {
          const result = evaluateThirdRail({ banked, markerAtMidpoint, thirdSquareOpen, alreadyUsed });
          const expected = banked && markerAtMidpoint && thirdSquareOpen && !alreadyUsed;
          assert.equal(result.triggered, expected);
          assert.equal(result.nodeId, expected ? THIRD_RAIL.id : null);
          assert.equal(result.usedNext, alreadyUsed || expected);
        }
      }
    }
  }
});

test('Short Rail has an exhaustive 32-state truth table', () => {
  for (const bankAttempt of [false, true]) {
    for (const firstSquareOpen of [false, true]) {
      for (const secondSquareOpen of [false, true]) {
        for (const markerAtMidpoint of [false, true]) {
          for (const alreadyUsed of [false, true]) {
            const result = evaluateShortRail({
              bankAttempt,
              firstSquareOpen,
              secondSquareOpen,
              markerAtMidpoint,
              alreadyUsed,
            });
            const expected = bankAttempt && firstSquareOpen && !secondSquareOpen && markerAtMidpoint && !alreadyUsed;
            assert.equal(result.triggered, expected);
            assert.equal(result.nodeId, expected ? SHORT_RAIL.id : null);
            assert.equal(result.usedNext, alreadyUsed || expected);
          }
        }
      }
    }
  }
});

test('Double Pocket has an exhaustive 4-state truth table', () => {
  for (const reachedRack of [false, true]) {
    for (const markerAtEnd of [false, true]) {
      const result = evaluateDoublePocket({ reachedRack, markerAtEnd });
      const expected = reachedRack && markerAtEnd;
      assert.equal(result.triggered, expected);
      assert.equal(result.nodeId, expected ? DOUBLE_POCKET.id : null);
      assert.equal(result.ending, expected ? DOUBLE_POCKET.id : 'clean-rack');
    }
  }
});

test('a banked roll at the Marker’s endpoint invokes Free Cushion once', () => {
  const setup = { ...createGame(), player: { x: 3, y: 3 }, markerIndex: 0 };
  const first = roll(setup, 'left');
  assert.equal(first.event, 'node');
  assert.equal(first.nodeId, FREE_CUSHION.id);
  assert.equal(first.freeCushionUsed, true);
  assert.equal(first.markerIndex, 0);
  assert.deepEqual(first.player, { x: 3, y: 1 });

  const next = roll(first, 'down');
  assert.equal(next.event, 'rolled');
  assert.equal(next.nodeId, null);
  assert.equal(next.markerIndex, 1);
  assert.equal(next.freeCushionUsed, true);
});

test('a bank at mid-lap reaches the third square once per run', () => {
  const setup = { ...createGame(), player: { x: 7, y: 1 }, markerIndex: 1 };
  const first = roll(setup, 'right');
  assert.equal(first.event, 'node');
  assert.equal(first.nodeId, THIRD_RAIL.id);
  assert.equal(first.thirdRailUsed, true);
  assert.deepEqual(first.player, { x: 7, y: 4 });
  assert.equal(first.markerIndex, 2);

  const second = roll({ ...setup, thirdRailUsed: true }, 'right');
  assert.equal(second.event, 'banked');
  assert.equal(second.nodeId, null);
  assert.deepEqual(second.player, { x: 7, y: 3 });
});

test('Short Rail gives one square when a mid-lap bank lane has exactly one open tile', () => {
  const setup = { ...createGame(), player: { x: 1, y: 2 }, markerIndex: 1 };
  const result = roll(setup, 'left');
  assert.equal(result.event, 'node');
  assert.equal(result.nodeId, SHORT_RAIL.id);
  assert.equal(result.shortRailUsed, true);
  assert.deepEqual(result.player, { x: 1, y: 1 });
  assert.equal(result.markerIndex, 2);
});

test('reaching the rack at a Marker endpoint produces Double Pocket', () => {
  const setup = { ...createGame(), player: { x: 7, y: 10 }, markerIndex: 0 };
  const result = roll(setup, 'down');
  assert.equal(result.status, 'won');
  assert.equal(result.ending, DOUBLE_POCKET.id);
  assert.equal(result.nodeId, DOUBLE_POCKET.id);
  assert.equal(result.message, 'DOUBLE POCKET. THE HOUSE COUNTS TWO.');
});

test('the actual four-position Marker lap selects endpoints and midpoints consistently', () => {
  for (const markerIndex of [0, 1, 2, 3]) {
    const fresh = createGame();
    const endpoint = markerIndex === 0 || markerIndex === 2;
    const midpoint = markerIndex === 1 || markerIndex === 3;

    const free = roll({ ...fresh, player: { x: 3, y: 3 }, markerIndex }, 'left');
    assert.equal(free.nodeId, endpoint ? FREE_CUSHION.id : null);
    assert.equal(free.freeCushionUsed, endpoint);
    assert.equal(free.markerIndex, endpoint ? markerIndex : (markerIndex + 1) % 4);

    const third = roll({ ...fresh, player: { x: 7, y: 1 }, markerIndex }, 'right');
    assert.equal(third.nodeId, midpoint ? THIRD_RAIL.id : endpoint ? FREE_CUSHION.id : null);
    assert.equal(third.thirdRailUsed, midpoint);
    assert.equal(third.markerIndex, endpoint ? markerIndex : (markerIndex + 1) % 4);
    assert.deepEqual(third.player, midpoint ? { x: 7, y: 4 } : { x: 7, y: 3 });

    const short = roll({ ...fresh, player: { x: 1, y: 2 }, markerIndex }, 'left');
    assert.equal(short.nodeId, midpoint ? SHORT_RAIL.id : null);
    assert.equal(short.shortRailUsed, midpoint);
    assert.equal(short.event, midpoint ? 'node' : 'blocked');
    assert.equal(short.markerIndex, midpoint ? (markerIndex + 1) % 4 : markerIndex);

    const pocket = roll({ ...fresh, player: { x: 7, y: 10 }, markerIndex }, 'down');
    assert.equal(pocket.status, 'won');
    assert.equal(pocket.ending, endpoint ? DOUBLE_POCKET.id : 'clean-rack');
  }
});

test('Short Rail is spent only once and a later one-square lane stays blocked', () => {
  const setup = { ...createGame(), player: { x: 1, y: 2 }, markerIndex: 1, shortRailUsed: true };
  const result = roll(setup, 'left');
  assert.equal(result.event, 'blocked');
  assert.equal(result.rolls, 0);
  assert.equal(result.markerIndex, 1);
  assert.equal(result.shortRailUsed, true);
  assert.deepEqual(result.player, setup.player);
});

test('all four named nodes are reachable from a fresh Table One', () => {
  const play = (directions) => directions.reduce((state, direction) => roll(state, direction), createGame());

  const shortRail = play(['down', 'left']);
  assert.equal(shortRail.nodeId, SHORT_RAIL.id);

  const freeCushion = play(['right', 'right', 'down', 'down', 'left']);
  assert.equal(freeCushion.nodeId, FREE_CUSHION.id);

  const thirdRail = play(['right', 'right', 'down', 'down', 'right', 'right', 'down', 'down', 'down', 'down', 'down', 'right']);
  assert.equal(thirdRail.nodeId, THIRD_RAIL.id);

  const doublePocket = play(['down', 'right', 'right', 'right', 'down', 'down', 'down', 'down', 'right', 'right', 'right', 'down', 'right', 'right']);
  assert.equal(doublePocket.status, 'won');
  assert.equal(doublePocket.nodeId, DOUBLE_POCKET.id);
});

test('Free Cushion does not fire on ordinary movement or after it has been spent', () => {
  const setup = { ...createGame(), player: { x: 3, y: 3 }, markerIndex: 0 };
  const ordinary = roll(setup, 'right');
  assert.equal(ordinary.nodeId, null);
  assert.equal(ordinary.markerIndex, 1);
  assert.equal(ordinary.freeCushionUsed, false);

  const spent = { ...setup, freeCushionUsed: true, markerIndex: 2 };
  const secondBank = roll(spent, 'left');
  assert.equal(secondBank.event, 'banked');
  assert.equal(secondBank.nodeId, null);
  assert.equal(secondBank.markerIndex, 3);
  assert.equal(secondBank.freeCushionUsed, true);
});
