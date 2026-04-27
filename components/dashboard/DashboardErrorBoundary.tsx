"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface State {
  hasError: boolean;
  message: string;
}

export default class DashboardErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message ?? "Unknown error" };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex flex-col items-center justify-center flex-1 min-h-[60vh] px-4 text-center space-y-5">
        <div className="w-14 h-14 rounded-xl bg-red-950/30 border border-red-800/40 flex items-center justify-center text-red-400">
          <AlertTriangle size={22} />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold text-text-dark font-sans">
            Something went wrong
          </h2>
          <p className="text-sm text-slate-500 font-mono max-w-xs mx-auto">
            {this.state.message || "An unexpected error occurred on this page."}
          </p>
        </div>
        <button
          onClick={() => this.setState({ hasError: false, message: "" })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-xs font-mono text-slate-300 hover:border-teal/40 hover:text-teal transition-colors"
        >
          <RefreshCw size={12} />
          Try refreshing
        </button>
        <p className="text-[10px] text-slate-700 font-mono">
          If this keeps happening, reload the page or check the browser console.
        </p>
      </div>
    );
  }
}
