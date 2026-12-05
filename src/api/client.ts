import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse } from '../types/api';
import { clearSession, getAccessToken, getRefreshToken, setSession, getStoredUser } from '../utils/storage';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3005/api/v1';

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearSession();
    return null;
  }

  try {
    const { data } = await axios.post<ApiResponse<{
      accessToken: string;
      refreshToken: string;
      user: Record<string, unknown>;
    }>>(`${baseURL}/auth/refresh-token`, { refreshToken });

    if (!data.success || !data.data) {
      clearSession();
      return null;
    }

    const existing = getStoredUser();
    const user = (data.data.user ?? existing) as import('../types/api').PublicUser;
    if (user) {
      setSession(data.data.accessToken, data.data.refreshToken, user);
    }
    return data.data.accessToken;
  } catch {
    clearSession();
    return null;
  }
}

function shouldTryRefresh(error: AxiosError<ApiResponse>): boolean {
  const status = error.response?.status;
  const code = error.response?.data?.code;
  if (status !== 401) return false;
  if (code === 'TOKEN_REVOKED' || code === 'INVALID_TOKEN') return false;
  return code === 'TOKEN_EXPIRED';
}

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse>) => {
    const original = error.config as RetryConfig | undefined;
    if (!original || original._retry || !shouldTryRefresh(error)) {
      return Promise.reject(error);
    }

    original._retry = true;

    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }

    const newToken = await refreshPromise;
    if (!newToken) {
      return Promise.reject(error);
    }

    original.headers.Authorization = `Bearer ${newToken}`;
    return apiClient(original);
  }
);