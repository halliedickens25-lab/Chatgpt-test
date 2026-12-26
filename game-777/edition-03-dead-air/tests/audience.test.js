import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEGMENTS,
  VISIBLE_SEGMENTS,
  isActive,
  segmentTarget,
  viewersPct,
  otherAdoption,
} from '../prototype/src/audience.js';

const seg = (id) => SEGMENTS.find((s) => s.id === id);

// draw: 1 keeps these fixtures about affinity only, not programme draw.
const CALM = { draw: 1, tags: { calm: 0.9, wholesome: 0.5 } };
const LOUD = { draw: 1, tags: { loud: 0.9, action: 0.8 } };
const WEIRD = { draw: 1, tags: { weird: 0.9, calm: 0.3 } };
const STATIC = { draw: 1, tags: { static: 0.9 } };

test('visible shares account for the whole audience', () => {
  const total = VISIBLE_SEGMENTS.reduce((a, s) => a + s.share, 0);
  assert.ok(Math.abs(total - 1) < 1e-9, `shares sum to ${total}`);
});

test('the unlisted segment is not part of the audience count', () => {
  assert.equal(VISIBLE_SEGMENTS.some((s) => s.id === 'other'), false);
  const adoption = { other: 1 };
  assert.equal(viewersPct(adoption), 0);
  assert.equal(otherAdoption(adoption), 1);
});

test('a calm-loving segment prefers calm programming', () => {
  const insomniac = seg('insomniac');
  assert.ok(
    segmentTarget(insomniac, CALM, 0.8) > segmentTarget(insomniac, LOUD, 0.8),
    'insomniacs should prefer calm to loud'
  );
});

test('a loud-loving segment prefers loud programming', () => {
  const nightshift = seg('nightshift');
  assert.ok(segmentTarget(nightshift, LOUD, 0.8) > segmentTarget(nightshift, CALM, 0.8));
});

test('the devout reject weird programming', () => {
  const devout = seg('devout');
  assert.ok(segmentTarget(devout, WEIRD, 0.8) < segmentTarget(devout, CALM, 0.8));
});

test('a clean signal helps ordinary viewers and starves the other', () => {
  for (const s of VISIBLE_SEGMENTS) {
    assert.ok(
      segmentTarget(s, CALM, 1) > segmentTarget(s, CALM, 0.2),
      `${s.id} should prefer a clean picture`
    );
  }
  const other = seg('other');
  assert.ok(
    segmentTarget(other, STATIC, 0.1) > segmentTarget(other, STATIC, 0.95),
    'the other one should prefer noise'
  );
});

test('targets are always a probability', () => {
  for (const s of SEGMENTS) {
    for (const signal of [0, 0.25, 0.5, 0.75, 1]) {
      for (const p of [CALM, LOUD, WEIRD, STATIC]) {
        const t = segmentTarget(s, p, signal);
        assert.ok(t >= 0 && t <= 1, `${s.id} produced ${t}`);
      }
    }
  }
});

test('the unlisted segment arrives partway through the night', () => {
  const other = seg('other');
  assert.equal(isActive(other, 0.1), false);
  assert.equal(isActive(other, 0.9), true);
  assert.equal(isActive(seg('insomniac'), 0), true);
});

test('viewers is the share-weighted adoption', () => {
  const adoption = {};
  for (const s of VISIBLE_SEGMENTS) adoption[s.id] = 1;
  assert.ok(Math.abs(viewersPct(adoption) - 1) < 1e-9);

  const half = {};
  for (const s of VISIBLE_SEGMENTS) half[s.id] = 0.5;
  assert.ok(Math.abs(viewersPct(half) - 0.5) < 1e-9);
});

test('programme draw scales the whole audience, tags do not', () => {
  const insomniac = seg('insomniac');
  const quiet = { draw: 0.2, tags: { calm: 0.9 } };
  const loudSame = { draw: 0.2, tags: { loud: 0.9 } };
  assert.ok(segmentTarget(insomniac, quiet, 0.8) > segmentTarget(insomniac, loudSame, 0.8));
  const big = { draw: 1, tags: { calm: 0.9 } };
  assert.ok(segmentTarget(insomniac, big, 0.8) > segmentTarget(insomniac, quiet, 0.8));
});

test('no single programme pleases everybody at once', () => {
  // If one program could max every segment, the game would be solved.
  const programs = [CALM, LOUD, WEIRD, STATIC];
  for (const p of programs) {
    const total = VISIBLE_SEGMENTS.reduce(
      (a, s) => a + s.share * segmentTarget(s, p, 0.8),
      0
    );
    assert.ok(total < 0.98, 'a programme that satisfies everyone removes the tension');
  }
});
