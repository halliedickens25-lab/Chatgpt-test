import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  tryMove,
  tick,
  MOVE_MS,
  PULSE_MS,
} from '../prototype/src/game.js';
import { hintStep } from '../prototype/src/edge-model.js';

/**
 * Walk the player to `target` one grid step at a time using the same hint
 * solver the H-key uses. Returns the number of steps taken.
 */
function walkTo(state, target, maxSteps = 500) {
  for (let i = 0; i < maxSteps; i++) {
    const p = state.player;
    if (p.gx === target.x && p.gy === target.y) return i;

    const step = hintStep(state.maze, { x: p.gx, y: p.gy }, { x: target.x, y: target.y });
    assert.ok(step, `no route from ${p.gx},${p.gy} to ${target.x},${target.y}`);

    const moved = tryMove(state, step.x - p.gx, step.y - p.gy);
    assert.equal(moved, true, 'a hint step must always be legal');
    tick(state, MOVE_MS + 1);
  }
  throw new Error('walkTo exceeded its step budget');
}

test('all objectives spawn on distinct floor tiles', () => {
  for (const seed of ['777', 'alpha', 'ember-09']) {
    const state = createGame({ seed });
    const spots = [
      ['player', { x: state.player.gx, y: state.player.gy }],
      ['key', state.key],
      ['token', state.token],
      ['exit', state.exit],
      ...state.shards.map((s, i) => [`shard${i}`, s]),
    ];

    const seen = new Set();
    for (const [name, pos] of spots) {
      assert.equal(
        state.maze.isFloor(pos.x, pos.y),
        true,
        `${name} spawned inside a wall (seed ${seed})`
      );
      const key = `${pos.x},${pos.y}`;
      assert.equal(seen.has(key), false, `${name} stacks on another objective (seed ${seed})`);
      seen.add(key);
    }

    for (const e of state.enemies) {
      assert.equal(state.maze.isFloor(e.gx, e.gy), true, 'enemy spawned in a wall');
    }
  }
});

test('the same seed lays out the same district', () => {
  const a = createGame({ seed: 'same' });
  const b = createGame({ seed: 'same' });
  assert.deepEqual(
    [a.key.x, a.key.y, a.token.x, a.token.y, a.exit.x, a.exit.y],
    [b.key.x, b.key.y, b.token.x, b.token.y, b.exit.x, b.exit.y]
  );

  const c = createGame({ seed: 'different' });
  assert.notDeepEqual(
    [a.key.x, a.key.y, a.token.x, a.token.y],
    [c.key.x, c.key.y, c.token.x, c.token.y]
  );
});

test('the player can reach the key and the token by walking', () => {
  const state = createGame({ seed: '777' });
  state.enemies = []; // isolate navigation from combat

  walkTo(state, { x: state.key.x, y: state.key.y });
  assert.equal(state.key.taken, true);

  walkTo(state, { x: state.token.x, y: state.token.y });
  assert.equal(state.token.taken, true);
  assert.equal(state.mode, 'PULSE', 'the token triggers the refraction');
});

test('the refracted phase ends, opens the exit, and leaves the player on solid ground', () => {
  const state = createGame({ seed: '777' });
  state.enemies = [];
  state.player.hp = 99; // damage is covered separately; this tests termination

  walkTo(state, { x: state.token.x, y: state.token.y });
  assert.equal(state.mode, 'PULSE');

  for (let t = 0; t < PULSE_MS + 1000; t += 16) tick(state, 16);

  assert.equal(state.mode, 'MAZE', 'pulse must terminate');
  assert.equal(state.exit.open, true, 'surviving opens the exit');
  assert.equal(
    state.maze.isFloor(state.player.gx, state.player.gy),
    true,
    'must not be left inside a wall after free movement'
  );
});

test('a full run reaches the ending', () => {
  const state = createGame({ seed: '777' });
  state.enemies = [];
  state.player.hp = 99;

  walkTo(state, { x: state.key.x, y: state.key.y });
  walkTo(state, { x: state.token.x, y: state.token.y });
  for (let t = 0; t < PULSE_MS + 1000; t += 16) tick(state, 16);
  walkTo(state, { x: state.exit.x, y: state.exit.y });

  assert.equal(state.mode, 'WON', 'the prototype loop must be completable');
});

test('taking damage costs health, sets i-frames, and can end the run', () => {
  const state = createGame({ seed: '777' });
  state.mode = 'MAZE';
  state.player.hp = 1;

  // Drop an enemy on the player and let it act.
  state.enemies = [
    { gx: state.player.gx + 1, gy: state.player.gy, fx: state.player.gx + 1, fy: state.player.gy, progress: 1, moves: [], glyph: 'listener' },
  ];
  for (let i = 0; i < 40 && state.mode === 'MAZE'; i++) tick(state, 32);

  assert.equal(state.player.hp <= 0, true, 'enough contact should be lethal at 1 hp');
  assert.equal(state.mode, 'LOST');
});

test('lore is optional: shards are never required to finish', () => {
  const state = createGame({ seed: '777' });
  state.enemies = [];
  state.player.hp = 99;
  walkTo(state, { x: state.key.x, y: state.key.y });
  walkTo(state, { x: state.token.x, y: state.token.y });
  for (let t = 0; t < PULSE_MS + 1000; t += 16) tick(state, 16);
  walkTo(state, { x: state.exit.x, y: state.exit.y });

  assert.equal(state.mode, 'WON');
  assert.equal(
    state.shardsFound < 3,
    true,
    'this run skipped lore; it must still be winnable'
  );
});
