# SUB_AGENT_TASKS.md — DEAD AIR delegation register

Every agent, contractor, or automated session adds a row here **before** editing code. No
row, no commit. Scope is this directory.

> **Honest status.** These sessions have not spawned parallel sub-agents; the available
> tooling cannot fork independent agents. Rather than fake it, this file is the delegation
> *specification* plus a log of work actually done. It is ready the moment real delegation
> exists.

---

## Correction log

| Date | What was wrong | What changed |
|---|---|---|
| 2026-12-16 | `01ed/02ed/03ed` were read as **milestones of one game**, so 03 was built as an elaboration of 01's archive concept. | 03 rebuilt as an independent concept (DEAD AIR). Naming changed to `edition-NN-codename` in Drive and git. |
| 2026-12-16 | Documentation was written to govern **all editions** — a root `README`, `EDITIONS.md`, `POLICY.md`, `AGENTS.md`, `SUB_AGENT_TASKS.md`, a root `package.json` running everyone's tests, and a CI workflow testing everyone. | All of it deleted or moved here and re-scoped to DEAD AIR only. Standing rule: **never write something that claims to govern more than this game.** The single exception is `.github/workflows/ci.yml`, which GitHub forces to the repository root — it tests this edition and nothing else, and says so in a comment. |

## Queue

| # | Task | Scope | Acceptance criteria | Status |
|---|---|---|---|---|
| T1 | Night slice: band, audience model, intrusions | `prototype/**`, `tests/**` | competent operator survives across seeds; no channel is a safe home; both band edges lethal; 27 tests green | ✅ done |
| T2 | Ten-playtester round: is the band tense or admin? | `CONCEPT.md` open questions | ≥7/10 answer "am I safe?" at a glance; ≥5/10 ask to retry unprompted | ⬜ unclaimed |
| T3 | The rig: tapes, filters, decoders | `prototype/src/**` (new modules) | a filter changes *who* watches, not only how many; both edges still lethal | ⬜ unclaimed |
| T4 | The unscheduled ad break | data + `main.js` | optional to read; never blocks play; no new mechanics | ⬜ unclaimed |
| T5 | Seven-night campaign + dawn report | `station.js`, new save module | save/restore versioned; corrupt save degrades to night 1 | ⬜ unclaimed |
| T6 | Audio: hum, switch clunk, static, the thing | new `audio.js` | muted until a user gesture; no autoplay violation; <40 kB | ⬜ unclaimed |
| T7 | Accessibility pass | `index.html`, `main.js` | playable with one switch input; band legible without colour | ⬜ unclaimed |
| T8 | Publish: repo, Steam page, wishlists | external | repo exists; page live; 1,000 wishlists in 60 days | ⛔ blocked (repo creation — see findings) |

## Rules for claiming

1. Copy a row into **Active** with your identifier and the date.
2. Name the exact files. If you need a file owned by another concern (`AGENTS.md` §3), say so
   and justify it.
3. State how a reviewer verifies success **without trusting you** — a command, a test name,
   a reproducible click path.
4. On completion, move the row to **Completed** with the verification you actually ran. If
   you could not run something, say which and why.

## Active

| Claimed | Agent | Task | Files | Verifying command |
|---|---|---|---|---|
| — | — | — | — | — |

## Completed

| Date | Agent | Task | Verification actually run |
|---|---|---|---|
| 2026-12-16 | Arena session | T1 + all docs | `npm test` → 27/27 pass, including balance invariants and a scripted playthrough; `node --check` on every module; dev server 302→200 on `/` and all six modules |
| 2026-12-16 | Arena session | Re-scoped all documentation to this edition | grep confirms no document in this directory claims to govern another project |

## Findings

| Found | Where | Severity | Note |
|---|---|---|---|
| **GitHub repository could not be created** | GitHub integration | **high** | The session token is an App installation token (`x-oauth-scopes` empty) and returns 403 on `POST /user/repos`. It can push to existing repositories only. Everything is committed locally in the working copy; the commands are in `CHAT-LOG.md` |
| Deleting the root index removed obvious navigation | repo root | low | The root now holds only `LICENSE` and directories. That is the requested behaviour; if a one-line pointer is wanted later, add it deliberately rather than as a framework |
| `PROGRESS.md` can drift from reality | this directory | medium | It is only useful if updated at the end of every session. `AGENTS.md` §4 step 7 makes that a requirement, not a courtesy |
| Balance is tuned to one autopilot | `tests/station.test.js` | medium | The scripted operator is a *reference player*, not a good one. Human playtests may find the band trivial or brutal. No amount of simulation settles this |

## Parallel-agent protocol (when it becomes available)

**Split by file, never by feature.** Two agents building "audio" and "the rig" both touch
`main.js` and produce an unreviewable merge. Split instead:

- Agent A: one rules module plus its tests.
- Agent B: documentation only.
- Agent C: a brand-new isolated module with a declared interface.

**Contract first.** Write the signature and its test before the implementation; land the
failing test; then let an agent make it pass. "Done" becomes mechanically checkable and the
agent cannot redefine success.

Every parallel agent gets: `AGENTS.md`, this file, exactly one branch (`task/<slug>`), an
explicit list of what it must not touch, and no merge rights.
