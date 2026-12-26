# PROGRESS — Edition 10: MORROWCOIL

*Edition-scoped state. For a cold resume, read “Next up” first.*

## Snapshot

- **Status:** Session 2 slice playable in a browser; one room, one verb (walk), one maze rule, one named edge node, and one doorway ending.
- **Repo:** `game-777/10-ed-morrowcoil/`
- **Drive:** `edition-10-morrowcoil` — `https://drive.google.com/drive/folders/1EM1cWM_nFD4DYUdE-Mv3DBkkXsS5Ev6B`
- **Confirmed constraints:** 8 hours/week; web-first. Touch-first controls are included; desktop arrows/WASD are supported.
- **Deadline:** Eight weeks at the stated part-time pace; target shippable edition by **2027-02-10**.
- **Verification:** `npm test` **7/7 passing**; the node truth table covers all 8 combinations of its three binary inputs.

## Definition of done

One complete playable path from start to an ending, in a phone browser; a store-page draft; all edition tests green; and a stranger can finish without help.

## Done

- **Session 1 (2026-12-16):** Created the Edition 10 Drive and repo folders, progress note, and handoff rules. Built the first portrait-friendly pixel room with touch D-pad, keyboard movement, a reachable doorway, and reset.
- **Session 2 (2026-12-16):** Added the maze rule **one-breath floor** (each tile may be entered only once per attempt; dead ends require reset) and the first authored edge, **The Remembered Seam**. The node test exhausts its 8 finite input combinations. The doorway remains reachable on a no-repeat route that triggers the shortcut on step 6.

## In flight

- Early feel validation of the room and its floor rule; no human phone playtest has been recorded yet.

## Next up

1. Run the ten-minute phone playtest; observe silently and record what the player felt, not leading-question answers.
2. Only after that feedback, add three more named nodes and pin each with exhaustive deterministic tests.

## Blockers

- None for code. Real human phone testing cannot be performed by this agent. The current work deliberately stops before RPG depth, lore, genre shifts, autonomy, or a Supabase clock.

## Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Edition number 10 | Drive already contains two Edition 05 folders, plus 06 and 09; author selected 10 to avoid colliding with existing work. |
| 2026-12-16 | Working title `MORROWCOIL` | New title for a separate game; not inherited from the other editions. |
| 2026-12-16 | One-breath floor: tiles close after one entry | Makes each step a route commitment, turning walking into a maze choice while keeping the rule visible and testable. Reset is the retry, not a new verb. |
| 2026-12-16 | **The Remembered Seam**: even-step arrival at the marked seam from the west opens the east shortcut | One-sentence authored edge with finite deterministic inputs; it rewards an intentional route and is fully exhaustive in tests. |
| 2026-12-16 | No enemy yet | Keep the first loop small until early play confirms the navigation rule is legible. |
| 2026-12-16 | Eight-week delivery target | Fits the explicitly stated 8 hours/week and the brief’s 6–10 week horizon. |

## Kill criteria

- If the core loop is not interesting after two weeks of building, change the spine rather than adding lore.
- If ten playtesters cannot say what they were trying to do, revisit the verbs and signifiers.
- If the game needs explaining, it is not yet a game.

## Known rough edges

- The room is a movement and layout test, not yet a full arcade/RPG loop.
- Only one named edge node exists; no enemy, quests, save state, sound, or genre shifts yet.
- Pixel art is CSS-rendered geometry, not a finished sprite sheet.
- The user has not yet recorded a phone playtest; the rule’s fairness and feel are unvalidated by human observation.

## Dated log

- **2026-12-16 (Session 1):** Bootstrapped Edition 10, `MORROWCOIL`; first room and baseline tests (**4/4**).
- **2026-12-16 (Session 2):** Added the one-entry floor rule, dead-end/reset state, **The Remembered Seam**, and route/table tests (**7/7**, 8 edge cases).
