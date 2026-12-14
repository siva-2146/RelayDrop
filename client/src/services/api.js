import axios from 'axios';

const PROD_RENDER_API = 'https://relaydrop-back.onrender.com/api';
const PROD_RENDER_SOCKET = 'https://relaydrop-back.onrender.com';

function isDeployedBrowserHost() {
  return (
    typeof window !== 'undefined' &&
    !['localhost', '127.0.0.1'].includes(window.location.hostname)
  );
}

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (isDeployedBrowserHost() && (!raw || raw.includes('localhost') || raw.includes('127.0.0.1'))) {
    if (window.location.hostname.endsWith('.vercel.app')) {
      return PROD_RENDER_API;
    }
  }
  if (!raw) return '/api';
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    return raw.endsWith('/api') ? raw : `${raw}/api`;
  }
  return raw;
}

export const API_BASE_URL = resolveApiBaseUrl();

export function getSocketBaseUrl() {
  const explicit = (import.meta.env.VITE_SOCKET_URL || '').trim().replace(/\/+$/, '');
  if (isDeployedBrowserHost() && explicit && (explicit.includes('localhost') || explicit.includes('127.0.0.1'))) {
    if (window.location.hostname.endsWith('.vercel.app')) {
      return PROD_RENDER_SOCKET;
    }
  }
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
