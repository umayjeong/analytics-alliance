import FadeIn from "@/components/FadeIn";
import ResearchFlowchart from "@/components/ResearchFlowchart";

export const metadata = {
  title: "Investment Philosophy | Analytics Alliance",
  description:
    "How Analytics Alliance combines quantitative screening with fundamental analysis to surface undervalued securities across the capital structure.",
};

const SECTIONS = [
  {
    id: "approach",
    heading: "Our Approach",
    body: `Analytics Alliance combines quantitative screening with fundamental analysis to surface undervalued securities across the capital structure. We begin each research cycle with a multi-factor screen that ranks securities on value metrics: price-to-earnings, price-to-book, and enterprise value to EBITDA, alongside quality signals such as return on equity and gross margin stability. Only ideas that clear both statistical and qualitative thresholds advance to a full write-up, ensuring the team commits analytical resources where the probability of genuine insight is highest. Our core conviction is that a disciplined, repeatable process, not intuition, is the differentiating factor between consistent and inconsistent research outcomes.`,
  },
  {
    id: "asset-classes",
    heading: "Asset Classes",
    body: `Our research is organized around two pillars: equity and investment-grade fixed income. Equity coverage focuses on large- and mid-cap North American securities, applying value and quality factor models developed from the principles taught in WKU's Securities Analysis and Portfolio Management curriculum. Fixed income coverage is built from first principles: we bootstrap zero-coupon spot rate curves from Treasury par yields, compute implied forward rates, and analyze duration and convexity profiles to evaluate interest rate risk. Covering both sides of the capital structure deliberately sharpens each equity thesis, since a company's debt load, refinancing risk, and cost of capital are as fundamental to its equity valuation as any earnings multiple.`,
  },
  {
    id: "risk-management",
    heading: "Risk Management",
    body: `Every published recommendation carries three scenarios (base, bull, and bear), each with explicit probability weights and downside price targets. The firm caps single-name concentration at 10% of the model portfolio and requires sign-off from at least two analysts before publication, functioning as a structural defense against confirmation bias rather than a bureaucratic checkpoint. We run stress tests against the 2008 to 2009 financial crisis and the 2020 COVID drawdown each semester to evaluate how the current model portfolio would behave under historical tail-risk conditions. Positions that show excessive correlation or idiosyncratic tail risk are flagged for review at the weekly conviction session regardless of their individual thesis quality.`,
  },
  {
    id: "benchmark",
    heading: "Benchmark & Track Record",
    body: `Equity ideas are measured against the S&P 500 Total Return Index on a rolling one-year and three-year basis. Fixed income ideas are benchmarked to the Bloomberg U.S. Aggregate Bond Index. We calculate attribution quarterly, isolating security-selection alpha from benchmark beta, to give every team member an honest, quantitative signal on the quality of their research contribution. Our philosophy is that transparency about our track record, including underperforming ideas, builds the analytical rigor that distinguishes serious research from post-hoc rationalization. Every annual review includes a published post-mortem on ideas that did not perform as expected, with specific attribution to the assumption that proved incorrect.`,
  },
];

export default function PhilosophyPage() {
  return (
    <div className="bg-bg-light dark:bg-bg-dark transition-colors duration-200">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="bg-navy relative overflow-hidden py-24 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_-5%,rgba(20,184,166,0.13),transparent)]" />
        <FadeIn className="relative z-10 max-w-3xl mx-auto text-center space-y-5">
          <span className="inline-block text-teal text-xs font-mono tracking-widest uppercase">
            Our Investment Philosophy
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white font-sans text-balance">
            Rigorous Process. <br className="hidden sm:block" />
            Transparent Conviction.
          </h1>
          <p className="text-white/60 text-xl font-sans">
            Quantitative value investing with a fixed income discipline.
          </p>
        </FadeIn>
      </section>

      {/* ── Prose body ───────────────────────────────────────── */}
      <div className="max-w-[70ch] mx-auto px-4 py-20 space-y-20">
        {SECTIONS.slice(0, 2).map((section) => (
          <ProseSection key={section.id} section={section} />
        ))}

        {/* ── Research Process (with flowchart) ────────────── */}
        <FadeIn>
          <section id="research-process" className="space-y-6">
            <SectionLabel>Research Process</SectionLabel>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy dark:text-teal font-sans">
              Research Process
            </h2>
            <Divider />
            <p className="text-text-light/80 dark:text-slate-400 font-sans text-base leading-[1.85]">
              An idea enters the pipeline through a structured screening memo, no more than one page, that documents the factor signals, the initial valuation estimate, and the question the analyst proposes to answer through deeper research. The analyst then has two weeks to complete a full model: a discounted cash flow and comparable company analysis for equities, or a yield-spread and duration analysis for fixed income. The finished model is presented at the weekly conviction session, where all four analysts vote on the thesis. A recommendation is published if and only if three of four analysts vote in favor; the dissenting analyst's objections are documented in the published note, so readers can evaluate our reasoning alongside our conclusion. This structure is intentional because the process of articulating and publishing disagreement produces better research than the false consensus that comes from suppressing it.
            </p>
          </section>
        </FadeIn>

        {/* Flowchart */}
        <FadeIn>
          <ResearchFlowchart />
        </FadeIn>

        {SECTIONS.slice(2).map((section) => (
          <ProseSection key={section.id} section={section} />
        ))}
      </div>
    </div>
  );
}

/* ── Sub-components ──────────────────────────────────────────── */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block text-teal text-xs font-mono tracking-widest uppercase">
      {children}
    </span>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-0.5 rounded-full bg-teal" />
      <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
    </div>
  );
}

function ProseSection({ section }: { section: (typeof SECTIONS)[number] }) {
  return (
    <FadeIn>
      <section id={section.id} className="space-y-6">
        <SectionLabel>{section.heading}</SectionLabel>
        <h2 className="text-2xl sm:text-3xl font-bold text-navy dark:text-teal font-sans">
          {section.heading}
        </h2>
        <Divider />
        <p className="text-text-light/80 dark:text-slate-400 font-sans text-base leading-[1.85]">
          {section.body}
        </p>
      </section>
    </FadeIn>
  );
}
