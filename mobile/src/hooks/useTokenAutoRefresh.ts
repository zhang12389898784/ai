import { useEffect } from 'react';
import { authService } from '../services/auth';
import { useAuthStore } from '../store/useAuthStore';

export function useTokenAutoRefresh() {
  const token = useAuthStore((state) => state.token);
  const setAuth = useAuthStore((state) => state.setAuth);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (!token) return;

    let stopped = false;

    const refresh = async () => {
      try {
        const response = await authService.refreshToken();
        if (!stopped) {
          setAuth(response.access_token, response.user);
        }
      } catch (error) {
        if (!stopped) {
          console.error('Token 自动续期失败:', error);
          logout();
        }
      }
    };

    // 登录后先刷新一次，随后每 10 分钟自动刷新。
    refresh();
    const timer = setInterval(refresh, 10 * 60 * 1000);

    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [logout, setAuth, token]);
}

