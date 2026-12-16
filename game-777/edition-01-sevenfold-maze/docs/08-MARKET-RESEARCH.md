# 08 — Market reality

The point of this document is to make the plan *decisions-ready*. It contains the
numbers you would rather not look at, because a plan built on flattering numbers is
how a year disappears.

All figures are **third-party estimates** (Gamalytic, VG Insights, SteamDB,
GameDiscoverCo, Alinea), modelled from review counts and list prices. They are noisy
and they disagree with each other. Treat them as orders of magnitude, not facts.

---

## 1. The shape of the market

- **~20,000 games released on Steam in 2025** (Chris Zukowski: 20,282; SteamDB:
  ~19,100 tracked; GameDiscoverCo: 20,558). About 55 per day.
- **Just over 300 games grossed more than $1M** — roughly **1.5%** of releases.
- Steam had its best revenue year ever (~**$16.2B** gross through November 2025). The
  median game saw essentially none of it.
- Of ~19,100 tracked 2025 releases: ~2,200 got **zero reviews**; ~7,100 got 1–9;
  ~8,600 got 10–499; **~1,200 (≈6%) cleared 500+ reviews**.

**Read:** the distribution is not a bell curve, it is a power law with a floor at zero.
The most likely outcome for a good game from an unknown developer is *invisibility*,
not failure of quality.

## 2. What a median actually is here

Three widely-quoted numbers that describe the same genre and differ by **an order of
magnitude** — this is the single most useful thing to internalise:

| Figure | What it measures | Value |
|---|---|---|
| Median lifetime gross, **all** paid Steam games | every release with ≥1 review | **~$1,100–3,500** |
| Median lifetime gross, **roguelike** (all reviewed releases) | genre, unfiltered | **~$30,000** |
| Median revenue, **pixel-art** games that cleared **500+ reviews** | top ~5% of pixel-art releases | **~$469,000** (roguelite tag) |

Same genre label. Same word, "median". A ~15× spread depending on the filter. Any
pitch that quotes the third number as "what roguelikes make" is lying, usually to
itself.

**Implication:** the plan should target the *second* row as a good outcome and treat
the third as the lottery it is.

## 3. The pixel-art / RPG signal

- Between Aug 2023 and Aug 2025, **6,422 pixel-art games** released on Steam. Of those,
  **343 (5%) reached 500+ reviews.** 95% did not.
- Among games with 500+ reviews, tag "success index" vs the pixel-art baseline:

| Tag | Titles | Success index | Median revenue |
|---|---|---|---|
| RPG | 130 | 2.56 | ~$422,750 |
| Roguelite | 75 | 2.53 | ~$469,465 |
| Roguelike | 82 | 2.31 | ~$420,721 |
| Singleplayer | 248 | — | ~$358,633 |

- **Self-published vs externally published** (500+ review cohort): median
  **$260.7k self** vs **$426.6k external** (~1.6×). 75th percentile $694k vs $1.20M;
  90th $2.37M vs $2.93M.

**Read:** the design is in the right neighbourhood — pixel-art + RPG + roguelite is the
highest-yield combination that this team can plausibly execute. The penalty for being
self-published is real but not fatal; a publisher mostly buys marketing, which is the
thing a solo dev cannot do alone.

## 4. Wishlists are the actual product

- First-week sales as a share of launch wishlists: **~10.5% median** (GameDiscoverCo,
  ~420 games) to **~22%** (Gamalytic, ~700 games). Launch-day figures quoted at
  15–20%; first-year conversion at 40–60%.
- Rules of thumb used by working developers: **10,000 wishlists ⇒ ~1,000–2,000
  first-week sales**; **3,000 wishlists** is roughly the floor for a launch that pays
  for itself.

**Read:** a wishlist is worth roughly **$0.80–1.20** in eventual net revenue for a
$12–15 game. This makes the browser demo the highest-leverage engineering work in the
project — more valuable than any feature on the roadmap.

## 5. Reviews are a revenue multiplier, not a vanity metric

- The difference between a **"Mixed"** and a **"Very Positive"** rating is reported at
  **3–5× lifetime revenue**. Valve says score doesn't gate algorithmic visibility above
  40% positive — the effect is buyers reading the label.
- ~608 of 20,282 games reached 1,000 reviews in 2025.

**Read:** this is the strongest argument in the whole document against deceptive
monetization. It converts a revenue multiplier of 3–5× into a coin-flip on the review
label, in exchange for a small ARPPU bump. The math is not close.

## 6. What this means for GAME 777, specifically

**Net per copy:** $14.99 list − 30% Steam − refunds/regional pricing ≈ **$8–9 net**.
At $9.99, ~$5.50–6 net.

| Scenario | Wishlists | First-year copies | Net to developer |
|---|---|---|---|
| Invisible (the median outcome) | <500 | <300 | **< $2,000** |
| Modest success | 3,000 | ~2,500 | **~$20,000** |
| Good | 10,000 | ~9,000 | **~$75,000** |
| Hit (top ~1%) | 40,000+ | 60,000+ | **$500,000+** |

Against **12–18 months** of part-time work plus $2–6k of contracted art/audio.
The "modest success" row is a sideways move financially; the "good" row is a year's
income; the hit row is the lottery.

**Therefore:** the project is worth doing if and only if it is *also* worth doing as
craft — a portfolio piece, a calling card, and a genuinely nice thing to have made.
Anyone who needs the hit row to justify the work should stop now, and that is not
cynicism, it is the actual expected value.

## 7. What needs to be true for this to work

1. The hook is legible in **six seconds** on a store page (a GIF of a corridor
   refracting into a bullet-dodge, with brackets bristling).
2. There is a **free, complete-feeling, instantly playable** browser demo on day one of
   the store page — because that's the only marketing budget available.
3. The game is **finishable in 6–10 hours**, which is the sweet spot for a $12 pixel-art
   RPG and lets reviews say "worth the price".
4. It launches at **Very Positive**, not Mixed (see §5).
5. It ships in **English + German** at minimum (largest low-cost EU markets).
6. Steam Next Fest demo runs with 3,000+ wishlists already banked.

If (1) or (2) fails, the other four do not matter.

## 8. Comparables worth studying (not copying)

| Game | Why it's relevant |
|---|---|
| **Inscryption** | genre-shifting as the *point*, handled so the shift delivers narrative — proof the idea can be art, not gimmick |
| **Hades** | telegraphing enemy intent at scale; "fair" difficulty as a design identity |
| **Tunic** | optional depth (the manual) that rewards lore players without gating others |
| **Dead Cells** | pixel-art + roguelite economics; what a well-marketed version of this genre's ceiling looks like |
| **Doom: The Dark Ages** | genre registers within one game — the reference the brief cited; note it survives on budget, which we don't have |
| **Animal Well** | one developer, dense secrets, no hand-holding, huge word-of-mouth — the model for the lore layer |

## 9. Honest counter-arguments to this whole plan

- **"Pixel-art roguelites are saturated."** True. 6,422 pixel-art releases in two years.
  The only defence is a hook you can *see* in a GIF and a demo you can play in a tab.
- **"Genre-mixing is a known flop pattern."** Also true — most multi-genre games do each
  genre worse than a specialist. The counter is the translation table
  ([01](01-GAME-DESIGN.md) §1.1): one build, many registers. If that doesn't land in
  playtests, this argument wins.
- **"AI-driven games are a red flag for buyers."** Yes — which is exactly why the
  runtime AI here is a 120-line utility function and the store page says so. The
  decision model is a *fairness* feature, not a marketing feature.
- **"You cannot compete with studios that have a marketing budget."** Correct. You can
  only compete on being *unusually legible* and *unusually fair*, which are the two
  things this design is organised around.

## 10. Sources

- Jordan / OP Game Marketing — *So You're Making a Pixel Art Game?* (Sep 2025):
  6,422 pixel-art releases, 5% clearing 500+ reviews, tag success indices, publisher
  effect. <https://opgamemarketing.substack.com/p/so-youre-making-a-pixel-art-game>
- Steam Page Analyzer — *The Median Steam Game in 2026* (Nov 2026): median lifetime
  gross, genre medians, review buckets, 1.5% clearing $1M.
  <https://www.steampageanalyzer.com/blog/median-steam-game-2026>
- Steam Page Analyzer — *How Many Copies Do Indie Games Sell?* (Nov 2026): 200–400
  median copies; genre copy ranges. <https://www.steampageanalyzer.com/blog/indie-game-sales-statistics>
- Generalist Programmer — *How to Make Money Selling Games on Steam* (Mar 2026):
  Steam revenue tiers, wishlist conversion, review-score elasticity.
  <https://generalistprogrammer.com/tutorials/how-to-make-money-selling-games-on-steam-guide>
