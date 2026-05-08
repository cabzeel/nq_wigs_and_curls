import axios from 'axios';

const api = axios.create({
  // Dev:  set VITE_API_URL=http://localhost:5000/api in frontend/.env
  // Prod: set VITE_API_URL=https://your-backend.vercel.app/api in Vercel env vars
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nq_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nq_token');
      localStorage.removeItem('nq_user');
    }
    return Promise.reject(err);
  }
);

export default api;
