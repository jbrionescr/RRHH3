import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

// Automatically add token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rrhh_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
