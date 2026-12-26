# AUTONOMY — Edition 05: Mothglass

*Edition 05 only. Honest status as of 2026-12-16.*

## Current state
No autonomous workflow, external clock, Supabase project, or notification is configured for Edition 05. The local game and tests work without any service. Nothing outside this sandbox can start an agent session; do not promise that a timer will resume one.

## Safe future shape (not deployed)
Once a deterministic game loop and balance question exist, a silent scheduled job may run `npm test` plus an edition-specific simulation, then write a compact report under this edition and stop. It must not open issues, send email, notify the author, or fail a build over game balance. A workflow belongs at `.github/workflows/` only because GitHub reads workflow files at the repository root; it must contain a comment naming Edition 05 and set `working-directory: game-777/edition-05-mothglass`.

A GitHub `schedule` on this branch will not run until the workflow is merged to the default branch. A Supabase clock, if later justified, must be a separate free EU project with an Edition 05-only table and job; it cannot wake an agent. Do not touch Edition 03’s clock, Edition 04’s clock, or Minime.

## Resume
Read `PROGRESS.md` → “Next up”; then inspect any future silent report. Human playtesting remains necessary to learn whether the game feels good; automation cannot answer that.
