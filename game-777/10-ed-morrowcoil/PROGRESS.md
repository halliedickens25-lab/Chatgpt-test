# PROGRESS — Edition 10: MORROWCOIL

*Edition-scoped state. For a cold resume, read “Next up” first.*

## Snapshot

- **Status:** Session 1 slice playable in a browser; single maze room, one verb (walk), one doorway.
- **Repo:** `game-777/10-ed-morrowcoil/`
- **Drive:** `edition-10-morrowcoil` — `https://drive.google.com/drive/folders/1EM1cWM_nFD4DYUdE-Mv3DBkkXsS5Ev6B`
- **Confirmed constraints:** 8 hours/week; web-first. Touch-first controls are included; desktop arrows/WASD are supported.
- **Deadline:** Eight weeks at the stated part-time pace; target shippable edition by **2027-02-10**.

## Definition of done

One complete playable path from start to an ending, in a phone browser; a store-page draft; all edition tests green; and a stranger can finish without help.

## Done

- **Session 1 (2026-12-16):** Created the Edition 10 Drive and repo folders, this progress note and the handoff rules. Built a portrait-friendly pixel room with touch D-pad, keyboard movement, a reachable doorway, and reset. Added four local tests.

## In flight

- Nothing beyond the first-room slice.

## Next up

1. Play the room on a phone and observe where movement or the destination is unclear; record feelings, not leading-question answers.
2. Design the maze rule that makes movement a choice.
3. Add the first named, deterministic edge decision and a test that exhausts its finite inputs.

## Blockers

- None known. This first session deliberately stops before adding an enemy, RPG layer, lore, genre shifts, autonomy, or a Supabase clock.

## Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Edition number 10 | Drive already contains two Edition 05 folders, plus 06 and 09; author selected 10 to avoid colliding with existing work. |
| 2026-12-16 | Working title `MORROWCOIL` | New title for a separate game; not inherited from the other editions. |
| 2026-12-16 | One room, only walk, door as the endpoint | Keeps this first playable slice small and mobile-readable, as requested; deeper systems wait for play. |
| 2026-12-16 | No enemy or failure yet | Session 1 scope is a room that can be walked around in; avoid building ahead of the first test. |
| 2026-12-16 | Eight-week delivery target | Fits the explicitly stated 8 hours/week and the brief’s 6–10 week horizon. |

## Kill criteria

- If the core loop is not interesting after two weeks of building, change the spine rather than adding lore.
- If ten playtesters cannot say what they were trying to do, revisit the verbs and signifiers.
- If the game needs explaining, it is not yet a game.

## Known rough edges

- The room is a movement and layout test, not yet a full arcade/RPG loop.
- No named edge nodes, enemy, save state, quests, sound, or genre shifts yet; these are intentionally out of Session 1.
- Pixel art is CSS-rendered geometry, not a finished sprite sheet.

## Dated log

- **2026-12-16 (Session 1):** Bootstrapped Edition 10, `MORROWCOIL`; room prototype and baseline movement/path tests. `npm test`: **4/4 passing**.
