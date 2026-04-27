import { MapPin, ExternalLink, Globe, ChevronDown } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import FadeIn from "@/components/FadeIn";

export const metadata = {
  title: "Contact | Analytics Alliance",
  description: "Get in touch with the Analytics Alliance research team.",
};

const FAQ = [
  {
    q: "Is Analytics Alliance a real investment firm?",
    a: "No. Analytics Alliance is a student-operated equity research project produced as coursework for Securities Analysis and Portfolio Management at Western Kentucky University. We are not a registered investment adviser and do not manage client assets.",
  },
  {
    q: "Where does your market data come from?",
    a: "Market data displayed on this site is sourced from publicly available APIs and financial data providers. Data may be delayed or contain inaccuracies — we do not guarantee its completeness or timeliness. All figures should be independently verified before use.",
  },
  {
    q: "How can I verify your methodology?",
    a: "Every model we publish includes its full assumption set, formula derivations, and data sources. You can review our documented research process on the Philosophy page and inspect the underlying code in our public GitHub repository.",
  },
];

export default function ContactPage() {
  return (
    <div className="bg-bg-light dark:bg-bg-dark transition-colors duration-200">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="bg-navy relative overflow-hidden py-20 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_-5%,rgba(20,184,166,0.13),transparent)]" />
        <FadeIn className="relative z-10 max-w-3xl mx-auto text-center space-y-4">
          <span className="inline-block text-teal text-xs font-mono tracking-widest uppercase">
            Get in Touch
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white font-sans">
            Contact Us
          </h1>
          <p className="text-white/60 text-lg font-sans max-w-xl mx-auto">
            Questions about our research, methodology, or the project? We'd love
            to hear from you.
          </p>
        </FadeIn>
      </section>

      {/* ── Two-column body ──────────────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* Left — Contact form */}
          <FadeIn delay={1}>
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-8">
              <h2 className="text-xl font-bold text-navy dark:text-teal font-sans mb-1">
                Send a Message
              </h2>
              <p className="text-sm text-text-light/50 dark:text-slate-400 font-sans mb-7">
                We'll reply to the email address you provide.
              </p>
              <ContactForm />
            </div>
          </FadeIn>

          {/* Right — Firm info */}
          <FadeIn delay={2} className="space-y-8">
            {/* Address card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-8">
              <h2 className="text-xl font-bold text-navy dark:text-teal font-sans mb-6">
                Analytics Alliance
              </h2>

              <div className="space-y-5">
                <div className="flex gap-3">
                  <MapPin size={17} className="text-teal shrink-0 mt-0.5" />
                  <address className="not-italic text-sm text-text-light/70 dark:text-slate-400 font-sans leading-relaxed">
                    Analytics Alliance<br />
                    c/o Gordon Ford College of Business<br />
                    Western Kentucky University<br />
                    1906 College Heights Blvd<br />
                    Bowling Green, KY 42101
                  </address>
                </div>

                <div className="h-px bg-slate-100 dark:bg-slate-600" />

                {/* Links */}
                <div className="space-y-3">
                  <a
                    href="https://github.com/analytics-alliance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-sm text-text-light/60 dark:text-slate-400 hover:text-navy dark:hover:text-teal transition-colors font-sans group"
                  >
                    <ExternalLink size={16} className="text-text-light/40 dark:text-slate-500 group-hover:text-navy dark:group-hover:text-teal transition-colors" />
                    github.com/analytics-alliance
                  </a>
                  <a
                    href="https://linkedin.com/company/analytics-alliance"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 text-sm text-text-light/60 dark:text-slate-400 hover:text-teal transition-colors font-sans group"
                  >
                    <Globe size={16} className="text-text-light/40 dark:text-slate-500 group-hover:text-teal transition-colors" />
                    linkedin.com/company/analytics-alliance
                  </a>
                </div>
              </div>
            </div>

            {/* Quick note card */}
            <div className="rounded-2xl border border-teal/20 bg-teal/5 p-6">
              <p className="text-sm text-text-light/70 dark:text-slate-400 font-sans leading-relaxed">
                <span className="font-semibold text-navy dark:text-teal">Response time.</span>{" "}
                We are a student research team. We aim to respond to all
                inquiries within a few business days, particularly during the
                academic semester.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── Legal Disclaimer ─────────────────────────────────── */}
      <section className="px-4 pb-10">
        <FadeIn className="max-w-5xl mx-auto">
          <div className="rounded-2xl border border-navy/30 bg-navy text-text-dark p-8 space-y-3">
            <h2 className="text-sm font-bold font-mono tracking-widest uppercase text-teal">
              Legal Disclaimer
            </h2>
            <p className="text-sm font-sans leading-relaxed text-text-dark/80">
              Analytics Alliance is a student-operated equity research project
              produced as coursework for Securities Analysis and Portfolio
              Management at Western Kentucky University. All content on this
              website — including research reports, blog commentary, valuation
              models, and dashboard analytics — is provided strictly for
              educational and informational purposes. Nothing on this site
              constitutes investment advice, a recommendation to buy or sell any
              security, or an offer of any financial product or service.
              Analytics Alliance is not a registered investment adviser. Market
              data displayed may be delayed or inaccurate. Readers should
              consult a qualified financial professional before making any
              investment decision. Past performance does not guarantee future
              results.
            </p>
          </div>
        </FadeIn>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section className="px-4 pb-20">
        <div className="max-w-3xl mx-auto">
          <FadeIn className="mb-10 text-center">
            <span className="inline-block text-teal text-xs font-mono tracking-widest uppercase mb-3">
              FAQ
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy dark:text-teal font-sans">
              Frequently Asked Questions
            </h2>
          </FadeIn>

          <div className="space-y-4">
            {FAQ.map((item, i) => (
              <FadeIn key={item.q} delay={(Math.min(i + 1, 4)) as 1 | 2 | 3 | 4}>
                <details className="group bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                  <summary className="flex items-center justify-between gap-4 cursor-pointer px-7 py-5 list-none">
                    <span className="text-navy dark:text-slate-200 font-semibold font-sans text-sm">
                      {item.q}
                    </span>
                    <ChevronDown
                      size={16}
                      className="text-teal shrink-0 transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <div className="px-7 pb-5">
                    <div className="h-px bg-slate-100 dark:bg-slate-700 mb-5" />
                    <p className="text-sm text-text-light/70 dark:text-slate-400 font-sans leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                </details>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
