import { apiPost, apiGet } from "./client";
import type { BacktestResult, Strategy, BacktestRequest } from "./types";

export async function runBacktest(
  request: BacktestRequest
): Promise<BacktestResult> {
  return apiPost<BacktestResult>("/backtest", request);
}

export async function getStrategies(): Promise<{ strategies: Strategy[] }> {
  return apiGet<{ strategies: Strategy[] }>("/strategies");
}
