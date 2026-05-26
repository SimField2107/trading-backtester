from functools import lru_cache

from app.config import settings
from app.core.data.cache import OHLCVCache
from app.core.data.yfinance_provider import YFinanceProvider


@lru_cache
def get_cache() -> OHLCVCache:
    return OHLCVCache(settings.cache_db_path)


@lru_cache
def get_data_provider() -> YFinanceProvider:
    return YFinanceProvider(get_cache())
