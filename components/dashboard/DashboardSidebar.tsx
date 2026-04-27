"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  Building2,
  Calculator,
  Sigma,
  Activity,
  LineChart,
  TrendingUp,
  ArrowLeft,
  BarChart3,
  Menu,
  X,
} from "lucide-react";
import Logo from "@/components/Logo";

type NavItem    = { label: string; href: string; icon: React.ElementType };
type NavSection = { section: string; items: NavItem[] };

const NAV: NavSection[] = [
  {
    section: "OVERVIEW",
    items: [
      { label: "Market Overview", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    section: "EQUITY",
    items: [
      { label: "Stock Screener",  href: "/dashboard/screener", icon: Search    },
      { label: "Company Profile", href: "/dashboard/company",  icon: Building2 },
    ],
  },
  {
    section: "FIXED INCOME",
    items: [
      { label: "Price Calculator",     href: "/dashboard/bonds/price",    icon: Calculator  },
      { label: "YTM Solver",           href: "/dashboard/bonds/ytm",      icon: Sigma       },
      { label: "Duration & Convexity", href: "/dashboard/bonds/duration", icon: Activity    },
      { label: "Spot Rates",           href: "/dashboard/bonds/spot",     icon: LineChart   },
      { label: "Forward Rates",        href: "/dashboard/bonds/forward",  icon: TrendingUp  },
      { label: "Yield Curve",          href: "/dashboard/bonds/curve",    icon: BarChart3   },
    ],
  },
];

export default function DashboardSidebar() {
  const pathname    = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname.startsWith(href);

  const close = () => setOpen(false);

  return (
    <>
      {/* Mobile hamburger — only below lg breakpoint */}
      <button
        onClick={() => setOpen(true)}
        aria-label="Open navigation"
        className="lg:hidden fixed top-3 left-3 z-50 p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition-colors"
      >
        <Menu size={18} />
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={close}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-[240px] bg-[#0e0d1f] border-r border-slate-700/50 flex flex-col z-50 overflow-y-auto transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        aria-label="Dashboard navigation"
      >
        {/* Wordmark */}
        <div className="px-5 py-4 border-b border-slate-700/50 shrink-0 flex items-center justify-between">
          <Link href="/dashboard" onClick={close}>
            <Logo size="sm" variant="dark" />
          </Link>
          {/* Mobile close */}
          <button
            onClick={close}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded text-slate-600 hover:text-white transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-5">
          {NAV.map(({ section, items }) => (
            <div key={section}>
              <p className="px-2 mb-1.5 text-[10px] font-mono font-bold tracking-[0.15em] text-slate-500 uppercase select-none">
                {section}
              </p>
              <ul className="space-y-0.5">
                {items.map(({ label, href, icon: Icon }) => {
                  const active = isActive(href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={close}
                        className={`flex items-center gap-2.5 px-2 py-2 rounded-md text-xs font-sans transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                          active
                            ? "text-teal bg-teal/10"
                            : "text-slate-400 hover:text-text-dark hover:bg-slate-800/60"
                        }`}
                      >
                        {active && (
                          <span className="absolute left-0 top-1 bottom-1 w-0.5 rounded-full bg-teal" />
                        )}
                        <Icon size={13} className="shrink-0" />
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Return to site */}
        <div className="px-3 py-4 border-t border-slate-700/50 shrink-0">
          <Link
            href="/"
            onClick={close}
            className="flex items-center gap-2 px-2 py-2 rounded-md text-xs text-slate-500 hover:text-text-dark hover:bg-slate-800/60 transition-colors font-sans"
          >
            <ArrowLeft size={13} />
            Return to Site
          </Link>
          <p className="mt-3 px-2 text-[10px] font-mono text-slate-600 leading-snug">
            Educational purposes only.<br />Not investment advice.
          </p>
        </div>
      </aside>
    </>
  );
}
