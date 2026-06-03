import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

const store = {
  get access() { return localStorage.getItem('twz_access'); },
  get refresh() { return localStorage.getItem('twz_refresh'); },
  set({ accessToken, refreshToken }) {
    if (accessToken) localStorage.setItem('twz_access', accessToken);
    if (refreshToken) localStorage.setItem('twz_refresh', refreshToken);
  },
  clear() { localStorage.removeItem('twz_access'); localStorage.removeItem('twz_refresh'); localStorage.removeItem('twz_user'); },
};
export const tokenStore = store;

api.interceptors.request.use((config) => {
  const t = store.access;
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

// Transparent access-token refresh on 401.
let refreshing = null;
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    if (status === 401 && !original._retry && store.refresh && !original.url.includes('/auth/')) {
      original._retry = true;
      try {
        refreshing = refreshing || axios.post(`${API_URL}/auth/refresh`, { refreshToken: store.refresh });
        const { data } = await refreshing;
        refreshing = null;
        store.set(data.data);
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original);
      } catch (e) {
        refreshing = null;
        store.clear();
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);

export const getError = (e) =>
  e?.response?.data?.error?.message ||
  e?.response?.data?.error?.details?.[0]?.message ||
  e?.message ||
  'Something went wrong';

// Download helper for report exports (handles blob + filename).
export async function downloadFile(path, params, fallbackName) {
  const res = await api.get(path, { params, responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = fallbackName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
