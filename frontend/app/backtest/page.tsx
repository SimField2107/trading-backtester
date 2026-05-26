"use client";

import { useState, useEffect, useCallback } from "react";
import { Shell } from "@/components/layout/Shell";
import { TopBar } from "@/components/layout/TopBar";
import { Sidebar } from "@/components/controls/Sidebar";
import { PriceChart } from "@/components/charts/PriceChart";
import { EquityCurve } from "@/components/charts/EquityCurve";
import { DrawdownChart } from "@/components/charts/DrawdownChart";
import { MonthlyHeatmap } from "@/components/charts/MonthlyHeatmap";
import { MetricsGrid } from "@/components/metrics/MetricsGrid";
import { TradeTable } from "@/components/metrics/TradeTable";
import { useMarketData } from "@/lib/hooks/useMarketData";
import { useStrategies } from "@/lib/hooks/useStrategies";
import { useBacktest } from "@/lib/hooks/useBacktest";
import { Loader2 } from "lucide-react";
import type { BacktestResult } from "@/lib/api/types";

function getDefaultDates() {
  const end = new Date();
  const start = new Date();
  start.setFullYear(start.getFullYear() - 5);
  return {
    start: start.toISOString().split("T")[0],
    end: end.toISOString().split("T")[0],
  };
}

export default function BacktestPage() {
  const defaultDates = getDefaultDates();

  const [symbol, setSymbol] = useState("SPY");
  const [startDate, setStartDate] = useState(defaultDates.start);
  const [endDate, setEndDate] = useState(defaultDates.end);
  const [strategyId, setStrategyId] = useState("sma_crossover");
  const [params, setParams] = useState<Record<string, number | string>>({
    fast_period: 50,
    slow_period: 200,
  });
  const [initialCapital, setInitialCapital] = useState(100000);
  const [commission, setCommission] = useState(0.001);
  const [result, setResult] = useState<BacktestResult | null>(null);

  const { data: strategiesData } = useStrategies();
  const strategies = strategiesData?.strategies ?? [];

  const {
    data: marketData,
    isLoading: isLoadingMarket,
    error: marketError,
  } = useMarketData({
    symbol,
    start: startDate,
    end: endDate,
    enabled: symbol.length > 0,
  });

  const backtest = useBacktest();

  const handleRunBacktest = useCallback(() => {
    backtest.mutate(
      {
        symbol,
        start: startDate,
        end: endDate,
        strategy_id: strategyId,
        params,
        initial_capital: initialCapital,
        commission,
        slippage: 0.0005,
      },
      {
        onSuccess: (data) => {
          setResult(data);
        },
      }
    );
  }, [symbol, startDate, endDate, strategyId, params, initialCapital, commission, backtest]);

  useEffect(() => {
    const strategy = strategies.find((s) => s.id === strategyId);
    if (strategy) {
      const defaults: Record<string, number | string> = {};
      const properties = strategy.params_schema.properties || {};
      for (const [key, prop] of Object.entries(properties)) {
        if (prop.default !== undefined) {
          defaults[key] = prop.default;
        }
      }
      setParams(defaults);
    }
  }, [strategyId, strategies]);

  const isLoading = isLoadingMarket || backtest.isPending;

  return (
    <Shell
      sidebar={
        <Sidebar
          symbol={symbol}
          onSymbolChange={setSymbol}
          startDate={startDate}
          onStartDateChange={setStartDate}
          endDate={endDate}
          onEndDateChange={setEndDate}
          strategies={strategies}
          selectedStrategyId={strategyId}
          onStrategyChange={setStrategyId}
          params={params}
          onParamsChange={setParams}
          initialCapital={initialCapital}
          onInitialCapitalChange={setInitialCapital}
          commission={commission}
          onCommissionChange={setCommission}
        />
      }
    >
      <div className="flex flex-col h-full">
        <TopBar
          symbol={symbol}
          isLoading={backtest.isPending}
          onRun={handleRunBacktest}
        />

        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          {result && (
            <MetricsGrid
              metrics={result.metrics}
              benchmark={result.benchmark_metrics}
            />
          )}

          <div className="rounded-lg border border-border bg-panel">
            {isLoadingMarket && (
              <div className="h-[400px] flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            )}
            {marketError && (
              <div className="h-[400px] flex items-center justify-center">
                <p className="text-loss">
                  Failed to load data: {marketError.message}
                </p>
              </div>
            )}
            {marketData && !isLoadingMarket && (
              <PriceChart
                data={marketData.bars}
                trades={result?.trades}
                height={400}
              />
            )}
          </div>

          {result ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-border bg-panel p-4">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                    Equity Curve
                  </h3>
                  <EquityCurve
                    data={result.equity_curve}
                    benchmarkData={result.benchmark_curve}
                    height={200}
                  />
                </div>
                <div className="rounded-lg border border-border bg-panel p-4">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                    Drawdown
                  </h3>
                  <DrawdownChart data={result.drawdown_curve} height={200} />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-border bg-panel p-4">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                    Monthly Returns
                  </h3>
                  <MonthlyHeatmap data={result.monthly_returns} />
                </div>
                <div className="rounded-lg border border-border bg-panel p-4">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                    Trades ({result.trades.length})
                  </h3>
                  <TradeTable trades={result.trades} />
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-lg border border-border bg-panel p-4">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                  Equity Curve
                </h3>
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                  Run a backtest to see results
                </div>
              </div>
              <div className="rounded-lg border border-border bg-panel p-4">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-4">
                  Drawdown
                </h3>
                <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                  Run a backtest to see results
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
