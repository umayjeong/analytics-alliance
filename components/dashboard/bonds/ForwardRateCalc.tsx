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
  Legend,
} from "recharts";
import { AlertCircle, Plus, Trash2, Info, PlayCircle, RotateCcw } from "lucide-react";
import {
  oneYearForwardRates,
  multiPeriodForwardRate,
  SpotRateInput,
  ForwardRateRow,
} from "@/lib/bonds";

/* ── Example data ────────────────────────────────────────────── */

const EXAMPLE_SPOTS: Array<{ maturity: string; spotRate: string }> = [
  { maturity: "1", spotRate: "3.00" },
  { maturity: "2", spotRate: "3.50" },
  { maturity: "3", spotRate: "4.00" },
  { maturity: "4", spotRate: "4.50" },
  { maturity: "5", spotRate: "5.00" },
];

function rowsToInputs(
  rows: Array<{ maturity: string; spotRate: string }>
): SpotRateInput[] {
  return rows.map((r) => ({
    maturity: parseInt(r.maturity),
    spotRate: parseFloat(r.spotRate) / 100,
  }));
}

/* ── Validation ──────────────────────────────────────────────── */

interface RowErr {
  maturity?: string;
  spotRate?: string;
}

function validateRow(r: { maturity: string; spotRate: string }): RowErr {
  const err: RowErr = {};
  const mat = parseFloat(r.maturity);
  const sr  = parseFloat(r.spotRate);
  if (!r.maturity || isNaN(mat) || mat <= 0 || !Number.isInteger(mat))
    err.maturity = "Positive integer";
  else if (mat > 50)
    err.maturity = "Max 50y";
  if (r.spotRate === "" || isNaN(sr) || sr <= 0)
    err.spotRate = "Rate > 0%";
  else if (sr > 50)
    err.spotRate = "Max 50%";
  return err;
}

function validateAll(
  rows: Array<{ maturity: string; spotRate: string }>
): { rowErrors: RowErr[]; globalError: string | null } {
  const rowErrors = rows.map(validateRow);
  if (rowErrors.some((e) => Object.keys(e).length > 0))
    return { rowErrors, globalError: "Fix input errors before calculating." };

  const mats   = rows.map((r) => parseInt(r.maturity));
  const unique = new Set(mats);
  if (unique.size !== mats.length)
    return { rowErrors, globalError: "Each maturity must be unique." };

  const sorted = [...mats].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i] !== i + 1)
      return {
        rowErrors,
        globalError: `Maturities must be consecutive integers starting at 1 (found ${sorted[i]} at position ${i + 1}).`,
      };
  }

  if (rows.length < 2)
    return { rowErrors, globalError: "Enter at least 2 maturities to compute forward rates." };

  return { rowErrors, globalError: null };
}

/* ── Overlay chart ───────────────────────────────────────────── */

function OverlayChart({ rows }: { rows: ForwardRateRow[] }) {
  const data = rows.map((r) => ({
    maturity:    r.maturity,
    spotRate:    +(r.spotRate * 100).toFixed(4),
    forwardRate: r.oneYearForward !== null
      ? +(r.oneYearForward * 100).toFixed(4)
      : undefined,
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 10, right: 20, bottom: 24, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis
          dataKey="maturity"
          type="number"
          domain={["dataMin", "dataMax"]}
          ticks={data.map((d) => d.maturity)}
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
          labelFormatter={(v) => `t = ${v}y`}
          formatter={(v, name) => [
            `${Number(v).toFixed(4)}%`,
            name === "spotRate" ? "Spot Rate" : "1Y Forward",
          ]}
        />
        <Legend
          wrapperStyle={{ fontSize: 10, fontFamily: "var(--font-jetbrains-mono)", paddingTop: 8 }}
          formatter={(value) =>
            value === "spotRate" ? "Spot Rate s_t" : "One-Year Forward f_t"
          }
        />
        <Line
          type="monotone"
          dataKey="spotRate"
          stroke="#94a3b8"
          strokeWidth={2}
          dot={{ r: 3, fill: "#94a3b8", stroke: "#0f172a", strokeWidth: 1.5 }}
          connectNulls={false}
        />
        <Line
          type="monotone"
          dataKey="forwardRate"
          stroke="#818cf8"
          strokeWidth={2}
          dot={{ r: 3, fill: "#818cf8", stroke: "#0f172a", strokeWidth: 1.5 }}
          connectNulls={false}
          strokeDasharray="6 2"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export default function ForwardRateCalc() {
  const [rows, setRows] = useState(EXAMPLE_SPOTS);
  const [rowErrors, setRowErrors] = useState<RowErr[]>([]);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Compute on mount from example data
  const [forwardRows, setForwardRows] = useState<ForwardRateRow[] | null>(() =>
    oneYearForwardRates(rowsToInputs(EXAMPLE_SPOTS))
  );

  // Multi-period widget state
  const [mpT1, setMpT1] = useState<number>(1);
  const [mpT2, setMpT2] = useState<number>(3);

  /* ── Row editing ─────────────────────────────────────────── */

  function updateRow(
    i: number,
    key: "maturity" | "spotRate",
    val: string
  ) {
    setRows((prev) => prev.map((r, j) => (j === i ? { ...r, [key]: val } : r)));
    if (rowErrors[i]?.[key]) {
      setRowErrors((prev) =>
        prev.map((e, j) => (j === i ? { ...e, [key]: undefined } : e))
      );
    }
  }

  function addRow() {
    setRows((prev) => [...prev, { maturity: "", spotRate: "" }]);
    setRowErrors((prev) => [...prev, {}]);
  }

  function removeRow(i: number) {
    setRows((prev) => prev.filter((_, j) => j !== i));
    setRowErrors((prev) => prev.filter((_, j) => j !== i));
  }

  /* ── Calculate ───────────────────────────────────────────── */

  function handleCalculate() {
    const { rowErrors: errs, globalError: gErr } = validateAll(rows);
    setRowErrors(errs);
    setGlobalError(gErr);
    if (gErr) return;

    const inputs = rowsToInputs(rows);
    const result = oneYearForwardRates(inputs);
    setForwardRows(result);

    // Reset multi-period selectors to valid range
    const mats = result.map((r) => r.maturity).sort((a, b) => a - b);
    setMpT1(mats[0]);
    setMpT2(mats[Math.min(2, mats.length - 1)]);
  }

  function handleReset() {
    setRows(EXAMPLE_SPOTS);
    setRowErrors([]);
    setGlobalError(null);
    setForwardRows(oneYearForwardRates(rowsToInputs(EXAMPLE_SPOTS)));
    setMpT1(1);
    setMpT2(3);
  }

  /* ── Multi-period forward rate ───────────────────────────── */

  const availableMaturities = useMemo(
    () =>
      forwardRows
        ? forwardRows.map((r) => r.maturity).sort((a, b) => a - b)
        : [],
    [forwardRows]
  );

  const mpResult = useMemo(() => {
    if (!forwardRows || mpT1 >= mpT2) return null;
    try {
      const spots = forwardRows.map((r) => ({
        maturity: r.maturity,
        spotRate: r.spotRate,
      }));
      const f = multiPeriodForwardRate(spots, mpT1, mpT2);
      const s1 = spots.find((s) => s.maturity === mpT1)!;
      const s2 = spots.find((s) => s.maturity === mpT2)!;
      const growth1 = Math.pow(1 + s1.spotRate, mpT1);
      const growth2 = Math.pow(1 + s2.spotRate, mpT2);
      const n = mpT2 - mpT1;
      return { f, s1, s2, growth1, growth2, n };
    } catch {
      return null;
    }
  }, [forwardRows, mpT1, mpT2]);

  /* ── Arbitrage box data ──────────────────────────────────── */

  const arbitrage = useMemo(() => {
    if (!forwardRows || forwardRows.length < 2) return null;
    const sorted = [...forwardRows].sort((a, b) => a.maturity - b.maturity);
    const r1 = sorted[0];
    const r2 = sorted[1];
    if (r1.oneYearForward === null) return null;
    const f1 = r1.oneYearForward;
    const stratA = Math.pow(1 + r2.spotRate, r2.maturity);
    const stratB = Math.pow(1 + r1.spotRate, r1.maturity) * (1 + f1);
    return { r1, r2, f1, stratA, stratB };
  }, [forwardRows]);

  /* ── Shared input style ──────────────────────────────────── */

  function cellCls(hasErr: boolean) {
    return `w-full bg-slate-800 border ${
      hasErr
        ? "border-loss/60 focus:ring-loss"
        : "border-slate-700 focus:ring-teal"
    } rounded px-2 py-1.5 text-xs font-mono text-text-dark placeholder:text-slate-600 focus:outline-none focus:ring-1 transition-colors`;
  }

  const f4   = (n: number) => n.toFixed(4);
  const f6   = (n: number) => n.toFixed(6);
  const pct4 = (n: number) => `${(n * 100).toFixed(4)}%`;

  return (
    <div className="p-5 space-y-5">

      {/* ── Input section ────────────────────────────────────── */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between flex-wrap gap-2">
          <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
            Spot Rate Inputs
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setRows(EXAMPLE_SPOTS); setRowErrors([]); setGlobalError(null); }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-700 text-[10px] font-mono text-slate-400 hover:border-teal/50 hover:text-teal transition-colors"
            >
              Load Example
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
                {["Maturity (yrs)", "Spot Rate (%)", ""].map((h, i) => (
                  <th
                    key={`${h}-${i}`}
                    className="px-4 py-2.5 font-mono font-bold text-[10px] uppercase tracking-wider text-slate-500 text-left"
                  >
                    {h}
                  </th>
                ))}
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
                    <td className="px-4 py-2" style={{ width: "200px" }}>
                      <input
                        type="number" min={1} max={50} step={1}
                        value={row.maturity}
                        onChange={(e) => updateRow(i, "maturity", e.target.value)}
                        placeholder="1"
                        className={cellCls(!!errs.maturity)}
                      />
                      {errs.maturity && (
                        <p className="mt-0.5 text-[10px] text-loss font-mono">{errs.maturity}</p>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number" min={0.01} max={50} step={0.01}
                        value={row.spotRate}
                        onChange={(e) => updateRow(i, "spotRate", e.target.value)}
                        placeholder="3.00"
                        className={cellCls(!!errs.spotRate)}
                      />
                      {errs.spotRate && (
                        <p className="mt-0.5 text-[10px] text-loss font-mono">{errs.spotRate}</p>
                      )}
                    </td>
                    <td className="px-3 py-2" style={{ width: "40px" }}>
                      <button
                        onClick={() => removeRow(i)}
                        disabled={rows.length <= 2}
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
            Consecutive integer maturities starting at 1 required. Paste spot rates from the
            Spot Rate Bootstrapper or enter manually.
          </p>
        </div>
      </div>

      {/* ── Action bar ───────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={handleCalculate}
          className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-teal text-navy font-bold text-sm font-sans hover:bg-teal/90 active:scale-[0.98] transition-all focus:outline-none focus:ring-2 focus:ring-teal focus:ring-offset-2 focus:ring-offset-bg-dark"
        >
          <PlayCircle size={15} />
          Calculate Forward Rates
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
      {forwardRows && forwardRows.length > 0 && (
        <div className="space-y-4">

          {/* Combined rates table */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Spot Rates &amp; One-Period Forward Rates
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
                      "1Y Forward f_t → t+1",
                      "Forward Premium (f_t − s_t)",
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
                  {[...forwardRows]
                    .sort((a, b) => a.maturity - b.maturity)
                    .map((row, i) => {
                      const disc    = 1 / Math.pow(1 + row.spotRate, row.maturity);
                      const premium = row.oneYearForward !== null
                        ? row.oneYearForward - row.spotRate
                        : null;
                      return (
                        <tr
                          key={row.maturity}
                          className={`border-t border-slate-800 hover:bg-slate-800/50 transition-colors ${
                            i % 2 === 0 ? "" : "bg-slate-800/20"
                          }`}
                        >
                          <td className="px-4 py-2.5 font-mono font-bold text-text-dark text-left">
                            {row.maturity}y
                          </td>
                          <td className="px-4 py-2.5 font-mono text-slate-300 text-right tabular-nums">
                            {pct4(row.spotRate)}
                          </td>
                          <td className="px-4 py-2.5 font-mono text-slate-400 text-right tabular-nums">
                            {disc.toFixed(6)}
                          </td>
                          <td className="px-4 py-2.5 font-mono font-bold text-right tabular-nums text-teal">
                            {row.oneYearForward !== null
                              ? pct4(row.oneYearForward)
                              : <span className="text-slate-600 font-normal">—</span>}
                          </td>
                          <td
                            className={`px-4 py-2.5 font-mono text-right tabular-nums ${
                              premium === null
                                ? "text-slate-600"
                                : premium > 0
                                ? "text-teal"
                                : premium < 0
                                ? "text-loss"
                                : "text-slate-400"
                            }`}
                          >
                            {premium === null
                              ? "—"
                              : `${premium > 0 ? "+" : ""}${(premium * 100).toFixed(4)}%`}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Overlay chart */}
          <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between flex-wrap gap-2">
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                Spot Rate vs. Forward Rate Curve
              </span>
              <div className="flex items-center gap-4 text-[10px] font-mono">
                <span className="text-[#94a3b8]">—— Spot s_t</span>
                <span className="text-teal">– – Forward f_t</span>
              </div>
            </div>
            <div className="p-4">
              <OverlayChart rows={forwardRows} />
            </div>
          </div>

          {/* Multi-period widget + arbitrage box side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

            {/* Multi-period forward rate calculator */}
            <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-700/60">
                <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                  Multi-Period Forward Rate f(t₁, t₂)
                </span>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-end gap-3 flex-wrap">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-slate-500">
                      From year t₁
                    </label>
                    <select
                      value={mpT1}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setMpT1(v);
                        if (mpT2 <= v) setMpT2(availableMaturities.find((m) => m > v) ?? v + 1);
                      }}
                      className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm font-mono text-text-dark focus:outline-none focus:ring-1 focus:ring-teal transition-colors"
                    >
                      {availableMaturities
                        .filter((m) => m < availableMaturities[availableMaturities.length - 1])
                        .map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-slate-500">
                      To year t₂
                    </label>
                    <select
                      value={mpT2}
                      onChange={(e) => setMpT2(Number(e.target.value))}
                      className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm font-mono text-text-dark focus:outline-none focus:ring-1 focus:ring-teal transition-colors"
                    >
                      {availableMaturities
                        .filter((m) => m > mpT1)
                        .map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                    </select>
                  </div>
                </div>

                {mpResult && (
                  <div className="space-y-3">
                    <div className="rounded-md bg-slate-800/60 border border-teal/20 p-4 space-y-1">
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                        Result
                      </p>
                      <p className="text-3xl font-mono font-bold text-teal tabular-nums">
                        {pct4(mpResult.f)}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {mpT2 - mpT1}-year forward rate starting in year {mpT1}
                      </p>
                    </div>

                    <div className="rounded-md bg-slate-950/60 border border-slate-700/40 px-4 py-3">
                      <pre className="text-[11px] font-mono text-slate-400 leading-relaxed whitespace-pre-wrap">
{`f(${mpT1}, ${mpT2}) = ( (1+s${mpT2})^${mpT2} / (1+s${mpT1})^${mpT1} )^(1/${mpT2-mpT1}) − 1

         = ( ${f6(mpResult.growth2)} / ${f6(mpResult.growth1)} )^(1/${mpT2-mpT1}) − 1

         = ${f6(mpResult.growth2 / mpResult.growth1)}^(1/${mpT2-mpT1}) − 1

         = ${f6(Math.pow(mpResult.growth2 / mpResult.growth1, 1 / mpResult.n))} − 1

       → ${pct4(mpResult.f)}`}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Arbitrage verification */}
            {arbitrage && (
              <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
                <div className="px-4 py-2.5 border-b border-slate-700/60">
                  <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
                    Arbitrage Verification
                  </span>
                </div>
                <div className="p-4 space-y-4">
                  <p className="text-[11px] font-sans text-slate-400 leading-relaxed">
                    Two strategies for $1 over {arbitrage.r2.maturity} years must produce the same
                    terminal value — otherwise a riskless profit exists.
                  </p>

                  {/* Strategy A */}
                  <div className="rounded-md bg-slate-800/40 border border-slate-700/40 px-4 py-3 space-y-2">
                    <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      Strategy A — invest at s{arbitrage.r2.maturity} for {arbitrage.r2.maturity} years
                    </p>
                    <pre className="text-[11px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
{`$1 × (1 + s${arbitrage.r2.maturity})^${arbitrage.r2.maturity}
   = $1 × (1 + ${pct4(arbitrage.r2.spotRate)})^${arbitrage.r2.maturity}
   = $1 × ${f6(arbitrage.stratA)}`}
                    </pre>
                    <p className="text-sm font-mono font-bold text-teal">
                      = ${f6(arbitrage.stratA)}
                    </p>
                  </div>

                  {/* Strategy B */}
                  <div className="rounded-md bg-slate-800/40 border border-slate-700/40 px-4 py-3 space-y-2">
                    <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      Strategy B — invest at s{arbitrage.r1.maturity}, roll at f{arbitrage.r1.maturity}
                    </p>
                    <pre className="text-[11px] font-mono text-slate-300 leading-relaxed whitespace-pre-wrap">
{`$1 × (1 + s${arbitrage.r1.maturity}) × (1 + f${arbitrage.r1.maturity})
   = $1 × (1 + ${pct4(arbitrage.r1.spotRate)}) × (1 + ${pct4(arbitrage.f1)})
   = $1 × ${f4(1 + arbitrage.r1.spotRate)} × ${f4(1 + arbitrage.f1)}`}
                    </pre>
                    <p className="text-sm font-mono font-bold text-teal">
                      = ${f6(arbitrage.stratB)}
                    </p>
                  </div>

                  {/* Equality check */}
                  <div
                    className={`rounded-md px-4 py-2.5 flex items-center gap-2 border ${
                      Math.abs(arbitrage.stratA - arbitrage.stratB) < 1e-8
                        ? "border-gain/30 bg-gain/5"
                        : "border-loss/30 bg-loss/5"
                    }`}
                  >
                    <span
                      className={`text-sm font-mono font-bold ${
                        Math.abs(arbitrage.stratA - arbitrage.stratB) < 1e-8
                          ? "text-gain"
                          : "text-loss"
                      }`}
                    >
                      {Math.abs(arbitrage.stratA - arbitrage.stratB) < 1e-8
                        ? `A = B = $${f6(arbitrage.stratA)}  ✓  No arbitrage`
                        : `Discrepancy: $${Math.abs(arbitrage.stratA - arbitrage.stratB).toExponential(3)}`}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Explanation */}
          <div className="rounded-lg border border-teal/20 bg-teal/5 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Info size={14} className="text-teal shrink-0" />
              <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-teal uppercase">
                What Forward Rates Mean
              </span>
            </div>
            <p className="text-sm font-sans text-slate-300 leading-relaxed">
              The forward rate f<sub>t</sub> represents the{" "}
              <span className="text-text-dark font-medium">
                market-implied rate at which one can lock in borrowing or lending from period t to
                t+1 today
              </span>
              . It is <span className="text-text-dark font-medium">not a forecast</span> — it is the
              rate that prevents arbitrage between term structures. Any deviation would allow a
              riskless profit by combining long and short positions across maturities.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {[
                {
                  heading: "Upward slope → rising forwards",
                  body: "When the spot curve slopes up, forward rates lie above it and rise faster. Each forward rate must 'pull' the average up to match the longer-maturity spot rate.",
                },
                {
                  heading: "Expectations hypothesis",
                  body: "One theory holds that forward rates equal the market's expected future spot rates. In practice they also embed a liquidity premium for holding longer-term bonds.",
                },
                {
                  heading: "Locking in a forward rate",
                  body: "A borrower can synthetically lock in f(t1, t2) today: borrow at s_t2 for t2 years and simultaneously lend at s_t1 for t1 years. No cash changes hands until t1.",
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
