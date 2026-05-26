from dataclasses import dataclass
from typing import Any

import pandas as pd
from pydantic import BaseModel

from app.core.strategies.base import Strategy
from app.core.strategies.buy_and_hold import BuyAndHoldStrategy, BuyAndHoldParams
from app.core.engine.execution import ExecutionModel
from app.core.engine.portfolio import Portfolio, Trade
from app.core.engine import metrics


@dataclass
class BacktestResult:
    """Complete results from a backtest run."""

    symbol: str
    strategy_name: str
    metrics: dict[str, float]
    benchmark_metrics: dict[str, float]
    equity_curve: list[dict[str, Any]]
    benchmark_curve: list[dict[str, Any]]
    drawdown_curve: list[dict[str, Any]]
    trades: list[dict[str, Any]]
    monthly_returns: list[dict[str, Any]]

    def to_dict(self) -> dict[str, Any]:
        return {
            "symbol": self.symbol,
            "strategy": self.strategy_name,
            "metrics": self.metrics,
            "benchmark_metrics": self.benchmark_metrics,
            "equity_curve": self.equity_curve,
            "benchmark_curve": self.benchmark_curve,
            "drawdown_curve": self.drawdown_curve,
            "trades": self.trades,
            "monthly_returns": self.monthly_returns,
        }


class Backtester:
    """Main backtesting engine."""

    def __init__(
        self,
        initial_capital: float = 100_000,
        commission_pct: float = 0.001,
        slippage_pct: float = 0.0005,
    ):
        self.initial_capital = initial_capital
        self.execution = ExecutionModel(
            commission_pct=commission_pct,
            slippage_pct=slippage_pct,
        )

    def run(
        self,
        df: pd.DataFrame,
        strategy: Strategy,
        params: BaseModel,
        symbol: str = "UNKNOWN",
    ) -> BacktestResult:
        """
        Run a backtest.

        Args:
            df: OHLCV DataFrame
            strategy: Strategy instance
            params: Strategy parameters
            symbol: Ticker symbol

        Returns:
            BacktestResult with all metrics and curves
        """
        signals = strategy.generate_signals(df, params)

        portfolio = Portfolio(
            initial_capital=self.initial_capital,
            execution=self.execution,
        )

        equity_curve, positions, trades = portfolio.simulate(df, signals)

        benchmark_strategy = BuyAndHoldStrategy()
        benchmark_params = BuyAndHoldParams()
        benchmark_signals = benchmark_strategy.generate_signals(df, benchmark_params)

        benchmark_portfolio = Portfolio(
            initial_capital=self.initial_capital,
            execution=self.execution,
        )
        benchmark_equity, _, _ = benchmark_portfolio.simulate(df, benchmark_signals)

        strategy_metrics = self._calculate_metrics(equity_curve, positions, trades)
        bench_metrics = self._calculate_metrics(
            benchmark_equity,
            pd.Series(1, index=df.index),
            [],
        )

        drawdown = metrics.drawdown_series(equity_curve)

        equity_data = self._downsample_curve(equity_curve, "equity")
        benchmark_data = self._downsample_curve(benchmark_equity, "equity")
        drawdown_data = self._downsample_curve(drawdown, "drawdown")
        monthly = metrics.calculate_monthly_returns(equity_curve)

        return BacktestResult(
            symbol=symbol,
            strategy_name=strategy.name,
            metrics=strategy_metrics,
            benchmark_metrics=bench_metrics,
            equity_curve=equity_data,
            benchmark_curve=benchmark_data,
            drawdown_curve=drawdown_data,
            trades=[t.to_dict() for t in trades],
            monthly_returns=monthly,
        )

    def _calculate_metrics(
        self,
        equity_curve: pd.Series,
        positions: pd.Series,
        trades: list[Trade],
    ) -> dict[str, float]:
        """Calculate all performance metrics."""
        returns = equity_curve.pct_change().dropna()
        trade_dicts = [t.to_dict() if isinstance(t, Trade) else t for t in trades]

        return {
            "total_return": round(metrics.total_return(equity_curve), 4),
            "cagr": round(metrics.cagr(equity_curve), 4),
            "annual_volatility": round(metrics.annual_volatility(returns), 4),
            "sharpe_ratio": round(metrics.sharpe_ratio(returns), 2),
            "sortino_ratio": round(metrics.sortino_ratio(returns), 2),
            "calmar_ratio": round(metrics.calmar_ratio(equity_curve), 2),
            "max_drawdown": round(metrics.max_drawdown(equity_curve), 4),
            "win_rate": round(metrics.win_rate(trade_dicts), 4),
            "profit_factor": round(metrics.profit_factor(trade_dicts), 2),
            "num_trades": len(trade_dicts),
            "exposure": round(metrics.exposure(positions), 4),
        }

    def _downsample_curve(
        self,
        series: pd.Series,
        value_key: str,
        max_points: int = 2000,
    ) -> list[dict[str, Any]]:
        """Downsample a series if it has too many points."""
        if len(series) > max_points:
            step = len(series) // max_points
            series = series.iloc[::step]

        return [
            {
                "time": idx.strftime("%Y-%m-%d")
                if hasattr(idx, "strftime")
                else str(idx),
                value_key: round(float(val), 2),
            }
            for idx, val in series.items()
        ]
