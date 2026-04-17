import api from './api';

export interface Document {
  id: string;
  user_id: string;
  title: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface DocumentCreate {
  title: string;
  content: string;
  tags: string[];
}

export interface DocumentUpdate {
  title?: string;
  content?: string;
  tags?: string[];
}

export const documentService = {
  async getDocuments(skip = 0, limit = 20): Promise<Document[]> {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    const response = await api.get<Document[]>(`/documents?${params}`);
    return response.data;
  },

  async getDocument(id: string): Promise<Document> {
    const response = await api.get<Document>(`/documents/${id}`);
    return response.data;
  },

  async createDocument(data: DocumentCreate): Promise<Document> {
    const response = await api.post<Document>('/documents', data);
    return response.data;
  },

  async updateDocument(id: string, data: DocumentUpdate): Promise<Document> {
    const response = await api.put<Document>(`/documents/${id}`, data);
    return response.data;
  },

  async deleteDocument(id: string): Promise<void> {
    await api.delete(`/documents/${id}`);
  },

  async searchDocuments(keyword: string, skip = 0, limit = 20): Promise<Document[]> {
    const params = new URLSearchParams({ keyword, skip: skip.toString(), limit: limit.toString() });
    const response = await api.get<Document[]>(`/documents/search?${params}`);
    return response.data;
  },
};
