# AUTONOMY — How TIDEGLASS Runs Without You

*Scoped to edition 09 only.*

## 1. Current state: no autonomous loop yet

Session 1 deliberately ships **no** Supabase clock, **no** GitHub workflow, and **no** sweep. Per the brief's build order ("never build two of these at once"), autonomy is queued until a balance question exists (PROGRESS §4.4). Nothing runs on a schedule. Nothing is claimed to be running.

## 2. What will be built (queued, not built)

- **Supabase clock (future):** own free-plan EU project, own table `public.edition09_beat`, own 10-minute `pg_cron` job. Purpose: record elapsed dead time between agent sessions and keep the free project from pausing. Cost: `$0`. Never write to `Minime`, `dead-air-clock`, or `brine-bell-clock`.
- **GitHub Actions sweep (future):** one workflow in `.github/workflows/` scoped via `working-directory: game-777/edition-09-tideglass`, running tests + deterministic sweep every 3 hours, committing `reports/sweep-summary.json` only on diff. **Inert until merged to `main`** — GitHub runs `schedule:` triggers only on the default branch.

## 3. Honest limits

- **No external clock can start an agent session.** Nothing outside the sandbox can open a conversation. Continuity comes from `PROGRESS.md` §4, not from a timer.
- **Google Calendar cannot repeat faster than daily.** Its API rejects `MINUTELY`/`HOURLY`/`BYHOUR`, so nothing will be scheduled there.
- **No notification system.** No issues, no emails, no failing build over game balance. Results go to a file and stop.
