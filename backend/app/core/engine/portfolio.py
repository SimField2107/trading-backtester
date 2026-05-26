from dataclasses import dataclass, field
from datetime import datetime

import numpy as np
import pandas as pd

from app.core.engine.execution import ExecutionModel


@dataclass
class Trade:
    """Represents a completed trade."""

    entry_date: str
    exit_date: str
    entry_price: float
    exit_price: float
    shares: float
    pnl: float
    return_pct: float
    side: str = "long"

    def to_dict(self) -> dict:
        return {
            "entry_date": self.entry_date,
            "exit_date": self.exit_date,
            "entry_price": round(self.entry_price, 4),
            "exit_price": round(self.exit_price, 4),
            "shares": round(self.shares, 4),
            "pnl": round(self.pnl, 2),
            "return_pct": round(self.return_pct, 4),
            "side": self.side,
        }


@dataclass
class Portfolio:
    """Tracks portfolio state and generates equity curve."""

    initial_capital: float
    execution: ExecutionModel = field(default_factory=ExecutionModel)

    def simulate(
        self,
        df: pd.DataFrame,
        signals: pd.Series,
    ) -> tuple[pd.Series, pd.Series, list[Trade]]:
        """
        Simulate portfolio from signals.

        Args:
            df: OHLCV DataFrame
            signals: Target position series (1, 0, -1)

        Returns:
            Tuple of (equity_curve, positions, trades)
        """
        close = df["close"].values
        dates = df.index
        n = len(close)

        equity = np.zeros(n)
        equity[0] = self.initial_capital
        positions = np.zeros(n)
        shares = 0.0
        cash = self.initial_capital
        trades: list[Trade] = []

        in_trade = False
        entry_date = None
        entry_price = 0.0
        entry_shares = 0.0

        for i in range(1, n):
            target_pos = signals.iloc[i - 1]  # Use previous day's signal
            current_pos = 1 if shares > 0 else (-1 if shares < 0 else 0)

            price = close[i]

            if target_pos != current_pos:
                if current_pos != 0:
                    exit_price = self.execution.apply_costs(price, "sell")
                    cash += shares * exit_price
                    if in_trade:
                        pnl = (exit_price - entry_price) * entry_shares
                        ret_pct = (exit_price / entry_price) - 1
                        trades.append(
                            Trade(
                                entry_date=_format_date(entry_date),
                                exit_date=_format_date(dates[i]),
                                entry_price=entry_price,
                                exit_price=exit_price,
                                shares=entry_shares,
                                pnl=pnl,
                                return_pct=ret_pct,
                                side="long" if entry_shares > 0 else "short",
                            )
                        )
                    shares = 0.0
                    in_trade = False

                if target_pos != 0:
                    entry_price = self.execution.apply_costs(price, "buy")
                    shares = cash / entry_price * target_pos
                    cash = 0.0
                    entry_date = dates[i]
                    entry_shares = abs(shares)
                    in_trade = True

            positions[i] = shares
            portfolio_value = cash + shares * close[i]
            equity[i] = portfolio_value

        equity_series = pd.Series(equity, index=dates)
        positions_series = pd.Series(positions, index=dates)

        return equity_series, positions_series, trades


def _format_date(dt) -> str:
    """Format datetime to ISO date string."""
    if isinstance(dt, str):
        return dt
    if hasattr(dt, "strftime"):
        return dt.strftime("%Y-%m-%d")
    return str(dt)
