# PROGRESS — Edition 06: FELTBOUND

*Edition-scoped state. Read “Next up” first on a cold resume.*

## Snapshot

- **Status:** Session 3 complete — Table One now has Clockwise Cushion and four named decision nodes; `npm test` is **25/25 green**. A real phone playtest is the gate before adding the fifth node or expanding the game.
- **One-sentence pitch:** FELTBOUND is a portrait pixel-art maze RPG about a living billiard ball rolling through a locked tournament hall while the Marker patrols the centre seam.
- **Repo:** `game-777/edition-06-feltbound/`
- **Drive:** `edition-06-feltbound` (`1ZFMPYGS0FCOMAWg1wj_WcubCK0-AcR_G`)
- **Primary target:** mobile phone, portrait; touch first, keyboard second.
- **Available time:** 8 hours/week.
- **Deadline:** 8 weeks part-time; target shippable v1 by **2027-02-10**.

## Definition of done

One complete playable path from start to an ending in a phone browser, with a store-page draft, all tests green, and a stranger able to finish without help. Every item, ending, and mechanic is reachable without paying.

## Kill criteria

- If the core loop is not interesting after two weeks (**2026-12-30**), change the spine rather than adding lore.
- If ten unprompted playtesters cannot say what they were trying to do, change the verbs and signifiers.
- If the game needs explaining, it is not yet a game.

## Success metric

Aim to ship something loved by a few hundred people. Revenue is a consequence, not a promise or a reason to squeeze players.

## Done

- **2026-12-16 — Session 1:** Created the edition folder in Drive and this isolated repo folder; built the first room, touch D-pad and swipe controls, keyboard fallback, and a deterministic rules test suite.
- **2026-12-16 — Session 2:** Added the **Clockwise Cushion** maze rule and the **Free Cushion** edge node, drew the diamond pads into the room, and integrated both into play.
- **2026-12-16 — Session 3:** Added **Third Rail**, **Short Rail**, and **Double Pocket**; added a fourth diamond pad so Short Rail can be reached in Table One. Four of the five target named nodes are now integrated; the fifth remains gated behind a phone playtest.
- Table One is 9×13. The player uses one verb (**ROLL**); the Marker follows a fixed four-position lap; the mint rack is the exit. Normal rail bumps do not spend a turn.
- **Clockwise Cushion:** From a diamond cushion, a roll into a rail banks two squares clockwise when both squares are open.
- **Free Cushion:** On the first banked roll while the Marker is at either end of its lap, it holds still for one beat.
- **Third Rail:** Once per run, a mid-lap two-square bank extends to a third square if it is open.
- **Short Rail:** Once per run, a mid-lap bank can stop after one open square when the second square is blocked.
- **Double Pocket:** Reaching the rack while the Marker is at a lap endpoint creates a distinct finish.
- **Verification:** `npm test` — **25/25 passed**. The four named-node truth tables cover 60 finite combinations; Clockwise Cushion covers 32 more. A four-position integration table checks all four nodes against each actual Marker index; separate routes prove all four nodes are reachable from a fresh start. `node --check` passed for `src/game.js`, `src/maze.js`, `src/edges.js`, `src/main.js`, and `server.js`; `git diff --check` passed. HTTP smoke checks returned 200 for the page and five runtime assets on port 4176; no runtime remote URLs were found.

## In flight

- The integrated web prototype still needs a physical-phone playtest; automated tests and HTTP checks do not validate thumb feel, rule readability, rack signifier, or retry flow.
- Four of the five target named nodes are implemented. Do not add the fifth or broaden the game before the phone playtest.
- No Supabase project, scheduled workflow, or autonomous sweep exists for this edition. No clock can wake an agent session.

## Next up

1. Run an observed ten-minute portrait phone playtest; record what the player does and feels, not just what they say. Check one-thumb reach, the fourth diamond pad, the Marker’s endpoints/mid-lap states, rack signifier, and retry.
2. Use that observation to decide whether to revise the current rules or design the fifth node. Do not add RPG progression before this gate.
3. Validate the arcade-only path and RPG-only path separately before adding progression.
4. Keep genre shifts for the last 20% and give each a diegetic reason.
5. Consider a silent balance sweep only after a real balance question exists; any workflow must be edition-scoped and will not run on schedule until merged to `main`.
6. Store-page draft and release polish only after one complete path survives stranger testing.

## Blockers

- No physical phone or stranger playtest has happened yet.
- The Marker’s simple patrol, bank-shot signifier, and the three new nodes are prototypes, not validated difficulty or readability.

## Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Edition number **06** | Drive already contains Editions 01–05 (including two separate Edition 05 drafts), so 06 is the next unused number; all existing folders and projects remain untouched. |
| 2026-12-16 | Working title **FELTBOUND** | A distinct billiard-hall setting and visual identity, not a description or extension of an earlier edition. |
| 2026-12-16 | One verb is **ROLL** | A natural one-input action for the protagonist and easy to read through large touch controls. |
| 2026-12-16 | **Clockwise Cushion** banks two squares from marked pads | A railward input becomes a route choice; the two-square displacement makes the bank a meaningful shortcut rather than a renamed single step. |
| 2026-12-16 | **Free Cushion** spends once when a banked roll coincides with the Marker at a lap endpoint | The small authored edge creates a deterministic “free beat” without adding a new verb or persistent service. |
| 2026-12-16 | **Third Rail** extends a mid-lap bank only when the third square is open | A deterministic once-per-run route reward; the open-square condition prevents crossing a rail. |
| 2026-12-16 | **Short Rail** permits only a one-square mid-lap fallback | It rescues one otherwise blocked bank once, without making all closed lanes traversable. |
| 2026-12-16 | **Double Pocket** is a distinct endpoint-timed finish | It adds a readable finish variant without changing the base rack route. |
| 2026-12-16 | Stop at four of five nodes until a phone playtest | Rule predicates can be tested exhaustively in code, but mobile feel and comprehension require a human on the target device. |
| 2026-12-16 | 8-week deadline | Matches the stated 8 hours/week and the brief’s 6–10 week scope. |
| 2026-12-16 | No clock/workflow yet | The current build order prioritizes room, rules, tests, then human play; autonomy would not wake an agent. |

## Known rough edges

- Art is deliberately simple pixel blocks; no animation, audio, inventory, RPG progression, or genre shift.
- Only Table One exists. The alternate route, expanded bank outcomes and Marker timing need observation with a real thumb.
- No human playtest has validated the words “Marker” or “diamond cushion,” the rack signifier, or the retry flow.

## Dated log

- **2026-12-16 — Session 1:** Edition census, isolated Drive/repo folders, room prototype, touch-first controls, tests, and handoff state. No other edition or root file changed.
- **2026-12-16 — Session 2:** Added Clockwise Cushion and Free Cushion; exhaustively tested the maze rule and node; integrated the rule into the visible room. Physical playtest remains outstanding.
- **2026-12-16 — Session 3:** Added Third Rail, Short Rail, Double Pocket, and a fourth diamond pad; added exhaustive truth tables and real-lap integration/reachability checks. Suite is 25/25 green; phone playtest remains the gate before further expansion.
