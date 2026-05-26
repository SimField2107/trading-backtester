from abc import ABC, abstractmethod
from typing import Any

import pandas as pd
from pydantic import BaseModel


class Strategy(ABC):
    """Abstract base class for trading strategies."""

    name: str
    description: str

    @property
    @abstractmethod
    def params_schema(self) -> type[BaseModel]:
        """Return the Pydantic model class for strategy parameters."""
        ...

    @abstractmethod
    def generate_signals(self, df: pd.DataFrame, params: BaseModel) -> pd.Series:
        """
        Generate trading signals from OHLCV data.

        Args:
            df: DataFrame with columns: open, high, low, close, volume
            params: Strategy parameters

        Returns:
            Series with target position: 1 (long), 0 (flat), -1 (short)
            Index should match the input DataFrame
        """
        ...

    def get_params_json_schema(self) -> dict[str, Any]:
        """Return JSON schema for the strategy parameters."""
        return self.params_schema.model_json_schema()
