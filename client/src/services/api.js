import axios from 'axios';

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!raw) {
    if (
      typeof window !== 'undefined' &&
      window.location.hostname === 'relydrop.vercel.app'
    ) {
      return 'https://relaydrop-back.onrender.com/api';
    }
    return '/api';
  }
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    return raw.endsWith('/api') ? raw : `${raw}/api`;
  }
  return raw;
}

export const API_BASE_URL = resolveApiBaseUrl();

export function getSocketBaseUrl() {
  const explicit = (import.meta.env.VITE_SOCKET_URL || '').trim().replace(/\/+$/, '');
  if (explicit) return explicit;
  if (API_BASE_URL.startsWith('http://') || API_BASE_URL.startsWith('https://')) {
    return API_BASE_URL.replace(/\/api$/, '');
  }
  return window.location.origin;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('relaydrop_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject({
      ...error,
      message,
      errors: error.response?.data?.errors || [],
      status: error.response?.status,
    });
  }
);
