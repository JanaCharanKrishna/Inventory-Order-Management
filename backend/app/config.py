from functools import lru_cache

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = Field(alias="DATABASE_URL")
    cors_origins: str = Field(
        default="http://localhost:5173,http://localhost",
        alias="CORS_ORIGINS",
    )
    redis_url: str | None = Field(default=None, alias="REDIS_URL")
    dashboard_cache_ttl_seconds: int = Field(default=60, ge=1, alias="DASHBOARD_CACHE_TTL_SECONDS")
    seed_sample_data: bool = Field(default=True, alias="SEED_SAMPLE_DATA")

    @field_validator("database_url")
    @classmethod
    def normalize_database_url(cls, value: str) -> str:
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        if value.startswith("postgresql://"):
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        return value

    @property
    def parsed_cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
