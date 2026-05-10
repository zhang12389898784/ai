import axios from 'axios';
import { NativeModules, Platform } from 'react-native';
import Constants from 'expo-constants';
import { useAuthStore } from '../store/useAuthStore';

const API_PORT = '8000';
const API_PREFIX = '/api';

function getHostFromBundleURL(): string | null {
  const scriptURL = (NativeModules as { SourceCode?: { scriptURL?: string } }).SourceCode?.scriptURL;
  if (!scriptURL) return null;
  try {
    return new URL(scriptURL).hostname;
  } catch {
    return null;
  }
}

function getHostFromExpoConstants(): string | null {
  const candidates: Array<string | undefined> = [
    Constants.expoConfig?.hostUri,
    (Constants as unknown as { manifest?: { debuggerHost?: string } }).manifest?.debuggerHost,
    (
      Constants as unknown as {
        manifest2?: { extra?: { expoClient?: { hostUri?: string } } };
      }
    ).manifest2?.extra?.expoClient?.hostUri,
  ];

  for (const uri of candidates) {
    if (!uri) continue;
    const host = uri.split(':')[0]?.trim();
    if (host) return host;
  }
  return null;
}

function isLikelyLocalHost(host: string): boolean {
  if (host === 'localhost' || host === '127.0.0.1') return true;
  if (/^10\.\d+\.\d+\.\d+$/.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(host)) return true;
  if (/^192\.168\.\d+\.\d+$/.test(host)) return true;
  return false;
}

function resolveBaseURL(): string {
  // 直接返回配置好的线上后端接口
  return 'https://zcx.chenyi.qzz.io/api';
}

export const BASE_URL = resolveBaseURL();

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const refreshClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器：从全局状态注入 Token
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：登录过期时清理本地状态
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as { _retry?: boolean; headers?: Record<string, string> };
    const store = useAuthStore.getState();
    const currentToken = store.token;

    if (error.response?.status === 401 && currentToken && !originalRequest?._retry) {
      originalRequest._retry = true;
      try {
        const refreshResponse = await refreshClient.post('/auth/refresh', null, {
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        });
        const { access_token, user } = refreshResponse.data as { access_token: string; user: any };
        useAuthStore.getState().setAuth(access_token, user);
        originalRequest.headers = {
          ...(originalRequest.headers || {}),
          Authorization: `Bearer ${access_token}`,
        };
        return apiClient(originalRequest);
      } catch (refreshError) {
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export default apiClient;
