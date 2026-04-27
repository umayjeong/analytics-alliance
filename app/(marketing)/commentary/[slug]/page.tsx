import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPostBySlug, getAllPosts } from "@/lib/posts";
import CategoryPill from "@/components/CategoryPill";

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props) {
  const post = await getPostBySlug(params.slug);
  if (!post) return {};
  return {
    title: `${post.title} | Analytics Alliance`,
    description: post.excerpt,
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function PostPage({ params }: Props) {
  const post = await getPostBySlug(params.slug);
  if (!post) notFound();

  return (
    <div className="bg-bg-light min-h-screen">
      {/* ── Post header ──────────────────────────────────────── */}
      <header className="bg-navy relative overflow-hidden py-16 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_-10%,rgba(20,184,166,0.12),transparent)]" />
        <div className="relative z-10 max-w-3xl mx-auto space-y-5">
          {/* Back link */}
          <Link
            href="/commentary"
            className="inline-flex items-center gap-1.5 text-white/50 hover:text-teal text-sm font-sans transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Commentary
          </Link>

          <CategoryPill category={post.category} />

          <h1 className="text-3xl sm:text-4xl font-bold text-white font-sans leading-tight text-balance">
            {post.title}
          </h1>

          <div className="flex items-center gap-3 text-white/50 text-sm font-sans">
            <span>{post.author}</span>
            <span className="text-white/20">·</span>
            <time className="font-mono">{formatDate(post.date)}</time>
          </div>
        </div>
      </header>

      {/* ── Article body ─────────────────────────────────────── */}
      <main className="px-4 py-14">
        <article className="max-w-[70ch] mx-auto">
          {/* Excerpt / pull quote */}
          <p className="text-lg text-text-light/70 font-sans leading-relaxed border-l-4 border-teal pl-5 mb-10 italic">
            {post.excerpt}
          </p>

          {/* Rendered markdown */}
          <div
            className="
              prose prose-slate max-w-none
              prose-headings:font-sans prose-headings:text-navy prose-headings:font-bold
              prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4
              prose-h3:text-lg prose-h3:mt-8 prose-h3:mb-3
              prose-p:text-text-light/80 prose-p:leading-[1.85] prose-p:font-sans prose-p:text-base
              prose-a:text-teal prose-a:no-underline hover:prose-a:underline
              prose-strong:text-navy prose-strong:font-semibold
              prose-em:text-text-light/70
              prose-code:font-mono prose-code:text-sm prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-navy prose-code:before:content-none prose-code:after:content-none
              prose-blockquote:border-teal prose-blockquote:text-text-light/70 prose-blockquote:not-italic
              prose-hr:border-slate-200
              prose-li:text-text-light/80 prose-li:font-sans
              prose-ol:font-mono
            "
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />

          {/* Footer divider */}
          <div className="mt-14 pt-8 border-t border-slate-200 flex items-center justify-between gap-4">
            <Link
              href="/commentary"
              className="inline-flex items-center gap-1.5 text-teal text-sm font-medium font-sans hover:gap-2.5 transition-all"
            >
              <ArrowLeft size={14} />
              Back to Commentary
            </Link>
            <span className="text-text-light/30 text-xs font-mono">
              {post.category} · {formatDate(post.date)}
            </span>
          </div>
        </article>
      </main>
    </div>
  );
}
