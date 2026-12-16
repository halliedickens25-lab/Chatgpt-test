# PROGRESS — Edition 06: FELTBOUND

*Edition-scoped state. Read “Next up” first on a cold resume.*

## Snapshot

- **Status:** Session 2 complete — Table One is playable with a tested maze rule and the first named edge-decision node; `npm test` is **16/16 green**.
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
- Table One is 9×13. The player uses one verb (**ROLL**); the Marker follows a fixed four-position lap; the mint rack is the exit. Normal rail bumps do not spend a turn.
- **Clockwise Cushion:** From a diamond cushion, a roll into a rail banks two squares clockwise when both squares are open.
- **Free Cushion:** On the first banked roll while the Marker is at either end of its lap, it holds still for one beat.
- **Verification:** `npm test` — **16/16 passed**, including the 32-state maze-rule table, the 8-state edge-node table, and a complete safe route; `node --check` passed for `src/game.js`, `src/maze.js`, `src/edges.js`, `src/main.js`, and `server.js`.

## In flight

- The integrated rule slice is ready for a real phone playtest; physical-device feel has not been verified.
- The three additional Session 3 nodes are not designed or built yet.
- No Supabase project, scheduled workflow, or autonomous sweep exists for this edition. No clock can wake an agent session.

## Next up

1. **Session 3:** Add three more named nodes only if the current rule reads clearly; keep each to one sentence and pin every finite input state.
2. Observe a ten-minute portrait phone playtest; write down what was felt, not what was said. Do not add RPG progression before that gate.
3. Validate the arcade-only path and RPG-only path separately before adding progression.
4. Keep genre shifts for the last 20% and give each a diegetic reason.
5. Consider a silent balance sweep only after a real balance question exists; any workflow must be edition-scoped and will not run on schedule until merged to `main`.
6. Store-page draft and release polish only after one complete path survives stranger testing.

## Blockers

- No physical phone or stranger playtest has happened yet.
- The Marker’s simple patrol and the bank-shot signifier are prototypes, not validated difficulty/readability.

## Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Edition number **06** | Drive already contains Editions 01–05 (including two separate Edition 05 drafts), so 06 is the next unused number; all existing folders and projects remain untouched. |
| 2026-12-16 | Working title **FELTBOUND** | A distinct billiard-hall setting and visual identity, not a description or extension of an earlier edition. |
| 2026-12-16 | One verb is **ROLL** | A natural one-input action for the protagonist and easy to read through large touch controls. |
| 2026-12-16 | **Clockwise Cushion** banks two squares from marked pads | A railward input becomes a route choice; the two-square displacement makes the bank a meaningful shortcut rather than a renamed single step. |
| 2026-12-16 | **Free Cushion** spends once when a banked roll coincides with the Marker at a lap endpoint | The small authored edge creates a deterministic “free beat” without adding a new verb or persistent service. |
| 2026-12-16 | 8-week deadline | Matches the stated 8 hours/week and the brief’s 6–10 week scope. |
| 2026-12-16 | No clock/workflow yet | The current build order prioritizes room, rules, tests, then human play; autonomy would not wake an agent. |

## Known rough edges

- Art is deliberately simple pixel blocks; no animation, audio, inventory, RPG progression, or genre shift.
- Only Table One exists. The alternate route, two-square bank and Marker timing need observation with a real thumb.
- No human playtest has validated the words “Marker” or “diamond cushion,” the rack signifier, or the retry flow.

## Dated log

- **2026-12-16 — Session 1:** Edition census, isolated Drive/repo folders, room prototype, touch-first controls, tests, and handoff state. No other edition or root file changed.
- **2026-12-16 — Session 2:** Added Clockwise Cushion and Free Cushion; exhaustively tested the maze rule and node; integrated the rule into the visible room. Physical playtest remains outstanding.
