import SpotRateBootstrapper from "@/components/dashboard/bonds/SpotRateBootstrapper";

export const metadata = {
  title: "Spot Rate Bootstrapper | Analytics Alliance Dashboard",
  description:
    "Extract zero-coupon spot rates from coupon bond prices using the bootstrapping algorithm.",
};

export default function SpotPage() {
  return (
    <>
      <div className="px-5 pt-5 pb-0">
        <div className="border-b border-slate-700/60 pb-4">
          <h1 className="text-lg font-bold text-text-dark font-sans">
            Spot Rate Bootstrapper
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            s_n = ((C+F) / (P_n − Σ C/(1+s_t)^t))^(1/n) − 1 &nbsp;·&nbsp; Annual
            coupons &nbsp;·&nbsp; Sequential stripping
          </p>
        </div>
      </div>
      <SpotRateBootstrapper />
    </>
  );
}
