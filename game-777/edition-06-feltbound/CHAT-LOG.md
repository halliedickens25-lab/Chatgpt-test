# CHAT-LOG — Edition 06: FELTBOUND

*Edition 06 decision history only; not a shared project log.*

## 2026-12-16 — Session 1

- Read the starting brief, existing repo state, Drive edition folders, and available Edition 01–05 material before choosing a number.
- Drive contains Editions 01–05, including separate Edition 05 `ashbell` and `mothglass` folders; created Edition 06 rather than overwriting either 05 draft or Edition 04. The brief’s reference to documents “scoped to edition 04 only” is stale for this next-edition kickoff.
- Working title: **FELTBOUND**. One-sentence pitch: a living billiard ball rolls through a locked tournament hall while the Marker patrols the centre seam.
- Built Session 1 only: one room, one verb (`ROLL`), one enemy (the Marker), one failure (`FOULED`), and one finish (`RACKED`).
- Start constraints: 8 hours/week, mobile phone portrait. No Supabase clock, workflow, or delegation in this session.

## 2026-12-16 — Session 2

- **Maze rule — Clockwise Cushion:** from a diamond cushion, a roll into a rail banks two squares clockwise when both squares are open. Added three visible pads and exhaustive tests for all 32 combinations of direction, pad, rail collision, and open/closed bank lane.
- **Named node — Free Cushion:** on the first banked roll while the Marker is at either end of its lap, it holds still for one beat. All 8 combinations of banked / endpoint / already-used are tested; the rule is integrated into the live game state and message.
- Updated `PROGRESS.md` and this log; final Session 2 suite: 16/16 passing. No physical phone playtest has happened yet.
