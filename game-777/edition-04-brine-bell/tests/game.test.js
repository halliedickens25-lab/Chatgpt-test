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

test('room generation is deterministic by seed across 20 chambers', () => {
  for (let seed = 0; seed < 20; seed++) {
    assert.deepEqual(buildRoom(seed), buildRoom(seed));
  }
});
