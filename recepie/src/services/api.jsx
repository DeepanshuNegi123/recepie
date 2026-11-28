import axios from 'axios';

const API_ROOT = import.meta.env.VITE_API_URL || 'http://localhost:5003';

const api = axios.create({
  baseURL: `${API_ROOT}/api`,
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;