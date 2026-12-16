# 00 — Vision

## The pitch, in one breath

A pixel-art maze RPG about an archive that can only remember one kind of game at a
time. Play it as a ten-minute arcade crawl, or open the deep layer for builds,
quests, spell-interactions, and lore that argues with itself. The whole story and
the true ending are earned through play and cost nothing.

## Who this is for

Two audiences that most games make you choose between:

1. **The commute player.** 8-minute sessions, one thumb, wants a readable room, a
   clear objective, a satisfying exit. Will never open the codex. Must never feel
   punished for that.
2. **The lore player.** Wants to take notes. Reads item descriptions. Notices that
   two NPCs describe the same event differently and wants the game to *not*
   resolve it. Will replay to see a different framing of the ending.

The design bet is that these are the same person on different days. So the depth is
*additive*, never *gating*: the deep layer adds meaning to rooms you already cleared
rather than unlocking the ability to clear them.

## Five pillars

1. **Easy to enter, rich by choice.** The first room teaches movement, a key, a
   door, an enemy. Everything else is opt-in and signposted, never homework.
2. **Every move is a decision.** Tile-based movement keeps maze-reading, timing,
   spells, and positioning legible on a phone and on a Steam Deck. Grid movement is
   also the cheapest way to make a small room feel tactical.
3. **The AI shows its hand.** Enemies are driven by a tiny decision model whose
   ranked candidates are drawn on screen. What you see is what it will do. Fairness
   is a rendering choice, not a promise ([03](03-SYSTEMS-AI.md)).
4. **Small handmade spaces, remixed.** Author one excellent room before generating a
   thousand mediocre ones. Generation serves authoring, never replaces it.
5. **Respect the player, structurally.** No deception, no paid progress, no
   attention traps. This is enforced in code review and in the money doc
   ([04](04-MONETIZATION.md)), not in a marketing line.

## The three bets

| Bet | Why it might be right | How we find out cheaply |
|---|---|---|
| Cross-genre "refraction" is a hook, not a gimmick | Genre-mixing is proven (Doom: The Dark Ages, Inscryption, Doki Doki); **carrying one build across registers** is rare | M1 slice ships one refraction. If playtesters describe it as "a jarring switch" rather than "the same guy in a new medium", kill it |
| Showing the AI's intent is more fun than hiding it | Removes "that felt unfair" — the #1 complaint in action roguelikes — and turns every enemy into a readable puzzle | Compare two enemy builds (telegraphed vs not) on 10 players; measure deaths-per-encounter and "unfair" reports |
| Optional depth can outcompete mandatory depth | Hollow Knight, Outer Wilds, Tunic: players evangelise games that let them feel clever, not games that made them grind | Track codex-open rate vs completion rate. If deep players finish at the same rate as arcade players, depth is working |

## What success looks like (in order)

1. A stranger finishes the M1 slice in under six minutes and can explain the
   refraction to someone else. *(This is the only thing that matters this quarter.)*
2. Ten playtesters: zero report "I didn't know what to do"; at least three replay
   voluntarily to try a different route.
3. First public build (browser demo + Steam page) earns 3,000 wishlists in 90 days
   — the threshold where a launch can plausibly pay for itself
   ([08](08-MARKET-RESEARCH.md)).
4. The game makes money from people who like it, at a rate that doesn't depend on a
   small number of heavy spenders.

## Non-goals

- **Not a content treadmill.** No live-service cadence, no battle pass, no seasonal
  FOMO. A finished game plus one expansion.
- **Not a roguelike with 10,000 rooms.** No procedural sprawl. Seeded layouts exist
  for replay and sharing, not for volume.
- **Not an AI showcase.** Models are optional garnish, never the meal
  ([03](03-SYSTEMS-AI.md) §4).
- **Not a mobile-first F2P economy.** Mobile ships as a paid or demo-first app; the
  browser demo is the free on-ramp.
- **Not a studio.** One developer plus agents and contractors. Every system must be
  maintainable by one person next year.

## Anti-goals for tone

The lore is melancholy, not cruel. The archive is a place that tried to save people
and failed in an orderly way. No gore, no cruelty-as-content, no irony about the
player's feelings. If a line reads as "the game is making fun of you", cut it.

## Open questions

- Is the framing device (an archive that remembers in media) strong enough to
  justify the genre switches to a player who never reads a line of lore?
- Does the arcade preset need its own ending beat, or does shared-canon serve both
  audiences?
- How many refraction registers are legible before the game feels like a minigame
  collection? Current guess: three.
