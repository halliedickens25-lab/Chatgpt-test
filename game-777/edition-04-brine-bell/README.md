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

Session 4 build: **5/5 named deterministic edge-decision nodes** (*The Hollow Answer*, *Twice-Rung*, *Salt-Drunk*, *The Sluice Bargain*, *The Toll of the Dry Boot*), wet-boots + persistent chalk/death-cairn maze rule, push-your-luck `Salt` descent (`DESCEND` / `BANK SALT`), spoiler-free `EDGES x/5` ledger, `PLAYTEST.md`, and `STORE-DRAFT.md`. `25/25` tests pass (incl. 250-run adversarial economy audit); sweep v0.2.0 verdict **`HOLDS`** (`100% / 68% / 27%`, retry `72%`, carried-salt `73%`). Primary target: **mobile phone portrait** (`8 hrs/week` cadence). See `PROGRESS.md` for next steps.
