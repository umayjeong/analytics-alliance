---
title: "Convexity in Practice: Positioning for Non-Linear Rate Outcomes"
author: "Analytics Alliance Research"
date: "2026-04-11"
category: "Fixed Income"
excerpt: "Convexity is the second-order term that duration ignores. In a volatile rate environment, the difference between a high-convexity and low-convexity portfolio is substantial — and current market pricing undercompensates for it."
---

## Why Convexity Matters More in Volatile Environments

Duration tells you how much a bond's price changes for a small, parallel shift in yields. Convexity tells you how that sensitivity itself changes as yields move. In a stable rate environment, convexity is a minor refinement. In an environment where rates move 100 to 200 basis points in either direction over a twelve-month period — which the past three years have delivered — convexity is a primary driver of outcomes.

The basic insight is this: for a non-callable bond, convexity is always positive. This means the actual price gain from a yield decline is always greater than duration alone predicts, and the actual price loss from a yield rise is always less than duration predicts. You gain more than you lose for equivalent-sized yield moves.

## Measuring the Convexity Advantage

Consider two bonds, each with a modified duration of 7. Bond A has convexity of 60 (a 20-year Treasury); Bond B has convexity of 35 (a 7-year corporate). For a 200-basis-point yield decline — roughly what occurred during the COVID flight-to-quality in early 2020 — the convexity adjustment adds approximately:

**Bond A:** 0.5 × 60 × (0.02)² = 1.2% additional return beyond the duration estimate  
**Bond B:** 0.5 × 35 × (0.02)² = 0.7% additional return

That 0.5% difference compounds meaningfully in a portfolio context, and the advantage is symmetric — it also reduces losses in a sell-off.

## Callable Bonds and Negative Convexity

Not all bonds have positive convexity. Callable bonds — where the issuer can redeem the bond early — exhibit negative convexity in a falling-rate environment. As yields fall toward the call price, the bond's price appreciation slows because the probability of early call increases. The investor faces a situation where they bear the full downside of a rate rise but give up much of the upside of a rate decline.

Mortgage-backed securities are the most common example of negative convexity in investment-grade portfolios. When rates fall, prepayments accelerate and investors receive par when they would have preferred to hold a high-coupon bond. When rates rise, prepayments slow and investors are locked into a low-coupon bond in a higher-rate world. The investor loses on both sides.

We do not hold negative-convexity instruments in our model fixed income portfolio at this stage of the rate cycle. The asymmetry works against you in both directions in a high-volatility environment.

## Building a Convexity-Aware Portfolio

Our current fixed income allocation deliberately overweights convexity relative to a passive benchmark. We achieve this primarily through longer-dated Treasuries, which carry the highest convexity per unit of duration among investment-grade instruments, and by avoiding callable corporates and agency MBS.

The trade-off is yield: Treasuries yield less than equivalent-duration corporates, and the non-callable premium is real. We view this trade-off as favorable given current conditions — tight spreads mean you are not being adequately compensated for the convexity you give up when reaching for yield in callable or structured credit.

Our [Spot Rates](/dashboard/bonds/spot) and [Duration and Convexity](/dashboard/bonds/duration) tools on the dashboard allow you to model these relationships directly with current market data.

---
*This commentary is educational and does not constitute investment advice.*
