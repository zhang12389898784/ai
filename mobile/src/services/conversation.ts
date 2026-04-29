import apiClient from '../api/client';

export interface Conversation {
  id: string;
  title: string;
  user_id: string;
  is_pinned?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: string;
  conversation_id: string;
  user_id: string;
}

export interface ConversationCreate {
  title: string;
}

export interface MessageCreate {
  content: string;
  role: 'user' | 'assistant';
  conversation_id?: string;
}

export const conversationService = {
  async createConversation(data: ConversationCreate): Promise<Conversation> {
    const response = await apiClient.post<Conversation>('/conversations', data);
    return response.data;
  },

  async getConversations(skip = 0, limit = 50, keyword = ''): Promise<Conversation[]> {
    const encodedKeyword = encodeURIComponent(keyword);
    const response = await apiClient.get<Conversation[]>(
      `/conversations?skip=${skip}&limit=${limit}&keyword=${encodedKeyword}`
    );
    return response.data;
  },

  async updateConversation(id: string, data: ConversationCreate): Promise<Conversation> {
    const response = await apiClient.put<Conversation>(`/conversations/${id}`, data);
    return response.data;
  },

  async deleteConversation(id: string): Promise<void> {
    await apiClient.delete(`/conversations/${id}`);
  },

  async setConversationPinned(id: string, is_pinned: boolean): Promise<Conversation> {
    const response = await apiClient.patch<Conversation>(`/conversations/${id}/pin`, { is_pinned });
    return response.data;
  },

  async createMessage(conversationId: string, data: MessageCreate): Promise<Message> {
    const response = await apiClient.post<Message>(`/conversations/${conversationId}/messages`, data);
    return response.data;
  },

  async getMessages(conversationId: string, skip = 0, limit = 100): Promise<Message[]> {
    const response = await apiClient.get<Message[]>(
      `/conversations/${conversationId}/messages?skip=${skip}&limit=${limit}`
    );
    return response.data;
  },
};

export default conversationService;
