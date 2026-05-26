# Trading Backtester

A professional-grade trading strategy backtesting platform with a FastAPI backend and Next.js dashboard. Built as a portfolio centerpiece demonstrating full-stack engineering skills.

## Features

- **Data Ingestion**: Fetch historical OHLCV data via yfinance with SQLite caching
- **Vectorized Backtesting Engine**: Fast signal processing with commission/slippage modeling
- **Multiple Strategies**: SMA Crossover, RSI Mean Reversion, Bollinger Bands
- **Institutional Metrics**: Sharpe, Sortino, Calmar, CAGR, Max Drawdown, Win Rate, Profit Factor
- **Bloomberg-Inspired UI**: TradingView candlestick charts, equity curves, drawdown visualization
- **Schema-Driven Forms**: Strategy parameters auto-generate from backend definitions
- **Docker Ready**: Production-ready containerization

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│   Next.js App   │────▶│   FastAPI API   │
│   (Dashboard)   │     │   (Backend)     │
└────────┬────────┘     └────────┬────────┘
         │                       │
         │ TanStack Query        │ Vectorized
         │                       │ NumPy/Pandas
         ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│ lightweight-    │     │  SQLite Cache   │
│ charts/Recharts │     │  + yfinance     │
└─────────────────┘     └─────────────────┘
```

## Tech Stack

**Backend**
- Python 3.12+ with FastAPI
- Pandas/NumPy for vectorized calculations
- yfinance for market data
- Pydantic v2 for validation

**Frontend**
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- TradingView lightweight-charts
- Recharts
- TanStack Query

## Quick Start

### Prerequisites

- Python 3.12+
- Node.js 20+
- [uv](https://github.com/astral-sh/uv) (Python package manager)

### Installation

```bash
make install
```

### Development

Run both backend and frontend:

```bash
make dev
```

Or run them separately:

```bash
# Terminal 1: Backend (http://localhost:8000)
make dev-backend

# Terminal 2: Frontend (http://localhost:3000)
make dev-frontend
```

### Docker

Build and run with Docker Compose:

```bash
docker-compose up --build
```

Access:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Project Structure

```
trading-backtester/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/         # API endpoints
│   │   ├── core/
│   │   │   ├── data/           # Data providers + cache
│   │   │   ├── engine/         # Backtester, metrics, portfolio
│   │   │   ├── schemas/        # Pydantic models
│   │   │   └── strategies/     # Trading strategies
│   │   ├── config.py
│   │   └── main.py
│   ├── tests/
│   ├── Dockerfile
│   └── pyproject.toml
├── frontend/                   # Next.js frontend
│   ├── app/
│   │   └── backtest/           # Main dashboard page
│   ├── components/
│   │   ├── charts/             # Price, equity, drawdown charts
│   │   ├── controls/           # Sidebar, params panel
│   │   ├── layout/             # Shell, topbar
│   │   └── metrics/            # Metrics grid, trade table
│   ├── lib/
│   │   ├── api/                # API client + types
│   │   ├── hooks/              # TanStack Query hooks
│   │   └── theme/              # Design tokens
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── Makefile
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/market/ohlc` | Fetch OHLCV data |
| GET | `/strategies` | List available strategies |
| POST | `/backtest` | Run a backtest |
| POST | `/backtest/export/trades` | Export trades as CSV |

## Strategies

### SMA Crossover
Goes long when fast SMA crosses above slow SMA. Classic trend-following strategy.
- **fast_period**: Fast moving average period (default: 50)
- **slow_period**: Slow moving average period (default: 200)

### RSI Mean Reversion
Buys when RSI indicates oversold, sells when overbought.
- **period**: RSI lookback period (default: 14)
- **oversold**: Buy threshold (default: 30)
- **overbought**: Sell threshold (default: 70)

### Bollinger Bands
Mean reversion strategy using Bollinger Bands.
- **period**: Moving average period (default: 20)
- **std_dev**: Standard deviation multiplier (default: 2.0)

## Metrics

| Metric | Description |
|--------|-------------|
| Total Return | Cumulative return over the period |
| CAGR | Compound Annual Growth Rate |
| Sharpe Ratio | Risk-adjusted return (rf=0) |
| Sortino Ratio | Downside risk-adjusted return |
| Calmar Ratio | CAGR / Max Drawdown |
| Max Drawdown | Largest peak-to-trough decline |
| Win Rate | Percentage of winning trades |
| Profit Factor | Gross profit / Gross loss |
| Exposure | Percentage of time in market |

## Design Principles

The UI follows Bloomberg/TradingView aesthetics:

- **Dark theme**: Background `#0b0e13`, panels `#11161d`
- **Typography**: Inter for UI, JetBrains Mono with tabular numerals for data
- **Colors**: Cyan `#22d3ee` accent, green `#22c55e` gain, red `#ef4444` loss
- **No AI fingerprint**: No purple gradients, glassmorphism, or emojis

## Development

### Generate API Types

After modifying backend schemas:

```bash
make typegen
```

### Run Tests

```bash
make test
```

### Lint and Format

```bash
make lint
```

## Deployment

### Vercel (Frontend)

1. Connect your repo to Vercel
2. Set `NEXT_PUBLIC_API_URL` to your backend URL
3. Deploy

### Fly.io (Backend)

```bash
cd backend
fly launch
fly deploy
```

## Future Enhancements

- [ ] Parameter grid-search optimization with heatmap visualization
- [ ] Walk-forward analysis
- [ ] Multiple position sizing models (fixed fractional, Kelly)
- [ ] Short selling strategies
- [ ] Multi-asset portfolios

## License

MIT
