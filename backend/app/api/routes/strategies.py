from fastapi import APIRouter

from app.core.strategies.registry import default_registry
from app.core.schemas.strategy import StrategiesResponse, StrategyInfo

router = APIRouter()


@router.get("", response_model=StrategiesResponse)
def list_strategies() -> StrategiesResponse:
    """List all available trading strategies."""
    strategies = [StrategyInfo(**s) for s in default_registry.list_all()]
    return StrategiesResponse(strategies=strategies)
