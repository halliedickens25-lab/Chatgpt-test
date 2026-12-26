# PROGRESS — Edition 05: Mothglass

*Edition-scoped state. On a cold resume, read “Next up” first.*

## Snapshot
- **Status:** Five named decision nodes are implemented in the playable Fern Room and covered by deterministic tests.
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
- Built the phone-first Fern Room: one movement verb, deterministic pane-moth patrol, caught/retry failure, exit, touch controls, and keyboard fallback.
- **Turnglass:** a directional input from a silver pane rotates one quarter-turn clockwise; elsewhere it stays unchanged.
- **The Second Moth:** if courier and moth both stand on silver panes, the moth pauses one beat to watch its reflection; otherwise it keeps its patrol.
- **Glass Flinch:** if the courier leaves a silver pane while the moth is on one, the moth retreats one place instead of advancing; otherwise it keeps its patrol.
- **Out of Sync:** if the courier lands on silver while the moth is not on silver, the moth skips ahead two places; otherwise it keeps its patrol.
- **The Reversed Orbit:** if the courier leaves silver while moving away from a moth that is not on silver, the moth retreats one place instead of advancing; otherwise it keeps its patrol.
- **The Door Guest:** if the courier reaches the gold door while the moth is on silver, the glass shows two shadows before opening; otherwise it shows the courier alone.
- Silver panes and node outcomes are visible in the room; the ending reflection does not change completion or block the free route.
- All five boolean-input nodes are exhaustively tested; integrated movement, patrol geometry, capture, and both door outcomes are covered.
- Edition-scoped notes are mirrored in the Edition 05 Drive folder.

## In flight
- Nothing delegated; no human phone playtest has happened yet.

## Next up
1. Observe a ten-minute phone playtest and record what was felt rather than what was said. Do not contact the author or claim a playtest happened until it does.
2. Revisit whether silver panes are too optional on the shortest route; revise the spine if players treat them as decoration.
3. Only after the core loop holds, move to optional RPG depth; keep all items and endings free.

## Blockers
- Physical-phone feel and stranger comprehension have not been verified; no human playtest notes exist.
- No Supabase clock, autonomous sweep, or workflow is configured yet. No external clock can start an agent session. If an edition-scoped schedule is added later, it will only run after its workflow reaches the default branch.

## Decisions with reasons
| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Working title/codename **Mothglass** | New Edition 05 identity; isolated from all prior editions. |
| 2026-12-16 | Phone-first, zero-dependency web slice | Supports one-thumb play, requires no sound or keyboard, and has no runtime service cost. |
| 2026-12-16 | Visible fixed moth patrol; blocked steps consume no turn | Deterministic and inspectable in the first small room; behavior is pinned in tests. |
| 2026-12-16 | **Turnglass** reflects a step clockwise from silver panes | Makes tile position change movement choice, with four obvious, testable directions. |
| 2026-12-16 | Five silver-pane edge nodes alter the patrol or ending | Delivers five named moments before expanding the ruleset, without new verbs or paid gates. |
| 2026-12-16 | Eight-week part-time target | Matches the stated 5–8 hours/week. |
| 2026-12-16 | New Edition 05 instead of the pre-existing Edition 04 | Author confirmed the Edition 04 Drive folder and clock must remain untouched. |

## Known rough edges
- Art is deliberately rough flat pixel art; no animation or sound.
- Only one room exists. There are no quests, inventory, genre shifts, or store-page draft yet.
- The five rules are integrated and deterministic, but have not had physical-phone or stranger playtesting.
- Silver-pane cells can be avoided on the shortest route; this preserves the basic arcade crossing but may make the maze rule feel optional.

## Dated log
- **2026-12-16 — Session 1:** Created Edition 05 folder, Mothglass phone-first room, progress and handoff notes, and edition-scoped operating notes. Read Edition 03’s autonomy write-up for process only; no Edition 03 files were copied or changed. Preserved the existing Edition 04 Brine Bell folder and clock. Initial `npm test`: 5 passed, 0 failed.
- **2026-12-16 — Session 2:** Defined, tested, and integrated Turnglass and The Second Moth. A map assertion found an old moth waypoint on a wall; rerouted the patrol through adjacent walkable cells.
- **2026-12-16 — Session 3:** Added Glass Flinch, Out of Sync, and The Door Guest, each with exhaustive two-boolean tests and in-room outcomes. `npm test`: 20 passed, 0 failed. Human phone playtest remained outstanding.
- **2026-12-16 — Session 4:** Added The Reversed Orbit (three boolean inputs, all 8 combinations tested) and integrated its patrol reversal/status response. Final `npm test`: 22 passed, 0 failed. The ten-minute human phone playtest remains outstanding.
