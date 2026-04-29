import { BASE_URL } from '../api/client';
import apiClient from '../api/client';
import { useAuthStore } from '../store/useAuthStore';

export interface AIRequest {
  prompt: string;
  mode?: string;
  context?: string;
  max_tokens?: number;
  model?: string;
}

export interface AIResponse {
  result: string;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

export const aiService = {
  async generateText(request: AIRequest): Promise<AIResponse> {
    const response = await apiClient.post<AIResponse>('/documents/ai/generate', request);
    return response.data;
  },

  async generateTextStream(
    request: AIRequest,
    onChunk: (chunk: string) => void,
    signal?: AbortSignal
  ): Promise<string> {
    const params = new URLSearchParams({
      prompt: request.prompt,
      mode: request.mode || 'generate',
      max_tokens: String(request.max_tokens || 1000),
    });
    if (request.context) params.append('context', request.context);
    if (request.model) params.append('model', request.model);

    const token = useAuthStore.getState().token;
    const response = await fetch(`${BASE_URL}/documents/ai/generate/stream?${params.toString()}`, {
      method: 'GET',
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
      signal,
    });

    if (!response.ok) {
      throw new Error(`流式请求失败: ${response.status}`);
    }

    const streamBody = response.body as ReadableStream<Uint8Array> | null;
    if (!streamBody || typeof streamBody.getReader !== 'function') {
      const fallbackResponse = await apiClient.post<AIResponse>('/documents/ai/generate', request);
      const fallback = fallbackResponse.data;
      onChunk(fallback.result);
      return fallback.result;
    }

    const reader = streamBody.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() || '';

      for (const evt of events) {
        const lines = evt.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice(6);
          if (!payload || payload === '[DONE]' || payload.startsWith('错误:')) continue;
          const chunk = payload.replace(/\\n/g, '\n').replace(/\\r/g, '\r');
          fullText += chunk;
          onChunk(chunk);
        }
      }
    }

    return fullText;
  },
};

export default aiService;
