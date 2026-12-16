# PROGRESS — Edition 09 (TIDEGLASS)

*Scoped to edition 09 only. Read §4 "Next up" first on any cold resume.*

## 1. Snapshot

- **Status:** Session 2 build complete — maze rule **THE RISING TIDE** and decision node #1 **THE GLASS RINGS** live in the playable slice; `16/16` tests green.
- **Edition folder:** `game-777/edition-09-tideglass/`
- **Drive folder:** `edition-09-tideglass` (`1j1v_-PBZEj4u3c6fI-HPtQJBcZTopbpN`)
- **Confirmed constraints:** Title **`TIDEGLASS`**, **`5–8 hrs/week`**, primary target **`mobile phone portrait`**.
- **Supabase clock:** not yet created (queued — see §4.4). No autonomous loop running.
- **Deadline (named out loud):** **8 weeks × 5–8 hrs/week** — target shippable v1 by **2027-02-10**.

## 2. Definition of done & kill criteria

- **Done:** One complete playable path from start to an ending on mobile portrait in a browser, with a store page draft, all tests green, and a stranger able to finish without explanation.
- **Kill criteria:**
  - If the wade/eel/gate core loop stops feeling tense after **2 weeks** (by 2026-12-30), replace the spine instead of piling lore on top.
  - If 10 early playtesters cannot state what they were trying to do without prompting, rewrite the verbs/signifiers.
  - If the game requires a tutorial paragraph to be understood, it is not ready.
- **Success metric (honest):** Aim for shipped and loved by a few hundred players (realistic first-game band is tens of thousands of dollars over a year, not overnight wealth).

## 3. Done

- **Session 1 (2026-12-16):** Drive folder, repo folder, docs, 9×11 portrait Pool 00, touch-first controls (swipe + tap-relative + D-pad, keyboard second), 11 deterministic tests. No Supabase clock, no workflow, no sweep yet — queued per brief §6 (never build two things at once).
- **Session 2 (2026-12-16):**
  - **Maze rule — THE RISING TIDE:** every accepted `WADE` floods the tile you just left (`POOL → DEEP`, unwalkable). Bumping does not flood. The eel swims unaffected. Route choice is the decision; every step commits.
  - **Decision node #1 — THE GLASS RINGS:** *If you bump glass with the eel right beside you, the glass rings and the eel steps back.* Bump (wall) × adjacent (Manhattan 1) = 4-case exhaustive truth table. Ringing spends the turn (`steps+1`, eel back one patrol tile, no flood); a non-ringing bump is free. Self-limiting (after one ring the eel is no longer adjacent).
  - 16 tests green: 13 core/tide + 3 glass-rings (truth table, swept-on-back-step, self-limiting). Safe route updated to sideways detour (`up,up,right,up×6,left`, 10 steps); holding north still swept.

## 4. Next up (in order — Session 3 / Playtest Gate)

1. **Human 10-minute silent mobile portrait playtest** of Pool 00 with tide + rings (record felt vs said — do not add nodes #2–#4 before human eyes play the flooded core).
2. **Nodes #2–#4** only after playtest; five before fifty. Each: name, one sentence, finite, deterministic, own test.
3. **Own Supabase clock** (free plan, EU region, own table `edition09_beat`, own 10-minute `pg_cron` job) + `AUTONOMY.md` update + one edition-scoped workflow in `.github/workflows/` — **inert until merged to `main`**. Results to a file, never notifications.
4. **Fairness sweep** (careless bot ≈ 35% of runs, sharp one ≈ 95%) and, with any paid option, an **adversarial economy bot** hunting infinite-money loops.
5. **Deep layer** (quests, items, magic, puzzles) only once the arcade layer holds. Lore written last but designed first. Genre-shift levels as the final 20%, each with a diegetic reason.
6. **Polish, store page draft** ($9.99–$14.99 base, $4.99 cosmetic-only supporter pack, later one $6.99 expansion — no currency, no timers, no paid clues), run the definition-of-done checklist.

## 5. In flight

- PR #8 (`arena/1209b371-chatgpt-test` → `main`) — needs one merge for any future workflow to run on schedule. No workflow exists yet.
- Waiting on real human playtest notes (agent cannot play on a phone with human thumbs).

## 6. Blockers

- None for code. Feel validation waits on human playtesting.

## 7. Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Edition number is **09** | Author's pick (`9`). Drive holds 01–06 (including two Edition-05 drafts + Edition-06, all with open PRs, none merged); 09 is unused and leaves 07–08 free. All existing folders/projects untouched. |
| 2026-12-16 | Codename/title **TIDEGLASS** | Author's pick. Distinct from BRINE BELL / ASHBELL / Mothglass / FELTBOUND; glass-conservatory fiction is new. |
| 2026-12-16 | `5–8 hrs/week`, phone portrait primary | Author's pick. Fits 8-week scope to **2027-02-10**. |
| 2026-12-16 | One verb is **WADE**, enemy is **Glass Eel**, failure is **SWEPT**, goal is **tide-gate** | One-thumb legible; eel patrol is fixed and inspectable; swept > cleared priority is authored and pinned by test. |
| 2026-12-16 | 9×11 portrait room, hand-authored Pool 00 | Fits portrait phones; distinct from 9×9 (04) and 9×13 (06); no seeded variants until the core holds. |
| 2026-12-16 | No Supabase clock / workflow in Session 1 | Brief §6: never build two things at once. Clock and sweep are queued (§4.4) once a balance question exists. |
| 2026-12-16 | Maze rule = **THE RISING TIDE** (flood-behind) | Every step commits; sideways detour replaces backtrack. Solvable in 10 steps (BFS-verified); holding north still swept. |
| 2026-12-16 | Node #1 = **THE GLASS RINGS** (bump + adjacent → eel back) | Turns the free bump into a risky tool; self-limiting (eel leaves adjacency after one ring); 4-case truth table; no stall exploit. |

## 8. Known rough edges

- Visuals are stark flat pixel blocks (art polish waits for post-playtest greenlight).
- One room only; nodes #2–#5, sound, lore, persistence beyond best-steps not yet built.
- Eel patrol is a fixed rectangle — difficulty untested with human thumbs.
- `PLAYTEST` notes do not exist yet (Session 3 gate).

## 9. Dated log

- **2026-12-16 (Session 1):** Census (Drive 01–06, PRs #3–#6 open, main only has 04), author picks (09 / TIDEGLASS / 5–8h / phone portrait), Drive folder, repo folder, Pool 00 slice, 11 tests.
- **2026-12-16 (Session 2):** THE RISING TIDE (flood-behind) + THE GLASS RINGS (bump + adjacent → eel back, 4-case truth table). 16/16 tests, sideways safe route (10 steps), holding north swept.
