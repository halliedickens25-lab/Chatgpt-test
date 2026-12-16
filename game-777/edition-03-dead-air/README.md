# DEAD AIR — edition 03

A night-shift broadcast operator game. **Popularity is lethal.**

You are the operator of KR-77, a local TV station with one working transmitter and no
staff. You have 03:00 to dawn. Keep the audience inside a narrow band: too few viewers and
the transmitter goes cold, too many and something watching the broadcasts notices you.

This directory is self-contained. Everything this project needs — concept, lore, systems,
rules, tests, policy, guardrails, progress — lives here.

**Status: playable vertical slice.** 27 tests, zero dependencies, no build step.

---

## Play it

```bash
cd edition-03-dead-air
npm start          # http://localhost:7777
npm test           # 27 tests
```

**1 / 2 / 3** switch channel · **hold B or ↑** to boost the signal · **space** cut to test
pattern · **R** restart. On touch, use the buttons under the set.

Keep the VIEWERS meter inside the shaded band. Watch the SEEN meter — that is how locatable
you have become.

## The three things worth knowing

**1. The band is the whole game.** Every verb moves one number. Switching channel changes
what is drawing people in; boosting raises everyone's interest; cutting to test pattern
scares them off while fixing the picture. There is nothing to win — only a needle to keep
where it belongs.

**2. Signal is a trap that looks like a resource.** A clean picture pulls a bigger audience,
so a perfect signal on a hit programme gets you seen; a dying signal starves everyone. The
correct value is middling and moving. See `SYSTEMS.md` §1.2.

**3. Every channel is a different genre, and answers intrusions differently.** The western
wants a quick draw (1.1 s), the nature documentary wants you to hold your nerve (2.6 s), the
3 a.m. slot wants a double confirm (two presses in 2.2 s). One system, three verbs, and the
fiction explains it because you are simply changing channel.

## Layout

```
README.md            this file
CONCEPT.md           the concept: the inversion, verbs, schedule, ideas, open questions
LORE.md              KR-77, the previous operator, what watches, the ads, endings
SYSTEMS.md           audience model maths, signal gate, band/heat, balance invariants
POLICY.md            money and AI rules for this game
AGENTS.md            guardrails for anyone (or anything) editing this code
SUB_AGENT_TASKS.md   the delegation register
PROGRESS.md          living status: done, doing, next, blockers
CHAT-LOG.md          decision history from the sessions that built this
prototype/index.html the set, the buttons
prototype/serve.js   zero-dependency dev server
prototype/src/       programs, audience, station, art, main, rng
tests/               27 tests, including the balance invariants
```

## What is deliberately missing

No story beyond a ticker line, no rig upgrades, no nights 2–7, no audio, no save. The slice
exists to answer one question: **is holding a number inside a band tense, or is it admin?**
Ten players answer that; if the answer is "admin", the fix is fewer meters and a shorter
night, not more features.

## Open questions

- Is the band readable in two and a half minutes, or does it need a tutorial night?
- Does the player feel authorship over the schedule, or only reaction to it?
- Should the thing in the static be an instant loss, or a persistent nuisance?
- Is one night the right unit, or a seven-night campaign with a rig?

## Licence

All rights reserved — unreleased commercial work. See `../LICENSE`.
