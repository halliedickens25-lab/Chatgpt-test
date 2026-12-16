# External clock — how DEAD AIR gets told to continue

Written 2026-12-16, after the request "make this happen: a real recurring trigger
from outside the sandbox".

## The constraint that shapes everything

An agent session starts when a human sends a message. That is the only input
that exists. No server, cron job, webhook, calendar event or script can open a
conversation with the agent — the sandbox has no inbound door. Anything I build
outside it can do exactly two things:

- **ring you**, so the moment of resuming costs four seconds instead of a
  decision; or
- **do work and leave a durable trace**, so when you do resume there is new
  information waiting rather than a reminder that time passed.

Both are worth having. Neither is the same as the agent continuing by itself,
and no amount of engineering changes that. What follows is the honest maximum.

## What is live right now

**One recurring calendar event, `CONTINUE — DEAD AIR`.** Daily, 09:00–09:05
America/New_York, on the primary calendar, no end date, popup notification at
the start. Its description carries the current next action and the exact phrases
that resume work.

- Event ID `ppgeegmj4grh1ltru2qgorkr3o`.
- To stop it: delete that event, or say "stop the triggering".
- To make it an evening check instead, patch the start time; to have both, add a
  second event.

**Why daily and not ten minutes:** Google's Calendar API accepts only `DAILY`,
`WEEKLY`, `MONTHLY` and `YEARLY` in a recurrence rule. `MINUTELY`, `HOURLY` and
`BYHOUR` are all rejected — tried and confirmed against the live API. A
ten-minute calendar alarm cannot exist. The daily event is the finest cadence
this mechanism allows, and one nudge a day is the cadence that survives contact
with a real week anyway.

## What gives you genuine ten-minute granularity

**`tools/dead-air-clock.gs` — a Google Apps Script.** Ninety seconds of setup,
paste-in, free forever, runs on Google's servers.

The trick is that it does not ask the calendar for a repeated alarm. Apps Script
triggers *can* fire every ten minutes, so the script keeps **one** calendar event
parked ten minutes ahead of the clock and pushes it forward on every tick. Your
calendar always shows a single pending nudge, ten minutes out. When it fires you
get a phone notification; ten minutes later the same event has moved ahead of
you again.

The result is what was originally asked for — a ten-minute "continue" — without
144 events a day and without a server. If `PROGRESS_FILE_ID` is set, the alarm
text quotes the live *Next up* section out of the progress document, so the
notification tells you what to do rather than just that something is due.

Setup, stop and cadence instructions are in the header comment of the script.

## What does work while nobody is awake

**`tools/dead-air-heartbeat.yml` — a GitHub Actions workflow.** Awaiting the
game's own repository; GitHub only runs schedules on the default branch, and the
game has no repository yet.

Once it is live it runs the 27-test suite every ten minutes on GitHub's
machines, opens a rolling issue the moment something goes red, and leaves a
daily health line when it stays green. See the file's own notes for costs and
limits. This is the only mechanism here that can discover a regression while
everyone is asleep.

## What is deliberately not built

`pg_cron` on the connected Supabase project would be the strongest clock
available — ten minutes, free, and able to do real work rather than just
notifying. It is not built because the only project on the account is paused
(restoring it starts billing), it belongs to an unrelated app, and creating or
restoring resources needs your agreement first.

If you want it, the job would be: a namespaced `dead_air_beat` table, and every
ten minutes a seeded replay of the night's station model recording which seed,
which schedule offset and which channel assignment broke the popularity band.
The output is not a nudge — it is a growing list of balance failures found by a
machine playing the game 144 times a day, which is the one kind of "keep
working" that does not need a human in the loop at all.

## Summary table

| Mechanism | Cadence achieved | Rings you | Works unattended | Status |
| --- | --- | --- | --- | --- |
| Calendar event | daily (API limit) | yes | no | **live** |
| Apps Script clock | ten minutes | yes | no | written, needs one paste |
| GitHub Actions | ten minutes | yes (issues) | **yes** | written, needs a repository |
| Supabase `pg_cron` | ten minutes | no | **yes** | needs your go-ahead |
| In-sandbox beacon | any | no | no | honesty device only |

The in-sandbox beacon stays for what it is: a pulse written to a log file that
nothing reads unless someone opens it.
