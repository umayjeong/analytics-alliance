import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4 text-center overflow-hidden bg-navy">
      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(20,184,166,0.15),transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_40%_at_80%_80%,rgba(20,184,166,0.07),transparent)]" />

      {/* Subtle grid texture */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto space-y-6 fade-up" style={{ animationDelay: "0.05s" }}>
        {/* Eyebrow */}
        <span className="inline-block px-3 py-1 rounded-full border border-teal/40 text-teal text-xs font-mono tracking-widest uppercase">
          Equity &amp; Fixed Income Research
        </span>

        {/* Firm name */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white font-sans leading-tight tracking-tight text-balance fade-up fade-up-delay-1">
          Analytics{" "}
          <span className="text-teal">Alliance</span>
        </h1>

        {/* Tagline */}
        <p className="text-xl sm:text-2xl text-text-dark font-sans font-medium fade-up fade-up-delay-2">
          Rigorous research.{" "}
          <span className="text-white">Shared conviction.</span>
        </p>

        {/* Subheading */}
        <p className="text-base sm:text-lg text-white/60 max-w-2xl mx-auto leading-relaxed font-sans fade-up fade-up-delay-3">
          An equity and fixed income research firm where every recommendation is
          backed by transparent analytics and collaborative review.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 fade-up fade-up-delay-4">
          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-teal text-navy font-semibold text-sm font-sans hover:bg-teal/90 transition-all duration-200 shadow-lg shadow-teal/20 hover:shadow-teal/30 hover:-translate-y-0.5"
          >
            Launch Dashboard
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link
            href="/philosophy"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-white/20 text-white text-sm font-sans hover:bg-white/10 hover:border-white/40 transition-all duration-200 hover:-translate-y-0.5"
          >
            Our Philosophy
          </Link>
        </div>
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 opacity-40">
        <span className="text-white text-xs font-mono tracking-widest uppercase">
          scroll
        </span>
        <div className="w-px h-8 bg-gradient-to-b from-white/60 to-transparent" />
      </div>
    </section>
  );
}
