# AUTONOMY — how DEAD AIR keeps working when nobody is awake

Written 2026-12-16, after the author said: *"I don't want to be bothered by your
continue messages. Find some way. Make me proud."*

That sentence changes the goal. The earlier design rang a phone; this one does
not ring anything. Nothing below will interrupt you. It exists so that when you
come back, **the machine has already been playing the game without you.**

---

## 1. The shape of the loop

```
   Supabase pg_cron  ──►  every 10 min: writes a beat row        (silent, forever)
                          tells us how much dead time passed

   GitHub Actions    ──►  every 3 h: plays 144 nights, commits   (silent, forever)
                          reports/night-sweep-summary.json

   You               ──►  drink the root beer

   The agent         ──►  on next wake: reads the beats, reads the summary,
                          picks the worst seed it finds and fixes it
```

Neither machine needs you. Neither will contact you. The agent still cannot be
started from outside the sandbox — that has not changed and will not — but it no
longer *needs* to be, because the useful work happens without it.

## 2. What each piece is, exactly

### Supabase — the clock that never stops

- Project **`dead-air-clock`**, ref `fhenjjipflnidvbmovvn`, region `eu-west-1`,
  **free plan**. Separate from every other project on the account, precisely so
  this edition does not contaminate an unrelated app.
- Table `public.dead_air_beats` — one row every ten minutes, written by
  `pg_cron` job `dead-air-beat` (cron expression `*/10 * * * *`). Columns:
  `id`, `beat_at`, `source`, `note`. RLS on, no public policies: nothing outside
  the database can read it.
- What it is *for*: an honest answer to "how long was I away?" and a clock that
  keeps running even if this repository goes quiet for two months. It is not a
  notification system and it has no way to reach a human.
- Cost: zero on the free plan. The ten-minute write also keeps the project from
  being paused for inactivity.

### GitHub Actions — the worker

- Workflow `.github/workflows/dead-air-night-sweep.yml` at the repository root,
  driving `game-777/edition-03-dead-air` and nothing else.
- Every three hours: runs `npm test`, then `node scripts/night-sweep.js`, which
  plays 144 nights across three pilot skill levels, then commits
  `reports/night-sweep-summary.json` **only if the numbers moved**.
- It never opens an issue, never emails, and never fails a build over balance.
  A broken balance is a data point, not an alarm.
- Disable it in one click: Actions tab → "DEAD AIR — night sweep" → Disable.

### The night sweep itself — the actual work

`scripts/night-sweep.js` boots the real station model and hands the controls to
three pilots:

| pilot | reaction | misjudgement | fumbles intrusions |
| --- | --- | --- | --- |
| `sharp` | 200 ms | none | never |
| `human` | 550 ms | 5 % | 6 % |
| `sloppy` | 1000 ms | 11 % | 30 % |

It reports, per pilot, how many nights were survived and which way the losses
went. It then checks that the game is still a **skill test**: a sharp pilot must
clear 95 %, a human-paced one 70 %, carelessness must not be rewarded, and a
careless pilot surviving more than half the nights means the night has stopped
being hard. It also diffs against `reports/night-sweep-baseline.json` and shouts
in the report if any pilot's win rate fell more than ten points.

Deterministic by construction — no `Math.random`, no `Date.now` — so the same
code always produces the same verdict and a regression is real rather than noise.

**First finding, before it was even wired up:** with a naive pilot model that
always answered intrusions correctly, even the "careless" pilot survived 92 % of
nights. That is not a careless pilot, that is a robot that happens to be slow.
Giving the sloppy pilot a realistic 30 % fumble rate dropped it to 44 %, which is
the first honest reading of how forgiving this game actually is. The sweep earned
its keep on its first run by correcting its own author.

## 3. How a future agent picks this up

In this order, and it takes about a minute:

1. **`PROGRESS.md` §4 "Next up"** — the human-written state. Always first.
2. **`reports/night-sweep-summary.json`** — what the machine found while nobody
   was watching. `verdict: "HOLDS"` means the balance survived; `"BROKEN"` means
   `problems` lists exactly what gave way, and `byPilot[].earliestLoss.seed`
   names a reproducible seed to debug.
3. **The Supabase beats** — how long the gap was:

   ```sql
   select count(*) as beats, max(beat_at) as last_beat
   from public.dead_air_beats
   where beat_at > now() - interval '7 days';
   ```

   Query it through the Supabase connector against `fhenjjipflnidvbmovvn`; there
   is no need for a password or a client library.
4. **Then work.** If the summary says the balance broke, fix that before adding
   any feature — the sweep has already done the hard part of finding it.

Never start by reading the whole repository. Read those three things and you
know where the project stands.

## 4. Using this repository (the ChatGPT repo)

The game lives inside the host repository the author already had, because
creating a dedicated repository was blocked for this session's credential
(`POST /user/repos` → 403, App installation token, empty `x-oauth-scopes`).

- Branch: `arena/38b66d93-chatgpt-test`. That is the only branch this session may
  push to; anything destined for the default branch goes through a pull request.
- Layout: `game-777/edition-01-sevenfold-maze/`, `edition-02-open/`,
  `edition-03-dead-air/`. Each edition is a **completely separate concept**.
  Read `edition-03-dead-air/` only. Nothing at the repository root governs more
  than one edition; the single exception is `.github/workflows/`, because GitHub
  reads workflows only from the root and never from a subdirectory.
- A scheduled workflow only runs on the **default branch**. A schedule sitting
  on a side branch is inert. So this workflow does nothing until the pull
  request carrying it is merged — after which it needs nothing from anyone.

### Turning it on, once

1. Merge the pull request from `arena/38b66d93-chatgpt-test` into `main`.
2. That is the whole list. The first sweep runs within three hours.

### Turning it off, once

- Actions tab → "DEAD AIR — night sweep" → Disable workflow.
- The Supabase clock: delete `cron` job `dead-air-beat`, or delete the
  `dead-air-clock` project. Nothing in the game reads it except on resume, and
  a missing table is handled as "no beats recorded".

## 5. What was removed, and why that is the point

- **The daily calendar event was deleted.** It was the previous answer to this
  request and it was wrong: it solved "remind me" when the ask was "stop
  reminding me and get on with it". Nothing recurring is attached to the
  calendar now.
- **The beacon stays but does nothing.** `scripts/continue-beacon.js` writes a
  pulse to a log file that only matters if someone opens it. It is kept as an
  honest example of what an in-sandbox timer can and cannot do, not as machinery.
- **`tools/dead-air-clock.gs` was never installed** and is now superseded. Kept
  in the repository because it documents, in working code, why a ten-minute
  calendar cadence needs a rolling event: Google's API rejects `MINUTELY` and
  `HOURLY` recurrence outright. If you ever want a nine-o'clock phone nudge back,
  that is the file that gives it to you.

## 6. The honest limits

- **No external clock can start an agent session.** This is the one thing that
  did not change and cannot be engineered away. What changed is that the loop no
  longer needs an agent to be running to be useful.
- **The sweep tests the model, not the feel.** It can prove the balance is fair;
  it cannot tell you whether the game is fun. Only playing it does that.
- **Free-tier Supabase projects pause after long inactivity.** The ten-minute
  beat is what prevents it, so the clock and its own keep-alive are the same job.
- **GitHub disables schedules after 60 days without repository activity.** The
  sweeper commits, which counts as activity, so in practice both clocks keep
  each other alive.
