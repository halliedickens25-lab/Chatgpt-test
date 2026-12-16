# SUB_AGENT_TASKS — Edition 04 (BRINE BELL)

*Scoped to edition 04 only. Keep this file current before delegating any task — it is the only handoff channel that survives a context reset.*

## 1. Queue

| ID | Task | Assignee | Allowed files | Definition of Done | Status |
| --- | --- | --- | --- | --- | --- |
| T-01 | Fix seed 43 unsolvable layout without breaking solvability or skill spread | lead | `prototype/src/room.js`, `tests/sweep.test.js` | `solveExact(43).won === true`, 100-chamber sweep `sharp === 1.0`, `sloppy <= 0.55`, `npm test` green | done (2026-12-16) |
| T-02 | Add Session 2 maze rule: wet boots + persistent chalk/death cairn carryover | lead | `prototype/src/{game,art,main}.js`, `prototype/index.html`, `tests/game.test.js` | Damp prints drag noise; chalk & death cairn inject purely and persist via `localStorage`; tests pin determinism | done (2026-12-16) |
| T-03 | Draft and test first named decision node (*The Hollow Answer*) as a pure module | lead | `prototype/src/nodes.js`, `prototype/src/game.js`, `tests/nodes.test.js`, `tests/game.test.js` | One-sentence rule, finite deterministic inputs, 64-case exhaustive truth-table test, wired into `stepPlayer` | done (2026-12-16) |
| T-04 | Implement Session 3 nodes #2–#4 (*Twice-Rung*, *Salt-Drunk*, *The Sluice Bargain*) | lead | `prototype/src/nodes.js`, `prototype/src/game.js`, `prototype/src/main.js`, `prototype/index.html`, `tests/nodes.test.js`, `tests/game.test.js`, `scripts/sweep.js` | Each has a 1-sentence rule, exhaustive truth table, and sweep `verdict === HOLDS` | done (2026-12-16) |
| T-05 | Silent 10-min mobile portrait playtest log (felt vs said) using `PLAYTEST.md` | human + lead | `PLAYTEST.md`, `CHAT-LOG.md`, `PROGRESS.md` | Written notes on confusion, tension, and edge-node reactions (3+ testers ideal) | queued (sheet ready) |
| T-06 | Add retry-mode sweep pass so *Twice-Rung* hit rate is tracked automatically | lead | `scripts/sweep.js`, `tests/sweep.test.js` | Sweep reports fresh + retry *Twice-Rung* triggers deterministically | done (2026-12-16) |
| T-07 | Add chained descent (`saltCarried`/`saltBanked`) + Node #5 (*The Toll of the Dry Boot*) + adversarial audit | lead | `prototype/src/{nodes,game,art,main}.js`, `prototype/index.html`, `tests/nodes.test.js`, `tests/game.test.js`, `tests/economy.test.js` | 5/5 named nodes tested exhaustively; 250-run salt conservation audit passes; sweep `HOLDS` | done (2026-12-16) |
| T-08 | Add reachable first ending (Depth 05 — The Bell-Well) + completion screen | lead | `prototype/src/{room,game,art,ending,audio,main}.js`, `prototype/index.html`, `package.json`, `scripts/sweep.js`, `tests/{ending,sweep}.test.js` | Player can reach a true ending from chamber 00 without help; sweep verifies solvability | done (2026-12-16) |

## 2. Rules of engagement

- **Scope boundary:** Sub-agents may edit files **only** inside `game-777/edition-04-brine-bell/`.
- **Forbidden:** Never edit `.github/workflows/` without explicit lead approval. Never edit or read-to-copy `edition-01-sevenfold-maze/`, `edition-02-open/`, `edition-03-dead-air/`, or any root-level doc. Never write a document governing more than one edition.
- **External services:** Never touch Supabase `Minime` (`fzrfuckydeerxaqxjwbw`) or `dead-air-clock` (`fhenjjipflnidvbmovvn`). Only query `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`) read-only unless a task explicitly asks for a migration.

## 3. How not to break the game

1. Run `npm test` **before** making edits and **after** making edits.
2. Never change a balance constant (echo threshold, brine lunge stride, pillar count, brine count) without a test that pins the new behaviour AND an updated `reports/sweep-summary.json` comparison.
3. Never edit `prototype/src/main.js` while a live playtest is running.
4. Never commit generated scratch files (`reports/sweep.json`, `reports/beacon-theatre.log`, screenshots, `node_modules/`).
5. Report — do not silently "fix" — anything unexpected or outside your task's allowed files.
6. Never add runtime LLM calls, network fetches, notification hooks, or paid-gate code.

## 4. Required report format

Every completed sub-agent task returns this exact four-line block:

- **Changed:** exact file paths and a 1-line summary per file.
- **Tests run:** exact command (`npm test`, `node scripts/sweep.js 100`) and pass/fail counts + verdict (`HOLDS` / `BROKEN`).
- **Sweep delta:** `sharp` / `cautious` / `sloppy` before → after (if mechanics/rooms changed).
- **Unverified:** anything not tested directly (e.g., real mobile touch feel, Safari viewport quirk).
