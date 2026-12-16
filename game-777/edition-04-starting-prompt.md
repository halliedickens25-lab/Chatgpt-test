# Starting prompt — Edition 04

> **Scope:** this file is a brief for **edition 04 and nothing else**. It does not govern
> editions 01, 02 or 03, and it must not be turned into a shared document. Copy it into the
> new edition's folder once that folder exists, then delete this file.

---

You are starting **edition 04** of a game project. Read this whole brief before you touch
anything. It is long because the expensive mistakes are all in the first hour.

## 0. What you are inheriting

**Google Drive.** The folder is `game 777` (id `1r9STHNs2tE2K2lsKhPtvIR8pY150RLw8`). It holds
one folder per edition. Create `edition-04-<codename>` alongside the others — a working title
you invent, not a description.

**What already exists, and the rule about it.**

| Edition | State | Your relationship to it |
| --- | --- | --- |
| 01 Sevenfold Maze | complete, 24 tests | **Do not touch.** Do not reuse. |
| 02 | reserved, empty on purpose | **Do not fill it.** |
| 03 DEAD AIR | playable, 27 tests, autonomous loop running | **Do not touch.** Read it for method. |

Editions are **separate games**. No shared lore, characters, mechanics, naming conventions,
art, code, or systems. Reading an old edition to learn *how* something was done (how the tests
are shaped, how the balance sweep works) is encouraged. Copying its *content* is not.

That rule has a second half, and it is the one that keeps getting broken: **never write a
document that governs more than one edition.** No root README, no shared policy file, no
cross-edition conventions doc, no test runner for everybody. Everything you write lives inside
`game-777/edition-04-<codename>/`. The single exception is `.github/workflows/`, which GitHub
only reads at the repository root — keep any workflow there scoped to your edition by
`working-directory`, and say so in a comment.

## 1. GitHub, explained

**The repository is `halliedickens25-lab/Chatgpt-test`.** The game lives at `game-777/` inside
it. You will not be creating a new repository: the credential available to an agent session is
a GitHub App installation token with no repository-creation rights, and `POST /user/repos`
returns 403. Do not spend ten minutes rediscovering that.

**Branches.** An agent session may push only to the branch it was given. Everything else goes
through a pull request. When you make a change worth keeping:

```bash
git add -A
git commit -F message.txt          # never inline a message containing backticks
git push origin <the branch you were given>
gh pr create --base main --head <that branch> --title "..." --body-file -   # if none is open
```

**Why scheduled workflows need a merge.** GitHub runs `schedule:` triggers **only on the
default branch**. A workflow sitting on a side branch is inert — it will never fire, and there
is no error message to tell you that. So anything autonomous you build needs one merge to
become real. Say this plainly to the author rather than implying it is already running.

**What a workflow looks like here.** Root file, explicit `working-directory`, no assumptions
about other editions:

```yaml
name: Edition 04 — something
on:
  schedule: [{ cron: '0 */3 * * *' }]
  workflow_dispatch:
permissions:
  contents: write
defaults:
  run:
    working-directory: game-777/edition-04-<codename>
jobs:
  run:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '22' }
      - run: npm test
```

**Do not** build a notification system. No issues, no emails, no failing build over game
balance. The author has said explicitly that they do not want to be contacted. Write results to
a file and stop.

## 2. Supabase, explained — and what it should become

There is a Supabase connector with two projects on the account:

- `Minime` (`fzrfuckydeerxaqxjwbw`) — **not yours.** An unrelated app, currently paused. Never
  write to it. Never restore it. Restoring starts compute billing on someone else's project.
- `dead-air-clock` (`fhenjjipflnidvbmovvn`) — edition 03's clock. **Read it to understand the
  pattern, never write to it.**

**What that clock is.** On the free plan, `pg_cron` job `dead-air-beat` runs every ten minutes
and inserts a row into `public.dead_air_beats`. It is deliberately *not* a notification system.
It is a clock, and it answers one question an agent asks on waking: *how much dead time passed,
and was anything running while I was gone?* It also happens to keep its own free project from
pausing for inactivity, so the clock is its own life support.

**What you should build for edition 04.** Your own project (free plan, EU region), your own
table (`edition04_beat`, or a codename), your own job. Same pattern, no shared table. Cost:
zero, and the free tier is enough.

**And the honest limits, so you do not repeat two wasted turns:**

1. **No external clock can start an agent session.** Nothing outside the sandbox can open a
   conversation with you. Do not promise it, and do not build three things trying to prove
   otherwise.
2. **Google Calendar cannot repeat more often than daily.** Its API accepts only `DAILY`,
   `WEEKLY`, `MONTHLY`, `YEARLY`. `MINUTELY`, `HOURLY` and `BYHOUR` are rejected at creation.
3. **What actually works** is a loop that does not need an agent awake: a scheduler that runs
   real work and writes down what it found. Edition 03 has this — a sweep that plays 144 nights
   every three hours and commits a summary. Read
   `game-777/edition-03-dead-air/AUTONOMY.md` for the working pattern, then build your own
   version against your own game. Do not copy its files.
4. **The recurring "continue" script the author keeps asking for** is therefore answered by
   honest state, not by a timer: a `PROGRESS.md` with a "Next up" section that a cold session
   can read in twenty seconds. That is what actually provides continuity. A local beacon
   writing to a log file is permitted but is theatre, and should be labelled as such.

## 3. The assignment, in one sentence

A pixel-art **maze RPG**: brutal and legible in short bursts, deep and strange for anyone who
stays, where a small number of authored "edge decisions" create the moments people talk about,
and where a few levels abandon the genre entirely.

## 4. Make it, do not decorate it

The concept is **yours to invent** and must be new. Setting, fiction, verbs, art direction and
systems all come from you. The brief constrains *qualities*, not content:

- **Pixel art.** Restrained palette, readable at phone size, no fake depth.
- **Playable in both directions.** A player who ignores every quest must still have a complete
  arcade game. A player who ignores the arcade pressure must still have a deep RPG. Neither
  path may be a punishment, and neither may be the "real" one.
- **Genre shifts.** Different levels become different *kinds* of game, the way the recent Doom
  games do it: the mechanics, the camera, the verbs and the fiction all change. Budget this as
  the last 20% of the work, not the first — and give every shift a **diegetic reason**, so the
  lore explains the mechanic instead of apologising for it.
- **Mobile, Steam, web.** Build web-first and touch-first. One thumb, three-minute sessions, no
  sound required, no keyboard required — then add the keyboard.
- **Fully completable for free.** Every item, every ending, every mechanic reachable without
  paying. This is a hard constraint, not a preference.

## 5. The spine: one edge-decision mechanic, shipped first

"Small edge decision models" is the most interesting phrase in the brief and the easiest to
turn into mush. Make it concrete:

> A **decision node** is a moment where two or more conditions coincide and the game commits to
> one authored outcome. It is not emergent. It is a hand-written rule with a name, like *"if the
> torch is low and the player is carrying unbanked gold, the door asks for the gold."*

Rules for these:

- Ship **five** before shipping fifty.
- Every node has a **name** the player will use when retelling it.
- Every node is **exhaustively testable**: finite states, deterministic, no randomness in the
  decision itself.
- If a node cannot be described in one sentence, it is not a node, it is a system, and it is
  too early.

This is the thing that will make the game feel bleeding-edge, because authored edges read as
*intelligence* whereas emergent systems read as *math*.

## 6. Build order

1. **One room, one verb, one enemy, one failure.** Playable on a phone. Ugly. This is the whole
   game in miniature; if it is not interesting here, no amount of lore fixes it.
2. **The maze rule** — what makes moving through space a decision rather than a walk.
3. **Five named decision nodes.**
4. **Playtest, badly and early.** Ten people, watching, not asking leading questions.
5. **The deep layer** — quests, levels, magic, items, puzzles. Only once the arcade layer holds.
6. **Lore**, written last but designed first. It must be optional, skippable, and never gate a
   mechanic behind reading.
7. **Genre-shift levels.**
8. **Polish, sound, store page.**

Never build two of these at once. The author's instruction is explicit: *start simple, keep
adding.*

## 7. Money — the honest version

The instinct behind the brief is sound: revenue comes from many small payments, not one big
one. The mechanism described — users "secretly and smartly encouraged" into spending — is the
one part of this brief that **will not be built**, and this is not squeamishness:

- The EU Digital Fairness Act proposal (11 Nov 2026) bans dark patterns outright in a standalone
  article with a blacklist, bans pay-to-progress and loot boxes for minors, and requires
  disclosed real-money equivalents for virtual currency. It may apply from around 2028. Shipping
  the deceptive version in 2027 is building a liability with a delivery date.
- It also simply earns less. Steam games rated *Mixed* make roughly a third to a fifth of what
  *Very Positive* games make over their lifetime, and refunds plus review-bombing follow
  anything that feels like a trick. Deception is a revenue *cut* with extra steps.

**What to build instead**, which gets the same "many small payments" shape honestly:

- Free, complete web demo — the top of the funnel, no wall.
- $9.99–14.99 base game.
- A $4.99 cosmetic-only supporter pack, available from day one, that changes nothing mechanical.
- Later, one $6.99 area expansion.
- No currency, no timers, no paid clues, no "convenience" that is really a toll.

The honest version has a further advantage nobody talks about: **it lets you ask for money in
public**, in the store page and the patch notes, which converts far better than hoping players
never notice a squeeze.

## 8. Sub agents

Create `game-777/edition-04-<codename>/SUB_AGENT_TASKS.md` **before** you delegate anything,
and keep it current — it is the only handoff channel that survives a context reset.

It must contain, every time it is touched:

- **The queue:** what is being delegated, to whom, and what "done" means.
- **The rules of engagement:** which files a sub agent may touch, which it may not, and that it
  may never edit another edition or any root-level file.
- **How not to break the game:** run `npm test` before and after; never change a balance
  constant without a test that pins the new behaviour; never edit `main.js` while a playtest is
  running; never commit generated artifacts; report rather than "fix" anything you do not
  understand.
- **The report format:** what changed, which tests ran, what you could not verify.

A sub agent that cannot find these rules will invent its own, and its own will be worse.

## 9. What "done" means, and when to stop

Write this down before you start, because it is the thing that prevents a beautiful unfinished
game:

- **Definition of done for the edition:** one complete playable path from start to an ending, on
  a phone, in a browser, with a store page draft, all tests green, and a stranger able to
  finish it without help.
- **A deadline you name out loud.** Part-time, an edition like this is a 6–10 week object, not a
  6–10 month one. Say which.
- **Kill criteria.** If the core loop is not interesting after two weeks of building, change the
  spine rather than adding lore. If ten playtesters cannot say what they were trying to do, the
  verbs are wrong. If the game needs explaining, it is not yet a game.
- **Success metric, honestly.** The median Steam game grosses $1,100–3,500 over its life; about
  1.5% clear $1M; roughly 5% of pixel-art releases reach 500 reviews. A good realistic outcome
  for a well-made first game is tens of thousands of dollars over a year, not wealth. Aim for
  *shipped and loved by a few hundred people*, and let the money be a consequence.

## 10. Save and document

- `PROGRESS.md` — living state. Snapshot, done, in flight, next up, blockers, decisions with
  reasons, known rough edges, dated log. Update it at the end of every session; it is the most
  valuable file in the folder.
- `CHAT-LOG.md` — decision history, corrections received, dead ends that must not be retried.
- `POLICY.md`, `AGENTS.md`, `SUB_AGENT_TASKS.md`, `AUTONOMY.md` — scoped to edition 04 only.
- Drive mirrors of the important ones, because the author reads Drive more than the repo.

## 11. What to ask the human, and when

Ask once, at the start, then stop asking: what the game is called, how much time per week is
real, and whether phone or desktop is the primary target. After that, ask only when a decision
is genuinely irreversible. The human's time is the scarcest resource in this project and it
should be spent on taste, not on questions a competent agent can answer itself.

## 12. Surprises worth taking (steal any of these)

1. **The maze remembers.** Routes you take leave marks; later runs and other players read them.
   Cheap to build (persistent graffiti), and it manufactures lore for free.
2. **Six verbs, endlessly re-edged.** All magic and items resolve to six verbs; depth comes from
   edge conditions on those verbs, never from more verbs. Mobile-friendly and exhaustively
   testable.
3. **A narrator, not a level select.** Genres shift because the *teller* changes, not because
   the level does — which makes the mechanic and the lore the same object.
4. **Build-time AI, never runtime.** Use a model to generate hundreds of bark/epitaph/item
   variants into a static table, reviewed by a human. Zero latency, zero cost per player,
   deterministic at runtime. Runtime LLM calls on a phone are a tax on the player.
5. **An adversarial agent for the economy.** A nightly bot that tries to find infinite-money
   loops. In a game with any optional payments, a dupe destroys more value than any feature
   adds.
6. **A fairness number, like edition 03's.** A careless bot should win ~35% of runs and a sharp
   one ~95%. If those converge, the game has stopped being a skill test — and you will know
   before the players do.

## 13. The first three sessions

- **Session 1:** Drive folder, repo folder, `PROGRESS.md`, `SUB_AGENT_TASKS.md`, and a room you
  can walk around in on a phone. Nothing else. Do not write a design document longer than one
  page.
- **Session 2:** the maze rule and the first named decision node, plus a test that pins it.
- **Session 3:** three more nodes, ten minutes of play by the human, and a written list of what
  they felt rather than what they said.

---

Start now. Create the folder, say what you are building in one sentence, and build the smallest
thing that can be played.
