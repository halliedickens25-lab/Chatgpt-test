import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEndingRoom } from '../prototype/src/room.js';
import { createGame } from '../prototype/src/game.js';
import {
  ENDING_SEED,
  BELL_BONUS_SALT,
  isEndingSeed,
  formatDepthLabel,
  selectEpitaph,
} from '../prototype/src/ending.js';
import { solveExact } from '../scripts/sweep.js';
import { renderGame } from '../prototype/src/art.js';
import { isSoundEnabled, playStep } from '../prototype/src/audio.js';

test('The Bell-Well ending chamber builds symmetrically and is solvable', () => {
  const room = buildEndingRoom();
  assert.equal(room.id, 'the-bell-well');
  assert.equal(room.isEnding, true);
  assert.deepEqual(room.pin, { x: 4, y: 4 });
  assert.deepEqual(room.exit, { x: 4, y: 0 });
  assert.equal(BELL_BONUS_SALT, 2);
  assert.equal(isEndingSeed(ENDING_SEED), true);
  assert.equal(isEndingSeed(3), false);

  const solved = solveExact(ENDING_SEED, 55000, { ending: true });
  assert.equal(solved.won, true, 'The Bell-Well must be solvable by optimal play');
  assert.ok(solved.steps > 0);
});

test('depth labels and static epitaphs cover campaign, Bell-Well, and endless modes', () => {
  assert.equal(formatDepthLabel(0, false), '1/5');
  assert.equal(formatDepthLabel(3, false), '4/5');
  assert.equal(formatDepthLabel(4, false), 'WELL');
  assert.equal(formatDepthLabel(5, true), '05');

  assert.match(selectEpitaph({ splashes: 0, edgesSeen: 0, deaths: 0 }), /Dry boots/);
  assert.match(selectEpitaph({ splashes: 2, edgesSeen: 3, deaths: 0 }), /three ways/);
  assert.match(selectEpitaph({ splashes: 4, edgesSeen: 1, deaths: 2 }), /own chalk/);
  assert.match(selectEpitaph({ splashes: 2, edgesSeen: 1, deaths: 0 }), /clapper falls/);
});

test('Bell-Well renders cleanly unlit and bell-lit, and audio stays muted/safe headless', () => {
  const g = createGame(ENDING_SEED, null, { ending: true });
  const lit = { ...g, pinPulled: true };
  for (const s of [g, lit]) {
    let rects = 0;
    const ctx = {
      fillStyle: '',
      imageSmoothingEnabled: true,
      fillRect(x, y, w, h) {
        assert.ok([x, y, w, h].every(Number.isFinite));
        rects += 1;
      },
    };
    renderGame(ctx, s, null, { tick: 12, rippleAge: 5 });
    assert.ok(rects > 200);
  }
  assert.equal(isSoundEnabled(), false);
  assert.doesNotThrow(() => playStep({ bell: true, splashed: true }));
});
