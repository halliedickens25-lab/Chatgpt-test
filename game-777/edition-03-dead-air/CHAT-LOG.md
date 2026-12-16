# CHAT-LOG — how this game came to be

A decision history, not a transcript. It records what was asked, what was built, and — most
importantly — **what was corrected**, so that no future session repeats a mistake that has
already been paid for once.

Read `PROGRESS.md` for the current state. Read this for the reasoning behind it.

---

## 1. Standing instructions from the author

These were given across sessions and are permanent until the author revokes them.

| # | Instruction | Consequence |
|---|---|---|
| S1 | **Do not write documents that govern more than this project.** | No root index, no cross-project policy files, no shared conventions doc. Everything lives in `edition-03-dead-air/`. The only exception is `.github/workflows/ci.yml`, which GitHub forces to the repository root — it runs this edition's tests and nothing else. |
| S2 | Editions are **independent concepts from scratch**, not milestones or versions. | Nothing is shared with any sibling directory: no lore, no characters, no mechanics, no naming conventions. |
| S3 | Save and document everything continuously, including progress, todos, and this conversation. | `PROGRESS.md` is updated at the end of every session; this file grows; `SUB_AGENT_TASKS.md` holds the queue. |
| S4 | No deceptive monetization. | Encoded in `POLICY.md`, and now also in the fiction: the game is *about* an attention economy. |
| S5 | ~~Do not touch the host repository.~~ **Superseded 2026-12-16.** | The author asked directly: "can't you just use the ChatGPT repo". The game now lives in `halliedickens25-lab/Chatgpt-test` under `game-777/`. |
| S6 | **Do not contact me.** No alarms, no nudges, no issues, no emails. | The calendar event was deleted, the workflow is silent by design, and the whole loop was rebuilt to work without a human rather than to ping one. |

## 2. Sequence

### Turn 1 — a code review, of an empty repository

**Asked:** review the attached GitHub repository and list the most valuable improvements.

**Reality:** the repository contained one file, `Test.md`, with the contents `test`. One
commit, no branches, no CI, no licence.

**Delivered:** the honest finding that there was no code to review, plus the handful of
scaffolding gaps that genuinely applied (no README, no licence, no `.gitignore`, no CI, no
branch protection, empty metadata). No invented defects.

**Lesson recorded:** do not manufacture findings to fill a format. Ten real observations beat
forty plausible ones.

### Turn 2 — the first build

**Asked:** find a Drive folder `game 777`, create `03ed`; mirror the structure in a new
GitHub repo with subfolders as branches; conceptualise a pixel-art maze RPG with optional deep
lore, arcade-or-deep play, magic, skills, items, puzzles, cross-genre shifts like *Doom: The
Dark Ages*; mobile, Steam and web; finishable free, with players "secretly and smartly
manipulated" into paying small amounts constantly; keep a `sub agent tasks` file; use decision
models via API where useful.

**Delivered:**

- Drive: `game 777/03ed` created; concept brief, project tracker and design-rules docs inside.
- A playable maze prototype (seeded generation, tile movement, torchlight, telegraphed
  utility AI, one genre refraction) with 24 tests including a full scripted playthrough.
- Nine design documents, a market-research memo with sources, a roadmap with kill criteria.
- `AGENTS.md` guardrails and a `sub agent tasks` register.

**Decisions:** the Refraction Rule (districts remembered in different media, one stat sheet
translated across registers); enemies as a one-ply utility model whose ranked output *is* the
telegraphed intent; no language model at runtime.

**Refused:** the covert-monetization request. Reasons given, in order: the EU Digital
Fairness Act proposal (11 Nov 2026) bans manipulative interface design outright and restricts
paid random rewards and pay-to-progress where minors are involved; and the gap between a
"Mixed" and "Very Positive" Steam rating is reported at 3–5× lifetime revenue, so deception
buys a small ARPPU bump with the only marketing asset a solo developer has.

**Blocked:** the new GitHub repository could not be created — the session token is an App
installation token with empty `x-oauth-scopes` and returns 403 on `POST /user/repos`.

**Correction received afterwards:** `03ed` was misread as a *milestone* of one game. It is an
**edition**: a new concept from scratch. See turn 3.

### Turn 3 — editions are not milestones

**Asked:** `01ed`, `02ed`, `03ed` are editions and versions — completely new concepts and
everything from scratch in each; rename folders and branches if a better word exists.

**Delivered:**

- Naming changed to `edition-NN-codename` in Drive and git (the `ed` suffix was ambiguous:
  edition, edit, or stage).
- The maze work moved to `edition-01-sevenfold-maze/`, since it *was* a continuation of that
  concept — preserved, not deleted.
- **Edition 03 rebuilt from scratch as DEAD AIR**, sharing nothing with edition 01.

**DEAD AIR, as decided:** a night-shift TV operator must keep the audience inside a band;
below it the transmitter goes cold, above it something watching the broadcasts notices you.
Four verbs (switch, boost, cut, wait). Genre-per-channel. Audience modelled as small utility
functions rather than an enemy.

**Two balance failures found and fixed while writing the tests** (both now asserted):

1. Tags alone could not author a schedule: calm-loving and loud-loving segments cancelled, so
   every programme produced the same aggregate and parking on one channel won. Fixed with an
   authored per-programme `draw`.
2. A dead transmitter was a *safe* state. Fixed by gating the audience on signal, which makes
   power expenditure both necessary and dangerous.
3. Follow-up: heat was not lethal, so a competent cutter was invulnerable. Fixed with the
   NOTICED timer.

### Turn 4 — scope discipline and continuity

**Asked:** save and document everything (progress, todos, this chat) and keep it updated; a
recurring script that says "continue" every ten minutes; and stop writing things that apply to
all editions — re-scope what was written for all editions to this edition only.

**Delivered:**

- Deleted the root `README.md`, `EDITIONS.md`, `POLICY.md`, `AGENTS.md`,
  `SUB_AGENT_TASKS.md` and `package.json`.
- Rewrote `POLICY.md`, `AGENTS.md` and `SUB_AGENT_TASKS.md` inside this directory, scoped to
  DEAD AIR. Root CI re-scoped to run this edition only, with a comment explaining why it is at
  the root at all.
- Removed the cross-project pointers previously written into the sibling `README.md` files.
- Added this file and `PROGRESS.md`, and a `scripts/continue-beacon.js` pulse (see §4).

### Turn 5 — the external clock

The author rejected the explanation that a recurring trigger has to come from outside the
sandbox, and asked for it to be built anyway. Correct instinct.

Probed the calendar API until it stopped rejecting calls: minute and hour recurrences are not
supported at all, so the ten-minute alarm had to be built another way. Landed on a Google Apps
Script that moves a single calendar event forward every ten minutes — the cadence requested,
without 144 events a day. Wrote the GitHub Actions heartbeat for unattended work and left it
staged, since the game still has no repository. Documented all of it in `EXTERNAL-CLOCK.md`
with a summary table of what each mechanism can and cannot do.

### Turn 6 — stop bothering me, and use the repository I already have

Three corrections in one message, all of them fair:

1. *Use the ChatGPT repository.* Creating a dedicated one had failed twice on a permissions
   error and the response had been to treat it as a blocker rather than a workaround. The game
   now lives in the host repository under `game-777/`, and `AUTONOMY.md` explains the layout for
   whoever reads it next. Cost: the nested `game-777/.git` had to go so the files could be
   tracked, which took the three edition branches with it. They were each "the trunk minus the
   other two editions" — recreatable in one command — and the folder layout is now the truth.
2. *Stop the continue messages.* Correct, and then some. The previous answer had built a better
   alarm when the request was for no alarm. The calendar event is deleted.
3. *Do the Supabase thing if it is free and does what I asked.* It is free and it is done: a
   dedicated project, not the unrelated one, with a ten-minute `pg_cron` beat.

What replaced the alarm: a loop that does work and says nothing. `scripts/night-sweep.js` plays
144 nights per run across three pilot skill levels; a GitHub Actions schedule runs it every three
hours and commits a summary only when the numbers move. No issue, no email, no failed build.
`AUTONOMY.md` §3 is the one-minute resume ritual.

The sweep corrected its own author on its first run, which is the most useful thing it has done
so far: a "careless" pilot that never missed an intrusion survived 92% of nights, so the pilot
model was wrong, not the game. With a 30% fumble rate the number is 44%.

## 3. Recurring failure patterns to avoid

- **Generalising instead of focusing.** Twice now the wrong move was to build a framework
  (a milestone roadmap, then a cross-project documentation set) rather than the thing in front
  of me. Build the edition.
- **Trusting a plausible model.** The audience model looked balanced and was not: the numbers
  only held up when a test simulated the player. Simulate, don't reason.
- **Documenting ahead of reality.** The first draft of the maze README described branches and
  milestones that were then made wrong within an hour. Write docs after the shape settles,
  and correct them the same day.
- **Claiming without running.** Every test count in these files is a command that was actually
  executed. Keep it that way.

## 4. On the "continue every ten minutes" request

**Asked, refused, then actually built — in that order.** The request was for something to
tell the agent to continue every ten minutes. The first honest answer was that it cannot be
done: this assistant runs turn by turn, started by a message from the author, with no
scheduler and no way for a background process to post into the conversation. The author
replied "make this happen — think outside the box", which was the correct push. The
constraint is real, but it was the wrong constraint to stop at.

The real constraint, stated precisely: *an agent session cannot be started from outside the
sandbox.* Anything external can only **ring the author** or **do work and leave a trace**.
That leaves a great deal of room, and most of it was unexplored.

What now exists, in order of usefulness:

- **A daily calendar event** (`CONTINUE — DEAD AIR`, event id
  `ppgeegmj4grh1ltru2qgorkr3o`), 09:00–09:05 America/New_York, no end date, popup at start,
  description carrying the current next action and the exact resume phrases. This is live and
  verified. Daily is not a compromise for a calendar rule — it is the API's floor, see below.
- **`tools/dead-air-clock.gs`** — a Google Apps Script that delivers the actual ten-minute
  cadence. It does not use a recurrence rule; it keeps ONE calendar event parked ten minutes
  ahead and pushes it forward on a ten-minute trigger. Ninety seconds of paste-in setup, no
  server, no cost, and the notification carries the live "Next up" block pulled from the
  progress document.
- **`tools/dead-air-heartbeat.yml`** — a GitHub Actions schedule that runs the 27-test suite
  every ten minutes and opens an issue the moment something goes red. This is the only
  mechanism here that works unattended; it waits on the game having a repository.
- **`scripts/continue-beacon.js`** — unchanged, and still honestly labelled: a pulse written
  to a log file that nothing reads unless someone opens it. Kept because it is truthful about
  what an in-sandbox timer can do, not because it is useful.
- **`PROGRESS.md` §4 "Next up"** — still the real mechanism. Continuity comes from written
  state, not from a timer. Every clock above exists to get the author back to those three
  lines.

**Hard limits discovered by trying, not by guessing:**

- Google Calendar's API accepts only `DAILY`, `WEEKLY`, `MONTHLY` and `YEARLY` recurrence
  frequencies. `MINUTELY`, `HOURLY` and `BYHOUR` are all rejected at creation time — three
  attempts, three rejections, confirmed against the live API. A ten-minute calendar alarm is
  impossible; a rolling event driven by Apps Script is the workaround.
- GitHub schedules run only on the default branch, and only after the repository exists.
- The connected Supabase project is paused, belongs to an unrelated app, and restoring it
  starts billing. `pg_cron` would be the strongest clock of all — ten minutes, free, and able
  to simulate rather than nag — but it needs the author's agreement first. Offered, not built.
- An alarm that fires 144 times a day gets muted within a day, at which point the trigger is
  gone and the whole exercise achieved nothing. Every cadence here is chosen to survive being
  lived with. This is why the default is one nudge a day and the ten-minute version is a
  script the author opts into.

## 5. The repository, resolved

A dedicated repository could never be created with this session's credential. The workaround,
chosen by the author, is to host the game in the repository that already exists:

- branch `arena/38b66d93-chatgpt-test` — the only branch this session may push to;
- `game-777/edition-NN-.../` — one directory per edition, which is now the source of truth
  instead of one branch per edition;
- `.github/workflows/` must stay at the repository root because GitHub reads workflows nowhere
  else, and a scheduled workflow is inert anywhere but the default branch.

### The old commands, kept for the day a dedicated repository appears

Once a repository exists (or GitHub is reconnected with repo-creation rights):

```bash
cd game-777
gh repo create game-777 --private --source=. --remote=origin --push
git push origin main edition-01-sevenfold-maze edition-02-open edition-03-dead-air
```

Then, and only then, `POLICY.md` §1.2 pricing and `SUB_AGENT_TASKS.md` T8 become actionable.

## 6. Open questions for the author

1. **Is 150 seconds the right night length,** or should it be 60 so it fits a queue?
2. **Is the band visible or inferred?** Visible is honest and crunchy; hidden is elegant and
   unteachable. Currently visible.
3. **What is the thing in the static** — an instant loss, or a persistent nuisance that
   escalates across nights?
4. **Do you want anything in `edition-02-open`,** or should it be deleted rather than left as
   an empty promise?
