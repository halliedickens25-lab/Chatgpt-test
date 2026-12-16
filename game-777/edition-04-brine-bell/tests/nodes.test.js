import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NODE_CATALOG,
  NODE_IDS,
  evaluateHollowAnswer,
  evaluateTwiceRung,
  evaluateSaltDrunk,
  evaluateSluiceBargain,
  evaluateTollDryBoot,
  selectChalkDecoy,
} from '../prototype/src/nodes.js';
import { buildRoom } from '../prototype/src/room.js';

test('catalog defines all 5 named edge-decision nodes in one sentence each', () => {
  assert.equal(NODE_CATALOG.length, 5);
  const expectedIds = [
    NODE_IDS.HOLLOW_ANSWER,
    NODE_IDS.TWICE_RUNG,
    NODE_IDS.SALT_DRUNK,
    NODE_IDS.SLUICE_BARGAIN,
    NODE_IDS.TOLL_DRY_BOOT,
  ];
  assert.deepEqual(
    NODE_CATALOG.map((n) => n.id),
    expectedIds
  );
  for (const node of NODE_CATALOG) {
    assert.ok(node.name.length > 0);
    assert.equal(node.oneSentence.trim().endsWith('.'), true);
    assert.equal(node.oneSentence.split('. ').length, 1);
  }
});

test('Node 1 (The Hollow Answer) — exhaustive 64-case truth table', () => {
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

              assert.equal(res.triggered, expected);
              if (expected) {
                assert.equal(res.nodeId, NODE_IDS.HOLLOW_ANSWER);
                assert.equal(res.echoNext, 0);
                assert.deepEqual(res.toothAt, { x: dredger.x, y: dredger.y });
              }
            }
          }
        }
      }
    }
  }
});

test('Node 1 (The Hollow Answer) — straight lunge, blocked slide, boxed flip', () => {
  const room = buildRoom(0);

  const straight = evaluateHollowAnswer({
    room,
    playerAfter: { x: 4, y: 3 },
    dredger: { x: 5, y: 3, facing: 'right', lastStride: 0 },
    echoBefore: 0,
    wetTurnsBefore: 0,
    splashed: false,
    alreadyTriggered: false,
  });
  assert.deepEqual({ x: straight.dredgerNext.x, y: straight.dredgerNext.y }, { x: 6, y: 3 });

  const away = evaluateHollowAnswer({
    room,
    playerAfter: { x: 7, y: 4 },
    dredger: { x: 7, y: 3, facing: 'right', lastStride: 0 },
    echoBefore: 0,
    wetTurnsBefore: 0,
    splashed: false,
    alreadyTriggered: false,
  });
  assert.deepEqual({ x: away.dredgerNext.x, y: away.dredgerNext.y }, { x: 7, y: 2 });

  const boxed = evaluateHollowAnswer({
    room,
    playerAfter: { x: 1, y: 2 },
    dredger: { x: 1, y: 1, facing: 'left', lastStride: 0 },
    echoBefore: 0,
    wetTurnsBefore: 0,
    splashed: false,
    alreadyTriggered: false,
  });
  assert.deepEqual({ x: boxed.dredgerNext.x, y: boxed.dredgerNext.y }, { x: 1, y: 1 });
  assert.equal(boxed.dredgerNext.facing, 'right');
});

test('Node 2 (Twice-Rung) — exhaustive 64-case truth table & decoy tie-break', () => {
  const room = buildRoom(0);
  const decoy = selectChalkDecoy(room, ['1,1', '7,1', '4,7', '0,0', '4,0'], { x: 4, y: 7 });
  // (1,1) and (7,1) tie at distance 9; lowest y=1, lowest x=1 wins; walls/exit ignored.
  assert.deepEqual(decoy, { x: 1, y: 1 });

  for (const alreadyTriggered of [false, true]) {
    for (const onChalk of [false, true]) {
      for (const splashed of [false, true]) {
        for (const wetTurnsBefore of [0, 1]) {
          for (const echoBefore of [0, 1]) {
            for (const hasDecoy of [false, true]) {
              const res = evaluateTwiceRung({
                alreadyTriggered,
                onChalk,
                splashed,
                wetTurnsBefore,
                echoBefore,
                decoyTarget: hasDecoy ? decoy : null,
              });
              const expected =
                !alreadyTriggered &&
                onChalk &&
                !splashed &&
                wetTurnsBefore === 0 &&
                echoBefore === 1 &&
                hasDecoy;
              assert.equal(res.triggered, expected);
              if (expected) {
                assert.equal(res.nodeId, NODE_IDS.TWICE_RUNG);
                assert.deepEqual(res.decoyTarget, { x: 1, y: 1 });
              }
            }
          }
        }
      }
    }
  }
});

test('Node 3 (Salt-Drunk) — exhaustive 16-case truth table', () => {
  for (const alreadyTriggered of [false, true]) {
    for (const splashed of [false, true]) {
      for (const brineStreakBefore of [0, 1]) {
        for (const bonusOpen of [false, true]) {
          const res = evaluateSaltDrunk({
            alreadyTriggered,
            splashed,
            brineStreakBefore,
            bonusPos: { x: 4, y: 3 },
            bonusOpen,
          });
          const expected = !alreadyTriggered && splashed && brineStreakBefore >= 1 && bonusOpen;
          assert.equal(res.triggered, expected);
          if (expected) {
            assert.equal(res.nodeId, NODE_IDS.SALT_DRUNK);
            assert.deepEqual(res.playerNext, { x: 4, y: 3 });
          }
        }
      }
    }
  }
});

test('Node 4 (The Sluice Bargain) — exhaustive 8-case truth table', () => {
  for (const alreadyTriggered of [false, true]) {
    for (const pulledPin of [false, true]) {
      for (const wetTurnsBefore of [0, 1]) {
        const res = evaluateSluiceBargain({
          alreadyTriggered,
          pulledPin,
          wetTurnsBefore,
        });
        const expected = !alreadyTriggered && pulledPin && wetTurnsBefore > 0;
        assert.equal(res.triggered, expected);
        if (expected) {
          assert.equal(res.nodeId, NODE_IDS.SLUICE_BARGAIN);
          assert.equal(res.echoNext, 0);
          assert.equal(res.wetTurnsNext, 0);
        }
      }
    }
  }
});

test('Node 5 (The Toll of the Dry Boot) — exhaustive 32-case truth table & ceil half math', () => {
  for (const alreadyTriggered of [false, true]) {
    for (const pulledPin of [false, true]) {
      for (const wetTurnsBefore of [0, 1]) {
        for (const splashed of [false, true]) {
          for (const saltCarried of [0, 1, 2, 5]) {
            const res = evaluateTollDryBoot({
              alreadyTriggered,
              pulledPin,
              wetTurnsBefore,
              splashed,
              saltCarried,
            });
            const expected =
              !alreadyTriggered &&
              pulledPin &&
              wetTurnsBefore === 0 &&
              !splashed &&
              saltCarried >= 2;
            assert.equal(res.triggered, expected);
            if (expected) {
              assert.equal(res.nodeId, NODE_IDS.TOLL_DRY_BOOT);
              assert.equal(res.tollPaid, Math.ceil(saltCarried / 2));
              assert.equal(res.saltNext + res.tollPaid, saltCarried);
              assert.equal(res.silentGrace, 2);
            } else {
              assert.equal(res.tollPaid, 0);
              assert.equal(res.saltNext, saltCarried);
            }
          }
        }
      }
    }
  }
});
