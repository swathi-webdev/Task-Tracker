import axios from 'axios';

const TOKEN_STORAGE_KEY = 'taskflow_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    // Clear stale JWT and notify AuthContext when a protected endpoint rejects the token
    if (status === 401 && !isAuthAttempt && localStorage.getItem(TOKEN_STORAGE_KEY)) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem('taskflow_user');
      localStorage.removeItem('taskflow_expires_at');
      window.dispatchEvent(new CustomEvent('taskflow:unauthorized'));
    }

    return Promise.reject(error);
  }
);

export { TOKEN_STORAGE_KEY };
export default api;
