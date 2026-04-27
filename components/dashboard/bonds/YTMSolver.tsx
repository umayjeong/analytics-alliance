"use client";

import { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import {
  AlertCircle,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import { solveYTM, SolveYTMParams, SolveYTMResult, bondPrice } from "@/lib/bonds";

/* ── Constants ───────────────────────────────────────────────── */

const DEFAULTS = {
  marketPrice:    "950",
  faceValue:      "1000",
  couponRate:     "5",
  yearsToMaturity:"10",
  paymentsPerYear: 2 as 1 | 2,
};

const INITIAL_PARAMS: Omit<SolveYTMParams, "tolerance" | "maxIterations"> = {
  marketPrice:    950,
  faceValue:      1000,
  couponRate:     0.05,
  yearsToMaturity:10,
  paymentsPerYear: 2,
};

/* ── Formatters ──────────────────────────────────────────────── */

const fmtYTM    = (n: number) => `${(n * 100).toFixed(4)}%`;
const fmtYTMPct = (n: number) => (n * 100).toFixed(4);
const fmtPrice  = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPriceFull = (n: number) => n.toFixed(6);
const fmtBound  = (n: number) => (n * 100).toFixed(6);

/* ── Validation ──────────────────────────────────────────────── */

interface FormErrors {
  marketPrice?: string;
  faceValue?:   string;
  couponRate?:  string;
  yearsToMaturity?: string;
}

type ParsedInputs = Omit<SolveYTMParams, "tolerance" | "maxIterations">;

function validate(
  f: typeof DEFAULTS
): { errors: FormErrors; params: ParsedInputs | null } {
  const errors: FormErrors = {};

  const mp  = parseFloat(f.marketPrice);
  const fv  = parseFloat(f.faceValue);
  const cr  = parseFloat(f.couponRate);
  const mat = parseFloat(f.yearsToMaturity);
  const ppy = f.paymentsPerYear;

  if (!f.marketPrice || isNaN(mp) || mp <= 0)
    errors.marketPrice = "Enter a positive market price.";
  else if (mp > 10_000_000)
    errors.marketPrice = "Market price must be ≤ 10,000,000.";

  if (!f.faceValue || isNaN(fv) || fv <= 0)
    errors.faceValue = "Enter a positive face value.";
  else if (fv > 10_000_000)
    errors.faceValue = "Face value must be ≤ 10,000,000.";

  if (!f.couponRate || isNaN(cr) || cr < 0)
    errors.couponRate = "Enter a coupon rate ≥ 0%.";
  else if (cr > 50)
    errors.couponRate = "Coupon rate must be ≤ 50%.";

  if (!f.yearsToMaturity || isNaN(mat) || mat <= 0)
    errors.yearsToMaturity = "Enter a positive maturity.";
  else if (mat > 100)
    errors.yearsToMaturity = "Maturity must be ≤ 100 years.";
  else {
    const periods = mat * ppy;
    if (Math.abs(Math.round(periods) - periods) > 0.001)
      errors.yearsToMaturity =
        ppy === 2
          ? "Use multiples of 0.5 for semi-annual bonds."
          : "Use whole numbers for annual bonds.";
  }

  if (Object.keys(errors).length) return { errors, params: null };

  // Sanity-check that market price is solvable within [0.01%, 100%] YTM
  if (!errors.faceValue && !errors.couponRate && !errors.yearsToMaturity) {
    const priceAtFloor = bondPrice({ faceValue: fv, couponRate: cr / 100, yearsToMaturity: mat, ytm: 0.0001, paymentsPerYear: ppy }).price;
    const priceAtCeil  = bondPrice({ faceValue: fv, couponRate: cr / 100, yearsToMaturity: mat, ytm: 1.0,    paymentsPerYear: ppy }).price;
    if (mp > priceAtFloor)
      errors.marketPrice = `Price too high for this bond — max at 0.01% YTM ≈ $${fmtPrice(priceAtFloor)}.`;
    else if (mp < priceAtCeil)
      errors.marketPrice = `Price too low for this bond — min at 100% YTM ≈ $${fmtPrice(priceAtCeil)}.`;
  }

  if (Object.keys(errors).length) return { errors, params: null };

  return {
    errors: {},
    params: {
      marketPrice:    mp,
      faceValue:      fv,
      couponRate:     cr / 100,
      yearsToMaturity: mat,
      paymentsPerYear: ppy,
    },
  };
}

/* ── Convergence Chart ───────────────────────────────────────── */

function ConvergenceChart({ result }: { result: SolveYTMResult }) {
  const finalYtmPct = result.ytm * 100;

  const data = useMemo(
    () =>
      result.iterations.map((r) => ({
        step:     r.step,
        ytmPct:   parseFloat((r.mid * 100).toFixed(8)),
        spread:   parseFloat(((r.high - r.low) * 100).toFixed(8)),
      })),
    [result]
  );

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 20, bottom: 0, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis
          dataKey="step"
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          label={{ value: "Iteration", position: "insideBottom", offset: -2, fontSize: 10, fill: "#475569" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          tickFormatter={(v) => `${(v as number).toFixed(2)}%`}
          axisLine={false}
          tickLine={false}
          width={52}
        />
        <Tooltip
          contentStyle={{
            background: "#0f172a",
            border: "1px solid #334155",
            borderRadius: "6px",
            fontSize: 11,
            fontFamily: "var(--font-jetbrains-mono)",
          }}
          labelStyle={{ color: "#94a3b8" }}
          labelFormatter={(v) => `Step ${v}`}
          formatter={(v, name) => {
            if (name === "ytmPct")
              return [`${Number(v).toFixed(6)}%`, "YTM Estimate"];
            return [v, name];
          }}
          itemStyle={{ color: "#818cf8" }}
        />
        <ReferenceLine
          y={finalYtmPct}
          stroke="#818cf8"
          strokeDasharray="4 2"
          strokeWidth={1}
          label={{
            value: `${fmtYTM(result.ytm)}`,
            position: "right",
            fill: "#818cf8",
            fontSize: 10,
            fontFamily: "var(--font-jetbrains-mono)",
          }}
        />
        <Line
          type="monotone"
          dataKey="ytmPct"
          stroke="#E2E8F0"
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 4, fill: "#E2E8F0", strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export default function YTMSolver() {
  const [inputs, setInputs] = useState(DEFAULTS);
  const [errors, setErrors] = useState<FormErrors>({});
  const [result, setResult] = useState<SolveYTMResult | null>(
    () => solveYTM(INITIAL_PARAMS)
  );
  const [activeParams, setActiveParams] = useState<ParsedInputs>(INITIAL_PARAMS);
  const [showTable, setShowTable]   = useState(false);

  function setField<K extends keyof typeof DEFAULTS>(
    key: K,
    value: (typeof DEFAULTS)[K]
  ) {
    setInputs((p) => ({ ...p, [key]: value }));
  }

  function handleCalculate() {
    const { errors: errs, params } = validate(inputs);
    setErrors(errs);
    if (!params) return;
    setResult(solveYTM(params));
    setActiveParams(params);
    setShowTable(false);
  }

  function handleReset() {
    setInputs(DEFAULTS);
    setErrors({});
    setResult(solveYTM(INITIAL_PARAMS));
    setActiveParams(INITIAL_PARAMS);
    setShowTable(false);
  }

  /* ── Derived display values ──────────────────────────────── */
  const diff    = result ? result.verificationPrice - activeParams.marketPrice : 0;
  const verified = Math.abs(diff) < 0.01;
  const priceStatus =
    activeParams.marketPrice < activeParams.faceValue ? "discount"
    : activeParams.marketPrice > activeParams.faceValue ? "premium"
    : "par";

  const STATUS_PILL = {
    premium:  "bg-gain/15 text-gain border border-gain/30",
    par:      "bg-slate-700/60 text-slate-300 border border-slate-600",
    discount: "bg-loss/15 text-loss border border-loss/30",
  } as const;

  /* ── Input fields helper ─────────────────────────────────── */
  const inputCls =
    "w-full bg-slate-800 border border-slate-700 rounded-md px-3 py-2.5 text-sm font-mono text-text-dark " +
    "placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-teal focus:border-teal transition-colors";

  const inputErrCls =
    "w-full bg-slate-800 border border-loss/60 rounded-md px-3 py-2.5 text-sm font-mono text-text-dark " +
    "placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-loss focus:border-loss transition-colors";

  function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
    return (
      <label
        htmlFor={htmlFor}
        className="block text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-slate-500 mb-1.5"
      >
        {children}
      </label>
    );
  }

  function FieldError({ msg }: { msg?: string }) {
    if (!msg) return null;
    return (
      <p className="mt-1.5 flex items-center gap-1.5 text-loss text-xs font-sans">
        <AlertCircle size={11} className="shrink-0" />
        {msg}
      </p>
    );
  }

  return (
    <div className="p-5 flex flex-col lg:flex-row gap-5 min-h-full items-start">

      {/* ── Input panel ──────────────────────────────────────── */}
      <div className="w-full lg:w-[280px] shrink-0 lg:sticky lg:top-4">
        <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-700/60">
            <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
              Bond Parameters
            </span>
          </div>
          <div className="p-4 space-y-4">

            {/* Market Price */}
            <div>
              <Label htmlFor="marketPrice">Market Price ($)</Label>
              <input
                id="marketPrice"
                type="number"
                min={0}
                step={0.01}
                value={inputs.marketPrice}
                onChange={(e) => setField("marketPrice", e.target.value)}
                className={errors.marketPrice ? inputErrCls : inputCls}
                placeholder="950.00"
              />
              <FieldError msg={errors.marketPrice} />
            </div>

            {/* Face Value */}
            <div>
              <Label htmlFor="faceValue">Face Value ($)</Label>
              <input
                id="faceValue"
                type="number"
                min={0}
                step={100}
                value={inputs.faceValue}
                onChange={(e) => setField("faceValue", e.target.value)}
                className={errors.faceValue ? inputErrCls : inputCls}
                placeholder="1000"
              />
              <FieldError msg={errors.faceValue} />
            </div>

            {/* Coupon Rate */}
            <div>
              <Label htmlFor="couponRate">Coupon Rate (%)</Label>
              <input
                id="couponRate"
                type="number"
                min={0}
                max={50}
                step={0.25}
                value={inputs.couponRate}
                onChange={(e) => setField("couponRate", e.target.value)}
                className={errors.couponRate ? inputErrCls : inputCls}
                placeholder="5.00"
              />
              <FieldError msg={errors.couponRate} />
            </div>

            {/* Years to Maturity */}
            <div>
              <Label htmlFor="yearsToMaturity">Years to Maturity</Label>
              <input
                id="yearsToMaturity"
                type="number"
                min={0.5}
                max={100}
                step={0.5}
                value={inputs.yearsToMaturity}
                onChange={(e) => setField("yearsToMaturity", e.target.value)}
                className={errors.yearsToMaturity ? inputErrCls : inputCls}
                placeholder="10"
              />
              <FieldError msg={errors.yearsToMaturity} />
            </div>

            {/* Payment Frequency */}
            <div>
              <Label htmlFor="freq">Payment Frequency</Label>
              <div className="flex gap-3">
                {([1, 2] as const).map((freq) => (
                  <label key={freq} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentsPerYear"
                      value={freq}
                      checked={inputs.paymentsPerYear === freq}
                      onChange={() => setField("paymentsPerYear", freq)}
                      className="accent-teal w-3.5 h-3.5"
                    />
                    <span className="text-xs font-sans text-slate-300">
                      {freq === 1 ? "Annual" : "Semi-annual"}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div className="space-y-2 pt-1">
              <button
                onClick={handleCalculate}
                className="w-full py-2.5 rounded-md bg-teal text-navy font-bold text-sm font-sans hover:bg-teal/90 active:scale-[0.98] transition-all focus:outline-none focus:ring-2 focus:ring-teal focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                Solve YTM
              </button>
              <button
                onClick={handleReset}
                className="w-full py-2 rounded-md border border-slate-700 text-slate-400 text-xs font-sans hover:border-slate-500 hover:text-slate-300 transition-colors"
              >
                Reset to defaults
              </button>
            </div>

            {/* Method note */}
            <div className="rounded-md bg-slate-800/60 border border-slate-700/40 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                <Info size={10} />
                Method
              </div>
              <p className="text-[10px] font-sans text-slate-500 leading-relaxed">
                Bisection search between 0.01% and 100% YTM. Converges when
                |P(y) − P<sub>market</sub>| &lt; 10⁻⁶.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Output panel ─────────────────────────────────────── */}
      {result && (
        <div className="flex-1 min-w-0 space-y-4">

          {/* ── YTM Display ────────────────────────────────── */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                    Yield to Maturity
                  </span>
                  {result.converged ? (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-gain">
                      <CheckCircle size={10} />
                      Converged in {result.iterations.length} iteration
                      {result.iterations.length !== 1 ? "s" : ""}
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-loss">
                      <XCircle size={10} />
                      Did not converge ({result.iterations.length} iterations)
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="text-5xl font-mono font-bold text-text-dark tabular-nums tracking-tight">
                    {fmtYTM(result.ytm)}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border ${STATUS_PILL[priceStatus]}`}
                  >
                    {priceStatus.toUpperCase()}
                  </span>
                </div>

                <p className="text-xs font-sans text-slate-400 leading-relaxed max-w-md">
                  The market price of{" "}
                  <span className="font-mono text-text-dark">
                    ${fmtPrice(activeParams.marketPrice)}
                  </span>{" "}
                  implies the market expects an annual return of{" "}
                  <span className="font-mono text-text-dark">
                    {fmtYTM(result.ytm)}
                  </span>{" "}
                  if held to maturity.{" "}
                  {priceStatus === "discount"
                    ? `The bond trades below face value (${(((activeParams.faceValue - activeParams.marketPrice) / activeParams.faceValue) * 100).toFixed(2)}% discount).`
                    : priceStatus === "premium"
                    ? `The bond trades above face value (${(((activeParams.marketPrice - activeParams.faceValue) / activeParams.faceValue) * 100).toFixed(2)}% premium).`
                    : "The bond trades at exactly its face value."}
                </p>
              </div>

              {/* Summary stats */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-right">
                {[
                  ["Market Price",  `$${fmtPrice(activeParams.marketPrice)}`],
                  ["Face Value",    `$${fmtPrice(activeParams.faceValue)}`],
                  ["Coupon Rate",   `${(activeParams.couponRate * 100).toFixed(4)}%`],
                  ["YTM (annual)",  fmtYTM(result.ytm)],
                  ["Maturity",      `${activeParams.yearsToMaturity}y`],
                  ["Periods",       String(Math.round(activeParams.yearsToMaturity * activeParams.paymentsPerYear))],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">{label}</p>
                    <p className="text-sm font-mono text-text-dark">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Verification Box ───────────────────────────── */}
          <div className={`rounded-lg border p-5 ${verified ? "bg-gain/5 border-gain/25" : "bg-loss/5 border-loss/25"}`}>
            <div className="flex items-center gap-2 mb-4">
              {verified ? (
                <CheckCircle size={14} className="text-gain shrink-0" />
              ) : (
                <XCircle size={14} className="text-loss shrink-0" />
              )}
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-400 uppercase">
                Verification — Plug YTM Back Into Price Formula
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {
                  label: "Market Price (input)",
                  value: `$${fmtPrice(activeParams.marketPrice)}`,
                  sub:   "P_market",
                  color: "text-text-dark",
                },
                {
                  label: "Computed YTM",
                  value: fmtYTM(result.ytm),
                  sub:   "y*",
                  color: "text-teal",
                },
                {
                  label: "Recomputed Price",
                  value: `$${fmtPriceFull(result.verificationPrice)}`,
                  sub:   "P(y*)",
                  color: "text-text-dark",
                },
                {
                  label: "Difference",
                  value: `$${fmtPriceFull(Math.abs(diff))}`,
                  sub:   "|P(y*) − P_market|",
                  color: verified ? "text-gain" : "text-loss",
                },
              ].map(({ label, value, sub, color }) => (
                <div key={label} className="space-y-1">
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                    {label}
                  </p>
                  <p className={`text-base font-mono font-semibold tabular-nums ${color}`}>
                    {value}
                  </p>
                  <p className="text-[10px] font-mono text-slate-600">{sub}</p>
                </div>
              ))}
            </div>

            <p className={`mt-3 text-xs font-sans ${verified ? "text-gain/80" : "text-loss/80"}`}>
              {verified
                ? `✓ Verified — difference of $${fmtPriceFull(Math.abs(diff))} is within the $0.000001 tolerance.`
                : `⚠ Difference exceeds $0.01 — solver may not have converged to sufficient precision.`}
            </p>
          </div>

          {/* ── Convergence Chart ──────────────────────────── */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Bisection Convergence — YTM Estimate per Iteration
              </span>
              <span className="text-[10px] font-mono text-slate-600">
                {result.iterations.length} steps · dashed = final YTM
              </span>
            </div>
            <div className="p-4">
              <ConvergenceChart result={result} />
            </div>
          </div>

          {/* ── Iteration Table ────────────────────────────── */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <button
              onClick={() => setShowTable(!showTable)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800/40 transition-colors"
            >
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Iteration Log — {result.iterations.length} Steps
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-600">
                  {showTable ? "collapse" : "expand"}
                </span>
                {showTable ? (
                  <ChevronUp size={13} className="text-slate-500" />
                ) : (
                  <ChevronDown size={13} className="text-slate-500" />
                )}
              </div>
            </button>

            {showTable && (
              <>
                <div className="border-t border-slate-700/60 overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-slate-800/80">
                        {[
                          "Step",
                          "Lower Bound",
                          "Upper Bound",
                          "Midpoint (YTM)",
                          "Price at Midpoint",
                        ].map((h, i) => (
                          <th
                            key={h}
                            className={`px-4 py-2.5 font-mono font-bold text-[10px] uppercase tracking-wider text-slate-500 ${i === 0 ? "text-left" : "text-right"}`}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.iterations.map((row, i) => {
                        const isLast = i === result.iterations.length - 1;
                        const priceDiff = Math.abs(row.priceAtMid - activeParams.marketPrice);
                        return (
                          <tr
                            key={row.step}
                            className={`border-t border-slate-800 transition-colors ${
                              isLast
                                ? "bg-teal/5"
                                : i % 2 === 0
                                ? ""
                                : "bg-slate-800/20"
                            } hover:bg-slate-800/50`}
                          >
                            <td className={`px-4 py-2 font-mono ${isLast ? "text-teal font-bold" : "text-slate-400"}`}>
                              {row.step}
                            </td>
                            <td className="px-4 py-2 font-mono text-slate-400 text-right tabular-nums">
                              {fmtBound(row.low)}%
                            </td>
                            <td className="px-4 py-2 font-mono text-slate-400 text-right tabular-nums">
                              {fmtBound(row.high)}%
                            </td>
                            <td className={`px-4 py-2 font-mono text-right tabular-nums font-medium ${isLast ? "text-teal" : "text-text-dark"}`}>
                              {fmtBound(row.mid)}%
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums">
                              <span className={`font-mono ${isLast ? "text-teal font-bold" : "text-text-dark"}`}>
                                ${fmtPrice(row.priceAtMid)}
                              </span>
                              {priceDiff < 0.01 && (
                                <span className="ml-2 text-[9px] font-mono text-gain/70">
                                  Δ{fmtPriceFull(priceDiff)}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-slate-800 px-4 py-2.5">
                  <p className="text-[10px] font-mono text-slate-600">
                    Bounds shown are those used to compute each midpoint. Final interval width:{" "}
                    <span className="text-slate-500">
                      {fmtBound(
                        result.iterations[result.iterations.length - 1].high -
                        result.iterations[result.iterations.length - 1].low
                      )}%
                    </span>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
