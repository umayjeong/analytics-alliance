"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { YIELD_DATA } from "@/lib/marketData";

export default function YieldCurveChart() {
  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart data={YIELD_DATA} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
        <XAxis
          dataKey="maturity"
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={["auto", "auto"]}
          tick={{ fontSize: 10, fill: "#64748b", fontFamily: "var(--font-jetbrains-mono)" }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v.toFixed(2)}%`}
        />
        <Tooltip
          contentStyle={{
            background: "#0f172a",
            border: "1px solid #334155",
            borderRadius: "6px",
            fontSize: 11,
            fontFamily: "var(--font-jetbrains-mono)",
          }}
          labelStyle={{ color: "#94a3b8" }}
          itemStyle={{ color: "#818cf8" }}
          formatter={(v) => [`${Number(v).toFixed(2)}%`, "Yield"]}
        />
        <Line
          type="monotone"
          dataKey="yield"
          stroke="#818cf8"
          strokeWidth={2}
          dot={{ fill: "#818cf8", r: 3, strokeWidth: 0 }}
          activeDot={{ r: 5, fill: "#818cf8" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
