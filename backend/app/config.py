from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Trading Backtester API"
    debug: bool = False
    cors_origins: list[str] = ["http://localhost:3000"]
    cache_db_path: str = "data/cache.db"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
