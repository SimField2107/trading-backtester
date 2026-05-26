"use client";

import { MetricCard } from "./MetricCard";
import type { MetricsBundle } from "@/lib/api/types";

interface MetricsGridProps {
  metrics: MetricsBundle;
  benchmark: MetricsBundle;
}

export function MetricsGrid({ metrics, benchmark }: MetricsGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 p-4 bg-panel border border-border rounded-lg">
      <MetricCard
        label="Total Return"
        value={metrics.total_return}
        benchmarkValue={benchmark.total_return}
        format="percent"
      />
      <MetricCard
        label="CAGR"
        value={metrics.cagr}
        benchmarkValue={benchmark.cagr}
        format="percent"
      />
      <MetricCard
        label="Sharpe (rf=0)"
        value={metrics.sharpe_ratio}
        benchmarkValue={benchmark.sharpe_ratio}
        format="decimal"
      />
      <MetricCard
        label="Sortino"
        value={metrics.sortino_ratio}
        benchmarkValue={benchmark.sortino_ratio}
        format="decimal"
      />
      <MetricCard
        label="Max Drawdown"
        value={metrics.max_drawdown}
        benchmarkValue={benchmark.max_drawdown}
        format="percent"
        higherIsBetter={false}
      />
      <MetricCard
        label="Calmar"
        value={metrics.calmar_ratio}
        benchmarkValue={benchmark.calmar_ratio}
        format="decimal"
      />
      <MetricCard
        label="Win Rate"
        value={metrics.win_rate}
        format="percent"
      />
      <MetricCard
        label="Profit Factor"
        value={metrics.profit_factor}
        format="decimal"
      />
      <MetricCard
        label="Trades"
        value={metrics.num_trades}
        format="integer"
      />
      <MetricCard
        label="Ann. Volatility"
        value={metrics.annual_volatility}
        benchmarkValue={benchmark.annual_volatility}
        format="percent"
        higherIsBetter={false}
      />
      <MetricCard
        label="Exposure"
        value={metrics.exposure}
        format="percent"
      />
    </div>
  );
}
