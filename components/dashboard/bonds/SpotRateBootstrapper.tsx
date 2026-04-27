"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceDot,
} from "recharts";
import { AlertCircle, Plus, Trash2, Info, PlayCircle, RotateCcw } from "lucide-react";
import { bootstrapSpotRates, BootstrapBond, SpotRateRow } from "@/lib/bonds";

/* ── Types ───────────────────────────────────────────────────── */

interface BondRow {
  maturity: string;
  couponRate: string;
  faceValue: string;
  price: string;
}

type RowErrors = Partial<Record<keyof BondRow, string>>;

/* ── Example data ────────────────────────────────────────────── */

const EXAMPLE_DATA: BondRow[] = [
  { maturity: "1", couponRate: "3.00",  faceValue: "1000", price: "1000.00" },
  { maturity: "2", couponRate: "3.50",  faceValue: "1000", price: "999.65"  },
  { maturity: "3", couponRate: "4.00",  faceValue: "1000", price: "1000.75" },
  { maturity: "4", couponRate: "4.50",  faceValue: "1000", price: "1005.10" },
  { maturity: "5", couponRate: "5.00",  faceValue: "1000", price: "1011.90" },
];

function rowsToBonds(rows: BondRow[]): BootstrapBond[] {
  return rows.map((r) => ({
    maturity:   parseInt(r.maturity),
    couponRate: parseFloat(r.couponRate) / 100,
    faceValue:  parseFloat(r.faceValue),
    price:      parseFloat(r.price),
  }));
}

/* ── Validation ──────────────────────────────────────────────── */

function validateRow(row: BondRow): RowErrors {
  const errors: RowErrors = {};
  const mat = parseFloat(row.maturity);
  const cr  = parseFloat(row.couponRate);
  const fv  = parseFloat(row.faceValue);
  const p   = parseFloat(row.price);

  if (!row.maturity || isNaN(mat) || mat <= 0 || !Number.isInteger(mat))
    errors.maturity = "Positive integer required";
  else if (mat > 50)
    errors.maturity = "Max 50 years";

  if (row.couponRate === "" || isNaN(cr) || cr < 0)
    errors.couponRate = "≥ 0%";
  else if (cr > 50)
    errors.couponRate = "Max 50%";

  if (!row.faceValue || isNaN(fv) || fv <= 0)
    errors.faceValue = "Positive value";

  if (!row.price || isNaN(p) || p <= 0)
    errors.price = "Positive value";

  return errors;
}

/* ── Spot rate chart ─────────────────────────────────────────── */

function SpotRateChart({ data }: { data: SpotRateRow[] }) {
  const chartData = data
    .filter((r) => !isNaN(r.spotRate))
    .map((r) => ({
      maturity: r.maturity,
      spotRate: parseFloat((r.spotRate * 100).toFixed(4)),
    }));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 24, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis
          dataKey="maturity"
          type="number"
          domain={["dataMin", "dataMax"]}
          ticks={chartData.map((d) => d.maturity)}
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          tickFormatter={(v) => `${v}y`}
          axisLine={false}
          tickLine={false}
          label={{ value: "Maturity (years)", position: "insideBottom", offset: -12, fontSize: 10, fill: "#475569" }}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          tickFormatter={(v) => `${Number(v).toFixed(2)}%`}
          axisLine={false}
          tickLine={false}
          width={52}
          domain={["auto", "auto"]}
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
          labelFormatter={(v) => `Maturity: ${v}y`}
          formatter={(v) => [`${Number(v).toFixed(4)}%`, "Spot Rate"]}
        />
        <Line type="monotone" dataKey="spotRate" stroke="#818cf8" strokeWidth={2} dot={false} />
        {chartData.map((d) => (
          <ReferenceDot
            key={d.maturity}
            x={d.maturity}
            y={d.spotRate}
            r={4}
            fill="#818cf8"
            stroke="#0f172a"
            strokeWidth={1.5}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export default function SpotRateBootstrapper() {
  const [rows,        setRows]        = useState<BondRow[]>(EXAMPLE_DATA);
  const [rowErrors,   setRowErrors]   = useState<RowErrors[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [results,     setResults]     = useState<SpotRateRow[] | null>(
    () => bootstrapSpotRates(rowsToBonds(EXAMPLE_DATA))
  );

  /* ── Row editing ───────────────────────────────────────────── */

  function updateRow(i: number, key: keyof BondRow, val: string) {
    setRows((prev) => prev.map((r, j) => (j === i ? { ...r, [key]: val } : r)));
    if (rowErrors[i]?.[key]) {
      setRowErrors((prev) =>
        prev.map((e, j) => (j === i ? { ...e, [key]: undefined } : e))
      );
    }
  }

  function addRow() {
    setRows((prev) => [...prev, { maturity: "", couponRate: "", faceValue: "1000", price: "" }]);
    setRowErrors((prev) => [...prev, {}]);
  }

  function removeRow(i: number) {
    setRows((prev) => prev.filter((_, j) => j !== i));
    setRowErrors((prev) => prev.filter((_, j) => j !== i));
  }

  /* ── Bootstrap ─────────────────────────────────────────────── */

  function handleBootstrap() {
    const errors = rows.map(validateRow);
    setRowErrors(errors);
    if (errors.some((e) => Object.keys(e).length > 0)) {
      setGlobalError("Fix input errors before bootstrapping.");
      return;
    }

    const mats   = rows.map((r) => parseInt(r.maturity));
    const unique = new Set(mats);
    if (unique.size !== mats.length) {
      setGlobalError("Each bond must have a unique maturity.");
      return;
    }

    const sorted = [...mats].sort((a, b) => a - b);
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] !== i + 1) {
        setGlobalError(
          `Maturities must be consecutive integers starting at 1 (found ${sorted[i]} at position ${i + 1}).`
        );
        return;
      }
    }

    setGlobalError(null);
    setResults(bootstrapSpotRates(rowsToBonds(rows)));
  }

  function handleReset() {
    setRows(EXAMPLE_DATA);
    setRowErrors([]);
    setGlobalError(null);
    setResults(bootstrapSpotRates(rowsToBonds(EXAMPLE_DATA)));
  }

  /* ── Shared styles ─────────────────────────────────────────── */

  function cellInput(hasErr: boolean) {
    return `w-full bg-slate-800 border ${
      hasErr ? "border-loss/60 focus:ring-loss" : "border-slate-700 focus:ring-teal"
    } rounded px-2 py-1.5 text-xs font-mono text-text-dark placeholder:text-slate-600 focus:outline-none focus:ring-1 transition-colors`;
  }

  return (
    <div className="p-5 space-y-5">

      {/* ── Input table ──────────────────────────────────────── */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between flex-wrap gap-2">
          <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
            Input Bonds
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setRows(EXAMPLE_DATA); setRowErrors([]); setGlobalError(null); }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-700 text-[10px] font-mono text-slate-400 hover:border-teal/50 hover:text-teal transition-colors"
            >
              Load Example Data
            </button>
            <button
              onClick={addRow}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-700 text-[10px] font-mono text-slate-400 hover:border-teal/50 hover:text-teal transition-colors"
            >
              <Plus size={11} />
              Add Row
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-800/80">
                {["Maturity (yrs)", "Coupon Rate (%)", "Face Value ($)", "Market Price ($)", ""].map(
                  (h, i) => (
                    <th
                      key={`${h}-${i}`}
                      className={`px-3 py-2.5 font-mono font-bold text-[10px] uppercase tracking-wider text-slate-500 text-left`}
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const errs = rowErrors[i] ?? {};
                return (
                  <tr
                    key={i}
                    className={`border-t border-slate-800 ${i % 2 === 0 ? "" : "bg-slate-800/20"}`}
                  >
                    <td className="px-3 py-2">
                      <input
                        type="number" min={1} max={50} step={1}
                        value={row.maturity}
                        onChange={(e) => updateRow(i, "maturity", e.target.value)}
                        placeholder="1"
                        className={cellInput(!!errs.maturity)}
                      />
                      {errs.maturity && (
                        <p className="mt-0.5 text-[10px] text-loss font-mono">{errs.maturity}</p>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number" min={0} max={50} step={0.25}
                        value={row.couponRate}
                        onChange={(e) => updateRow(i, "couponRate", e.target.value)}
                        placeholder="5.00"
                        className={cellInput(!!errs.couponRate)}
                      />
                      {errs.couponRate && (
                        <p className="mt-0.5 text-[10px] text-loss font-mono">{errs.couponRate}</p>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number" min={0} step={100}
                        value={row.faceValue}
                        onChange={(e) => updateRow(i, "faceValue", e.target.value)}
                        placeholder="1000"
                        className={cellInput(!!errs.faceValue)}
                      />
                      {errs.faceValue && (
                        <p className="mt-0.5 text-[10px] text-loss font-mono">{errs.faceValue}</p>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number" min={0} step={0.01}
                        value={row.price}
                        onChange={(e) => updateRow(i, "price", e.target.value)}
                        placeholder="1000.00"
                        className={cellInput(!!errs.price)}
                      />
                      {errs.price && (
                        <p className="mt-0.5 text-[10px] text-loss font-mono">{errs.price}</p>
                      )}
                    </td>
                    <td className="px-2 py-2">
                      <button
                        onClick={() => removeRow(i)}
                        disabled={rows.length <= 1}
                        className="p-1 rounded text-slate-600 hover:text-loss hover:bg-loss/10 transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
                        title="Remove row"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-800 px-4 py-2 flex items-start gap-1.5">
          <Info size={10} className="text-slate-600 mt-0.5 shrink-0" />
          <p className="text-[10px] font-mono text-slate-600 leading-relaxed">
            Requires consecutive integer maturities starting at 1 (e.g. 1, 2, 3, …). Annual coupons assumed. Each bond yields exactly one new spot rate.
          </p>
        </div>
      </div>

      {/* ── Action bar ───────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={handleBootstrap}
          className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-teal text-navy font-bold text-sm font-sans hover:bg-teal/90 active:scale-[0.98] transition-all focus:outline-none focus:ring-2 focus:ring-teal focus:ring-offset-2 focus:ring-offset-bg-dark"
        >
          <PlayCircle size={15} />
          Bootstrap Spot Rates
        </button>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2.5 rounded-md border border-slate-700 text-slate-400 text-sm font-sans hover:border-slate-500 hover:text-slate-300 transition-colors"
        >
          <RotateCcw size={13} />
          Reset
        </button>
        {globalError && (
          <div className="flex items-center gap-1.5 text-loss text-xs font-sans">
            <AlertCircle size={13} className="shrink-0" />
            {globalError}
          </div>
        )}
      </div>

      {/* ── Results ──────────────────────────────────────────── */}
      {results && results.length > 0 && (
        <div className="space-y-4">

          {/* Spot rates summary table */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Bootstrapped Spot Rates
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-800/80">
                    {[
                      "Maturity t",
                      "Spot Rate s_t",
                      "Discount Factor (1+s_t)^−t",
                      "Coupon Rate",
                      "Market Price",
                    ].map((h, i) => (
                      <th
                        key={h}
                        className={`px-4 py-2.5 font-mono font-bold text-[10px] uppercase tracking-wider text-slate-500 ${
                          i === 0 ? "text-left" : "text-right"
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => {
                    const bond = rows.find((b) => parseInt(b.maturity) === r.maturity);
                    return (
                      <tr
                        key={r.maturity}
                        className={`border-t border-slate-800 hover:bg-slate-800/50 transition-colors ${
                          i % 2 === 0 ? "" : "bg-slate-800/20"
                        }`}
                      >
                        <td className="px-4 py-2.5 font-mono font-bold text-text-dark text-left">
                          {r.maturity}y
                        </td>
                        <td
                          className={`px-4 py-2.5 font-mono font-bold text-right tabular-nums ${
                            isNaN(r.spotRate) ? "text-loss" : "text-teal"
                          }`}
                        >
                          {isNaN(r.spotRate) ? "ERROR" : `${(r.spotRate * 100).toFixed(4)}%`}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-text-dark text-right tabular-nums">
                          {isNaN(r.discountFactor) ? "—" : r.discountFactor.toFixed(6)}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-slate-400 text-right tabular-nums">
                          {bond ? `${bond.couponRate}%` : "—"}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-slate-400 text-right tabular-nums">
                          {bond ? `$${parseFloat(bond.price).toFixed(2)}` : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Spot rate curve chart */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Spot Rate Curve
              </span>
            </div>
            <div className="p-4">
              <SpotRateChart data={results} />
            </div>
          </div>

          {/* Step-by-step calculation log */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Step-by-Step Calculation Log
              </span>
            </div>
            <div className="p-4 space-y-3">
              {results.map((r, i) => (
                <div
                  key={r.maturity}
                  className="rounded-md overflow-hidden border border-slate-700/40"
                >
                  <div className="px-3 py-2 bg-slate-800/80 flex items-center justify-between flex-wrap gap-2">
                    <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-teal uppercase">
                      Step {i + 1} — Maturity t = {r.maturity} year{r.maturity !== 1 ? "s" : ""}
                    </span>
                    {!isNaN(r.spotRate) && (
                      <span className="text-xs font-mono font-bold text-teal tabular-nums">
                        s<sub>{r.maturity}</sub> = {(r.spotRate * 100).toFixed(4)}%
                      </span>
                    )}
                  </div>
                  <div className="bg-slate-950/60 px-4 py-3">
                    <pre className="text-[11px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                      {r.calculationSteps.join("\n")}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key insight */}
          <div className="rounded-lg border border-teal/20 bg-teal/5 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Info size={14} className="text-teal shrink-0" />
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-teal uppercase">
                Key Insight
              </span>
            </div>
            <p className="text-sm font-sans text-slate-300 leading-relaxed">
              Spot rates eliminate the{" "}
              <span className="text-text-dark font-medium">coupon reinvestment assumption</span>{" "}
              embedded in YTM. Each s<sub>t</sub> is the pure discount rate for a single cash flow at
              time t, extracted by stripping previously solved spot rates from each successive bond
              price — one new unknown per bond.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {[
                {
                  heading: "Why bootstrapping works",
                  body: "Each new bond adds exactly one unknown (the new spot rate). Known shorter-maturity spot rates handle all intermediate coupons, leaving one equation and one unknown.",
                },
                {
                  heading: "Par bond vs. spot rate",
                  body: "When a bond trades at par, its coupon rate equals its par yield — not its spot rate. Spot rates generally differ and reveal the true term structure of discount rates.",
                },
                {
                  heading: "Interpolation caveat",
                  body: "Standard bootstrapping requires bonds at every consecutive maturity. Real desks use cubic spline or Nelson–Siegel models to fill gaps in sparse market data.",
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
