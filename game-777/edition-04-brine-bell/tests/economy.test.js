/**
 * Adversarial economy & anti-dupe invariants (Edition 04 — BRINE BELL).
 * Exercises 250 deterministic seeded playouts to confirm:
 *   - Salt conservation: saltCarried + tollPaid === initialSalt always
 *   - No negative numbers, NaN, or Infinity in salt, teeth, echo, wetTurns, silentGrace
 *   - No single chamber ever grants > 1 Tooth or triggers any edge node more than once
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, stepPlayer, legalMoves } from '../prototype/src/game.js';
import { createRng } from '../prototype/src/rng.js';

test('adversarial 250-run audit: strict salt conservation and zero dupe triggers', () => {
  for (let seed = 0; seed < 250; seed++) {
    const rng = createRng(9001 + seed * 31);
    const initialSalt = seed % 6; // tests 0..5 carried salt
    const chalk = ['4,7', '3,7', '2,7', '1,7', '7,1'];
    let state = createGame(seed % 100, { chalk }, { saltCarried: initialSalt });

    for (let step = 0; step < 60 && state.status === 'playing'; step++) {
      const moves = legalMoves(state);
      if (moves.length === 0) break;
      const pick = moves[Math.floor(rng() * moves.length)];
      const res = stepPlayer(state, pick);
      state = res.state;

      // Numeric hygiene
      for (const field of ['saltCarried', 'tollPaid', 'teeth', 'echo', 'wetTurns', 'silentGrace']) {
        assert.ok(Number.isInteger(state[field]), `${field} must be integer`);
        assert.ok(state[field] >= 0, `${field} must be non-negative`);
      }

      // Strict conservation: no Salt created out of thin air inside a chamber
      assert.equal(
        state.saltCarried + state.tollPaid,
        initialSalt,
        `salt conservation violated on seed=${seed}`
      );

      // No Tooth farming within one chamber
      assert.ok(state.teeth <= 1, `teeth dupe on seed=${seed}: ${state.teeth}`);

      // Every edge node fires at most once per chamber
      const uniqueNodes = new Set(state.nodesTriggered);
      assert.equal(
        uniqueNodes.size,
        state.nodesTriggered.length,
        `duplicate node trigger on seed=${seed}: ${state.nodesTriggered}`
      );
    }
  }
});
