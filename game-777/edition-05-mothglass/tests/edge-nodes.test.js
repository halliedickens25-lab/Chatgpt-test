import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSecondMoth } from '../src/edge-nodes.js';

test('The Second Moth commits every finite pane-state combination to its authored outcome', () => {
  const states = [false, true];
  for (const playerOnSilverPane of states) {
    for (const mothOnSilverPane of states) {
      const expected = playerOnSilverPane && mothOnSilverPane
        ? 'PAUSE_FOR_REFLECTION'
        : 'KEEP_PATROL';
      assert.equal(resolveSecondMoth({ playerOnSilverPane, mothOnSilverPane }), expected,
        `playerOnSilverPane=${playerOnSilverPane}, mothOnSilverPane=${mothOnSilverPane}`);
    }
  }
});

test('The Second Moth rejects incomplete or non-boolean states', () => {
  assert.throws(() => resolveSecondMoth({ playerOnSilverPane: true }), TypeError);
  assert.throws(() => resolveSecondMoth({ playerOnSilverPane: 1, mothOnSilverPane: true }), TypeError);
});
