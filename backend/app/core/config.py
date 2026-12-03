"""Application configuration.

Settings are read from environment variables, which docker-compose supplies
from the .env file. Nothing secret is hard-coded here.
"""
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Connection string for PostgreSQL, e.g.
    # postgresql+psycopg://user:password@db:5432/safemed
    DATABASE_URL: str

    @field_validator("DATABASE_URL")
    @classmethod
    def _use_psycopg3(cls, value: str) -> str:
        """Force the psycopg3 driver onto a bare postgres:// URL.

        Managed providers hand out `postgres://` or `postgresql://`. Both make
        SQLAlchemy reach for psycopg2, which is not installed here, and the app
        dies on its first query rather than at startup - so the failure shows up
        as a 500 on a real request instead of a refusal to boot. Rewriting the
        scheme here means one environment variable works unchanged in Docker
        Compose and on a managed host.
        """
        for prefix in ("postgresql+", "postgres+"):
            if value.startswith(prefix):
                return value
        for prefix in ("postgresql://", "postgres://"):
            if value.startswith(prefix):
                return "postgresql+psycopg://" + value[len(prefix):]
        return value

    # Connection string for Redis (used by the background worker later).
    REDIS_URL: str = "redis://redis:6379/0"

    ENVIRONMENT: str = "development"

    # Browser origins allowed to call this API, comma-separated. The defaults
    # are the local Vite dev server; a deployed front end sets its own origin
    # here. Never "*": these requests carry a bearer token.
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    # Secret used to sign login tokens (JWTs). No default on purpose: if it
    # is missing the app refuses to start instead of running with a weak key.
    SECRET_KEY: str

    # How long a login token stays valid, in seconds (the API contract says 3600).
    ACCESS_TOKEN_EXPIRE_SECONDS: int = 3600

    # RxNorm: the US standard drug vocabulary. Public, no API key.
    # The timeout is short on purpose - a slow lookup must never hold up
    # saving a medication.
    RXNORM_BASE_URL: str = "https://rxnav.nlm.nih.gov"
    RXNORM_TIMEOUT_SECONDS: float = 2.0

    PROJECT_NAME: str = "SafeMed"
    API_V1_PREFIX: str = "/api/v1"


# A single shared instance, imported wherever configuration is needed.
settings = Settings()