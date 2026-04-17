import api from './api';

export interface LanguageStyle {
  id: string;
  name: string;
  description?: string;
  prompt: string;
  is_preset: boolean;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LanguageStyleCreate {
  name: string;
  description?: string;
  prompt: string;
}

export interface LanguageStyleUpdate {
  name?: string;
  description?: string;
  prompt?: string;
}

class LanguageStyleService {
  async getAllStyles(): Promise<LanguageStyle[]> {
    const response = await api.get('/language-styles');
    return response.data;
  }

  async getCustomStyles(): Promise<LanguageStyle[]> {
    const response = await api.get('/language-styles/custom');
    return response.data;
  }

  async createStyle(style: LanguageStyleCreate): Promise<LanguageStyle> {
    const response = await api.post('/language-styles', style);
    return response.data;
  }

  async updateStyle(id: string, style: LanguageStyleUpdate): Promise<LanguageStyle> {
    const response = await api.put(`/language-styles/${id}`, style);
    return response.data;
  }

  async deleteStyle(id: string): Promise<void> {
    await api.delete(`/language-styles/${id}`);
  }
}

const languageStyleService = new LanguageStyleService();
export default languageStyleService;
