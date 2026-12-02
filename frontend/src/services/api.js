import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const ACCESS_KEY = 'marocimmo_access';
const REFRESH_KEY = 'marocimmo_refresh';

export function getAccessToken() {
  return window.localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  return window.localStorage.getItem(REFRESH_KEY);
}

export function setTokens({ accessToken, refreshToken }) {
  if (accessToken) window.localStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) window.localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function clearTokens() {
  window.localStorage.removeItem(ACCESS_KEY);
  window.localStorage.removeItem(REFRESH_KEY);
  window.localStorage.removeItem('marocimmo_token');
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

function readableMessage(error) {
  const detail = error.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    const first = detail[0];
    if (first?.msg) {
      return first.msg.replace(/^Value error,\s*/i, '').replace(/^String should have at least/,'Au moins');
    }
    return 'Données invalides.';
  }
  if (error.code === 'ECONNABORTED') return 'Le serveur met trop de temps à répondre.';
  if (!error.response) return 'Impossible de joindre le serveur. Vérifiez que l’API est démarrée.';
  return error.message || 'Une erreur est survenue.';
}

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

let refreshing = null;

async function refreshSession() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error('Session expirée.');
  const response = await axios.post(
    `${API_BASE_URL}/auth/refresh`,
    { refreshToken },
    { timeout: 15000 },
  );
  const data = response.data;
  setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
  return data.accessToken;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config || {};
    const status = error.response?.status;
    const isAuthCall = original.url?.includes('/auth/');
    if (status === 401 && !original._retried && !isAuthCall && getRefreshToken()) {
      original._retried = true;
      try {
        refreshing = refreshing || refreshSession();
        const token = await refreshing;
        refreshing = null;
        original.headers = { ...(original.headers || {}), Authorization: `Bearer ${token}` };
        return api(original);
      } catch (refreshError) {
        refreshing = null;
        clearTokens();
        window.dispatchEvent(new Event('marocimmo:session-expired'));
        return Promise.reject(new Error('Votre session a expiré. Reconnectez-vous.'));
      }
    }
    if (status === 401 && !isAuthCall) {
      clearTokens();
    }
    const normalized = new Error(readableMessage(error));
    normalized.status = status;
    return Promise.reject(normalized);
  },
);

export default api;
