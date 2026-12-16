# PROGRESS — Edition 04 (BRINE BELL)

*Scoped to edition 04 only. Read §4 "Next up" first on any cold resume.*

## 1. Snapshot

- **Status:** Session 1 complete — playable 9×9 chamber on phone and desktop, tests green, autonomous clock & sweep staged.
- **Edition folder:** `game-777/edition-04-brine-bell/`
- **Drive folder:** `edition-04-brine-bell` (`1ddUeBqLhElqPmt6BI9Bzv8Ih5xCKNknh`)
- **Supabase clock:** `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`, eu-west-1, free plan) — table `public.edition04_beat`, `pg_cron` job `brine-bell-beat` (`*/10 * * * *`).
- **Sweep verdict (local, 100 chambers):** `HOLDS` — `sharp: 99%`, `cautious: 67%`, `sloppy: 29%`.
- **Deadline (named out loud):** **8 weeks part-time** — target shippable v1 by **2027-02-10**.

## 2. Definition of done & kill criteria

- **Done:** One complete playable path from chamber 00 to an ending in a mobile browser, with a store page draft, all tests green, and a stranger able to finish without explanation.
- **Kill criteria:**
  - If the core dry-vs-brine loop stops feeling tense after **2 weeks** (by 2026-12-30), replace the spine instead of piling lore on top.
  - If 10 early playtesters cannot state what they were trying to do without prompting, rewrite the verbs/signifiers.
  - If the game requires a tutorial paragraph to be understood, it is not ready.
- **Success metric (honest):** Aim for shipped and loved by a few hundred players (realistic first-game band is tens of thousands of dollars over a year, not overnight wealth).

## 3. Done

- Created Drive folder `edition-04-brine-bell` inside `game 777` without touching editions 01, 02, or 03.
- Created isolated Supabase project `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`) with RLS-locked `public.edition04_beat` and active 10-minute `pg_cron` job `brine-bell-beat`.
- Built zero-dependency Session 1 slice (`prototype/src/{rng,room,game,art,main}.js`, `prototype/index.html`, `prototype/serve.js`): one 9×9 room, one verb (`STEP`), one enemy (`Dredger`), one failure (`CAUGHT`).
- Built deterministic 10-test suite (`tests/game.test.js`, `tests/sweep.test.js`) and 100-chamber skill-separation sweep (`scripts/sweep.js`).
- Added edition-scoped workflow `.github/workflows/brine-bell-sweep.yml` (inert until PR merges to `main`).
- Added `CONCEPT.md` (1 page), `SUB_AGENT_TASKS.md`, `POLICY.md`, `AGENTS.md`, `AUTONOMY.md`, `CHAT-LOG.md`.

## 4. Next up (in order — Session 2 & 3)

1. **Human 10-minute playtest on phone** of `chamber-00` through `chamber-05`; record what was felt, not just said.
2. **Fix seed 43 unsolvable layout** (add a narrow solvability check or ensure alternate exit lane beside pin when spawning pillars) so `sharp` reaches `100%`.
3. **Session 2 — Maze rule:** Persistent chalk trail across consecutive chambers (*the maze remembers*) + ascending/descending tide level.
4. **Session 2 — First named decision node:** Implement *The Hollow Answer* (or *Twice-Rung*) as a pure, finite, exhaustively tested rule with its own test file.
5. **Session 3 — Three more named nodes** + 10-person silent observation playtest.
6. **Confirm with author (one-time):** final title (`BRINE BELL` ok?), real weekly hours, phone vs desktop primary target.

## 5. In flight

- Pull request from `arena/f417f64f-chatgpt-test` -> `main` (required before `.github/workflows/brine-bell-sweep.yml` begins firing on schedule).

## 6. Blockers

- None for building. Scheduled GitHub Actions sweep waits on human PR merge to `main`.

## 7. Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Codename `BRINE BELL` (flooded salt mine) | Fully separate from Edition 01 (archive/BFS) and Edition 03 (TV broadcast). |
| 2026-12-16 | Dry salt = `+1 echo` (Dredger steps at 2); brine = lunge 2 now | Initial 1:1 dry chase made 61% of seeds unsolvable; alternating echo immediately created tension, out-pacing, and a 99% / 67% / 29% skill curve. |
| 2026-12-16 | Blind greedy Dredger (no BFS) | Legible in 1 turn, distinct from Edition 01's BFS utility AI, lets players snag it on pillars. |
| 2026-12-16 | 2-ply `cautious` pilot in `sweep.js` | 1-ply Manhattan oscillated on pillars and over-feared safe brine; 2-ply showed selective brine crossing beats pure brine avoidance (`69%` vs `63%` in diagnostic, `67%` with pillar-snag bonus). |
| 2026-12-16 | No runtime LLM, no notifications | Zero cost/latency on phone, deterministic tests, respects author's explicit no-interrupt instruction. |

## 8. Known rough edges

- Seed `43` is flagged `unsolvable` by `solveExact` (1 of 100 chambers) because the west corridor pins the player behind a single exit next to the Dredger. Logged honestly in `reports/sweep-baseline.json` for Session 2.
- `chamber-00` visual art is intentionally bare/ugly flat pixel blocks (Session 1 rule: prove the room before polishing sprites).
- No sound effects yet (silent-first by design; optional Web Audio ticks come in polish phase).
- No persistent storage / chalk carryover yet (Session 2).
- `04ed — starting prompt (hardened)` still sits in `game 777` root (copied into our folder; left original intact rather than deleting an existing Drive doc unasked).

## 9. Dated log

- **2026-12-16 (Session 1):** Initialized Drive folder, Supabase clock, repo folder, docs, 9×9 playable slice, 10 passing tests, and 100-chamber sweep (`HOLDS`: 99% / 67% / 29%). First sweep caught 61% unsolvable layouts under 1:1 enemy speed; switched dry salt to `+1 echo` (move on 2nd step), immediately lifting solvability to 99%. Also caught seed 43 dead-end geometry and logged it without masking it.
