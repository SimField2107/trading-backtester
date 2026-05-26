from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query

from app.api.deps import get_data_provider
from app.core.data.yfinance_provider import YFinanceProvider
from app.core.schemas.market import OHLCBar, OHLCResponse

router = APIRouter()


@router.get("/ohlc", response_model=OHLCResponse)
def get_ohlc(
    symbol: str = Query(description="Ticker symbol", examples=["SPY", "AAPL"]),
    start: date | None = Query(default=None, description="Start date"),
    end: date | None = Query(default=None, description="End date"),
    interval: str = Query(default="1d", description="Data interval"),
    provider: YFinanceProvider = Depends(get_data_provider),
) -> OHLCResponse:
    """Fetch OHLCV data for a symbol."""
    if end is None:
        end = date.today()
    if start is None:
        start = end - timedelta(days=365 * 5)

    try:
        df = provider.get_ohlcv(symbol, start, end, interval)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to fetch data: {e}")

    if df.empty:
        raise HTTPException(status_code=404, detail=f"No data found for {symbol}")

    bars = [
        OHLCBar(
            time=idx.strftime("%Y-%m-%d"),
            open=round(row["open"], 4),
            high=round(row["high"], 4),
            low=round(row["low"], 4),
            close=round(row["close"], 4),
            volume=int(row["volume"]),
        )
        for idx, row in df.iterrows()
    ]

    return OHLCResponse(
        symbol=symbol.upper(),
        interval=interval,
        bars=bars,
    )
