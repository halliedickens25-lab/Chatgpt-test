# 03 — CONCEPT

## The pitch

It is 03:00 at KR-77, a local television station with one working transmitter and no
staff. You are the operator. The schedule is already loaded and it is, frankly, bad.
You must keep the station on air until dawn.

The trick is that you must not do it *well*.

## The inversion

Most games with a ratings meter ask you to maximise it. This one asks you to hold it.

- **Below the band** the transmitter loses its audience and goes cold. End of night.
- **Above the band** you have become interesting to something that watches broadcasts.
  Stay above it long enough and it joins the audience. End of night.

So the game's central question is not "how do I grow the audience" but **"how do I stay
forgettable without going dark"**. For the first time in a management game, success and
failure are the same gesture in opposite directions, and the correct play is mediocrity
sustained under pressure.

That framing does two jobs at once. It is a genuinely novel loop, and it is a joke about
attention economics that the game makes by letting you *play* it rather than by telling
you about it. No cutscene, no lecture: you are simply a person whose job is to be
slightly boring on purpose.

## The verbs (there are four, and that is the design)

| Verb | What it does | Why it costs something |
|---|---|---|
| **Switch channel** | changes what is drawing people in | the programme you leave may have been the safe one |
| **Boost signal** | raises picture quality → raises *everyone's* interest | power is finite, and a clean picture on a hit gets you seen |
| **Cut to test pattern** | cleans the signal, clears intrusions, loses up to 45% of the audience | it is also your only defence, and it has a cooldown |
| **Wait** | lets the schedule rotate | the rotation is what kills you |

Every verb pushes the same number up or down. That is deliberate: one dial, four hands on
it, and never enough information about the next ten seconds.

## The night

03:00 → dawn, about **150 seconds**. Each channel runs a three-programme rotation:
a **hit** (overheats the band), a **dud** (starves it), and a **steady** one (holds it).
Programmes last 14 s, 12 s and 30 s, and the three channels start on different points in
that rotation, so **a safe programme is always available somewhere** — but never on the
channel you are currently on for long.

That invariant is not a vibe; it is asserted in `tests/station.test.js`
("a safe programme is always available somewhere in the schedule"). Without it the player
can be placed in an unwinnable position through no fault of their own, which in a
two-minute game is unforgivable.

## The genre shift, done cheaply

The brief asked for Doom-style genre changes inside one game. In a station-management
frame that is almost free, because *changing channel is changing genre*:

| Channel | Genre | Intrusion answer |
|---|---|---|
| **CH 1 — THE LONG RANCH** | western serial | **QUICK DRAW** — one press, 1.1 s window |
| **CH 2 — DEEP FIELD** | nature documentary | **HOLD YOUR NERVE** — one press, 2.6 s window |
| **CH 3 — THE 3 A.M. SLOT** | ads and cartoons | **DOUBLE CONFIRM** — two presses, 2.2 s |

Three different verbs out of one input, and the fiction does the explaining. Later nights
replace channels with stranger registers: a cooking show whose timing windows are recipe
steps, a courtroom where you must object rather than cut, a weather report forecasting
*your* next action.

## Progression: the rig, not a character

There is no character sheet. Progression is the station:

- **Tapes** are content and therefore weapons: a tape you schedule changes *who* is
  watching (it is the equivalent of choosing a weapon for a fight).
- **Filters** are spells: they reshape the picture so a segment likes it more — a warmth
  filter that pleases the devout, an edge filter the insomniacs prefer.
- **Decoders** are skills: passive operator perks — "steady hand" (+30% cut window),
  "night eyes" (see the next programme early), "dead air tolerance" (longer grace before
  the dark).
- **Transmitters** are stats: a bigger plant means more power, which means more danger.

The RPG layer and the management layer are the same system seen from two sides, which is
what makes a station game capable of carrying an RPG's worth of choice.

## Difficulty

Not a slider. Difficulty is **the schedule** and **the thing's patience**:
- Night 1: three channels, forgiving band, intrusions every ~20 s.
- Night 4: a channel that only shows test patterns (safe, and it starves you).
- Night 7: the schedule starts including programmes you did not load.

## What this edition deliberately does *not* do

- No combat, no enemies, no hit points. The audience is the only opponent, and it is not
  hostile — it is just *interested*.
- No day/night cycle management, no base building, no staffing. Four verbs.
- No jump scares. The horror is an administrative consequence.

## Ten more ideas, in order of how much they'd add per week of work

1. **The ad break you didn't schedule.** Every few minutes an advert airs that you did not
   load, addressed to you by name, describing something you did five minutes ago. Pure
   lore delivery, zero mechanics cost, and it makes the intrusion system feel authored.
2. **The previous operator's tapes.** Found in a drawer. Playing one is a *choice with a
   cost*: it holds the audience beautifully and tells you what happened to them.
3. **A ratings report at dawn.** Not a score — a column of numbers with your night ranked
   against the six before it, and a note from management. Scores are forgettable;
   bureaucracy is funny.
4. **The band moves.** After night 3, the safe band narrows whenever the thing is awake, so
   your old muscle memory becomes a liability.
5. **One channel is a phone-in.** Real callers, one line of dialogue each, chosen from a
   pool by the audience model so the calls match who is actually watching. That is the one
   legitimate use of a language model in this edition — at build time, producing a large
   but finite, human-curated pool.
6. **A signal map.** A small oscilloscope showing the *other* frequencies, so the thing has
   a location and you can watch it approach.
7. **Co-op.** Two operators, one set, two halves of the schedule. Local only.
8. **The test pattern is a character.** It has been on air longer than anyone. It is the
   only thing the thing will not approach.
9. **Diegetic tutorial.** Night 1 *is* the tutorial: the Bell-equivalent here is a
   laminated card taped to the desk.
10. **A "let it in" ending.** Deliberately reachable: hold the band above the ceiling for
    a whole night. Not a fail state — an ending, with its own epilogue. Games that let you
    choose the bad ending are the ones people talk about.

## Open questions (honest ones)

- **Is this an arcade game or a management game?** Probably management with arcade
  punctuation. If playtests say "it's admin", cut a meter and shorten the night.
- **Does the band read at a glance?** If a player cannot answer "am I safe right now" in
  under a second, the UI is wrong, not the game.
- **Is the audience too legible?** Showing every segment's target may remove mystery.
  Test a version where only the total is visible.
- **Mobile:** does a 150-second night work in a queue, or does it need to be 60 seconds?
- **Platform:** this concept is much better suited to Steam and touch than to a controller.
  Does that fragment the audience too much, or is it fine for an edition?
