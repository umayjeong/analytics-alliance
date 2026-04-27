"use client";

import { useEffect, useState, useCallback } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import Link from "next/link";
import { ExternalLink, Bookmark } from "lucide-react";

/* ── Types ───────────────────────────────────────────────────── */

interface Profile {
  name?: string;
  ticker?: string;
  exchange?: string;
  finnhubIndustry?: string;
  logo?: string;
  weburl?: string;
  marketCapitalization?: number; // millions
  shareOutstanding?: number;     // millions
  ipo?: string;
  country?: string;
  currency?: string;
  description?: string;
}

interface Quote {
  c: number;  // current
  d: number;  // change $
  dp: number; // change %
  h: number;  // day high
  l: number;  // day low
  o: number;  // open
  pc: number; // prev close
}

interface Metrics {
  metric: Record<string, number | null>;
}

interface NewsItem {
  datetime: number;
  headline: string;
  source: string;
  url: string;
  image?: string;
  summary?: string;
}

interface CandleRaw {
  c: number[];
  h: number[];
  l: number[];
  o: number[];
  t: number[];
  v: number[];
  s: string;
}

interface CandlePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

interface RecommendationItem {
  buy: number;
  hold: number;
  sell: number;
  strongBuy: number;
  strongSell: number;
  period: string;
}

interface PriceTarget {
  targetHigh?: number;
  targetLow?: number;
  targetMean?: number;
  targetMedian?: number;
  lastUpdated?: string;
}

/* ── Constants ───────────────────────────────────────────────── */

type TimeRange = "1M" | "3M" | "6M" | "YTD" | "1Y" | "5Y" | "MAX";
const TIME_RANGES: TimeRange[] = ["1M", "3M", "6M", "YTD", "1Y", "5Y", "MAX"];

/* ── Helpers ─────────────────────────────────────────────────── */

function m(v: number | null | undefined, dec = 2, suffix = ""): string {
  if (v == null || !isFinite(v)) return "—";
  return `${v.toFixed(dec)}${suffix}`;
}

function fmtMktCap(millions: number | null | undefined): string {
  if (millions == null) return "—";
  if (millions >= 1_000_000) return `$${(millions / 1_000_000).toFixed(2)}T`;
  if (millions >= 1_000) return `$${(millions / 1_000).toFixed(2)}B`;
  return `$${millions.toFixed(0)}M`;
}

function timeAgo(unix: number): string {
  const secs = Math.floor(Date.now() / 1000) - unix;
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
}

function dayFloor(ts: number): number {
  return Math.floor(ts / 86400) * 86400;
}

function getCandleParams(range: TimeRange): {
  from: number;
  to: number;
  resolution: string;
} {
  const now = Math.floor(Date.now() / 1000);
  const to = dayFloor(now) + 86400;
  let from: number;
  let resolution = "D";

  switch (range) {
    case "1M":  from = dayFloor(now - 30  * 86400); break;
    case "3M":  from = dayFloor(now - 90  * 86400); break;
    case "6M":  from = dayFloor(now - 180 * 86400); break;
    case "YTD": {
      const ytd = new Date();
      ytd.setMonth(0, 1); ytd.setHours(0, 0, 0, 0);
      from = Math.floor(ytd.getTime() / 1000);
      break;
    }
    case "1Y":  from = dayFloor(now - 365 * 86400); break;
    case "5Y":  from = dayFloor(now - 5 * 365 * 86400); resolution = "W"; break;
    default:    from = dayFloor(new Date("2000-01-01").getTime() / 1000); resolution = "M"; break;
  }
  return { from, to, resolution };
}

function parseCandles(raw: CandleRaw): CandlePoint[] {
  if (raw.s !== "ok" || !raw.t?.length) return [];
  return raw.t.map((ts, i) => ({
    date: new Date(ts * 1000).toLocaleDateString("en-US", {
      month: "short", day: "numeric", year: "numeric",
    }),
    open:  raw.o[i],
    high:  raw.h[i],
    low:   raw.l[i],
    close: raw.c[i],
  }));
}

function consensusLabel(recs: RecommendationItem[]): {
  label: string;
  color: string;
  total: number;
  distribution: RecommendationItem;
} | null {
  if (!recs.length) return null;
  const r = recs[0];
  const total = r.strongBuy + r.buy + r.hold + r.sell + r.strongSell;
  if (!total) return null;
  const score =
    (5 * r.strongBuy + 4 * r.buy + 3 * r.hold + 2 * r.sell + r.strongSell) / total;

  let label = "Hold";
  let color = "#94a3b8";
  if (score >= 4.0) { label = "Strong Buy"; color = "#10B981"; }
  else if (score >= 3.5) { label = "Buy";       color = "#34d399"; }
  else if (score >= 2.5) { label = "Hold";      color = "#94a3b8"; }
  else if (score >= 1.5) { label = "Sell";      color = "#f87171"; }
  else                   { label = "Strong Sell"; color = "#EF4444"; }

  return { label, color, total, distribution: r };
}

/* ── Skeleton ────────────────────────────────────────────────── */

function Skel({ className }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded bg-slate-800 ${className ?? ""}`}
    />
  );
}

/* ── Chart tooltip ───────────────────────────────────────────── */

function CandleTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: CandlePoint }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-[11px] font-mono shadow-xl">
      <p className="text-slate-400 mb-1">{d.date}</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
        <span className="text-slate-500">O</span><span className="text-text-dark">${d.open.toFixed(2)}</span>
        <span className="text-slate-500">H</span><span className="text-gain">${d.high.toFixed(2)}</span>
        <span className="text-slate-500">L</span><span className="text-loss">${d.low.toFixed(2)}</span>
        <span className="text-slate-500">C</span><span className="text-text-dark font-semibold">${d.close.toFixed(2)}</span>
      </div>
    </div>
  );
}

/* ── MetricCard ──────────────────────────────────────────────── */

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-baseline py-1.5 border-b border-slate-800 last:border-0">
      <span className="text-xs text-slate-500 font-mono">{label}</span>
      <span className="text-xs text-text-dark font-mono font-medium">{value}</span>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export default function CompanyProfile({ ticker }: { ticker: string }) {
  const [profile, setProfile]           = useState<Profile | null>(null);
  const [quote, setQuote]               = useState<Quote | null>(null);
  const [metrics, setMetrics]           = useState<Metrics | null>(null);
  const [news, setNews]                 = useState<NewsItem[]>([]);
  const [candles, setCandles]           = useState<CandlePoint[]>([]);
  const [recs, setRecs]                 = useState<RecommendationItem[]>([]);
  const [priceTarget, setPriceTarget]   = useState<PriceTarget | null>(null);
  const [range, setRange]               = useState<TimeRange>("1Y");
  const [candleLoading, setCandleLoading] = useState(true);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState<string | null>(null);

  const api = useCallback(
    (endpoint: string, qs = "") =>
      fetch(`/api/company/${ticker}/${endpoint}${qs}`).then((r) => r.json()),
    [ticker]
  );

  /* Initial load: everything except candles */
  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.allSettled([
      api("profile"),
      api("quote"),
      api("metrics"),
      api("news"),
      api("recommendations"),
      api("price-target"),
    ]).then(([p, q, met, n, rec, pt]) => {
      if (p.status  === "fulfilled") setProfile(p.value);
      if (q.status  === "fulfilled") setQuote(q.value);
      if (met.status === "fulfilled") setMetrics(met.value);
      if (n.status  === "fulfilled") setNews(
        Array.isArray(n.value) ? n.value.slice(0, 8) : []
      );
      if (rec.status === "fulfilled") setRecs(
        Array.isArray(rec.value) ? rec.value : []
      );
      if (pt.status === "fulfilled") setPriceTarget(pt.value ?? null);

      // Check if the ticker is valid (profile name missing = invalid)
      const prof = p.status === "fulfilled" ? p.value as Profile : null;
      const profAny = prof as Record<string, unknown> | null;
      if (typeof profAny?.error === "string" && profAny.error.includes("API_KEY")) {
        setError("Finnhub API key is not configured. Add FINNHUB_API_KEY to .env.local and restart the dev server.");
      } else if (!prof?.name) {
        setError(`No data found for "${ticker}". Check the ticker symbol and try again.`);
      }
      setLoading(false);
    });
  }, [ticker, api]);

  /* Candle data — re-fetches when range changes */
  useEffect(() => {
    setCandleLoading(true);
    const { from, to, resolution } = getCandleParams(range);
    api("candle", `?from=${from}&to=${to}&resolution=${resolution}`)
      .then((raw: CandleRaw) => {
        setCandles(parseCandles(raw));
      })
      .finally(() => setCandleLoading(false));
  }, [ticker, range, api]);

  /* ── Loading skeleton ──────────────────────────────────────── */
  if (loading) {
    return (
      <div className="p-5 space-y-5">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <Skel className="h-7 w-48" />
            <Skel className="h-4 w-72" />
          </div>
          <div className="space-y-2 text-right">
            <Skel className="h-8 w-28 ml-auto" />
            <Skel className="h-4 w-20 ml-auto" />
          </div>
        </div>
        <Skel className="h-24 w-full" />
        <Skel className="h-64 w-full" />
        <div className="grid grid-cols-3 gap-4">
          <Skel className="h-48" />
          <Skel className="h-48" />
          <Skel className="h-48" />
        </div>
      </div>
    );
  }

  /* ── Error state ───────────────────────────────────────────── */
  if (error) {
    return (
      <div className="p-5 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="rounded-xl border border-red-800/40 bg-red-950/20 p-6 text-center max-w-md space-y-3">
          <p className="text-red-400 text-sm font-mono">{error}</p>
          <Link
            href="/dashboard/company"
            className="inline-block px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300 hover:border-slate-500 transition-colors"
          >
            ← Search again
          </Link>
        </div>
      </div>
    );
  }

  const mu = metrics?.metric ?? {};
  const isUp = (quote?.d ?? 0) >= 0;
  const changeColor = isUp ? "text-gain" : "text-loss";
  const consensus = consensusLabel(recs);

  /* ── Render ────────────────────────────────────────────────── */
  return (
    <div className="p-5 space-y-5">

      {/* ── Header ───────────────────────────────────────────── */}
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div className="flex items-center gap-3">
          {profile?.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.logo}
              alt={profile.name}
              className="w-10 h-10 rounded-lg object-contain bg-white p-1"
            />
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-text-dark font-sans">
                {profile?.name}
              </h1>
              {profile?.weburl && (
                <a
                  href={profile.weburl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-600 hover:text-teal transition-colors"
                >
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              {ticker}
              {profile?.exchange && (
                <> &nbsp;·&nbsp; {profile.exchange}</>
              )}
              {profile?.finnhubIndustry && (
                <> &nbsp;·&nbsp; {profile.finnhubIndustry}</>
              )}
            </p>
          </div>
        </div>

        <div className="text-right">
          {quote ? (
            <>
              <p className="text-3xl font-bold font-mono text-text-dark">
                ${quote.c.toFixed(2)}
              </p>
              <p className={`text-sm font-mono font-semibold mt-0.5 ${changeColor}`}>
                {isUp ? "+" : ""}{quote.d.toFixed(2)} ({isUp ? "+" : ""}{quote.dp.toFixed(2)}%)
              </p>
              <p className="text-xs text-slate-500 font-mono mt-1">
                Mkt Cap&nbsp;
                <span className="text-slate-400">
                  {fmtMktCap(profile?.marketCapitalization)}
                </span>
              </p>
            </>
          ) : (
            <p className="text-slate-600 text-sm font-mono">Quote unavailable</p>
          )}
        </div>
      </div>

      {/* Day range strip */}
      {quote && (
        <div className="flex gap-6 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/60 text-xs font-mono">
          {[
            ["Open",       `$${quote.o.toFixed(2)}`],
            ["Prev Close", `$${quote.pc.toFixed(2)}`],
            ["Day High",   `$${quote.h.toFixed(2)}`],
            ["Day Low",    `$${quote.l.toFixed(2)}`],
            ["Shares Out", profile?.shareOutstanding
              ? `${(profile.shareOutstanding / 1000).toFixed(2)}B`
              : "—"],
            ["IPO",        profile?.ipo ?? "—"],
          ].map(([label, val]) => (
            <div key={label}>
              <span className="text-slate-600">{label}&nbsp;</span>
              <span className="text-text-dark">{val}</span>
            </div>
          ))}
          <button
            className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-700 text-slate-400 hover:border-teal/40 hover:text-teal transition-colors"
            title="Add to Watchlist (coming soon)"
          >
            <Bookmark size={11} />
            <span>Watchlist</span>
          </button>
        </div>
      )}

      {/* ── Description card ─────────────────────────────────── */}
      <div className="rounded-xl border border-slate-700/60 bg-slate-900 p-4">
        {profile?.description ? (
          <p className="text-sm text-slate-400 font-sans leading-relaxed line-clamp-4">
            {profile.description}
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            {[
              ["Country",   profile?.country ?? "—"],
              ["Currency",  profile?.currency ?? "—"],
              ["Sector",    profile?.finnhubIndustry ?? "—"],
              ["Website",   profile?.weburl ?? "—"],
            ].map(([label, val]) => (
              <div key={label}>
                <p className="text-slate-600 mb-0.5">{label}</p>
                {label === "Website" && val !== "—" ? (
                  <a
                    href={val}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal hover:underline truncate block"
                  >
                    {val.replace(/^https?:\/\//, "")}
                  </a>
                ) : (
                  <p className="text-slate-300">{val}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Price chart ──────────────────────────────────────── */}
      <div className="rounded-xl border border-slate-700/60 bg-slate-900 p-4">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-slate-400 font-mono font-semibold uppercase tracking-wide">
            Price History
          </p>
          <div className="flex gap-1">
            {TIME_RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors ${
                  range === r
                    ? "bg-teal/20 text-teal border border-teal/40"
                    : "text-slate-500 hover:text-slate-300 border border-transparent"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {candleLoading ? (
          <Skel className="h-56 w-full" />
        ) : candles.length === 0 ? (
          <div className="h-56 flex items-center justify-center text-slate-600 text-sm font-mono">
            No chart data available for this range.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={224}>
            <AreaChart
              data={candles}
              margin={{ top: 4, right: 8, left: -8, bottom: 0 }}
            >
              <defs>
                <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#60a5fa" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: "#475569", fontFamily: "monospace" }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#475569", fontFamily: "monospace" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${v}`}
                domain={["auto", "auto"]}
              />
              <Tooltip
                content={<CandleTooltip />}
                cursor={{ stroke: "#334155", strokeWidth: 1 }}
              />
              <Area
                type="monotone"
                dataKey="close"
                stroke="#60a5fa"
                strokeWidth={1.5}
                fill="url(#priceGrad)"
                dot={false}
                activeDot={{ r: 3, fill: "#60a5fa" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ── Key metrics grid ──────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Valuation */}
        <div className="rounded-xl border border-slate-700/60 bg-slate-900 p-4">
          <p className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Valuation
          </p>
          <MetricRow label="P/E (Norm.)"  value={m(mu.peNormalizedAnnual, 1, "×")} />
          <MetricRow label="P/E (Excl.)"  value={m(mu.peExclExtraTTM, 1, "×")} />
          <MetricRow label="P/B"          value={m(mu.pbAnnual, 2, "×")} />
          <MetricRow label="P/S"          value={m(mu.psAnnual, 2, "×")} />
          <MetricRow label="EV/EBITDA"    value={m(mu.evEbitdaTTM ?? mu.evEbitdaAnnual, 1, "×")} />
          <MetricRow label="PEG"          value={m(mu.pegAnnual, 2)} />
        </div>

        {/* Profitability */}
        <div className="rounded-xl border border-slate-700/60 bg-slate-900 p-4">
          <p className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Profitability
          </p>
          <MetricRow label="ROE"           value={m(mu.roeRfy ?? mu.roeAnnual, 1, "%")} />
          <MetricRow label="ROA"           value={m(mu.roaRfy ?? mu.roaAnnual, 1, "%")} />
          <MetricRow label="Net Margin"    value={m(mu.netProfitMarginAnnual ?? mu.netMarginAnnual, 1, "%")} />
          <MetricRow label="Op. Margin"    value={m(mu.operatingMarginAnnual ?? mu.operatingMarginTTM, 1, "%")} />
          <MetricRow label="Gross Margin"  value={m(mu.grossMarginAnnual ?? mu.grossMarginTTM, 1, "%")} />
          <MetricRow label="Rev. Growth"   value={m(mu.revenueGrowthAnnual ?? mu.revenueGrowth3Y, 1, "%")} />
        </div>

        {/* Leverage & Liquidity */}
        <div className="rounded-xl border border-slate-700/60 bg-slate-900 p-4">
          <p className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Leverage &amp; Liquidity
          </p>
          <MetricRow label="Debt / Equity"    value={m(mu["totalDebt/totalEquityAnnual"] ?? mu["longTermDebt/totalEquityAnnual"], 2, "×")} />
          <MetricRow label="Current Ratio"    value={m(mu.currentRatioAnnual, 2, "×")} />
          <MetricRow label="Quick Ratio"      value={m(mu.quickRatioAnnual, 2, "×")} />
          <MetricRow label="Cash / Share"     value={mu.cashPerSharePerShareAnnual != null ? `$${m(mu.cashPerSharePerShareAnnual)}` : "—"} />
          <MetricRow label="Div. Yield"       value={m(mu.dividendYieldIndicatedAnnual, 2, "%")} />
          <MetricRow label="Div. Per Share"   value={mu.dividendPerShareAnnual != null ? `$${m(mu.dividendPerShareAnnual)}` : "—"} />
        </div>
      </div>

      {/* ── Analyst consensus + price target ─────────────────── */}
      {(consensus || priceTarget?.targetMean) && (
        <div className="rounded-xl border border-slate-700/60 bg-slate-900 p-4 space-y-4">
          <p className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wide">
            Analyst Consensus
          </p>

          <div className="flex flex-wrap gap-6 items-start">
            {/* Consensus pill + distribution */}
            {consensus && (
              <div className="space-y-3 min-w-[180px]">
                <div className="flex items-center gap-2">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-semibold font-mono border"
                    style={{
                      color: consensus.color,
                      borderColor: consensus.color + "50",
                      backgroundColor: consensus.color + "15",
                    }}
                  >
                    {consensus.label}
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {consensus.total} analysts
                  </span>
                </div>

                {/* Distribution bar */}
                {(() => {
                  const d = consensus.distribution;
                  const total = consensus.total;
                  const bars: [string, number, string][] = [
                    ["Strong Buy", d.strongBuy, "#10B981"],
                    ["Buy",        d.buy,       "#34d399"],
                    ["Hold",       d.hold,      "#94a3b8"],
                    ["Sell",       d.sell,      "#f87171"],
                    ["Strong Sell",d.strongSell,"#EF4444"],
                  ];
                  return (
                    <div className="space-y-1">
                      {bars.map(([label, count, color]) => (
                        <div key={label} className="flex items-center gap-2 text-[11px] font-mono">
                          <span className="text-slate-600 w-20">{label}</span>
                          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: total > 0 ? `${(count / total) * 100}%` : "0%",
                                backgroundColor: color,
                              }}
                            />
                          </div>
                          <span className="text-slate-500 w-4 text-right">{count}</span>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Price target bar */}
            {priceTarget?.targetMean && quote && (
              <div className="flex-1 min-w-[220px] space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-500">Avg. Target</span>
                  <span className="text-text-dark font-semibold">
                    ${priceTarget.targetMean.toFixed(2)}
                  </span>
                </div>

                {(() => {
                  const low  = priceTarget.targetLow  ?? quote.c * 0.8;
                  const high = priceTarget.targetHigh ?? quote.c * 1.3;
                  const mean = priceTarget.targetMean;
                  const curr = quote.c;
                  const range_ = high - low;
                  const pct = (v: number) =>
                    `${Math.max(0, Math.min(100, ((v - low) / range_) * 100)).toFixed(1)}%`;
                  const upside = ((mean - curr) / curr) * 100;

                  return (
                    <div className="space-y-1.5">
                      <div className="relative h-2 bg-slate-800 rounded-full">
                        {/* Mean target marker */}
                        <div
                          className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-teal rounded-full"
                          style={{ left: pct(mean) }}
                        />
                        {/* Current price marker */}
                        <div
                          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full border border-slate-600"
                          style={{ left: pct(curr), transform: "translate(-50%, -50%)" }}
                        />
                        {/* Range fill */}
                        <div
                          className="absolute top-0 bottom-0 bg-teal/20 rounded-full"
                          style={{ left: pct(low), right: `${100 - parseFloat(pct(high))}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-[10px] font-mono text-slate-600">
                        <span>Low ${low.toFixed(0)}</span>
                        <span
                          className={upside >= 0 ? "text-gain" : "text-loss"}
                        >
                          {upside >= 0 ? "+" : ""}{upside.toFixed(1)}% upside
                        </span>
                        <span>High ${high.toFixed(0)}</span>
                      </div>
                    </div>
                  );
                })()}

                {priceTarget.lastUpdated && (
                  <p className="text-[10px] text-slate-600 font-mono">
                    Updated {priceTarget.lastUpdated}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── News feed ────────────────────────────────────────── */}
      {news.length > 0 && (
        <div className="rounded-xl border border-slate-700/60 bg-slate-900 p-4 space-y-3">
          <p className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wide">
            Recent News
          </p>
          <div className="divide-y divide-slate-800">
            {news.map((item) => (
              <a
                key={item.datetime + item.headline}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex gap-3 py-3 group hover:bg-slate-800/40 -mx-2 px-2 rounded-lg transition-colors"
              >
                {item.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt=""
                    className="w-14 h-10 rounded object-cover shrink-0 opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-text-dark font-sans leading-snug group-hover:text-teal transition-colors line-clamp-2">
                    {item.headline}
                  </p>
                  <p className="text-[10px] text-slate-600 font-mono mt-1">
                    {item.source} &nbsp;·&nbsp; {timeAgo(item.datetime)}
                  </p>
                </div>
                <ExternalLink
                  size={11}
                  className="text-slate-700 group-hover:text-teal shrink-0 mt-0.5 transition-colors"
                />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <p className="text-[10px] text-slate-700 font-mono text-center pb-2">
        Data provided by Finnhub &nbsp;·&nbsp; Delayed quotes &nbsp;·&nbsp;
        Educational purposes only — not investment advice
      </p>
    </div>
  );
}
