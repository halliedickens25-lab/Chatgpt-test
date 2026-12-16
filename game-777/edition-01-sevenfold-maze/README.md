# GAME 777 — The Sevenfold Maze

A pixel-art maze RPG that is a brisk arcade crawl if you want that, and a dense
character-driven lore labyrinth if you want that instead. Same world, one save
file, your choice of depth.

**Status: pre-alpha, milestone M1 (playable slice).** The browser prototype in
[`prototype/`](prototype/) is the whole game right now: one district, one key,
one refraction, one ending. Everything else is a plan with a gate on it.

---

## Play it

```bash
git clone https://github.com/halliedickens25-lab/game-777.git
cd game-777
npm start          # http://localhost:7777
```

No install step, no dependencies, no build. `node >= 20`.

```bash
npm test           # 24 tests: generation, pathfinding, the edge model, a full playthrough
```

Controls: **WASD / arrows** to move, **R** to restart, **H** for a hint. On touch,
swipe the maze or use the D-pad. Append `?seed=anything` to the URL to replay a
specific district layout.

## The one idea worth reading about

Districts of the Meridian are *memory*, and this archive can only remember one
medium at a time. Cross a threshold and the genre changes underneath you — grid
crawl becomes bullet-dodging, becomes a logic room, becomes a duel — while your
character sheet, health, and inventory carry through untouched.

That is the **Refraction Rule** ([design doc](docs/01-GAME-DESIGN.md)). The hard
part is not the genre switch; it is making one stat sheet mean something in every
register. The prototype demonstrates the seam with a single refraction: the maze
becomes a survival-dodge phase for twelve seconds, then returns with the exit open.

The second idea is that enemies are driven by a small, honest decision model whose
ranked output is *drawn on screen* as a telegraph. The AI has nothing to hide
behind, so it cannot cheat, and difficulty is expressed as lookahead depth rather
than inflated numbers. See [systems](docs/03-SYSTEMS-AI.md).

## Repository layout

```
prototype/          the playable slice (vanilla ES modules, no framework)
  index.html        shell + touch controls
  src/rng.js        seeded RNG — every procedural decision routes through here
  src/maze.js       deterministic generator (recursive backtracker + loops)
  src/edge-model.js the decision model: distance field + one-ply utility
  src/game.js       rules and state machine. No DOM. Testable.
  src/main.js       rendering, input, frame loop
  src/art.js        palette and drawing primitives
tests/              node:test; runs with zero dependencies
docs/               design, lore, systems, money, platform, roadmap, research
scripts/serve.js    dev server (binds 0.0.0.0, no host allowlist)
AGENTS.md           guardrails for AI/agent contributors — read before editing
SUB_AGENT_TASKS.md  delegation register and file-ownership map
```

## What the game will not do

The base campaign — including its true ending, its meaningful progression, and
every required clue — is free and finishable without spending anything. There are
no paid cliffhangers, no paid clues, no energy timers, no loot boxes, no disguised
currency, and no prompts tuned to a player's vulnerability.

This is a design constraint, not a disclaimer. It is also the law where the author
lives: the EU's proposed Digital Fairness Act bans manipulative interface design
outright and restricts pay-to-progress for under-18s ([read the analysis](docs/04-MONETIZATION.md)).
The money plan is trust-based and boring on purpose.

## Where to start reading

- Want the product? [Vision](docs/00-VISION.md) then [Roadmap](docs/06-ROADMAP.md).
- Want to build? [Tech & platforms](docs/05-TECH-PLATFORMS.md), then `AGENTS.md`.
- Want the fantasy? [Lore bible](docs/02-LORE-BIBLE.md).
- Want the numbers? [Market research](docs/08-MARKET-RESEARCH.md) — including the
  uncomfortable ones.
- Want to know what it costs to run? [Project management](docs/07-PROJECT-MANAGEMENT.md).

## Licence

All rights reserved. This is unreleased commercial work; the repository is private
and no licence is granted for reuse or redistribution.
