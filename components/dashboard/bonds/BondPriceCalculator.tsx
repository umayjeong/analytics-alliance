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
  ReferenceDot,
} from "recharts";
import { AlertCircle, Info, ChevronDown, ChevronUp } from "lucide-react";
import { bondPrice, BondPriceParams, BondPriceResult, BondStatus } from "@/lib/bonds";

/* ── Constants ───────────────────────────────────────────────── */

const DEFAULTS = {
  faceValue: "1000",
  couponRate: "5",
  yearsToMaturity: "10",
  ytm: "5",
  paymentsPerYear: 2 as 1 | 2,
};

const INITIAL_PARAMS: BondPriceParams = {
  faceValue: 1000,
  couponRate: 0.05,
  yearsToMaturity: 10,
  ytm: 0.05,
  paymentsPerYear: 2,
};

/* ── Formatting helpers ──────────────────────────────────────── */

const fmtPrice = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtFactor = (n: number) => n.toFixed(4);

/* ── Validation ──────────────────────────────────────────────── */

interface FormErrors {
  faceValue?: string;
  couponRate?: string;
  yearsToMaturity?: string;
  ytm?: string;
}

function validate(
  faceValue: string,
  couponRate: string,
  yearsToMaturity: string,
  ytm: string,
  paymentsPerYear: 1 | 2
): { errors: FormErrors; params: BondPriceParams | null } {
  const errors: FormErrors = {};
  const fv = parseFloat(faceValue);
  const cr = parseFloat(couponRate);
  const ytm_ = parseFloat(ytm);
  const mat = parseFloat(yearsToMaturity);

  if (!faceValue || isNaN(fv) || fv <= 0) errors.faceValue = "Enter a positive face value.";
  else if (fv > 10_000_000) errors.faceValue = "Face value must be ≤ 10,000,000.";

  if (!couponRate || isNaN(cr) || cr < 0) errors.couponRate = "Enter a coupon rate ≥ 0%.";
  else if (cr > 50) errors.couponRate = "Coupon rate must be ≤ 50%.";

  if (!yearsToMaturity || isNaN(mat) || mat <= 0) errors.yearsToMaturity = "Enter a positive maturity.";
  else if (mat > 100) errors.yearsToMaturity = "Maturity must be ≤ 100 years.";
  else {
    const periods = mat * paymentsPerYear;
    if (Math.abs(Math.round(periods) - periods) > 0.001)
      errors.yearsToMaturity =
        paymentsPerYear === 2
          ? "For semi-annual bonds, use multiples of 0.5 (e.g. 0.5, 1, 1.5…)."
          : "Years to maturity must be a whole number for annual bonds.";
  }

  if (!ytm || isNaN(ytm_) || ytm_ < 0) errors.ytm = "Enter a YTM ≥ 0%.";
  else if (ytm_ > 100) errors.ytm = "YTM must be ≤ 100%.";

  if (Object.keys(errors).length > 0) return { errors, params: null };

  return {
    errors: {},
    params: {
      faceValue: fv,
      couponRate: cr / 100,
      yearsToMaturity: mat,
      ytm: ytm_ / 100,
      paymentsPerYear,
    },
  };
}

/* ── Status styles ───────────────────────────────────────────── */

const STATUS_STYLES: Record<BondStatus, { pill: string; label: string }> = {
  premium:  { pill: "bg-gain/15 text-gain border border-gain/30",         label: "PREMIUM"  },
  par:      { pill: "bg-slate-700/60 text-slate-300 border border-slate-600", label: "PAR"  },
  discount: { pill: "bg-loss/15 text-loss border border-loss/30",         label: "DISCOUNT" },
};

const STATUS_EXPLANATION: Record<BondStatus, string> = {
  premium:  "higher than",
  par:      "equal to",
  discount: "lower than",
};

/* ── Sub-components ──────────────────────────────────────────── */

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-loss text-xs font-sans">
      <AlertCircle size={11} className="shrink-0" />
      {msg}
    </p>
  );
}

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

const inputCls =
  "w-full bg-slate-800 border border-slate-700 rounded-md px-3 py-2.5 text-sm font-mono text-text-dark " +
  "placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-teal focus:border-teal transition-colors";

const inputErrCls =
  "w-full bg-slate-800 border border-loss/60 rounded-md px-3 py-2.5 text-sm font-mono text-text-dark " +
  "placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-loss focus:border-loss transition-colors";

/* ── Price-Yield Chart ───────────────────────────────────────── */

function PriceYieldChart({
  params,
  currentPrice,
}: {
  params: BondPriceParams;
  currentPrice: number;
}) {
  const currentYtmPct = params.ytm * 100;

  const curveData = useMemo(() => {
    const pts = [];
    for (let pct = 1; pct <= 15; pct += 0.25) {
      const p = bondPrice({ ...params, ytm: pct / 100 });
      pts.push({ ytmPct: pct, price: Math.round(p.price * 100) / 100 });
    }
    return pts;
  }, [params]);

  const dotInRange = currentYtmPct >= 1 && currentYtmPct <= 15;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart
        data={curveData}
        margin={{ top: 10, right: 24, bottom: 0, left: 8 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis
          dataKey="ytmPct"
          type="number"
          domain={[1, 15]}
          ticks={[1, 3, 5, 7, 9, 11, 13, 15]}
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          tickFormatter={(v) => `${v}%`}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          tickFormatter={(v) =>
            `$${(v as number).toLocaleString("en-US", { maximumFractionDigits: 0 })}`
          }
          axisLine={false}
          tickLine={false}
          width={64}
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
          labelFormatter={(v) => `YTM: ${v}%`}
          formatter={(v) => [`$${fmtPrice(v as number)}`, "Price"]}
          itemStyle={{ color: "#E2E8F0" }}
        />
        {dotInRange && (
          <ReferenceLine
            x={currentYtmPct}
            stroke="#818cf8"
            strokeDasharray="4 2"
            strokeWidth={1.5}
            label={{
              value: `${currentYtmPct.toFixed(2)}%`,
              position: "top",
              fill: "#818cf8",
              fontSize: 10,
              fontFamily: "var(--font-jetbrains-mono)",
            }}
          />
        )}
        {dotInRange && (
          <ReferenceDot
            x={currentYtmPct}
            y={Math.round(currentPrice * 100) / 100}
            r={4}
            fill="#818cf8"
            stroke="#0f172a"
            strokeWidth={2}
          />
        )}
        <Line
          type="monotone"
          dataKey="price"
          stroke="#E2E8F0"
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 4, fill: "#E2E8F0", strokeWidth: 0 }}
        />
        {/* Face value reference */}
        <ReferenceLine
          y={params.faceValue}
          stroke="#334155"
          strokeDasharray="6 3"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export default function BondPriceCalculator() {
  const [inputs, setInputs] = useState(DEFAULTS);
  const [errors, setErrors] = useState<FormErrors>({});
  const [result, setResult] = useState<BondPriceResult | null>(
    () => bondPrice(INITIAL_PARAMS)
  );
  const [activeParams, setActiveParams] = useState<BondPriceParams>(INITIAL_PARAMS);
  const [showAllRows, setShowAllRows] = useState(false);

  function setField<K extends keyof typeof DEFAULTS>(key: K, value: (typeof DEFAULTS)[K]) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }

  function handleCalculate() {
    const { errors: errs, params } = validate(
      inputs.faceValue,
      inputs.couponRate,
      inputs.yearsToMaturity,
      inputs.ytm,
      inputs.paymentsPerYear
    );
    setErrors(errs);
    if (!params) return;
    setResult(bondPrice(params));
    setActiveParams(params);
    setShowAllRows(false);
  }

  function handleReset() {
    setInputs(DEFAULTS);
    setErrors({});
    setResult(bondPrice(INITIAL_PARAMS));
    setActiveParams(INITIAL_PARAMS);
    setShowAllRows(false);
  }

  const visibleRows = result
    ? showAllRows
      ? result.cashFlows
      : result.cashFlows.slice(0, 20)
    : [];
  const hasMore = (result?.cashFlows.length ?? 0) > 20;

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

            {/* YTM */}
            <div>
              <Label htmlFor="ytm">Yield to Maturity (%)</Label>
              <input
                id="ytm"
                type="number"
                min={0}
                max={100}
                step={0.25}
                value={inputs.ytm}
                onChange={(e) => setField("ytm", e.target.value)}
                className={errors.ytm ? inputErrCls : inputCls}
                placeholder="5.00"
              />
              <FieldError msg={errors.ytm} />
            </div>

            {/* Payment Frequency */}
            <div>
              <Label htmlFor="freq-annual">Payment Frequency</Label>
              <div className="flex gap-3">
                {([1, 2] as const).map((freq) => (
                  <label
                    key={freq}
                    className="flex items-center gap-2 cursor-pointer"
                  >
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
                Calculate
              </button>
              <button
                onClick={handleReset}
                className="w-full py-2 rounded-md border border-slate-700 text-slate-400 text-xs font-sans hover:border-slate-500 hover:text-slate-300 transition-colors"
              >
                Reset to defaults
              </button>
            </div>

            {/* Formula reminder */}
            <div className="rounded-md bg-slate-800/60 border border-slate-700/40 p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">
                <Info size={10} />
                Formula
              </div>
              <p className="text-[10px] font-mono text-slate-500 leading-relaxed">
                P = Σ C/(1+y)ᵗ + F/(1+y)ᵀ
              </p>
              <p className="text-[10px] font-sans text-slate-600 leading-relaxed">
                C = periodic coupon · y = periodic yield ·
                T = total periods
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Output panel ─────────────────────────────────────── */}
      {result && (
        <div className="flex-1 min-w-0 space-y-4">
          {/* Price + Status */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                  Calculated Price
                </span>
                <div className="flex items-baseline gap-3">
                  <span className="text-5xl font-mono font-bold text-text-dark tabular-nums tracking-tight">
                    ${fmtPrice(result.price)}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold ${STATUS_STYLES[result.status].pill}`}
                  >
                    {STATUS_STYLES[result.status].label}
                  </span>
                </div>
                <p className="text-xs font-sans text-slate-400 leading-relaxed max-w-md">
                  This bond trades at a{" "}
                  <span className="text-text-dark font-medium">{result.status}</span>{" "}
                  because the coupon rate (
                  <span className="font-mono text-text-dark">
                    {(activeParams.couponRate * 100).toFixed(2)}%
                  </span>
                  ) is {STATUS_EXPLANATION[result.status]} the yield to maturity (
                  <span className="font-mono text-text-dark">
                    {(activeParams.ytm * 100).toFixed(2)}%
                  </span>
                  ).
                </p>
              </div>

              {/* Summary stats */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-right">
                {[
                  ["Face Value",     `$${fmtPrice(activeParams.faceValue)}`],
                  ["Coupon Rate",    `${(activeParams.couponRate * 100).toFixed(4)}%`],
                  ["YTM",           `${(activeParams.ytm * 100).toFixed(4)}%`],
                  ["Maturity",      `${activeParams.yearsToMaturity}y`],
                  ["Frequency",     activeParams.paymentsPerYear === 2 ? "Semi-annual" : "Annual"],
                  ["Periods",       String(result.cashFlows.length)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">{label}</p>
                    <p className="text-sm font-mono text-text-dark">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Price-Yield Curve */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Price–Yield Curve (YTM 1%–15%)
              </span>
              <span className="text-[10px] font-mono text-slate-600">
                dashed = face value · dot = current price
              </span>
            </div>
            <div className="p-4">
              <PriceYieldChart params={activeParams} currentPrice={result.price} />
            </div>
          </div>

          {/* Cash Flow Table */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Cash Flow Schedule — {result.cashFlows.length} Periods
              </span>
              <span className="text-[10px] font-mono text-slate-600">
                PV factors at {(activeParams.ytm / activeParams.paymentsPerYear * 100).toFixed(4)}% periodic yield
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-800/80">
                    {["Period", "Time (yrs)", "Cash Flow", "PV Factor", "Present Value"].map(
                      (h, i) => (
                        <th
                          key={h}
                          className={`px-4 py-2.5 font-mono font-bold text-[10px] uppercase tracking-wider text-slate-500 ${i === 0 ? "text-left" : "text-right"}`}
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row, i) => {
                    const isLast = row.period === result.cashFlows.length;
                    return (
                      <tr
                        key={row.period}
                        className={`border-t border-slate-800 ${isLast ? "bg-teal/5" : i % 2 === 0 ? "" : "bg-slate-800/20"} hover:bg-slate-800/50 transition-colors`}
                      >
                        <td className="px-4 py-2 font-mono text-slate-400">{row.period}</td>
                        <td className="px-4 py-2 font-mono text-text-dark text-right tabular-nums">
                          {row.time.toFixed(1)}
                        </td>
                        <td className={`px-4 py-2 font-mono text-right tabular-nums ${isLast ? "text-teal font-semibold" : "text-text-dark"}`}>
                          ${fmtPrice(row.amount)}
                        </td>
                        <td className="px-4 py-2 font-mono text-slate-400 text-right tabular-nums">
                          {fmtFactor(row.pvFactor)}
                        </td>
                        <td className={`px-4 py-2 font-mono text-right tabular-nums ${isLast ? "text-teal font-semibold" : "text-text-dark"}`}>
                          ${fmtPrice(row.presentValue)}
                        </td>
                      </tr>
                    );
                  })}

                  {/* Total row */}
                  <tr className="border-t-2 border-teal/30 bg-teal/5">
                    <td colSpan={4} className="px-4 py-2.5 font-mono font-bold text-teal text-xs uppercase tracking-wider">
                      Total (Bond Price)
                    </td>
                    <td className="px-4 py-2.5 font-mono font-bold text-teal text-right tabular-nums text-sm">
                      ${fmtPrice(result.price)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Show more / less */}
            {hasMore && (
              <div className="border-t border-slate-800 px-4 py-2.5">
                <button
                  onClick={() => setShowAllRows(!showAllRows)}
                  className="flex items-center gap-1.5 text-xs font-sans text-slate-400 hover:text-teal transition-colors"
                >
                  {showAllRows ? (
                    <>
                      <ChevronUp size={13} />
                      Show fewer rows
                    </>
                  ) : (
                    <>
                      <ChevronDown size={13} />
                      Show all {result.cashFlows.length} periods (
                      {result.cashFlows.length - 20} hidden)
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
