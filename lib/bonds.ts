export interface BondPriceParams {
  faceValue: number;
  couponRate: number;       // annual decimal (0.05 = 5%)
  yearsToMaturity: number;
  ytm: number;              // annual decimal
  paymentsPerYear: 1 | 2;
}

export interface CashFlowRow {
  period: number;
  time: number;             // years
  amount: number;           // coupon [+ face on last period]
  pvFactor: number;         // 1 / (1 + periodicYtm)^period
  presentValue: number;
}

export type BondStatus = "premium" | "par" | "discount";

export interface BondPriceResult {
  price: number;
  cashFlows: CashFlowRow[];
  status: BondStatus;
}

export function bondPrice({
  faceValue,
  couponRate,
  yearsToMaturity,
  ytm,
  paymentsPerYear,
}: BondPriceParams): BondPriceResult {
  const periodicCoupon = (couponRate * faceValue) / paymentsPerYear;
  const periodicYtm = ytm / paymentsPerYear;
  const totalPeriods = Math.round(yearsToMaturity * paymentsPerYear);

  const cashFlows: CashFlowRow[] = [];
  let price = 0;

  for (let t = 1; t <= totalPeriods; t++) {
    const isLast = t === totalPeriods;
    const amount = isLast ? periodicCoupon + faceValue : periodicCoupon;
    const pvFactor =
      periodicYtm === 0 ? 1 : 1 / Math.pow(1 + periodicYtm, t);
    const presentValue = amount * pvFactor;
    cashFlows.push({ period: t, time: t / paymentsPerYear, amount, pvFactor, presentValue });
    price += presentValue;
  }

  const diff = couponRate - ytm;
  const status: BondStatus =
    Math.abs(diff) < 1e-9 ? "par" : diff > 0 ? "premium" : "discount";

  return { price, cashFlows, status };
}

/* ── YTM Solver (bisection) ─────────────────────────────────── */

export interface SolveYTMParams {
  marketPrice: number;
  faceValue: number;
  couponRate: number;
  yearsToMaturity: number;
  paymentsPerYear: 1 | 2;
  tolerance?: number;
  maxIterations?: number;
}

export interface IterationRow {
  step: number;
  low: number;
  high: number;
  mid: number;
  priceAtMid: number;
}

export interface SolveYTMResult {
  ytm: number;
  iterations: IterationRow[];
  converged: boolean;
  verificationPrice: number;
}

export function solveYTM({
  marketPrice,
  faceValue,
  couponRate,
  yearsToMaturity,
  paymentsPerYear,
  tolerance = 1e-6,
  maxIterations = 100,
}: SolveYTMParams): SolveYTMResult {
  const computePrice = (ytm: number) =>
    bondPrice({ faceValue, couponRate, yearsToMaturity, ytm, paymentsPerYear }).price;

  let low = 0.0001;
  let high = 1.0;
  const iterations: IterationRow[] = [];
  let mid = (low + high) / 2;
  let converged = false;

  for (let step = 1; step <= maxIterations; step++) {
    mid = (low + high) / 2;
    const priceAtMid = computePrice(mid);
    iterations.push({ step, low, high, mid, priceAtMid });
    if (Math.abs(priceAtMid - marketPrice) < tolerance) { converged = true; break; }
    if (priceAtMid > marketPrice) low = mid; else high = mid;
  }

  return { ytm: mid, iterations, converged, verificationPrice: computePrice(mid) };
}

/* ── Duration & Convexity ───────────────────────────────────── */

export interface DurationMetrics {
  price: number;
  macaulayDuration: number;  // years
  modifiedDuration: number;  // years (price sensitivity per unit Δy)
  dollarDuration: number;    // = modifiedDuration × price
  dv01: number;              // = dollarDuration × 0.0001 (price Δ per 1bp)
  convexity: number;         // years²
}

/**
 * Single-pass computation of all duration & convexity metrics.
 * t in the summations runs over periods (1..T); results are annualised.
 */
export function bondDurationMetrics(params: BondPriceParams): DurationMetrics {
  const { ytm, paymentsPerYear } = params;
  const periodicYtm = ytm / paymentsPerYear;
  const { price, cashFlows } = bondPrice(params);

  let macSum = 0;
  let convSum = 0;

  for (const cf of cashFlows) {
    const t = cf.period;
    // Macaulay: Σ t · CF_t/(1+y)^t — cf.presentValue already is CF_t/(1+y)^t
    macSum += t * cf.presentValue;
    // Convexity: Σ t(t+1) · CF_t/(1+y)^(t+2)
    convSum += t * (t + 1) * cf.amount / Math.pow(1 + periodicYtm, t + 2);
  }

  // Annualise: divide period-based results by n (or n²)
  const macD = (macSum / price) / paymentsPerYear;
  const modD = macD / (1 + periodicYtm);
  const dolD = modD * price;
  const conv = (convSum / price) / (paymentsPerYear * paymentsPerYear);

  return {
    price,
    macaulayDuration: macD,
    modifiedDuration: modD,
    dollarDuration: dolD,
    dv01: dolD * 0.0001,
    convexity: conv,
  };
}

// Individual exports (delegate to single-pass function above)
export function macaulayDuration(p: BondPriceParams): number {
  return bondDurationMetrics(p).macaulayDuration;
}
export function modifiedDuration(p: BondPriceParams): number {
  return bondDurationMetrics(p).modifiedDuration;
}
export function dollarDuration(p: BondPriceParams): number {
  return bondDurationMetrics(p).dollarDuration;
}
export function convexity(p: BondPriceParams): number {
  return bondDurationMetrics(p).convexity;
}

/**
 * Returns the estimated ΔP/P (fraction, not %) for a given yield shift.
 * Caller multiplies by P to get dollar change, or by 100 for %.
 */
export function priceChangeApproximation(
  modDur: number,
  conv: number,
  deltaY: number           // annual decimal (e.g. 0.01 = 100bps)
): { durationOnly: number; durationConvexity: number } {
  return {
    durationOnly:      -modDur * deltaY,
    durationConvexity: -modDur * deltaY + 0.5 * conv * deltaY * deltaY,
  };
}

/* ── Spot Rate Bootstrapping ────────────────────────────────── */

export interface BootstrapBond {
  maturity: number;    // positive integer (years)
  couponRate: number;  // annual decimal (0.05 = 5%)
  faceValue: number;
  price: number;       // market price
}

export interface SpotRateRow {
  maturity: number;
  spotRate: number;        // annual decimal
  discountFactor: number;  // 1 / (1 + s_t)^t
  calculationSteps: string[];
}

/**
 * Bootstrap spot rates from a set of coupon bonds.
 * Bonds must have consecutive integer maturities beginning at 1 (1, 2, 3, …).
 * Annual coupons assumed.
 *
 * Formula for each new maturity n:
 *   s_n = ( (C + F) / (P_n − Σ_{t=1}^{n−1} C/(1+s_t)^t) )^(1/n) − 1
 */
export function bootstrapSpotRates(bonds: BootstrapBond[]): SpotRateRow[] {
  const sorted = [...bonds].sort((a, b) => a.maturity - b.maturity);
  const spotRates: number[] = [];
  const results: SpotRateRow[] = [];

  const f2  = (x: number) => x.toFixed(2);
  const f4  = (x: number) => x.toFixed(4);
  const f6  = (x: number) => x.toFixed(6);
  const pct = (x: number) => `${(x * 100).toFixed(4)}%`;

  for (let i = 0; i < sorted.length; i++) {
    const { maturity: n, couponRate, faceValue, price } = sorted[i];
    const C      = couponRate * faceValue;   // annual coupon cash flow
    const lastCF = C + faceValue;
    const steps: string[] = [];

    if (i === 0) {
      // First bond: single cash flow, direct solve
      const s = Math.pow(lastCF / price, 1 / n) - 1;
      steps.push(`Single cash flow bond — solve directly:`);
      steps.push(`  s${n} = ( (C + F) / P )^(1/${n}) − 1`);
      steps.push(`      = ( (${f2(C)} + ${f2(faceValue)}) / ${f2(price)} )^(1/${n}) − 1`);
      steps.push(`      = ( ${f2(lastCF)} / ${f2(price)} )^${n === 1 ? "1" : `(1/${n})`} − 1`);
      steps.push(`      = ${f6(lastCF / price)}${n === 1 ? "" : `^(1/${n})`} − 1`);
      if (n > 1) steps.push(`      = ${f6(Math.pow(lastCF / price, 1 / n))} − 1`);
      steps.push(`  → s${n} = ${pct(s)}`);
      spotRates.push(s);
      results.push({ maturity: n, spotRate: s, discountFactor: 1 / Math.pow(1 + s, n), calculationSteps: steps });
      continue;
    }

    // Bootstrap: strip known-spot-rate coupon PVs from price
    let pvSum = 0;
    steps.push(`Discount intermediate coupons using known spot rates:`);

    for (let j = 0; j < i; j++) {
      const s_j = spotRates[j];
      const t_j = sorted[j].maturity;
      const pv  = C / Math.pow(1 + s_j, t_j);
      pvSum += pv;
      steps.push(`  C at t=${t_j}: ${f2(C)} / (1 + ${pct(s_j)})^${t_j}`
        + ` = ${f2(C)} / ${f4(Math.pow(1 + s_j, t_j))} = ${f4(pv)}`);
    }

    steps.push(``);
    steps.push(`  Σ PV(coupons, t=1..${n - 1}) = ${f4(pvSum)}`);

    const remaining = price - pvSum;

    if (remaining <= 0) {
      steps.push(`  ERROR: Remaining = ${f4(remaining)} ≤ 0. Check inputs.`);
      spotRates.push(NaN);
      results.push({ maturity: n, spotRate: NaN, discountFactor: NaN, calculationSteps: steps });
      continue;
    }

    const ratio = lastCF / remaining;
    const s     = Math.pow(ratio, 1 / n) - 1;

    steps.push(``);
    steps.push(`  Remaining = P${n} − Σ PV(coupons)`);
    steps.push(`            = ${f2(price)} − ${f4(pvSum)} = ${f4(remaining)}`);
    steps.push(``);
    steps.push(`  s${n} = ( (C + F) / Remaining )^(1/${n}) − 1`);
    steps.push(`      = ( (${f2(C)} + ${f2(faceValue)}) / ${f4(remaining)} )^(1/${n}) − 1`);
    steps.push(`      = ( ${f2(lastCF)} / ${f4(remaining)} )^(1/${n}) − 1`);
    steps.push(`      = ${f6(ratio)}^(1/${n}) − 1`);
    steps.push(`      = ${f6(Math.pow(ratio, 1 / n))} − 1`);
    steps.push(`  → s${n} = ${pct(s)}`);

    spotRates.push(s);
    results.push({ maturity: n, spotRate: s, discountFactor: 1 / Math.pow(1 + s, n), calculationSteps: steps });
  }

  return results;
}

/* ── Forward Rates ──────────────────────────────────────────── */

export interface SpotRateInput {
  maturity: number;  // positive integer (years)
  spotRate: number;  // annual decimal
}

export interface ForwardRateRow extends SpotRateInput {
  oneYearForward: number | null; // null for the last maturity (no t+1 exists)
}

/**
 * Compute one-year forward rates from an array of spot rate inputs.
 * f_t = (1 + s_{t+1})^{t+1} / (1 + s_t)^t − 1
 * The last maturity has no successor, so its oneYearForward is null.
 */
export function oneYearForwardRates(spots: SpotRateInput[]): ForwardRateRow[] {
  const sorted = [...spots].sort((a, b) => a.maturity - b.maturity);
  return sorted.map((row, i) => {
    if (i === sorted.length - 1) return { ...row, oneYearForward: null };
    const next = sorted[i + 1];
    const f =
      Math.pow(1 + next.spotRate, next.maturity) /
        Math.pow(1 + row.spotRate, row.maturity) -
      1;
    return { ...row, oneYearForward: f };
  });
}

/**
 * Annualised forward rate for lending from year t1 to year t2.
 * f(t1, t2) = ( (1+s_t2)^t2 / (1+s_t1)^t1 )^( 1/(t2−t1) ) − 1
 * When t1 = 0, treats (1+s_0)^0 = 1 (risk-free spot for zero years).
 */
export function multiPeriodForwardRate(
  spots: SpotRateInput[],
  t1: number,
  t2: number,
): number {
  if (t1 >= t2) throw new Error("t2 must be greater than t1");
  const find = (t: number): number => {
    if (t === 0) return 0;
    const row = spots.find((s) => s.maturity === t);
    if (!row) throw new Error(`No spot rate for maturity ${t}`);
    return row.spotRate;
  };
  const s1 = find(t1);
  const s2 = find(t2);
  const growth1 = t1 === 0 ? 1 : Math.pow(1 + s1, t1);
  const growth2 = Math.pow(1 + s2, t2);
  return Math.pow(growth2 / growth1, 1 / (t2 - t1)) - 1;
}
