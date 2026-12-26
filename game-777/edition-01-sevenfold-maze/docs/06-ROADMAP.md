# 06 — Roadmap

Rule for the whole document: **every milestone has a gate, and a gate can fail.** A
milestone whose gate fails is not extended by default — it is either cut or
re-scoped. "Keep adding features" is how solo projects die.

---

## M0 — Concept `✅ done`
- Premise, lore skeleton, pillars, ethical monetization stance, MVP definition.
- **Gate:** a stranger can repeat the pitch back after hearing it once. *Passed
  informally.*

## M1 — Playable slice `✅ done (this milestone)`
One district: explore → key → refraction → survive → exit → ending beat.

Delivered in `prototype/`:
- deterministic maze generation with loops,
- tile movement, keyboard + swipe + D-pad,
- fog of war / torchlight,
- one honest-telegraph enemy type,
- key → locked exit,
- one refraction (Crawl → Pulse → Crawl) proving the seam,
- optional Echo shards (3) that are provably not required to win,
- 24 automated tests including a full playthrough.

**Gate (not yet passed — needs 10 humans):**
1. ≥8/10 finish in under 6 minutes without help.
2. ≥7/10 can explain the refraction in one sentence afterwards.
3. ≥5/10 ask to play again (*asking*, not agreeing to).
4. Nobody says "I didn't know what to do" without also saying where.

**If gate fails on (2):** the refraction is a gimmick. Cut it, keep the maze game.
**If gate fails on (1):** the tutorial room is wrong, not the game.

## M2 — RPG foundation (3–4 weeks)
- Attributes, level-up choice, 6-slot skill loadout, respec at hub.
- Hub (Vestibule) with district selection.
- Save/load with versioned schema and export code.
- 3 enemy types, all telegraph-driven; difficulty as lookahead.
- **Gate:** a 25-minute session with a real build choice; two players choose
  *different* builds and neither feels wrong.

## M3 — Refraction #2 + authored rooms (4–6 weeks)
- Second register (Lattice recommended — see [01](01-GAME-DESIGN.md) §1.1).
- Attribute-translation table implemented as data; tested in both registers.
- 8 hand-authored rooms; generation demoted to variation, not source.
- **Gate:** ≥7/10 players prefer the two-register game to the one-register build.
  **This is the go/no-go on the core idea.** If it fails, ship a maze RPG.

## M4 — Narrative + demo build (4–6 weeks)
- Districts I–II authored; Bell dialogue; Echo/contradiction ledger.
- Codex with the "accounts reconciled: 0/7" conceit.
- 20-minute browser demo, ≤30 MB; performance measured on a real mid-range Android.
- **Gate:** demo is finishable on a phone with one thumb; frame time ≤16 ms p95.

## M5 — Engine port + Steam page (6–8 weeks)
- Godot 4 port ([05](05-TECH-PLATFORMS.md)); determinism parity test (same seed ⇒
  same layout in JS and Godot).
- Steam page live; **wishlists are the only metric that matters now.**
- **Gate:** 1,000 wishlists in 60 days from launch of the page.

## M6 — Ship (8–12 weeks)
- Districts III–VII, ending, accessibility pass, localization (EN + DE).
- Steam Next Fest demo, review-copy campaign, launch.
- **Gate:** ship at Very Positive or delay. A Mixed launch is a 3–5× revenue
  haircut ([08](08-MARKET-RESEARCH.md)) and cannot be undone.

---

## Sequencing notes

- **Two things are never built in parallel:** narrative content and a new register.
  Both change the game's feel, and you can't tell which one broke it.
- **Nothing in M4+ is promised publicly until M3's gate passes.**
- The prototype stays runnable for the whole project. It is the reference
  implementation for the decision model and the fastest way to test a mechanic idea.

## Kill criteria (written down now, while it's cheap to be honest)

Stop or pivot the project if, by the end of M3:

- the two-register gate fails, and removing refractions leaves a game that isn't
  distinctive, **or**
- playtests show the telegraph is *unreadable* at phone scale rather than merely
  unfamiliar (i.e. the core fairness idea doesn't survive contact with a small screen),
  **or**
- after two months of a live Steam page, wishlists are below ~400 with no organic
  growth — meaning the hook isn't legible from a store page, which no amount of
  finishing will fix.

None of these mean the work was wasted: the decision model, the generator, and the
seeded-district format are reusable, and the slice is a portfolio piece.

## Time budget, honestly

Sum of M2–M6 as scoped: **25–36 weeks of full-time work** for one experienced
developer, plus art. Solo, part-time, with a contractor for art and audio: closer to
**12–18 months**. Every milestone above assumes art is placeholder until M4. If art is
not, double the estimates. See [08](08-MARKET-RESEARCH.md) §6 for why this matters to
the money plan.

## Open questions

- Is M5's engine port worth it, or should everything ship as a web/Electron build?
  (Decide with data at M4; do not decide by preference now.)
- Does the demo being free-and-complete-for-one-district cannibalise the paid game?
  (Comparable games say no; measure anyway.)
- Can M6 be shrunk to 4 districts + an expansion, at lower risk? (Probably yes.)
