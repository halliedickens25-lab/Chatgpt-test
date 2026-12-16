import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  stepPlayer,
  legalMoves,
  nextEelStep,
  buildRoom,
  tileAt,
  TILE,
} from '../prototype/src/game.js';

test('pool-00 builds with expected landmarks', () => {
  const room = buildRoom(0);
  assert.equal(room.id, 'pool-00');
  assert.equal(room.width, 9);
  assert.equal(room.height, 11);
  assert.deepEqual(room.playerStart, { x: 4, y: 9 });
  assert.deepEqual(room.gate, { x: 4, y: 1 });
  assert.equal(tileAt(room, room.gate.x, room.gate.y), TILE.GATE);
  assert.equal(tileAt(room, room.playerStart.x, room.playerStart.y), TILE.POOL);
  // Border walls
  assert.equal(tileAt(room, 0, 0), TILE.WALL);
  assert.equal(tileAt(room, 8, 10), TILE.WALL);
  // Pillars
  assert.equal(tileAt(room, 2, 3), TILE.WALL);
  assert.equal(tileAt(room, 6, 3), TILE.WALL);
  assert.equal(tileAt(room, 2, 7), TILE.WALL);
  assert.equal(tileAt(room, 6, 7), TILE.WALL);
});

test('eel patrol stays on open pool and loops', () => {
  const room = buildRoom(0);
  for (const p of room.patrol) {
    assert.equal(tileAt(room, p.x, p.y), TILE.POOL, `patrol ${p.x},${p.y} must be pool`);
  }
  assert.equal(room.patrol.length, 16);
  const g = createGame(0);
  assert.deepEqual({ x: g.eel.x, y: g.eel.y }, room.patrol[8]);
  assert.equal(g.eel.patrolIndex, 8);
  const n = nextEelStep(g);
  assert.deepEqual({ x: n.x, y: n.y }, room.patrol[9]);
  assert.equal(n.patrolIndex, 9);
});

test('wading into a wall or border rejects without spending a turn', () => {
  const g0 = createGame(0);
  // Player at (4,9): south is border wall y=10
  const blocked = stepPlayer(g0, 'down');
  assert.equal(blocked.accepted, false);
  assert.equal(blocked.state.steps, 0);
  assert.deepEqual(blocked.state.player, g0.player);
  assert.deepEqual(blocked.state.eel, g0.eel);
  assert.equal(blocked.state.status, 'playing');

  // Unknown direction also rejects
  const bad = stepPlayer(g0, 'north');
  assert.equal(bad.accepted, false);
  assert.equal(bad.state.steps, 0);
});

test('accepted wade moves player and eel exactly one tile', () => {
  const g0 = createGame(0);
  const r = stepPlayer(g0, 'up');
  assert.equal(r.accepted, true);
  assert.equal(r.state.steps, 1);
  assert.deepEqual(r.state.player, { x: 4, y: 8 });
  assert.deepEqual({ x: r.state.eel.x, y: r.state.eel.y }, { x: 6, y: 6 });
  assert.equal(r.state.eel.patrolIndex, 9);
  assert.equal(r.state.status, 'playing');
});

test('player onto eel is swept before eel moves', () => {
  const g0 = createGame(0);
  // Teleport player adjacent to eel start (1,4), step onto it.
  const near = { ...g0, player: { x: 1, y: 5 }, eel: { x: 1, y: 4, patrolIndex: 0 } };
  const r = stepPlayer(near, 'up');
  assert.equal(r.accepted, true);
  assert.equal(r.state.status, 'swept');
  assert.equal(r.state.steps, 1);
  // Eel did not advance (patrolIndex still 0)
  assert.equal(r.state.eel.patrolIndex, 0);
});

test('eel onto player is swept', () => {
  const g0 = createGame(0);
  // Player at (2,4) which is eel's next patrol cell (index 1).
  // Player wades away and back? Simpler: place player at (2,4) and eel at (1,4),
  // then player steps east to (3,4) — eel advances to (2,4), no contact.
  // To force eel-onto-player: player at (2,4), eel at (1,4) with patrolIndex 0,
  // player steps south to (2,5) — eel goes to (2,4), no contact.
  // Direct case: player steps onto a cell that eel will enter next.
  // Eel at (1,4) idx0 -> next (2,4). Player at (3,4) steps west to (2,4):
  // player moves to (2,4) first (not onto eel at (1,4)), then eel moves to (2,4) -> swept.
  const setup = { ...g0, player: { x: 3, y: 4 }, eel: { x: 1, y: 4, patrolIndex: 0 } };
  const r = stepPlayer(setup, 'left');
  assert.equal(r.accepted, true);
  assert.equal(r.state.status, 'swept');
  assert.deepEqual(r.state.player, { x: 2, y: 4 });
  assert.deepEqual({ x: r.state.eel.x, y: r.state.eel.y }, { x: 2, y: 4 });
});

test('reaching the tide-gate clears', () => {
  const g0 = createGame(0);
  // Place player just south of gate, eel far away on patrol.
  const nearGate = {
    ...g0,
    player: { x: 4, y: 2 },
    eel: { x: 7, y: 6, patrolIndex: 8 },
  };
  const r = stepPlayer(nearGate, 'up');
  assert.equal(r.accepted, true);
  assert.equal(r.state.status, 'cleared');
  assert.deepEqual(r.state.player, { x: 4, y: 1 });
});

test('swept beats cleared when eel is on the gate tile', () => {
  const g0 = createGame(0);
  // Eel patrol never visits the gate, so simulate by placing eel adjacent
  // such that its next step lands on the gate cell the player enters.
  // Patrol index trick: put eel at patrol[0] but override room patrol for this test.
  const room = buildRoom(0);
  room.patrol = [
    { x: 4, y: 2 },
    { x: 4, y: 1 },
    { x: 4, y: 2 },
  ];
  const setup = {
    ...g0,
    room,
    player: { x: 4, y: 2 },
    eel: { x: 4, y: 2, patrolIndex: 0 },
  };
  // Player steps north onto gate (4,1). Player is not on eel (eel at 4,2).
  // Eel advances to (4,1) -> contact -> swept, not cleared.
  const r = stepPlayer(setup, 'up');
  assert.equal(r.state.status, 'swept');
});

test('legalMoves lists only walkable directions', () => {
  const g0 = createGame(0);
  // At (4,9): north pool, south wall, east pool, west pool.
  assert.deepEqual(legalMoves(g0).sort(), ['left', 'right', 'up']);
});

test('holding north gets swept; a timed route clears', () => {
  // Straight up the centre column must fail — the eel's start is timed
  // so a thoughtless hold-up is swept. A timed route (with a step back
  // to shift the eel) must clear.
  let naive = createGame(0);
  for (let i = 0; i < 8; i++) {
    const r = stepPlayer(naive, 'up');
    naive = r.state;
    if (naive.status !== 'playing') break;
  }
  assert.equal(naive.status, 'swept');

  let s = createGame(0);
  const route = ['up', 'up', 'down', 'up', 'up', 'up', 'up', 'up', 'up', 'up'];
  for (const d of route) {
    const r = stepPlayer(s, d);
    assert.equal(r.accepted, true, `step ${d} from ${JSON.stringify(s.player)} should be accepted`);
    s = r.state;
    if (s.status !== 'playing') break;
  }
  assert.equal(s.status, 'cleared');
  assert.equal(s.steps, route.length);
});

test('createGame is deterministic and isolated', () => {
  const a = createGame(0);
  const b = createGame(0);
  assert.deepEqual(a.player, b.player);
  assert.deepEqual(a.eel, b.eel);
  assert.equal(a.steps, 0);
  // Mutating one does not affect the other (clone on step)
  const r = stepPlayer(a, 'up');
  assert.equal(r.state.steps, 1);
  assert.equal(b.steps, 0);
  assert.deepEqual(b.player, { x: 4, y: 9 });
});
