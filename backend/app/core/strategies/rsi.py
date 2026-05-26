import pandas as pd
from pydantic import BaseModel, Field

from app.core.strategies.base import Strategy


class RsiParams(BaseModel):
    """Parameters for RSI Mean Reversion strategy."""

    period: int = Field(
        default=14,
        ge=2,
        le=50,
        description="RSI lookback period",
    )
    oversold: int = Field(
        default=30,
        ge=5,
        le=45,
        description="Oversold threshold (buy signal)",
    )
    overbought: int = Field(
        default=70,
        ge=55,
        le=95,
        description="Overbought threshold (sell signal)",
    )


class RsiStrategy(Strategy):
    """
    RSI Mean Reversion strategy.

    Goes long when RSI falls below the oversold level,
    exits when RSI rises above the overbought level.
    """

    name = "rsi"
    description = "RSI Mean Reversion - Buy oversold, sell overbought"

    @property
    def params_schema(self) -> type[BaseModel]:
        return RsiParams

    def generate_signals(self, df: pd.DataFrame, params: RsiParams) -> pd.Series:
        close = df["close"]

        delta = close.diff()
        gain = delta.where(delta > 0, 0).rolling(window=params.period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=params.period).mean()

        rs = gain / loss.replace(0, 1e-10)
        rsi = 100 - (100 / (1 + rs))

        signal = pd.Series(0, index=df.index)

        in_position = False
        for i in range(len(rsi)):
            if pd.isna(rsi.iloc[i]):
                continue

            if not in_position and rsi.iloc[i] < params.oversold:
                in_position = True
            elif in_position and rsi.iloc[i] > params.overbought:
                in_position = False

            signal.iloc[i] = 1 if in_position else 0

        return signal
