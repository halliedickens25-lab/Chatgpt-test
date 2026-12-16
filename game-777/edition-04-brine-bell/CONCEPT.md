# BRINE BELL — Concept (1 Page)

*Scoped to edition 04 only.*

## One sentence

A pixel-art maze RPG where you descend a drowning salt mine with one thumb, moving across dry salt to outpace a blind Dredger and gambling on loud brine shortcuts that make it lunge twice as far.

## Core miniature (Session 1 — built)

- **One room:** 9×9 flooded salt chamber with limestone pillars, a brass sluice pin, and a locked north sluice gate.
- **One verb:** `STEP` (N / E / S / W). Bumping walls or the locked gate rejects cleanly without spending a turn.
- **One enemy:** The blind **Dredger**. It listens along the dominant axis and slides orthogonally if blocked—it cannot pathfind, so pillars snag it.
- **Acoustic rule:** Dry salt adds `+1 echo` (Dredger steps 1 tile every second dry move). Shallow brine triggers an immediate **2-tile lunge** and resets echo.
- **One failure:** Caught by the Dredger. Instant 1-tap retry.

## Palette (flat pixel art, zero fake depth)

Deep void `#0e1b24`, wet slate `#2b4152`, dry salt `#dcd5c1`, shallow brine `#2d6c92`, foam `#f4f1e6`, brass `#e3a83b`, rust `#c84336`. High luminance contrast for bright phone screens; shape separates every tile type.

## Planned spine (not yet built)

1. **Maze rule (Session 2 — built):** Soaked boots trail brine onto the next dry salt tile (damp print + immediate 1-step Dredger pull), and prior runs leave persistent chalk marks and a death cairn (*the maze remembers*).
2. **First five named edge-decision nodes (Sessions 2–3):** Deterministic, finite, one-sentence rules shipped before adding content:
   - *The Hollow Answer* **(built)** — Dry boots + `echo === 0` + dry salt step onto the Dredger's blind flank (horn turned away) → blind lunge past, `echo` stays `0`, drops a Salt-Tooth.
   - *Twice-Rung* **(built)** — Dry boots + old chalk mark + `echo` hits `2` → echo throws to farthest walkable old chalk mark, pulling the Dredger toward your past route.
   - *Salt-Drunk* **(built)** — Back-to-back brine splash with open tile ahead → bonus 1-tile slide forward while Dredger lunges at splash origin.
   - *The Sluice Bargain* **(built)** — Pull sluice pin with wet boots → wet latch stuns the Dredger for the turn, dries boots, resets `echo` to `0`.
   - *The Toll of the Dry Boot* **(built)** — Pull sluice pin dry-booted with `>= 2` unbanked Salt → spends `ceil(salt / 2)` as toll, grants `2` silent dry steps (`echo = 0`, Dredger waits).
3. **Dual path (later):** Pure arcade descent (ignore tablets, 3-minute bursts) or deep RPG delve (6 verbs unlocked via relics, endlessly re-edged). Neither punishes the other.
4. **Genre shifts (last 20%):** Driven by *who tells the floor* (a new narrator changes rules, camera, and verbs—diegetic, not a level select).
5. **Monetization (honest):** Free complete web demo; $9.99–$14.99 base; optional $4.99 cosmetic brass-bell/palette pack; one later $6.99 expansion. Zero currencies, timers, or paid hints; 100% completable free.
