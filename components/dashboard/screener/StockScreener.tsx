"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ScreenerRow } from "@/app/api/screener/route";

/* ── Constants ───────────────────────────────────────────────── */

const PAGE_SIZE = 25;

const ALL_SECTORS = [
  "Technology",
  "Communication Services",
  "Healthcare",
  "Financials",
  "Consumer Discretionary",
  "Consumer Staples",
  "Energy",
  "Industrials",
  "Utilities",
  "Materials",
  "Real Estate",
];

type MarketCapBucket = "all" | "mega" | "large" | "mid";
type SortKey = keyof ScreenerRow;
type SortDir = "asc" | "desc";

interface FilterState {
  marketCap: MarketCapBucket;
  peMin: string;
  peMax: string;
  pbMax: string;
  minDivYield: string;
  w52Min: string;
  w52Max: string;
  sectors: string[];
}

const DEFAULT_FILTERS: FilterState = {
  marketCap: "all",
  peMin: "",
  peMax: "",
  pbMax: "",
  minDivYield: "",
  w52Min: "",
  w52Max: "",
  sectors: [],
};

interface ScreenDef {
  id: string;
  label: string;
  filters: Partial<FilterState>;
}

const SCREENS: ScreenDef[] = [
  {
    id: "value",
    label: "Value Stocks",
    filters: { peMin: "0.1", peMax: "15", pbMax: "2" },
  },
  {
    id: "dividend",
    label: "High Dividend",
    filters: { minDivYield: "3" },
  },
  {
    id: "growth",
    label: "Growth Leaders",
    filters: { w52Min: "20" },
  },
  {
    id: "aa",
    label: "AA Picks",
    filters: { peMin: "5", peMax: "30", w52Min: "0" },
  },
];

/* ── Helpers ─────────────────────────────────────────────────── */

function pN(s: string): number | null {
  return s.trim() !== "" ? parseFloat(s) : null;
}

function fmtNum(v: number | null, dec = 2): string {
  return v === null ? "—" : v.toFixed(dec);
}

function fmtPrice(v: number | null): string {
  return v === null ? "—" : `$${v.toFixed(2)}`;
}

function fmtMktCap(v: number | null): string {
  if (v === null) return "—";
  if (v >= 1000) return `$${(v / 1000).toFixed(1)}T`;
  return `$${v.toFixed(1)}B`;
}

/* ── Sub-components ──────────────────────────────────────────── */

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active)
    return <span className="ml-1 text-slate-600 text-[10px]">⇅</span>;
  return (
    <span className="ml-1 text-teal text-[10px]">
      {dir === "asc" ? "▲" : "▼"}
    </span>
  );
}

function NullCell() {
  return <span className="text-slate-600">—</span>;
}

function ChangeCell({ v }: { v: number | null }) {
  if (v === null) return <NullCell />;
  const sign = v >= 0 ? "+" : "";
  return (
    <span className={v >= 0 ? "text-gain" : "text-loss"}>
      {sign}
      {v.toFixed(1)}%
    </span>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export default function StockScreener() {
  const [rows, setRows] = useState<ScreenerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [partial, setPartial] = useState(false);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [activeScreen, setActiveScreen] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("marketCap");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  /* ── Fetch ──────────────────────────────────────────────────── */
  useEffect(() => {
    fetch("/api/screener")
      .then((r) => r.json())
      .then((d) => {
        setRows(d.rows ?? []);
        setPartial(d.partial ?? false);
        setLoading(false);
      })
      .catch((e: Error) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  /* ── Filter helpers ─────────────────────────────────────────── */
  function updateFilter(patch: Partial<FilterState>) {
    setFilters((prev) => ({ ...prev, ...patch }));
    setActiveScreen(null);
    setPage(1);
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS);
    setActiveScreen(null);
    setPage(1);
  }

  function applyScreen(id: string) {
    const s = SCREENS.find((x) => x.id === id);
    if (!s) return;
    setFilters({ ...DEFAULT_FILTERS, ...s.filters });
    setActiveScreen(id);
    setPage(1);
  }

  function toggleSector(sector: string) {
    const next = filters.sectors.includes(sector)
      ? filters.sectors.filter((s) => s !== sector)
      : [...filters.sectors, sector];
    updateFilter({ sectors: next });
  }

  /* ── Sort ───────────────────────────────────────────────────── */
  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      const sample = rows.find((r) => r[key] !== null)?.[key];
      setSortDir(typeof sample === "string" ? "asc" : "desc");
    }
    setPage(1);
  }

  /* ── Filter + sort ──────────────────────────────────────────── */
  const filtered = useMemo(() => {
    const { marketCap, peMin, peMax, pbMax, minDivYield, w52Min, w52Max, sectors } = filters;
    const peMinN = pN(peMin), peMaxN = pN(peMax), pbMaxN = pN(pbMax);
    const divN = pN(minDivYield);
    const w52MinN = pN(w52Min), w52MaxN = pN(w52Max);

    const result = rows.filter((r) => {
      if (marketCap !== "all") {
        if (r.marketCap === null) return false;
        if (marketCap === "mega" && r.marketCap <= 200) return false;
        if (marketCap === "large" && (r.marketCap <= 10 || r.marketCap > 200)) return false;
        if (marketCap === "mid" && (r.marketCap <= 2 || r.marketCap > 10)) return false;
      }
      if (peMinN !== null && (r.peRatio === null || r.peRatio < peMinN)) return false;
      if (peMaxN !== null && (r.peRatio === null || r.peRatio > peMaxN)) return false;
      if (pbMaxN !== null && (r.pbRatio === null || r.pbRatio > pbMaxN)) return false;
      if (divN !== null && (r.dividendYield === null || r.dividendYield < divN)) return false;
      if (w52MinN !== null && (r.w52ChangePct === null || r.w52ChangePct < w52MinN)) return false;
      if (w52MaxN !== null && (r.w52ChangePct === null || r.w52ChangePct > w52MaxN)) return false;
      if (sectors.length > 0 && !sectors.includes(r.sector)) return false;
      return true;
    });

    result.sort((a, b) => {
      const av = a[sortKey] as number | string | null;
      const bv = b[sortKey] as number | string | null;
      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      if (typeof av === "string" && typeof bv === "string") {
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === "asc"
        ? (av as number) - (bv as number)
        : (bv as number) - (av as number);
    });

    return result;
  }, [rows, filters, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /* ── CSV export ─────────────────────────────────────────────── */
  function exportCsv() {
    const headers = [
      "Ticker", "Name", "Sector", "Price", "Market Cap (B)",
      "P/E", "P/B", "Div Yield (%)", "52W Change (%)", "Beta", "ROE (%)",
    ];
    const csvRows = filtered.map((r) =>
      [
        r.ticker,
        `"${r.name.replace(/"/g, '""')}"`,
        r.sector,
        fmtPrice(r.price),
        fmtNum(r.marketCap, 1),
        fmtNum(r.peRatio, 1),
        fmtNum(r.pbRatio),
        fmtNum(r.dividendYield),
        fmtNum(r.w52ChangePct, 1),
        fmtNum(r.beta),
        fmtNum(r.roe, 1),
      ].join(",")
    );
    const csv = [headers.join(","), ...csvRows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "screener.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  /* ── Column definitions ─────────────────────────────────────── */
  const COLS: { key: SortKey; label: string; align: "left" | "right" }[] = [
    { key: "ticker",        label: "Ticker",      align: "left"  },
    { key: "name",          label: "Company",     align: "left"  },
    { key: "sector",        label: "Sector",      align: "left"  },
    { key: "price",         label: "Price",       align: "right" },
    { key: "marketCap",     label: "Mkt Cap",     align: "right" },
    { key: "peRatio",       label: "P/E",         align: "right" },
    { key: "pbRatio",       label: "P/B",         align: "right" },
    { key: "dividendYield", label: "Div Yield",   align: "right" },
    { key: "w52ChangePct",  label: "52W Chg",     align: "right" },
    { key: "beta",          label: "Beta",        align: "right" },
    { key: "roe",           label: "ROE",         align: "right" },
  ];

  /* ── Render helpers ─────────────────────────────────────────── */
  const inputCls =
    "w-full bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-text-dark font-mono focus:outline-none focus:border-teal/60 placeholder:text-slate-600";

  const labelCls = "block text-[11px] text-slate-500 mb-1";

  /* ── Loading state ──────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="inline-block h-3 w-3 rounded-full border-2 border-teal border-t-transparent animate-spin" />
          Fetching live data from Finnhub for 50 stocks — first load may take a moment…
        </div>
        <div className="rounded-xl border border-slate-700/60 bg-slate-900 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="border-b border-slate-800 h-10 animate-pulse bg-slate-800/40"
              style={{ opacity: 1 - i * 0.1 }}
            />
          ))}
        </div>
      </div>
    );
  }

  /* ── Error state ────────────────────────────────────────────── */
  if (error) {
    return (
      <div className="p-5">
        <div className="rounded-xl border border-red-800/50 bg-red-950/30 p-4 text-sm text-red-400">
          <span className="font-semibold">Error loading screener data:</span> {error}
        </div>
      </div>
    );
  }

  /* ── Main render ────────────────────────────────────────────── */
  return (
    <div className="p-5 space-y-4">

      {/* Partial data warning */}
      {partial && (
        <div className="rounded-lg border border-yellow-700/40 bg-yellow-950/20 px-3 py-2 text-xs text-yellow-400/80 font-mono">
          Some metrics unavailable — Finnhub may have rate-limited the cold fetch. Data refreshes automatically.
        </div>
      )}

      {/* Pre-built screens */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500 font-mono shrink-0">Preset screens:</span>
        {SCREENS.map((s) => (
          <button
            key={s.id}
            onClick={() => applyScreen(s.id)}
            className={`px-3 py-1 rounded-full text-xs font-mono border transition-colors ${
              activeScreen === s.id
                ? "bg-teal/20 border-teal/60 text-teal"
                : "bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500"
            }`}
          >
            {s.label}
          </button>
        ))}
        {(activeScreen !== null || JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS)) && (
          <button
            onClick={resetFilters}
            className="px-3 py-1 rounded-full text-xs font-mono border border-slate-700 text-slate-500 hover:text-slate-300 hover:border-slate-500 transition-colors"
          >
            × Clear
          </button>
        )}
      </div>

      {/* Body: sidebar + table */}
      <div className="flex gap-5 items-start">

        {/* Mobile filter toggle */}
        <button
          className="md:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 bg-slate-800"
          onClick={() => setShowFilters((v) => !v)}
        >
          ⚙ {showFilters ? "Hide" : "Filters"}
        </button>

        {/* Filter sidebar */}
        <aside
          className={`shrink-0 w-52 space-y-4 ${showFilters ? "block" : "hidden"} md:block`}
        >
          <div className="rounded-xl border border-slate-700/60 bg-slate-900 p-4 space-y-4">

            {/* Market cap */}
            <div>
              <p className="text-[11px] text-slate-400 font-mono font-semibold uppercase tracking-wide mb-2">
                Market Cap
              </p>
              {(
                [
                  ["all",   "All sizes"],
                  ["mega",  "Mega (>$200B)"],
                  ["large", "Large ($10–200B)"],
                  ["mid",   "Mid ($2–10B)"],
                ] as [MarketCapBucket, string][]
              ).map(([val, lbl]) => (
                <label
                  key={val}
                  className="flex items-center gap-2 py-0.5 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="marketCap"
                    value={val}
                    checked={filters.marketCap === val}
                    onChange={() => updateFilter({ marketCap: val })}
                    className="accent-teal"
                  />
                  <span className="text-xs text-slate-300">{lbl}</span>
                </label>
              ))}
            </div>

            {/* Valuation */}
            <div>
              <p className="text-[11px] text-slate-400 font-mono font-semibold uppercase tracking-wide mb-2">
                Valuation
              </p>
              <label className={labelCls}>P/E min</label>
              <input
                type="number"
                placeholder="e.g. 5"
                value={filters.peMin}
                onChange={(e) => updateFilter({ peMin: e.target.value })}
                className={`${inputCls} mb-2`}
                min={0}
              />
              <label className={labelCls}>P/E max</label>
              <input
                type="number"
                placeholder="e.g. 25"
                value={filters.peMax}
                onChange={(e) => updateFilter({ peMax: e.target.value })}
                className={`${inputCls} mb-2`}
                min={0}
              />
              <label className={labelCls}>P/B max</label>
              <input
                type="number"
                placeholder="e.g. 3"
                value={filters.pbMax}
                onChange={(e) => updateFilter({ pbMax: e.target.value })}
                className={inputCls}
                min={0}
              />
            </div>

            {/* Dividend */}
            <div>
              <p className="text-[11px] text-slate-400 font-mono font-semibold uppercase tracking-wide mb-2">
                Dividend
              </p>
              <label className={labelCls}>Min yield (%)</label>
              <input
                type="number"
                placeholder="e.g. 2"
                value={filters.minDivYield}
                onChange={(e) => updateFilter({ minDivYield: e.target.value })}
                className={inputCls}
                min={0}
                max={20}
                step={0.5}
              />
            </div>

            {/* 52-week performance */}
            <div>
              <p className="text-[11px] text-slate-400 font-mono font-semibold uppercase tracking-wide mb-2">
                52W Performance
              </p>
              <label className={labelCls}>Min change (%)</label>
              <input
                type="number"
                placeholder="e.g. -20"
                value={filters.w52Min}
                onChange={(e) => updateFilter({ w52Min: e.target.value })}
                className={`${inputCls} mb-2`}
              />
              <label className={labelCls}>Max change (%)</label>
              <input
                type="number"
                placeholder="e.g. 50"
                value={filters.w52Max}
                onChange={(e) => updateFilter({ w52Max: e.target.value })}
                className={inputCls}
              />
            </div>

            {/* Sectors */}
            <div>
              <p className="text-[11px] text-slate-400 font-mono font-semibold uppercase tracking-wide mb-2">
                Sectors
              </p>
              <div className="space-y-0.5">
                {ALL_SECTORS.map((s) => (
                  <label key={s} className="flex items-center gap-2 py-0.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.sectors.includes(s)}
                      onChange={() => toggleSector(s)}
                      className="accent-teal"
                    />
                    <span className="text-xs text-slate-300 leading-tight">{s}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Reset */}
            <button
              onClick={resetFilters}
              className="w-full py-1.5 rounded-lg border border-slate-700 text-xs text-slate-400 hover:text-slate-200 hover:border-slate-500 transition-colors font-mono"
            >
              Reset all filters
            </button>
          </div>
        </aside>

        {/* Table area */}
        <div className="flex-1 min-w-0 space-y-3">

          {/* Toolbar: count + export */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 font-mono">
              {filtered.length} of {rows.length} stocks
              {filtered.length !== rows.length && (
                <span className="text-slate-600"> · filtered</span>
              )}
            </p>
            <button
              onClick={exportCsv}
              className="px-3 py-1 rounded-lg border border-slate-700 text-xs text-slate-300 hover:border-slate-500 hover:text-white transition-colors font-mono bg-slate-800"
            >
              ↓ Export CSV
            </button>
          </div>

          {/* Table */}
          <div className="rounded-xl border border-slate-700/60 bg-slate-900 overflow-x-auto">
            <table className="w-full text-xs font-mono min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-700/60">
                  {COLS.map((col) => (
                    <th
                      key={col.key}
                      onClick={() => handleSort(col.key)}
                      className={`px-3 py-2.5 text-slate-400 font-medium cursor-pointer select-none hover:text-slate-200 transition-colors whitespace-nowrap ${
                        col.align === "right" ? "text-right" : "text-left"
                      } ${sortKey === col.key ? "text-teal" : ""}`}
                    >
                      {col.label}
                      <SortIcon active={sortKey === col.key} dir={sortDir} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={COLS.length}
                      className="px-3 py-8 text-center text-slate-500"
                    >
                      No stocks match the current filters.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((r, i) => (
                    <tr
                      key={r.ticker}
                      className={`border-b border-slate-800 hover:bg-slate-800/50 transition-colors ${
                        i % 2 === 0 ? "" : "bg-slate-800/20"
                      }`}
                    >
                      {/* Ticker */}
                      <td className="px-3 py-2.5">
                        <Link
                          href={`/dashboard/company/${r.ticker}`}
                          className="text-teal hover:underline font-semibold"
                        >
                          {r.ticker}
                        </Link>
                      </td>
                      {/* Name */}
                      <td className="px-3 py-2.5 text-text-dark max-w-[200px] truncate">
                        {r.name}
                      </td>
                      {/* Sector */}
                      <td className="px-3 py-2.5 text-slate-400 whitespace-nowrap">
                        {r.sector}
                      </td>
                      {/* Price */}
                      <td className="px-3 py-2.5 text-right text-text-dark">
                        {r.price === null ? <NullCell /> : fmtPrice(r.price)}
                      </td>
                      {/* Market Cap */}
                      <td className="px-3 py-2.5 text-right text-text-dark">
                        {r.marketCap === null ? <NullCell /> : fmtMktCap(r.marketCap)}
                      </td>
                      {/* P/E */}
                      <td className="px-3 py-2.5 text-right text-text-dark">
                        {r.peRatio === null ? <NullCell /> : r.peRatio.toFixed(1)}
                      </td>
                      {/* P/B */}
                      <td className="px-3 py-2.5 text-right text-text-dark">
                        {r.pbRatio === null ? <NullCell /> : r.pbRatio.toFixed(2)}
                      </td>
                      {/* Div Yield */}
                      <td className="px-3 py-2.5 text-right text-text-dark">
                        {r.dividendYield === null ? (
                          <NullCell />
                        ) : (
                          `${r.dividendYield.toFixed(2)}%`
                        )}
                      </td>
                      {/* 52W Change */}
                      <td className="px-3 py-2.5 text-right">
                        <ChangeCell v={r.w52ChangePct} />
                      </td>
                      {/* Beta */}
                      <td className="px-3 py-2.5 text-right text-text-dark">
                        {r.beta === null ? <NullCell /> : r.beta.toFixed(2)}
                      </td>
                      {/* ROE */}
                      <td className="px-3 py-2.5 text-right text-text-dark">
                        {r.roe === null ? <NullCell /> : `${r.roe.toFixed(1)}%`}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-1">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 rounded-lg border border-slate-700 text-xs font-mono text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:border-slate-500 transition-colors"
              >
                ← Prev
              </button>
              <span className="text-xs text-slate-500 font-mono">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-slate-700 text-xs font-mono text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed hover:border-slate-500 transition-colors"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
