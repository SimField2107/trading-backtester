from datetime import date

from pydantic import BaseModel, Field


class OHLCBar(BaseModel):
    time: str = Field(description="Date in YYYY-MM-DD format")
    open: float
    high: float
    low: float
    close: float
    volume: int


class OHLCRequest(BaseModel):
    symbol: str = Field(description="Ticker symbol", examples=["SPY", "AAPL"])
    start: date = Field(description="Start date")
    end: date = Field(description="End date")
    interval: str = Field(default="1d", description="Data interval")


class OHLCResponse(BaseModel):
    symbol: str
    interval: str
    bars: list[OHLCBar]
