# PROGRESS — Edition 05: Mothglass

*Edition-scoped state. On a cold resume, read “Next up” first.*

## Snapshot
- **Status:** Session 1 slice playable; one 9×9 room, touch + keyboard, deterministic moth patrol, quick retry; tests green.
- **Repo:** `game-777/edition-05-mothglass/`
- **Drive:** `edition-05-mothglass` (`1HzfKuuJYpb4S3CMcn-MkmQgUXTXjn79q`)
- **Working title:** Mothglass. **Primary target:** phone. **Time available:** 5–8 hours/week.
- **Deadline:** 8 weeks part-time; target v1 **2027-02-10**.

## Definition of done
One complete playable path from start to an ending in a mobile browser; a store-page draft; all tests green; a stranger can finish without help. Every item, mechanic, and ending is reachable for free.

## Kill criteria
- If the core loop is not interesting by **2026-12-30** (two weeks after kickoff), replace the spine rather than add lore.
- If ten unprompted playtesters cannot say what they were trying to do, rewrite the verbs and signifiers.
- If the game needs explaining, it is not yet a game.

## Success metric
Aim to ship something loved by a few hundred people. Revenue is a consequence, not a promise or a reason to squeeze players.

## Done
- Created the isolated Edition 05 Drive folder and repository slice without changing Editions 01–04.
- Built the Fern Room: one movement verb, one deterministic patrol enemy, one caught/retry failure, one exit, thumb controls, keyboard fallback.
- Added five automated checks for movement, blocked steps, patrol loop, capture, and exit completion.
- Mirrored this file and `SUB_AGENT_TASKS.md` into the Edition 05 Drive folder.

## In flight
- Nothing delegated; no human phone playtest has happened yet.

## Next up
1. Session 2: define the maze rule and first named edge-decision node in one sentence; make its finite inputs exhaustive and deterministic, then pin every outcome in tests.
2. Before adding content, review whether the moth, route, and goal are legible on a real small screen.
3. Build the remaining four named nodes before expanding the content set; keep the arcade path complete without optional story.

## Blockers
- Physical-phone feel and stranger comprehension have not been verified; this cold session has no playtest feedback.
- No Supabase clock, autonomous sweep, or workflow is configured yet. No external clock can start an agent session. If an edition-scoped schedule is added later, it will only run after its workflow reaches the default branch.

## Decisions with reasons
| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Working title/codename **Mothglass** | New Edition 05 identity; isolated from all prior editions. |
| 2026-12-16 | Phone-first, zero-dependency web slice | Supports one-thumb play, requires no sound or keyboard, and has no runtime service cost. |
| 2026-12-16 | Visible fixed moth patrol; blocked steps consume no turn | Deterministic and inspectable in the first small room; behavior is pinned in tests. |
| 2026-12-16 | Eight-week part-time target | Matches the stated 5–8 hours/week. |
| 2026-12-16 | New Edition 05 instead of the pre-existing Edition 04 | Author confirmed the Edition 04 Drive folder and clock must remain untouched. |

## Known rough edges
- Art is deliberately rough flat pixel art; no animation or sound.
- Only one room exists. There are no quests, inventory, RPG progression, named edge nodes, genre shifts, or store-page draft yet.
- The route and patrol have not been tested on a physical phone or with a stranger.

## Dated log
- **2026-12-16 — Session 1:** Created Edition 05 folder, Mothglass phone-first room, `PROGRESS.md`, `SUB_AGENT_TASKS.md`, and small edition-scoped operating notes. Read Edition 03’s autonomy write-up for process only; no Edition 03 files were copied or changed. Preserved the existing Edition 04 Brine Bell folder and clock. `npm test`: 5 passed, 0 failed; `node --check` passed for all three JS modules; local HTTP smoke test served the page.
