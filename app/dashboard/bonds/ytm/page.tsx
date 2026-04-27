import YTMSolver from "@/components/dashboard/bonds/YTMSolver";

export const metadata = {
  title: "YTM Solver | Analytics Alliance Dashboard",
  description:
    "Solve for yield to maturity from market price using bisection search.",
};

export default function YTMPage() {
  return (
    <>
      <div className="px-5 pt-5 pb-0">
        <div className="border-b border-slate-700/60 pb-4">
          <h1 className="text-lg font-bold text-text-dark font-sans">
            YTM Solver
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Bisection search · bounds [0.01%, 100%] · tolerance 10⁻⁶ · max 100
            iterations
          </p>
        </div>
      </div>
      <YTMSolver />
    </>
  );
}
