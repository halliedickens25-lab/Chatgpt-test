# PROGRESS — Edition 05 (ASHBELL)

*Scoped to edition 05 only. A cold session should read §4 "Next up" first — it is written to be understood in twenty seconds.*

## 1. Snapshot

- **Status:** Session 3 build-half complete — decision nodes 2–4 are in the playable slice; 38 tests green. **The human half is open: a ten-minute play and a felt-list (what you felt, not what you'd change).**
- **One-sentence concept:** ASHBELL is a pixel-art maze RPG where you carry a dying lantern through a buried city that charges a different toll at every door — brutal and legible in three-minute arcade runs, deep and strange for anyone who stays, with five named edge decisions and a few levels that abandon the maze entirely.
- **Named rules so far:** *THE WICK ROAD* (maze rule) + nodes *THE HOLLOW'S TITHE* (1), *THE SILENCE TOLL* (2), *THE GUTTERING* (3), *THE DOUBLE TITHE* (4). Node 5 is next — five before fifty.
- **Edition folder (repo):** `game-777/edition-05-ashbell/`
- **Edition folder (Drive):** `edition-05-ashbell` (`1KxlHWcn02OWvpSe9eYh3KISVaf-vQI0H`) inside `game 777`.
- **Primary target:** phone, touch-first (author, 2026-12-16). Keyboard is second.
- **Deadline (named out loud):** **6 weeks — shippable v1 by 2027-01-27** (author confirmed 12+ h/week).

## 2. Definition of done, kill criteria, success metric

- **Done:** one complete playable path from start to an ending, on a phone, in a browser, with a store page draft, all tests green, and a stranger able to finish it without help.
- **Kill criteria:**
  - If the core loop is not interesting after two weeks of building (**by 2026-12-30**), change the spine instead of adding lore.
  - If ten playtesters cannot say what they were trying to do, the verbs are wrong.
  - If the game needs explaining, it is not yet a game.
- **Success metric (honest):** shipped and loved by a few hundred people. The median Steam game grosses $1,100–3,500 over its life and ~1.5% clear $1M; tens of thousands of dollars over a year is a good outcome for a first game. Money is a consequence, not the aim.

## 3. Done

- **Session 1 (2026-12-16):** Drive + repo folders; vault 0 (one room, `STEP`, the Hollow on patrol, `TAKEN`, the door); touch-first virtual stick + keyboard; 12 tests; PROGRESS/SUB_AGENT_TASKS/CHAT-LOG with Drive mirrors.
- **Session 2 (2026-12-16):** THE WICK ROAD (distance burns wick; the light is the clock; the door pays out; descending keeps the payout and counts `depth`) + node 1 THE HOLLOW'S TITHE (near Hollow at the door ⇒ 3 of 12 flame units out of the payout). 24 tests.
- **Session 3 build-half (2026-12-16):**
  - **Node 2 — THE SILENCE TOLL:** while the Hollow is within earshot (64px) and you hold still, the dark charges for the silence — wick burns at 1 flame/s while you wait. Kills the degenerate freeze-forever strategy.
  - **Node 3 — THE GUTTERING:** while the lantern gutters (wick < 3) and the Hollow can see the light (96px), it leaves its patrol and walks through the stone straight at you (36px/s — slower than your 48). Breaking its sight returns it to its circuit. It is not a body: the mechanics explain the fiction.
  - **Node 4 — THE DOUBLE TITHE:** reach the door while the Hollow is near AND your light is guttering, and the door takes a double tithe (6 of 12 out of the payout) — the city charges the desperate twice. Both conditions must coincide (pinned).
  - 38 tests green: `game.test.js` (12), `wick.test.js` (7), `tithe.test.js` (8), `silence.test.js` (5), `guttering.test.js` (6). All node boundaries strict; all balance constants pinned.

## 4. Next up (in order)

1. **THE HUMAN'S FELT-LIST (owed since Session 3):** ten minutes of play on a phone, then what was *felt* — "I felt cornered at the door", "the dark death felt cheap" — not what you'd change. It tunes nodes 2–4 (authored on design intent, not yet validated by play) and feeds the kill-criteria check.
2. **Node 5** (five before fifty) — authored to react to the felt-list.
3. **Ten-person playtest** — watching, no leading questions. Kill-criteria check lands here (by 2026-12-30).
4. **Own Supabase clock** (free plan, EU region, own table `edition05_beat`, own 10-minute `pg_cron` job) + `AUTONOMY.md` + one edition-scoped workflow in `.github/workflows/` — **inert until merged to `main`**; say so plainly when built. Results to a file, never notifications.
5. **Fairness sweep** (careless bot ≈ 35% of runs, sharp one ≈ 95% — if they converge, the game has stopped being a skill test) and, with any paid option, an **adversarial economy bot** hunting infinite-money loops.
6. **Deep layer** (quests, items, magic, puzzles) only once the arcade layer holds. Lore written last but designed first. Genre-shift levels as the final 20%, each with a diegetic reason.
7. **Polish, store page draft** ($9.99–14.99 base, $4.99 cosmetic-only supporter pack, later one $6.99 expansion — no currency, no timers, no paid clues), run the definition-of-done checklist.

## 5. In flight

- Pull request `arena/a0e06f16-chatgpt-test` → `main` (PR #4, open). Nothing is waiting on the merge yet — no workflows exist.

## 6. Blockers

- **Felt-list not yet received.** Not a build blocker (Session 3's node work proceeded on design intent per the author's "Continue"), but nodes 2–4 count as unvalidated until ten minutes of play happens.

## 7. Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Edition number is **05** | Drive holds 01–04 already; brief says create the *next* two-digit edition. Its "scoped to edition 04" line is stale copy from the 04 brief. |
| 2026-12-16 | Codename/title **ASHBELL** | Author's pick. Flagged: 04 is "BRINE BELL" — rename cheap before store page. |
| 2026-12-16 | Maze rule = movement-linked wick drain (THE WICK ROAD) | Route choice (risk vs fuel), not a reflex timer; gives the toll fiction its currency without a second resource. |
| 2026-12-16 | Node 1 = the Hollow's Tithe, cut from the *payout* | A near-miss at the door must bite later (next vault dimmer) or it is flavour, not a decision. |
| 2026-12-16 | Check order: wick-out → contact → door | Determinism needs authored priority: caught is never a tithe; dying on the threshold is TAKEN. |
| 2026-12-16 | Node 2 = the Silence Toll (flat rate, not a multiplier) | Standing still has no road-toll to double; a flat "the dark charges for the silence" is the honest shape. Keeps waiting situational instead of free. |
| 2026-12-16 | Node 3 = the Guttering, hunt passes through walls | The low-light crisis deserves a *moment*, not a stat. "It is not a body" makes the wall-phase diegetic; the mechanics explain the fiction. Hunt speed 36 < player 48 keeps escape a skill test. |
| 2026-12-16 | Node 4 = the Double Tithe (both conditions must coincide) | The brief's own edge shape; the desperate arrival is the retellable moment. Absorbs node 1's cut rather than stacking. |
| 2026-12-16 | Nodes 2–4 built before the felt-list (author said "Continue") | Author's explicit instruction outranks my queue discipline — but logged as unvalidated; the felt-list tunes them. |

## 8. Known rough edges

- **Nodes 2–4 are design-intent, unvalidated by play.** The felt-list is the missing input (§6).
- Balance is eye-balled, not swept (`WICK_MAX` 12 ≈ 8s of walking; silence 1/s; hunt 36px/s). Every constant is pinned, so tuning is one line + one test edit.
- The Hollow's patrol drifts back to its circuit line after a hunt — visually a bit sudden; fine for now.
- One room, one enemy, no sound, no persistence, no lore yet. Wick-out and caught share the `TAKEN` screen (one flavour line differs).
- `04ed — starting prompt (hardened)` still sits in `game 777` root — left intact unasked.
- Nothing runs on a schedule yet; no autonomous loop in edition 05 (§4.4).

## 9. Dated log

- **2026-12-16 (Session 1):** Folders, docs, vault 0, 12/12 tests. Three start questions answered: ASHBELL, 12+ h/week, phone-first → deadline 2027-01-27. Edition numbering (05) established from the Drive census.
- **2026-12-16 (Session 2):** Shipped THE WICK ROAD and THE HOLLOW'S TITHE. 24/24 tests. A run caught a wrong expectation in a Session 1 test (diagonal clamp into a pillar) — fixed the test, not the collision.
- **2026-12-16 (Session 3 build-half):** Shipped nodes 2–4 (Silence Toll, Guttering, Double Tithe) with 38/38 tests. Two test-run corrections: the Hollow's circuit-drift changed a contact-test placement (fixed the placement), and one float-tolerance pin. Author said "Continue" without the felt-list — nodes proceed on design intent and are flagged unvalidated until ten minutes of play.
