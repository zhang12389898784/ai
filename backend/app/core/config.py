from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "ai_writing_assistant"
    
    SECRET_KEY: str = "your-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    
    DEEPSEEK_API_KEY: str = "sk-cb949982050146abb548591ccc50c04b"
    DEEPSEEK_API_URL: str = "https://api.deepseek.com"
    
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    
    CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:5173", "http://localhost:5174"]
    
    class Config:
        env_file = ".env"


settings = Settings()