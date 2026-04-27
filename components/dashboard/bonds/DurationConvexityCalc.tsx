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
  Legend,
} from "recharts";
import { AlertCircle, Info } from "lucide-react";
import {
  bondDurationMetrics,
  bondPrice,
  priceChangeApproximation,
  DurationMetrics,
  BondPriceParams,
} from "@/lib/bonds";

/* ── Constants ───────────────────────────────────────────────── */

const DEFAULTS = {
  faceValue:      "1000",
  couponRate:     "5",
  yearsToMaturity:"10",
  ytm:            "5",
  paymentsPerYear: 2 as 1 | 2,
};

const INITIAL_PARAMS: BondPriceParams = {
  faceValue: 1000, couponRate: 0.05,
  yearsToMaturity: 10, ytm: 0.05, paymentsPerYear: 2,
};

const TABLE_SHIFTS = [-300, -200, -100, -50, 50, 100, 200, 300]; // bps

/* ── Formatters ──────────────────────────────────────────────── */

const f2  = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const f4  = (n: number) => n.toFixed(4);
const f6  = (n: number) => n.toFixed(6);
const fPct = (n: number, d = 4) => `${(n * 100).toFixed(d)}%`;

/* ── Error colour helper ─────────────────────────────────────── */

function errClass(absErr: number, price: number): string {
  const rel = absErr / price;
  if (rel < 0.001) return "text-gain";
  if (rel < 0.005) return "text-yellow-400";
  return "text-loss";
}

/* ── Validation ──────────────────────────────────────────────── */

interface FormErrors { faceValue?: string; couponRate?: string; yearsToMaturity?: string; ytm?: string; }

function validate(f: typeof DEFAULTS): { errors: FormErrors; params: BondPriceParams | null } {
  const errors: FormErrors = {};
  const fv  = parseFloat(f.faceValue);
  const cr  = parseFloat(f.couponRate);
  const mat = parseFloat(f.yearsToMaturity);
  const ytm = parseFloat(f.ytm);
  const ppy = f.paymentsPerYear;

  if (!f.faceValue || isNaN(fv) || fv <= 0)   errors.faceValue = "Enter a positive face value.";
  else if (fv > 10_000_000)                     errors.faceValue = "Face value must be ≤ 10,000,000.";
  if (!f.couponRate || isNaN(cr) || cr < 0)    errors.couponRate = "Enter a coupon rate ≥ 0%.";
  else if (cr > 50)                             errors.couponRate = "Coupon rate must be ≤ 50%.";
  if (!f.yearsToMaturity || isNaN(mat) || mat <= 0) errors.yearsToMaturity = "Enter a positive maturity.";
  else if (mat > 100)                               errors.yearsToMaturity = "Maturity must be ≤ 100 years.";
  else {
    const periods = mat * ppy;
    if (Math.abs(Math.round(periods) - periods) > 0.001)
      errors.yearsToMaturity = ppy === 2 ? "Use multiples of 0.5 for semi-annual." : "Use whole numbers for annual.";
  }
  if (!f.ytm || isNaN(ytm) || ytm <= 0) errors.ytm = "Enter a positive YTM.";
  else if (ytm > 100)                    errors.ytm = "YTM must be ≤ 100%.";

  if (Object.keys(errors).length) return { errors, params: null };
  return { errors: {}, params: { faceValue: fv, couponRate: cr / 100, yearsToMaturity: mat, ytm: ytm / 100, paymentsPerYear: ppy } };
}

/* ── Metric card ─────────────────────────────────────────────── */

function MetricCard({
  label, value, unit, sub,
}: { label: string; value: string; unit: string; sub?: string }) {
  return (
    <div className="bg-slate-900 border border-slate-700/60 rounded-lg p-4 space-y-1.5">
      <p className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">{label}</p>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="text-3xl font-mono font-bold text-text-dark tabular-nums">{value}</span>
        <span className="text-xs font-mono text-slate-400">{unit}</span>
      </div>
      {sub && <p className="text-[10px] font-sans text-slate-600 leading-relaxed">{sub}</p>}
    </div>
  );
}

/* ── Price-Yield chart ───────────────────────────────────────── */

function PriceYieldChart({ params, metrics }: { params: BondPriceParams; metrics: DurationMetrics }) {
  const { ytm, paymentsPerYear } = params;
  const { price, modifiedDuration: modD, convexity: conv } = metrics;

  const data = useMemo(() => {
    const pts = [];
    const step = 0.001;
    for (let dy = -0.03; dy <= 0.030001; dy += step) {
      const y = Math.max(0.0001, ytm + dy);
      const yPct = parseFloat(((ytm + dy) * 100).toFixed(4));
      const actual  = bondPrice({ ...params, ytm: y }).price;
      const pct     = priceChangeApproximation(modD, conv, dy);
      const durOnly = price * (1 + pct.durationOnly);
      const durConv = price * (1 + pct.durationConvexity);
      pts.push({ yPct, actual: +actual.toFixed(4), durOnly: +durOnly.toFixed(4), durConv: +durConv.toFixed(4) });
    }
    return pts;
  }, [params, price, modD, conv, ytm]);

  const currentPct = ytm * 100;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 10, right: 20, bottom: 20, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis
          dataKey="yPct"
          type="number"
          domain={["dataMin", "dataMax"]}
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
          axisLine={false} tickLine={false}
          label={{ value: "YTM (%)", position: "insideBottom", offset: -10, fontSize: 10, fill: "#475569" }}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          tickFormatter={(v) => `$${Number(v).toLocaleString("en-US", { maximumFractionDigits: 0 })}`}
          axisLine={false} tickLine={false} width={64}
        />
        <Tooltip
          contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "6px", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
          labelStyle={{ color: "#94a3b8" }}
          labelFormatter={(v) => `YTM: ${Number(v).toFixed(2)}%`}
          formatter={(v, name) => {
            const labels: Record<string, string> = { actual: "Actual", durOnly: "Duration", durConv: "Dur+Conv" };
            return [`$${f2(v as number)}`, labels[name as string] ?? name];
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: 10, fontFamily: "var(--font-jetbrains-mono)", paddingTop: 8 }}
          formatter={(value) => ({ actual: "Actual Price", durOnly: "Duration (linear tangent)", durConv: "Duration + Convexity" }[value as string] ?? value)}
        />
        <ReferenceLine
          x={currentPct}
          stroke="#818cf8" strokeDasharray="4 2" strokeWidth={1}
          label={{ value: `${fPct(ytm, 2)}`, position: "top", fill: "#818cf8", fontSize: 10, fontFamily: "var(--font-jetbrains-mono)" }}
        />
        {/* Reference line at face value */}
        <ReferenceLine y={params.faceValue} stroke="#334155" strokeDasharray="6 3" />
        <Line type="monotone" dataKey="actual"  stroke="#E2E8F0" strokeWidth={2}   dot={false} />
        <Line type="monotone" dataKey="durOnly" stroke="#F59E0B" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
        <Line type="monotone" dataKey="durConv" stroke="#10B981" strokeWidth={1.5} dot={false} strokeDasharray="6 2" />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export default function DurationConvexityCalc() {
  const [inputs,      setInputs]      = useState(DEFAULTS);
  const [errors,      setErrors]      = useState<FormErrors>({});
  const [metrics,     setMetrics]     = useState<DurationMetrics | null>(() => bondDurationMetrics(INITIAL_PARAMS));
  const [activeParams,setActiveParams]= useState<BondPriceParams>(INITIAL_PARAMS);
  const [deltaYBps,   setDeltaYBps]   = useState(0);

  function setField<K extends keyof typeof DEFAULTS>(key: K, value: (typeof DEFAULTS)[K]) {
    setInputs((p) => ({ ...p, [key]: value }));
  }

  function handleCalculate() {
    const { errors: errs, params } = validate(inputs);
    setErrors(errs);
    if (!params) return;
    setMetrics(bondDurationMetrics(params));
    setActiveParams(params);
    setDeltaYBps(0);
  }

  function handleReset() {
    setInputs(DEFAULTS);
    setErrors({});
    setMetrics(bondDurationMetrics(INITIAL_PARAMS));
    setActiveParams(INITIAL_PARAMS);
    setDeltaYBps(0);
  }

  /* ── Slider scenario ─────────────────────────────────────── */
  const sliderScenario = useMemo(() => {
    if (!metrics || deltaYBps === 0) return null;
    const dy = deltaYBps / 10000;
    const pct = priceChangeApproximation(metrics.modifiedDuration, metrics.convexity, dy);
    const durOnlyPrice  = metrics.price * (1 + pct.durationOnly);
    const durConvPrice  = metrics.price * (1 + pct.durationConvexity);
    const newYtm = Math.max(0.0001, activeParams.ytm + dy);
    const actualPrice = bondPrice({ ...activeParams, ytm: newYtm }).price;
    return { durOnlyPrice, durConvPrice, actualPrice, errDur: Math.abs(durOnlyPrice - actualPrice), errConv: Math.abs(durConvPrice - actualPrice) };
  }, [metrics, deltaYBps, activeParams]);

  /* ── Full table ──────────────────────────────────────────── */
  const tableRows = useMemo(() => {
    if (!metrics) return [];
    return TABLE_SHIFTS.map((bps) => {
      const dy   = bps / 10000;
      const pct  = priceChangeApproximation(metrics.modifiedDuration, metrics.convexity, dy);
      const durOnly = metrics.price * (1 + pct.durationOnly);
      const durConv = metrics.price * (1 + pct.durationConvexity);
      const actual  = bondPrice({ ...activeParams, ytm: Math.max(0.0001, activeParams.ytm + dy) }).price;
      return { bps, durOnly, durConv, actual, errDur: Math.abs(durOnly - actual), errConv: Math.abs(durConv - actual) };
    });
  }, [metrics, activeParams]);

  /* ── Shared input styling ────────────────────────────────── */
  const inputCls    = "w-full bg-slate-800 border border-slate-700 rounded-md px-3 py-2.5 text-sm font-mono text-text-dark placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-teal focus:border-teal transition-colors";
  const inputErrCls = "w-full bg-slate-800 border border-loss/60 rounded-md px-3 py-2.5 text-sm font-mono text-text-dark placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-loss focus:border-loss transition-colors";

  function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
    return <label htmlFor={htmlFor} className="block text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-slate-500 mb-1.5">{children}</label>;
  }
  function FieldError({ msg }: { msg?: string }) {
    if (!msg) return null;
    return <p className="mt-1.5 flex items-center gap-1.5 text-loss text-xs font-sans"><AlertCircle size={11} className="shrink-0" />{msg}</p>;
  }

  return (
    <div className="p-5 flex flex-col lg:flex-row gap-5 min-h-full items-start">

      {/* ── Input panel ──────────────────────────────────────── */}
      <div className="w-full lg:w-[280px] shrink-0 lg:sticky lg:top-4">
        <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-700/60">
            <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">Bond Parameters</span>
          </div>
          <div className="p-4 space-y-4">
            <div>
              <Label htmlFor="faceValue">Face Value ($)</Label>
              <input id="faceValue" type="number" min={0} step={100} value={inputs.faceValue} onChange={(e) => setField("faceValue", e.target.value)} className={errors.faceValue ? inputErrCls : inputCls} placeholder="1000" />
              <FieldError msg={errors.faceValue} />
            </div>
            <div>
              <Label htmlFor="couponRate">Coupon Rate (%)</Label>
              <input id="couponRate" type="number" min={0} max={50} step={0.25} value={inputs.couponRate} onChange={(e) => setField("couponRate", e.target.value)} className={errors.couponRate ? inputErrCls : inputCls} placeholder="5.00" />
              <FieldError msg={errors.couponRate} />
            </div>
            <div>
              <Label htmlFor="yearsToMaturity">Years to Maturity</Label>
              <input id="yearsToMaturity" type="number" min={0.5} max={100} step={0.5} value={inputs.yearsToMaturity} onChange={(e) => setField("yearsToMaturity", e.target.value)} className={errors.yearsToMaturity ? inputErrCls : inputCls} placeholder="10" />
              <FieldError msg={errors.yearsToMaturity} />
            </div>
            <div>
              <Label htmlFor="ytm">Yield to Maturity (%)</Label>
              <input id="ytm" type="number" min={0.01} max={100} step={0.25} value={inputs.ytm} onChange={(e) => setField("ytm", e.target.value)} className={errors.ytm ? inputErrCls : inputCls} placeholder="5.00" />
              <FieldError msg={errors.ytm} />
            </div>
            <div>
              <Label htmlFor="freq">Payment Frequency</Label>
              <div className="flex gap-3">
                {([1, 2] as const).map((freq) => (
                  <label key={freq} className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="paymentsPerYear" value={freq} checked={inputs.paymentsPerYear === freq} onChange={() => setField("paymentsPerYear", freq)} className="accent-teal w-3.5 h-3.5" />
                    <span className="text-xs font-sans text-slate-300">{freq === 1 ? "Annual" : "Semi-annual"}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Yield-change slider */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label htmlFor="slider">Yield Shift (Δy)</Label>
                <span className={`text-xs font-mono font-bold tabular-nums ${deltaYBps > 0 ? "text-loss" : deltaYBps < 0 ? "text-gain" : "text-slate-500"}`}>
                  {deltaYBps > 0 ? "+" : ""}{deltaYBps} bps
                </span>
              </div>
              <input
                id="slider"
                type="range"
                min={-300} max={300} step={25}
                value={deltaYBps}
                onChange={(e) => setDeltaYBps(Number(e.target.value))}
                className="w-full h-1.5 rounded-full accent-teal cursor-pointer"
              />
              <div className="flex justify-between mt-1">
                <span className="text-[9px] font-mono text-slate-600">-300</span>
                <span className="text-[9px] font-mono text-slate-600">0</span>
                <span className="text-[9px] font-mono text-slate-600">+300</span>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button onClick={handleCalculate} className="w-full py-2.5 rounded-md bg-teal text-navy font-bold text-sm font-sans hover:bg-teal/90 active:scale-[0.98] transition-all focus:outline-none focus:ring-2 focus:ring-teal focus:ring-offset-2 focus:ring-offset-slate-900">
                Calculate
              </button>
              <button onClick={handleReset} className="w-full py-2 rounded-md border border-slate-700 text-slate-400 text-xs font-sans hover:border-slate-500 hover:text-slate-300 transition-colors">
                Reset to defaults
              </button>
            </div>

            <div className="rounded-md bg-slate-800/60 border border-slate-700/40 p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 uppercase tracking-wider"><Info size={10} />Formulas</div>
              <div className="space-y-1 text-[10px] font-mono text-slate-600 leading-relaxed">
                <p>MacD = Σ(t·CF_t/(1+y)^t) / P / n</p>
                <p>ModD = MacD / (1+y/n)</p>
                <p>Conv = Σ(t(t+1)·CF_t/(1+y)^(t+2)) / P / n²</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Output panel ─────────────────────────────────────── */}
      {metrics && (
        <div className="flex-1 min-w-0 space-y-4">

          {/* Four metric cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            <MetricCard label="Macaulay Duration" value={f4(metrics.macaulayDuration)} unit="years" sub={`Weighted avg time to receive cash flows`} />
            <MetricCard label="Modified Duration" value={f4(metrics.modifiedDuration)} unit="yrs⁻¹" sub={`≈${f2(metrics.modifiedDuration)}% price Δ per 1% yield Δ`} />
            <MetricCard label="Dollar Duration" value={`$${f2(metrics.dollarDuration)}`} unit="/ unit Δy" sub={`DV01 = $${f6(metrics.dv01)} per bp`} />
            <MetricCard label="Convexity" value={f4(metrics.convexity)} unit="yrs²" sub={`Curvature correction term`} />
          </div>

          {/* Slider scenario card — only when slider != 0 */}
          {sliderScenario && (
            <div className="bg-slate-900 border border-teal/30 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-teal uppercase">
                  Scenario: Δy = {deltaYBps > 0 ? "+" : ""}{deltaYBps} bps → New YTM = {fPct(Math.max(0.0001, activeParams.ytm + deltaYBps / 10000), 2)}
                </span>
                <span className="text-[10px] font-mono text-slate-500">current price ${f2(metrics.price)}</span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Duration-Only",  price: sliderScenario.durOnlyPrice, err: sliderScenario.errDur  },
                  { label: "Dur + Convexity",price: sliderScenario.durConvPrice, err: sliderScenario.errConv },
                  { label: "Actual (repriced)", price: sliderScenario.actualPrice, err: null },
                ].map(({ label, price, err }) => (
                  <div key={label} className="space-y-1">
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">{label}</p>
                    <p className="text-lg font-mono font-bold text-text-dark tabular-nums">${f2(price)}</p>
                    {err !== null && (
                      <p className={`text-xs font-mono ${errClass(err, metrics.price)}`}>
                        error ${f4(err)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Price change comparison table */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Price Change Comparison — ±50/100/200/300 bps
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-800/80">
                    {[
                      "Yield Shift",
                      "Duration-Only Est.",
                      "Dur + Conv Est.",
                      "Actual (Repriced)",
                      "Error — Dur Only",
                      "Error — Dur+Conv",
                    ].map((h, i) => (
                      <th key={h} className={`px-3 py-2.5 font-mono font-bold text-[10px] uppercase tracking-wider text-slate-500 ${i === 0 ? "text-left" : "text-right"}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row, i) => (
                    <tr key={row.bps} className={`border-t border-slate-800 hover:bg-slate-800/50 transition-colors ${i % 2 === 0 ? "" : "bg-slate-800/20"}`}>
                      <td className={`px-3 py-2.5 font-mono font-bold ${row.bps > 0 ? "text-loss" : "text-gain"}`}>
                        {row.bps > 0 ? "+" : ""}{row.bps} bp
                      </td>
                      <td className="px-3 py-2.5 font-mono text-text-dark text-right tabular-nums">${f2(row.durOnly)}</td>
                      <td className="px-3 py-2.5 font-mono text-text-dark text-right tabular-nums">${f2(row.durConv)}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-300 text-right tabular-nums font-semibold">${f2(row.actual)}</td>
                      <td className={`px-3 py-2.5 font-mono text-right tabular-nums ${errClass(row.errDur, metrics.price)}`}>${f4(row.errDur)}</td>
                      <td className={`px-3 py-2.5 font-mono text-right tabular-nums ${errClass(row.errConv, metrics.price)}`}>${f4(row.errConv)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-800 px-4 py-2 flex flex-wrap gap-4">
              {[
                { color: "bg-gain",         label: "< 0.1% of price (excellent)" },
                { color: "bg-yellow-400",   label: "0.1%–0.5% (acceptable)" },
                { color: "bg-loss",         label: "> 0.5% (significant)" },
              ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${color}`} />
                  <span className="text-[10px] font-mono text-slate-600">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Price-Yield Curve */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Price–Yield Curve: Actual vs. Approximations (±300 bps)
              </span>
              <div className="hidden sm:flex items-center gap-4 text-[10px] font-mono">
                <span className="text-[#E2E8F0]">─── Actual</span>
                <span className="text-[#F59E0B]">- - Duration</span>
                <span className="text-[#10B981]">– – Dur+Conv</span>
              </div>
            </div>
            <div className="p-4">
              <PriceYieldChart params={activeParams} metrics={metrics} />
            </div>
          </div>

          {/* Key insight box */}
          <div className="rounded-lg border border-teal/20 bg-teal/5 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Info size={14} className="text-teal shrink-0" />
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-teal uppercase">Key Insight</span>
            </div>
            <p className="text-sm font-sans text-slate-300 leading-relaxed">
              Duration approximates price change <span className="text-text-dark font-medium">linearly</span>. Convexity corrects for the{" "}
              <span className="text-text-dark font-medium">curvature</span>. For small yield changes, duration alone is close — see the ±50bp rows above. For large yield changes, convexity matters significantly — compare the ±300bp errors.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {[
                {
                  heading: "Why the curve bows",
                  body: "Bond prices are a convex function of yield. Duration captures the slope at a single point; convexity captures how that slope itself changes.",
                },
                {
                  heading: "Positive convexity advantage",
                  body: "For non-callable bonds, convexity is always positive: you gain more in a rally than you lose in a sell-off of equal magnitude.",
                },
                {
                  heading: "Callable bond exception",
                  body: "Callable bonds exhibit negative convexity near their call price — the issuer's option to call limits price appreciation, making duration-only estimates less safe.",
                },
              ].map((item) => (
                <div key={item.heading} className="bg-slate-900/60 rounded-lg p-4 space-y-1.5">
                  <div className="w-5 h-0.5 rounded-full bg-teal" />
                  <p className="text-xs font-semibold text-text-dark font-sans">{item.heading}</p>
                  <p className="text-[11px] text-slate-500 font-sans leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
