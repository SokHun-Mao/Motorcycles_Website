from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_ENV = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    database_url: str
    auth_secret: str = "moto-catalog-kh-super-secret-jwt-key-2026-change-in-prod"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    telegram_bot_token: str = ""
    telegram_use_webhook: bool = False
    admin_telegram_chat_id: str = ""
    next_public_site_url: str = "http://localhost:3000"

    # Optional Cloudflare R2 Object Storage
    r2_account_id: str = ""
    r2_access_key_id: str = ""
    r2_secret_access_key: str = ""
    r2_bucket_name: str = ""
    r2_public_url: str = ""

    model_config = SettingsConfigDict(
        env_file=str(ROOT_ENV),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
