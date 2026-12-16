# PROGRESS — Edition 05: Mothglass

*Edition-scoped state. On a cold resume, read “Next up” first.*

## Snapshot
- **Status:** Session 2 rule slice complete. The 9×9 room remains playable; pure, deterministic maze and edge-node rules now have exhaustive tests.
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
- **Turnglass maze rule:** a directional input from a silver pane rotates one quarter-turn clockwise; from any other tile it stays unchanged.
- **The Second Moth:** if the courier’s lantern is lit and the pane-moth is on a silver pane, it chases its reflection for one beat instead of the courier; otherwise it keeps its patrol.
- Added pure implementations and exhaustive tests for all 8 direction/pane combinations and all 4 node input combinations. The new rules are not connected to the live room UI yet.
- Drive mirrors exist for progress, handoff, chat history, policy, agents, and autonomy.

## In flight
- Nothing delegated; no human phone playtest has happened yet.
- Wire the tested rule modules into visible room tiles and the moth turn after the live preview/playtest window is safe to change.

## Next up
1. Render silver panes as a clear, phone-readable tile; integrate Turnglass and The Second Moth into the live room without touching `src/main.js` during a playtest.
2. Session 3: add three more one-sentence, finite named nodes, then observe a ten-minute phone playtest and record what was felt rather than what was said.
3. Do not expand the world/content set until the first five named nodes and the core arcade loop hold up.

## Blockers
- Physical-phone feel and stranger comprehension have not been verified.
- The preview process is still live. `src/main.js` was left untouched; UI integration is deferred to a safe playtest window.
- No Supabase clock, autonomous sweep, or workflow is configured yet. No external clock can start an agent session. If an edition-scoped schedule is added later, it will only run after its workflow reaches the default branch.

## Decisions with reasons
| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Working title/codename **Mothglass** | New Edition 05 identity; isolated from all prior editions. |
| 2026-12-16 | Phone-first, zero-dependency web slice | Supports one-thumb play, requires no sound or keyboard, and has no runtime service cost. |
| 2026-12-16 | Visible fixed moth patrol; blocked steps consume no turn | Deterministic and inspectable in the first small room; behavior is pinned in tests. |
| 2026-12-16 | **Turnglass** reflects a step clockwise from silver panes | Makes tile position change movement choice, with four obvious, testable directions. |
| 2026-12-16 | **The Second Moth** chases its reflection only when the lantern is lit and it occupies a silver pane | A two-condition authored edge, memorable in fiction and exhaustive over four finite states. |
| 2026-12-16 | Eight-week part-time target | Matches the stated 5–8 hours/week. |
| 2026-12-16 | New Edition 05 instead of the pre-existing Edition 04 | Author confirmed the Edition 04 Drive folder and clock must remain untouched. |

## Known rough edges
- Art is deliberately rough flat pixel art; no animation or sound.
- Only one room exists. There are no quests, inventory, RPG progression, integrated named edge nodes, genre shifts, or store-page draft yet.
- Silver-pane rule and node are pure/tested but not yet visible in the room; integration is pending.
- The route and patrol have not been tested on a physical phone or with a stranger.

## Dated log
- **2026-12-16 — Session 1:** Created Edition 05 folder, Mothglass phone-first room, `PROGRESS.md`, `SUB_AGENT_TASKS.md`, and edition-scoped operating notes. Read Edition 03’s autonomy write-up for process only; no Edition 03 files were copied or changed. Preserved the existing Edition 04 Brine Bell folder and clock. Initial `npm test`: 5 passed, 0 failed.
- **2026-12-16 — Session 2:** Defined and implemented pure Turnglass and The Second Moth rules; exhaustively tested the 8 maze direction/pane states and all 4 edge-node states. Final `npm test`: 10 passed, 0 failed. Left `src/main.js` untouched while the preview process remains live; integration and physical-phone verification remain outstanding.
