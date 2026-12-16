# CHAT-LOG — Edition 09 (TIDEGLASS)

*Decision history, corrections, and dead ends not to retry. Scoped to edition 09 only.*

## 2026-12-16 — Session 1 (bootstrap)

- **Asked (once, at the start):** edition number, title, time/week, primary target.
- **Author answered:** edition **09** (custom `9`), title **TIDEGLASS**, **5–8 hrs/week**, **mobile phone portrait**.
- **Census before touching anything:** Drive `game 777` holds 01–04 plus two Edition-05 drafts (`edition-05-ashbell`, `edition-05-mothglass`) and `edition-06-feltbound`, all with open PRs (#3, #4, #5) but none merged. Repo `main` holds only `edition-04-brine-bell`. `edition-02-open` holds only `PHASE_02.md` (reserved — left untouched). Chose **09** per author pick; 07–08 left free; no existing folder, PR, or Supabase project touched.
- **Delivered:**
  - Drive folder `edition-09-tideglass` (`1j1v_-PBZEj4u3c6fI-HPtQJBcZTopbpN`) inside `game 777`.
  - Repo folder `game-777/edition-09-tideglass/` with zero-dependency 9×11 Pool 00 prototype (`WADE`, Glass Eel fixed patrol, `SWEPT`, tide-gate), touch-first controls, 11 passing tests.
  - Docs: `PROGRESS.md`, `SUB_AGENT_TASKS.md`, `CHAT-LOG.md`, `POLICY.md`, `AGENTS.md`, `AUTONOMY.md`, `CONCEPT.md` (1 page), `README.md`.
- **Dead ends not to retry:**
  - Do not attempt `POST /user/repos` (App token lacks repo-create rights; returns 403).
  - Do not create Google Calendar events for sub-daily cadence (rejected by API).
  - Do not touch `Minime` (`fzrfuckydeerxaqxjwbw`), `dead-air-clock` (`fhenjjipflnidvbmovvn`), or `brine-bell-clock` (`uzspcnhclqgrsvhgfuxv`).
  - Do not promise that a cron job can launch a new agent session.
  - Do not create a Supabase clock or workflow in Session 1 (brief §6: never build two things at once; queued in PROGRESS §4.4).
