from typing import Dict, Any
from pydantic import BaseModel
from app.core.config import settings


class AIModelConfig(BaseModel):
    """AI 模型配置"""
    name: str                    # 模型名称
    provider: str                # 提供商 (deepseek, openai, anthropic)
    api_key: str                 # API Key
    api_url: str                 # API URL
    model: str                   # 具体模型名称
    temperature: float = 0.7     # 温度参数
    max_tokens: int = 2000       # 最大 token 数
    timeout: int = 60            # 超时时间
    max_retries: int = 2         # 重试次数
    enabled: bool = True         # 是否启用


# 支持的模型配置
SUPPORTED_MODELS: Dict[str, AIModelConfig] = {
    "deepseek-chat": AIModelConfig(
        name="deepseek-chat",
        provider="deepseek",
        api_key=settings.DEEPSEEK_API_KEY,
        api_url=settings.DEEPSEEK_API_URL,
        model="deepseek-chat",
        temperature=0.7,
        max_tokens=2000,
        timeout=60,
        max_retries=2,
        enabled=True
    ),
    "gpt-4": AIModelConfig(
        name="gpt-4",
        provider="openai",
        api_key=getattr(settings, 'OPENAI_API_KEY', ''),
        api_url="https://api.openai.com/v1",
        model="gpt-4",
        temperature=0.7,
        max_tokens=2000,
        timeout=60,
        max_retries=2,
        enabled=False  # 默认禁用，需要配置 API Key 后启用
    ),
    "gpt-3.5-turbo": AIModelConfig(
        name="gpt-3.5-turbo",
        provider="openai",
        api_key=getattr(settings, 'OPENAI_API_KEY', ''),
        api_url="https://api.openai.com/v1",
        model="gpt-3.5-turbo",
        temperature=0.7,
        max_tokens=2000,
        timeout=60,
        max_retries=2,
        enabled=False
    ),
    "claude-3-opus": AIModelConfig(
        name="claude-3-opus",
        provider="anthropic",
        api_key=getattr(settings, 'ANTHROPIC_API_KEY', ''),
        api_url="https://api.anthropic.com/v1",
        model="claude-3-opus-20240229",
        temperature=0.7,
        max_tokens=2000,
        timeout=60,
        max_retries=2,
        enabled=False
    ),
    "claude-3-sonnet": AIModelConfig(
        name="claude-3-sonnet",
        provider="anthropic",
        api_key=getattr(settings, 'ANTHROPIC_API_KEY', ''),
        api_url="https://api.anthropic.com/v1",
        model="claude-3-sonnet-20240229",
        temperature=0.7,
        max_tokens=2000,
        timeout=60,
        max_retries=2,
        enabled=False
    )
}

# 默认模型
DEFAULT_MODEL = "deepseek-chat"

# 不同场景的模型映射
MODEL_MAPPING = {
    "generate": "deepseek-chat",
    "continue": "deepseek-chat",
    "rewrite": "deepseek-chat",
    "polish": "deepseek-chat",
    "expand": "deepseek-chat",
    "summarize": "deepseek-chat",
    "code": "gpt-4",           # 代码生成使用 GPT-4
    "creative": "claude-3-opus" # 创意写作使用 Claude
}


def get_model_config(model_name: str) -> AIModelConfig:
    """获取模型配置"""
    config = SUPPORTED_MODELS.get(model_name)
    if not config:
        raise ValueError(f"不支持的模型: {model_name}")
    return config


def get_enabled_models() -> list[str]:
    """获取所有启用的模型列表"""
    return [name for name, config in SUPPORTED_MODELS.items() if config.enabled]


def get_model_for_mode(mode: str) -> str:
    """根据模式获取推荐的模型"""
    return MODEL_MAPPING.get(mode, DEFAULT_MODEL)
