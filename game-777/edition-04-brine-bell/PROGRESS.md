# PROGRESS — Edition 04 (BRINE BELL)

*Scoped to edition 04 only. Read §4 "Next up" first on any cold resume.*

## 1. Snapshot

- **Status:** Session 6 complete — full `1/5` → `Depth 05: THE BELL-WELL` playable run, **5/5 named nodes**, `320px` responsive polish + reduced-motion micro-shake/rim-flash + underlined chalk contrast, Clerk's Ledger victory receipt, optional mute-default Web Audio foley, and static DOM/import/offline-first wiring audit (**`31/31` tests pass**, sweep v0.2.1 `HOLDS`).
- **Branch / PR:** `arena/40800da3-chatgpt-test` (**PR #6 open**, targeting `main`).
- **GitHub Actions sweep:** `Edition 04 — BRINE BELL sweep` (ID `456160223`) is **`active`** on `main` (`17 */3 * * *`). Note: manual `workflow_dispatch` via this session's App token returns HTTP 403 (`actions:write` absent); scheduled runs trigger automatically on `main`.
- **Supabase clock:** `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`, eu-west-1, free plan) — **`6` beats** verified as of **`2026-12-16 07:30:00 UTC`**.
- **Sweep verdict (local, 100 chambers, v0.2.1):** `HOLDS`
  - `sharp`: **`100%`** (`14.07` avg steps)
  - `cautious`: **`68%`** (`17.72` avg steps)
  - `sloppy`: **`27%`** (`68%` caught)
  - `retryCheck` (attempt #2 with saved chalk): **`72%`** (+4 pts vs fresh; *Twice-Rung* hit **`99/100`**)
  - `carriedSaltCheck` (entering with `2` Salt): **`73%`** (+5 pts vs fresh; *The Toll of the Dry Boot* hit **`66/100`**)
  - `endingCheck` (*The Bell-Well*): **`solvable: true`** (`15` steps, `3` splashes)
- **Confirmed constraints:** Title **`BRINE BELL`**, **`8 hrs/week`**, primary target **`mobile phone portrait`**.
- **Deadline (named out loud):** **8 weeks × 8 hrs/week** — target shippable v1 by **2027-02-10**.

## 2. Definition of done & kill criteria

- **Done:** One complete playable path from chamber 00 to an ending on mobile portrait in a browser (**built** — `1/5` to `WELL`), with a store page draft (`STORE-DRAFT.md`, **built**), all tests green (`31/31`, **built**), and a stranger able to finish without explanation (**pending `T-05` human playtest**).
- **Kill criteria:**
  - If the dry/brine/wet-boots core loop stops feeling tense after **2 weeks** (by 2026-12-30), replace the spine instead of piling lore on top.
  - If 10 early playtesters cannot state what they were trying to do without prompting, rewrite the verbs/signifiers.
  - If the game requires a tutorial paragraph to be understood, it is not ready.

## 3. Done

- **Session 1:** Drive folder, Supabase clock, repo folder, docs, 9×9 playable slice, 10 tests, sweep (`99% / 67% / 29%`), PR #2.
- **Session 2:** Constraints locked; clock verified; seed `43` fixed (`sharp = 100%`); wet boots + pure persistent `chalk`/`deathAt`; Node #1 *The Hollow Answer* (`16/16`, `100% / 59% / 20%`).
- **Session 3:** Nodes #2–#4 (*Twice-Rung*, *Salt-Drunk*, *The Sluice Bargain*), spoiler-free `EDGES` modal, `PLAYTEST.md`, per-node sweep counters (`22/22`, `100% / 68% / 27%`). PR #2 merged (`2d184b4`).
- **Session 4:** Node #5 *The Toll of the Dry Boot*, push-your-luck `Salt` descent + `BANK SALT`, `EDGES x/5`, `sweep.js` v0.2.0 (`retryCheck: 72%`, `carriedSaltCheck: 73%`), `economy.test.js` 250-run audit, `STORE-DRAFT.md` (`25/25`, `HOLDS`), PR #6 opened.
- **Session 5 (`T-08`, 2026-12-16):** Depth 05 `THE BELL-WELL` (`buildEndingRoom()`), Clerk's Ledger receipt (`ending.js`, `#victory-modal`), brass Bell lighting shift, mute-default Web Audio foley (`audio.js`), `sweep.js` v0.2.1 (`endingCheck`), `tests/ending.test.js` (`28/28`, `HOLDS`), clock beat #6 (`07:30 UTC`).
- **Session 6 (2026-12-16):**
  - Tightened `320px`–`360px` mobile header/D-pad breakpoint in `prototype/index.html` to guarantee one-line header without clipping.
  - Added silent-first tactile feel: CSS micro-shake (`prefers-reduced-motion` aware) + brass/rust rim flash on splashes, named edge decisions, bell rings, and catches; underlined chalk ticks (`art.js`) for bright-sunlight legibility.
  - Added `tests/wiring.test.js`: verifies 100% of `main.js` `getElementById` calls exist in `index.html`, all ES imports resolve, zero external network calls/URLs in `prototype/`, and pure sim modules stay DOM/storage-free (**`31/31` pass**).
  - Updated `PLAYTEST.md` and `STORE-DRAFT.md` to match the shipped `1/5 → WELL` build. Fixed `PROGRESS.md` beat count (`5` → `6`).

## 4. Next up (in order)

1. **Merge PR #6** into `main` so scheduled GitHub Actions sweep runs `v0.2.1` automatically (`17 */3 * * *`).
2. **Human 10-minute silent mobile portrait playtest (`T-05`, `PLAYTEST.md`)** — now testable end-to-end from `1/5` through `WELL` → `THE BELL RANG`.
3. **Post-playtest visual & game-feel pass** (pixel sprites, hit-stop / tile micro-shake, any clarity fixes from `T-05`).
4. **Optional extra lore tablets** (skippable, written last, only after `T-05` confirms the verbs work).

## 5. In flight

- **PR #6** (`arena/40800da3-chatgpt-test` → `main`) carries Sessions 4 + 5 (`97ebf78` + Session 5 commit).
- Waiting on human entries in `PLAYTEST.md`.

## 6. Blockers

- Manual `workflow_dispatch` on GitHub returns HTTP 403 for this App token (lacks `actions:write`). Scheduled runs on `main` remain `active`.
- Final Definition of Done gate ("stranger finishes unassisted") requires human thumbs on a phone.

## 7. Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Keep `buildEndingRoom()` separate from `buildRoom(4)` | Preserves comparability of the 100-seed procedural sweep (`0..99`) while adding a crafted finale at `seed === 4`. |
| 2026-12-16 | Clerk's Ledger receipt + static epitaphs on victory | Delivers a calm diegetic ending shift with zero lore wall and zero runtime LLM calls. |
| 2026-12-16 | Web Audio foley strictly mute-by-default (`×`) | Honors "zero sound required" while letting testers opt into tactile clicks/chimes. |

## 8. Known rough edges

- Real mobile Safari viewport and thumb reach unverified inside headless sandbox.
- Pixel sprites remain intentionally stark flat shapes pending `T-05` feedback.

## 9. Dated log

- **2026-12-16 (Session 1):** Bootstrap, Drive, Supabase clock, 9×9 slice, 10 tests, sweep `99% / 67% / 29%`, PR #2.
- **2026-12-16 (Session 2):** Constraints locked; clock verified; seed 43 fixed; wet boots + chalk/cairn; Node #1 (`16/16`, `100% / 59% / 20%`).
- **2026-12-16 (Session 3):** Nodes #2–#4, `EDGES x/4`, `PLAYTEST.md`, sweep counters (`22/22`, `100% / 68% / 27%`). PR #2 merged (`2d184b4`).
- **2026-12-16 (Session 4):** Node #5, push-your-luck `Salt` descent + `BANK`, `sweep.js` v0.2.0, `economy.test.js`, `STORE-DRAFT.md` (`25/25`, `HOLDS`), PR #6 opened.
- **2026-12-16 (Session 5):** Depth 05 `THE BELL-WELL`, Clerk's Ledger victory receipt, mute-default Web Audio foley, `sweep.js` v0.2.1 (`endingCheck`), `tests/ending.test.js` (`28/28`, `HOLDS`), clock verified at `6` beats (`07:30 UTC`).
- **2026-12-16 (Session 6):** `320px` header polish, silent micro-shake + brass/rust rim flash (`prefers-reduced-motion` aware), underlined chalk contrast, `tests/wiring.test.js` (DOM/import/offline/purity audit, `31/31` pass), `PLAYTEST.md` & `STORE-DRAFT.md` updated.
