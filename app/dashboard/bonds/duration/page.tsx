import DurationConvexityCalc from "@/components/dashboard/bonds/DurationConvexityCalc";

export const metadata = {
  title: "Duration & Convexity | Analytics Alliance Dashboard",
  description:
    "Compute Macaulay duration, modified duration, dollar duration, DV01, and convexity with price approximation analysis.",
};

export default function DurationPage() {
  return (
    <>
      <div className="px-5 pt-5 pb-0">
        <div className="border-b border-slate-700/60 pb-4">
          <h1 className="text-lg font-bold text-text-dark font-sans">
            Duration &amp; Convexity
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            MacD · ModD · DollarD · DV01 · Convexity · Price approximation
            with and without curvature correction
          </p>
        </div>
      </div>
      <DurationConvexityCalc />
    </>
  );
}
