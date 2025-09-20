import axios, { AxiosInstance } from 'axios';
import { CaseData, Client, User } from './types';

// 創建 axios 實例
const axiosInstance: AxiosInstance = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 請求攔截器
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 響應攔截器
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API 響應類型
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  error?: string;
}

// API 方法
export interface Api {
  // 通用 HTTP 方法
  get: (url: string, config?: any) => Promise<any>;
  post: (url: string, data?: any, config?: any) => Promise<any>;
  put: (url: string, data?: any, config?: any) => Promise<any>;
  delete: (url: string, config?: any) => Promise<any>;

  // 用戶相關
  login: (username: string, password: string) => Promise<ApiResponse<{ token: string; user: User }>>;
  register: (data: { name: string; email: string; password: string; isLawyer: boolean }) => Promise<ApiResponse<User>>;
  getCurrentUser: () => Promise<ApiResponse<User>>;

  // 案件相關
  createCase: (data: Partial<CaseData>) => Promise<ApiResponse<CaseData>>;
  getCases: () => Promise<ApiResponse<CaseData[]>>;
  getCase: (id: string) => Promise<ApiResponse<CaseData>>;
  updateCase: (id: string, data: Partial<CaseData>) => Promise<ApiResponse<CaseData>>;
  deleteCase: (id: string) => Promise<ApiResponse<void>>;

  // 客戶相關
  createClient: (data: Partial<Client>) => Promise<ApiResponse<Client>>;
  getClients: () => Promise<ApiResponse<Client[]>>;
  getClient: (id: string) => Promise<ApiResponse<Client>>;
  updateClient: (id: string, data: Partial<Client>) => Promise<ApiResponse<Client>>;
  deleteClient: (id: string) => Promise<ApiResponse<void>>;
  checkClientName: (name: string) => Promise<ApiResponse<{ hasConflict: boolean; client?: Client }>>;
  searchClients: (query: string) => Promise<ApiResponse<Client[]>>;
  getClientRelatedCases: (id: string) => Promise<ApiResponse<any[]>>;
  
  // 獲取律師列表
  getLawyers: () => Promise<ApiResponse<User[]>>;

  // 添加客戶案件關聯
  addClientCase: (clientId: string, caseData: Partial<CaseData>) => Promise<ApiResponse<void>>;
}

// API 實現
const api: Api = {
  // 通用 HTTP 方法
  get: (url, config) => axiosInstance.get(url, config),
  post: (url, data, config) => axiosInstance.post(url, data, config),
  put: (url, data, config) => axiosInstance.put(url, data, config),
  delete: (url, config) => axiosInstance.delete(url, config),

  // 用戶相關
  login: (username, password) =>
    axiosInstance.post('/auth/login', { username, password }),
  register: (data) =>
    axiosInstance.post('/auth/register', data),
  getCurrentUser: () =>
    axiosInstance.get('/auth/me'),

  // 案件相關
  createCase: (data) =>
    axiosInstance.post('/cases', data),
  getCases: () =>
    axiosInstance.get('/cases'),
  getCase: (id) =>
    axiosInstance.get(`/cases/${id}`),
  updateCase: (id, data) =>
    axiosInstance.put(`/cases/${id}`, data),
  deleteCase: (id) =>
    axiosInstance.delete(`/cases/${id}`),

  // 客戶相關
  createClient: (data) =>
    axiosInstance.post('/clients', data),
  getClients: () =>
    axiosInstance.get('/clients'),
  getClient: (id) =>
    axiosInstance.get(`/clients/${id}`),
  updateClient: (id, data) =>
    axiosInstance.put(`/clients/${id}`, data),
  deleteClient: (id) =>
    axiosInstance.delete(`/clients/${id}`),
  checkClientName: (name) =>
    axiosInstance.get(`/clients/check-conflict?name=${encodeURIComponent(name)}`),
  searchClients: (query) =>
    axiosInstance.get(`/clients/search?query=${encodeURIComponent(query)}`),
  getClientRelatedCases: (id) =>
    axiosInstance.get(`/clients/${id}/cases`),
  
  // 獲取律師列表
  getLawyers: () =>
    axiosInstance.get('/users/lawyers'),

  // 添加客戶案件關聯
  addClientCase: (clientId, caseData) =>
    axiosInstance.post(`/clients/${clientId}/cases`, caseData),
};

export default api;
export { axiosInstance }; 