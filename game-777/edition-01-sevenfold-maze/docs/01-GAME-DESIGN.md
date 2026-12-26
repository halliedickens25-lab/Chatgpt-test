# 01 — Game Design

> **Canon note.** The `01ed` concept brief described genre variety as something that
> happens *between levels*. This document promotes it to a **rule** with mechanical
> consequences (stat translation). Where the two disagree, this file is current.

## 1. The Refraction Rule

The Meridian is an archive of memory, and the archive only remembers **one medium at
a time**. When you cross a refraction threshold, the district is re-rendered in a
different genre register. The maze you were crawling may become:

| Register | Verb | Failure looks like | Reads on a phone because |
|---|---|---|---|
| **Crawl** (default) | navigate, corner, commit | being surrounded | one-thumb, tile steps |
| **Pulse** | dodge, read trajectories | being where the hazard is | nothing to aim |
| **Lattice** | deduce, mark | guessing | tap to mark, no dexterity |
| **Duel** | commit to a read | over-committing | three buttons |
| **Slide** | plan momentum | stopping badly | swipe is the input |

The **practice** (a quick movement check) lives in the *same* room. There is no
separate training mode.

### 1.1 The actual innovation: one sheet, many registers

Doom's genre shifts are spectacular but the character resets — it's a different
weapon set in each register. The interesting problem is the opposite: **your build
has to survive translation**.

Every attribute must have a legible meaning in every register, or the reference
system collapses into "numbers that only matter in Crawl". So attributes are defined
by *what they buy you in each register*:

| Attribute | Crawl | Pulse | Lattice | Duel |
|---|---|---|---|---|
| **Might** | guard-break, shove distance | hitbox shrinks 4% | can force-open one mechanism | damage on a correct read |
| **Agility** | extra step before enemy turn | i-frames +80 ms | extra mark token | redo one read per duel |
| **Wits** | reveals a room's exit on entry | shows next spawn arc | one free deduction | sees one of the enemy's two cards |
| **Resonance** | spell capacity | charge shot | reveals a false rune | spell-as-bluff |

**Design test:** pick any build. If there is a register where that build is
strictly worse with no compensating option, the translation is wrong. This is a
*tunable table*, not flavour text — it lives in code as data and gets tested.

The prototype implements the seam with exactly one refraction (Crawl → Pulse → Crawl)
to prove the switch is not a cutscene.

### 1.2 Why refraction is safe to build incrementally

A refraction is a *state machine transition*, not a rebuild. Concretely: one avatar
record, one inventory, one health pool, one scene graph, several update strategies.
That means registers can be added one at a time, behind a feature flag, each with its
own tests. If register #2 doesn't earn its place, delete the module and the game
still ships. This is the whole reason the idea is affordable for one developer.

## 2. The core loop

```
Hub (Vestibule)
  → pick a district + a goal
    → enter a hand-authored maze
      → read the room (telegraphs, hazards, exits)
      → explore / fight / evade
      → [optional] side puzzle, Echo, side room
      → refraction threshold (genre switch)
      → recover the memory-key
    → reach the exit; checkpoint
  → hub: spend earned resources, talk to an Echo, choose the next route
```

Session shape target: **8–14 minutes** per expedition, checkpointed at the hub. A
failed run costs time and information, never progress.

## 3. Two presets, one world

Presets, not campaigns. Every toggle is independently adjustable at any time.

| | **Arcade** | **Chronicle** |
|---|---|---|
| Session | 8–10 min, clear objective | 20–40 min, open goal |
| Story | brief scenes, skippable | full scenes, quest journal |
| Build | compact loadout, 6 skills max | named character, relationships, respec |
| Puzzles | one clear solution | layered rules, optional additions |
| UI | minimal, one screen | full codex, bestiary, comparisons |
| Failure | forgiving, frequent checkpoints | same checkpoints, more to lose in a run |

**Rule:** switching presets mid-game must never invalidate a save. If it can, the
preset system is wrong — content should branch on *capability*, not on preset flags.

## 4. The lore is a mechanic, not a reward

Deep-lore players are usually given collectible text. Here, the codex is
**contradictory by design**: every major event has 2–3 mutually exclusive accounts,
and the game never tells you which is true. Some consequences:

- The "true ending" is not the one with all the facts. It is the one where *you*
  decide what the archive is for.
- NPCs remember versions that conflict with yours, and the game flags the conflict
  instead of resolving it.
- A completion metric for lore players: *"accounts reconciled: 0/7"* — always zero,
  permanently. It is a joke and a thesis at once.

## 5. Ten ideas that make this unlike what's shipping

Ordered by "would actually implement", not by size of fantasy.

**1. Memory as currency (the good one).** Spells are paid for with *forgetting*: cast
a spell and a codex page goes blank until you re-find it in the world. Deep-lore
players hoard knowledge and play a different game (weak, careful, information-rich);
arcade players spend freely and play aggressively. This makes "deep lore" and "deep
mechanics" the *same system* instead of two piles. Opt-out toggle for accessibility.
**Cost: one data structure and one UI state. Value: enormous.**

**2. The telegraph *is* the AI.** Enemy intent is rendered because it is computed
deterministically ([03](03-SYSTEMS-AI.md)). Turns a fairness complaint into an art
direction. Also gives the game a signature look: bristling cyan brackets.

**3. Seeded districts as shareable strings.** `?seed=777-ember` reproduces a layout
exactly. Zero backend, zero cost, and it gives a community something to post:
"beat this seed with a Might build". Free virality from a feature you needed anyway.

**4. Save-scumming is canon.** The Bell notices your reloads. Deaths are "archive
loops"; a district that killed you four times starts commenting on it. Uses local
save data only — no telemetry, no privacy cost. Gives failure a narrative texture
instead of a scold.

**5. Photo mode as archaeology.** A screenshot mode that stamps district, seed, and
currently-equipped rune into the image. Lore communities build wikis from images
faster than from wikis. Cheap: one canvas `toBlob`.

**6. One-handed mode, not "easy mode".** A full input remap that makes the game
completable with three buttons and no simultaneous presses. Accessibility win that
also makes the Steam Deck and a train seat better. Not a difficulty slider pretending
to be inclusion.

**7. Rhythm refractions.** The archive's "pulse" is visible — a metronome bar. Maze
shifts are telegraphed against it. Turns navigation into *planning against a clock*
instead of reacting. Costs one bar and one timing window.

**8. The contradiction ledger.** A codex screen that shows, side by side, each account
of an event and who would have to be lying for it to be true. A puzzle dressed as a
reference page. Deep players screenshot these unprompted.

**9. The shop is a room in the world.** If the game sells anything, the seller is an
NPC with a canonical reason to be there, prices in the local currency, and no timer.
In-world commerce, out-world honesty. Refuses every dark pattern by *fiction*.

**10. Diegetic difficulty.** Higher difficulty is not a menu value; it's a district
you choose to enter, named, with a warning. Losing there is a story, not a settings
mistake.

## 6. What we deliberately do without

- No daily login rewards, streaks, or catch-up mechanics.
- No limited-time offers or countdowns (they lie even when the timer is real).
- No energy or lives purchased with money.
- No loot boxes, keys, or paid random rewards — for anyone, at any price.
- No social pressure loops (gifting, leaderboards that require spending).
- No pay-to-skip. The path *is* the product.

## 7. Open questions

- **How many registers before it reads as a minigame collection?** Current guess:
  three shipped, one teased. Test with 10 players after #2.
- **Should the second refraction be the Lattice (thinking) or Pulse (reflexes)?**
  Argues for Lattice: it's a sharper contrast to Crawl and cheaper to build well.
- **Does memory-as-currency feel punitive on a first playthrough?** Gate it behind
  Chronicle preset until proven.
- **Is a hub-based structure wrong for mobile?** Mobile players may want
  one-thumb-one-district sessions with no hub traversal. Test.
- **Death cost:** restart the district, or restart the room with a penalty? Current
  prototype restarts the whole district; that may be too harsh at 12-minute sessions.
