import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateHollowAnswer, NODE_CATALOG, NODE_IDS } from '../prototype/src/nodes.js';
import { buildRoom } from '../prototype/src/room.js';

test('catalog defines The Hollow Answer in one sentence with stable id', () => {
  const node = NODE_CATALOG.find((n) => n.id === NODE_IDS.HOLLOW_ANSWER);
  assert.ok(node);
  assert.equal(node.name, 'The Hollow Answer');
  assert.equal(node.oneSentence.trim().endsWith('.'), true);
});

test('exhaustive finite truth table for The Hollow Answer (64 combinations)', () => {
  const room = buildRoom(0);
  const playerAfter = { x: 4, y: 6 };

  for (const alreadyTriggered of [false, true]) {
    for (const echoBefore of [0, 1]) {
      for (const wetTurnsBefore of [0, 1]) {
        for (const splashed of [false, true]) {
          for (const dist of [1, 2]) {
            for (const facingPlayer of [false, true]) {
              const dredger =
                dist === 1
                  ? { x: 4, y: 5, facing: facingPlayer ? 'down' : 'right', lastStride: 0 }
                  : { x: 4, y: 4, facing: facingPlayer ? 'down' : 'right', lastStride: 0 };

              const res = evaluateHollowAnswer({
                room,
                playerAfter,
                dredger,
                echoBefore,
                wetTurnsBefore,
                splashed,
                alreadyTriggered,
              });

              const expected =
                !alreadyTriggered &&
                echoBefore === 0 &&
                wetTurnsBefore === 0 &&
                !splashed &&
                dist === 1 &&
                !facingPlayer;

              assert.equal(
                res.triggered,
                expected,
                `mismatch for trigger=${alreadyTriggered} echo=${echoBefore} wet=${wetTurnsBefore} splash=${splashed} dist=${dist} facingPlayer=${facingPlayer}`
              );

              if (expected) {
                assert.equal(res.nodeId, NODE_IDS.HOLLOW_ANSWER);
                assert.equal(res.echoNext, 0);
                assert.deepEqual(res.toothAt, { x: dredger.x, y: dredger.y });
                assert.ok(res.dredgerNext);
              }
            }
          }
        }
      }
    }
  }
});

test('The Hollow Answer lunges straight when open, slides away when straight is blocked, or flips facing if boxed', () => {
  const room = buildRoom(0);

  // Straight open: Dredger at (5, 3) facing right (away from player at (4,3)) -> straight (6, 3) is salt.
  const straight = evaluateHollowAnswer({
    room,
    playerAfter: { x: 4, y: 3 },
    dredger: { x: 5, y: 3, facing: 'right', lastStride: 0 },
    echoBefore: 0,
    wetTurnsBefore: 0,
    splashed: false,
    alreadyTriggered: false,
  });
  assert.equal(straight.triggered, true);
  assert.deepEqual({ x: straight.dredgerNext.x, y: straight.dredgerNext.y }, { x: 6, y: 3 });
  assert.equal(straight.dredgerNext.facing, 'right');

  // Straight blocked by wall: Dredger at (5, 4) facing up into wall? No, (5,3) is brine.
  // Use (7, 3) facing right into wall (8, 3), player at (7, 4) (orthogonal, NOT straight) -> away is (7, 2)!
  const away = evaluateHollowAnswer({
    room,
    playerAfter: { x: 7, y: 4 },
    dredger: { x: 7, y: 3, facing: 'right', lastStride: 0 },
    echoBefore: 0,
    wetTurnsBefore: 0,
    splashed: false,
    alreadyTriggered: false,
  });
  assert.equal(away.triggered, true);
  assert.deepEqual({ x: away.dredgerNext.x, y: away.dredgerNext.y }, { x: 7, y: 2 });
  assert.equal(away.dredgerNext.facing, 'up');

  // Boxed corner: Dredger at (1, 1) facing left (wall), player at (1, 2) -> away is (1,0) wall -> flips right!
  const boxed = evaluateHollowAnswer({
    room,
    playerAfter: { x: 1, y: 2 },
    dredger: { x: 1, y: 1, facing: 'left', lastStride: 0 },
    echoBefore: 0,
    wetTurnsBefore: 0,
    splashed: false,
    alreadyTriggered: false,
  });
  assert.equal(boxed.triggered, true);
  assert.deepEqual({ x: boxed.dredgerNext.x, y: boxed.dredgerNext.y }, { x: 1, y: 1 });
  assert.equal(boxed.dredgerNext.facing, 'right');
});
