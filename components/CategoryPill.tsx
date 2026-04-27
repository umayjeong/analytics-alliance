import type { Category } from "@/lib/posts";

const styles: Record<Category, string> = {
  Macro:          "bg-navy text-white",
  Earnings:       "bg-teal text-navy",
  "Fixed Income": "bg-slate-200 text-slate-700",
};

export default function CategoryPill({ category }: { category: Category }) {
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-mono font-medium tracking-wide ${styles[category]}`}
    >
      {category}
    </span>
  );
}
