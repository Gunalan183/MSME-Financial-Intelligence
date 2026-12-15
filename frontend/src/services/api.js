import axios from 'axios';

// All backend calls go through this client. Base URL can be overridden
// with VITE_API_URL; in dev the Vite proxy forwards /api to :8000.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('msme_token') || sessionStorage.getItem('msme_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('msme_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
