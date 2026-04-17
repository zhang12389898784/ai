import api from './api';

export interface WritingStyleSettings {
  language_style: string;
  output_format: string;
  auto_continue: boolean;
  auto_continue_length: number;
  creativity: number;
  max_length: number;
}

export interface PrivacySettings {
  profile_visible: boolean;
  books_visible: boolean;
}

export interface UserSettings {
  id: string;
  user_id: string;
  writing_style: WritingStyleSettings;
  privacy: PrivacySettings;
  created_at: string;
  updated_at: string;
}

class UserSettingsService {
  async getUserSettings(): Promise<UserSettings> {
    const response = await api.get('/user/settings');
    return response.data;
  }

  async updateUserSettings(settings: {
    writing_style?: WritingStyleSettings;
    privacy?: PrivacySettings;
  }): Promise<UserSettings> {
    const response = await api.put('/user/settings', settings);
    return response.data;
  }

  async getWritingStyle(): Promise<WritingStyleSettings> {
    const response = await api.get('/user/settings/writing-style');
    return response.data;
  }
}

const userSettingsServiceInstance = new UserSettingsService();
export default userSettingsServiceInstance;
