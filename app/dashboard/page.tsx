import dynamic from "next/dynamic";
import { YIELD_DATA } from "@/lib/marketData";

const YieldCurveChart = dynamic(
  () => import("@/components/dashboard/YieldCurveChart"),
  { ssr: false }
);

/* ── Placeholder data ───────────────────────────────────────── */

const INDICES = [
  { name: "S&P 500",      ticker: "SPX",  value: 5248.49,  change: 21.86,   pct:  0.42 },
  { name: "Dow Jones",    ticker: "DJIA", value: 39127.14, change: -71.34,  pct: -0.18 },
  { name: "NASDAQ",       ticker: "COMP", value: 16412.32, change: 118.92,  pct:  0.73 },
  { name: "Russell 2000", ticker: "RUT",  value: 2071.55,  change: -6.44,   pct: -0.31 },
];

const SPREAD_10Y2Y = (4.62 - 4.87).toFixed(2); // negative = inverted

const COMMODITIES = [
  { name: "Gold",         unit: "$/oz",  value: 2348.20, change:  12.40, pct:  0.53 },
  { name: "Silver",       unit: "$/oz",  value:   27.84, change:   0.31, pct:  1.13 },
  { name: "WTI Crude",    unit: "$/bbl", value:   82.17, change:  -0.94, pct: -1.13 },
  { name: "Brent Crude",  unit: "$/bbl", value:   86.52, change:  -0.78, pct: -0.89 },
  { name: "Natural Gas",  unit: "$/MMBtu", value:  1.74, change:  -0.03, pct: -1.69 },
  { name: "Copper",       unit: "$/lb",  value:    4.52, change:   0.07, pct:  1.57 },
];

const FOREX = [
  { pair: "EUR/USD", value: 1.0832, change:  0.0018, pct:  0.17 },
  { pair: "GBP/USD", value: 1.2714, change: -0.0041, pct: -0.32 },
  { pair: "USD/JPY", value: 154.82, change:  0.34,   pct:  0.22 },
];

const CRYPTO = [
  { name: "Bitcoin",  ticker: "BTC/USD", value: 64182.50, change:  882.10, pct:  1.39 },
  { name: "Ethereum", ticker: "ETH/USD", value:  3126.44, change: -48.22,  pct: -1.52 },
];

const VIX = 14.83;
const VIX_CHANGE = -1.24;

const NEWS = [
  { headline: "Fed officials signal rate cuts may come later than markets expect amid sticky inflation data", source: "Financial Times", time: "2h ago" },
  { headline: "NVIDIA reports record quarterly revenue of $26B, data center segment up 427% year-over-year", source: "Reuters", time: "4h ago" },
  { headline: "Treasury yields climb after stronger-than-expected jobs report; 10Y hits 4.65%", source: "Bloomberg", time: "5h ago" },
  { headline: "S&P 500 earnings season tracker: 74% of companies beating estimates with median EPS surprise of +6.2%", source: "FactSet", time: "6h ago" },
  { headline: "China's manufacturing PMI returns to expansion territory at 50.3; commodity markets rally", source: "WSJ", time: "8h ago" },
  { headline: "Investment-grade credit spreads tighten to post-GFC lows as demand for corporate debt surges", source: "Bloomberg", time: "10h ago" },
  { headline: "Bank of Japan maintains ultra-loose policy but signals readiness to adjust if yen weakness persists", source: "Nikkei", time: "12h ago" },
  { headline: "Private equity deal volume down 38% YTD as higher-for-longer rates squeeze leveraged buyout math", source: "FT", time: "14h ago" },
];

/* ── Helpers ────────────────────────────────────────────────── */

function PosNeg({ value, format = "pct" }: { value: number; format?: "pct" | "raw" | "price" }) {
  const pos = value >= 0;
  const color = pos ? "text-gain" : "text-loss";
  const sign = pos ? "+" : "";
  let display: string;
  if (format === "pct") display = `${sign}${value.toFixed(2)}%`;
  else if (format === "price") display = `${sign}${value.toFixed(2)}`;
  else display = `${sign}${value.toFixed(4)}`;
  return <span className={`font-mono text-xs tabular-nums ${color}`}>{display}</span>;
}

function CardShell({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-slate-900 border border-slate-700/60 rounded-lg overflow-hidden ${className}`}>
      <div className="px-4 py-2.5 border-b border-slate-700/60 flex items-center justify-between">
        <span className="text-[10px] font-mono font-bold tracking-[0.12em] text-slate-500 uppercase">
          {title}
        </span>
        <span className="text-[10px] font-mono text-slate-600">placeholder</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────── */

export default function DashboardOverview() {
  const spreadVal = parseFloat(SPREAD_10Y2Y);
  const spreadPos = spreadVal >= 0;

  return (
    <div className="p-5 space-y-5">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-text-dark font-sans">Market Overview</h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            All data is placeholder — live feeds coming soon &nbsp;·&nbsp; As of Apr 23 2026, 16:00 ET
          </p>
        </div>
        <span className="text-[10px] font-mono px-2 py-1 rounded border border-slate-700 text-slate-500">
          MARKETS CLOSED
        </span>
      </div>

      {/* Row 1: Indices + Spread + VIX */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">

        {/* US Indices */}
        <CardShell title="US Equity Indices" className="md:col-span-2">
          <div className="space-y-2.5">
            {INDICES.map((idx) => (
              <div key={idx.ticker} className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-mono text-slate-400">{idx.ticker}</span>
                  <span className="ml-2 text-[10px] text-slate-600 font-sans">{idx.name}</span>
                </div>
                <div className="flex items-center gap-4 text-right">
                  <span className="font-mono text-sm text-text-dark tabular-nums">
                    {idx.value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <PosNeg value={idx.change} format="price" />
                  <PosNeg value={idx.pct} format="pct" />
                </div>
              </div>
            ))}
          </div>
        </CardShell>

        {/* 10Y–2Y Spread */}
        <CardShell title="Yield Curve Spread — Recession Indicator">
          <div className="flex flex-col items-center justify-center py-2 space-y-1">
            <span className={`text-5xl font-mono font-bold tabular-nums ${spreadPos ? "text-gain" : "text-loss"}`}>
              {spreadPos ? "+" : ""}{SPREAD_10Y2Y}
            </span>
            <span className="text-xs font-mono text-slate-500">10Y – 2Y (bps equiv.)</span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full mt-1 ${spreadPos ? "bg-gain/10 text-gain" : "bg-loss/10 text-loss"}`}>
              {spreadPos ? "NORMAL" : "INVERTED"}
            </span>
          </div>
        </CardShell>

        {/* VIX */}
        <CardShell title="VIX — CBOE Volatility Index (Fear Gauge)">
          <div className="flex flex-col items-center justify-center py-2 space-y-1">
            <span className="text-5xl font-mono font-bold text-text-dark tabular-nums">
              {VIX.toFixed(2)}
            </span>
            <PosNeg value={VIX_CHANGE} format="price" />
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full mt-1 ${
              VIX < 20 ? "bg-gain/10 text-gain" : VIX < 30 ? "bg-yellow-500/10 text-yellow-400" : "bg-loss/10 text-loss"
            }`}>
              {VIX < 20 ? "LOW VOLATILITY" : VIX < 30 ? "ELEVATED" : "EXTREME FEAR"}
            </span>
          </div>
        </CardShell>
      </div>

      {/* Row 2: Treasury yields + curve chart */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <CardShell title="US Treasury Yields">
          <div className="grid grid-cols-3 gap-x-6 gap-y-2">
            {YIELD_DATA.map((row) => (
              <div key={row.maturity} className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-500 w-6">{row.maturity}</span>
                <span className="font-mono text-sm text-text-dark tabular-nums">{row.yield.toFixed(2)}%</span>
              </div>
            ))}
          </div>
        </CardShell>

        <CardShell title="Yield Curve — US Treasury (placeholder)">
          <YieldCurveChart />
        </CardShell>
      </div>

      {/* Row 3: Commodities + Forex + Crypto */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <CardShell title="Commodities" className="md:col-span-2">
          <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
            {COMMODITIES.map((c) => (
              <div key={c.name} className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-sans text-slate-400">{c.name}</span>
                  <span className="ml-1 text-[10px] text-slate-600 font-mono">{c.unit}</span>
                </div>
                <div className="flex items-center gap-2 text-right">
                  <span className="font-mono text-sm text-text-dark tabular-nums">
                    {c.value.toFixed(2)}
                  </span>
                  <PosNeg value={c.pct} format="pct" />
                </div>
              </div>
            ))}
          </div>
        </CardShell>

        <div className="space-y-4">
          <CardShell title="Forex">
            <div className="space-y-2.5">
              {FOREX.map((f) => (
                <div key={f.pair} className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-slate-400">{f.pair}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-text-dark tabular-nums">{f.value.toFixed(4)}</span>
                    <PosNeg value={f.pct} format="pct" />
                  </div>
                </div>
              ))}
            </div>
          </CardShell>

          <CardShell title="Cryptocurrency">
            <div className="space-y-2.5">
              {CRYPTO.map((c) => (
                <div key={c.ticker} className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-slate-400">{c.ticker}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-text-dark tabular-nums">
                      ${c.value.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                    <PosNeg value={c.pct} format="pct" />
                  </div>
                </div>
              ))}
            </div>
          </CardShell>
        </div>
      </div>

      {/* Row 4: News feed */}
      <CardShell title="Financial News — Placeholder Headlines">
        <div className="divide-y divide-slate-800">
          {NEWS.map((item, i) => (
            <div key={i} className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <p className="text-sm text-slate-300 font-sans leading-snug flex-1">
                {item.headline}
              </p>
              <div className="text-right shrink-0 space-y-0.5">
                <p className="text-[10px] font-mono text-teal">{item.source}</p>
                <p className="text-[10px] font-mono text-slate-600">{item.time}</p>
              </div>
            </div>
          ))}
        </div>
      </CardShell>
    </div>
  );
}
