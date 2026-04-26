import axios from 'axios';
import { env } from './env';

export const api = axios.create({
  baseURL: env.apiUrl,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

