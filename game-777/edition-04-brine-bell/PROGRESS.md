# PROGRESS — Edition 04 (BRINE BELL)

*Scoped to edition 04 only. Read §4 "Next up" first on any cold resume.*

## 1. Snapshot

- **Status:** Session 4 complete — **5/5 named edge-decision nodes shipped and exhaustively tested** (`25/25` tests, `184` truth-table combinations, `250`-run adversarial anti-dupe audit), push-your-luck `Salt` descent (`DESCEND` / `BANK SALT`), retry + carried-salt sweeps live, `STORE-DRAFT.md` written.
- **Branch:** `arena/40800da3-chatgpt-test` (branched from `main` at PR #2 merge `2d184b4`).
- **GitHub Actions sweep:** `Edition 04 — BRINE BELL sweep` (ID `456160223`) is **`active`** on `main` (`17 */3 * * *`). Note: manual `workflow_dispatch` via this session's App token returns HTTP 403 (`actions:write` absent); scheduled runs trigger automatically on `main`.
- **Supabase clock:** `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`, eu-west-1, free plan) — **`5` beats** verified as of **`2026-12-16 07:20:00 UTC`**.
- **Sweep verdict (local, 100 chambers, v0.2.0):** `HOLDS`
  - `sharp`: **`100%`** (`14.07` avg steps)
  - `cautious`: **`68%`** (`17.72` avg steps)
  - `sloppy`: **`27%`** (`68%` caught)
  - `retryCheck` (attempt #2 with saved chalk): **`72%`** (+4 pts vs fresh; *Twice-Rung* hit **`99/100`**)
  - `carriedSaltCheck` (entering with `2` Salt): **`73%`** (+5 pts vs fresh; *The Toll of the Dry Boot* hit **`66/100`**)
- **Confirmed constraints:** Title **`BRINE BELL`**, **`8 hrs/week`**, primary target **`mobile phone portrait`**.
- **Deadline (named out loud):** **8 weeks × 8 hrs/week** — target shippable v1 by **2027-02-10**.

## 2. Definition of done & kill criteria

- **Done:** One complete playable path from chamber 00 to an ending on mobile portrait in a browser, with a store page draft (`STORE-DRAFT.md`), all tests green, and a stranger able to finish without explanation.
- **Kill criteria:**
  - If the dry/brine/wet-boots core loop stops feeling tense after **2 weeks** (by 2026-12-30), replace the spine instead of piling lore on top.
  - If 10 early playtesters cannot state what they were trying to do without prompting, rewrite the verbs/signifiers.
  - If the game requires a tutorial paragraph to be understood, it is not ready.

## 3. Done

- **Session 1:** Drive folder, Supabase clock, repo folder, docs, 9×9 playable slice, 10 tests, sweep (`99% / 67% / 29%`), PR #2.
- **Session 2:** Constraints locked; clock verified; seed `43` fixed (`sharp = 100%`); wet boots + pure persistent `chalk`/`deathAt`; Node #1 *The Hollow Answer* (`16/16`, `100% / 59% / 20%`).
- **Session 3:** Nodes #2–#4 (*Twice-Rung*, *Salt-Drunk*, *The Sluice Bargain*), spoiler-free `EDGES` modal, `PLAYTEST.md`, per-node sweep counters (`22/22`, `100% / 68% / 27%`). PR #2 merged to `main` (`2d184b4`).
- **Session 4 (2026-12-16):**
  - Confirmed Supabase clock live (`5` beats, `07:20 UTC`).
  - Added Node #5 ***The Toll of the Dry Boot*** (`prototype/src/nodes.js`, `game.js`, `art.js` brass hush brackets) — dry pin pull with `>= 2` unbanked Salt spends `ceil(salt / 2)` for `2` silent dry steps (`echo = 0`, Dredger motionless).
  - Added push-your-luck descent loop in `main.js` & `index.html`: `DESCEND (+1 SALT)` vs `BANK SALT`, `S unbanked/banked` HUD counter, `EDGES x/5 ◇◇◇◇◇`.
  - Upgraded `scripts/sweep.js` to v0.2.0 with `retryCheck` (`twiceRungHits: 99`, `72%` win) and `carriedSaltCheck` (`tollDryBootHits: 66`, `73%` win).
  - Added `tests/economy.test.js` (250-run adversarial audit: strict Salt conservation, zero dupes, no negatives/NaNs). Total: **25/25 pass**.
  - Added `STORE-DRAFT.md` (honest monetization copy).

## 4. Next up (in order — Playtest Gate & Ending Path)

1. **Human 10-minute silent mobile portrait playtest** (`PLAYTEST.md`) — still the #1 real risk before art polish or genre shifts.
2. **Define a reachable "first ending" chamber** (e.g., **Depth 05 — The Bell-Well**) so a stranger can finish a full run from `chamber-00` to an ending screen (closing DoD criterion #1).
3. **Optional narrator-driven genre-shift chamber** (last 20% budget — e.g., a calm sluice-valve ledger floor told by the dead mine-clerk, zero extra lore wall).
4. **Static build-time epitaph/bark table** + subtle optional Web Audio clink/splash ticks (silent by default).
5. **Visual pass on pixel sprites** once playtest confirms the core verbs read instantly.

## 5. In flight

- Session 4 PR from `arena/40800da3-chatgpt-test` -> `main` (updates `sweep.js` v0.2.0, Node #5, `economy.test.js`, `STORE-DRAFT.md`).
- Waiting on human entries in `PLAYTEST.md`.

## 6. Blockers

- Manual `workflow_dispatch` on GitHub returns HTTP 403 for this App token (lacks `actions:write`). Scheduled runs on `main` are unaffected and remain `active`.
- Feel validation requires human thumbs on a phone.

## 7. Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Node #5 triggers on dry pin pull with `saltCarried >= 2` | Exact symmetry with wet Node #4 (*The Sluice Bargain*); turns push-your-luck Salt into a real escape tool (`68%` → `73%`). |
| 2026-12-16 | Strict Salt conservation (`saltCarried + tollPaid === initialSalt`) | Prevents in-chamber farming/dupes; verified across 250 adversarial seeded runs. |
| 2026-12-16 | Retry + carried-salt sweeps in `sweep.js` v0.2.0 | Prevents *Twice-Rung* and *The Toll of the Dry Boot* from silently rotting at `0` in fresh-only sweeps. |
| 2026-12-16 | `STORE-DRAFT.md` added now | Keeps DoD honest and explicit before spending time on polish or extra rooms. |

## 8. Known rough edges

- No finite ending chamber yet (endless descent until player chooses `BANK SALT` or falls).
- No sound effects yet (silent-first by design).
- Art remains stark flat pixels pending post-playtest polish pass.

## 9. Dated log

- **2026-12-16 (Session 1):** Bootstrap, Drive, Supabase clock, 9×9 slice, 10 tests, sweep `99% / 67% / 29%`, PR #2.
- **2026-12-16 (Session 2):** Constraints locked; clock verified; seed 43 fixed; wet boots + chalk/cairn; Node #1 (`16/16`, `100% / 59% / 20%`).
- **2026-12-16 (Session 3):** Nodes #2–#4, `EDGES x/4`, `PLAYTEST.md`, sweep counters (`22/22`, `100% / 68% / 27%`). PR #2 merged (`2d184b4`).
- **2026-12-16 (Session 4):** Clock verified (`5` beats); Node #5 *The Toll of the Dry Boot*; push-your-luck `Salt` descent + `BANK`; `EDGES x/5`; `sweep.js` v0.2.0 (`retryCheck: 72%`, `carriedSaltCheck: 73%`); `economy.test.js` 250-run audit; `STORE-DRAFT.md` (`25/25`, `HOLDS`).
