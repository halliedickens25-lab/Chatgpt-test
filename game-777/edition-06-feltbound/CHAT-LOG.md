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

## 2026-12-16 — Session 3

- Added three named prototypes: **Third Rail** (once-per-run third square on a mid-lap bank), **Short Rail** (once-per-run one-square fallback on a mid-lap blocked bank), and **Double Pocket** (distinct rack finish at a Marker endpoint). Added a fourth visible diamond pad to make Short Rail reachable; total named-node count is now four of the five-target set.
- Exhaustive truth tables now cover **92 finite rule combinations** across Clockwise Cushion (32), Free Cushion (8), Third Rail (16), Short Rail (32), and Double Pocket (4). Added integration coverage for all four actual Marker indices, once-per-run behaviour, and routes that reach every node from a fresh Table One.
- The first actual-lap assertion expected no named node on an endpoint Third Rail bank; the run correctly produced **Free Cushion** instead. Corrected the expectation to encode that endpoint/mid-lap interaction, then reran the full suite: **25/25 passing**.
- `node --check` passed for the game, maze, edge, UI, and server modules; `git diff --check` passed. The live server still listens on `0.0.0.0:4176`; the page and five runtime assets returned HTTP 200, and runtime files have no remote URLs.
- Updated the edition README, this progress log, and the Drive mirrors. No fifth node or broader feature was added: physical-phone playtest remains the gate. No Supabase project, scheduled workflow, or agent wake-up is claimed.
