import Link from "next/link";
import { ArrowRight } from "lucide-react";
import FadeIn from "@/components/FadeIn";

export default function CTAStrip() {
  return (
    <section className="bg-navy py-20 px-4 relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_120%,rgba(20,184,166,0.12),transparent)]" />

      <FadeIn className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
        <h2 className="text-3xl sm:text-4xl font-bold text-white font-sans text-balance">
          Ready to see our analytics{" "}
          <span className="text-teal">in action?</span>
        </h2>
        <p className="text-white/60 text-base font-sans max-w-xl mx-auto">
          Explore live models, historical back-tests, and real-time market data
          — all with transparent methodology.
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-teal text-navy font-semibold text-sm font-sans hover:bg-teal/90 transition-all duration-200 shadow-lg shadow-teal/20 hover:shadow-teal/30 hover:-translate-y-0.5"
          >
            Launch Dashboard
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </FadeIn>
    </section>
  );
}
