# 03 — SYSTEMS

## 1. The audience model

Five viewer segments plus one that is not a viewer. Each segment is a utility function
over the programme currently airing, evaluated every frame:

```
affinity  = Σ (segment.pref[tag] × program.tags[tag])
signalTerm = segment.signalBias × (signalNorm − 0.5) × 2
utility   = affinity + signalTerm + segment.bias
want      = 1 / (1 + exp(−1.7 × utility))        // logistic, 0..1
target    = clamp(want × program.draw × gate, 0, 1)
adoption += (target − adoption) × rate × dt      // inertia, ~0.55/s
viewers   = Σ (segment.share × adoption)
```

`adoption` is the only dynamic state, and its inertia is what makes the game playable:
the audience does not teleport when you change channel, it *drifts*, which is why the
player must read the schedule ahead of the meter.

### 1.1 Two knobs, deliberately separated

`tags` decide **who** is watching and how the picture quality affects them. `draw` decides
**how many** people a programme pulls at its best. This separation was not obvious, and it
was the single most important balance decision in the prototype:

> The first implementation derived the audience level purely from tags. It failed: a
> programme that delighted the calm-loving segments was disliked by the loud-loving ones by
> almost exactly the same amount, so **the aggregate cancelled to the same number every
> time** (0.74–0.86 for every programme on every channel). The dial did nothing, and
> sitting on one channel won the night.

Level and composition are different questions and need different numbers. Tags alone can
never author a schedule.

### 1.2 Signal is a gate, not a bonus

```
gate = signalNorm ^ 1.5      (applied to all real viewers; never to the hidden one)
```

Without a gate, a *dying* transmitter becomes a **safe** state: every segment converges on
a middling number and the night passes by itself. Gating fixes the economy — no picture
means no audience — and, crucially, it makes the player *need* to spend power, which is
what makes spending power dangerous.

The resulting curve is the whole game:

| Signal | Steady programme | Hit programme |
|---|---|---|
| 35% | starves (0.06) | barely survives (0.14) |
| 60% | safe (0.15) | safe (0.35) |
| 85% | safe (0.28) | **lethal** (0.64) |
| 100% | safe (0.37) | **lethal** (0.91) |

A middle signal is survivable on any programme. A perfect signal is survivable *only* on a
steady one. So the skill is not maximising a resource; it is holding a value in a middle
range while the schedule pulls it in both directions.

### 1.3 The band

`BAND = { low: 0.13, high: 0.44 }`, about the middle 30% of the possible audience.

Both edges are lethal on a timer, and the symmetry is the design:

- `viewers < low` for **9 s** → **DARK** (the transmitter goes cold)
- `heat ≥ 0.6` for **5 s** → **NOTICED** (it joins the audience)

`heat` is not popularity itself, it is *how locatable you are*:

```
over      = max(0, viewers − high) / (1 − high)
heat → lerp toward  min(1, over × 1.3 + otherAdoption × 0.9)     at ~0.9/s
```

So heat comes from two sources: being too popular, and letting the picture rot (the static
feeds the hidden segment). Both are consequences of choices you made thirty seconds ago,
which is the correct amount of delay for a game this short.

### Why the hidden segment is not "gated"

It is the one entity that *benefits* from a bad signal, so `signalGate` is skipped for it.
That asymmetry is what keeps the two failure modes from collapsing into one: you cannot fix
"too hot" and "too noisy" with the same action.

## 2. Intrusions

An intrusion is a static event that resolves into a shape over a window. You answer it with
**CUT**, which is also your signal fix and your audience-abatement tool. One verb, three
jobs — that overlap is the design.

| Channel | Genre | Window | Presses | Verb |
|---|---|---|---|---|
| CH 1 | western | 1.1 s | 1 | QUICK DRAW |
| CH 2 | nature doc | 2.6 s | 1 | HOLD YOUR NERVE |
| CH 3 | ads | 2.2 s | 2 | DOUBLE CONFIRM |

Missing one: audience ×0.7, signal −18, the hidden segment grows, and a failure is counted.
Three failures end the night. Resolving one halves heat and restores signal, so a
competent operator can use intrusions as a *reset* — which is a legitimate, slightly
perverse strategy that the tests allow and the design enjoys.

## 3. Balance invariants (asserted, not assumed)

These live in `tests/station.test.js` and `tests/audience.test.js` and exist so that a
future edit to the schedule cannot quietly break the game:

1. **A safe programme is always available somewhere** (sampled every second across the
   whole night). Otherwise the player can be given an unwinnable position.
2. **Every channel has a wide spread of programme levels** (max − min > 0.3), so sitting on
   one channel cannot be a winning strategy.
3. **No channel is survivable by parking on it** — verified by simulation, per channel.
4. **A competent operator survives to dawn**, across six seeds. A scripted autopilot is the
   reference player; if it cannot win, the game is unwinnable.
5. **An unpiloted station does not survive.**
6. **Boosting a hit programme gets you noticed**, and **a dying transmitter starves the
   audience** — the two failure edges, one test each.

Invariant 4 is the most valuable thing in the repository. It is a *design* test, not a unit
test: it fails when the numbers stop adding up to a playable game.

## 4. The rig (the RPG layer, when it exists)

| Station part | RPG equivalent | Mechanical role |
|---|---|---|
| **Tapes** | weapons | choose *which* audience a night is built around |
| **Filters** | spells | reshape the picture so one segment likes it more |
| **Decoders** | skills | operator perks: wider cut window, earlier schedule preview |
| **Transmitters** | stats | more power → more danger; the stat that raises your ceiling and your risk |

Because filters change *who* is watching rather than *how many*, they are the natural place
for the edition's combinatorial depth: a warmth filter plus a western tape plus an
insomniac-heavy band is a different night from the same three parts arranged differently.

## 5. Why no language model at runtime

The audience is the only intelligence in this game, so the argument is unusually direct:

- The player must be able to *read* the audience. An LLM's stated reasoning is not its
  actual computation, so a segment's behaviour could not be honestly displayed.
- Decisions happen every frame for six agents; a network call per decision is absurd.
- The night must replay identically from a seed, or none of the balance invariants above
  can be tested.
- The game must work offline, on a phone, on battery.

Where a model legitimately helps: **at build time**, generating a large but finite pool of
authored ads, caller lines, and tape labels for a human to accept or reject. Everything
ships as static text. Nothing calls a network.

## 6. Performance

Current slice, measured informally on a desktop browser: a 150-second night runs at 60 fps
with six segments, three channels, and up to ~500 static dots per frame. The heavy path is
`noise()` in `art.js` (presentation only, and the first thing to optimise if a mid-range
phone struggles). Logic is negligible: six logistic evaluations per frame.

## 7. Open questions

- **Is `heat` legible enough?** It is currently a derived quantity with no in-fiction unit.
  Maybe it should be labelled as a *frequency* — "your signal is being located".
- **Should intrusions be winnable by switching channel** rather than only by cutting? It
  would make the dial more powerful and the cut less mandatory; risks making the game
  easier without making it better.
- **How many segments is too many?** Six is already a lot to display on a phone. Five might
  be the ceiling, with the hidden one folded into the heat meter.
- **Does the band need to be visible,** or should the player infer it from the audience's
  behaviour? Hidden bands are elegant and unteachable; visible bands are honest and
  crunchy. Currently visible.
- **Is 150 seconds right?** Long enough to have an arc, short enough to retry. But a night
  with no mid-point beat may feel flat by minute two.

## 8. The band moves (2026-12-16)

The safe band is not a constant. It is `bandAt(progress)`:

| time | low | high |
| --- | --- | --- |
| 03:00 | 0.13 | 0.44 |
| 06:00 | 0.20 | 0.44 |

The floor rises: as the licence review approaches, the audience the station *needs* grows,
while the audience that gets it *noticed* does not move. Sitting in the middle of the dial —
the obvious strategy under a fixed band — stops working, because the middle migrates.

Two supporting changes were required, and both were found by measurement rather than guessed:

- **Power regen climbs toward dawn** (`POWER_REGEN_DAWN`). A rising floor asks the operator to
  push the number up late; a flat power budget could not fund that, so the endgame was
  unwinnable at any ramp above 0.16. The fiction and the mechanic agree: the network gives you
  the means to be louder exactly when being louder is dangerous.
- **Starvation grace grows slightly toward dawn** (×1.6 by 06:00). Without it, the twelve-second
  starve segment in the schedule collides with a rising floor and kills an accurate player,
  which is the one unforgivable balance failure: skill punished.

Measured, 48 nights per pilot, 2026-12-16:

| pilot | before | after |
| --- | --- | --- |
| sharp | 100% | 100% |
| human | 100% | 96% (loses to dark) |
| sloppy | 44% | 38% (loses on air) |

Above 0.22 the ramp becomes a wall rather than a knife edge: sharp falls to 81% and the game
punishes precision. 0.20 is the highest floor that stays fair. The remaining tension problem is
recorded in `PROGRESS.md` as an open rough edge, not hidden.


## 9. The night is a staircase (2026-12-16, later the same night)

The band was fixed twice and the tension still would not come. The reason was structural: both
edges of the band were **instantly lethal on a timer**, so every night was a binary outcome. An
operator either never touched an edge and survived, or touched one and died. Measured across ten
band settings and five scrutiny settings, the sweep swapped 100% survival for roughly 0% across a
single step of 0.02. There was no setting in between to tune into, because the game had no shape
in between.

### What replaced it

- **Warnings.** Being noticed, or going dark, no longer ends the night. It costs signal (−25 for
  being noticed, +20 for dead air), resets the offending timer, and issues a warning. Three
  warnings and the station is gone. `WARNING_LIMIT = 3`.
- **Warnings compound.** Each one adds `WATCH_AFTER_WARNING = 0.25` to the heat floor, scaled by
  the station's actual audience. After two warnings the usable part of the band is narrow enough
  that the endgame has to be played rather than parked.
- **Scrutiny.** `SCRUTINY_DAWN = 1.05`. Late in the night the *top* of the dial is itself
  suspicious: heat accrues from how close you live to the ceiling, not only from crossing it. The
  practical working ceiling drops to roughly 85% of the band top, so the night is a squeeze
  between a rising floor and a lowerable ceiling rather than a climb.
- **Rest tightens.** `REST_TIGHTEN = 0.45`. Only `rest` programmes shorten (30 s at 03:00 → about
  17 s by 06:00). The safe programme is what an operator lives on; taking it away is what asks for
  a decision late at night. Starvation and hit programmes are deliberately untouched — see below.

### Dead ends, measured, do not repeat

- **Compressing the whole schedule made the night easier** (human 96% → 100%). It shortens the
  starvation segment as well as the rest segment, and starvation is the lethal edge of this game.
  Any lever that shrinks dead-air exposure buys survival.
- **Scrutiny is another wall above a limit.** The floor itself becomes unsurvivable: at
  `DEAD_AIR_SCRUTINY` above about 1.10 the pilot cannot sit anywhere legal near dawn. The cliff is
  inherent to a two-sided band with a hard feasibility region; the answer is to sit at the top of
  the plateau, not to keep pushing.
- **Heat must need an audience.** `watched` was first applied flat, and a station that had twice
  gone dark was then killed for being too popular while its viewers sat at 0.06. Heat is attention;
  it now scales with `viewers / band.high`.

### The instruments have to agree with each other

The test suite had its own autopilot and the sweep had another. When the sweep said the
550 ms operator survived 98% of nights, the test watched the same game lose four seeds in six. The
disagreement was the instrument: the test's operator never managed power and never read the
schedule. There is now one pilot, `prototype/src/pilot.js`, flown by both. Competence is
parameters (`reaction`, `noise`, `fumble`), not a second implementation.

Related: the sweep used to retune constants by rewriting `station.js` with a regex. That produced
two silent no-ops and one full set of results that were simply wrong — five configurations ran
identical code and reported identical numbers. `station.js` now reads an optional environment
variable for each tunable (`DEAD_AIR_SCRUTINY`, `DEAD_AIR_WATCH`, `DEAD_AIR_REST`,
`DEAD_AIR_DAWN_LOW`) and falls back to the shipped value under `tune()`. The sweep never edits
source again.

### The shipped point, and the frontier

48 nights per pilot, deterministic:

| pilot | survival | loses to |
| --- | --- | --- |
| sharp, 200 ms | 100% | — |
| human, 550 ms / 5% noise / 6% fumble | 98% | noticed 1 |
| sloppy, 1000 ms / 11% noise / 30% fumble | 10% | on_air 36, noticed 7 |

The frontier, so the next session does not have to rediscover it (`DEAD_AIR_SCRUTINY`):

| scrutiny | sharp | human | sloppy |
| --- | --- | --- | --- |
| 1.05 (shipped) | 100% | 98% | 10% |
| 1.06 | 98% | 98% | 13% |
| 1.08 | 94% | 75% | 19% |
| 1.10 | 92% | 69% | 4% |
| 1.15 | 71% | 52% | 6% |

### What is still not solved

The ladder is ordered and the game is fair — a precise operator still survives every measured
night — but the **dial no longer binds for the 550 ms operator**. Going from 98% to a tense 70–80%
costs the sharp pilot its perfect record (1.08: sharp 94%). That trade is not worth taking, because
the sharp pilot's losses are its own heuristic aim, not the rules: the honest fix is a pilot that
models power, not a harsher night. The next real lever for a human hand is **intrusion cadence**:
missed intrusions are already the largest single cause of sloppy deaths (`on_air 36`), and they are
also what a lag-limited player can genuinely fail under pressure.


## 10. Survival is the floor, the grade is the score (2026-12-16, end of night)

The last thing tried for tension was the one named at the end of section 9: **intrusion cadence**.
The clock now tightens toward dawn (`INTRUSION_DAWN = 0.35` — worst-case gap between static events
falls from about 20 s to about 13 s), with windows deliberately unchanged so a slow hand is never
asked for a faster reaction than it was given, and presses deliberately bypassing the cut cooldown
so a tight schedule is pressure rather than an impossible input.

Measured: it changed almost nothing. Sharp 100% → 100%, human 98% → 94% → 98% → 96% across settings
from 0 to 0.65. The reason is a rule worth keeping in mind: **resolving an intrusion halves heat**.
More intrusions means more answered intrusions, and answered intrusions cool the station, so a
tighter cadence pays for itself against scrutiny. The lever is real for texture — the night does
feel busier toward dawn — and it is not a difficulty lever. It ships at 0.35 for the texture.

### So the score moved instead

Survival saturates by design now: a careful hand and a lagging hand both finish most nights, which
is what fairness looks like. A game whose only outcome is survive/die therefore has no skill signal
left, and the honest place to put one is a grade.

Every night now records how much slipped — warnings, and missed static — and grades it:

| grade | rule | line on the dawn screen |
| --- | --- | --- |
| S | nothing slipped | A clean broadcast. Nothing slipped, nobody looked. |
| A | one slip | One wobble, covered in time. |
| B | two slips | The picture held. Mostly. |
| C | three slips | You were on air. That was about it. |
| D | four or more, still on air at dawn | Dawn, by luck rather than by hand. |
| F | the night took the station | — |

Measured across 48 nights per pilot: **sharp S:22 A:12 B:14 · human S:13 A:22 B:11 C:1 F:1 ·
sloppy A:1 C:4 D:1 F:42.** The ladder is ordered, and it is ordered by something survival could
not see.

A geometry-based grade was tried first — hold the number near the middle of the window, score the
distance from the edges — and abandoned: a pilot that aims low on purpose, which is the correct
strategy once the top of the dial is watched, scores badly on any "distance from the centre"
measure. Sharp and human both landed in the same two buckets. The grade counts events.

### Where this leaves the balance

- The band, the staircase, scrutiny and the schedule are set where fairness holds: 100% / 98% / 13%.
- Tension for a lag-limited hand is not available from the rules without making the night unfair,
  and that is measured rather than assumed (sections 9 and 10).
- The player-facing goal is now unambiguous: a clean night. "You survived" is the floor; "nothing
  slipped" is the score, and the dawn screen says which one you got.
