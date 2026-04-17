import api from './api';

export interface Chapter {
  id: string;
  title: string;
  content?: string;
  book_id: string;
  user_id: string;
  order: number;
  created_at: string;
  updated_at: string;
}

export interface ChapterCreate {
  title: string;
  content?: string;
}

export const chapterService = {
  async createChapter(bookId: string, data: ChapterCreate): Promise<Chapter> {
    const response = await api.post<Chapter>(`/books/${bookId}/chapters`, data);
    return response.data;
  },

  async getChapters(bookId: string): Promise<Chapter[]> {
    const response = await api.get<Chapter[]>(`/books/${bookId}/chapters`);
    return response.data;
  },

  async getChapter(bookId: string, chapterId: string): Promise<Chapter> {
    const response = await api.get<Chapter>(`/books/${bookId}/chapters/${chapterId}`);
    return response.data;
  },

  async updateChapter(bookId: string, chapterId: string, data: ChapterCreate): Promise<Chapter> {
    const response = await api.put<Chapter>(`/books/${bookId}/chapters/${chapterId}`, data);
    return response.data;
  },

  async deleteChapter(chapterId: string): Promise<void> {
    await api.delete(`/chapters/${chapterId}`);
  },

  async generateContent(bookId: string, chapterId: string, prompt?: string): Promise<Chapter> {
    const response = await api.post<Chapter>(`/books/${bookId}/chapters/${chapterId}/generate`, { prompt });
    return response.data;
  },

  async polishContent(bookId: string, chapterId: string, prompt?: string): Promise<Chapter> {
    const response = await api.post<Chapter>(`/books/${bookId}/chapters/${chapterId}/polish`, { prompt });
    return response.data;
  },

  async continueContent(bookId: string, chapterId: string, prompt?: string): Promise<Chapter> {
    const response = await api.post<Chapter>(`/books/${bookId}/chapters/${chapterId}/continue`, { prompt });
    return response.data;
  },

  async generateContentStream(bookId: string, chapterId: string, prompt?: string, onChunk?: (chunk: string) => void): Promise<Chapter> {
    const token = localStorage.getItem('access_token');
    
    const response = await fetch(`http://localhost:8000/api/books/${bookId}/chapters/${chapterId}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullContent += chunk;
        
        if (onChunk) {
          onChunk(chunk);
        }
      }
    } finally {
      reader.releaseLock();
    }

    return {
      id: chapterId,
      title: '',
      content: fullContent,
      book_id: bookId,
      user_id: '',
      order: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  },

  async polishContentStream(bookId: string, chapterId: string, prompt?: string, onChunk?: (chunk: string) => void): Promise<Chapter> {
    const token = localStorage.getItem('access_token');
    
    const response = await fetch(`http://localhost:8000/api/books/${bookId}/chapters/${chapterId}/polish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullContent += chunk;
        
        if (onChunk) {
          onChunk(chunk);
        }
      }
    } finally {
      reader.releaseLock();
    }

    return {
      id: chapterId,
      title: '',
      content: fullContent,
      book_id: bookId,
      user_id: '',
      order: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  },

  async continueContentStream(bookId: string, chapterId: string, prompt?: string, onChunk?: (chunk: string) => void): Promise<Chapter> {
    const token = localStorage.getItem('access_token');
    
    const response = await fetch(`http://localhost:8000/api/books/${bookId}/chapters/${chapterId}/continue`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullContent += chunk;
        
        if (onChunk) {
          onChunk(chunk);
        }
      }
    } finally {
      reader.releaseLock();
    }

    return {
      id: chapterId,
      title: '',
      content: fullContent,
      book_id: bookId,
      user_id: '',
      order: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }
};

export default chapterService;
