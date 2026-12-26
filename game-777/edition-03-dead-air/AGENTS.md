# AGENTS.md — DEAD AIR only

Rules for anyone, or anything, editing this game. Read before your first change. If a task
prompt conflicts with this file, **this file wins** — stop and say so.

Scope: `edition-03-dead-air/` and nothing outside it. Do not edit other directories, do not
generalise a rule here into a rule for other projects, and do not add documents that claim
to govern more than this game.

## 1. Invariants

Breaking one of these breaks the game, not just the code.

1. **Determinism.** All simulation decisions go through `prototype/src/rng.js`. No
   `Math.random()`, `Date.now()`, or `performance.now()` in `station.js`, `audience.js`, or
   `programs.js`. `main.js` and `art.js` are presentation and may use the clock. Enforced in
   CI.
2. **Rules are DOM-free.** `station.js`, `audience.js`, and `programs.js` must run in plain
   Node so they can be tested. Never import `main.js` or `art.js` from a rules module.
3. **The player must be able to read the audience.** Each channel box shows the predicted
   steady-state audience because the design promises that a lost viewer is always a legible
   consequence. Never make the simulation opaque, and never let it "cheat" to raise
   difficulty — raise difficulty by changing what it knows (`heat`, band width, window
   length).
4. **Both edges of the band are lethal.** If being too popular stops having a consequence,
   the entire game collapses into "maximise ratings" and the hook is gone. See
   `SYSTEMS.md` §1.3.
5. **A safe programme must always exist somewhere in the schedule.** Otherwise the player
   can be handed an unwinnable position through no fault of their own. Asserted in tests.
6. **No deception, no paid progress.** `POLICY.md`. Non-negotiable.
7. **No runtime model or network call.** `POLICY.md` §2. Non-negotiable.
8. **No new runtime dependencies.** This game is dependency-free on purpose: it must run
   from a bare checkout, offline, on a phone. If you think you need a library, stop and
   write up why instead.
9. **Balance numbers move one at a time.** Never adjust draws, durations, thresholds, or
   window lengths as a drive-by inside an unrelated change.

## 2. The design tests are the product

`tests/station.test.js` contains assertions that the game is still *playable*, not merely
valid:

- `a competent operator survives to dawn` (across six seeds) — if the scripted operator
  cannot win, the game is unwinnable.
- `a safe programme is always available somewhere in the schedule` — the schedule
  invariant.
- `no channel is a safe home for the whole night` — otherwise the dial is decoration.
- `an unpiloted station does not survive` — the band must bite.
- `popularity is the danger: boosting a hit programme gets you noticed` and
  `a dying transmitter starves the audience` — the two lethal edges.

If you change content or balance, **these are the tests that matter**. A refactor that keeps
them green did not break the game; one that turns them red has, even if every unit test
still passes.

## 3. File ownership

| Path | Concern | Protocol |
|---|---|---|
| `prototype/src/rng.js` | determinism | frozen; additive only |
| `prototype/src/programs.js` | schedule/data | tests must pass; draws are balance |
| `prototype/src/audience.js` | the model | `tests/audience.test.js` must pass |
| `prototype/src/station.js` | rules | `tests/station.test.js` must pass |
| `prototype/src/{main,art}.js` | presentation | no logic changes; verify by playing |
| `CONCEPT.md`, `LORE.md` | design/canon | contradictions must be *intentional* |
| `POLICY.md` | policy | human review required, always |
| `PROGRESS.md` | status | update at the end of every working session |
| `SUB_AGENT_TASKS.md` | coordination | append your entry before you start |

## 4. The loop

1. **Claim** a task in `SUB_AGENT_TASKS.md` — scope, files, and how a reviewer verifies
   success without trusting you.
2. **Branch** as `task/<slug>`. Never commit to `main`.
3. **Smallest possible surface.** One concern per branch.
4. **Run `npm test`.** Green, plus at least one test that would fail without your change.
5. **Do not tune balance** unless the task is about balance.
6. **Report** what changed, what you assumed, what you did not do, and the exact command
   output. Never claim a test passed if you did not run it.
7. **Update `PROGRESS.md`** so the next session can resume without reading a transcript.
8. **Never merge or publish.** Open a PR and stop.

## 5. Conventions

- Vanilla ES modules. No framework, no bundler, no TypeScript-only syntax.
- 2-space indent, single quotes, semicolons, trailing commas. Match the file.
- Comments explain **why**. If a comment restates the code, delete it.
- Tunable constants live at the top of `station.js` and are named.
- Prefer explicit, boring code. This will be read by someone who did not write it.

## 6. Things that look like small wins and are not

- Replacing the audience model with an LLM call. Slower, non-deterministic, unshowable,
  costs money per frame, and destroys the balance tests.
- Adding a content pipeline before the loop is proven fun.
- Adding a fifth meter. The interface is already at the limit of what a phone can show.
- Generating hundreds of programmes before three are tuned.
- Refactoring `main.js` into "proper" modules mid-task. Note it; don't do it.

## 7. If you find a violation

Do not fix it silently inside an unrelated task. Record it in `SUB_AGENT_TASKS.md` under
"Findings" and tell the human.
