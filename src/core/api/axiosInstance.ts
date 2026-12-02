import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { secureStorage } from '../storage/secure_storage';
import { useAuthStore } from '../../store/useAuthStore';
import type { RefreshTokenResponseDto } from '../../features/auth/data/models/refresh_token.dto';
import { API_BASE_URL } from '../../constants/api';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: QueuedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((pending) => {
    if (error || !token) {
      pending.reject(error);
    } else {
      pending.resolve(token);
    }
  });
  failedQueue = [];
};

const clearSession = async () => {
  await secureStorage.clearTokens();
  useAuthStore.getState().clearAuth();
};

const isAuthEndpoint = (url?: string): boolean => {
  if (!url) return false;
  return (
    url.includes('/auth/login') ||
    url.includes('/auth/signup') ||
    url.includes('/auth/refresh')
  );
};

// Request Interceptor: attach Access Token
axiosInstance.interceptors.request.use(async (config) => {
  if (isAuthEndpoint(config.url)) {
    delete config.headers.Authorization;
  } else {
    const token =
      useAuthStore.getState().accessToken ??
      (await secureStorage.getAccessToken());

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  console.log('API Request:', config.method, config.url);

  return config;
});

// Response Interceptor: handle 401 & refresh Access Token
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('API response:', response.status);
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;
    console.log('API Error:', status);

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthEndpoint(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((newToken) => {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = await secureStorage.getRefreshToken();
      if (!refreshToken) {
        await clearSession();
        processQueue(error, null);
        return Promise.reject(error);
      }

      console.log('Refreshing access token...');
      const { data } = await axios.post<RefreshTokenResponseDto>(
        `${API_BASE_URL}/auth/refresh`,
        { refreshToken },
        {
          timeout: 30000,
          headers: { 'Content-Type': 'application/json' },
        },
      );

      const newAccessToken = data.accessToken ?? data.token;
      if (!newAccessToken) {
        throw new Error('Refresh response did not include an access token');
      }

      await secureStorage.saveAccessToken(newAccessToken);
      if (data.refreshToken) {
        await secureStorage.saveRefreshToken(data.refreshToken);
      }
      useAuthStore.getState().updateAccessToken(newAccessToken);

      processQueue(null, newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      await clearSession();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);
