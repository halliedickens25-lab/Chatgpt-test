/**
 * Deterministic balance sweep for BRINE BELL (Edition 04).
 *
 * Plays N seeded chambers across three deterministic pilots:
 *   - sharp    : exact state-space solver (finds a guaranteed winning route if one exists)
 *   - cautious : 2-ply thinking pilot (checks next-turn safety, weighs dry detours vs brine)
 *   - sloppy   : walkable-route pilot that rushes straight to pin/exit ignoring brine splashes
 *
 * Zero randomness (no Math.random), zero timestamps in verdict logic.
 * Exit code is always 0: broken balance is recorded as data in reports/sweep-summary.json,
 * never as a screaming CI alert.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGame, stepPlayer, legalMoves, DIRS, isWalkableForPlayer } from '../prototype/src/game.js';
import { tileAt, TILE } from '../prototype/src/room.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const reportsDir = path.join(rootDir, 'reports');

function manhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function goalPos(state) {
  return state.pinPulled ? state.room.exit : state.room.pin;
}

/**
 * Shortest walkable cost from start to goal (used only by sweep test pilots).
 * When brinePenalty > 0, the pilot prefers dry detours over loud puddles.
 */
function weightedWalkDistance(state, start, goal, brinePenalty) {
  const w = state.room.width;
  const dist = new Float64Array(w * state.room.height).fill(Infinity);
  const startIdx = start.y * w + start.x;
  dist[startIdx] = 0;
  const open = [{ x: start.x, y: start.y, cost: 0 }];

  while (open.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].cost < open[bestIdx].cost) bestIdx = i;
    }
    const cur = open.splice(bestIdx, 1)[0];
    if (cur.x === goal.x && cur.y === goal.y) return cur.cost;
    const curIdx = cur.y * w + cur.x;
    if (cur.cost > dist[curIdx]) continue;

    for (const dir of Object.values(DIRS)) {
      const nx = cur.x + dir.dx;
      const ny = cur.y + dir.dy;
      if (!isWalkableForPlayer(state, nx, ny)) continue;
      const stepCost = tileAt(state.room, nx, ny) === TILE.BRINE ? 1 + brinePenalty : 1;
      const nextCost = cur.cost + stepCost;
      const nIdx = ny * w + nx;
      if (nextCost < dist[nIdx]) {
        dist[nIdx] = nextCost;
        open.push({ x: nx, y: ny, cost: nextCost });
      }
    }
  }
  return 999;
}

function stateKey(state) {
  return [
    state.player.x,
    state.player.y,
    state.dredger.x,
    state.dredger.y,
    state.pinPulled ? 1 : 0,
    state.echo,
    state.wetTurns,
    state.silentGrace > 0 ? 1 : 0,
    state.brineStreak > 0 ? 1 : 0,
    state.hollowAnswerUsed ? 1 : 0,
    state.twiceRungUsed ? 1 : 0,
    state.saltDrunkUsed ? 1 : 0,
    state.sluiceBargainUsed ? 1 : 0,
    state.tollDryBootUsed ? 1 : 0,
  ].join('|');
}

/**
 * Exact BFS over finite chamber state to prove solvability and act as
 * the "sharp" ceiling pilot.
 */
export function solveExact(seed, maxStates = 55000, options = null) {
  const start = createGame(seed, null, options);
  const seen = new Set([stateKey(start)]);
  const queue = [{ state: start, path: [] }];
  let head = 0;

  while (head < queue.length && seen.size < maxStates) {
    const { state, path: moves } = queue[head++];
    if (moves.length >= 48) continue;

    for (const dir of Object.keys(DIRS)) {
      const { state: next, accepted } = stepPlayer(state, dir);
      if (!accepted) continue;
      if (next.status === 'cleared') {
        return {
          won: true,
          steps: next.steps,
          splashes: next.splashes,
          teeth: next.teeth,
          nodesTriggered: next.nodesTriggered,
          moves: [...moves, dir],
        };
      }
      if (next.status === 'caught') continue;

      const key = stateKey(next);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ state: next, path: [...moves, dir] });
    }
  }

  return {
    won: false,
    steps: 0,
    splashes: 0,
    teeth: 0,
    nodesTriggered: [],
    reason: seen.size >= maxStates ? 'budget' : 'unsolvable',
  };
}

function playHeuristic(seed, mode, maxSteps = 52, memory = null, options = null) {
  let state = createGame(seed, memory, options);
  const visitCounts = new Map([[`${state.player.x},${state.player.y}|${state.pinPulled ? 1 : 0}`, 1]]);

  for (let turn = 0; turn < maxSteps && state.status === 'playing'; turn++) {
    const moves = legalMoves(state);
    if (moves.length === 0) break;

    let best = null;
    let bestScore = -Infinity;

    for (const dir of moves) {
      const { state: next, accepted } = stepPlayer(state, dir);
      if (!accepted) continue;

      if (next.status === 'cleared') {
        best = next;
        break;
      }

      const g = goalPos(next);
      const distEnemy = manhattan(next.player, next.dredger);
      const vKey = `${next.player.x},${next.player.y}|${next.pinPulled ? 1 : 0}`;
      const repeats = visitCounts.get(vKey) || 0;

      let score;
      if (mode === 'sloppy') {
        // Naive rush: takes shortest path to pin/exit ignoring brine puddles and Dredger stride.
        const distGoal = weightedWalkDistance(next, next.player, g, 0);
        if (next.status === 'caught') {
          score = -10000;
        } else {
          score = -distGoal * 10 - repeats * 4;
          if (next.lastEvent.pulledPin) score += 25;
        }
      } else {
        // Thinking human pilot (2-ply safety check): avoids stepping into a tile
        // where every follow-up step gets caught, and moderately favors dry salt
        // while still cutting across brine when it buys a clear escape.
        if (next.status === 'caught') {
          score = -10000;
        } else {
          const followUps = legalMoves(next).map((f) => stepPlayer(next, f).state);
          const safeFollowUps = followUps.filter(
            (s) => s.status === 'cleared' || s.status === 'playing'
          );
          const canWinNext = followUps.some((s) => s.status === 'cleared');
          if (canWinNext) {
            score = 10000;
          } else if (safeFollowUps.length === 0) {
            score = -5000;
          } else {
            const distGoal = weightedWalkDistance(next, next.player, g, 0.5);
            score = -distGoal * 10 - repeats * 10;
            score += Math.min(distEnemy, 3) * 3;
            if (safeFollowUps.length >= 2) score += 6;
            if (next.lastEvent.snagged) score += 8;
            if (next.lastEvent.pulledPin) score += 60;
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        best = next;
      }
    }

    if (!best) break;
    state = best;
    const key = `${state.player.x},${state.player.y}|${state.pinPulled ? 1 : 0}`;
    visitCounts.set(key, (visitCounts.get(key) || 0) + 1);
  }

  return {
    won: state.status === 'cleared',
    steps: state.steps,
    splashes: state.splashes,
    teeth: state.teeth,
    visited: state.visited,
    deathAt: state.status === 'caught' ? { x: state.player.x, y: state.player.y } : null,
    nodesTriggered: state.nodesTriggered,
    reason: state.status === 'playing' ? 'timeout' : state.status,
  };
}

export function runSweep(seedCount = 100) {
  const pilots = ['sharp', 'cautious', 'sloppy'];
  const results = {};

  for (const pilot of pilots) {
    let wins = 0;
    let totalSteps = 0;
    let totalSplashes = 0;
    const nodeCounts = {
      'the-hollow-answer': 0,
      'twice-rung': 0,
      'salt-drunk': 0,
      'the-sluice-bargain': 0,
      'the-toll-of-the-dry-boot': 0,
    };
    let earliestLoss = null;
    const lossReasons = {};

    for (let seed = 0; seed < seedCount; seed++) {
      const outcome = pilot === 'sharp' ? solveExact(seed) : playHeuristic(seed, pilot);
      for (const id of outcome.nodesTriggered || []) {
        nodeCounts[id] = (nodeCounts[id] || 0) + 1;
      }
      if (outcome.won) {
        wins += 1;
        totalSteps += outcome.steps;
        totalSplashes += outcome.splashes;
      } else {
        lossReasons[outcome.reason] = (lossReasons[outcome.reason] || 0) + 1;
        if (!earliestLoss) {
          earliestLoss = { seed, reason: outcome.reason };
        }
      }
    }

    results[pilot] = {
      chambers: seedCount,
      wins,
      winRate: Number((wins / seedCount).toFixed(4)),
      avgStepsOnWin: wins > 0 ? Number((totalSteps / wins).toFixed(2)) : 0,
      avgSplashesOnWin: wins > 0 ? Number((totalSplashes / wins).toFixed(2)) : 0,
      nodeCounts,
      lossReasons,
      earliestLoss,
    };
  }

  // Retry-mode check: replay each chamber with chalk + death cairn saved from attempt #1
  // so retry-only node "Twice-Rung" is exercised continuously in automated sweeps.
  let retryWins = 0;
  let twiceRungHits = 0;
  for (let seed = 0; seed < seedCount; seed++) {
    const first = playHeuristic(seed, 'cautious');
    const second = playHeuristic(seed, 'cautious', 52, {
      chalk: first.visited,
      deathAt: first.deathAt,
    });
    if (second.won) retryWins += 1;
    if ((second.nodesTriggered || []).includes('twice-rung')) twiceRungHits += 1;
  }

  // Carried-salt descent check: enter each chamber with 2 unbanked Salt so
  // "The Toll of the Dry Boot" is exercised continuously in automated sweeps.
  let saltWins = 0;
  let tollDryBootHits = 0;
  for (let seed = 0; seed < seedCount; seed++) {
    const res = playHeuristic(seed, 'cautious', 52, null, { saltCarried: 2 });
    if (res.won) saltWins += 1;
    if ((res.nodesTriggered || []).includes('the-toll-of-the-dry-boot')) tollDryBootHits += 1;
  }

  const problems = [];
  if (results.sharp.winRate < 0.95) {
    problems.push(`sharp winRate ${results.sharp.winRate} < 0.95 (unsolvable seeds present)`);
  }
  if (results.cautious.winRate <= results.sloppy.winRate) {
    problems.push(`skill inversion: cautious ${results.cautious.winRate} <= sloppy ${results.sloppy.winRate}`);
  }
  if (results.sloppy.winRate > 0.65) {
    problems.push(`sloppy winRate ${results.sloppy.winRate} > 0.65 (chamber too forgiving)`);
  }
  if (results.cautious.winRate < 0.55) {
    problems.push(`cautious winRate ${results.cautious.winRate} < 0.55 (local play too punishing)`);
  }

  // Ending chamber check: Depth 05 (The Bell-Well) must remain solvable by optimal play.
  const endingRes = solveExact(4, 55000, { ending: true });
  if (!endingRes.won) {
    problems.push('ending chamber The Bell-Well is unsolvable');
  }

  return {
    generatedBy: 'game-777/edition-04-brine-bell/scripts/sweep.js',
    version: '0.2.1',
    totalChambers: seedCount,
    verdict: problems.length === 0 ? 'HOLDS' : 'BROKEN',
    problems,
    byPilot: results,
    retryCheck: {
      chambers: seedCount,
      wins: retryWins,
      winRate: Number((retryWins / seedCount).toFixed(4)),
      twiceRungHits,
    },
    carriedSaltCheck: {
      chambers: seedCount,
      initialSalt: 2,
      wins: saltWins,
      winRate: Number((saltWins / seedCount).toFixed(4)),
      tollDryBootHits,
    },
    endingCheck: {
      id: 'the-bell-well',
      solvable: endingRes.won,
      steps: endingRes.steps,
      splashes: endingRes.splashes,
    },
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const seedArg = Number(process.argv.find((a) => /^\d+$/.test(a))) || 100;
  const report = runSweep(seedArg);

  fs.mkdirSync(reportsDir, { recursive: true });
  fs.writeFileSync(path.join(reportsDir, 'sweep.json'), JSON.stringify(report, null, 2) + '\n');

  const summary = {
    generatedBy: report.generatedBy,
    version: report.version,
    chambers: report.totalChambers,
    verdict: report.verdict,
    problems: report.problems,
    byPilot: report.byPilot,
    retryCheck: report.retryCheck,
    carriedSaltCheck: report.carriedSaltCheck,
    endingCheck: report.endingCheck,
    when: process.env.GITHUB_RUN_ID ? `run ${process.env.GITHUB_RUN_ID}` : 'local',
  };
  fs.writeFileSync(path.join(reportsDir, 'sweep-summary.json'), JSON.stringify(summary, null, 2) + '\n');

  console.log(JSON.stringify(summary, null, 2));
}
