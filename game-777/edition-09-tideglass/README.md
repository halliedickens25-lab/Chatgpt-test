# Edition 09 — TIDEGLASS

Scoped to **edition 09 only**. Does not govern any other folder in `game-777/`.

**One-sentence pitch:** A pixel-art maze RPG where you wade a drowned glass conservatory one thumb at a time, slipping past a patrolling Glass Eel to reach the tide-gate.

## Run locally

```bash
cd game-777/edition-09-tideglass
npm start        # binds 0.0.0.0:4179 (phone-ready static server)
npm test         # node --test (16 tests, zero dependencies)
```

## Controls

- **Phone:** swipe anywhere on the pool, tap relative to your keeper, or use the thumb pad.
- **Desktop:** Arrow keys or `WASD`. `R` retries. `Enter`/`Space` advances on end screen.

## Current state

Session 2 build: 9×11 portrait Pool 00, one verb (`WADE`), one enemy (Glass Eel, fixed 16-tile patrol), one failure (`SWEPT`), one goal (tide-gate), maze rule **THE RISING TIDE** (every wade floods the tile you left), and node #1 **THE GLASS RINGS** (bump glass with the eel beside you — it steps back). `16/16` tests pass. Primary target: **mobile phone portrait** (`5–8 hrs/week` cadence). See `PROGRESS.md` for live state and playtest gate.
