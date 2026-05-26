from typing import Any

from pydantic import BaseModel, Field


class BacktestRequest(BaseModel):
    """Request body for running a backtest."""

    symbol: str = Field(description="Ticker symbol", examples=["SPY", "AAPL"])
    start: str = Field(description="Start date (YYYY-MM-DD)")
    end: str = Field(description="End date (YYYY-MM-DD)")
    strategy_id: str = Field(description="Strategy identifier")
    params: dict[str, Any] = Field(
        default_factory=dict,
        description="Strategy parameters",
    )
    initial_capital: float = Field(
        default=100_000,
        ge=1000,
        description="Initial portfolio capital",
    )
    commission: float = Field(
        default=0.001,
        ge=0,
        le=0.1,
        description="Commission per trade (decimal)",
    )
    slippage: float = Field(
        default=0.0005,
        ge=0,
        le=0.1,
        description="Slippage per trade (decimal)",
    )


class Trade(BaseModel):
    """A completed trade."""

    entry_date: str
    exit_date: str
    entry_price: float
    exit_price: float
    shares: float
    pnl: float
    return_pct: float
    side: str


class MetricsBundle(BaseModel):
    """Performance metrics bundle."""

    total_return: float
    cagr: float
    annual_volatility: float
    sharpe_ratio: float
    sortino_ratio: float
    calmar_ratio: float
    max_drawdown: float
    win_rate: float
    profit_factor: float
    num_trades: int
    exposure: float


class EquityPoint(BaseModel):
    """Single point on the equity curve."""

    time: str
    equity: float


class DrawdownPoint(BaseModel):
    """Single point on the drawdown curve."""

    time: str
    drawdown: float


class MonthlyReturn(BaseModel):
    """Monthly return data."""

    year: int
    month: int
    return_: float = Field(alias="return")

    class Config:
        populate_by_name = True


class BacktestResponse(BaseModel):
    """Response from a backtest run."""

    symbol: str
    strategy: str
    metrics: MetricsBundle
    benchmark_metrics: MetricsBundle
    equity_curve: list[EquityPoint]
    benchmark_curve: list[EquityPoint]
    drawdown_curve: list[DrawdownPoint]
    trades: list[Trade]
    monthly_returns: list[MonthlyReturn]
