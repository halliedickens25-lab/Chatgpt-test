# AGENTS — Working in Edition 04 (BRINE BELL)

*Scoped to edition 04 only.*

## Cold-start resume ritual (takes ~20 seconds)

Read these three sources in order — do **not** read the whole repository:

1. `PROGRESS.md` §4 **Next up** — the current human-written plan.
2. `reports/sweep-summary.json` — latest automated balance check (`verdict`, `problems`, `earliestLoss.seed`).
3. Supabase clock gap check against `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`):
   ```sql
   SELECT count(*) AS beats, max(beat_at) AS last_beat
   FROM public.edition04_beat
   WHERE beat_at > now() - interval '7 days';
   ```

If `sweep-summary.json` reports `BROKEN`, investigate `earliestLoss.seed` before adding new features.

## Standing constraints

- Push only to your assigned branch; open a PR against `main`. Never force-push or switch branches.
- Keep commits free of scratch files (`reports/sweep.json`, `reports/beacon-theatre.log`).
- Commit messages go via `git commit -F message.txt` (never inline backticks).
- Ask the human only when a decision is genuinely irreversible (after the single startup check-in).
- Mirror meaningful doc updates into Drive folder `edition-04-brine-bell` (`1ddUeBqLhElqPmt6BI9Bzv8Ih5xCKNknh`).
