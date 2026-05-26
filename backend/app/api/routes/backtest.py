import csv
import io
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse

from app.api.deps import get_data_provider
from app.core.data.yfinance_provider import YFinanceProvider
from app.core.strategies.registry import default_registry
from app.core.engine.backtester import Backtester
from app.core.schemas.backtest import BacktestRequest, BacktestResponse

router = APIRouter()


@router.post("", response_model=BacktestResponse)
def run_backtest(
    request: BacktestRequest,
    provider: YFinanceProvider = Depends(get_data_provider),
) -> BacktestResponse:
    """Run a backtest with the specified strategy and parameters."""
    strategy = default_registry.get(request.strategy_id)
    if strategy is None:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown strategy: {request.strategy_id}",
        )

    try:
        params = strategy.params_schema(**request.params)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid strategy parameters: {e}",
        )

    try:
        start_date = datetime.strptime(request.start, "%Y-%m-%d").date()
        end_date = datetime.strptime(request.end, "%Y-%m-%d").date()
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid date format: {e}",
        )

    try:
        df = provider.get_ohlcv(request.symbol, start_date, end_date)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to fetch market data: {e}",
        )

    if df.empty:
        raise HTTPException(
            status_code=404,
            detail=f"No data found for {request.symbol}",
        )

    backtester = Backtester(
        initial_capital=request.initial_capital,
        commission_pct=request.commission,
        slippage_pct=request.slippage,
    )

    result = backtester.run(
        df=df,
        strategy=strategy,
        params=params,
        symbol=request.symbol.upper(),
    )

    return BacktestResponse(**result.to_dict())


@router.post("/export/trades")
def export_trades_csv(
    request: BacktestRequest,
    provider: YFinanceProvider = Depends(get_data_provider),
) -> StreamingResponse:
    """Export backtest trades as CSV."""
    strategy = default_registry.get(request.strategy_id)
    if strategy is None:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown strategy: {request.strategy_id}",
        )

    try:
        params = strategy.params_schema(**request.params)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid strategy parameters: {e}",
        )

    try:
        start_date = datetime.strptime(request.start, "%Y-%m-%d").date()
        end_date = datetime.strptime(request.end, "%Y-%m-%d").date()
    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid date format: {e}",
        )

    try:
        df = provider.get_ohlcv(request.symbol, start_date, end_date)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Failed to fetch market data: {e}",
        )

    if df.empty:
        raise HTTPException(
            status_code=404,
            detail=f"No data found for {request.symbol}",
        )

    backtester = Backtester(
        initial_capital=request.initial_capital,
        commission_pct=request.commission,
        slippage_pct=request.slippage,
    )

    result = backtester.run(
        df=df,
        strategy=strategy,
        params=params,
        symbol=request.symbol.upper(),
    )

    output = io.StringIO()
    writer = csv.DictWriter(
        output,
        fieldnames=[
            "entry_date",
            "exit_date",
            "entry_price",
            "exit_price",
            "shares",
            "pnl",
            "return_pct",
            "side",
        ],
    )
    writer.writeheader()
    for trade in result.trades:
        writer.writerow(trade)

    output.seek(0)
    filename = f"{request.symbol}_{request.strategy_id}_trades.csv"

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
