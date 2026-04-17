import { useState, useCallback, useEffect } from 'react';
import { notificationService } from '../services/notification';
import type { Notification } from '../services/notification';

interface UseNotificationsOptions {
  pollInterval?: number;
  onNotificationUpdate?: (count: number) => void;
}

export function useNotifications({
  pollInterval = 30000,
  onNotificationUpdate
}: UseNotificationsOptions = {}) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = useCallback(async () => {
    try {
      const [notifs, count] = await Promise.all([
        notificationService.getNotifications(0, 10),
        notificationService.getNotificationCount(true)
      ]);
      setNotifications(notifs);
      setUnreadCount(count);
      onNotificationUpdate?.(count);
    } catch (error) {
      console.error('加载通知失败:', error);
    }
  }, [onNotificationUpdate]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, pollInterval);
    return () => clearInterval(interval);
  }, [loadNotifications, pollInterval]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId);
      loadNotifications();
    } catch (error) {
      console.error('标记已读失败:', error);
    }
  }, [loadNotifications]);

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationService.markAllAsRead();
      loadNotifications();
    } catch (error) {
      console.error('全部标记已读失败:', error);
    }
  }, [loadNotifications]);

  return {
    notifications,
    unreadCount,
    loadNotifications,
    markAsRead,
    markAllAsRead,
  };
}