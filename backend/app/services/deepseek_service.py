import httpx
import json
import logging
from typing import Optional, Dict, Any, AsyncGenerator
from app.core.config import settings

logger = logging.getLogger(__name__)


class DeepSeekService:
    def __init__(self):
        self.api_key = settings.DEEPSEEK_API_KEY
        self.api_url = settings.DEEPSEEK_API_URL
    
    async def generate_text_stream(
        self,
        prompt: str,
        mode: str = "generate",
        context: Optional[str] = None,
        max_tokens: int = 1000
    ) -> AsyncGenerator[str, None]:
        if not self.api_key:
            raise ValueError("DeepSeek API key 未配置")
        
        if not prompt or not prompt.strip():
            raise ValueError("提示词不能为空")
        
        system_prompt = self._get_system_prompt(mode)
        
        messages = [{"role": "system", "content": system_prompt}]
        
        if context:
            messages.append({"role": "user", "content": f"上下文：{context}"})
        
        messages.append({"role": "user", "content": prompt})
        
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": "deepseek-chat",
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": 0.7,
            "stream": True
        }
        
        logger.info(f"正在调用 DeepSeek API（流式），模式: {mode}, 提示词长度: {len(prompt)}")
        
        async with httpx.AsyncClient() as client:
            try:
                async with client.stream("POST", self.api_url, json=payload, headers=headers, timeout=60.0) as response:
                    
                    logger.debug(f"API 响应状态码: {response.status_code}")
                    
                    if response.status_code != 200:
                        error_detail = await response.aread()
                        logger.error(f"DeepSeek API 请求失败，状态码: {response.status_code}, 响应: {error_detail}")
                        
                        if response.status_code == 401:
                            raise Exception("DeepSeek API 认证失败，请检查 API Key")
                        elif response.status_code == 429:
                            raise Exception("DeepSeek API 请求频率超限，请稍后再试")
                        elif response.status_code >= 500:
                            raise Exception("DeepSeek API 服务暂时不可用，请稍后再试")
                        else:
                            raise Exception(f"DeepSeek API 请求失败，状态码: {response.status_code}")
                    
                    full_content = ""
                    
                    async for line in response.aiter_lines():
                        if not line:
                            continue
                        
                        if line.startswith("data:"):
                            data = line[5:].strip()
                            
                            if data == "[DONE]":
                                break
                            
                            try:
                                chunk = json.loads(data)
                                
                                if "choices" in chunk and len(chunk["choices"]) > 0:
                                    delta = chunk["choices"][0].get("delta", {})
                                    content = delta.get("content", "")
                                    
                                    if content:
                                        full_content += content
                                        yield content
                                        
                            except json.JSONDecodeError:
                                continue
                    
                    logger.info(f"DeepSeek API 流式调用完成，总内容长度: {len(full_content)}")
                    
            except httpx.TimeoutException:
                logger.error("DeepSeek API 请求超时")
                raise Exception("DeepSeek API 请求超时，请稍后再试")
                
            except httpx.ConnectionError:
                logger.error("DeepSeek API 连接失败")
                raise Exception("DeepSeek API 连接失败，请检查网络连接")
                
            except Exception as e:
                logger.error(f"DeepSeek API 流式调用错误: {str(e)}")
                raise Exception(f"DeepSeek API 调用失败: {str(e)}")
    
    async def generate_text(
        self,
        prompt: str,
        mode: str = "generate",
        context: Optional[str] = None,
        max_tokens: int = 1000
    ) -> Dict[str, Any]:
        if not self.api_key:
            raise ValueError("DeepSeek API key 未配置")
        
        if not prompt or not prompt.strip():
            raise ValueError("提示词不能为空")
        
        system_prompt = self._get_system_prompt(mode)
        
        messages = [{"role": "system", "content": system_prompt}]
        
        if context:
            messages.append({"role": "user", "content": f"上下文：{context}"})
        
        messages.append({"role": "user", "content": prompt})
        
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": "deepseek-chat",
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": 0.7
        }
        
        logger.info(f"正在调用 DeepSeek API，模式: {mode}, 提示词长度: {len(prompt)}")
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    self.api_url,
                    json=payload,
                    headers=headers,
                    timeout=60.0
                )
                
                logger.debug(f"API 响应状态码: {response.status_code}")
                
                if response.status_code != 200:
                    error_detail = response.text
                    logger.error(f"DeepSeek API 请求失败，状态码: {response.status_code}, 响应: {error_detail}")
                    
                    if response.status_code == 401:
                        raise Exception("DeepSeek API 认证失败，请检查 API Key")
                    elif response.status_code == 429:
                        raise Exception("DeepSeek API 请求频率超限，请稍后再试")
                    elif response.status_code >= 500:
                        raise Exception("DeepSeek API 服务暂时不可用，请稍后再试")
                    else:
                        raise Exception(f"DeepSeek API 请求失败，状态码: {response.status_code}, 响应: {error_detail}")
                
                result = response.json()
                
                if "choices" not in result or len(result["choices"]) == 0:
                    logger.error(f"DeepSeek API 返回格式错误: {result}")
                    raise Exception("DeepSeek API 返回格式错误，未找到生成结果")
                
                if "message" not in result["choices"][0]:
                    logger.error(f"DeepSeek API 返回格式错误: {result}")
                    raise Exception("DeepSeek API 返回格式错误，消息格式不正确")
                
                logger.info(f"DeepSeek API 调用成功，使用 token: {result.get('usage', {})}")
                
                return {
                    "result": result["choices"][0]["message"]["content"],
                    "usage": result.get("usage", {})
                }
                
            except httpx.TimeoutException:
                logger.error("DeepSeek API 请求超时")
                raise Exception("DeepSeek API 请求超时，请稍后再试")
                
            except httpx.ConnectionError:
                logger.error("DeepSeek API 连接失败")
                raise Exception("DeepSeek API 连接失败，请检查网络连接")
                
            except httpx.HTTPStatusError as e:
                logger.error(f"DeepSeek API HTTP 错误: {str(e)}")
                raise Exception(f"DeepSeek API 请求失败: {str(e)}")
                
            except json.JSONDecodeError as e:
                logger.error(f"DeepSeek API 响应解析失败: {str(e)}")
                raise Exception("DeepSeek API 响应解析失败，请稍后再试")
                
            except KeyError as e:
                logger.error(f"DeepSeek API 响应字段缺失: {str(e)}")
                raise Exception(f"DeepSeek API 响应格式错误: {str(e)}")
                
            except Exception as e:
                logger.error(f"DeepSeek API 调用未知错误: {str(e)}")
                raise Exception(f"DeepSeek API 调用失败: {str(e)}")
    
    async def generate_title(self, content: str) -> str:
        """使用 AI 总结内容生成标题（不超过20个字）"""
        if not content or not content.strip():
            return "新对话"
        
        try:
            result = await self.generate_text(
                prompt=content[:500],  # 只取前500个字符
                mode="summarize",
                max_tokens=50
            )
            title = result["result"].strip()
            # 确保标题不超过20个字
            if len(title) > 20:
                title = title[:20]
            return title if title else "新对话"
        except Exception as e:
            logger.error(f"生成标题失败: {str(e)}")
            # 如果 AI 失败，使用简单的截取方式
            clean_content = content.strip()
            title = clean_content[:20].strip()
            return title if len(title) >= 5 else "新对话"
    
    def _get_system_prompt(self, mode: str) -> str:
        prompts = {
            "generate": "你是一个专业的写作助手，擅长生成各种类型的文本内容。请根据用户的要求生成高质量、连贯的文本。",
            "continue": "你是一个专业的写作助手，擅长续写文章。请根据已有的上下文，自然地续写内容，保持风格和逻辑的一致性。",
            "rewrite": "你是一个专业的写作助手，擅长改写文本。请在保持原意的基础上，改善表达方式，使文本更加流畅、专业。",
            "polish": "你是一个专业的写作助手，擅长润色文本。请检查并修正语法错误、拼写错误，优化表达，提升文本质量。",
            "expand": "你是一个专业的写作助手，擅长扩写文本。请在保持核心内容的基础上，增加细节、例子和说明，使内容更加丰富。",
            "summarize": "你是一个专业的写作助手，擅长总结文本。请将用户提供的内容总结成一个简洁的标题，不超过20个字，直接返回标题，不要添加任何其他内容。"
        }
        return prompts.get(mode, prompts["generate"])


deepseek_service = DeepSeekService()