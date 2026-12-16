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

test('balance sweep is deterministic, separates sharp from sloppy, and exercises retry + carried-salt nodes', () => {
  const a = runSweep(25);
  const b = runSweep(25);
  assert.deepEqual(a, b);
  assert.ok(a.byPilot.sharp.winRate >= 0.95, `expected sharp >= 0.95, got ${a.byPilot.sharp.winRate}`);
  assert.ok(
    a.byPilot.cautious.winRate > a.byPilot.sloppy.winRate,
    `expected cautious (${a.byPilot.cautious.winRate}) > sloppy (${a.byPilot.sloppy.winRate})`
  );
  assert.ok(a.retryCheck.twiceRungHits > 0, 'expected retry sweep to trigger Twice-Rung');
  assert.ok(a.carriedSaltCheck.tollDryBootHits > 0, 'expected carried-salt sweep to trigger Toll of the Dry Boot');
  assert.equal(a.endingCheck.solvable, true, 'expected Depth 05 ending chamber to be solvable');
});
