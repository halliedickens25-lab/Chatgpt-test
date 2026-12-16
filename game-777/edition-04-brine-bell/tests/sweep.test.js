import test from 'node:test';
import assert from 'node:assert/strict';
import { runSweep, solveExact } from '../scripts/sweep.js';

test('room 0 is solvable by the exact solver', () => {
  const res = solveExact(0);
  assert.equal(res.won, true);
  assert.ok(res.steps >= 8);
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
