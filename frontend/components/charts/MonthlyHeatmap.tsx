"use client";

import { colors } from "@/lib/theme/tokens";
import { formatPercent } from "@/lib/format/num";
import type { MonthlyReturn } from "@/lib/api/types";

interface MonthlyHeatmapProps {
  data: MonthlyReturn[];
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getColor(value: number): string {
  if (value > 0.05) return "#22c55e";
  if (value > 0.02) return "#4ade80";
  if (value > 0) return "#86efac";
  if (value > -0.02) return "#fca5a5";
  if (value > -0.05) return "#f87171";
  return "#ef4444";
}

export function MonthlyHeatmap({ data }: MonthlyHeatmapProps) {
  if (!data.length) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        No monthly returns data
      </p>
    );
  }

  const years = [...new Set(data.map((d) => d.year))].sort();
  const returnMap = new Map<string, number>();
  data.forEach((d) => {
    returnMap.set(`${d.year}-${d.month}`, d.return);
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs font-mono">
        <thead>
          <tr>
            <th className="p-1 text-left text-muted-foreground">Year</th>
            {MONTHS.map((m) => (
              <th key={m} className="p-1 text-center text-muted-foreground">
                {m}
              </th>
            ))}
            <th className="p-1 text-center text-muted-foreground">Total</th>
          </tr>
        </thead>
        <tbody>
          {years.map((year) => {
            const yearReturns = data.filter((d) => d.year === year);
            const yearTotal = yearReturns.reduce(
              (acc, d) => acc * (1 + d.return),
              1
            ) - 1;

            return (
              <tr key={year}>
                <td className="p-1 text-muted-foreground">{year}</td>
                {MONTHS.map((_, monthIdx) => {
                  const ret = returnMap.get(`${year}-${monthIdx + 1}`);
                  return (
                    <td
                      key={monthIdx}
                      className="p-1 text-center"
                      style={{
                        backgroundColor: ret !== undefined ? getColor(ret) : "transparent",
                        color: ret !== undefined ? colors.background : colors.textMuted,
                      }}
                    >
                      {ret !== undefined ? formatPercent(ret) : "-"}
                    </td>
                  );
                })}
                <td
                  className="p-1 text-center font-medium"
                  style={{
                    backgroundColor: getColor(yearTotal),
                    color: colors.background,
                  }}
                >
                  {formatPercent(yearTotal)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
