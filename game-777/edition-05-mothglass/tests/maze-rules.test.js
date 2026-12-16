import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSilverPaneStep } from '../src/maze-rules.js';

const clockwise = [
  ['up', 'right'],
  ['right', 'down'],
  ['down', 'left'],
  ['left', 'up'],
];

test('Turnglass leaves every direction unchanged off a silver pane', () => {
  for (const [direction] of clockwise) {
    assert.equal(resolveSilverPaneStep(direction, false), direction);
  }
});

test('Turnglass reflects every cardinal direction clockwise on a silver pane', () => {
  for (const [direction, reflected] of clockwise) {
    assert.equal(resolveSilverPaneStep(direction, true), reflected);
  }
});

test('Turnglass rejects states outside its finite inputs', () => {
  assert.throws(() => resolveSilverPaneStep('north-east', true), RangeError);
  assert.throws(() => resolveSilverPaneStep('up', 1), TypeError);
});
