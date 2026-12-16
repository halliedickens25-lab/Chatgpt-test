# AUTONOMY — How BRINE BELL Runs Without You

*Scoped to edition 04 only.*

## 1. The loop

```
Supabase pg_cron  ──► every 10 min: inserts row into public.edition04_beat  (silent)
GitHub Actions    ──► every 3 h:    runs tests + 100-chamber sweep, commits (silent)
                                    reports/sweep-summary.json if changed
Agent on wake     ──► reads PROGRESS.md §4 + sweep-summary.json + beat count
```

Nothing emails you, opens an issue, or rings your phone.

## 2. Supabase clock (LIVE)

- **Project:** `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`), region `eu-west-1`, **free plan**.
- **Table:** `public.edition04_beat` (`id`, `beat_at`, `source`, `note`). RLS enabled, zero public policies.
- **Cron job:** `brine-bell-beat`, schedule `*/10 * * * *`, command inserts `('pg_cron', 'ten-minute pulse')`.
- **Purpose:** Records elapsed dead time between agent sessions and keeps the free-tier project from pausing for inactivity.
- **Cost:** `$0`.
- **Off switch:** Delete cron job `brine-bell-beat` or delete project `brine-bell-clock`.

*(Unrelated projects `Minime` / `fzrfuckydeerxaqxjwbw` and `dead-air-clock` / `fhenjjipflnidvbmovvn` are never written to or restored.)*

## 3. GitHub Actions sweep (STAGED — needs one merge to `main`)

- **Workflow:** `.github/workflows/brine-bell-sweep.yml` (scoped strictly via `working-directory: game-777/edition-04-brine-bell`).
- **Schedule:** `17 */3 * * *` (every 3 hours) + manual `workflow_dispatch`.
- **What it runs:** `npm test`, then `node scripts/sweep.js 100` (`continue-on-error: true`), commits `reports/sweep-summary.json` only on diff.
- **Important:** GitHub runs `schedule:` triggers **only on the default branch (`main`)**. While this sits on a PR branch, it is **inert**. Merge the PR once to turn it on.
- **Off switch:** Actions tab → "Edition 04 — BRINE BELL sweep" → Disable workflow.

## 4. Honest limits

- **No external clock can start an agent session.** Nothing outside the sandbox can open a conversation. Continuity comes from `PROGRESS.md` + `reports/sweep-summary.json`, not from a timer.
- **Google Calendar cannot repeat faster than daily.** Its API rejects `MINUTELY`/`HOURLY`/`BYHOUR`, so nothing was scheduled there.
- **The sweep verifies skill separation and solvability, not fun.** Only human playtesting verifies feel.
- **Local beacon (`scripts/continue-beacon.js`) is theatre.** It appends to a local log file and is kept only as a labelled demonstration of what in-sandbox timers cannot do.
