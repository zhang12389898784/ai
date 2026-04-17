import api from './api';

export type PublicUserInfo = {
  id: string;
  username: string;
  created_at?: string;
  is_owner: boolean;
  is_anonymous?: boolean;
}

export type UserShare = {
  id: string;
  book_id: string;
  book_title: string;
  description?: string;
  user_id: string;
  like_count: number;
  created_at: string;
  is_liked?: boolean;
}

const userPublicService = {
  async getUserPublicInfo(userId: string): Promise<PublicUserInfo> {
    const response = await api.get(`/users/${userId}/public`);
    return response.data;
  },

  async getUserShares(userId: string, skip: number = 0, limit: number = 20): Promise<UserShare[]> {
    const response = await api.get(`/users/${userId}/shares`, {
      params: { skip, limit }
    });
    return response.data;
  }
};

export default userPublicService;
