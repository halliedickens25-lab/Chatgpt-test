# 07 — Project management

Written for a very small team that must not fool itself. If a practice here stops
being useful, delete it — but delete it deliberately, in the decision log.

---

## 1. Where things live

| Artefact | Home | Why |
|---|---|---|
| Source of truth for code & docs | this repo (`main`) | versioned, reviewable, agent-readable |
| Milestone planning & narrative docs | Google Drive `game 777/NNed` | readable by non-technical collaborators |
| Work items | GitHub Issues, one per `SUB_AGENT_TASKS.md` row | traceable to a branch and a PR |
| Decisions | §7 below (append-only table) | the "why" outlives the "what" |
| Playtest recordings | local, **never committed** | player privacy; `.gitignore` covers it |

Duplicating content between Drive and the repo is a known cost. The rule: **the repo
wins on conflict**, and a Drive doc that contradicts the repo gets a header note
saying so (as `docs/01` does for the `01ed` brief).

## 2. The weekly ritual (60 minutes, once a week, non-negotiable)

1. **Play the current build for 10 minutes.** Not "check it runs" — play it.
2. **Read the gate for the current milestone out loud.** Are we closer?
3. **Pick at most 3 work items.** Not 5. Three.
4. **Write the week's single question.** e.g. "Is the second refraction legible on a
   phone?" Everything else is secondary to answering it.
5. **Log any decision** in §7. Two lines minimum.

If a week is missed, the ritual is not "made up later". It is skipped.

## 3. Work-in-progress limit

**One feature in flight, plus documentation.** Two code features at once means neither
is tested, and this project's quality bar is entirely about the games being *fair* and
*readable* — both of which need finishing attention.

Exception: art/audio assets can run in parallel with code, because they don't touch
the same files (see the ownership table in `AGENTS.md`).

## 4. Definition of Done

An item is done only when **all** of these are true:

- [ ] Acceptance criteria in `SUB_AGENT_TASKS.md` are met.
- [ ] `npm test` passes, and at least one test would fail without the change.
- [ ] The determinism guard in CI passes.
- [ ] Played on: desktop keyboard, and touch (real device or emulation).
- [ ] No new tunable number was introduced without a comment explaining its range.
- [ ] Docs updated if behaviour, policy, or the decision log changed.
- [ ] The change was reviewed by a human (or by a second agent told to *try to break
      it*, with the findings pasted verbatim).

## 5. Issue labels

`gate` (blocks a milestone) · `bug` · `design` · `content` · `tech-debt` ·
`policy` (needs the monetization checklist) · `good-first-task` (safe for a new agent)
· `do-not-automate` (requires human judgement, e.g. tone, balance, canon).

`policy` and `do-not-automate` items are never assigned to an autonomous agent.

## 6. Playtest protocol

The most valuable 20 minutes in the project. Rules:

- **Say nothing** after "here's the game, play until you want to stop."
- Do not explain the refraction. If it needs explaining, that's the finding.
- Record the screen and note timestamps of: first confusion, first death, first
  "oh", and the moment they stop.
- Ask exactly three questions afterwards:
  1. "What were you trying to do?" *(tests intent vs design)*
  2. "What did you think the brackets meant?" *(tests the telegraph)*
  3. "What would you have done with one more minute?" *(tests pull)*
- **Never ask "did you like it."** It produces a polite lie and no information.
- Write the findings down within an hour, including the ones that sting.

Sample size: **5 people per round** tells you about 80% of usability problems. Ten
tells you if the idea lands. Do not run 50; run 5, fix, run 5 again.

## 7. Decision log (append-only)

| # | Date | Decision | Why | Reversible? |
|---|---|---|---|---|
| D1 | 2026-12-16 | Vanilla web prototype before any engine | cheapest path to stranger-feedback; can be deleted without loss | yes (that's the point) |
| D2 | 2026-12-16 | Enemy AI = 1-ply utility model, telegraphed | determinism, cost, fairness-by-construction ([03](03-SYSTEMS-AI.md)) | no (core identity) |
| D3 | 2026-12-16 | No LLM at runtime; models only in the content pipeline | latency, cost, non-determinism, unshowable intent | no (policy) |
| D4 | 2026-12-16 | Base game free of paid progression; no loot boxes | DFA Art. 15–16; review-score elasticity; the author is in the EU | no (policy) |
| D5 | 2026-12-16 | Refraction = state transition, not per-level genre swap | keeps avatar/build/inventory continuous; enables incremental registers | yes, with rework |
| D6 | 2026-12-16 | No npm dependencies in the prototype | contributor legibility; immunity to dependency rot | yes, with a logged reason |
| D7 | 2026-12-16 | Branches `01ed/02ed/03ed` mirror Drive folders; `main` is trunk | one home per work package in each tool | yes |

## 8. Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Refraction reads as a minigame collection | medium | fatal to the concept | M3 gate; two registers max at launch |
| Solo dev stalls after M3 (the classic failure) | **high** | project dies unfinished | fail cheap; M1–M3 are portfolio-complete; no public promises before M3 |
| Telegraph unreadable at 16 px on a phone | medium | core idea lost | measure at M4 on a real device; brackets are shape-based, not colour |
| Art cost balloons | high | delays ship | placeholder art until M4; one contractor, fixed scope per district |
| Store page gets no traction | high | no revenue | browser demo as top of funnel from day one; Next Fest; seeded-district sharing |
| Scope creep via "crazy ideas" (this doc set has ten of them) | **high** | delayed indefinitely | ideas are logged in [01](01-GAME-DESIGN.md) §5 and stay there until a milestone gate passes |
| Burnout | medium | ends the project | weekly ritual includes *playing*; 6-week max crunch; ship small |

## 9. Money and time, plainly

- **Cash costs** to reach a Steam demo: ~$100 (Steam fee) + optional art/audio
  contractor (the real cost; budget $2–6k for a demo's worth) + $0 tooling.
- **Opportunity cost** is the dominant cost. 12–18 months part-time at the M2–M6 scope.
- **Expected revenue** for a good-but-unknown pixel-art maze RPG is low four figures to
  low five figures ([08](08-MARKET-RESEARCH.md)). The project is justified as craft +
  portfolio + a shot, not as income.
- **Do not quit a job for this** before M3's gate passes. That is the single most
  expensive decision available and it is entirely avoidable.

## 10. Open questions

- Is a public devlog worth the hours? (Leaning: yes, but as *gifs of the telegraph*,
  because that is the one thing that's visually distinctive.)
- Should contractors get read access to the repo, or file drops? (Leaning: read access
  + PR-only, signed contract, no push to `main`.)
- At what point does the Drive/repo duplication become worse than the readability
  benefit? (Revisit at M4; probably retire Drive docs then.)
