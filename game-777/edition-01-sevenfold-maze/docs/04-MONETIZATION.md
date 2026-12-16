# 04 — Money

This is the most important document in the repository, because it contains the one
line the project cannot cross, and the reason is practical as well as ethical.

---

## 1. The short version

**Goal:** the game earns money because people like it, at a price they understood
before they paid.

**Not the goal:** extracting small amounts repeatedly through mechanisms the player
does not fully see.

The brief for this milestone asked, in effect, for the second thing: players
"secretly and smartly manipulated into paying small amounts of real money
constantly". That is the one part of the brief this document does not implement, and
won't be implemented later under a different name. Three reasons, in order of how
much they should matter to a solo developer who wants to make a living:

## 2. It is the regulated thing now, and the author lives in the EU

On **11 November 2026** the European Commission published its proposal for a
**Digital Fairness Act (DFA)**, which would replace the Unfair Commercial Practices
Directive with a directly applicable EU regulation. Its relevant content, per the
published analyses:

- **Article 10(1):** traders "may not design, organise or operate their online
  interfaces in a manner that is likely to deceive or manipulate consumers or
  otherwise materially distort their economic behaviour." This does *not* require
  proving a breach of professional diligence — the manipulation is the offence.
- **Annex I, Part III (points 53–62):** a blacklist of dark patterns that are unfair
  *in all circumstances* — pre-ticked paid extras, false or ambiguous availability /
  popularity claims, presenting a refusal as "the wrong choice", making refusal
  disproportionately burdensome, fake notifications, repeated prompts to reconsider
  a rejected offer.
- **Article 14:** if you sell a virtual currency, you must display the **real-money
  value** of the items it buys, in the currency the player used to buy it.
- **Article 15:** paid variable-reward systems must disclose contents and
  probabilities and be switchable off; they may not be offered to minors at all
  where the product is directed at minors or the trader knows minors use it.
- **Article 16:** pay-to-progress and pay-to-win may not be offered to minors under
  the same conditions.
- **Article 17:** tools to disable design intended to encourage compulsive or
  excessive use.

Also relevant: a **PEGI/USK rating showing suitability for under-18s is cited as an
example of a product "directed at minors"**. Almost every game has one. The safe
assumption for a solo developer is therefore: *your game is directed at minors.*

Timeline: proposal → Parliament and Council → applies roughly 12 months after entry
into force, so potentially **2028**. A game that ships in 2027–2028 and is built on
"secret, constant, small" payments would be shipping directly into an enforcement
regime designed around exactly that pattern, with refunds and penalties attached. The
author is in Berlin; EU consumer law applies to them regardless of where a store is
incorporated.

**Sources:** CMS, *The Digital Fairness Act* (Dec 2026); Mayer Brown, *New EU Digital
Fairness Act Proposal* (Nov 2026); Legal 500, *The EU Draft Digital Fairness Act*
(Nov 2026); Lexology, *Games Under Pressure* (Dec 2026). These are analyses of a
**proposal**, not final law — which is exactly why the right move is to design as if
it passes, because retrofitting a business model is far more expensive than choosing
a compliant one.

## 3. It is also the worse business, measurably

Every dark pattern has a visible short-term win and an invisible long-term cost.
For a one-person studio with no marketing budget, the invisible cost is fatal:

| Tactic | Immediate win | What it actually costs |
|---|---|---|
| Covert micro-prompts | small ARPPU bump | review score; the gap between "Mixed" and "Very Positive" is reported as a **3–5× difference in lifetime revenue** |
| Pay-to-progress pressure | conversion | refunds, chargebacks, store complaints, and the "predatory" tag on the store page forever |
| Disguised currency (gems→coins→keys) | obscures spend | DFA Art. 14 disclosure; also the #1 topic in negative reviews of mobile RPGs |
| Fake scarcity / countdowns | urgency | blacklisted outright; also the thing players screenshot and post |
| Loot boxes | whale revenue | rating changes in several territories, Apple/Google scrutiny, and a permanent age-rating ceiling |

There is a reason the games that endure in this genre (Hollow Knight, Hades, Dead
Cells, Stardew Valley, Celeste) have **no** deceptive monetization: they sold by
reputation, and reputation is the only marketing a solo developer can afford.
Manipulation optimises a metric you can only spend once.

## 4. The model we are actually building

| Product | Price | Notes |
|---|---|---|
| **Browser demo** (District I + one refraction) | Free | The on-ramp. No account, no ads, no email wall |
| **Base game** — Steam, all seven districts, full ending | $9.99–14.99 | Complete. Not a prologue. All required content included |
| **Mobile** — Android/iOS | Paid, or free demo + one IAP unlock | Never F2P with currency |
| **Supporter pack** — cosmetic palettes, soundtrack, developer commentary | $4.99 | Cosmetic only. Never sold inside the maze |
| **Expansion** — a new district + register, authored | $6.99 | Substantial, fixed price, no season pass |

Rules that are enforced in code review, not just prose:

1. Coins/currency in the game are **earned only**, never purchasable, never
   convertible to money-value ambiguity.
2. No purchase UI reachable from inside a district. The shop is a room in the hub,
   staffed by an NPC, and requires a deliberate visit.
3. Every price is shown in the player's own currency. No bundles that obscure unit
   price. No pre-selected options. Declining is one tap and never re-prompted.
4. Nothing that affects progression, difficulty, clues, drop rates, or story access
   is for sale. Not "convenience", not "time-saving".
5. No analytics on purchase behaviour beyond what the storefront requires to process
   a sale.
6. Sales and discounts are fine — announced, dated, and honest about being a discount.

## 5. What "getting rich" actually requires here

Being blunt, because this document is supposed to be useful: **this game will not
make anyone rich.** The median Steam release grosses roughly $1,100–3,500 lifetime
([08](08-MARKET-RESEARCH.md)). Only about 1.5% of releases clear $1M. A pixel-art
maze RPG from an unknown solo developer is a *craft project with a lottery ticket
attached*, and the honest expected outcome is that it earns less than the hours put
into it.

What it can realistically do, if the slice is genuinely good:

- pay back a modest production budget via a well-run demo + wishlist campaign,
- build a portfolio and an audience for the *next* game,
- and — the actual asymmetric bet — be the thing that a small, specific audience
  loves loudly enough to make the second project viable.

The plan in [06](06-ROADMAP.md) is therefore built to **fail cheaply**: prove the
hook with a browser slice before spending a year on a Steam build.

## 6. Review checklist for any monetization change

A change is rejected if any answer is not an obvious yes:

1. Can a player finish the full story without paying? *(must be yes)*
2. Is the price visible in real currency before any commitment? *(must be yes)*
3. Is "no" a single tap that is never asked again? *(must be yes)*
4. Does this mechanic exist in a MAU/ARPPU spreadsheet but not in the fiction?
5. Would a screenshot of this screen look bad in a review? *(if yes, stop)*
6. Does it still work for a 14-year-old with no payment method? *(DFA Art. 15–16)*

## 7. Open questions

- Paid mobile app at $4.99 vs free demo + $7.99 unlock: which converts better for a
  game whose demo is genuinely complete for one district? (Test, don't guess.)
- Does the supporter pack belong at launch or after a content update?
- Is a paid expansion realistic for a solo dev within 18 months, or does promising it
  create the exact expectation-pressure the project is avoiding? *(Leaning: announce
  it only when it is 80% built.)*
- Localization: sell in English first, or ship 5 languages and accept a translation
  cost that contradicts lore tone? *(Leaning: English + German first.)*
