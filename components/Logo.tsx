import React from "react";

/* ── Types ───────────────────────────────────────────────────── */

export interface LogoProps {
  /** Named size or an explicit pixel height for the mark */
  size?: "xs" | "sm" | "md" | "lg";
  /**
   * "dark"  → wordmark in white  (use on navy/dark backgrounds)
   * "light" → wordmark in navy   (use on white/light backgrounds)
   */
  variant?: "dark" | "light";
  /** Render the mark only, no wordmark text */
  markOnly?: boolean;
  className?: string;
}

/* ── Size map ────────────────────────────────────────────────── */

const SIZE: Record<
  "xs" | "sm" | "md" | "lg",
  { markH: number; analyticsText: string; allianceText: string; gap: string }
> = {
  xs: { markH: 18, analyticsText: "text-[9px]",  allianceText: "text-[7.5px]", gap: "gap-1.5" },
  sm: { markH: 22, analyticsText: "text-[10px]", allianceText: "text-[8.5px]", gap: "gap-2"   },
  md: { markH: 28, analyticsText: "text-[13px]", allianceText: "text-[10.5px]", gap: "gap-2.5" },
  lg: { markH: 38, analyticsText: "text-[17px]", allianceText: "text-[13px]",  gap: "gap-3"   },
};

/* ── Mark SVG ────────────────────────────────────────────────── */
/*
 * Two overlapping upward triangles forming a dual-peak "AA" ridge.
 *
 * viewBox 0 0 36 24 — landscape aspect ~3:2
 *
 * Left peak  (teal, 45% opacity): vertices (0,22) (13,2) (26,22)
 * Right peak (teal, 100%):        vertices (10,22) (23,2) (36,22)
 *
 * The overlap region forms a valley triangle pointing upward at (18, ~10),
 * which is painted in solid teal by the right peak layer.
 */

function Mark({ height }: { height: number }) {
  const width = Math.round(height * (36 / 24));
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 36 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* Left peak — semi-transparent to create depth */}
      <polygon points="0,22 13,2 26,22" fill="#818cf8" opacity="0.45" />
      {/* Right peak — full teal */}
      <polygon points="10,22 23,2 36,22" fill="#818cf8" />
    </svg>
  );
}

/* ── Main component ──────────────────────────────────────────── */

export default function Logo({
  size = "md",
  variant = "dark",
  markOnly = false,
  className = "",
}: LogoProps) {
  const s = SIZE[size];
  const wordmarkColor = variant === "dark" ? "text-white" : "text-[#1e1d2e]";

  if (markOnly) {
    return (
      <span className={className} aria-label="Analytics Alliance">
        <Mark height={s.markH} />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center ${s.gap} ${className}`}
      aria-label="Analytics Alliance"
    >
      <Mark height={s.markH} />
      <span className="flex flex-col leading-none select-none">
        <span
          className={`font-semibold tracking-[0.13em] uppercase font-sans ${s.analyticsText} ${wordmarkColor}`}
        >
          Analytics
        </span>
        <span
          className={`font-light tracking-[0.18em] uppercase font-sans ${s.allianceText} text-teal`}
        >
          Alliance
        </span>
      </span>
    </span>
  );
}
