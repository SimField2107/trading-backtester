from typing import Any

from pydantic import BaseModel


class StrategyInfo(BaseModel):
    """Information about an available strategy."""

    id: str
    name: str
    description: str
    params_schema: dict[str, Any]


class StrategiesResponse(BaseModel):
    """Response listing all available strategies."""

    strategies: list[StrategyInfo]
