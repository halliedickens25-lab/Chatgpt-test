# PROGRESS — Edition 05 (ASHBELL)

*Scoped to edition 05 only. A cold session should read §4 "Next up" first — it is written to be understood in twenty seconds.*

## 1. Snapshot

- **Status:** Session 1 complete — one playable room ("vault 0") on a phone, 12 tests green, no dependencies.
- **One-sentence concept:** ASHBELL is a pixel-art maze RPG where you carry a dying lantern through a buried city that charges a different toll at every door — brutal and legible in three-minute arcade runs, deep and strange for anyone who stays, with five named edge decisions and a few levels that abandon the maze entirely.
- **Edition folder (repo):** `game-777/edition-05-ashbell/`
- **Edition folder (Drive):** `edition-05-ashbell` (`1KxlHWcn02OWvpSe9eYh3KISVaf-vQI0H`) inside `game 777`.
- **Primary target:** phone, touch-first (author, 2026-12-16). Keyboard is second.
- **Deadline (named out loud):** **6 weeks — shippable v1 by 2027-01-27** (author confirmed 12+ h/week).

## 2. Definition of done, kill criteria, success metric

- **Done:** one complete playable path from start to an ending, on a phone, in a browser, with a store page draft, all tests green, and a stranger able to finish it without help.
- **Kill criteria:**
  - If the core loop is not interesting after two weeks of building (by 2026-12-30), change the spine instead of adding lore.
  - If ten playtesters cannot say what they were trying to do, the verbs are wrong.
  - If the game needs explaining, it is not yet a game.
- **Success metric (honest):** shipped and loved by a few hundred people. The median Steam game grosses $1,100–3,500 over its life and ~1.5% clear $1M; tens of thousands of dollars over a year is a good outcome for a first game. Money is a consequence, not the aim.

## 3. Done

- **Session 1 (2026-12-16):**
  - Drive folder `edition-05-ashbell` created inside `game 777`; editions 01–04 read-only (04 `brine-bell` exists and is active — not touched).
  - Repo folder `game-777/edition-05-ashbell/` with a zero-dependency Session 1 slice: one room, one verb (`STEP`), one enemy (the Hollow, fixed patrol), one failure (`TAKEN`), one goal (the door).
  - Touch-first virtual stick (drag anywhere, one thumb) + keyboard second. 240×144 pixel canvas, restrained 11-colour palette.
  - 12 deterministic tests (`tests/game.test.js`, `node --test`), all green.
  - `PROGRESS.md`, `SUB_AGENT_TASKS.md`, `CHAT-LOG.md` (repo + Drive mirrors).

## 4. Next up (in order)

1. **Session 2 — the maze rule:** make moving through space a decision, not a walk. Candidate direction (not yet decided): the lantern dims as you leave lit routes, and routes leave marks the maze keeps. Ship it with tests.
2. **Session 2 — first named decision node:** one hand-written rule with a name, one sentence, finite states, deterministic. Candidate: *"The Door Asks for the Gold"* (lantern low + unbanked gold → the door takes the gold). Pin it with its own test.
3. **Session 3 — three more named nodes** + 10 minutes of human play on a phone; write down what was felt, not what was said.
4. **Nodes 4–5** (five total before fifty), then **playtest with ten people** — watching, no leading questions.
5. **Own Supabase clock** (free plan, EU region, own table `edition05_beat`, own 10-minute `pg_cron` job) + `AUTONOMY.md` + one edition-scoped workflow in `.github/workflows/` — **inert until merged to `main`**; say so plainly when built.
6. **Deep layer** (quests, items, magic, puzzles) only once the arcade layer holds. Lore written last but designed first — optional, skippable, never gating a mechanic. Genre-shift levels as the final 20%, each with a diegetic reason.
7. **Polish, store page draft** ($9.99–14.99 base, $4.99 cosmetic-only supporter pack, later one $6.99 expansion — no currency, no timers, no paid clues), run the definition-of-done checklist.

## 5. In flight

- Pull request `arena/a0e06f16-chatgpt-test` → `main` for Session 1 (no workflows attached yet, so nothing is waiting on the merge).

## 6. Blockers

- None.

## 7. Decisions with reasons

| Date | Decision | Reason |
| --- | --- | --- |
| 2026-12-16 | Edition number is **05** | Drive holds 01–04 already (`edition-04-brine-bell` is live); brief says create the *next* two-digit edition and names `edition05_beat`. Its "scoped to edition 04 only" line is stale copy from the 04 brief (the Drive doc "04ed — starting prompt (hardened)"). |
| 2026-12-16 | Codename/title **ASHBELL** | Author's pick at session start. Flagged: edition 04 is "BRINE BELL" — consecutive "bell" titles brush the no-shared-naming-conventions rule; rename is cheap before the store page. |
| 2026-12-16 | Vault 0: wide 15×9 room, patrol enemy, door goal | The whole game in miniature on one screen: the Hollow walks between you and the door. Patrol (not a chaser) is legible in one second and distinct from 04's Dredger. |
| 2026-12-16 | Zero dependencies, `node --test`, pure `src/game.js` | Deterministic logic is exhaustively testable; the phone pays nothing at runtime. |
| 2026-12-16 | Session 1 = room only; clock/workflow/maze rule queued | Brief §13 is explicit ("Nothing else"); one thing at a time. |

## 8. Known rough edges

- Wall collision is revert-based: at large `dt` the player can stop up to one step short of a wall (mitigated by the 0.05s clamp in the render loop). Fine for Session 1; revisit if it feels sticky on phones.
- One room, one enemy pattern, no sound, no persistence, no lantern mechanic yet (the lantern is currently decoration).
- `04ed — starting prompt (hardened)` still sits in `game 777` root — left intact rather than deleting an existing Drive doc unasked.
- Nothing here runs on a schedule yet; there is no autonomous loop in edition 05 (Session "autonomy" is queued in §4.5).

## 9. Dated log

- **2026-12-16 (Session 1):** Created Drive + repo folders, PROGRESS/SUB_AGENT_TASKS/CHAT-LOG, and vault 0: a 15×9 pixel room, `STEP`, the Hollow on patrol, `TAKEN` as the one failure, the door as the goal. 12/12 tests green. Asked the author the three start questions (title, hours, target): ASHBELL, 12+ h/week, phone-first → 6-week deadline (2027-01-27). Established edition numbering (05) from the Drive census and logged the stale "04" copy in the brief.
