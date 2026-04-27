import BondPriceCalculator from "@/components/dashboard/bonds/BondPriceCalculator";

export const metadata = {
  title: "Bond Price Calculator | Analytics Alliance Dashboard",
  description:
    "Calculate the fair price of a bond given coupon rate, maturity, and yield to maturity.",
};

export default function BondPricePage() {
  return (
    <>
      {/* Page header */}
      <div className="px-5 pt-5 pb-0">
        <div className="border-b border-slate-700/60 pb-4">
          <h1 className="text-lg font-bold text-text-dark font-sans">
            Bond Price Calculator
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            P = Σ C/(1+y)ᵗ + F/(1+y)ᵀ &nbsp;·&nbsp; Supports annual and
            semi-annual coupons
          </p>
        </div>
      </div>
      <BondPriceCalculator />
    </>
  );
}
