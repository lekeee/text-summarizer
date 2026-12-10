import os
from dataclasses import dataclass, field

from dotenv import load_dotenv

load_dotenv()

DEFAULT_CORS_ORIGINS = "http://localhost:3000"
DEFAULT_LLM_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"
DEFAULT_LLM_MODEL = "gemini-3-flash-preview"


def read_cors_origins() -> list[str]:
    value = os.environ.get("CORS_ORIGINS", DEFAULT_CORS_ORIGINS)
    return [origin.strip().rstrip("/") for origin in value.split(",") if origin.strip()]


def read_env(name: str, default: str = "") -> str:
    return os.environ.get(name, "").strip() or default


@dataclass(frozen=True)
class Settings:
    app_name: str = "Sistem za sažimanje teksta"
    cors_origins: list[str] = field(default_factory=read_cors_origins)
    max_file_size_mb: int = 5
    max_pages: int = 10
    words_per_page: int = 300
    min_ratio: int = 10
    max_ratio: int = 60
    llm_api_key: str = field(default_factory=lambda: read_env("LLM_API_KEY"))
    llm_base_url: str = field(default_factory=lambda: read_env("LLM_BASE_URL", DEFAULT_LLM_BASE_URL))
    llm_model: str = field(default_factory=lambda: read_env("LLM_MODEL", DEFAULT_LLM_MODEL))
    llm_timeout_seconds: int = 60


settings = Settings()
