"use client";

import { cn } from "@/lib/utils";
import { formatPercent, formatDecimal, formatRatio } from "@/lib/format/num";

interface MetricCardProps {
  label: string;
  value: number;
  benchmarkValue?: number;
  format?: "percent" | "decimal" | "ratio" | "integer";
  higherIsBetter?: boolean;
}

export function MetricCard({
  label,
  value,
  benchmarkValue,
  format = "decimal",
  higherIsBetter = true,
}: MetricCardProps) {
  const formatValue = (v: number) => {
    switch (format) {
      case "percent":
        return formatPercent(v);
      case "ratio":
        return formatRatio(v);
      case "integer":
        return v.toString();
      default:
        return formatDecimal(v);
    }
  };

  const delta = benchmarkValue !== undefined ? value - benchmarkValue : null;
  const isPositive = delta !== null && delta > 0;
  const showDelta = delta !== null && Math.abs(delta) > 0.0001;

  const deltaColor =
    showDelta && ((isPositive && higherIsBetter) || (!isPositive && !higherIsBetter))
      ? "text-gain"
      : showDelta
        ? "text-loss"
        : "text-muted-foreground";

  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground uppercase tracking-wider">
        {label}
      </p>
      <div className="flex items-baseline gap-2">
        <span className="text-lg font-mono font-tabular text-foreground">
          {formatValue(value)}
        </span>
        {showDelta && (
          <span className={cn("text-xs font-mono font-tabular", deltaColor)}>
            {isPositive ? "+" : ""}
            {format === "percent"
              ? formatPercent(delta)
              : formatDecimal(delta)}
          </span>
        )}
      </div>
    </div>
  );
}
