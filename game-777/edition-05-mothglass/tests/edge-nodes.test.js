import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSecondMoth } from '../src/edge-nodes.js';

test('The Second Moth commits every finite state combination to its authored outcome', () => {
  const states = [false, true];
  for (const lanternLit of states) {
    for (const mothOnSilverPane of states) {
      const expected = lanternLit && mothOnSilverPane
        ? 'CHASE_REFLECTION'
        : 'KEEP_PATROL';
      assert.equal(resolveSecondMoth({ lanternLit, mothOnSilverPane }), expected,
        `lanternLit=${lanternLit}, mothOnSilverPane=${mothOnSilverPane}`);
    }
  }
});

test('The Second Moth rejects incomplete or non-boolean states', () => {
  assert.throws(() => resolveSecondMoth({ lanternLit: true }), TypeError);
  assert.throws(() => resolveSecondMoth({ lanternLit: 1, mothOnSilverPane: true }), TypeError);
});
