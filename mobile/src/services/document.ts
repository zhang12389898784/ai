import apiClient from '../api/client';

export interface DocumentItem {
  id: string;
  user_id: string;
  title: string;
  content: string;
  tags: string[];
  is_deleted: boolean;
  deleted_at?: string | null;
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
  async createDocument(data: DocumentCreate): Promise<DocumentItem> {
    const response = await apiClient.post<DocumentItem>('/documents', data);
    return response.data;
  },

  async getDocuments(includeDeleted = false, tag?: string): Promise<DocumentItem[]> {
    const params = new URLSearchParams();
    params.append('skip', '0');
    params.append('limit', '100');
    params.append('include_deleted', String(includeDeleted));
    if (tag) params.append('tag', tag);
    const response = await apiClient.get<DocumentItem[]>(`/documents?${params.toString()}`);
    return response.data;
  },

  async searchDocuments(keyword: string): Promise<DocumentItem[]> {
    const response = await apiClient.get<DocumentItem[]>(
      `/documents/search/${encodeURIComponent(keyword)}?skip=0&limit=100`
    );
    return response.data;
  },

  async updateDocument(id: string, data: DocumentUpdate): Promise<DocumentItem> {
    const response = await apiClient.put<DocumentItem>(`/documents/${id}`, data);
    return response.data;
  },

  async deleteDocument(id: string): Promise<void> {
    await apiClient.delete(`/documents/${id}`);
  },

  async restoreDocument(id: string): Promise<void> {
    await apiClient.post(`/documents/${id}/restore`);
  },
};

export default documentService;

