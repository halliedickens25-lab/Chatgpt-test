# Edition 04 — BRINE BELL

Scoped to **edition 04 only**. Does not govern any other folder in `game-777/`.

**One-sentence pitch:** A pixel-art maze RPG where you descend a drowning salt mine with one thumb, sneaking on dry salt and risking loud brine splashes that double a blind Dredger's stride.

## Run locally

```bash
cd game-777/edition-04-brine-bell
npm start        # binds 0.0.0.0:4174 (phone-ready static server)
npm test         # node --test (10 tests, zero dependencies)
npm run sweep    # deterministic 100-chamber bot sweep -> reports/sweep-summary.json
```

## Controls

- **Phone:** swipe anywhere on the board, tap relative to your miner, or use the thumb D-pad.
- **Desktop:** Arrow keys or `WASD`. `R` retries the current chamber. `Enter`/`Space` advances on end screen.

## Current state

Session 3 build: 9×9 chamber (`chamber-00` + 100% solvable seeded variants), one verb (`STEP`), one blind enemy (`Dredger`), wet-boots + persistent chalk/death-cairn maze rule, **4 named deterministic edge-decision nodes** (*The Hollow Answer*, *Twice-Rung*, *Salt-Drunk*, *The Sluice Bargain*), spoiler-free `EDGES x/4` ledger, and `PLAYTEST.md`. `23/23` tests pass; the fresh sweep verdict is `HOLDS` (`100% / 68% / 27%`), and the retry sweep tracks each pilot separately (sharp Twice-Rung: `94/100`). Primary target: **mobile phone portrait** (`8 hrs/week` cadence). See `PROGRESS.md` for live state and playtest gate.
