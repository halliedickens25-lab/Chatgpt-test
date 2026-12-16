# PROGRESS — Edition 04 (BRINE BELL)

*Scoped to edition 04 only. Read §4 "Next up" first on any cold resume.*

## 1. Snapshot

- **Status:** Session 3 build remains the current playable slice — **4 of 5** named edge-decision nodes live, exhaustively tested (`23/23` tests, `152` truth-table cases), discoverable `EDGES x/4` portrait ledger in-app, `PLAYTEST.md` sheet ready for human phone testing. Resume check on 2026-12-16 reconfirmed all 23 tests pass; browser preview serves successfully. Retry-mode sweep instrumentation is now in place without changing mechanics; the human playtest gate remains open.
- **Edition folder:** `game-777/edition-04-brine-bell/`
- **Drive folder:** `edition-04-brine-bell` (`1ddUeBqLhElqPmt6BI9Bzv8Ih5xCKNknh`)
- **Supabase clock:** `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`, eu-west-1, free plan) — table `public.edition04_beat`, `pg_cron` job `brine-bell-beat` (`*/10 * * * *`), verified active (`3` rows as of `2026-12-16 07:00 UTC`).
- **Confirmed constraints:** Title **`BRINE BELL`**, **`8 hrs/week`**, primary target **`mobile phone portrait`**.
- **Sweep verdict (local, 100 fresh chambers):** `HOLDS` — `sharp: 100%` (avg `14.07` steps), `cautious: 68%` (avg `17.72` steps), `sloppy: 27%` (`68%` caught).
  - Node hits (`cautious` on fresh chambers): *The Hollow Answer* `43`, *Salt-Drunk* `43`, *The Sluice Bargain* `28`, *Twice-Rung* `0` (retry-only: fires when prior chalk exists — verified separately on retry step 2).
- **Deadline (named out loud):** **8 weeks × 8 hrs/week** — target shippable v1 by **2027-02-10**.

## 2. Definition of done & kill criteria

- **Done:** One complete playable path from chamber 00 to an ending on mobile portrait in a browser, with a store page draft, all tests green, and a stranger able to finish without explanation.
- **Kill criteria:**
  - If the dry/brine/wet-boots core loop stops feeling tense after **2 weeks** (by 2026-12-30), replace the spine instead of piling lore on top.
  - If 10 early playtesters cannot state what they were trying to do without prompting, rewrite the verbs/signifiers.
  - If the game requires a tutorial paragraph to be understood, it is not ready.
- **Success metric (honest):** Aim for shipped and loved by a few hundred players (realistic first-game band is tens of thousands of dollars over a year, not overnight wealth).

## 3. Done

- **Session 1 (2026-12-16):** Drive folder, isolated Supabase clock, repo folder, docs, 9×9 playable slice, 10 tests, 100-chamber sweep (`99% / 67% / 29%`), PR #2 with `.github/workflows/brine-bell-sweep.yml`.
- **Session 2 (2026-12-16):** Locked confirmed constraints; verified `pg_cron` fire (`07:00 UTC`); fixed seed `43` (`sharp = 100%`); added wet boots (`WET_BOOTS_TURNS = 1`) + pure persistent `chalk` & `deathAt` memory; added named node #1 (*The Hollow Answer*, 64-case truth table); portrait HUD update (`16/16` tests, `100% / 59% / 20%`).
- **Session 3 (2026-12-16):**
  - Added named decision nodes #2–#4 in `prototype/src/nodes.js` and wired into `prototype/src/game.js`:
    - ***Twice-Rung*** — dry chalk echo throws sound to farthest walkable old chalk mark (retry weapon; 64-case truth table).
    - ***Salt-Drunk*** — consecutive brine splash slides 1 bonus tile forward while Dredger chases splash origin (16-case truth table).
    - ***The Sluice Bargain*** — pulling pin with wet boots stuns Dredger, dries boots, resets echo to `0` (8-case truth table).
  - Added discoverable `EDGES x/4 ◇◇◇◇` pill + modal in `prototype/index.html` & `main.js` (shows only discovered nodes + `???` for hidden ones; zero spoilers/tutorial text).
  - Extended `scripts/sweep.js` state key & per-node hit counters across all 4 nodes.
  - Wrote `PLAYTEST.md` (10-minute silent mobile portrait protocol + felt-vs-said table).
  - Total: **22/22 passing tests**, sweep **`HOLDS`** (`100% / 68% / 27%`).

## 4. Next up (in order — Session 4 / Playtest Gate)

1. **Human 10-minute silent mobile portrait playtest** using `PLAYTEST.md` (record felt vs said — do not add deep RPG systems before human eyes play the 4-node core).
2. **Add Node #5 (*The Toll of the Dry Boot*)** alongside chained multi-chamber runs (`depth`, persistent `saltDebt` banked at chamber clear) once playtest validates the current 4.
3. **Tune node rarity** based on playtest notes (in bot sweeps *The Hollow Answer* `43%` and *Salt-Drunk* `43%` fire often — check if rarer feels sharper).
4. **Optional build-time static bark/epitaph table** (zero runtime LLM) once the loop holds.
5. **Genre-shift chamber plan** (last 20% of budget — narrator-driven, diegetic shift).

## 5. In flight

- `.github/workflows/brine-bell-sweep.yml` is merged on the default branch and listed active by GitHub Actions. No workflow run appeared in the run list during this resume check; schedules only work from the default branch, so the merged workflow is now eligible to run, not evidence that a sweep has already completed.
- Waiting on real human playtest entries in `PLAYTEST.md` (agent cannot play on a phone with human thumbs).

## 6. Blockers

- No code blocker. Feel validation and Node #5 remain gated on human playtesting; do not add progression systems before that gate.

## 7. Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Codename `BRINE BELL`, `8 hrs/week`, mobile portrait primary | Confirmed by author; fits 8-week scope to **2027-02-10**. |
| 2026-12-16 | Dry salt = `+1 echo` (step at 2); brine = lunge 2 | Initial 1:1 dry speed made 61% of seeds unsolvable. |
| 2026-12-16 | `WET_BOOTS_TURNS = 1` | `wetTurns = 2` broke `cautious` (`49%`); `1` restored `HOLDS`. |
| 2026-12-16 | *Twice-Rung* throws to farthest walkable old chalk | Turns "the maze remembers" into an acoustic retry weapon with zero randomness. |
| 2026-12-16 | *Salt-Drunk* chases splash origin | Gives reckless consecutive brine splashes genuine risk-reward momentum without teleport immunity. |
| 2026-12-16 | *The Sluice Bargain* requires `wetTurnsBefore > 0` | Turns risky wet pin pulls into a dramatic brass-bell stun save; kept `sloppy` at `27%` (`<= 65%`). |
| 2026-12-16 | `EDGES x/4` spoiler-free modal | Signals secret depth on portrait phones with zero tutorial paragraphs. |

## 8. Known rough edges

- Visuals remain stark flat pixel blocks (art polish waits for post-playtest greenlight).
- *Twice-Rung* correctly reports `0` on fresh runs (no prior chalk); retry-mode sweep now injects first-attempt visited tiles as chalk and records retry hit rates (`94/100` sharp, `99/100` cautious, `96/100` sloppy on the latest 100-seed run).
- No multi-chamber descent loop yet (chambers advance via `NEXT` / `NEXT CHAMBER`).
- `PLAYTEST.md` awaits real human phone sessions.

## 9. Dated log

- **2026-12-16 (Session 1):** Bootstrap, Drive, Supabase clock, 9×9 chamber, 10 tests, sweep `99% / 67% / 29%`, PR #2.
- **2026-12-16 (Session 2):** Confirmed constraints; clock verified (`07:00 UTC`); seed 43 fixed; wet boots + chalk/death cairn; Node #1 *The Hollow Answer* (`16/16`, `100% / 59% / 20%`).
- **2026-12-16 (Session 3):** Nodes #2–#4 (*Twice-Rung*, *Salt-Drunk*, *The Sluice Bargain*), spoiler-free `EDGES x/4` ledger modal, `PLAYTEST.md`, per-node sweep counters (`22/22`, `HOLDS`: `100% / 68% / 27%`).
- **2026-12-16 (Resume verification):** The requested edition-04 folder and playable room were already present on the supplied branch, so no duplicate edition or clock was created. Re-ran `npm test` (`22/22` pass), checked `/health` and the served HTML, confirmed the edition-04 workflow is active on the default branch, and left gameplay unchanged pending the human phone playtest.

- **2026-12-16 (Retry-sweep tooling):** Completed T-06 without changing game mechanics. Added deterministic second attempts seeded with first-run chalk (latest 48 distinct marks, matching local persistence); updated report output with retry wins, loss reasons, node counts, and Twice-Rung hit rate by pilot. `npm test`: 23/23 pass; 100-seed sweep remains `HOLDS` at fresh rates `100% / 68% / 27%`; retry Twice-Rung hits `94% / 99% / 96%` for sharp/cautious/sloppy.
