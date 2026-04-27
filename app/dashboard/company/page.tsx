"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

const POPULAR = [
  "AAPL", "MSFT", "NVDA", "GOOGL", "META",
  "AMZN", "JPM", "V", "XOM", "WMT",
];

export default function CompanySearchPage() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  function go(ticker: string) {
    const t = ticker.trim().toUpperCase();
    if (t) router.push(`/dashboard/company/${t}`);
  }

  return (
    <div className="flex flex-col items-center justify-center flex-1 min-h-[70vh] px-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-text-dark font-sans">
            Company Profile
          </h1>
          <p className="text-sm text-slate-500 font-mono">
            Enter a ticker symbol to view a full company profile
          </p>
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); go(query); }}
          className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus-within:border-teal/60 transition-colors"
        >
          <Search size={16} className="text-slate-500 shrink-0" />
          <input
            autoFocus
            type="text"
            placeholder="e.g. AAPL, MSFT, NVDA…"
            value={query}
            onChange={(e) => setQuery(e.target.value.toUpperCase())}
            className="flex-1 bg-transparent text-text-dark font-mono text-sm placeholder:text-slate-600 focus:outline-none"
            maxLength={10}
          />
          <button
            type="submit"
            disabled={!query.trim()}
            className="px-4 py-1.5 rounded-lg bg-teal text-[#0e0d1f] text-xs font-semibold font-sans disabled:opacity-40 disabled:cursor-not-allowed hover:bg-teal/90 transition-colors"
          >
            Go
          </button>
        </form>

        <div className="space-y-3">
          <p className="text-[11px] text-slate-600 font-mono text-center uppercase tracking-wide">
            Popular
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {POPULAR.map((t) => (
              <button
                key={t}
                onClick={() => go(t)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300 hover:border-teal/40 hover:text-teal transition-colors"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
