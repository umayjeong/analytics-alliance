/** Compound annual growth rate */
export function cagr(start: number, end: number, years: number): number {
  return (end / start) ** (1 / years) - 1;
}

/** Sharpe ratio — assumes risk-free rate in same units as returns array */
export function sharpe(returns: number[], riskFreeRate: number): number {
  const excess = returns.map((r) => r - riskFreeRate);
  const mean = excess.reduce((a, b) => a + b, 0) / excess.length;
  const variance =
    excess.reduce((sum, r) => sum + (r - mean) ** 2, 0) / excess.length;
  return mean / Math.sqrt(variance);
}

/** Format a number as a percentage string */
export function fmtPct(value: number, decimals = 2): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

/** Format a number as USD */
export function fmtUSD(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}
