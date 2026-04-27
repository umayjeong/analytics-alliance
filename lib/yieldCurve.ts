/* ── Yield Curve Bootstrapping ──────────────────────────────────
 *
 * Converts CMT par yields (as reported by FRED) into:
 *   - Bootstrapped zero-coupon spot rates
 *   - Implied annualised forward rates between consecutive maturities
 *
 * Maturities under 1 year are treated as zero coupons (T-Bill approx).
 * Integer gaps (e.g. 4Y between 3Y and 5Y) are filled via linear par
 * yield interpolation before the sequential discount-factor bootstrap.
 */

export interface ParYieldPoint {
  label: string;   // "1M", "1Y", "10Y", …
  years: number;   // maturity in years (e.g. 1/12, 0.25, 1, 10)
  parYield: number | null; // CMT rate in % (e.g. 4.25); null if unavailable
}

export interface CurvePoint {
  label:       string;
  years:       number;
  idx:         number;         // 0-based index for equal-spacing chart axis
  parYield:    number | null;  // % – observed par yield
  spotRate:    number | null;  // % – bootstrapped zero-coupon rate
  forwardRate: number | null;  // % – annualised forward to next maturity point
}

/* Linear interpolation of par yields at arbitrary year t. */
function interpParYield(
  avail: Array<{ years: number; parYield: number }>,
  t: number
): number {
  if (t <= avail[0].years) return avail[0].parYield;
  if (t >= avail[avail.length - 1].years) return avail[avail.length - 1].parYield;
  for (let i = 0; i < avail.length - 1; i++) {
    const a = avail[i], b = avail[i + 1];
    if (a.years <= t && t <= b.years) {
      const α = (t - a.years) / (b.years - a.years);
      return a.parYield + α * (b.parYield - a.parYield);
    }
  }
  return avail[0].parYield;
}

export function computeYieldCurves(raw: ParYieldPoint[]): CurvePoint[] {
  const sorted = [...raw].sort((a, b) => a.years - b.years);
  const avail  = sorted.filter(
    (p): p is ParYieldPoint & { parYield: number } => p.parYield !== null
  );

  if (avail.length < 2) {
    return sorted.map((p, i) => ({ ...p, idx: i, spotRate: null, forwardRate: null }));
  }

  const maxT  = Math.round(avail[avail.length - 1].years);
  const dfMap = new Map<number, number>(); // years → discount factor

  // Sub-1Y maturities: approximate as zero-coupon instruments
  for (const p of avail.filter((p) => p.years < 1)) {
    const y = p.parYield / 100;
    dfMap.set(p.years, 1 / Math.pow(1 + y, p.years));
  }

  // Sequential bootstrap at every integer year 1..maxT.
  // Uses actual par yield where an annual maturity is observed; linearly
  // interpolated par yield otherwise (e.g. 4Y between 3Y and 5Y).
  for (let t = 1; t <= maxT; t++) {
    const y = interpParYield(avail, t) / 100;
    let sumDF = 0;
    for (let i = 1; i < t; i++) sumDF += dfMap.get(i) ?? 0;
    dfMap.set(t, Math.max((1 - y * sumDF) / (1 + y), 1e-6));
  }

  const spotAt = (years: number): number | null => {
    const d = dfMap.get(years);
    return d ? (Math.pow(1 / d, 1 / years) - 1) * 100 : null;
  };

  // Annualised forward rate from each available maturity to the next.
  const fwdMap = new Map<number, number>();
  for (let i = 0; i < avail.length - 1; i++) {
    const t1 = avail[i].years,     t2 = avail[i + 1].years;
    const d1 = dfMap.get(t1),      d2 = dfMap.get(t2);
    if (d1 && d2) fwdMap.set(t1, (Math.pow(d1 / d2, 1 / (t2 - t1)) - 1) * 100);
  }

  return sorted.map((p, i) => ({
    label:       p.label,
    years:       p.years,
    idx:         i,
    parYield:    p.parYield,
    spotRate:    p.parYield !== null ? spotAt(p.years) : null,
    forwardRate: p.parYield !== null ? (fwdMap.get(p.years) ?? null) : null,
  }));
}

/* One-line natural-language summary of the current curve shape. */
export function curveSummary(pts: CurvePoint[]): string | null {
  const get = (label: string) =>
    pts.find((p) => p.label === label)?.parYield ?? null;

  const shortEnd = get("3M");
  const twoY     = get("2Y");
  const tenY     = get("10Y");
  const thirtyY  = get("30Y");

  if (shortEnd === null || tenY === null) return null;

  const spread = twoY !== null ? tenY - twoY : null;
  let shape = "normal";
  if (spread !== null) {
    if (spread < -0.10) shape = "inverted";
    else if (Math.abs(spread) <= 0.10) shape = "flat";
  }

  return [
    `The curve is currently ${shape}.`,
    `The short end (3M) is at ${shortEnd.toFixed(2)}%,`,
    `the 10Y is at ${tenY.toFixed(2)}%`,
    thirtyY !== null ? `, and the 30Y is at ${thirtyY.toFixed(2)}%.` : ".",
  ].join(" ");
}
