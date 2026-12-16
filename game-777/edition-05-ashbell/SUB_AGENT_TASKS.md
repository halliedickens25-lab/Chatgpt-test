# SUB_AGENT_TASKS — Edition 05 (ASHBELL)

*Scoped to edition 05 only. This file is the only handoff channel that survives a context reset. Update all four sections every time it is touched.*

## 1. Queue

Nothing delegated yet — Session 1 delegated no sub agents.

| Task | Delegate | Done means | Status |
| --- | --- | --- | --- |
| — | — | — | — |

## 2. Rules of engagement

- Work **only** inside `game-777/edition-05-ashbell/`. Never edit another edition (01, 02, 03, 04) and never edit any root-level file. The single root exception is `.github/workflows/`, and only the main agent writes there: one file, `working-directory: game-777/edition-05-ashbell`, and a comment saying it is scoped to edition 05.
- Files a sub agent may touch: `src/**`, `tests/**`, `index.html`, `package.json` (scripts only), and notes it was explicitly given.
- Main-agent only — report, do not edit: `PROGRESS.md`, `CHAT-LOG.md`, `POLICY.md`, `AGENTS.md`, `AUTONOMY.md`.
- Never write a document that governs more than one edition. No root README, no shared policy, no shared test runner.

## 3. How not to break the game

- Run `npm test` before and after every change; both runs green (or report the red honestly).
- Never change a balance constant (`PLAYER_SPEED`, `HOLLOW_SPEED`, `TOUCH_RADIUS`, `SPAWN`, `PATROL` in `src/game.js`) without a test that pins the new behaviour.
- Never edit `src/main.js` while a playtest is running.
- Never commit generated artifacts (exports, screenshots, sweep output, `google_drive/` scratch files).
- Never add `Math.random`, wall-clock time, or network access to `src/game.js` — the decision logic must stay deterministic and exhaustively testable.
- If you do not understand something, report it. Do not "fix" it.

## 4. Report format

When a queued task is finished, report exactly:

1. What changed (file list, one line each).
2. Which tests ran (`npm test` summary) before and after.
3. What you could not verify.
