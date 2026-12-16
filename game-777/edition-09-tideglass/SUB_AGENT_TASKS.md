# SUB_AGENT_TASKS — Edition 09 (TIDEGLASS)

*Scoped to edition 09 only. Keep this file current before delegating any task — it is the only handoff channel that survives a context reset.*

## 1. Queue

| ID | Task | Assignee | Allowed files | Definition of Done | Status |
| --- | --- | --- | --- | --- | --- |
| T-01 | Session 1 playable slice: Pool 00, WADE, Glass Eel, SWEPT, tide-gate, touch-first controls, 11 tests | lead | `prototype/src/{game,art,main}.js`, `prototype/index.html`, `prototype/serve.js`, `tests/game.test.js`, docs | `npm test` green (11/11), server binds `0.0.0.0:4179`, phone portrait playable without keyboard/sound | done (2026-12-16) |
| T-02 | Maze rule (THE RISING TIDE) + Node #1 (THE GLASS RINGS, 4-case truth table) | lead | `prototype/src/{game,art}.js`, `tests/game.test.js`, docs | Flood-behind + bump-adjacent→eel-back; `npm test` green (16/16); sideways safe route (10 steps) | done (2026-12-16) |
| T-03 | Silent 10-min mobile portrait playtest log (felt vs said) of Pool 00 with tide + rings | human + lead | `PLAYTEST.md`, `CHAT-LOG.md`, `PROGRESS.md` | Written notes on confusion, tension, and eel readability (3+ testers ideal) | queued (gate for T-04) |
| T-04 | Nodes #2–#4 (five before fifty) | unassigned | `prototype/src/{game,art,main}.js`, `tests/` | Each has a 1-sentence rule + exhaustive test | blocked on T-03 |
| T-05 | Own Supabase clock (`edition09_beat`, `pg_cron` 10-min) + edition-scoped workflow + fairness sweep | unassigned | `AUTONOMY.md`, `.github/workflows/tideglass-sweep.yml`, `scripts/sweep.js`, `reports/` | Clock verified; workflow inert until merged to `main`; sweep writes file only, never notifies | queued |
| T-06 | Deep layer, genre shifts, store page draft | unassigned | `prototype/`, `STORE-DRAFT.md` | Only after arcade layer holds; definition-of-done checklist | blocked on T-04–T-05 |

## 2. Rules of engagement

- **Scope boundary:** Sub-agents may edit files **only** inside `game-777/edition-09-tideglass/`.
- **Forbidden:** Never edit `.github/workflows/` without explicit lead approval. Never edit or read-to-copy any other edition (`edition-04-brine-bell/`, `edition-05-*`, `edition-06-*`, etc.) or any root-level doc. Never write a document governing more than one edition. Never fill `edition-02-open` (reserved empty on purpose).
- **External services:** Never write to Supabase `Minime` (`fzrfuckydeerxaqxjwbw`) or `dead-air-clock` (`fhenjjipflnidvbmovvn`) or `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`). Edition 09 has no clock yet; when created it must be its own project/table/job.

## 3. How not to break the game

1. Run `npm test` **before** making edits and **after** making edits.
2. Never change a balance constant (patrol length, room size, pillar layout, eel start index) without a test that pins the new behaviour.
3. Never edit `prototype/src/main.js` while a live playtest is running.
4. Never commit generated scratch files (`reports/sweep.json`, `*.log`, screenshots, `node_modules/`).
5. Report — do not silently "fix" — anything unexpected or outside your task's allowed files.
6. Never add runtime LLM calls, network fetches, notification hooks, or paid-gate code.

## 4. Required report format

Every completed sub-agent task returns this exact four-line block:

- **Changed:** exact file paths and a 1-line summary per file.
- **Tests run:** exact command (`npm test`) and pass/fail counts.
- **Sweep delta:** `sharp` / `cautious` / `sloppy` before → after (if mechanics/rooms changed; N/A — no sweep yet).
- **Unverified:** anything not tested directly (e.g., real mobile touch feel, Safari viewport quirk).
