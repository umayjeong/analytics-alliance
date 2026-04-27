import FadeIn from "@/components/FadeIn";

export default function MissionSection() {
  return (
    <section className="bg-white dark:bg-bg-dark py-20 px-4">
      <FadeIn className="max-w-3xl mx-auto text-center">
        <span className="inline-block mb-5 text-teal text-xs font-mono tracking-widest uppercase">
          Our Mission
        </span>
        <blockquote className="text-xl sm:text-2xl text-text-light dark:text-slate-300 font-sans leading-relaxed text-balance">
          "Analytics Alliance delivers institutional-grade equity and fixed
          income research to investors who want to understand{" "}
          <em className="not-italic font-semibold text-navy dark:text-teal">why</em> a
          recommendation is made, not just{" "}
          <em className="not-italic font-semibold text-navy dark:text-teal">what</em> it is. We
          combine quantitative screening with fundamental analysis and classical
          fixed income valuation to produce research that is both rigorous and
          readable.{" "}
          <span className="text-teal font-medium">
            Every model we publish shows its work.
          </span>
          "
        </blockquote>
      </FadeIn>
    </section>
  );
}
