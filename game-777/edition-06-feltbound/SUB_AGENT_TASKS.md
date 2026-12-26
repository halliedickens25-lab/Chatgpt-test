# SUB_AGENT_TASKS — Edition 06: FELTBOUND

*Edition 06 only. This is the handoff channel that survives a context reset. Update the queue, engagement rules, safety rules, and report format whenever this file is touched.*

## 1. Queue

Nothing is delegated yet.

| Task | Delegate | Done means | Status |
| --- | --- | --- | --- |
| — | — | — | — |

## 2. Rules of engagement

- Work only inside `game-777/edition-06-feltbound/`. Never edit another edition or any root-level file. A future workflow is the sole exception and belongs in `.github/workflows/`; only the main agent may add it, with an Edition 06 comment and an explicit working directory for this folder.
- A delegated agent may touch only `src/game.js`, `tests/**`, `index.html`, `style.css`, and `server.js` unless a task explicitly names another file. `PROGRESS.md`, `SUB_AGENT_TASKS.md`, and `CHAT-LOG.md` are main-agent-owned.
- Never copy another edition’s lore, characters, mechanics, naming, art, code, or systems.

## 3. How not to break the game

- Run `npm test` before and after every change; report both results honestly.
- Never change a balance constant or patrol/map rule without a test that pins the new behaviour.
- Never edit `src/main.js` while a playtest is running.
- Never commit generated artifacts, dependencies, exports, screenshots, or sweep output.
- If something is not understood, report it rather than “fixing” it.

## 4. Report format

1. **What changed:** exact paths and one line per path.
2. **Tests run:** commands and before/after results.
3. **Could not verify:** anything not directly checked, including physical-device feel.
