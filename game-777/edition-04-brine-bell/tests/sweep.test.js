import test from 'node:test';
import assert from 'node:assert/strict';
import { runSweep, solveExact } from '../scripts/sweep.js';

test('room 0 and previously broken seed 43 are solvable by the exact solver', () => {
  const res0 = solveExact(0);
  assert.equal(res0.won, true);
  assert.ok(res0.steps >= 8);
  const res43 = solveExact(43);
  assert.equal(res43.won, true);
});

test('balance sweep is deterministic and separates sharp from sloppy pilots', () => {
  const a = runSweep(25);
  const b = runSweep(25);
  assert.deepEqual(a, b);
  assert.ok(a.byPilot.sharp.winRate >= 0.95, `expected sharp >= 0.95, got ${a.byPilot.sharp.winRate}`);
  assert.ok(
    a.byPilot.cautious.winRate > a.byPilot.sloppy.winRate,
    `expected cautious (${a.byPilot.cautious.winRate}) > sloppy (${a.byPilot.sloppy.winRate})`
  );
});

test('retry sweep deterministically tracks edge-node hits using first-run chalk', () => {
  const a = runSweep(25);
  const b = runSweep(25);
  assert.deepEqual(a, b);

  for (const pilot of ['sharp', 'cautious', 'sloppy']) {
    const retry = a.byPilot[pilot].retry;
    assert.equal(retry.chambers, 25);
    assert.equal(
      retry.twiceRungHitRate,
      Number((retry.nodeCounts['twice-rung'] / 25).toFixed(4))
    );
  }

  assert.equal(a.byPilot.sharp.nodeCounts['twice-rung'], 0, 'fresh runs have no prior chalk');
  assert.equal(a.byPilot.sharp.retry.nodeCounts['twice-rung'], 24, 'sharp should hit Twice-Rung on 24 of these 25 seeded retries');
  assert.equal(a.byPilot.sharp.retry.twiceRungHitRate, 0.96);
  assert.ok(a.byPilot.sharp.retry.nodeCounts['twice-rung'] > 0, 'retry mode should exercise Twice-Rung');
});
