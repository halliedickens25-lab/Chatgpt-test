# CHAT-LOG — Edition 04 (BRINE BELL)

*Decision history, corrections, and dead ends not to retry. Scoped to edition 04 only.*

## 2026-12-16 — Session 1 (bootstrap)

- **Asked:** Start edition 04 from scratch following the hardened starting brief: Drive folder, repo folder, Supabase clock, scoped workflow, `PROGRESS.md`, `SUB_AGENT_TASKS.md`, and the smallest playable phone room ("one room, one verb, one enemy, one failure").
- **Delivered:**
  - Created Drive folder `edition-04-brine-bell` (`1ddUeBqLhElqPmt6BI9Bzv8Ih5xCKNknh`) inside `game 777` (`1r9STHNs2tE2K2lsKhPtvIR8pY150RLw8`).
  - Created Supabase project `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`, `eu-west-1`, free plan) with RLS-locked `public.edition04_beat` and active 10-min `pg_cron` job `brine-bell-beat`.
  - Built zero-dependency 9×9 chamber prototype (`BRINE BELL`) with touch swipe/tap/D-pad + keyboard controls, 10 passing tests, 100-chamber sweep (`HOLDS`), and staged `.github/workflows/brine-bell-sweep.yml`.
- **Self-corrections caught by testing (do not retry):**
  1. **1:1 enemy speed on dry salt:** Made 61% of procedural chambers unsolvable (`sharp = 39%`). Fixed by switching dry salt to `+1 echo` (Dredger steps 1 every second dry move) while keeping brine as an immediate 2-tile lunge (`sharp = 99%`).
  2. **1-ply Manhattan `cautious` pilot:** Oscillated on pillars and over-feared safe brine tiles, tying the `sloppy` bot (`24%` vs `24%`). Upgraded to a 2-ply safety pilot with walkable distance, revealing the real skill curve (`99%` / `67%` / `29%`) and showing selective brine crossing (`69%`) beat pure brine avoidance (`63%`) in diagnostic sweeps.
  3. **Pin alcove placement:** Seed 43 spawns a narrow corridor near the Dredger; keeping the check (`pinExits >= 2`, `dist >= 3`) reduced unsolvable seeds to 1/100 (seed 43 remains logged for Session 2).
- **Dead ends not to retry:**
  - Do not attempt `POST /user/repos` (App token lacks repo-create rights; returns 403).
  - Do not create Google Calendar events for sub-daily cadence (rejected by API).
  - Do not touch `Minime` (`fzrfuckydeerxaqxjwbw`) or `dead-air-clock` (`fhenjjipflnidvbmovvn`).
  - Do not promise that a cron job can launch a new agent session.

## 2026-12-16 — Session 2 (maze rule + first named node)

- **Author confirmed:** Keep working title `BRINE BELL`; realistic pace `8 hrs/week`; primary target `mobile phone portrait`.
- **Clock verified:** `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`) recorded 3 rows including live `pg_cron` fire at `2026-12-16 07:00:00.04 UTC`.
- **Delivered:**
  - Fixed seed `43` via `dredgerZone` reachability guard in `prototype/src/room.js` (`sharp` = `100/100`).
  - Added maze rule: soaked boots (`WET_BOOTS_TURNS = 1`) drag brine onto the next dry salt tile (damp print + immediate 1-step Dredger move), plus pure persistent chamber memory (`chalk` + `deathAt`) persisted in `localStorage` by `main.js`.
  - Added `prototype/src/nodes.js` with named node #1 ***The Hollow Answer*** (dry boots + `echo === 0` + dry salt + Dredger orthogonal with horn turned away → blind lunge past, `echo` stays `0`, Salt-Tooth `+1`, once per chamber) and 64-case exhaustive test (`tests/nodes.test.js`).
  - Updated portrait HUD (`BOOTS`, `ECHO`, `TEETH`, shorter `.stage` cap for SE-height phones).
- **Self-correction caught by sweep (do not retry):**
  - `WET_BOOTS_TURNS = 2` dropped `cautious` to `49%` (`BROKEN: < 55%`) and left seed `2` unsolvable. Trimming soaked boots to `1` damp step restored `HOLDS` (`sharp: 100%`, `cautious: 59%`, `sloppy: 20%`).
  - Tightened *The Hollow Answer* to check Dredger facing so the white horn sprite carries real mechanical weight (still fires ~40% in bot sweeps — watch in human playtest).

## 2026-12-16 — Session 3 (nodes #2–#4 + edge ledger + playtest sheet)

- **Delivered:**
  - Implemented named decision nodes #2–#4 in `prototype/src/nodes.js` and wired into `game.js`: *Twice-Rung* (64-case truth table), *Salt-Drunk* (16-case truth table), and *The Sluice Bargain* (8-case truth table).
  - Added spoiler-free `EDGES x/4 ◇◇◇◇` pill + modal in `prototype/index.html` and `main.js`.
  - Extended `scripts/sweep.js` to track full state key and per-node counts (`sharp: 100%`, `cautious: 68%`, `sloppy: 27%`; `HOLDS`).
  - Added `PLAYTEST.md` (10-minute silent mobile portrait protocol + felt-vs-said sheet).
  - Verified *Twice-Rung* fires live on retry step 2 (`rippleAt: {7, 1}`, pulling Dredger east away from the player).
- **Honest gap:** Real human 10-minute phone playtest is ready to run via `PLAYTEST.md` but cannot be executed by an agent alone; Node #5 (*The Toll of the Dry Boot*) and chained descent are held behind that playtest gate per brief §6.

## 2026-12-16 — Resume verification

- The supplied branch already contains `game-777/edition-04-brine-bell/`, its Drive mirror, clock, workflow, and playable one-room prototype. Continued this edition rather than creating a duplicate folder/project or altering any other edition.
- One-sentence build: **BRINE BELL is a thumb-first pixel-art maze RPG about crossing a drowning salt mine, where dry salt buys quiet steps and brine splashes give a blind Dredger a dangerous two-tile lunge.**
- Verified `npm test` (`22/22` pass), the live preview health endpoint (`/health` → `edition: 04-brine-bell`), and the HTML response; no real phone-thumb playtest was performed.
- GitHub lists the edition-04 scheduled workflow as active on the default branch; no completed run appeared in the workflow run list at this check. A merged schedule is eligible to run but cannot wake an agent session.
- No mechanics changed: preserve the existing human-playtest gate before adding Node #5 or chained descent. Existing project notes record the working title, 8 hrs/week cadence, and phone-portrait priority.

## 2026-12-16 — Retry-mode sweep instrumentation

- **Scope:** Completed queued T-06 in `SUB_AGENT_TASKS.md`; this is measurement tooling only, not a new mechanic and not a substitute for the human playtest.
- **Changed:** `scripts/sweep.js` now replays each pilot once using first-attempt visited tiles as prior chalk (limited to the latest 48 marks, matching local persistence) and retains the death cairn only after a catch. It reports retry win/loss metrics plus per-node counts and the *Twice-Rung* hit rate. Fresh-run stats remain separate and unchanged. `tests/sweep.test.js` pins deterministic retry behavior; `reports/sweep-summary.json` contains the latest 100-seed results; `README.md` and `PROGRESS.md` reflect the new state.
- **Tests:** `npm test` passed 23/23; `npm run sweep -- 100` returned `HOLDS`. Fresh sharp/cautious/sloppy wins remain `100/68/27`; retry *Twice-Rung* hits were `94/99/96` respectively.
- **Not verified:** Human phone feel remains untested; this sweep cannot validate whether the edge decision is memorable or legible. Keep Node #5 and chained descent behind T-05.
