"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { colors, chartColors } from "@/lib/theme/tokens";
import { formatPercent } from "@/lib/format/num";
import type { DrawdownPoint } from "@/lib/api/types";

interface DrawdownChartProps {
  data: DrawdownPoint[];
  height?: number;
}

export function DrawdownChart({ data, height = 150 }: DrawdownChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={chartColors.drawdown}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={chartColors.drawdown}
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
            tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
            width={50}
            domain={["auto", 0]}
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
            formatter={(value) => [formatPercent(value as number), "Drawdown"]}
          />
          <Area
            type="monotone"
            dataKey="drawdown"
            stroke={chartColors.drawdown}
            strokeWidth={1}
            fill="url(#drawdownGradient)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
