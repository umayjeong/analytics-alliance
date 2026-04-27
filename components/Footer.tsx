import Link from "next/link";
import { GitFork } from "lucide-react";
import Logo from "@/components/Logo";

export default function Footer() {
  return (
    <footer className="bg-navy text-text-dark border-t border-white/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Firm name + legal */}
          <div className="space-y-1">
            <Logo size="sm" variant="dark" />
            <p className="text-text-dark/70 text-xs max-w-sm font-sans">
              © 2026 Analytics Alliance — Educational purposes only. Not
              investment advice.
            </p>
          </div>

          {/* Links + address */}
          <div className="flex flex-col items-start md:items-end gap-2 text-xs text-text-dark/70">
            <Link
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-teal transition-colors font-sans"
            >
              <GitFork size={14} />
              GitHub
            </Link>
            <address className="not-italic text-right font-sans">
              Analytics Alliance &nbsp;·&nbsp; Western Kentucky University
              &nbsp;·&nbsp; Bowling Green, KY 42101
            </address>
          </div>
        </div>
      </div>
    </footer>
  );
}
