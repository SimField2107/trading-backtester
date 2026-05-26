import pandas as pd
from pydantic import BaseModel

from app.core.strategies.base import Strategy


class BuyAndHoldParams(BaseModel):
    """Parameters for Buy and Hold strategy (none required)."""

    pass


class BuyAndHoldStrategy(Strategy):
    """
    Buy and Hold benchmark strategy.

    Always maintains a long position.
    """

    name = "buy_and_hold"
    description = "Buy and Hold - Always long (benchmark)"

    @property
    def params_schema(self) -> type[BaseModel]:
        return BuyAndHoldParams

    def generate_signals(self, df: pd.DataFrame, params: BuyAndHoldParams) -> pd.Series:
        return pd.Series(1, index=df.index)
