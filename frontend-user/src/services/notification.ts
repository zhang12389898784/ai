import api from './api';

export type NotificationType =
  | 'share_approved'
  | 'share_rejected'
  | 'book_deleted'
  | 'user_disabled'
  | 'system_announcement';

export interface Notification {
  id: string;
  user_id: string | null;
  type: NotificationType;
  title: string;
  content: string;
  is_read: boolean;
  related_id: string | null;
  created_at: string;
}

export interface NotificationCount {
  count: number;
}

export const notificationService = {
  async getNotifications(
    skip = 0,
    limit = 50,
    unreadOnly = false
  ): Promise<Notification[]> {
    const params = new URLSearchParams({
      skip: skip.toString(),
      limit: limit.toString(),
      unread_only: unreadOnly.toString(),
    });
    const response = await api.get<Notification[]>(`/notifications?${params}`);
    return response.data;
  },

  async getNotificationCount(unreadOnly = false): Promise<number> {
    const params = new URLSearchParams({ unread_only: unreadOnly.toString() });
    const response = await api.get<NotificationCount>(`/notifications/count?${params}`);
    return response.data.count;
  },

  async markAsRead(notificationId: string): Promise<void> {
    await api.put(`/notifications/${notificationId}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await api.put('/notifications/read-all');
  },

  async deleteNotification(notificationId: string): Promise<void> {
    await api.delete(`/notifications/${notificationId}`);
  },

  async getSystemAnnouncements(
    skip = 0,
    limit = 20
  ): Promise<Notification[]> {
    const params = new URLSearchParams({
      skip: skip.toString(),
      limit: limit.toString(),
    });
    const response = await api.get<Notification[]>(`/notifications/announcements?${params}`);
    return response.data;
  },
};