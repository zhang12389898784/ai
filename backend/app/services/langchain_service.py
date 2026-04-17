import logging
from typing import Optional, Dict, Any, AsyncGenerator
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
from langchain.callbacks.base import AsyncCallbackHandler
from app.services.llm_factory import LLMFactory

logger = logging.getLogger(__name__)


OUTPUT_FORMAT_PROMPTS = {
    "plain": "请以纯文本格式输出，不使用任何格式标记。",
    "markdown": "请使用Markdown格式输出，适当使用标题、列表等格式。",
    "script": "请以剧本格式输出，包含场景描述、对话和动作说明。"
}


class LangChainService:
    """使用 LangChain 实现的 AI 服务（支持多模型）"""
    
    def __init__(self, default_model: Optional[str] = None):
        self.default_model = default_model
    
    def _get_model_name(self, mode: str) -> str:
        """根据模式获取模型名称"""
        if self.default_model:
            return self.default_model
        return LLMFactory.get_llm_for_mode(mode)
    
    def _get_system_prompt(
        self, 
        mode: str, 
        style_prompt: Optional[str] = None,
        output_format: Optional[str] = None,
        creativity: Optional[int] = None
    ) -> str:
        """获取系统提示词，结合写作风格设置"""
        prompts = {
            "generate": "你是一个专业的写作助手，擅长生成各种类型的文本内容。请根据用户的要求生成高质量、连贯的文本。",
            "continue": "你是一个专业的写作助手，擅长续写文章。请根据已有的上下文，自然地续写内容，保持风格和逻辑的一致性。",
            "rewrite": "你是一个专业的写作助手，擅长改写文本。请在保持原意的基础上，改善表达方式，使文本更加流畅、专业。",
            "polish": "你是一个专业的写作助手，擅长润色文本。请检查并修正语法错误、拼写错误，优化表达，提升文本质量。",
            "expand": "你是一个专业的写作助手，擅长扩写文本。请在保持核心内容的基础上，增加细节、例子和说明，使内容更加丰富。",
            "summarize": "你是一个专业的写作助手，擅长总结文本。请将用户提供的内容总结成一个简洁的标题，不超过20个字，直接返回标题，不要添加任何其他内容。"
        }
        
        base_prompt = prompts.get(mode, prompts["generate"])
        
        style_additions = []
        
        if style_prompt:
            style_additions.append(style_prompt)
        
        if output_format and output_format in OUTPUT_FORMAT_PROMPTS:
            style_additions.append(OUTPUT_FORMAT_PROMPTS[output_format])
        
        if creativity is not None:
            if creativity < 30:
                style_additions.append("请保持严谨和保守，避免过于创新或冒险的表达。")
            elif creativity > 70:
                style_additions.append("请充分发挥创造力，使用新颖独特的表达方式和想法。")
        
        if style_additions:
            return base_prompt + "\n\n" + "\n".join(style_additions)
        
        return base_prompt
    
    async def generate_text_stream(
        self,
        prompt: str,
        mode: str = "generate",
        context: Optional[str] = None,
        max_tokens: int = 1000,
        model: Optional[str] = None,
        style_prompt: Optional[str] = None,
        output_format: Optional[str] = None,
        creativity: Optional[int] = None
    ) -> AsyncGenerator[str, None]:
        """流式生成文本"""
        print(12454545)
        if not prompt or not prompt.strip():
            raise ValueError("提示词不能为空")
        
        model_name = model or self._get_model_name(mode)
        system_prompt = self._get_system_prompt(mode, style_prompt, output_format, creativity)
        
        messages = [SystemMessage(content=system_prompt)]
        
        if context:
            messages.append(HumanMessage(content=f"上下文：{context}"))
        
        messages.append(HumanMessage(content=prompt))
        
        logger.info(f"正在调用 LangChain（流式），模型: {model_name}, 模式: {mode}, 提示词长度: {len(prompt)}")
        
        try:
            llm = LLMFactory.create_llm(
                model_name=model_name,
                streaming=True,
                max_tokens=max_tokens
            )
            
            async for chunk in llm.astream(messages):
                print(chunk)
                token = chunk.content
                yield token
            
        except Exception as e:
            logger.error(f"LangChain 流式调用错误: {str(e)}")
            raise Exception(f"AI 调用失败: {str(e)}")
    
    async def generate_text(
        self,
        prompt: str,
        mode: str = "generate",
        context: Optional[str] = None,
        max_tokens: int = 1000,
        model: Optional[str] = None,
        style_prompt: Optional[str] = None,
        output_format: Optional[str] = None,
        creativity: Optional[int] = None
    ) -> Dict[str, Any]:
        """非流式生成文本"""
        if not prompt or not prompt.strip():
            raise ValueError("提示词不能为空")
        
        model_name = model or self._get_model_name(mode)
        system_prompt = self._get_system_prompt(mode, style_prompt, output_format, creativity)
        
        messages = [SystemMessage(content=system_prompt)]
        
        if context:
            messages.append(HumanMessage(content=f"上下文：{context}"))
        
        messages.append(HumanMessage(content=prompt))
        
        logger.info(f"正在调用 LangChain，模型: {model_name}, 模式: {mode}, 提示词长度: {len(prompt)}")
        
        try:
            llm = LLMFactory.create_llm(
                model_name=model_name,
                streaming=False,
                max_tokens=max_tokens
            )
            
            response = await llm.ainvoke(messages)
            content = response.content
            
            logger.info(f"LangChain 调用成功，模型: {model_name}, 生成内容长度: {len(content)}")
            
            return {
                "result": content,
                "usage": {
                    "prompt_tokens": len(prompt),
                    "completion_tokens": len(content),
                    "total_tokens": len(prompt) + len(content)
                }
            }
            
        except Exception as e:
            logger.error(f"LangChain 调用错误: {str(e)}")
            raise Exception(f"AI 调用失败: {str(e)}")
    
    async def generate_title(self, content: str, model: Optional[str] = None) -> str:
        """使用 AI 总结内容生成标题（不超过20个字）"""
        if not content or not content.strip():
            return "新对话"
        
        try:
            result = await self.generate_text(
                prompt=content[:500],
                mode="summarize",
                max_tokens=50,
                model=model
            )
            title = result["result"].strip()
            if len(title) > 20:
                title = title[:20]
            return title if title else "新对话"
        except Exception as e:
            logger.error(f"生成标题失败: {str(e)}")
            clean_content = content.strip()
            title = clean_content[:20].strip()
            return title if len(title) >= 5 else "新对话"


langchain_service = LangChainService()
