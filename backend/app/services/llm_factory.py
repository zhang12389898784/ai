from typing import Optional
from langchain_openai import ChatOpenAI
from app.core.ai_config import SUPPORTED_MODELS, DEFAULT_MODEL, get_model_config


class LLMFactory:
    """LLM 工厂类，根据配置创建不同的 LLM 实例"""
    
    @staticmethod
    def create_llm(
        model_name: Optional[str] = None,
        **kwargs
    ):
        """创建 LLM 实例"""
        model_name = model_name or DEFAULT_MODEL
        config = get_model_config(model_name)
        
        if not config.enabled:
            raise ValueError(f"模型 {model_name} 未启用，请先配置 API Key")
        
        # 检查 API Key 是否配置
        if not config.api_key:
            raise ValueError(f"模型 {model_name} 的 API Key 未配置，请在环境变量中设置 {config.provider.upper()}_API_KEY")
        
        # 根据提供商创建不同的 LLM
        if config.provider == "deepseek":
            return ChatOpenAI(
                openai_api_key=config.api_key,
                openai_api_base=config.api_url,
                model=config.model,
                temperature=kwargs.get("temperature", config.temperature),
                max_tokens=kwargs.get("max_tokens", config.max_tokens),
                timeout=config.timeout,
                max_retries=config.max_retries,
                streaming=kwargs.get("streaming", False)
            )
        
        elif config.provider == "openai":
            return ChatOpenAI(
                openai_api_key=config.api_key,
                model=config.model,
                temperature=kwargs.get("temperature", config.temperature),
                max_tokens=kwargs.get("max_tokens", config.max_tokens),
                timeout=config.timeout,
                max_retries=config.max_retries,
                streaming=kwargs.get("streaming", False)
            )
        
        elif config.provider == "anthropic":
            # 使用 ChatOpenAI 的兼容模式连接 Anthropic
            return ChatOpenAI(
                openai_api_key=config.api_key,
                openai_api_base=config.api_url,
                model=config.model,
                temperature=kwargs.get("temperature", config.temperature),
                max_tokens=kwargs.get("max_tokens", config.max_tokens),
                timeout=config.timeout,
                max_retries=config.max_retries,
                streaming=kwargs.get("streaming", False)
            )
        
        else:
            raise ValueError(f"不支持的提供商: {config.provider}")
    
    @staticmethod
    def get_llm_for_mode(mode: str) -> str:
        """根据模式获取推荐的模型"""
        from app.core.ai_config import MODEL_MAPPING
        return MODEL_MAPPING.get(mode, DEFAULT_MODEL)
