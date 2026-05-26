import numpy as np
import pandas as pd

TRADING_DAYS_PER_YEAR = 252


def total_return(equity_curve: pd.Series) -> float:
    """Calculate total return as a decimal."""
    if len(equity_curve) < 2:
        return 0.0
    return (equity_curve.iloc[-1] / equity_curve.iloc[0]) - 1


def cagr(equity_curve: pd.Series) -> float:
    """Calculate Compound Annual Growth Rate."""
    if len(equity_curve) < 2:
        return 0.0

    total_ret = total_return(equity_curve)
    years = len(equity_curve) / TRADING_DAYS_PER_YEAR

    if years <= 0 or total_ret <= -1:
        return 0.0

    return (1 + total_ret) ** (1 / years) - 1


def annual_volatility(returns: pd.Series) -> float:
    """Calculate annualized volatility."""
    if len(returns) < 2:
        return 0.0
    return returns.std() * np.sqrt(TRADING_DAYS_PER_YEAR)


def sharpe_ratio(returns: pd.Series, risk_free_rate: float = 0.0) -> float:
    """
    Calculate Sharpe Ratio.

    Uses daily returns and annualizes the result.
    """
    if len(returns) < 2:
        return 0.0

    excess_returns = returns - (risk_free_rate / TRADING_DAYS_PER_YEAR)
    ann_return = excess_returns.mean() * TRADING_DAYS_PER_YEAR
    ann_vol = annual_volatility(returns)

    if ann_vol == 0:
        return 0.0

    return ann_return / ann_vol


def sortino_ratio(returns: pd.Series, risk_free_rate: float = 0.0) -> float:
    """
    Calculate Sortino Ratio.

    Uses downside deviation instead of standard deviation.
    """
    if len(returns) < 2:
        return 0.0

    excess_returns = returns - (risk_free_rate / TRADING_DAYS_PER_YEAR)
    downside_returns = excess_returns[excess_returns < 0]

    if len(downside_returns) == 0:
        return 99.99 if excess_returns.mean() > 0 else 0.0

    downside_std = downside_returns.std() * np.sqrt(TRADING_DAYS_PER_YEAR)

    if downside_std == 0:
        return 0.0

    ann_return = excess_returns.mean() * TRADING_DAYS_PER_YEAR
    return min(ann_return / downside_std, 99.99)


def max_drawdown(equity_curve: pd.Series) -> float:
    """Calculate maximum drawdown as a positive decimal."""
    if len(equity_curve) < 2:
        return 0.0

    running_max = equity_curve.cummax()
    drawdown = (equity_curve - running_max) / running_max
    return abs(drawdown.min())


def calmar_ratio(equity_curve: pd.Series) -> float:
    """Calculate Calmar Ratio (CAGR / Max Drawdown)."""
    mdd = max_drawdown(equity_curve)
    if mdd == 0:
        return 0.0

    return cagr(equity_curve) / mdd


def drawdown_series(equity_curve: pd.Series) -> pd.Series:
    """Calculate drawdown series."""
    running_max = equity_curve.cummax()
    return (equity_curve - running_max) / running_max


def win_rate(trades: list[dict]) -> float:
    """Calculate percentage of winning trades."""
    if not trades:
        return 0.0

    winners = sum(1 for t in trades if t["pnl"] > 0)
    return winners / len(trades)


def profit_factor(trades: list[dict]) -> float:
    """Calculate ratio of gross profits to gross losses."""
    if not trades:
        return 0.0

    gross_profit = sum(t["pnl"] for t in trades if t["pnl"] > 0)
    gross_loss = abs(sum(t["pnl"] for t in trades if t["pnl"] < 0))

    if gross_loss == 0:
        return 99.99 if gross_profit > 0 else 0.0

    return min(gross_profit / gross_loss, 99.99)


def exposure(positions: pd.Series) -> float:
    """Calculate time in market as a decimal."""
    if len(positions) == 0:
        return 0.0
    return (positions != 0).sum() / len(positions)


def calculate_monthly_returns(equity_curve: pd.Series) -> list[dict]:
    """Calculate monthly returns from equity curve."""
    if len(equity_curve) < 2:
        return []

    monthly_equity = equity_curve.resample("ME").last()
    monthly_returns = monthly_equity.pct_change().dropna()

    return [
        {
            "year": idx.year,
            "month": idx.month,
            "return": float(ret),
        }
        for idx, ret in monthly_returns.items()
    ]
