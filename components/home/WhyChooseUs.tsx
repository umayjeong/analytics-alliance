import { FileSearch, Users, TrendingUp } from "lucide-react";
import FadeIn from "@/components/FadeIn";

const features = [
  {
    Icon: FileSearch,
    title: "Transparent Methodology",
    description:
      "Every model, formula, and assumption is published. Clients don't receive recommendations; they receive reasoning they can verify themselves.",
  },
  {
    Icon: Users,
    title: "Collaborative Review",
    description:
      "No thesis becomes a recommendation until multiple analysts have independently validated the model. The 'Alliance' is not decoration — it is our quality control process.",
  },
  {
    Icon: TrendingUp,
    title: "Fixed Income Depth",
    description:
      "Most equity research shops treat bonds as an afterthought. We build our fixed income models from first principles — spot rates, forward curves, duration, and convexity.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-bg-light dark:bg-slate-900 py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <FadeIn className="text-center mb-14">
          <span className="inline-block mb-3 text-teal text-xs font-mono tracking-widest uppercase">
            Why Choose Us
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-navy dark:text-teal font-sans">
            Research that shows its work
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {features.map(({ Icon, title, description }, i) => (
            <FadeIn key={title} delay={(i + 1) as 1 | 2 | 3} className="h-full">
              <div className="h-full bg-white dark:bg-slate-800 rounded-2xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-navy/5 dark:bg-teal/10 text-teal mb-5 group-hover:bg-teal group-hover:text-white transition-colors duration-300">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-semibold text-navy dark:text-teal font-sans mb-3">
                  {title}
                </h3>
                <p className="text-text-light/70 dark:text-slate-400 text-sm leading-relaxed font-sans">
                  {description}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
