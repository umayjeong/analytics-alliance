import StockScreener from "@/components/dashboard/screener/StockScreener";

export const metadata = {
  title: "Stock Screener | Analytics Alliance Dashboard",
  description:
    "Screen 50 large-cap S&P 500 stocks by market cap, valuation, dividend yield, and 52-week performance.",
};

export default function ScreenerPage() {
  return (
    <>
      <div className="px-5 pt-5 pb-0">
        <div className="border-b border-slate-700/60 pb-4">
          <h1 className="text-lg font-bold text-text-dark font-sans">
            Stock Screener
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            50 large-cap stocks &nbsp;·&nbsp; Live Finnhub data &nbsp;·&nbsp;
            Filter by valuation · dividend · momentum · sector &nbsp;·&nbsp;
            Export CSV
          </p>
        </div>
      </div>
      <StockScreener />
    </>
  );
}
