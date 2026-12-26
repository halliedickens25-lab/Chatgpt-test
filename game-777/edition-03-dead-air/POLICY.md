# POLICY — money and AI in DEAD AIR

This is DEAD AIR's policy. It governs this game only. If another project wants a different
policy, that is that project's business.

---

## 1. Money

**The full game — every night, the true ending, all required information, all progression —
is free to finish.** Purchases are optional, disclosed, and never required for progress.

The brief for this project once asked for players to be "secretly and smartly manipulated
into paying small amounts of real money constantly". That is not built here, under any name,
and will not be. Two reasons, the practical one first.

### 1.1 It is the regulated thing, and the author is in the EU

The European Commission's **Digital Fairness Act** proposal (11 November 2026) would replace
the Unfair Commercial Practices Directive with a directly applicable regulation:

- **Art. 10(1)** — interfaces must not "deceive or manipulate consumers or otherwise
  materially distort their economic behaviour". No proof of negligence required.
- **Annex I, Part III** — a blacklist of dark patterns unfair *in all circumstances*:
  pre-ticked paid extras; false or ambiguous availability/popularity claims; presenting a
  refusal as the wrong choice; making refusal disproportionately burdensome; fake
  notifications; repeatedly re-prompting a rejected offer.
- **Art. 14** — if you sell a virtual currency, you must show the **real-money value** of
  what it buys, in the currency the player actually paid.
- **Art. 15** — paid random rewards must disclose contents and odds and be switchable off,
  and may not be offered to minors where the product is directed at them or the trader knows
  minors use it.
- **Art. 16** — pay-to-progress and pay-to-win may not be offered to minors on the same
  conditions.

Analyses note that a **PEGI/USK rating indicating suitability for under-18s is cited as an
example of a product "directed at minors"** — which is nearly every game, including a
pixel-art station game rated 12. The safe assumption is that the audience includes minors.

It is a proposal, not law, and may apply around 2028. That is exactly why the model is
chosen now: retrofitting a monetization scheme after launch costs far more than choosing a
compliant one before.

There is also a design reason specific to this game. DEAD AIR is *about* an attention
economy: its whole joke is that being interesting is dangerous. A game that says that and
then quietly optimises for spend has undercut its own thesis. The policy is the art here.

### 1.2 What we sell instead

| Product | Price | Notes |
|---|---|---|
| Browser demo — night 1 | free | the on-ramp; no account, no ads, no email wall |
| Full game | $9.99–14.99 | nights 1–7, all endings, complete |
| Supporter pack | $4.99 | cosmetic filters, soundtrack, commentary. Never affects the band |
| Expansion | $6.99 | a new set of nights and a new register |

### 1.3 Review checklist — reject if any answer is not an obvious yes

1. Can a player finish every night and see the true ending without paying?
2. Is the price visible in real currency before any commitment?
3. Is "no" a single tap, and never asked again?
4. Does the mechanic exist in the fiction, or only in a spreadsheet?
5. Would a screenshot of this screen look bad in a review?
6. Does it still behave correctly for a 14-year-old with no payment method?

Note what the fiction does for us: the shop is a room in the studio, staffed by a recorded
advert, and prices are in local currency because the station is local. A dark pattern would
have to break the fiction before it broke the policy.

## 2. AI

Models may be used **at build time** to produce static content for a human to accept or
reject: ad copy, caller lines, tape labels, localization drafts, playtest triage. Everything
shipped is committed as plain text.

Models may **not** be used at runtime, because:

- the audience *is* the intelligence, and the design promises the player can read it. A
  model's stated reasoning is not its actual computation, so its intent cannot be honestly
  displayed;
- six segments decide every frame — a network call per decision is not a mechanic, it is an
  outage;
- the night must replay identically from a seed, or none of the balance tests
  (`SYSTEMS.md` §3) mean anything;
- the game must run offline, on a phone, on battery.

### Forbidden, permanently

- Inferring anything about a player (skill, age, susceptibility, spend propensity).
- Any model influencing prices, offers, difficulty pressure, or access.
- Sending player data off-device.
- Runtime-generated text that could state a lore fact the design did not approve.
  Contradictions must be authored, not accidental.

## 3. Data and privacy

- No telemetry, no analytics SDK, no account.
- Local saves only, versioned, with a corrupt-save fallback.
- Playtest recordings stay local and are never committed.
- A player who never connects to the internet loses no functionality.

## 4. Open questions

- Paid app or free demo + one unlock? *(Test, don't guess.)*
- Does the supporter pack belong at launch, or after the first content update?
- Should the supporter filters be usable in the band, or strictly cosmetic? *(Leaning:
  cosmetic only — a filter that changes who watches is a gameplay item, and selling it would
  breach §1.)*
