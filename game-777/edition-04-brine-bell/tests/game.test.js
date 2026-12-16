import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, stepPlayer, legalMoves, nextDredgerStep } from '../prototype/src/game.js';
import { buildRoom, TILE, tileAt } from '../prototype/src/room.js';

test('room 0 builds with expected landmarks and dry start', () => {
  const room = buildRoom(0);
  assert.equal(room.width, 9);
  assert.equal(room.height, 9);
  assert.equal(tileAt(room, room.exit.x, room.exit.y), TILE.EXIT);
  assert.equal(tileAt(room, room.playerStart.x, room.playerStart.y), TILE.SALT);
  assert.deepEqual(room.pin, { x: 1, y: 4 });
  assert.deepEqual(room.dredgerStart, { x: 4, y: 1 });
});

test('walking into a wall or locked exit rejects without consuming a step', () => {
  const g0 = createGame(0);
  const blockedSouth = stepPlayer(g0, 'down');
  assert.equal(blockedSouth.accepted, false);
  assert.equal(blockedSouth.state.steps, 0);
  assert.deepEqual(blockedSouth.state.player, g0.player);
  assert.deepEqual(blockedSouth.state.dredger, g0.dredger);

  // Place player just south of locked exit to test exit lock
  const nearExit = {
    ...g0,
    player: { x: g0.room.exit.x, y: g0.room.exit.y + 1 },
    dredger: { x: 7, y: 7, facing: 'left', lastStride: 0 },
  };
  const blockedExit = stepPlayer(nearExit, 'up');
  assert.equal(blockedExit.accepted, false);
  assert.equal(blockedExit.state.status, 'playing');
});

test('dry salt advances Dredger on every 2nd step; brine splash lunges 2 steps immediately', () => {
  const g0 = createGame(0);

  // First dry step left onto salt (3, 7): echo becomes 1, Dredger waits.
  const dry1 = stepPlayer(g0, 'left');
  assert.equal(dry1.accepted, true);
  assert.equal(dry1.state.steps, 1);
  assert.equal(dry1.state.splashes, 0);
  assert.equal(dry1.state.echo, 1);
  assert.equal(dry1.state.dredger.lastStride, 0);

  // Second dry step left onto salt (2, 7): echo hits 2 -> resets to 0, Dredger moves 1.
  const dry2 = stepPlayer(dry1.state, 'left');
  assert.equal(dry2.accepted, true);
  assert.equal(dry2.state.echo, 0);
  assert.equal(dry2.state.dredger.lastStride, 1);

  // Put player right beside a brine tile (4, 5) with Dredger far enough to lunge 2 clean steps.
  const besideBrine = {
    ...g0,
    echo: 1,
    player: { x: 4, y: 6 },
    dredger: { x: 4, y: 1, facing: 'down', lastStride: 0 },
  };
  assert.equal(tileAt(besideBrine.room, 4, 5), TILE.BRINE);
  const wet = stepPlayer(besideBrine, 'up');
  assert.equal(wet.accepted, true);
  assert.equal(wet.state.splashes, 1);
  assert.equal(wet.state.echo, 0);
  assert.equal(wet.state.lastEvent.splashed, true);
  assert.equal(wet.state.dredger.lastStride, 2);
  assert.deepEqual({ x: wet.state.dredger.x, y: wet.state.dredger.y }, { x: 4, y: 3 });
});

test('blind Dredger snags on a pillar instead of pathfinding around', () => {
  const g0 = createGame(0);
  // In room 0, (2, 2) is a wall pillar. Player at (2, 3), Dredger at (2, 1):
  // Dominant axis is vertical south -> blocked by (2, 2), dx = 0 so no secondary axis -> snags!
  const testState = {
    ...g0,
    player: { x: 2, y: 3 },
    dredger: { x: 2, y: 1, facing: 'down', lastStride: 0 },
  };
  assert.equal(tileAt(testState.room, 2, 2), TILE.WALL);
  const next = nextDredgerStep(testState);
  assert.equal(next.moved, false);
  assert.equal(next.x, 2);
  assert.equal(next.y, 1);
});

test('pulling the pin opens the exit and stepping through clears the chamber', () => {
  const g0 = createGame(0);
  const atPinDoor = {
    ...g0,
    player: { x: 1, y: 5 },
    dredger: { x: 7, y: 7, facing: 'left', lastStride: 0 },
  };
  const pulled = stepPlayer(atPinDoor, 'up');
  assert.equal(pulled.accepted, true);
  assert.equal(pulled.state.pinPulled, true);
  assert.equal(pulled.state.lastEvent.pulledPin, true);

  const beforeExit = {
    ...pulled.state,
    player: { x: g0.room.exit.x, y: g0.room.exit.y + 1 },
    dredger: { x: 7, y: 7, facing: 'left', lastStride: 0 },
  };
  const cleared = stepPlayer(beforeExit, 'up');
  assert.equal(cleared.accepted, true);
  assert.equal(cleared.state.status, 'cleared');
});

test('getting reached by the Dredger ends the run as caught', () => {
  const g0 = createGame(0);
  const cornered = {
    ...g0,
    player: { x: 4, y: 6 },
    dredger: { x: 4, y: 3, facing: 'down', lastStride: 0 },
  };
  // Step onto brine (4, 5): Dredger takes 2 steps (4,4 -> 4,5) and catches player!
  const caught = stepPlayer(cornered, 'up');
  assert.equal(caught.accepted, true);
  assert.equal(caught.state.status, 'caught');
});

test('simulation is pure and deterministic for identical input sequences', () => {
  const seq = ['left', 'left', 'left', 'up', 'up', 'up', 'right'];
  let a = createGame(0);
  let b = createGame(0);
  for (const dir of seq) {
    a = stepPlayer(a, dir).state;
    b = stepPlayer(b, dir).state;
  }
  assert.deepEqual(a, b);
  assert.ok(legalMoves(createGame(0)).length >= 2);
});

test('wet boots drag brine onto dry salt for 1 damp step, pulling 1 Dredger step before drying', () => {
  const g0 = createGame(0);
  const besideBrine = {
    ...g0,
    player: { x: 4, y: 6 },
    dredger: { x: 4, y: 1, facing: 'down', lastStride: 0 },
  };
  // Step onto brine (4, 5): splashes, sets wetTurns = 1, Dredger lunges 2 to (4, 3).
  const wet = stepPlayer(besideBrine, 'up').state;
  assert.equal(wet.wetTurns, 1);
  assert.equal(wet.dredger.lastStride, 2);
  assert.deepEqual({ x: wet.dredger.x, y: wet.dredger.y }, { x: 4, y: 3 });

  // Step down onto dry salt (4, 6) while wet: leaves damp print, wetTurns 1 -> 0, Dredger moves 1.
  assert.equal(tileAt(wet.room, 4, 6), TILE.SALT);
  const damp = stepPlayer(wet, 'down').state;
  assert.equal(damp.wetTurns, 0);
  assert.equal(damp.lastEvent.wetStep, true);
  assert.ok(damp.dampTiles.includes('4,6'));
  assert.equal(damp.dredger.lastStride, 1);

  // Next dry step left onto (3, 6): boots are dry again -> quiet +1 echo, Dredger waits.
  assert.equal(tileAt(damp.room, 3, 6), TILE.SALT);
  const dryAgain = stepPlayer(damp, 'left').state;
  assert.equal(dryAgain.echo, 1);
  assert.equal(dryAgain.dredger.lastStride, 0);
});

test('The Hollow Answer triggers once on dry blind flank and ignores face-on contact', () => {
  const g0 = createGame(0);
  // Facing left directly toward player at (4, 7): must NOT fire.
  const faceOn = {
    ...g0,
    echo: 0,
    wetTurns: 0,
    player: { x: 3, y: 7 },
    dredger: { x: 5, y: 7, facing: 'left', lastStride: 0 },
  };
  const missed = stepPlayer(faceOn, 'right').state;
  assert.equal(missed.hollowAnswerUsed, false);
  assert.equal(missed.teeth, 0);
  assert.equal(missed.echo, 1);

  // Facing right (away from player at (4, 7)): fires once, lunges right to (6, 7), tooth +1.
  const flank = {
    ...g0,
    echo: 0,
    wetTurns: 0,
    player: { x: 3, y: 7 },
    dredger: { x: 5, y: 7, facing: 'right', lastStride: 0 },
  };
  const first = stepPlayer(flank, 'right').state;
  assert.equal(first.status, 'playing');
  assert.equal(first.hollowAnswerUsed, true);
  assert.equal(first.teeth, 1);
  assert.equal(first.echo, 0);
  assert.equal(first.lastEvent.nodeId, 'the-hollow-answer');
  assert.deepEqual(first.nodesTriggered, ['the-hollow-answer']);
  assert.deepEqual({ x: first.dredger.x, y: first.dredger.y }, { x: 6, y: 7 });

  // Does not re-trigger in the same chamber.
  const second = stepPlayer(first, 'right').state;
  assert.equal(second.teeth, 1);
  assert.equal(second.lastEvent.nodeId, null);
});

test('Twice-Rung throws echo to farthest chalk mark and pulls Dredger away once', () => {
  // Chalk at (3, 7) (under foot) and (7, 1) (far decoy in NE corner).
  const g = createGame(0, { chalk: ['3,7', '7,1'] });
  const setup = {
    ...g,
    echo: 1,
    wetTurns: 0,
    player: { x: 4, y: 7 },
    dredger: { x: 4, y: 1, facing: 'down', lastStride: 0 },
  };
  const next = stepPlayer(setup, 'left').state;
  assert.equal(next.twiceRungUsed, true);
  assert.equal(next.lastEvent.nodeId, 'twice-rung');
  assert.deepEqual(next.lastEvent.rippleAt, { x: 7, y: 1 });
  // Dredger stepped EAST toward (7, 1) instead of SOUTH toward (3, 7)!
  assert.deepEqual({ x: next.dredger.x, y: next.dredger.y }, { x: 5, y: 1 });
});

test('Salt-Drunk slides 1 bonus tile on consecutive brine splash while Dredger chases splash tile', () => {
  const g = createGame(0);
  // Start right below brine column (4,5) -> (4,4) -> (4,3)
  const s0 = {
    ...g,
    player: { x: 4, y: 6 },
    dredger: { x: 7, y: 1, facing: 'left', lastStride: 0 },
  };
  const s1 = stepPlayer(s0, 'up').state; // (4, 5) brine, streak=1
  assert.equal(s1.brineStreak, 1);
  assert.equal(s1.saltDrunkUsed, false);

  const s2 = stepPlayer(s1, 'up').state; // (4, 4) brine -> slides bonus tile to (4, 3)!
  assert.equal(s2.saltDrunkUsed, true);
  assert.equal(s2.lastEvent.nodeId, 'salt-drunk');
  assert.deepEqual(s2.player, { x: 4, y: 3 });
  assert.deepEqual(s2.lastEvent.rippleAt, { x: 4, y: 4 });
  assert.equal(s2.dredger.lastStride, 2);
});

test('The Sluice Bargain stuns Dredger, dries boots, and opens exit when pin pulled wet', () => {
  const g = createGame(0);
  const wetAtDoor = {
    ...g,
    echo: 1,
    wetTurns: 1,
    player: { x: 1, y: 5 },
    dredger: { x: 1, y: 3, facing: 'down', lastStride: 0 },
  };
  const res = stepPlayer(wetAtDoor, 'up').state;
  assert.equal(res.pinPulled, true);
  assert.equal(res.sluiceBargainUsed, true);
  assert.equal(res.wetTurns, 0);
  assert.equal(res.echo, 0);
  assert.equal(res.dredger.lastStride, 0);
  assert.equal(res.lastEvent.nodeId, 'the-sluice-bargain');
  assert.deepEqual({ x: res.dredger.x, y: res.dredger.y }, { x: 1, y: 3 });
});

test('The Toll of the Dry Boot claims half Salt, grants 2 silent dry steps, and breaks on splash', () => {
  const g = createGame(0, null, { saltCarried: 3 });
  const dryAtPin = {
    ...g,
    echo: 1,
    wetTurns: 0,
    player: { x: 1, y: 5 },
    dredger: { x: 4, y: 1, facing: 'down', lastStride: 0 },
  };
  const paid = stepPlayer(dryAtPin, 'up').state; // pulls pin at (1, 4)
  assert.equal(paid.tollDryBootUsed, true);
  assert.equal(paid.tollPaid, 2); // ceil(3/2)
  assert.equal(paid.saltCarried, 1);
  assert.equal(paid.silentGrace, 2);
  assert.equal(paid.echo, 0);
  assert.equal(paid.lastEvent.nodeId, 'the-toll-of-the-dry-boot');
  assert.deepEqual({ x: paid.dredger.x, y: paid.dredger.y }, { x: 4, y: 1 });

  // First silent dry step (1, 3): echo stays 0, Dredger motionless.
  const h1 = stepPlayer(paid, 'up').state;
  assert.equal(h1.silentGrace, 1);
  assert.equal(h1.echo, 0);
  assert.equal(h1.lastEvent.silentStep, true);
  assert.equal(h1.dredger.lastStride, 0);

  // Second silent dry step (1, 2): echo stays 0, Dredger motionless.
  const h2 = stepPlayer(h1, 'up').state;
  assert.equal(h2.silentGrace, 0);
  assert.equal(h2.echo, 0);
  assert.equal(h2.dredger.lastStride, 0);

  // Third dry step (1, 1): grace spent, echo resumes at 1.
  const normal = stepPlayer(h2, 'up').state;
  assert.equal(normal.echo, 1);
});

test('persistent chamber memory copies cleanly without mutating caller input', () => {
  const mem = { chalk: ['4,7', '3,7'], deathAt: { x: 3, y: 6 } };
  const g = createGame(0, mem);
  assert.deepEqual(g.memory, mem);
  mem.chalk.push('9,9');
  assert.deepEqual(g.memory.chalk, ['4,7', '3,7']);
});

test('room generation is deterministic by seed across 20 chambers', () => {
  for (let seed = 0; seed < 20; seed++) {
    assert.deepEqual(buildRoom(seed), buildRoom(seed));
  }
});
