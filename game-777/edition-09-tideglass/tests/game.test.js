import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  stepPlayer,
  legalMoves,
  nextEelStep,
  prevEelStep,
  buildRoom,
  tileAt,
  manhattan,
  isEelAdjacent,
  evaluateGlassRings,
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
  const p = prevEelStep(g);
  assert.deepEqual({ x: p.x, y: p.y }, room.patrol[7]);
  assert.equal(p.patrolIndex, 7);
});

test('wading into a wall or border rejects without spending a turn', () => {
  const g0 = createGame(0);
  // Player at (4,9): south is border wall y=10, eel far (7,6) — not adjacent.
  const blocked = stepPlayer(g0, 'down');
  assert.equal(blocked.accepted, false);
  assert.equal(blocked.state.steps, 0);
  assert.deepEqual(blocked.state.player, g0.player);
  assert.deepEqual(blocked.state.eel, g0.eel);
  assert.equal(blocked.state.status, 'playing');
  assert.equal(blocked.state.lastEvent.type, 'blocked');

  // Unknown direction also rejects
  const bad = stepPlayer(g0, 'north');
  assert.equal(bad.accepted, false);
  assert.equal(bad.state.steps, 0);
});

test('accepted wade moves player and eel exactly one tile and floods the left tile', () => {
  const g0 = createGame(0);
  const r = stepPlayer(g0, 'up');
  assert.equal(r.accepted, true);
  assert.equal(r.state.steps, 1);
  assert.deepEqual(r.state.player, { x: 4, y: 8 });
  assert.deepEqual({ x: r.state.eel.x, y: r.state.eel.y }, { x: 6, y: 6 });
  assert.equal(r.state.eel.patrolIndex, 9);
  assert.equal(r.state.status, 'playing');
  // THE RISING TIDE: start tile flooded
  assert.equal(tileAt(r.state.room, 4, 9), TILE.DEEP);
  assert.equal(tileAt(r.state.room, 4, 8), TILE.POOL);
});

test('flooded tiles are unwalkable and block backtracking', () => {
  const g0 = createGame(0);
  const r1 = stepPlayer(g0, 'up'); // (4,9)->(4,8), (4,9) floods
  assert.equal(r1.accepted, true);
  // Try to step back south into deep water: rejected, no eel move, no steps
  const back = stepPlayer(r1.state, 'down');
  assert.equal(back.accepted, false);
  assert.equal(back.state.steps, 1);
  assert.deepEqual(back.state.player, { x: 4, y: 8 });
  assert.deepEqual(back.state.eel, r1.state.eel);
  assert.equal(back.state.lastEvent.message, 'The tide has taken it.');
  // legalMoves excludes deep
  assert.ok(!legalMoves(r1.state).includes('down'));
});

test('bumping does not flood', () => {
  const g0 = createGame(0);
  const blocked = stepPlayer(g0, 'down');
  assert.equal(blocked.accepted, false);
  // Start tile still pool (not flooded by a bump)
  assert.equal(tileAt(blocked.state.room, 4, 9), TILE.POOL);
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

test('holding north gets swept; a timed sideways route clears', () => {
  // Straight up the centre column must fail — the eel's start is timed
  // so a thoughtless hold-up is swept. With the tide flooding behind,
  // backtracking is blocked, so the safe route goes sideways.
  let naive = createGame(0);
  for (let i = 0; i < 8; i++) {
    const r = stepPlayer(naive, 'up');
    naive = r.state;
    if (naive.status !== 'playing') break;
  }
  assert.equal(naive.status, 'swept');

  let s = createGame(0);
  const route = ['up', 'up', 'right', 'up', 'up', 'up', 'up', 'up', 'up', 'left'];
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
  assert.equal(tileAt(b.room, 4, 9), TILE.POOL);
});

// --- THE GLASS RINGS: exhaustive truth table ---
// Rule: "If you bump glass with the eel right beside you, the glass rings
// and the eel steps back." Finite inputs: bump (into wall) x adjacent (Manhattan 1).

test('THE GLASS RINGS truth table: 4 cases', () => {
  const g0 = createGame(0);

  // Case 1: bump + adjacent -> rings, eel steps back, steps+1, no flood.
  // Player at (4,5) inside loop, eel at (4,4) (adjacent north, patrol idx 3).
  // Player bumps north? (4,4) is pool, not wall. Need wall in bump direction.
  // Player at (2,4) (patrol tile), eel at (2,5)? Let's construct:
  // Player at (1,4) (patrol idx0), eel at (1,5) (patrol idx15, adjacent south).
  // Player bumps west into border wall (0,4). Eel adjacent -> rings.
  // Eel at idx15 steps back to idx14 (1,6).
  const c1 = { ...g0, player: { x: 1, y: 4 }, eel: { x: 1, y: 5, patrolIndex: 15 } };
  assert.equal(manhattan(c1.player, c1.eel), 1);
  assert.equal(evaluateGlassRings(c1, 'left'), true);
  const r1 = stepPlayer(c1, 'left');
  assert.equal(r1.accepted, true);
  assert.equal(r1.state.steps, 1);
  assert.equal(r1.state.glassRingsUsed, 1);
  assert.deepEqual(r1.state.player, { x: 1, y: 4 }); // stays
  assert.deepEqual({ x: r1.state.eel.x, y: r1.state.eel.y }, { x: 1, y: 6 });
  assert.equal(r1.state.eel.patrolIndex, 14);
  assert.equal(r1.state.lastEvent.type, 'glass-rings');
  assert.equal(r1.state.lastEvent.nodeName, 'THE GLASS RINGS');
  assert.equal(r1.state.lastEvent.message, 'The glass rings!');
  assert.equal(r1.state.status, 'playing');
  // No flood (player didn't move)
  assert.equal(tileAt(r1.state.room, 1, 4), TILE.POOL);

  // Case 2: bump + not adjacent -> blocked, eel stays, steps unchanged.
  const c2 = { ...g0, player: { x: 4, y: 9 }, eel: { x: 7, y: 6, patrolIndex: 8 } };
  assert.equal(manhattan(c2.player, c2.eel) === 1, false);
  assert.equal(evaluateGlassRings(c2, 'down'), false);
  const r2 = stepPlayer(c2, 'down');
  assert.equal(r2.accepted, false);
  assert.equal(r2.state.steps, 0);
  assert.deepEqual(r2.state.eel, c2.eel);
  assert.equal(r2.state.lastEvent.type, 'blocked');

  // Case 3: wade (not bump) + adjacent -> normal forward eel, no rings.
  // Player at (4,5), eel at (4,4) idx3. Player wades east to (5,5).
  // Eel advances forward to idx4 (5,4). No rings.
  const c3 = { ...g0, player: { x: 4, y: 5 }, eel: { x: 4, y: 4, patrolIndex: 3 } };
  assert.equal(manhattan(c3.player, c3.eel), 1);
  assert.equal(evaluateGlassRings(c3, 'right'), false); // (5,5) is pool, not wall
  const r3 = stepPlayer(c3, 'right');
  assert.equal(r3.accepted, true);
  assert.equal(r3.state.glassRingsUsed, 0);
  assert.equal(r3.state.eel.patrolIndex, 4);
  assert.equal(r3.state.lastEvent.type, 'wade');

  // Case 4: wade + not adjacent -> normal forward eel, no rings.
  const c4 = { ...g0, player: { x: 4, y: 9 }, eel: { x: 7, y: 6, patrolIndex: 8 } };
  assert.equal(evaluateGlassRings(c4, 'up'), false);
  const r4 = stepPlayer(c4, 'up');
  assert.equal(r4.accepted, true);
  assert.equal(r4.state.glassRingsUsed, 0);
  assert.equal(r4.state.eel.patrolIndex, 9);
});

test('THE GLASS RINGS: eel stepping back onto player is swept', () => {
  const g0 = createGame(0);
  // Player at (1,4), eel at (1,5) idx15. Eel steps back to idx14 (1,6) — not onto player.
  // To land on player, eel's back-step must be player's tile.
  // Player at (1,6), eel at (1,5) idx15 (adjacent north). Player bumps west (0,6 wall).
  // Eel back-step: idx15 -> idx14 (1,6) = player's tile -> swept.
  const setup = { ...g0, player: { x: 1, y: 6 }, eel: { x: 1, y: 5, patrolIndex: 15 } };
  assert.equal(evaluateGlassRings(setup, 'left'), true);
  const r = stepPlayer(setup, 'left');
  assert.equal(r.accepted, true);
  assert.equal(r.state.status, 'swept');
  assert.equal(r.state.lastEvent.nodeId, 'glass-rings');
});

test('THE GLASS RINGS is self-limiting: after one ring the eel is no longer adjacent', () => {
  const g0 = createGame(0);
  const c1 = { ...g0, player: { x: 1, y: 4 }, eel: { x: 1, y: 5, patrolIndex: 15 } };
  const r1 = stepPlayer(c1, 'left');
  assert.equal(r1.state.lastEvent.type, 'glass-rings');
  // Now eel at (1,6), player at (1,4): Manhattan 2, not adjacent.
  assert.equal(isEelAdjacent(r1.state), false);
  // Second bump does nothing (blocked, eel stays).
  const r2 = stepPlayer(r1.state, 'left');
  assert.equal(r2.accepted, false);
  assert.equal(r2.state.steps, 1); // unchanged
  assert.deepEqual(r2.state.eel, r1.state.eel);
});
