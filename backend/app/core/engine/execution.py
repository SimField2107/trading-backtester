from dataclasses import dataclass


@dataclass
class ExecutionModel:
    """Model for simulating execution costs."""

    commission_pct: float = 0.001  # 0.1% per trade (10 bps)
    slippage_pct: float = 0.0005  # 0.05% slippage (5 bps)

    def apply_costs(self, price: float, side: str) -> float:
        """
        Apply execution costs to a trade price.

        Args:
            price: Base execution price
            side: "buy" or "sell"

        Returns:
            Adjusted price after costs
        """
        total_cost = self.commission_pct + self.slippage_pct

        if side == "buy":
            return price * (1 + total_cost)
        else:
            return price * (1 - total_cost)
