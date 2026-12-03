import axios, { type AxiosRequestConfig } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshPromise: Promise<void> | null = null;

const clearSessionAndRedirect = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  const path = window.location.pathname;
  const isProtectedPath =
    path.startsWith('/admin') || path.startsWith('/portal') || path.startsWith('/chat');
  if (isProtectedPath && path !== '/login') {
    window.location.href = '/login';
  }
};

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (
      typeof window !== 'undefined' &&
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      const url = originalRequest.url || '';
      const isAuthEndpoint =
        url.includes('/Auth/login') ||
        url.includes('/Auth/google-login') ||
        url.includes('/Auth/refresh') ||
        url.includes('/Auth/logout');

      if (!isAuthEndpoint) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axiosClient
              .post('/Auth/refresh')
              .then(() => undefined)
              .finally(() => {
                refreshPromise = null;
              });
          }
          await refreshPromise;
          return axiosClient(originalRequest);
        } catch {
          clearSessionAndRedirect();
          return Promise.reject(error);
        }
      }

      clearSessionAndRedirect();
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
