import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveDoorGuest,
  resolveGlassFlinch,
  resolveOutOfSync,
  resolveReversedOrbit,
  resolveSecondMoth,
} from '../src/edge-nodes.js';

const states = [false, true];

test('The Second Moth commits every finite pane-state combination to its authored outcome', () => {
  for (const playerOnSilverPane of states) {
    for (const mothOnSilverPane of states) {
      const expected = playerOnSilverPane && mothOnSilverPane
        ? 'PAUSE_FOR_REFLECTION'
        : 'KEEP_PATROL';
      assert.equal(resolveSecondMoth({ playerOnSilverPane, mothOnSilverPane }), expected);
    }
  }
});

test('Glass Flinch exhaustively distinguishes leaving silver with a silver moth', () => {
  for (const playerLeftSilverPane of states) {
    for (const mothOnSilverPane of states) {
      const expected = playerLeftSilverPane && mothOnSilverPane ? 'RETREAT_ONE' : 'KEEP_PATROL';
      assert.equal(resolveGlassFlinch({ playerLeftSilverPane, mothOnSilverPane }), expected);
    }
  }
});

test('Out of Sync exhaustively distinguishes landing on silver without the moth there', () => {
  for (const playerLandedOnSilverPane of states) {
    for (const mothOnSilverPane of states) {
      const expected = playerLandedOnSilverPane && !mothOnSilverPane ? 'LEAP_TWO' : 'KEEP_PATROL';
      assert.equal(resolveOutOfSync({ playerLandedOnSilverPane, mothOnSilverPane }), expected);
    }
  }
});

test('The Reversed Orbit exhaustively distinguishes its three boolean conditions', () => {
  for (const playerLeftSilverPane of states) {
    for (const mothOnSilverPane of states) {
      for (const movedAwayFromMoth of states) {
        const expected = playerLeftSilverPane && !mothOnSilverPane && movedAwayFromMoth
          ? 'REVERSE_ONE'
          : 'KEEP_PATROL';
        assert.equal(resolveReversedOrbit({ playerLeftSilverPane, mothOnSilverPane, movedAwayFromMoth }), expected);
      }
    }
  }
});

test('The Door Guest exhaustively chooses the ending reflection', () => {
  for (const reachedGoldDoor of states) {
    for (const mothOnSilverPane of states) {
      const expected = reachedGoldDoor && mothOnSilverPane ? 'TWO_SHADOWS' : 'ONE_SHADOW';
      assert.equal(resolveDoorGuest({ reachedGoldDoor, mothOnSilverPane }), expected);
    }
  }
});

test('all named nodes reject incomplete or non-boolean states', () => {
  assert.throws(() => resolveSecondMoth({ playerOnSilverPane: true }), TypeError);
  assert.throws(() => resolveGlassFlinch({ playerLeftSilverPane: 1, mothOnSilverPane: true }), TypeError);
  assert.throws(() => resolveOutOfSync({ playerLandedOnSilverPane: false, mothOnSilverPane: null }), TypeError);
  assert.throws(() => resolveReversedOrbit({ playerLeftSilverPane: true, mothOnSilverPane: false }), TypeError);
  assert.throws(() => resolveDoorGuest({ reachedGoldDoor: true }), TypeError);
});
