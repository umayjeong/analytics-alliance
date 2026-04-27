import ForwardRateCalc from "@/components/dashboard/bonds/ForwardRateCalc";

export const metadata = {
  title: "Forward Rate Calculator | Analytics Alliance Dashboard",
  description:
    "Derive implied forward rates from spot rate curves and verify the no-arbitrage condition numerically.",
};

export default function ForwardPage() {
  return (
    <>
      <div className="px-5 pt-5 pb-0">
        <div className="border-b border-slate-700/60 pb-4">
          <h1 className="text-lg font-bold text-text-dark font-sans">
            Forward Rate Calculator
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            f_t = (1+s&#x2099;&#x208A;&#x2081;)&#x207F;&#x207A;&#x00B9; / (1+s&#x2099;)&#x207F; − 1
            &nbsp;·&nbsp; Multi-period f(t₁,t₂) &nbsp;·&nbsp; Arbitrage verification
          </p>
        </div>
      </div>
      <ForwardRateCalc />
    </>
  );
}
