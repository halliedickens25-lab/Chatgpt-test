import test from 'node:test';
import assert from 'node:assert/strict';
import { FREE_CUSHION, NODE_CATALOG, evaluateFreeCushion } from '../src/edges.js';
import { createGame, roll } from '../src/game.js';

test('Free Cushion is a named one-sentence authored edge', () => {
  assert.equal(NODE_CATALOG.length, 1);
  assert.equal(NODE_CATALOG[0].id, FREE_CUSHION.id);
  assert.equal(FREE_CUSHION.name, 'Free Cushion');
  assert.equal(FREE_CUSHION.oneSentence.trim().endsWith('.'), true);
  assert.equal(FREE_CUSHION.oneSentence.split('. ').length, 1);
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

test('Free Cushion does not fire on an ordinary roll or after it has been spent', () => {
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
