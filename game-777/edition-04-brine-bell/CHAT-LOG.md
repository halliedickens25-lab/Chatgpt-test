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
