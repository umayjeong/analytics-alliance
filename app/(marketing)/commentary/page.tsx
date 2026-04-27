import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllPosts } from "@/lib/posts";
import CategoryPill from "@/components/CategoryPill";
import FadeIn from "@/components/FadeIn";

export const metadata = {
  title: "Market Commentary | Analytics Alliance",
  description: "Equity, fixed income, and macro research from Analytics Alliance.",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function CommentaryPage() {
  const posts = getAllPosts();

  return (
    <div className="bg-bg-light dark:bg-bg-dark transition-colors duration-200">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="bg-navy relative overflow-hidden py-24 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_-5%,rgba(20,184,166,0.13),transparent)]" />
        <FadeIn className="relative z-10 max-w-3xl mx-auto text-center space-y-4">
          <span className="inline-block text-teal text-xs font-mono tracking-widest uppercase">
            Research &amp; Commentary
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white font-sans">
            Market Commentary
          </h1>
          <p className="text-white/60 text-xl font-sans italic">
            Analysis, allied.
          </p>
        </FadeIn>
      </section>

      {/* ── Post grid ────────────────────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          {posts.length === 0 ? (
            <p className="text-center text-text-light/50 py-20 font-sans">
              No posts yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {posts.map((post, i) => (
                <FadeIn
                  key={post.slug}
                  delay={(Math.min(i % 3 + 1, 4)) as 1 | 2 | 3 | 4}
                >
                  <Link
                    href={`/commentary/${post.slug}`}
                    className="group flex flex-col h-full bg-white rounded-2xl border border-slate-100 hover:border-teal/30 hover:shadow-md transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                  >
                    {/* Category stripe */}
                    <div className="h-1 w-full bg-gradient-to-r from-navy via-teal to-navy opacity-20 group-hover:opacity-60 transition-opacity" />

                    <div className="flex flex-col flex-1 p-6">
                      {/* Meta row */}
                      <div className="flex items-center justify-between mb-4 gap-2">
                        <CategoryPill category={post.category} />
                        <time className="text-xs text-text-light/40 font-mono shrink-0">
                          {formatDate(post.date)}
                        </time>
                      </div>

                      {/* Title */}
                      <h2 className="text-navy font-semibold font-sans text-base leading-snug mb-3 group-hover:text-teal transition-colors line-clamp-3">
                        {post.title}
                      </h2>

                      {/* Excerpt */}
                      <p className="text-text-light/60 text-sm font-sans leading-relaxed line-clamp-3 flex-1">
                        {post.excerpt}
                      </p>

                      {/* Footer */}
                      <div className="mt-5 flex items-center justify-between gap-2">
                        <span className="text-xs text-text-light/40 font-sans">
                          {post.author}
                        </span>
                        <span className="inline-flex items-center gap-1 text-teal text-xs font-medium font-sans">
                          Read
                          <ArrowRight
                            size={12}
                            className="group-hover:translate-x-0.5 transition-transform"
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
