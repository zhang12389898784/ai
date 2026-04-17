import api from './api';

interface AIRequest {
  prompt: string;
  mode: string;
  context?: string;
  max_tokens?: number;
  model:string
}

interface AIResponse {
  result: string;
  usage: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

const aiService = {
  async generateText(request: AIRequest): Promise<AIResponse> {
    const response = await api.post<AIResponse>('/documents/ai/generate', request);
    return response.data;
  },
  
  async generateTextStream(request: AIRequest): Promise<string> {
    const response = await api.post('/documents/ai/generate/stream', request, {
      responseType: 'text'
    });
    return response.data;
  },
  
  async *generateTextStreamGenerator(request: AIRequest): AsyncGenerator<string> {
    const token = localStorage.getItem('access_token');
    
    const params = new URLSearchParams({
      prompt: request.prompt,
      mode: request.mode || 'generate',
      max_tokens: String(request.max_tokens || 1000)
    });
    
    if (request.context) {
      params.append('context', request.context);
    }
    
    if (request.model) {
      params.append('model', request.model);
    }
    
    const response = await fetch(`http://localhost:8000/api/documents/ai/generate/stream?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': token ? `Bearer ${token}` : ''
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    if (!response.body) {
      throw new Error('响应没有可读流');
    }
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      
      const text = decoder.decode(value, { stream: true });
      if (text) {
        const lines = text.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            let data = line.slice(6);
            if (data && data !== '[DONE]') {
              data = data.replace(/\\n/g, '\n').replace(/\\r/g, '\r');
              yield data;
            }
          }
        }
      }
    }
  },
  
  createEventSource(
    request: AIRequest, 
    onMessage: (data: string) => void,
    onError?: (error: Event) => void
  ): EventSource {
    const token = localStorage.getItem('access_token');
    
    const params = new URLSearchParams({
      prompt: request.prompt,
      mode: request.mode || 'generate',
      max_tokens: String(request.max_tokens || 1000)
    });
    
    if (request.context) {
      params.append('context', request.context);
    }
    
    if (request.model) {
      params.append('model', request.model);
    }
    
    const url = `http://localhost:8000/api/documents/ai/generate/stream?${params.toString()}`;
    const fullUrl = token ? `${url}&token=${encodeURIComponent(token)}` : url;
    
    const eventSource = new EventSource(fullUrl);
    
    eventSource.onmessage = (event) => {
      let data = event.data;
      if (data && !data.startsWith('data: 错误')) {
        data = data.replace(/\\n/g, '\n').replace(/\\r/g, '\r');
        onMessage(data.trimEnd());
      }
    };
    
    eventSource.onerror = (error) => {
      console.error('EventSource 错误:', error);
      if (onError) {
        onError(error);
      }
      eventSource.close();
    };
    
    return eventSource;
  }
};

export default aiService;
export type { AIRequest, AIResponse };
