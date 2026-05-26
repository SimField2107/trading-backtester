import pandas as pd
from pydantic import BaseModel, Field

from app.core.strategies.base import Strategy


class SmaCrossoverParams(BaseModel):
    """Parameters for SMA Crossover strategy."""

    fast_period: int = Field(
        default=50,
        ge=2,
        le=200,
        description="Fast moving average period",
    )
    slow_period: int = Field(
        default=200,
        ge=10,
        le=500,
        description="Slow moving average period",
    )


class SmaCrossoverStrategy(Strategy):
    """
    Simple Moving Average Crossover strategy.

    Goes long when the fast SMA crosses above the slow SMA,
    and exits when the fast SMA crosses below.
    """

    name = "sma_crossover"
    description = "SMA Crossover - Long when fast MA > slow MA"

    @property
    def params_schema(self) -> type[BaseModel]:
        return SmaCrossoverParams

    def generate_signals(
        self, df: pd.DataFrame, params: SmaCrossoverParams
    ) -> pd.Series:
        close = df["close"]

        fast_sma = close.rolling(window=params.fast_period).mean()
        slow_sma = close.rolling(window=params.slow_period).mean()

        signal = pd.Series(0, index=df.index)
        signal[fast_sma > slow_sma] = 1

        return signal
