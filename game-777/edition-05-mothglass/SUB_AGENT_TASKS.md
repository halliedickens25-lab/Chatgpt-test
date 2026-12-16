# SUB_AGENT_TASKS — Edition 05: Mothglass

*Edition-scoped handoff. Keep current before delegating; this is the durable handoff channel.*

## Queue
| ID | Task | Assignee | Allowed files | Definition of done | Status |
| --- | --- | --- | --- | --- | --- |
| — | No tasks delegated yet. | — | — | Create a specific, testable task before delegation. | idle |

## Rules of engagement
- **May touch:** only files explicitly listed in a future task, all inside `game-777/edition-05-mothglass/`.
- **May not touch:** any other edition, any root-level file, or `.github/workflows/` without lead approval. Never edit a document governing multiple editions.
- Read this file first. Do not copy code, lore, mechanics, naming, art, or systems from another edition.

## How not to break the game
1. Run `npm test` before and after every change.
2. Never change a balance constant without a test that pins the new behavior.
3. Never edit `src/main.js` while a playtest is running.
4. Never commit generated artifacts, screenshots, build output, or `node_modules/`.
5. Report rather than “fix” anything you do not understand or anything outside the assigned files.
6. No runtime LLM calls, network fetches, notifications, paid gates, or monetization pressure.

## Required report format
- **Changed:** exact file paths and a one-line summary per file.
- **Tests run:** exact commands and pass/fail counts.
- **Unverified:** anything not tested directly (including physical-device feel or browser-specific behavior).
