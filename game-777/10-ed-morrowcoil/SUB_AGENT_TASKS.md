# SUB_AGENT_TASKS — Edition 10: MORROWCOIL

## Queue

- **No delegated work queued.** The first playable slice is being kept deliberately small until it is playtested.
- Future tasks must name the assignee, exact permitted files, and an observable definition of done before work begins.

## Rules of engagement

- A sub-agent may touch only files explicitly listed in an assigned task, all of which must be inside `game-777/10-ed-morrowcoil/`.
- Never edit another edition or any repository-root file. Never add a shared policy, runner, convention, or cross-edition document.
- Run `npm test` before and after any change.
- Never change a balance constant without a test that pins the new behavior.
- Never edit `src/main.js` while a playtest is running.
- Never commit generated artifacts. Report rather than “fix” anything you do not understand.

## Report format

1. What changed (paths and concise summary).
2. Which tests ran and their results.
3. What could not be verified, including any device/browser limits.
