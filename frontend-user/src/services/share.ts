import api from './api';

export interface Share {
  id: string;
  book_id: string;
  book_title: string;
  description?: string;
  user_id: string;
  like_count: number;
  created_at: string;
  is_liked?: boolean;
}

export interface ShareCreate {
  book_id: string;
  description?: string;
}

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

export interface ShareLikeResponse {
  message: string;
  like_count: number;
}

export const shareService = {
  async createShare(data: ShareCreate): Promise<Share> {
    const response = await api.post<Share>('/shares', data);
    return response.data;
  },

  async getShares(skip?: number, limit?: number, sortBy?: string): Promise<Share[]> {
    const params = new URLSearchParams();
    if (skip) params.append('skip', skip.toString());
    if (limit) params.append('limit', limit.toString());
    if (sortBy) params.append('sort_by', sortBy);
    
    const response = await api.get<Share[]>(`/shares/shares-list?${params.toString()}`);
    return response.data;
  },

  async getUserShares(userId: string, skip?: number, limit?: number): Promise<Share[]> {
    const params = new URLSearchParams();
    if (skip) params.append('skip', skip.toString());
    if (limit) params.append('limit', limit.toString());
    
    const response = await api.get<Share[]>(`/shares/user/${userId}?${params.toString()}`);
    return response.data;
  },

  async getShare(id: string): Promise<Share> {
    const response = await api.get<Share>(`/shares/${id}`);
    return response.data;
  },

  async deleteShare(id: string): Promise<void> {
    await api.delete(`/shares/${id}`);
  },

  async likeShare(shareId: string): Promise<ShareLikeResponse> {
    const response = await api.post<ShareLikeResponse>(`/shares/${shareId}/like`);
    return response.data;
  },

  async unlikeShare(shareId: string): Promise<ShareLikeResponse> {
    const response = await api.delete<ShareLikeResponse>(`/shares/${shareId}/like`);
    return response.data;
  },

  async checkLiked(shareId: string): Promise<{ is_liked: boolean }> {
    const response = await api.get<{ is_liked: boolean }>(`/shares/${shareId}/liked`);
    return response.data;
  },

  async getPublicChapters(bookId: string): Promise<Chapter[]> {
    const response = await api.get<Chapter[]>(`/books/public/${bookId}/chapters`);
    return response.data;
  },

  async getPublicChapter(bookId: string, chapterId: string): Promise<Chapter> {
    const response = await api.get<Chapter>(`/books/public/${bookId}/chapters/${chapterId}`);
    return response.data;
  }
};

export default shareService;
