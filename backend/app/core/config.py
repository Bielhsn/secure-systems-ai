from functools import lru_cache

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "sqlite:///./sentinel.db"
    celery_broker_url: str = "memory://"
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.0-flash"
    chroma_persist_dir: str = "./chroma_data"
    agent_api_token: str = "dev-token"

    model_config = {"env_file": ".env", "extra": "ignore"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
