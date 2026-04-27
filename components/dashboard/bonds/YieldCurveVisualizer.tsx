"use client";

import { useState, useEffect, useMemo } from "react";
import {
  ComposedChart,
  LineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  ReferenceArea,
  Legend,
} from "recharts";
import { AlertCircle, Info, RefreshCw, Calendar } from "lucide-react";
import { computeYieldCurves, curveSummary, CurvePoint } from "@/lib/yieldCurve";

/* ── Constants ───────────────────────────────────────────────── */

const PAR_COLOR = "#60a5fa";   // blue-400  (navy-ish on dark bg)
const SPOT_COLOR  = "#818cf8"; // purple
const FWD_COLOR   = "#EF4444"; // loss red

// NBER recession dates — shaded on the spread history chart
const RECESSIONS = [
  { start: "2007-12-01", end: "2009-06-01" },
  { start: "2020-02-01", end: "2020-04-01" },
];

/* ── Local-date helper ───────────────────────────────────────── */

function localDateStr(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

/* ── API response types ──────────────────────────────────────── */

interface TreasuryYieldPoint {
  seriesId: string;
  label:    string;
  years:    number;
  value:    number | null;
  date:     string | null;
}

interface SpreadPoint {
  date:   string;
  spread: number | null;
  rate10: number | null;
  rate2:  number | null;
}

/* ── Custom tooltip ──────────────────────────────────────────── */

interface TooltipPayloadEntry {
  dataKey: string;
  value:   number | null;
  color:   string;
  name:    string;
}

function CurveTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}) {
  if (!active || !payload?.length) return null;
  const label = (payload[0] as any)?.payload?.label as string | undefined;
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 space-y-1 min-w-[160px]">
      <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
        {label ?? "—"}
      </p>
      {payload.map((e) =>
        e.value !== null && e.value !== undefined ? (
          <p key={e.dataKey} className="text-xs font-mono" style={{ color: e.color }}>
            {e.name}: {Number(e.value).toFixed(4)}%
          </p>
        ) : null
      )}
    </div>
  );
}

/* ── Main yield curve chart ──────────────────────────────────── */

function MainCurveChart({
  data,
  showPar,
  showSpot,
  showFwd,
}: {
  data: CurvePoint[];
  showPar: boolean;
  showSpot: boolean;
  showFwd: boolean;
}) {
  const chartData = data.map((p) => ({
    idx:   p.idx,
    label: p.label,
    par:   p.parYield,
    spot:  p.spotRate,
    fwd:   p.forwardRate,
  }));

  const ticks = data.map((_, i) => i);

  return (
    <ResponsiveContainer width="100%" height={340}>
      <LineChart data={chartData} margin={{ top: 10, right: 24, bottom: 24, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis
          dataKey="idx"
          type="number"
          domain={[0, data.length - 1]}
          ticks={ticks}
          tickFormatter={(i: number) => data[i]?.label ?? ""}
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          axisLine={false}
          tickLine={false}
          label={{
            value: "Maturity",
            position: "insideBottom",
            offset: -12,
            fontSize: 10,
            fill: "#475569",
          }}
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
          content={<CurveTooltip />}
          cursor={{ stroke: "#334155", strokeWidth: 1 }}
        />
        <Legend
          wrapperStyle={{ fontSize: 10, fontFamily: "var(--font-jetbrains-mono)", paddingTop: 10 }}
          formatter={(v) =>
            ({ par: "Par Yield (observed)", spot: "Spot Rate (bootstrapped)", fwd: "Forward Rate (implied)" }[v as string] ?? v)
          }
        />
        {showPar && (
          <Line
            type="monotone"
            dataKey="par"
            name="par"
            stroke={PAR_COLOR}
            strokeWidth={2}
            dot={{ r: 3, fill: PAR_COLOR, stroke: "#0f172a", strokeWidth: 1.5 }}
            connectNulls={false}
            activeDot={{ r: 5 }}
          />
        )}
        {showSpot && (
          <Line
            type="monotone"
            dataKey="spot"
            name="spot"
            stroke={SPOT_COLOR}
            strokeWidth={2}
            dot={{ r: 3, fill: SPOT_COLOR, stroke: "#0f172a", strokeWidth: 1.5 }}
            strokeDasharray="6 2"
            connectNulls={false}
            activeDot={{ r: 5 }}
          />
        )}
        {showFwd && (
          <Line
            type="monotone"
            dataKey="fwd"
            name="fwd"
            stroke={FWD_COLOR}
            strokeWidth={2}
            dot={{ r: 3, fill: FWD_COLOR, stroke: "#0f172a", strokeWidth: 1.5 }}
            strokeDasharray="3 3"
            connectNulls={false}
            activeDot={{ r: 5 }}
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}

/* ── Historical spread chart ─────────────────────────────────── */

function SpreadHistoryChart({ data }: { data: SpreadPoint[] }) {
  if (data.length === 0) {
    return (
      <div className="h-[180px] flex items-center justify-center text-slate-600 text-xs font-mono">
        Loading spread history…
      </div>
    );
  }

  const chartData = data.map((d) => ({
    date:   d.date,
    spread: d.spread,
    pos:    Math.max(d.spread ?? 0, 0),
    neg:    Math.min(d.spread ?? 0, 0),
  }));

  const yearTicks = chartData
    .filter((d) => d.date.slice(5, 7) === "01")
    .map((d) => d.date);

  const values  = chartData.map((d) => d.spread ?? 0);
  const minVal  = Math.min(...values) - 0.1;
  const maxVal  = Math.max(...values) + 0.1;

  return (
    <ResponsiveContainer width="100%" height={180}>
      <ComposedChart data={chartData} margin={{ top: 8, right: 16, bottom: 20, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />

        {/* Recession shading */}
        {RECESSIONS.map((r) => (
          <ReferenceArea
            key={r.start}
            x1={r.start}
            x2={r.end}
            fill="#94a3b8"
            fillOpacity={0.12}
            label={{ value: "Recession", position: "insideTopLeft", fontSize: 8, fill: "#64748b" }}
          />
        ))}

        {/* Positive area (green above 0) */}
        <Area
          type="monotone"
          dataKey="pos"
          stroke="none"
          fill="#10B981"
          fillOpacity={0.18}
          baseValue={0}
          legendType="none"
          isAnimationActive={false}
        />
        {/* Negative area (red below 0) */}
        <Area
          type="monotone"
          dataKey="neg"
          stroke="none"
          fill="#EF4444"
          fillOpacity={0.18}
          baseValue={0}
          legendType="none"
          isAnimationActive={false}
        />

        <ReferenceLine y={0} stroke="#475569" strokeDasharray="4 2" strokeWidth={1} />

        <Line
          type="monotone"
          dataKey="spread"
          stroke="#94a3b8"
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />

        <XAxis
          dataKey="date"
          type="category"
          ticks={yearTicks}
          tickFormatter={(v: string) => `'${v.slice(2, 4)}`}
          tick={{ fontSize: 9, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 9, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
          axisLine={false}
          tickLine={false}
          width={40}
          domain={[minVal, maxVal]}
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
          formatter={(v) => [
            `${Number(v).toFixed(4)}%`,
            "10Y–2Y Spread",
          ]}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export default function YieldCurveVisualizer() {
  const [date,    setDate]    = useState(localDateStr);
  const [showPar, setShowPar] = useState(true);
  const [showSpot,setShowSpot]= useState(true);
  const [showFwd, setShowFwd] = useState(true);

  const [curveData,     setCurveData]     = useState<CurvePoint[] | null>(null);
  const [actualDate,    setActualDate]    = useState<string | null>(null);
  const [loading,       setLoading]       = useState(true);
  const [error,         setError]         = useState<string | null>(null);
  const [spreadHistory, setSpreadHistory] = useState<SpreadPoint[]>([]);

  /* ── Fetch yield curve ─────────────────────────────────────── */
  useEffect(() => {
    if (!date) return;
    setLoading(true);
    setError(null);
    setCurveData(null);

    fetch(`/api/treasury?date=${date}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.error && !json.yields) throw new Error(json.error);
        const pts = (json.yields as TreasuryYieldPoint[]).map((y) => ({
          label:    y.label,
          years:    y.years,
          parYield: y.value,
        }));
        setCurveData(computeYieldCurves(pts));
        setActualDate(json.date ?? date);
        if (json.error) setError(json.error); // soft error: date had no data
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [date]);

  /* ── Fetch spread history ──────────────────────────────────── */
  useEffect(() => {
    if (!date) return;
    fetch(`/api/treasury?mode=spread_history&date=${date}`)
      .then((res) => res.json())
      .then((json) => setSpreadHistory(json.spread ?? []))
      .catch(() => setSpreadHistory([]));
  }, [date]);

  /* ── Derived values ────────────────────────────────────────── */
  const spread10y2y = useMemo(() => {
    if (!curveData) return null;
    const t10 = curveData.find((p) => p.label === "10Y")?.parYield ?? null;
    const t2  = curveData.find((p) => p.label === "2Y")?.parYield  ?? null;
    if (t10 === null || t2 === null) return null;
    return parseFloat((t10 - t2).toFixed(4));
  }, [curveData]);

  const summary = useMemo(
    () => (curveData ? curveSummary(curveData) : null),
    [curveData]
  );

  const spreadColor =
    spread10y2y === null
      ? "text-slate-500"
      : spread10y2y < -0.1
      ? "text-loss"
      : spread10y2y <= 0.1
      ? "text-slate-400"
      : "text-gain";

  const spreadBorder =
    spread10y2y === null
      ? "border-slate-700/60"
      : spread10y2y < -0.1
      ? "border-loss/30"
      : spread10y2y <= 0.1
      ? "border-slate-700/60"
      : "border-gain/30";

  const today = localDateStr();

  return (
    <div className="p-5 space-y-4">

      {/* ── Controls bar ─────────────────────────────────────── */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-lg px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-3">

        {/* Date picker */}
        <div className="flex items-center gap-2">
          <Calendar size={13} className="text-slate-500 shrink-0" />
          <label className="text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-slate-500 shrink-0">
            Date
          </label>
          <input
            type="date"
            value={date}
            max={today}
            onChange={(e) => setDate(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs font-mono text-text-dark focus:outline-none focus:ring-1 focus:ring-teal transition-colors"
          />
          {actualDate && actualDate !== date && (
            <span className="text-[10px] font-mono text-slate-500">
              → data from {actualDate}
            </span>
          )}
        </div>

        {/* Curve toggles */}
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-slate-500">
            Show
          </span>
          {[
            { key: "par",  label: "Par Yield",     color: PAR_COLOR,  val: showPar,  set: setShowPar  },
            { key: "spot", label: "Spot Rate",      color: SPOT_COLOR, val: showSpot, set: setShowSpot },
            { key: "fwd",  label: "Forward Rate",   color: FWD_COLOR,  val: showFwd,  set: setShowFwd  },
          ].map(({ key, label, color, val, set }) => (
            <label key={key} className="flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={val}
                onChange={(e) => set(e.target.checked)}
                className="w-3 h-3 rounded"
                style={{ accentColor: color }}
              />
              <span className="text-xs font-mono" style={{ color }}>
                {label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* ── Main chart ───────────────────────────────────────── */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
              U.S. Treasury Yield Curve
            </span>
            {actualDate && (
              <span className="ml-3 text-[10px] font-mono text-slate-600">
                {actualDate}
              </span>
            )}
          </div>
          {loading && (
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
              <RefreshCw size={10} className="animate-spin" />
              Fetching FRED data…
            </div>
          )}
        </div>

        <div className="p-4 min-h-[340px] flex items-center justify-center">
          {loading && !curveData ? (
            <div className="flex flex-col items-center gap-2 text-slate-600">
              <RefreshCw size={20} className="animate-spin" />
              <p className="text-xs font-mono">Loading Treasury data…</p>
            </div>
          ) : error && !curveData ? (
            <div className="flex flex-col items-center gap-2 text-center max-w-sm">
              <AlertCircle size={20} className="text-loss" />
              <p className="text-xs font-sans text-slate-400 leading-relaxed">{error}</p>
              <p className="text-[11px] font-mono text-slate-600">
                Try a different date, or check that FRED_API_KEY is set in .env.local.
              </p>
            </div>
          ) : curveData ? (
            <div className="w-full">
              {error && (
                <div className="mb-3 flex items-center gap-2 text-yellow-500 text-xs font-sans">
                  <AlertCircle size={12} />
                  {error}
                </div>
              )}
              <MainCurveChart
                data={curveData}
                showPar={showPar}
                showSpot={showSpot}
                showFwd={showFwd}
              />
            </div>
          ) : null}
        </div>
      </div>

      {/* ── Spread card + summary ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* 10Y–2Y Spread card */}
        <div className={`bg-slate-900 border ${spreadBorder} rounded-lg p-5 space-y-3`}>
          <p className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
            10Y – 2Y Spread
          </p>
          <div className="flex items-baseline gap-3">
            <span className={`text-4xl font-mono font-bold tabular-nums ${spreadColor}`}>
              {spread10y2y === null
                ? "—"
                : `${spread10y2y >= 0 ? "+" : ""}${spread10y2y.toFixed(2)}%`}
            </span>
            {spread10y2y !== null && (
              <span className="text-xs font-mono text-slate-500">
                {spread10y2y < -0.1
                  ? "▼ inverted"
                  : Math.abs(spread10y2y) <= 0.1
                  ? "◈ flat"
                  : "▲ normal"}
              </span>
            )}
          </div>
          <div className="rounded-md bg-slate-800/60 border border-slate-700/40 px-3 py-2.5 flex items-start gap-2">
            <Info size={11} className="text-slate-500 mt-0.5 shrink-0" />
            <p className="text-[11px] font-sans text-slate-500 leading-relaxed">
              <span className="text-slate-300 font-medium">Recession Indicator</span>
              {" "}— inverted yield curves (negative spread) have preceded every U.S.
              recession since 1950.
            </p>
          </div>
          {curveData && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              {(["2Y", "5Y", "10Y", "20Y", "30Y"] as const)
                .filter((_, i) => i < 5)
                .map((lbl) => {
                  const pt = curveData.find((p) => p.label === lbl);
                  return (
                    <div key={lbl} className="space-y-0.5">
                      <p className="text-[9px] font-mono text-slate-600 uppercase">{lbl}</p>
                      <p className="text-xs font-mono font-bold text-text-dark tabular-nums">
                        {pt?.parYield !== null && pt?.parYield !== undefined
                          ? `${pt.parYield.toFixed(3)}%`
                          : "—"}
                      </p>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Curve summary */}
        <div className="bg-slate-900 border border-slate-700/60 rounded-lg p-5 space-y-4">
          <p className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
            Curve Summary
          </p>
          {summary ? (
            <p className="text-sm font-sans text-slate-300 leading-relaxed">{summary}</p>
          ) : (
            <p className="text-sm font-sans text-slate-600">Loading…</p>
          )}
          {curveData && (
            <div className="space-y-2 pt-1">
              {(
                [
                  { label: "Par Yield",   color: PAR_COLOR,  key: "parYield"    },
                  { label: "Spot Rate",   color: SPOT_COLOR, key: "spotRate"    },
                  { label: "Fwd Rate",    color: FWD_COLOR,  key: "forwardRate" },
                ] as const
              ).map(({ label, color, key }) => {
                const pts = curveData.filter((p) => (p[key] as number | null) !== null);
                if (pts.length === 0) return null;
                const lo = Math.min(...pts.map((p) => p[key] as number));
                const hi = Math.max(...pts.map((p) => p[key] as number));
                return (
                  <div key={key} className="flex items-center gap-3">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: color }}
                    />
                    <span className="text-[10px] font-mono text-slate-500 w-20 shrink-0">
                      {label}
                    </span>
                    <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ background: color, opacity: 0.6, width: "100%" }} />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                      {lo.toFixed(2)}% – {hi.toFixed(2)}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Historical 10Y–2Y spread chart ───────────────────── */}
      <div className="bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden">
        <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between">
          <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
            10Y–2Y Spread — Past 5 Years (Monthly Avg)
          </span>
          <div className="flex items-center gap-3 text-[9px] font-mono">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-gain opacity-60" /> Normal
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-loss opacity-60" /> Inverted
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-slate-500 opacity-40" /> Recession
            </span>
          </div>
        </div>
        <div className="p-4">
          <SpreadHistoryChart data={spreadHistory} />
        </div>
      </div>

      {/* ── Methodology note ─────────────────────────────────── */}
      <div className="rounded-lg border border-teal/20 bg-teal/5 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Info size={14} className="text-teal shrink-0" />
          <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-teal uppercase">
            Methodology
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              color:   PAR_COLOR,
              heading: "Par Yield (navy)",
              body:    "CMT rates as published by FRED. The yield of a theoretical par-value bond at each maturity. Gaps (e.g. 4Y) are unavailable directly.",
            },
            {
              color:   SPOT_COLOR,
              heading: "Spot Rate (teal)",
              body:    "Bootstrapped zero-coupon rates. Integer-year gaps are filled by linear par yield interpolation before the sequential discount-factor strip.",
            },
            {
              color:   FWD_COLOR,
              heading: "Forward Rate (red)",
              body:    "Annualised implied rate between consecutive observed maturities. f(t₁→t₂) = (d_t₁/d_t₂)^(1/(t₂−t₁)) − 1 where d is the discount factor.",
            },
          ].map((item) => (
            <div key={item.heading} className="bg-slate-900/60 rounded-lg p-4 space-y-1.5">
              <div className="w-5 h-0.5 rounded-full" style={{ background: item.color }} />
              <p className="text-xs font-semibold font-sans" style={{ color: item.color }}>
                {item.heading}
              </p>
              <p className="text-[11px] text-slate-500 font-sans leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
