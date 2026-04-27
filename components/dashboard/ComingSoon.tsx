import { Construction } from "lucide-react";

export default function ComingSoon({ module }: { module: string }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 min-h-[60vh] px-4 text-center space-y-4">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-teal/10 text-teal">
        <Construction size={24} />
      </div>
      <h1 className="text-2xl font-bold text-text-dark font-sans">{module}</h1>
      <p className="text-slate-500 font-mono text-sm">
        Coming soon — this module is under construction.
      </p>
      <p className="text-slate-600 text-xs font-sans max-w-xs">
        Check back after the next build. All fixed income and equity tools will
        be wired up in subsequent prompts.
      </p>
    </div>
  );
}
