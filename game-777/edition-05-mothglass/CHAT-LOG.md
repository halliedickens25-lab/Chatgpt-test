# CHAT-LOG — Edition 05: Mothglass

*Edition 05 decision history only; not a shared project log.*

## 2026-12-16 — kickoff
- Author chose an invented working title, 5–8 hours/week, and phone as the primary target.
- Drive inspection found an already populated `edition-04-brine-bell` folder and a separate Edition 04 clock, despite the current repo containing only `Test.md`. Asked before proceeding; author explicitly chose a new Edition 05. No Edition 04 files or services were changed.
- Named this game **Mothglass**; Drive and repo folder: `edition-05-mothglass`.
- One-sentence pitch: *Mothglass is a phone-first pixel-maze RPG about a night courier crossing a sleeping glasshouse, one careful step ahead of a pane-moth.*
- Session 1 is deliberately a tiny playable room, not a full design: fixed 9×9 layout, one step verb, visible moth patrol, caught/retry failure, and a door. Five tests pin its rules.
- Read the Edition 03 autonomy write-up only to learn the silent scheduled-work pattern; did not copy its game content. No calendar event, notification, new clock, or workflow was created.
- This session’s test correction: initial patrol/capture test paths tried to walk through the north wall; replaced them with legal movement and an explicit finite capture state. Final suite: 5/5 passing.

## Dead ends / do not retry
- Do not create a second Edition 04 folder or overwrite Edition 04’s existing Drive docs/project.
- Do not assume a schedule can wake an agent or that a side-branch GitHub schedule runs. Any future schedule must be edition-scoped and merged to the default branch.
