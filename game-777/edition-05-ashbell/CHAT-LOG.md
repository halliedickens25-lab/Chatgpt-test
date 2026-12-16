# CHAT-LOG — Edition 05 (ASHBELL)

*Decision history, corrections received, dead ends that must not be retried. Scoped to edition 05.*

## 2026-12-16 — Session 1

- **Edition number = 05.** The brief says create "the next two digit edition number" and names `edition05_beat`; the Drive census shows `edition-01-sevenfold-maze`, `edition-02-open`, `edition-03-dead-air`, `edition-04-brine-bell` (04 is active, its Session 1 done today). The brief's §10 line "scoped to edition 04 only" is stale copy-paste — the Drive doc `04ed — starting prompt (hardened)` is literally edition 04's brief ("Create edition-04-<codename>"). Everything in this edition is scoped to **edition 05**.
- **Title/codename: ASHBELL** — author's pick from the session-start questions. Similarity to edition 04's "BRINE BELL" flagged (consecutive "bell" titles brush the no-shared-naming-conventions rule); the author can rename before the store page, the folder keeps the codename either way.
- **Author inputs (asked once, at the start):** game name = ASHBELL for now; time = 12+ h/week; primary target = phone. → deadline 2027-01-27.
- **Dead end — do not retry:** the GitHub repo `main` contains only `Test.md`; there is no repo history for editions 01–04 to mine. All prior edition material lives in Drive, read for method only.
- **Dead end — do not retry:** `POST /user/repos` returns 403 (App installation token lacks repo-creation rights). The brief says so; no need to rediscover it.
- **Do not retry:** building an external "wake the agent" trigger. Nothing outside the sandbox can start an agent session; Google Calendar cannot repeat more often than daily. Continuity comes from `PROGRESS.md` "Next up", and a scheduled workflow that runs real work and writes results to a file (built later, inert until merged to `main`).
- **Do not:** write to Supabase projects `Minime` (paused, someone else's, never restore) or `dead-air-clock` (edition 03's, read-only reference). Edition 05 gets its own project later.
- **Scope discipline (Session 1):** folders + PROGRESS + SUB_AGENT_TASKS + one playable room. No design doc over one page. No Supabase, no workflow, no maze rule (Session 2).

## 2026-12-16 — Session 2

- **Maze rule named: THE WICK ROAD.** Walking burns wick per pixel; wick out ⇒ TAKEN (the dark's tithe); the door pays out a full tank. Standing still and pushing walls are free. Reason: movement-linked cost makes *route choice* the decision (risk vs fuel) instead of a reflex timer; it also gives the door-a-toll fiction its currency shape (light) without adding a second resource yet.
- **Decision node 1 named: THE HOLLOW'S TITHE.** One sentence, kept verbatim in `tests/tithe.test.js`: *if the Hollow is near when you reach the door, it takes its tithe out of the payout — you enter the next vault one cut dimmer.* Near = strictly inside 48px. The word "tithe" is reserved for this node; failure screens say "the light went out" / "the Hollow has you" instead, so the retelling name stays unique.
- **Check order authored (do not re-litigate casually):** wick-out → contact → door. Being caught is never a tithe; dying on the threshold is TAKEN. All pinned by tests.
- **Correction loop worked:** the first Session 2 test run surfaced that a Session 1 test's *expectation* was wrong (oversized diagonal input into a pillar — collision was right). Rule reaffirmed: fix the test when the behaviour is authored, never bend behaviour to a bad assertion.
- **Not built on purpose (queue discipline):** nodes 2–5 wait for ten minutes of human play (they should react to what play feels like). Supabase clock, AUTONOMY.md, workflow, fairness sweep all queued in PROGRESS §4. No design doc was written; the concept sentence lives in PROGRESS §1.
- **Candidate dead end, recorded early:** if the wick pressure feels like a reflex timer rather than a route decision in Session 3 play, the fix is to raise `WICK_MAX` and make routes differ more in length (geometry), not to add wick pickups (that would be a second system).
