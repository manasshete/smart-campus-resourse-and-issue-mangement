import axios from 'axios';

/**
 * Normalize VITE_API_URL so callers can use `/api/...` paths consistently.
 * - Wrong: http://localhost:5000/api + /api/auth/login → .../api/api/auth (404)
 * - OK: http://localhost:5000 + /api/auth/login
 */
export function normalizeApiBase(raw) {
  let u = (raw ?? '').trim();
  if (!u) return '';
  u = u.replace(/\/+$/, '');
  if (u.endsWith('/api')) u = u.slice(0, -4).replace(/\/+$/, '');
  return u;
}

const baseURL = normalizeApiBase(import.meta.env.VITE_API_URL || '');

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

let tokenGetter = () => null;

/** @type {null | ((t: string | null) => void)} */
let tokenSetter = null;

export function setAuthTokenGetter(fn) {
  tokenGetter = fn;
}

export function setAuthTokenSetter(fn) {
  tokenSetter = fn;
}

api.interceptors.request.use((config) => {
  const t = tokenGetter?.();
  if (t) {
    config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});

let refreshing = null;

async function refreshAccessToken() {
  const prefix = baseURL ? `${baseURL}` : '';
  const res = await axios.post(`${prefix}/api/auth/refresh-token`, {}, {
    baseURL: baseURL || undefined,
    withCredentials: true,
  });
  const accessToken = res.data?.data?.accessToken ?? null;
  tokenSetter?.(accessToken);
  return accessToken;
}

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const url = original?.url || '';

    if (
      status !== 401 ||
      original.__retry ||
      url.includes('/auth/refresh-token') ||
      url.includes('/auth/login')
    ) {
      throw error;
    }

    original.__retry = true;

    try {
      if (!refreshing)
        refreshing = refreshAccessToken().finally(() => {
          refreshing = null;
        });
      const newToken = await refreshing;
      if (!newToken) throw error;
      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original);
    } catch {
      tokenSetter?.(null);
      throw error;
    }
  }
);
