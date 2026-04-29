import api from './api';

export interface AIConfig {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  ai_model: 'deepseek' | 'gpt4' | 'gpt35' | 'claude';
  temperature: number;
  max_tokens: number;
  top_p?: number;
  style?: 'formal' | 'casual' | 'academic' | 'creative' | 'humorous';
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface AIConfigCreate {
  name: string;
  description?: string;
  ai_model: 'deepseek' | 'gpt4' | 'gpt35' | 'claude';
  temperature: number;
  max_tokens: number;
  top_p?: number;
  style?: 'formal' | 'casual' | 'academic' | 'creative' | 'humorous';
  is_default: boolean;
}

export interface AIConfigUpdate {
  name?: string;
  description?: string;
  ai_model?: 'deepseek' | 'gpt4' | 'gpt35' | 'claude';
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  style?: 'formal' | 'casual' | 'academic' | 'creative' | 'humorous';
  is_default?: boolean;
}

export interface PromptTemplate {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: string;
  is_shared: boolean;
  shared_with: string[];
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface PromptTemplateCreate {
  title: string;
  content: string;
  category: string;
}

export interface PromptTemplateUpdate {
  title?: string;
  content?: string;
  category?: string;
  is_shared?: boolean;
  shared_with?: string[];
  is_public?: boolean;
}

export interface WritingTemplate {
  id: string;
  user_id: string;
  title: string;
  description: string;
  template_type: 'article' | 'essay' | 'email' | 'report' | 'marketing' | 'story';
  content: string;
  tags: string[];
  is_shared: boolean;
  shared_with: string[];
  is_public: boolean;
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface WritingTemplateCreate {
  title: string;
  description: string;
  template_type: 'article' | 'essay' | 'email' | 'report' | 'marketing' | 'story';
  content: string;
  tags: string[];
}

export interface WritingTemplateUpdate {
  title?: string;
  description?: string;
  template_type?: 'article' | 'essay' | 'email' | 'report' | 'marketing' | 'story';
  content?: string;
  tags?: string[];
  is_shared?: boolean;
  shared_with?: string[];
  is_public?: boolean;
}

export const aiConfigService = {
  async getConfigs(skip = 0, limit = 20): Promise<AIConfig[]> {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    const response = await api.get<AIConfig[]>(`/ai/configs?${params}`);
    return response.data;
  },

  async getDefaultConfig(): Promise<AIConfig> {
    const response = await api.get<AIConfig>('/ai/configs/default');
    return response.data;
  },

  async getConfig(id: string): Promise<AIConfig> {
    const response = await api.get<AIConfig>(`/ai/configs/${id}`);
    return response.data;
  },

  async createConfig(data: AIConfigCreate): Promise<AIConfig> {
    const response = await api.post<AIConfig>('/ai/configs', data);
    return response.data;
  },

  async updateConfig(id: string, data: AIConfigUpdate): Promise<AIConfig> {
    const response = await api.put<AIConfig>(`/ai/configs/${id}`, data);
    return response.data;
  },

  async deleteConfig(id: string): Promise<void> {
    await api.delete(`/ai/configs/${id}`);
  },

  async setDefaultConfig(id: string): Promise<void> {
    await api.post(`/ai/configs/${id}/set-default`);
  },

  async getPromptTemplates(skip = 0, limit = 20, category?: string): Promise<PromptTemplate[]> {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (category) params.append('category', category);
    const response = await api.get<PromptTemplate[]>(`/ai/prompt-templates?${params}`);
    return response.data;
  },

  async getSharedPromptTemplates(skip = 0, limit = 20, category?: string): Promise<PromptTemplate[]> {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (category) params.append('category', category);
    const response = await api.get<PromptTemplate[]>(`/ai/prompt-templates/shared?${params}`);
    return response.data;
  },

  async getPromptTemplateCategories(): Promise<string[]> {
    const response = await api.get<string[]>('/ai/prompt-templates/categories');
    return response.data;
  },

  async createPromptTemplate(data: PromptTemplateCreate): Promise<PromptTemplate> {
    const response = await api.post<PromptTemplate>('/ai/prompt-templates', data);
    return response.data;
  },

  async updatePromptTemplate(id: string, data: PromptTemplateUpdate): Promise<PromptTemplate> {
    const response = await api.put<PromptTemplate>(`/ai/prompt-templates/${id}`, data);
    return response.data;
  },

  async deletePromptTemplate(id: string): Promise<void> {
    await api.delete(`/ai/prompt-templates/${id}`);
  },

  async getWritingTemplates(skip = 0, limit = 20, templateType?: string): Promise<WritingTemplate[]> {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (templateType) params.append('template_type', templateType);
    const response = await api.get<WritingTemplate[]>(`/ai/writing-templates?${params}`);
    return response.data;
  },

  async getSharedWritingTemplates(skip = 0, limit = 20, templateType?: string): Promise<WritingTemplate[]> {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (templateType) params.append('template_type', templateType);
    const response = await api.get<WritingTemplate[]>(`/ai/writing-templates/shared?${params}`);
    return response.data;
  },

  async getPublicWritingTemplates(skip = 0, limit = 20, templateType?: string): Promise<WritingTemplate[]> {
    const params = new URLSearchParams({ skip: skip.toString(), limit: limit.toString() });
    if (templateType) params.append('template_type', templateType);
    const response = await api.get<WritingTemplate[]>(`/ai/writing-templates/public?${params}`);
    return response.data;
  },

  async createWritingTemplate(data: WritingTemplateCreate): Promise<WritingTemplate> {
    const response = await api.post<WritingTemplate>('/ai/writing-templates', data);
    return response.data;
  },

  async updateWritingTemplate(id: string, data: WritingTemplateUpdate): Promise<WritingTemplate> {
    const response = await api.put<WritingTemplate>(`/ai/writing-templates/${id}`, data);
    return response.data;
  },

  async deleteWritingTemplate(id: string): Promise<void> {
    await api.delete(`/ai/writing-templates/${id}`);
  },
};
