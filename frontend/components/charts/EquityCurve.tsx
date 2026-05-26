"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { colors, chartColors } from "@/lib/theme/tokens";
import { formatCurrency } from "@/lib/format/num";
import type { EquityPoint } from "@/lib/api/types";

interface EquityCurveProps {
  data: EquityPoint[];
  benchmarkData: EquityPoint[];
  height?: number;
}

export function EquityCurve({
  data,
  benchmarkData,
  height = 200,
}: EquityCurveProps) {
  const combined = data.map((point, i) => ({
    time: point.time,
    strategy: point.equity,
    benchmark: benchmarkData[i]?.equity ?? null,
  }));

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={combined}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="strategyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={chartColors.strategy}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={chartColors.strategy}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={colors.chartGrid}
            vertical={false}
          />
          <XAxis
            dataKey="time"
            axisLine={false}
            tickLine={false}
            tick={{ fill: colors.textMuted, fontSize: 10 }}
            tickFormatter={(v) => v.slice(0, 7)}
            minTickGap={50}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: colors.textMuted, fontSize: 10 }}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            width={60}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: colors.panel,
              border: `1px solid ${colors.border}`,
              borderRadius: "0.375rem",
              fontFamily: "JetBrains Mono, monospace",
              fontSize: "12px",
            }}
            labelStyle={{ color: colors.textMuted }}
            formatter={(value) => [formatCurrency(value as number), ""]}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
            formatter={(value) =>
              value === "strategy" ? "Strategy" : "Buy & Hold"
            }
          />
          <Area
            type="monotone"
            dataKey="benchmark"
            stroke={chartColors.benchmark}
            strokeWidth={1}
            fill="none"
            dot={false}
            name="benchmark"
          />
          <Area
            type="monotone"
            dataKey="strategy"
            stroke={chartColors.strategy}
            strokeWidth={2}
            fill="url(#strategyGradient)"
            dot={false}
            name="strategy"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
