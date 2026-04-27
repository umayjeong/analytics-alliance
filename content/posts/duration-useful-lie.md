---
title: "Duration Is Not Risk — But It's a Useful Lie"
author: "Analytics Alliance Research"
date: "2026-04-10"
category: "Fixed Income"
excerpt: "Modified duration is the most widely-used risk measure in fixed income. It is also a linear approximation of a non-linear relationship. Understanding where it lies is as important as knowing how to use it."
---

## What Duration Actually Measures

Modified duration tells you, approximately, how much a bond's price will change for a 1% (100 basis point) move in yield. A bond with a modified duration of 7 will lose roughly 7% of its price if yields rise 100 basis points, and gain roughly 7% if yields fall 100 basis points.

The key word is *approximately*. Duration is derived by taking the first derivative of the bond pricing equation with respect to yield — it is, by construction, a tangent line drawn at the current yield. For small yield moves in either direction, this linear approximation is quite accurate. For large moves, it is not.

This is not a flaw in the concept. It is a mathematical reality of using a local linear approximation for a globally non-linear function. The bond price-yield relationship is a curve, and duration maps a line to that curve at a single point.

## Where Duration Breaks Down

**Large yield shifts.** If yields move 200 or 300 basis points — entirely plausible in a rate shock — the duration estimate understates price gains on the way down and overstates price losses on the way up. This is because the actual price-yield curve is convex (bowed toward the origin). Duration ignores this convexity. A 30-year zero-coupon Treasury has a modified duration close to 30 and dramatic convexity; relying on duration alone in a volatile rate environment systematically misprices the upside.

**Callable bonds.** When a bond is callable, the issuer has the right to redeem it early. As yields fall and the bond approaches its call price, the effective duration shortens because the probability of early redemption rises. This gives callable bonds *negative convexity* in the most relevant rate scenario — the bond does not participate fully in a falling-rate rally. Duration without convexity adjustment dramatically overstates the price sensitivity of callable bonds when rates decline.

**Credit spread widening.** Modified duration measures interest rate sensitivity, not credit sensitivity. When spreads widen on a corporate bond, the price falls in a way that duration alone does not predict. Duration and spread duration are distinct concepts, and conflating them is a common source of error in multi-sector fixed income portfolios.

## The Convexity Adjustment

The correct second-order approximation adds a convexity term:

$$\Delta P \approx -D \cdot \Delta y + \frac{1}{2} \cdot C \cdot (\Delta y)^2$$

where *D* is modified duration, *C* is convexity, and Δy is the change in yield. Convexity is always positive for non-callable bonds, meaning the actual price change is always *better* than duration alone predicts — you gain more on a rally than you lose on a sell-off of equal magnitude. For callable bonds, convexity can be negative in certain yield ranges, and the adjustment runs the other way.

Analytics Alliance's fixed income models always carry both duration and convexity, and our stress tests include parallel shifts of ±300 basis points to expose the non-linear exposure that duration masks.

---
*This commentary is educational and does not constitute investment advice. The formula above uses standard bond mathematics; see your fixed income textbook of choice for derivation.*
