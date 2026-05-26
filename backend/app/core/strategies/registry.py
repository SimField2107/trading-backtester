from typing import Any

from app.core.strategies.base import Strategy
from app.core.strategies.sma_crossover import SmaCrossoverStrategy
from app.core.strategies.buy_and_hold import BuyAndHoldStrategy
from app.core.strategies.rsi import RsiStrategy
from app.core.strategies.bollinger import BollingerStrategy


class StrategyRegistry:
    """Registry for available trading strategies."""

    def __init__(self) -> None:
        self._strategies: dict[str, Strategy] = {}

    def register(self, strategy: Strategy) -> None:
        """Register a strategy."""
        self._strategies[strategy.name] = strategy

    def get(self, name: str) -> Strategy | None:
        """Get a strategy by name."""
        return self._strategies.get(name)

    def list_all(self) -> list[dict[str, Any]]:
        """List all registered strategies with their metadata."""
        return [
            {
                "id": s.name,
                "name": s.name.replace("_", " ").title(),
                "description": s.description,
                "params_schema": s.get_params_json_schema(),
            }
            for s in self._strategies.values()
        ]


def create_default_registry() -> StrategyRegistry:
    """Create a registry with all default strategies."""
    registry = StrategyRegistry()

    registry.register(SmaCrossoverStrategy())
    registry.register(RsiStrategy())
    registry.register(BollingerStrategy())
    registry.register(BuyAndHoldStrategy())

    return registry


default_registry = create_default_registry()
