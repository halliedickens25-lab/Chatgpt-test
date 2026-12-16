import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK_PADS, BANK_RULE, CLOCKWISE, resolveCushionBank } from '../src/maze.js';
import { cellAt, createGame, markerAt, roll } from '../src/game.js';

const directions = Object.keys(CLOCKWISE);

test('Clockwise Cushion is one sentence and every pad is a playable tile', () => {
  assert.equal(BANK_RULE.name, 'Clockwise Cushion');
  assert.equal(BANK_RULE.oneSentence.trim().endsWith('.'), true);
  assert.equal(BANK_RULE.oneSentence.split('. ').length, 1);
  assert.equal(BANK_PADS.length, 4);
  assert.ok(BANK_PADS.every(({ x, y }) => cellAt(x, y) === '.'));
  assert.equal(new Set(BANK_PADS.map(({ x, y }) => `${x},${y}`)).size, BANK_PADS.length);
});

test('cushion-bank rule is exhaustive for direction, pad, rail and open-lane states', () => {
  let cases = 0;
  for (const direction of directions) {
    for (const onBankPad of [false, true]) {
      for (const railBlocked of [false, true]) {
        for (const twoSquaresOpen of [false, true]) {
          const result = resolveCushionBank({ direction, onBankPad, railBlocked, twoSquaresOpen });
          const expected = onBankPad && railBlocked && twoSquaresOpen ? CLOCKWISE[direction] : null;
          assert.equal(result, expected);
          cases += 1;
        }
      }
    }
  }
  assert.equal(cases, 32);
});

test('a blocked roll from a diamond banks two squares clockwise', () => {
  const setup = { ...createGame(), player: { x: 3, y: 3 }, markerIndex: 1 };
  const result = roll(setup, 'left');
  assert.deepEqual(result.player, { x: 3, y: 1 });
  assert.equal(result.event, 'banked');
  assert.equal(result.rolls, 1);
  assert.equal(result.markerIndex, 2);
});

test('ordinary open rolls do not bank, and a closed bank lane remains blocked', () => {
  const onPad = { ...createGame(), player: { x: 3, y: 3 }, markerIndex: 1 };
  const ordinary = roll(onPad, 'right');
  assert.deepEqual(ordinary.player, { x: 4, y: 3 });
  assert.equal(ordinary.event, 'rolled');

  const closedPad = { ...createGame(), player: { x: 7, y: 1 }, markerIndex: 1 };
  const blocked = roll(closedPad, 'up');
  assert.equal(blocked.event, 'blocked');
  assert.equal(blocked.rolls, 0);
  assert.equal(blocked.markerIndex, 1);
  assert.deepEqual(blocked.player, { x: 7, y: 1 });
  assert.deepEqual(markerAt(blocked), { x: 4, y: 6 });
});
