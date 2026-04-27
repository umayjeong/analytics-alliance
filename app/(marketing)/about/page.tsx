import { ExternalLink } from "lucide-react";
import { team } from "@/data/team";
import FadeIn from "@/components/FadeIn";

export const metadata = {
  title: "Meet the Alliance | Analytics Alliance",
  description: "Three analysts. One commitment to transparent, collaborative research.",
};

export default function AboutPage() {
  return (
    <div className="bg-bg-light dark:bg-bg-dark transition-colors duration-200">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="bg-navy relative overflow-hidden py-24 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_-5%,rgba(20,184,166,0.13),transparent)]" />
        <FadeIn className="relative z-10 max-w-3xl mx-auto text-center space-y-5">
          <span className="inline-block text-teal text-xs font-mono tracking-widest uppercase">
            The Team
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white font-sans">
            Meet the Alliance
          </h1>
          <p className="text-white/60 text-lg font-sans leading-relaxed max-w-2xl mx-auto">
            Analytics Alliance was founded by three analysts who believed that
            transparent methodology and collaborative review produce better
            research than star-analyst culture.
          </p>
        </FadeIn>
      </section>

      {/* ── Team Grid ────────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {team.map((member, i) => (
            <FadeIn key={member.avatarSeed} delay={(Math.min(i + 1, 4)) as 1 | 2 | 3 | 4} className="h-full">
              <div className="flex flex-col h-full bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                {/* Info */}
                <div className="flex flex-col flex-1 px-6 pb-6 pt-6">
                  <h2 className="text-navy dark:text-teal font-semibold text-lg font-sans text-center leading-tight">
                    {member.name}
                  </h2>
                  <p className="text-teal text-xs font-mono font-medium text-center mt-1 mb-4 tracking-wide">
                    {member.title}
                  </p>
                  <p className="text-text-light/70 dark:text-slate-400 text-sm font-sans leading-relaxed flex-1">
                    {member.bio}
                  </p>

                  {member.linkedin && (
                    <div className="mt-5 flex justify-center">
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} on LinkedIn`}
                        className="inline-flex items-center gap-1.5 text-xs text-text-light/40 dark:text-slate-400 hover:text-teal dark:hover:text-teal transition-colors font-sans"
                      >
                        <ExternalLink size={14} />
                        LinkedIn
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── Divider ──────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="h-px bg-gradient-to-r from-transparent via-teal/30 to-transparent" />
      </div>

      {/* ── Team Culture ─────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <FadeIn className="space-y-6">
            <span className="inline-block text-teal text-xs font-mono tracking-widest uppercase">
              How We Work
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-navy dark:text-teal font-sans">
              Team Culture
            </h2>
          </FadeIn>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                heading: "Two-Analyst Rule",
                body: "Every recommendation requires sign-off from at least two analysts. A single conviction, however strong, is not sufficient to publish.",
              },
              {
                heading: "Model Over Seniority",
                body: "Disagreements are resolved by returning to the model — not by seniority. If the numbers don't support the thesis, the thesis changes.",
              },
              {
                heading: "Published Mistakes",
                body: "We publish our mistakes alongside our successes. An honest track record, including errors, is more instructive than a curated one.",
              },
            ].map((card, i) => (
              <FadeIn key={card.heading} delay={(i + 1) as 1 | 2 | 3}>
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-7 shadow-sm h-full">
                  <div className="w-8 h-1 rounded-full bg-teal mb-5" />
                  <h3 className="text-navy dark:text-teal font-semibold font-sans mb-3">
                    {card.heading}
                  </h3>
                  <p className="text-text-light/70 dark:text-slate-400 text-sm font-sans leading-relaxed">
                    {card.body}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
