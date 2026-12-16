# SUB_AGENT_TASKS — Edition 04 (BRINE BELL)

*Scoped to edition 04 only. Keep this file current before delegating any task — it is the only handoff channel that survives a context reset.*

## 1. Queue

| ID | Task | Assignee | Allowed files | Definition of Done | Status |
| --- | --- | --- | --- | --- | --- |
| T-01 | Investigate and fix seed 43 unsolvable layout without breaking 99%+ solvability or skill spread | unassigned | `prototype/src/room.js`, `tests/game.test.js` | `solveExact(43).won === true`, 100-chamber sweep `sharp >= 0.99`, `sloppy <= 0.55`, `npm test` green | queued |
| T-02 | Add Session 2 maze rule: persistent chalk trail carryover across chained chambers | unassigned | `prototype/src/{game,room,art,main}.js`, `tests/game.test.js` | Chalk from prior room renders on shared coordinates and survives retry rules; tests pin determinism | queued |
| T-03 | Draft and test first named decision node (*The Hollow Answer*) as a pure module | unassigned | `prototype/src/nodes.js`, `tests/nodes.test.js` | One-sentence rule, finite deterministic inputs, exhaustive truth-table test, zero randomness | queued |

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
