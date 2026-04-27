import YieldCurveVisualizer from "@/components/dashboard/bonds/YieldCurveVisualizer";

export const metadata = {
  title: "Yield Curve Visualizer | Analytics Alliance Dashboard",
  description:
    "Live U.S. Treasury yield curve with bootstrapped spot rates, implied forward rates, and 10Y–2Y spread history.",
};

export default function CurvePage() {
  return (
    <>
      <div className="px-5 pt-5 pb-0">
        <div className="border-b border-slate-700/60 pb-4">
          <h1 className="text-lg font-bold text-text-dark font-sans">
            Yield Curve Visualizer
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            FRED CMT data &nbsp;·&nbsp; Par · Spot (bootstrapped) · Forward
            (implied) &nbsp;·&nbsp; 10Y–2Y spread &nbsp;·&nbsp; 5-year history
          </p>
        </div>
      </div>
      <YieldCurveVisualizer />
    </>
  );
}
