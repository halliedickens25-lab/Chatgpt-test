# PROGRESS — Edition 06: FELTBOUND

*Edition-scoped state. Read “Next up” first on a cold resume.*

## Snapshot

- **Status:** Session 1 slice built — one portrait room, one verb (**ROLL**), one enemy (**the Marker**), one failure (**FOULED**), and one finish (**RACKED**); deterministic tests included.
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
- The board is 9×13. The player rolls one tile at a time. The Marker follows a fixed four-position lap; the rack is the exit. A rail blocks a roll without spending a turn.
- Added `README.md`, `PROGRESS.md`, `SUB_AGENT_TASKS.md`, and this edition-only decision log.
- Verification: `npm test` — **8/8 passed**; `node --check` passed for `src/game.js`, `src/main.js`, and `server.js`; the static server bound to `0.0.0.0:4176` and returned the page, game module, and stylesheet successfully.

## In flight

- Initial code and tests are ready for a real phone playtest; physical-device feel has not been verified.
- No maze rule or named edge-decision node is committed yet.
- No Supabase project, scheduled workflow, or autonomous sweep exists for this edition. Session 1 stays small; no clock can wake an agent session.

## Next up

1. **Session 2:** Decide the maze rule and ship the first named edge-decision node; keep it to one sentence and pin every finite input state with tests.
2. **Session 3:** Add three more nodes only after the first holds; observe a ten-minute phone playtest and record what was felt, not what was said.
3. Validate the arcade-only path and RPG-only path separately before adding progression.
4. Keep genre shifts for the last 20% and give each a diegetic reason.
5. Consider a silent balance sweep only after a real balance question exists; any workflow must be edition-scoped and will not run on schedule until merged to `main`.
6. Store-page draft and release polish only after one complete path survives stranger testing.

## Blockers

- No physical phone or stranger playtest has happened yet.
- The Marker’s simple patrol is a prototype, not a validated difficulty curve.

## Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Edition number **06** | Drive already contains Editions 01–05 (including two separate Edition 05 drafts), so 06 is the next unused number; all existing folders and projects remain untouched. |
| 2026-12-16 | Working title **FELTBOUND** | A distinct billiard-hall setting and visual identity, not a description or extension of an earlier edition. |
| 2026-12-16 | One verb is **ROLL** | A natural one-input action for the protagonist and easy to read through large touch controls. |
| 2026-12-16 | Fixed Marker lap and a safe upper route | The enemy stays legible and deterministic; the first room is winnable without a tutorial. |
| 2026-12-16 | 8-week deadline | Matches the stated 8 hours/week and the brief’s 6–10 week scope. |
| 2026-12-16 | No clock/workflow during Session 1 | The session-one build order says room, docs, and tests only; autonomy would not wake an agent and is premature before a balance sweep exists. |

## Known rough edges

- Art is deliberately simple pixel blocks; no animation, audio, inventory, progression, or genre shift.
- Only Table One exists. The alternate route and Marker timing need observation with a real thumb.
- No human playtest has validated the word “Marker,” the rack signifier, or the retry flow.

## Dated log

- **2026-12-16 — Session 1:** Edition census, isolated Drive/repo folders, room prototype, touch-first controls, tests, and handoff state. No other edition or root file changed.
