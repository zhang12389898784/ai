import api from './api';

export interface Conversation {
  id: string;
  title: string;
  user_id: string;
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
    const response = await api.post<Conversation>('/conversations', data);
    return response.data;
  },

  async getConversations(skip = 0, limit = 50): Promise<Conversation[]> {
    const response = await api.get<Conversation[]>(`/conversations?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  async getConversation(id: string): Promise<Conversation> {
    const response = await api.get<Conversation>(`/conversations/${id}`);
    return response.data;
  },

  async updateConversation(id: string, data: ConversationCreate): Promise<Conversation> {
    const response = await api.put<Conversation>(`/conversations/${id}`, data);
    return response.data;
  },

  async deleteConversation(id: string): Promise<void> {
    await api.delete(`/conversations/${id}`);
  },

  async createMessage(conversationId: string, data: MessageCreate): Promise<Message> {
    const response = await api.post<Message>(`/conversations/${conversationId}/messages`, data);
    return response.data;
  },

  async getMessages(conversationId: string, skip = 0, limit = 100): Promise<Message[]> {
    const response = await api.get<Message[]>(`/conversations/${conversationId}/messages?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  async deleteMessages(conversationId: string): Promise<void> {
    await api.delete(`/conversations/${conversationId}/messages`);
  }
};

export default conversationService;
