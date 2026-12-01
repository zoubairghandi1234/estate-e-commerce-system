import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

/**
 * Axios instance prepared for the future FastAPI backend.
 * The current application uses local mock services, but every service
 * follows the same async signature so swapping the data layer is seamless.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('marocimmo_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.localStorage.removeItem('marocimmo_token');
    }
    return Promise.reject(error);
  },
);

export default api;
