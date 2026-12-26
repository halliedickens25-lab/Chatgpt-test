# 05 — Tech & platforms

Target: **web (demo), Steam (desktop), Android + iOS (later)**. One codebase
philosophy, two implementation stages.

---

## 1. The decision

**Stage 1 — now: dependency-free web prototype** (vanilla ES modules + Canvas 2D,
already in `prototype/`).

**Stage 2 — at M5: port to Godot 4** for the shipping build.

Why this order, and why not one engine from day one:

| Criterion | Web prototype now | Godot 4 now |
|---|---|---|
| Time to first playable | hours | days |
| Time to *feedback from a stranger* | send a URL | send an .exe |
| Mobile testing | any phone browser, instantly | build, sign, install |
| Steam ship path | needs Electron/Tauri wrapper (heavy, janky) | native |
| Mobile ship path | webview; poor store fit | native, proper |
| Controller support | extra work | built in |
| Long-term maintainability for a solo dev | fine for a prototype, wrong for a game | right |

The prototype's job is **not** to become the game. Its job is to answer three
questions cheaply:

1. Is the refraction seam fun, or a gimmick? *(playtest the slice)*
2. Can a stranger finish it in under six minutes? *(watch them, don't ask)*
3. Does the telegraph make combat feel fair? *(A/B two enemy builds)*

If the answer to (1) is no, the correct outcome is to delete `prototype/` and start
the design over — which costs a week, not a year. That is the entire value of this
architecture, and it is worth the cost of porting.

### What would change this decision

- If the prototype grows past ~2,500 lines of game logic → port earlier, the porting
  cost starts compounding.
- If web build performance on a mid-range Android is under 45 fps → Godot's native
  export is not optional, and the browser demo becomes a reduced "District I only".
- If Godot 4's web export (WASM) proves acceptable for the demo, we could ship the
  demo from Godot too and delete the JS prototype after M4. **Judge this by
  measurement at M4, not now.**

## 2. Godot 4 specifics (for M5)

- **Version pinning:** pin the exact minor version in `project.godot` and in CI. Godot
  minor upgrades break exports more often than they fix things; upgrade deliberately.
- **Scene structure:** one scene per *register* (`Crawl.gd`, `Pulse.gd`, ...) behind a
  common `Register` interface with `enter()/update(dt)/exit()`. The refraction is a
  scene swap that keeps the `AvatarState` resource alive. **The avatar resource must
  never be owned by a register scene** — that is the one architectural rule that makes
  the whole idea work.
- **Data, not code:** rooms, items, echoes, and the attribute-translation table are
  `Resource` files or JSON in `data/`. A designer (or an agent) must be able to add a
  room without touching a `.gd` file.
- **Determinism:** reimplement the same mulberry32 PRNG. Seeds must produce identical
  layouts across JS and Godot so that a seed shared from the web demo works in the
  full game. Test this with a golden-file comparison before shipping M5.
- **Web export caveats:** no threads (or `SharedArrayBuffer` headers required), large
  first-load payload, and iOS Safari memory limits. Keep the demo under ~30 MB.
- **Steam:** Windows + Linux (Steam Deck via Proton is the realistic path, native
  Linux build optional). One depot. Steamworks SDK for achievements + cloud saves only
  — no workshop, no microtransactions API.
- **Mobile:** Android first. iOS needs a Mac and $99/yr; defer until the game has
  demonstrated demand on desktop. Godot's mobile export is good but touch UI is a real
  design cost, not a build flag.

## 3. Cross-cutting engineering rules

1. **Save format is versioned from day one.** `{ "version": 1, "data": ... }` plus a
   migration function per version. A save from the web demo should, where feasible,
   import into the Godot build (export/import via a short code — no account, no server).
2. **Input is abstracted.** A single `getIntent()` returning `{dx, dy, dash, cast}`
   feeds keyboard, gamepad, touch swipe, virtual stick, and one-handed mode. Every
   register reads intents, never raw keys. This is what makes the one-handed mode and
   the Steam Deck "free".
3. **No network calls at runtime.** Not for telemetry, not for saves, not for
   "AI features". This is a product promise (offline play) and a privacy position;
   it is also what keeps the game installable on a locked-down school laptop.
4. **Nothing that requires a server to run.** A shut-down studio must not brick a game
   people paid for.
5. **Performance budget** ([03](03-SYSTEMS-AI.md) §2.6) is a merge gate, not an
   aspiration.

## 4. Accessibility is a platform feature

Non-negotiable, and cheaper now than later:

- Full keyboard-only play; no timers that cannot be extended.
- Remappable everything; one-handed mode.
- Text scale up to 2×, with contrast ≥4.5:1 on all lore text.
- Reduced-motion mode that removes screen shake and the pulse's screen flash.
- Colour-blind-safe telegraphs: brackets are a *shape*, not only cyan.
- No audio-only information. Ever.

## 5. Tooling

- **Git** with one branch per work package (`task/<slug>`); `main` is the trunk.
- **CI** runs `node --check` + `npm test` + a determinism guard on every push.
- **No bundler, no framework, no npm dependencies** in the prototype. This is a
  feature: a contributor can read the whole game in an afternoon, and the project
  cannot rot from dependency churn. Revisit only for the Godot build, where addons are
  vetted individually.
- **Playtest capture:** screen recording + a stopwatch + the three questions in
  [07](07-PROJECT-MANAGEMENT.md) §6. Never ask "did you like it".

## 6. Open questions

- Does a 21×15 maze read on a 5-inch screen with a thumb over it? (Measure with the
  prototype on a real phone before adding content.)
- Is Canvas 2D fast enough for fog + 26 orbs + telegraphs at 60 fps on a 2019 mid-range
  Android? (Current assumption: yes, but unmeasured — measure at M4.)
- Steam Deck verification: worth pursuing formally, or just "works"?
- Do we need a native desktop wrapper for the demo, or is a browser link strictly
  better for sharing? *(Leaning: browser link only, until M4.)*
