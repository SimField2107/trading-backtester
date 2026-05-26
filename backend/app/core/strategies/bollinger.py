import pandas as pd
from pydantic import BaseModel, Field

from app.core.strategies.base import Strategy


class BollingerParams(BaseModel):
    """Parameters for Bollinger Bands strategy."""

    period: int = Field(
        default=20,
        ge=5,
        le=100,
        description="Lookback period for moving average",
    )
    std_dev: float = Field(
        default=2.0,
        ge=0.5,
        le=4.0,
        description="Number of standard deviations for bands",
    )


class BollingerStrategy(Strategy):
    """
    Bollinger Bands Mean Reversion strategy.

    Goes long when price touches the lower band,
    exits when price touches the upper band.
    """

    name = "bollinger"
    description = "Bollinger Bands - Buy at lower band, sell at upper band"

    @property
    def params_schema(self) -> type[BaseModel]:
        return BollingerParams

    def generate_signals(self, df: pd.DataFrame, params: BollingerParams) -> pd.Series:
        close = df["close"]

        sma = close.rolling(window=params.period).mean()
        std = close.rolling(window=params.period).std()

        upper_band = sma + (std * params.std_dev)
        lower_band = sma - (std * params.std_dev)

        signal = pd.Series(0, index=df.index)

        in_position = False
        for i in range(len(close)):
            if pd.isna(lower_band.iloc[i]) or pd.isna(upper_band.iloc[i]):
                continue

            price = close.iloc[i]

            if not in_position and price <= lower_band.iloc[i]:
                in_position = True
            elif in_position and price >= upper_band.iloc[i]:
                in_position = False

            signal.iloc[i] = 1 if in_position else 0

        return signal
