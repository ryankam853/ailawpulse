import axios from 'axios';
import { CaseData, Client } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 添加請求攔截器，自動添加 token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 添加響應攔截器
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 如果是認證錯誤，清除 token 並重定向到登入頁面
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

export const getCases = async (): Promise<CaseData[]> => {
  const response = await api.get('/cases');
  return response.data;
};

export const createCase = async (caseData: Partial<CaseData>): Promise<CaseData> => {
  const response = await api.post('/cases', caseData);
  return response.data;
};

export const updateCase = async (id: string, caseData: Partial<CaseData>): Promise<CaseData> => {
  const response = await api.put(`/cases/${id}`, caseData);
  return response.data;
};

export const deleteCase = async (id: string): Promise<void> => {
  await api.delete(`/cases/${id}`);
};

export const getClients = async (): Promise<Client[]> => {
  const response = await api.get('/clients');
  return response.data;
}; 