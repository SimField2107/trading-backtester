export interface OHLCBar {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface OHLCResponse {
  symbol: string;
  interval: string;
  bars: OHLCBar[];
}

export interface Strategy {
  id: string;
  name: string;
  description: string;
  params_schema: {
    properties?: Record<string, ParamSchema>;
    [key: string]: unknown;
  };
}

export interface ParamSchema {
  type: "integer" | "number" | "string";
  title: string;
  default?: number | string;
  minimum?: number;
  maximum?: number;
  [key: string]: unknown;
}

export interface BacktestRequest {
  symbol: string;
  start: string;
  end: string;
  strategy_id: string;
  params: Record<string, number | string>;
  initial_capital?: number;
  commission?: number;
  slippage?: number;
}

export interface Trade {
  entry_date: string;
  exit_date: string;
  entry_price: number;
  exit_price: number;
  shares: number;
  pnl: number;
  return_pct: number;
  side: "long" | "short";
}

export interface MetricsBundle {
  total_return: number;
  cagr: number;
  annual_volatility: number;
  sharpe_ratio: number;
  sortino_ratio: number;
  calmar_ratio: number;
  max_drawdown: number;
  win_rate: number;
  profit_factor: number;
  num_trades: number;
  exposure: number;
}

export interface EquityPoint {
  time: string;
  equity: number;
}

export interface DrawdownPoint {
  time: string;
  drawdown: number;
}

export interface MonthlyReturn {
  year: number;
  month: number;
  return: number;
}

export interface BacktestResult {
  symbol: string;
  strategy: string;
  metrics: MetricsBundle;
  benchmark_metrics: MetricsBundle;
  equity_curve: EquityPoint[];
  benchmark_curve: EquityPoint[];
  drawdown_curve: DrawdownPoint[];
  trades: Trade[];
  monthly_returns: MonthlyReturn[];
}
