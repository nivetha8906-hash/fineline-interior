import axios from 'axios';

export const TOKEN_KEY = 'fineline_token';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthCall = error.config?.url?.includes('/auth/login');

    // An expired or revoked token should send the admin back to the login page.
    if (status === 401 && !isAuthCall && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new CustomEvent('fineline:session-expired'));
    }

    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'The request timed out. Please try again.'
        : error.message === 'Network Error'
        ? 'Cannot reach the server. Is the backend running?'
        : 'Something went wrong. Please try again.');

    return Promise.reject({ ...error, message, status, details: error.response?.data?.details });
  }
);

export default apiClient;
