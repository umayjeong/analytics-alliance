import Link from "next/link";
import { ArrowRight } from "lucide-react";
import FadeIn from "@/components/FadeIn";

const PLACEHOLDER_POSTS = [
  {
    slug: "navigating-rate-cycles",
    date: "April 18, 2026",
    category: "Fixed Income",
    title: "Navigating Rate Cycles: Duration Risk in a Volatile Macro Environment",
    summary:
      "As the Fed signals a longer pause, we model the convexity exposure across the Treasury curve and identify where risk/reward skews for active managers.",
  },
  {
    slug: "semiconductor-capex-cycle",
    date: "April 12, 2026",
    category: "Equity",
    title: "The Semiconductor Capex Cycle: Reading the Inventory Signal",
    summary:
      "Capex guidance from the top five foundries tells a different story than consensus EPS estimates. We walk through the channel-fill math and what it implies for 2026 margins.",
  },
  {
    slug: "credit-spread-decomposition",
    date: "April 5, 2026",
    category: "Credit",
    title: "Credit Spread Decomposition: Default Risk vs. Liquidity Premium",
    summary:
      "HY spreads have compressed 80bps YTD, but not all of that is improving credit quality. We decompose the move into fundamental and technical components.",
  },
];

const categoryColor: Record<string, string> = {
  "Fixed Income": "bg-teal/10 text-teal",
  Equity:         "bg-navy/10 text-navy dark:bg-teal/10 dark:text-teal",
  Credit:         "bg-gain/10 text-gain",
};

export default function CommentaryPreview() {
  return (
    <section className="bg-white dark:bg-bg-dark py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <FadeIn className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="inline-block mb-2 text-teal text-xs font-mono tracking-widest uppercase">
              Recent Commentary
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-navy dark:text-teal font-sans">
              Latest research
            </h2>
          </div>
          <Link
            href="/commentary"
            className="inline-flex items-center gap-1.5 text-teal text-sm font-medium font-sans hover:gap-2.5 transition-all duration-200 shrink-0"
          >
            View all commentary <ArrowRight size={15} />
          </Link>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLACEHOLDER_POSTS.map((post, i) => (
            <FadeIn key={post.slug} delay={(i + 1) as 1 | 2 | 3}>
              <Link
                href={`/commentary/${post.slug}`}
                className="group flex flex-col h-full bg-bg-light dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 hover:border-teal/30 hover:shadow-md transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-xs font-mono font-medium px-2.5 py-1 rounded-full ${
                      categoryColor[post.category] ?? "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {post.category}
                  </span>
                  <time className="text-xs text-text-light/50 font-mono">
                    {post.date}
                  </time>
                </div>
                <h3 className="text-base font-semibold text-navy dark:text-slate-200 font-sans leading-snug mb-3 group-hover:text-teal transition-colors line-clamp-3">
                  {post.title}
                </h3>
                <p className="text-sm text-text-light/60 dark:text-slate-400 font-sans leading-relaxed line-clamp-3 flex-1">
                  {post.summary}
                </p>
                <div className="mt-4 inline-flex items-center gap-1 text-teal text-xs font-medium font-sans">
                  Read more <ArrowRight size={12} />
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
