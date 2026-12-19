import axios from 'axios';

const PRODUCTION_API_BASE = 'https://meridian-research-api.onrender.com/api';
const PRODUCTION_BACKEND_ORIGIN = 'https://meridian-research-api.onrender.com';

const normalizeApiBase = (rawVal) => {
  const fallback = import.meta.env.PROD ? PRODUCTION_API_BASE : '/api';
  const raw = String(rawVal || fallback).trim().replace(/\/+$/, '');
  if (!raw) return fallback;
  if (raw === '/api' || raw.endsWith('/api')) return raw;
  return `${raw}/api`;
};

const deriveBackendOrigin = (rawOrigin, apiBase) => {
  if (rawOrigin && String(rawOrigin).trim()) {
    return String(rawOrigin).trim().replace(/\/+$/, '');
  }
  if (apiBase.startsWith('http://') || apiBase.startsWith('https://')) {
    return apiBase.replace(/\/api$/i, '');
  }
  return import.meta.env.PROD ? PRODUCTION_BACKEND_ORIGIN : '';
};

export const API_BASE = normalizeApiBase(import.meta.env.VITE_API_BASE_URL);
export const BACKEND_ORIGIN = deriveBackendOrigin(import.meta.env.VITE_BACKEND_ORIGIN, API_BASE);

export const buildApiUrl = (routePath = '') => {
  const clean = String(routePath || '').replace(/^\/+/, '');
  const withoutDuplicatePrefix = clean.replace(/^api\/+/i, '');
  return withoutDuplicatePrefix ? `${API_BASE}/${withoutDuplicatePrefix}` : API_BASE;
};

let inMemoryAuthToken = '';

export const setAuthToken = (token = '') => {
  inMemoryAuthToken = token ? String(token).trim() : '';
};

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (inMemoryAuthToken && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${inMemoryAuthToken}`;
  }
  return config;
});

export const getErrorMessage = (error, fallback = 'An unexpected error occurred.') => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message) return error.message;
  return fallback;
};

export default api;
