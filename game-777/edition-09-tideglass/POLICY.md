# POLICY — Edition 09 (TIDEGLASS)

*Applies to edition 09 only. Does not govern any other edition in `game-777/`.*

## 1. Hard constraints (non-negotiable)

- **Fully completable for free.** Every item, every ending, every pool, and every mechanic must be reachable without paying a cent.
- **No dark patterns.** No virtual currency, no energy timers, no paid hints, no friction sold as "convenience", no nudges disguised as tips. Compliant with strict EU consumer-fairness norms by construction.
- **No notifications.** No issues, emails, webhooks, calendar alarms, or red CI badges for balance regressions. Automated loops write a file and stay silent.
- **Isolation.** No shared code, lore, assets, tables, workflows, or policy documents with any other edition.
- **No runtime AI.** All prose/barks/variants are static and authored/reviewed at build time. Zero runtime LLM cost, zero latency, deterministic offline play.

## 2. Honest monetization model (when store-ready)

- Free, complete web demo (top of funnel, no wall).
- `$9.99–$14.99` base game (Steam / full release).
- `$4.99` optional cosmetic-only supporter pack (alternate palettes / keeper sprites; zero mechanical change).
- One later `$6.99` area expansion once the base game is shipped and loved.

## 3. Data & privacy

- Zero analytics or telemetry in the client prototype.
- No Supabase clock exists yet for this edition. When created it will hold only internal heartbeat rows (`id`, `beat_at`, `source`, `note`) with RLS enabled and zero public policies, in its own project.
