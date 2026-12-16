# PROGRESS — Edition 05 (ASHBELL)

*Scoped to edition 05 only. A cold session should read §4 "Next up" first — it is written to be understood in twenty seconds.*

## 1. Snapshot

- **Status:** Session 2 complete — the maze rule and decision node 1 are in the playable slice; 24 tests green.
- **One-sentence concept:** ASHBELL is a pixel-art maze RPG where you carry a dying lantern through a buried city that charges a different toll at every door — brutal and legible in three-minute arcade runs, deep and strange for anyone who stays, with five named edge decisions and a few levels that abandon the maze entirely.
- **The spine so far:** *THE WICK ROAD* (walking burns wick; the light is the clock; the door pays it out) + *THE HOLLOW'S TITHE* (node 1: a near Hollow takes its cut of the payout at the door).
- **Edition folder (repo):** `game-777/edition-05-ashbell/`
- **Edition folder (Drive):** `edition-05-ashbell` (`1KxlHWcn02OWvpSe9eYh3KISVaf-vQI0H`) inside `game 777`.
- **Primary target:** phone, touch-first (author, 2026-12-16). Keyboard is second.
- **Deadline (named out loud):** **6 weeks — shippable v1 by 2027-01-27** (author confirmed 12+ h/week).

## 2. Definition of done, kill criteria, success metric

- **Done:** one complete playable path from start to an ending, on a phone, in a browser, with a store page draft, all tests green, and a stranger able to finish it without help.
- **Kill criteria:**
  - If the core loop is not interesting after two weeks of building (by 2026-12-30), change the spine instead of adding lore.
  - If ten playtesters cannot say what they were trying to do, the verbs are wrong.
  - If the game needs explaining, it is not yet a game.
- **Success metric (honest):** shipped and loved by a few hundred people. The median Steam game grosses $1,100–3,500 over its life and ~1.5% clear $1M; tens of thousands of dollars over a year is a good outcome for a first game. Money is a consequence, not the aim.

## 3. Done

- **Session 1 (2026-12-16):**
  - Drive folder `edition-05-ashbell` created inside `game 777`; editions 01–04 read-only (04 `brine-bell` exists and is active — not touched).
  - Repo folder `game-777/edition-05-ashbell/` with a zero-dependency slice: one room, one verb (`STEP`), one enemy (the Hollow, fixed patrol), one failure (`TAKEN`), one goal (the door).
  - Touch-first virtual stick + keyboard second. 240×144 pixel canvas, restrained palette.
  - `PROGRESS.md`, `SUB_AGENT_TASKS.md`, `CHAT-LOG.md` (repo + Drive mirrors).
- **Session 2 (2026-12-16):**
  - **The maze rule — THE WICK ROAD:** every pixel walked burns wick (`WICK_MAX` 12, `WICK_PER_PX` 0.03); the light is the clock; wick out ⇒ `TAKEN` (cause `dark`). Standing still and pushing walls are free — the Hollow is not. The door pays out a full tank, so a vault is a budgeted crossing: the short route cuts the patrol line, the safe ring burns the tank. The light pool shrinks with the wick (the clock is visible, not read). Descending keeps the payout and counts `depth`; dying restarts the run.
  - **Decision node 1 — THE HOLLOW'S TITHE:** if the Hollow is near (< `TITHE_RADIUS` 48px, strict) when you reach the door, it takes `TITHE_CUT` 3 out of the payout — you enter the next vault one cut dimmer. Far ⇒ full payout. Contact still fires before the door (being caught is not a tithe).
  - 24 tests green: `tests/game.test.js` (12) + `tests/wick.test.js` (7) + `tests/tithe.test.js` (5). Boundary pinned strict; balance constants pinned (`WICK_MAX`, `WICK_PER_PX`, `TITHE_RADIUS`, `TITHE_CUT`).

## 4. Next up (in order)

1. **Session 3 — three more named decision nodes** (five before fifty), each: a name players use when retelling, one sentence, finite states, deterministic, its own test file. Candidates on the bench (not commitments): a door that asks for what you cannot afford to lose; something that follows your marked routes; a rule that fires only when two lights meet.
2. **Session 3 — ten minutes of human play on a phone**, then a written list of what was *felt*, not what was said.
3. **Playtest with ten people** — watching, no leading questions (brief §6.4). Kill-criteria check lands here (by 2026-12-30).
4. **Own Supabase clock** (free plan, EU region, own table `edition05_beat`, own 10-minute `pg_cron` job) + `AUTONOMY.md` + one edition-scoped workflow in `.github/workflows/` — **inert until merged to `main`**; say so plainly when built. Results to a file, never notifications.
5. **Fairness sweep** (a careless bot ≈ 35% of runs, a sharp one ≈ 95% — if they converge, the game has stopped being a skill test) and, with any paid option, an **adversarial economy bot** hunting infinite-money loops.
6. **Deep layer** (quests, items, magic, puzzles) only once the arcade layer holds. Lore written last but designed first — optional, skippable, never gating a mechanic. Genre-shift levels as the final 20%, each with a diegetic reason.
7. **Polish, store page draft** ($9.99–14.99 base, $4.99 cosmetic-only supporter pack, later one $6.99 expansion — no currency, no timers, no paid clues), run the definition-of-done checklist.

## 5. In flight

- Pull request `arena/a0e06f16-chatgpt-test` → `main` (PR #4, open). Nothing is waiting on the merge yet — no workflows exist.

## 6. Blockers

- None.

## 7. Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Edition number is **05** | Drive holds 01–04 already (`edition-04-brine-bell` is live); brief says create the *next* two-digit edition and names `edition05_beat`. Its "scoped to edition 04 only" line is stale copy from the 04 brief. |
| 2026-12-16 | Codename/title **ASHBELL** | Author's pick at session start. Flagged: edition 04 is "BRINE BELL" — rename is cheap before the store page. |
| 2026-12-16 | Vault 0: wide 15×9 room, patrol enemy, door goal | The whole game in miniature on one screen: the Hollow walks between you and the door. Patrol (not a chaser) is legible in one second. |
| 2026-12-16 | Zero dependencies, `node --test`, pure `src/game.js` | Deterministic logic is exhaustively testable; the phone pays nothing at runtime. |
| 2026-12-16 | Maze rule = movement-linked wick drain (THE WICK ROAD) | "Moving is a decision" needs a cost on distance, not on time: standing still stays free so the pressure is route choice (risk vs fuel), not a reflex timer. Ties to the brief's torch-low example shape. |
| 2026-12-16 | Node 1 = the Hollow's Tithe, cut taken from the *payout* | A near-miss at the door must bite *later* (next vault starts dimmer) or it is flavour, not a decision. Payout-cut makes the cost compound across the arcade run without adding a new resource. |
| 2026-12-16 | Contact > darkness > door — strict check order | Determinism needs an authored priority: being caught is never a tithe, and dying on the threshold is still TAKEN. Brute, legible, testable. |
| 2026-12-16 | Node 2+ queued behind a human play | Brief: never build two things at once; the first nodes should react to what play *feels* like. |

## 8. Known rough edges

- Balance is eye-balled, not swept: `WICK_MAX` 12 gives ~8s of continuous walking per tank. Expect tuning after Session 3 play; every constant is pinned so tuning is one line + one test edit.
- Wall collision is revert-based: at large `dt` the player can stop up to one step short of a wall (mitigated by the 0.05s clamp in the render loop).
- One room, one enemy pattern, no sound, no persistence between sessions, no lore yet. The wick failure and the Hollow failure share the `TAKEN` screen (distinguished by one line of flavour).
- `04ed — starting prompt (hardened)` still sits in `game 777` root — left intact rather than deleting an existing Drive doc unasked.
- Nothing runs on a schedule yet; there is no autonomous loop in edition 05 (§4.4).

## 9. Dated log

- **2026-12-16 (Session 1):** Created Drive + repo folders, PROGRESS/SUB_AGENT_TASKS/CHAT-LOG, and vault 0: a 15×9 pixel room, `STEP`, the Hollow on patrol, `TAKEN` as the one failure, the door as the goal. 12/12 tests green. Asked the author the three start questions: ASHBELL, 12+ h/week, phone-first → 6-week deadline (2027-01-27). Established edition numbering (05) from the Drive census.
- **2026-12-16 (Session 2):** Shipped the maze rule (THE WICK ROAD: distance burns wick, the light is the clock, the door pays out) and decision node 1 (THE HOLLOW'S TITHE: a near Hollow takes 3 of 12 flame units out of the payout). 24/24 tests green, including the strict near/far boundary and check order (contact before door). First test run caught a wrong expectation in a Session 1 test (diagonal clamp into a pillar) — fixed the test, not the collision. Light pool now scales with wick so the clock is seen, not read.
