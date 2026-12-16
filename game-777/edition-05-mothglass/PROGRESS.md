# PROGRESS — Edition 05: Mothglass

*Edition-scoped state. On a cold resume, read “Next up” first.*

## Snapshot
- **Status:** Session 2 slice integrated. The phone-first room now visibly teaches and plays Turnglass and The Second Moth.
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
- **Turnglass maze rule:** a directional input from a silver pane rotates one quarter-turn clockwise; from any other tile it stays unchanged. Silver panes have a high-contrast visual marker and are integrated into movement.
- **The Second Moth:** if the courier and pane-moth both stand on silver panes, the moth pauses for one beat to watch its reflection; otherwise it keeps its patrol. The event is visible in the room and announced in status text.
- Added finite-state and integration tests for movement reflection, blocked movement, node activation, patrol adjacency, all silver/moth tiles, capture, and exit.
- Drive mirrors exist for progress, handoff, chat history, policy, agents, and autonomy.

## In flight
- Nothing delegated; no human phone playtest has happened yet.

## Next up
1. Add three more one-sentence, finite named decision nodes, with exhaustive tests, bringing the authored set to four.
2. Observe a ten-minute phone playtest and record what was felt rather than what was said; do not contact the author or claim this has happened.
3. Complete the fifth named node before expanding the content set; keep the arcade path complete without optional story.

## Blockers
- Physical-phone feel and stranger comprehension have not been verified; the author has not supplied human playtest observations.
- No Supabase clock, autonomous sweep, or workflow is configured yet. No external clock can start an agent session. If an edition-scoped schedule is added later, it will only run after its workflow reaches the default branch.

## Decisions with reasons
| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Working title/codename **Mothglass** | New Edition 05 identity; isolated from all prior editions. |
| 2026-12-16 | Phone-first, zero-dependency web slice | Supports one-thumb play, requires no sound or keyboard, and has no runtime service cost. |
| 2026-12-16 | Visible fixed moth patrol; blocked steps consume no turn | Deterministic and inspectable in the first small room; behavior is pinned in tests. |
| 2026-12-16 | **Turnglass** reflects a step clockwise from silver panes | Makes tile position change movement choice, with four obvious, testable directions. |
| 2026-12-16 | **The Second Moth** pauses when courier and moth are both on silver panes | A two-condition authored edge that works with the existing one-step verb and requires no extra control. |
| 2026-12-16 | Eight-week part-time target | Matches the stated 5–8 hours/week. |
| 2026-12-16 | New Edition 05 instead of the pre-existing Edition 04 | Author confirmed the Edition 04 Drive folder and clock must remain untouched. |

## Known rough edges
- Art is deliberately rough flat pixel art; no animation or sound.
- Only one room exists. There are no quests, inventory, RPG progression, four remaining named nodes, genre shifts, or store-page draft yet.
- The rule is visible and testable, but has not had physical-phone or stranger playtesting.
- Silver-pane cells can be avoided on the shortest route; this preserves the basic arcade crossing but may make the maze rule feel optional.

## Dated log
- **2026-12-16 — Session 1:** Created Edition 05 folder, Mothglass phone-first room, `PROGRESS.md`, `SUB_AGENT_TASKS.md`, and edition-scoped operating notes. Read Edition 03’s autonomy write-up for process only; no Edition 03 files were copied or changed. Preserved the existing Edition 04 Brine Bell folder and clock. Initial `npm test`: 5 passed, 0 failed.
- **2026-12-16 — Session 2:** Defined and tested Turnglass and The Second Moth as pure rules, then integrated them into the room. A new map assertion found that an old moth waypoint occupied a wall tile; moved the loop onto adjacent walkable cells and pinned the route. Final `npm test`: 14 passed, 0 failed. No human phone playtest has occurred.
