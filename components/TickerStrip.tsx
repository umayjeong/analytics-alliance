"use client";

interface TickerItem {
  symbol: string;
  label: string;
  value: string;
  change: string;
  positive: boolean;
}

const TICKERS: TickerItem[] = [
  { symbol: "SPX",   label: "S&P 500",       value: "5,248.49", change: "+0.42%", positive: true  },
  { symbol: "DJIA",  label: "Dow Jones",      value: "39,127.14", change: "-0.18%", positive: false },
  { symbol: "COMP",  label: "NASDAQ",         value: "16,412.32", change: "+0.73%", positive: true  },
  { symbol: "RUT",   label: "Russell 2000",   value: "2,071.55",  change: "-0.31%", positive: false },
  { symbol: "TNX",   label: "10Y Treasury",   value: "4.621%",    change: "+0.04",  positive: false },
  { symbol: "VIX",   label: "VIX",            value: "14.83",     change: "-1.24%", positive: true  },
];

/* Duplicate items so the scroll loop is seamless */
const ITEMS = [...TICKERS, ...TICKERS];

export default function TickerStrip() {
  return (
    <div className="w-full bg-bg-dark border-b border-white/10 overflow-hidden py-2 select-none">
      <div className="ticker-track">
        {ITEMS.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-2 px-6 shrink-0">
            <span className="text-white/50 text-xs font-mono uppercase tracking-widest">
              {item.symbol}
            </span>
            <span className="text-text-dark text-xs font-sans">{item.label}</span>
            <span className="text-white font-mono text-xs tabular-nums">
              {item.value}
            </span>
            <span
              className={`font-mono text-xs tabular-nums font-medium ${
                item.positive ? "text-gain" : "text-loss"
              }`}
            >
              {item.change}
            </span>
            <span className="text-white/20 ml-2">|</span>
          </span>
        ))}
      </div>
    </div>
  );
}
