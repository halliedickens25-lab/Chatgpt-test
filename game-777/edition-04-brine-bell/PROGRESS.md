# PROGRESS — Edition 04 (BRINE BELL)

*Scoped to edition 04 only. Read §4 "Next up" first on any cold resume.*

## 1. Snapshot

- **Status:** Session 2 complete — maze rule (wet boots + persistent chalk/death cairn) and first named decision node (*The Hollow Answer*) live; `sharp` at **100%** solvability.
- **Edition folder:** `game-777/edition-04-brine-bell/`
- **Drive folder:** `edition-04-brine-bell` (`1ddUeBqLhElqPmt6BI9Bzv8Ih5xCKNknh`)
- **Supabase clock:** `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`, eu-west-1, free plan) — table `public.edition04_beat`, `pg_cron` job `brine-bell-beat` (`*/10 * * * *`), verified active (`3` rows as of `2026-12-16 07:00 UTC`).
- **Confirmed constraints (from author):** Title **`BRINE BELL`**, **`8 hrs/week`** realistic budget (~64 focused hours over 8 weeks), primary target **`mobile phone portrait`**.
- **Sweep verdict (local, 100 chambers):** `HOLDS` — `sharp: 100%`, `cautious: 59%`, `sloppy: 20%` (`The Hollow Answer` triggered in `41` / `41` / `39` chambers).
- **Deadline (named out loud):** **8 weeks × 8 hrs/week** — target shippable v1 by **2027-02-10**.

## 2. Definition of done & kill criteria

- **Done:** One complete playable path from chamber 00 to an ending on mobile portrait in a browser, with a store page draft, all tests green, and a stranger able to finish without explanation.
- **Kill criteria:**
  - If the dry/brine/wet-boots core loop stops feeling tense after **2 weeks** (by 2026-12-30), replace the spine instead of piling lore on top.
  - If 10 early playtesters cannot state what they were trying to do without prompting, rewrite the verbs/signifiers.
  - If the game requires a tutorial paragraph to be understood, it is not ready.
- **Success metric (honest):** Aim for shipped and loved by a few hundred players (realistic first-game band is tens of thousands of dollars over a year, not overnight wealth).

## 3. Done

- **Session 1 (2026-12-16):** Created Drive folder, isolated Supabase clock, repo folder, docs, 9×9 playable slice, 10-test suite, 100-chamber sweep (`99% / 67% / 29%`), and PR #2 with `.github/workflows/brine-bell-sweep.yml`.
- **Session 2 (2026-12-16):**
  - Locked confirmed constraints (`BRINE BELL`, `8 hrs/week`, `mobile phone portrait`).
  - Verified Supabase `pg_cron` clock ticked on schedule (`07:00:00 UTC`).
  - Fixed seed `43` single-choke trap in `prototype/src/room.js` (`dredgerZone` reachability guard) → **`sharp` hit `100/100` (`100%`)**.
  - Added Session 2 maze rule (`prototype/src/game.js`, `art.js`, `main.js`): **wet boots** (`WET_BOOTS_TURNS = 1` drags brine onto the next dry salt tile, leaving damp footprints and forcing 1 immediate Dredger step) + **persistent chamber memory** (`chalk` route marks + previous `deathAt` rust cairn persisted via `localStorage` with pure in-memory injection).
  - Authored and wired named decision node #1 (`prototype/src/nodes.js`): ***The Hollow Answer*** — dry boots + `echo === 0` + dry salt step onto the Dredger's blind flank (horn turned away) causes it to lunge past blind, keeps `echo` at `0`, and sheds a Salt-Tooth (once per chamber).
  - Added exhaustive 64-case truth-table test (`tests/nodes.test.js`) plus integration tests (`tests/game.test.js`). Total: **16/16 passing tests**.
  - Updated mobile portrait HUD (`ROOM`, `STEP`, `BOOTS`, `SLUICE`, plus compact `ECHO` / `TEETH` strip and `.stage` sized to `min(100%, 50dvh)` for short portrait screens).

## 4. Next up (in order — Session 3)

1. **Three more named decision nodes** in `prototype/src/nodes.js` (each pure, finite, one sentence, exhaustive truth table test):
   - *Twice-Rung* (stepping onto an old chalk mark echoes from that marked coordinate instead of your feet — makes Session 2's chalk mechanically live!).
   - *Salt-Drunk* (stepping in brine back-to-back creates an altered stride edge condition).
   - *The Sluice Bargain* (pulling the pin while boots are wet vs dry changes the unlocked exit state / toll).
2. **Human 10-minute phone playtest** (portrait viewport, silent, no coaching): record a written list of what they *felt* rather than what they said.
3. **Check *The Hollow Answer* frequency** during playtest — right now it fires in `~40%` of chambers (sweep bots). Decide whether tightening to require a stricter condition makes it feel rarer and more talked-about.
4. **Add chained multi-chamber run** (optional depth counter + cumulative Salt-Teeth across a descent) only after the 4 nodes hold under playtest.

## 5. In flight

- PR #2 (`arena/f417f64f-chatgpt-test` -> `main`) — needs merge for `.github/workflows/brine-bell-sweep.yml` to run on schedule.

## 6. Blockers

- None for building. Scheduled GitHub Actions sweep waits on PR #2 merge to `main`.

## 7. Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Codename `BRINE BELL` (flooded salt mine) | Confirmed by author; distinct from editions 01 and 03. |
| 2026-12-16 | `8 hrs/week`, mobile portrait primary | Confirmed by author; fits 8-week scope to **2027-02-10**. |
| 2026-12-16 | Dry salt = `+1 echo` (step at 2); brine = lunge 2 | Initial 1:1 dry speed made 61% of seeds unsolvable. |
| 2026-12-16 | `WET_BOOTS_TURNS = 1` (down from 2) | First Session 2 sweep showed `wetTurns = 2` broke `cautious` (`49% < 55%`) and left seed 2 unsolvable; `1` restored `100% / 59% / 20%` (`HOLDS`). |
| 2026-12-16 | *The Hollow Answer* checks Dredger facing | Makes the white horn sprite mechanically meaningful and narrows accidental triggers while staying 100% deterministic. |
| 2026-12-16 | `dredgerZone` reachability guard in `room.js` | Prevents single-choke pin traps like seed 43 without importing `game.js`. |

## 8. Known rough edges

- Visuals are still intentionally stark/minimal flat pixels (polished sprites come after core loop + 5 nodes pass playtesting).
- *The Hollow Answer* triggers in `41%` of bot sweeps — watch in human playtest whether it feels delightfully clever or too frequent.
- No sound effects yet (silent-first by design).
- No multi-room descent state yet (currently chamber-by-chamber with per-seed chalk persistence).
- `04ed — starting prompt (hardened)` original still sits in `game 777` root alongside the copy in our Drive folder.

## 9. Dated log

- **2026-12-16 (Session 1):** Drive folder, Supabase clock, repo folder, docs, playable 9×9 chamber, 10 tests, 100-chamber sweep (`99% / 67% / 29%`), PR #2.
- **2026-12-16 (Session 2):** Confirmed title/hours/platform. Verified live `pg_cron` beat (`07:00 UTC`). Fixed seed 43 (`sharp = 100%`), added wet boots (`WET_BOOTS_TURNS = 1` after sweep caught `2` as `BROKEN`), persistent chalk + death cairn memory, and *The Hollow Answer* with 64-case truth-table test. 16/16 tests pass, sweep `HOLDS` (`100% / 59% / 20%`).
