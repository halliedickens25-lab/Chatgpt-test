# 03 — Systems & the decision model

Two halves: the RPG systems the deep layer needs, and the doctrine for the "small
edge decision models" the game is built on.

---

# Part 1 — RPG systems

## 1.1 Attributes

Four, deliberately. Each must be meaningful in every refraction register
([01](01-GAME-DESIGN.md) §1.1) or it is flavour text with a number attached.

| | Fantasy | Mechanical role |
|---|---|---|
| **Might** | force | guard-break, shove, damage on commitment |
| **Agility** | economy of motion | steps per enemy turn, i-frames, marks |
| **Wits** | reading | information revealed, deductions granted |
| **Resonance** | capacity | spells held, spell interactions, echoes heard |

Level-ups offer **one of three**: a stat point, a new skill, or a spell modifier.
Never a fourth "big number". Growth should change *what you can do*, not make old
rooms trivial — otherwise the player outruns the level design, and authored rooms
(the whole point) stop mattering.

## 1.2 Skills and magic

Skill budget is small on purpose: **six equipped**, respec free at the hub. Depth
comes from interactions, not from a large pool.

Three spell families, each with a navigational use (so magic is not just combat):

| Family | Combat | Also used for |
|---|---|---|
| **Ember** | damage over time, heat | lighting dark rooms, melting, burning a lie |
| **Thread** | reposition, barrier | reconnecting separated maze segments |
| **Echo** | calm memory-born enemies | revealing traces, replaying a room's last pulse |

**The rule that makes magic interesting:** every spell has a non-combat use that
solves a room, and every room has at least two solutions (spend a spell, or spend
effort). This means a low-Resonance build is never locked out, only slower.

## 1.3 Items

Items support *choices*, not accumulation. Four kinds:

- **Keys** — categorical access, never consumable.
- **Consumables** — small, situational, cheap enough to actually use.
- **Relics** — one clear trade-off each ("+1 step per enemy turn, −1 max health").
  No relic is strictly better; if one is, it becomes the only relic.
- **Echoes** — lore, and (in Chronicle) spell fuel.

**Progression rule:** required progression may never depend on a random drop. Keys
and thresholds are placed, not rolled.

## 1.4 Memory-as-currency (proposed, Chronicle only)

Casting a spell **spends a codex page**: the entry goes blank in your ledger until you
re-find it in the world. Consequences:

- Lore players hoard knowledge, cast rarely, and play information-rich, power-poor.
- Arcade players cast freely and lose entries they'd never read.
- Spend and re-find is a loop that makes re-exploration meaningful.

Requires: a `ledger` structure with `known | spent` states, and a way to re-find
entries. Opt-out toggle. **Do not ship before a playtest proves it isn't punitive.**

## 1.5 Puzzles

- Every mandatory puzzle has a clearly signposted solution path and a hint that costs
  nothing but time.
- Optional chambers layer timing, rune logic, sound, or spell interaction.
- Advanced puzzle mode adds complexity to **optional** content only. It never gates
  the ending.
- Hints are diegetic (the Bell tells you, and is faintly condescending about it).

---

# Part 2 — The decision model doctrine

## 2.1 What the game actually ships

A **one-ply utility model over a breadth-first distance field**, evaluated on the
device, over the handful of adjacent tiles. In the prototype that is
`prototype/src/edge-model.js`: ~120 lines, no dependencies, sub-millisecond for a
21×15 grid.

```
field = BFS(maze, goal)                  // "how far am I from what I want"
for each adjacent tile + stay:
    score = -field[tile]
          + threatWeight * dist(tile, threat)
          - stayPenalty (if staying)
          + uniform noise in [-n, +n]
pick max; expose top 2 as the telegraph
```

That is the entire intelligence of the game's enemies, and it is enough.

## 2.2 Why this beats an LLM in the core loop

Concrete, not ideological:

| Requirement | Utility model | LLM at runtime |
|---|---|---|
| Cost per decision | ~0 | ~$0.0002–0.01, ×thousands of players |
| Latency | <0.1 ms | 300–2000 ms, variable |
| Determinism (needed for seeds, replays, tests) | exact | none, even at temperature 0 |
| Offline play | yes | no |
| Fairness: can the player be shown the real intent? | yes, by construction | no — narration ≠ actual choice |
| Battery on a mid-range phone | negligible | measurable |
| Unit-testable | yes | not meaningfully |
| Failure mode | a dumb enemy | a confident wrong sentence |

An LLM that decides "the goblin moves left" is a slow, expensive, non-reproducible
random number generator wearing a costume. **The game's fairness guarantee depends on
the AI being inspectable** — an LLM cannot be, so it cannot drive the telegraph.

## 2.3 Where a model legitimately helps (offline, at build time)

Not at runtime. In the content pipeline:

1. **Authoring assist** — suggest variation on a hand-written room description for a
   human to accept or reject. Output is committed as plain data; the game ships no
   model call.
2. **Localization drafts** — first-pass translation for human review. Never
   runtime-translated (tone and contradiction density would collapse).
3. **Dialogue breadth** — pre-generate a *large but finite* pool of authored variants
   for ambient Archivists, all human-curated, all committed as data. The model is a
   typewriter, not a brain.
4. **Playtest triage** — cluster free-text playtest feedback into themes.

Every one of these produces **static assets**. Nothing calls a network at runtime.

## 2.4 What is forbidden, permanently

- Inferring anything about a player (skill, age, susceptibility, spend propensity).
- Any model influencing prices, offers, drop rates, difficulty pressure, or access.
- Anything that requires sending player data off-device.
- Anything without a deterministic rules-only fallback.
- Any dialogue generated at runtime that could state a lore fact the design did not
  approve. (The archive cannot contradict itself *accidentally*; contradictions are
  authored.)

This is enforced in `AGENTS.md` §1.5 and reviewed in `docs/04-MONETIZATION.md`.

## 2.5 Difficulty as legibility, not inflation

The knob is **how much the enemy knows and plans**, never how much health it has:

| Difficulty | Field | Noise | Lookahead | Telegraph |
|---|---|---|---|---|
| Gentle | from player | ±0.9 | none | full path |
| Standard | from player | ±0.35 | 1 ply | top 2 |
| Severe | from predicted position* | ±0.1 | 2 ply | top 1 |

\* predicted position = where the player *will* be if they continue their current
direction. This feels intelligent and is fully deterministic — and because the
telegraph shows the conclusion, the player can see the prediction and break it. That
is the game: **the AI is trying to predict you and telling you its prediction.**

## 2.6 Performance budget

Targets to hold as content grows:

- Distance field rebuild: ≤1 ms for a 41×31 grid on a 2019 mid-range phone.
  *(Rebuild once per enemy turn, not per frame, and share it across all enemies.)*
- Per-enemy scoring: ≤0.02 ms.
- Rendering: ≤8 ms at 60 fps for the maze + fog + telegraphs.
- Total JS heap: < 60 MB.

If a claim is made about these numbers, it must be measured and pasted into the PR.

## 2.7 Open questions

- Should the telegraph show a *predicted* player position (Severe) or is that
  unreadable on a phone at 16 px? Test at real size before committing.
- Does sharing one distance field across enemies make them feel like a hive mind?
  Mitigation: per-enemy noise seeds, no shared threat field.
- Is `threatWeight` needed at all before there are ranged enemies? Currently unused
  by the prototype's behaviour; it is infrastructure for later.
- Can memory-as-currency and the telegraph coexist without overwhelming a 16 px HUD?
  Probably not in Arcade preset.
