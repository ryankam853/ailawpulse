import axios from 'axios';
import { 
  UserActivityLog,
  LogAction,
  LogModule,
  LogStatus,
  ActivityLogListResponse,
  ActivityLogStats
} from '../types';
import type { paths, components } from '../types/api';
import type { UserDto } from '../types/user';

const API_URL = (import.meta as any).env?.VITE_API_BASE_URL ? `${(import.meta as any).env.VITE_API_BASE_URL}/api` : 'http://localhost:3000/api';

// 創建 axios 實例
export const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 創建文件上傳專用的 axios 實例
export const fileUploadInstance = axios.create({
  baseURL: API_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'multipart/form-data'
  }
});

// 添加請求攔截器
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('發送請求:', config.url, 'params:', config.params, 'data:', config.data);
    return config;
  },
  (error) => {
    console.error('請求錯誤:', error);
    return Promise.reject(error);
  }
);

// 為文件上傳實例添加請求攔截器
fileUploadInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('發送文件上傳請求:', config.url);
    return config;
  },
  (error) => {
    console.error('文件上傳請求錯誤:', error);
    return Promise.reject(error);
  }
);

// 添加響應攔截器
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('收到響應:', response.config.url, 'data:', response.data, 'type:', typeof response.data, 'isArray:', Array.isArray(response.data));
    
    // 檢查響應中的錯誤信息（即使 HTTP 狀態碼是 200）
    if (response.data && typeof response.data === 'object' && response.data.message) {
      if (response.data.message.includes('認證令牌') || response.data.message.includes('未提供認證令牌')) {
        console.error('Authentication error in response:', response.data);
        localStorage.removeItem('token');
        // 將認證錯誤轉換為 Promise rejection
        return Promise.reject(new Error(response.data.message));
      }
    }
    
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      const errorMessage = error.response?.data?.error?.message || error.response?.data?.message || '';
      
      // 只有在不是管理員密碼錯誤時才清除令牌
      if (!errorMessage.includes('管理員密碼錯誤')) {
        localStorage.removeItem('token');
      }
    }
    console.error('響應錯誤:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// 為文件上傳實例添加響應攔截器
fileUploadInstance.interceptors.response.use(
  (response) => {
    console.log('收到文件上傳響應:', response.config.url);
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
    }
    console.error('文件上傳響應錯誤:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

const api = {
  // 基本 HTTP 方法
  get: async (url: string, config?: any) => {
    return axiosInstance.get(url, config);
  },
  
  post: async (url: string, data?: any, config?: any) => {
    return axiosInstance.post(url, data, config);
  },
  
  put: async (url: string, data?: any, config?: any) => {
    return axiosInstance.put(url, data, config);
  },
  
  delete: async (url: string, config?: any) => {
    return axiosInstance.delete(url, config);
  },

  // 用戶相關
  login: async (username: string, password: string) => {
    try {
      console.log('發送登入請求到:', `${API_URL}/auth/login`);
      const response = await axiosInstance.post('/auth/login', {
        username,
        password
      });
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      console.log('登入成功:', response.data);
      return response.data;
    } catch (error) {
      console.error('登入失敗:', error);
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.message || '登入失敗');
      }
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await axiosInstance.get('/auth/me');
      console.log('getCurrentUser response:', response.data);
      // 處理標準化響應格式
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      // 兼容舊格式
      return response.data;
    } catch (error) {
      console.error('獲取當前用戶失敗:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      const response = await axiosInstance.post('/auth/logout');
      return response.data;
    } catch (error) {
      console.error('登出失敗:', error);
      throw error;
    }
  },

  getLawyers: async () => {
    try {
      const response = await axiosInstance.get('/users/lawyers');
      return response.data;
    } catch (error) {
      console.error('獲取律師列表失敗:', error);
      throw error;
    }
  },

  getUsers: async (params?: {
    role?: string;
    limit?: number;
    page?: number;
    search?: string;
  }): Promise<
    | { success: boolean; data: { users: components['schemas']['User'][]; pagination?: { page: number; limit: number; total: number; totalPages: number } } }
    | { users: components['schemas']['User'][]; total?: number; page?: number; limit?: number; totalPages?: number }
    | components['schemas']['User'][]
  > => {
    try {
      const response = await axiosInstance.get('/users', { params });
      return response.data as any;
    } catch (error) {
      console.error('獲取用戶列表失敗:', error);
      throw error;
    }
  },

  // 獲取簡化用戶列表（用於消息接收者選擇等場景）
  getUsersForSelection: async () => {
    try {
      const response = await axiosInstance.get('/users/list');
      return response.data;
    } catch (error) {
      console.error('獲取用戶選擇列表失敗:', error);
      throw error;
    }
  },

  createUser: async (data: {
    username: string;
    name: string;
    email?: string;
    password: string;
    role: 'ADMIN' | 'LAWYER' | 'STAFF';
    isLawyer?: boolean;
  }): Promise<{ success?: boolean; data?: { user?: UserDto } } | components['schemas']['User']> => {
    try {
      const response = await axiosInstance.post('/users/register', data);
      return response.data as any;
    } catch (error) {
      console.error('創建用戶失敗:', error);
      throw error;
    }
  },

  updateUser: async (id: string, data: any): Promise<{ success?: boolean; data?: UserDto } | components['schemas']['User']> => {
    try {
      const response = await axiosInstance.put(`/users/${id}`, data);
      return response.data as any;
    } catch (error) {
      console.error('更新用戶失敗:', error);
      throw error;
    }
  },

  deleteUser: async (id: string, adminPassword: string): Promise<{ success?: boolean; data?: any; message?: string }> => {
    try {
      const response = await axiosInstance.delete(`/users/${id}`, {
        data: { adminPassword }
      });
      return response.data as any;
    } catch (error) {
      console.error('刪除用戶失敗:', error);
      throw error;
    }
  },

  // 案件相關
  getCases: async (params?: {
    limit?: number;
    page?: number;
    search?: string;
    status?: string;
    type?: string;
  }): Promise<
    | { success: boolean; data: { cases: any[]; pagination?: { page: number; limit: number; total: number; totalPages: number } } }
    | { cases: any[]; total?: number; page?: number; limit?: number; totalPages?: number }
    | any[]
  > => {
    try {
      const response = await axiosInstance.get('/cases', { params });
      return response.data as any;
    } catch (error) {
      console.error('獲取案件列表失敗:', error);
      throw error;
    }
  },

  getCaseById: async (id: string): Promise<{ success?: boolean; data?: any } | any> => {
    try {
      const response = await axiosInstance.get(`/cases/${id}`);
      return response.data as any;
    } catch (error) {
      console.error('獲取案件詳情失敗:', error);
      throw error;
    }
  },

  getCaseByFileNumber: async (fileNumber: string) => {
    try {
      const response = await axiosInstance.get(`/cases/file/${encodeURIComponent(fileNumber)}`);
      return response.data;
    } catch (error) {
      console.error('根據檔案編號搜索案件失敗:', error);
      throw error;
    }
  },

  createCase: async (data: {
    name: string;
    caseNumber: string;
    fileNumber: string;
    opposingParty: string;
    status: 'ACTIVE' | 'ARCHIVED' | 'CLOSED' | 'PENDING' | 'IN_PROGRESS' | 'ON_HOLD';
    type: 'CIVIL' | 'CRIMINAL' | 'CORPORATE' | 'FAMILY' | 'OTHER';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    source: 'WALK_IN' | 'REFERRAL' | 'WEBSITE' | 'ADVERTISEMENT';
    description?: string;
    startDate: string;
    expectedEndDate?: string;
    actualEndDate?: string;
    lawyerId: string;
    clientId: string;
    coLawyerIds?: string[];
    court?: string;
    judge?: string;
    courtNumber?: string;
    totalFee?: number;
    paidAmount?: number;
  }): Promise<{ success?: boolean; data?: { case?: any } } | any> => {
    try {
      const response = await axiosInstance.post('/cases', data);
      return response.data as any;
    } catch (error) {
      console.error('創建案件失敗:', error);
      throw error;
    }
  },

  updateCase: async (id: string, caseData: any): Promise<{ success?: boolean; data?: any } | any> => {
    try {
      const response = await axiosInstance.put(`/cases/${id}`, caseData);
      return response.data as any;
    } catch (error) {
      console.error('更新案件失敗:', error);
      throw error;
    }
  },

  deleteCase: async (id: string): Promise<{ success?: boolean; message?: string } | any> => {
    try {
      const response = await axiosInstance.delete(`/cases/${id}`);
      return response.data as any;
    } catch (error) {
      console.error('刪除案件失敗:', error);
      throw error;
    }
  },

  // 客戶相關
  getClients: async (params?: {
    limit?: number;
    page?: number;
    search?: string;
    name?: string;
  }): Promise<
    | { success: boolean; data: { clients: any[]; pagination?: { page: number; limit: number; total: number; totalPages: number } } }
    | { clients: any[]; total?: number; page?: number; limit?: number; totalPages?: number }
    | any[]
  > => {
    try {
      const response = await axiosInstance.get('/clients', { params });
      return response.data as any;
    } catch (error) {
      console.error('獲取客戶列表失敗:', error);
      throw error;
    }
  },

  getClient: async (id: string): Promise<{ success?: boolean; data?: any } | any> => {
    try {
      const response = await axiosInstance.get(`/clients/${id}`);
      return response.data as any;
    } catch (error) {
      console.error('獲取客戶詳情失敗:', error);
      throw error;
    }
  },

  createClient: async (data: any): Promise<{ success?: boolean; data?: { client?: any } } | any> => {
    try {
      const response = await axiosInstance.post('/clients', data);
      return response.data as any;
    } catch (error) {
      console.error('創建客戶失敗:', error);
      throw error;
    }
  },

  updateClient: async (id: string, data: any): Promise<{ success?: boolean; data?: any } | any> => {
    try {
      const response = await axiosInstance.put(`/clients/${id}`, data);
      return response.data as any;
    } catch (error) {
      console.error('更新客戶失敗:', error);
      throw error;
    }
  },

  deleteClient: async (id: string): Promise<{ success?: boolean; message?: string } | any> => {
    try {
      const response = await axiosInstance.delete(`/clients/${id}`);
      return response.data as any;
    } catch (error) {
      console.error('刪除客戶失敗:', error);
      throw error;
    }
  },

  getClientRelatedCases: async (clientId: string) => {
    try {
      const response = await axiosInstance.get(`/clients/${clientId}/cases`);
      return response.data;
    } catch (error) {
      console.error('獲取客戶關聯案件失敗:', error);
      throw error;
    }
  },

  searchClients: async (query: string) => {
    try {
      const response = await axiosInstance.get('/clients', {
        params: { search: query, limit: 50 }
      });
      return response.data;
    } catch (error) {
      console.error('搜索客戶失敗:', error);
      throw error;
    }
  },

  checkClientConflict: async (name: string) => {
    try {
      const response = await axiosInstance.get('/clients/check-conflict', {
        params: { name }
      });
      return response.data;
    } catch (error) {
      console.error('檢查客戶衝突失敗:', error);
      throw error;
    }
  },

  getCase: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/cases/${id}`);
      return response.data;
    } catch (error) {
      console.error('獲取案件詳情失敗:', error);
      throw error;
    }
  },

  // 文件相關
  getDocuments: async (params?: {
    caseId?: string;
    clientId?: string;
    type?: string;
    search?: string;
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) => {
    try {
      const response = await axiosInstance.get('/documents', { params });
      return response.data;
    } catch (error) {
      console.error('獲取文件列表失敗:', error);
      throw error;
    }
  },

  getDocumentById: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/documents/${id}`);
      return response.data;
    } catch (error) {
      console.error('獲取文件詳情失敗:', error);
      throw error;
    }
  },

  uploadDocument: async (data: FormData) => {
    try {
      const response = await fileUploadInstance.post('/documents', data);
      return response.data;
    } catch (error) {
      console.error('上傳文件失敗:', error);
      throw error;
    }
  },

  updateDocument: async (id: string, data: {
    title?: string;
    description?: string;
    type?: string;
  }) => {
    try {
      const response = await axiosInstance.put(`/documents/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('更新文件失敗:', error);
      throw error;
    }
  },

  deleteDocument: async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/documents/${id}`);
      return response.data;
    } catch (error) {
      console.error('刪除文件失敗:', error);
      throw error;
    }
  },

  downloadDocument: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/documents/${id}/download`, {
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('下載文件失敗:', error);
      throw error;
    }
  },

  previewDocument: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/documents/${id}/download`, {
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('預覽文件失敗:', error);
      throw error;
    }
  },

  getDocumentStats: async () => {
    try {
      const response = await axiosInstance.get('/documents/stats');
      return response.data;
    } catch (error) {
      console.error('獲取文件統計失敗:', error);
      throw error;
    }
  },

  // 費用管理相關
  getExpenses: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    try {
      const response = await axiosInstance.get('/expenses', { params });
      return response.data;
    } catch (error) {
      console.error('獲取費用記錄失敗:', error);
      throw error;
    }
  },

  getExpenseById: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/expenses/${id}`);
      return response.data;
    } catch (error) {
      console.error('獲取費用記錄詳情失敗:', error);
      throw error;
    }
  },

  createExpense: async (data: {
    type: 'INCOME' | 'EXPENSE';
    amount: number;
    description: string;
    date: string;
  }) => {
    try {
      const response = await axiosInstance.post('/expenses', data);
      return response.data;
    } catch (error) {
      console.error('創建費用記錄失敗:', error);
      throw error;
    }
  },

  updateExpense: async (id: string, data: {
    type?: 'INCOME' | 'EXPENSE';
    amount?: number;
    description?: string;
    date?: string;
  }) => {
    try {
      const response = await axiosInstance.put(`/expenses/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('更新費用記錄失敗:', error);
      throw error;
    }
  },

  deleteExpense: async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/expenses/${id}`);
      return response.data;
    } catch (error) {
      console.error('刪除費用記錄失敗:', error);
      throw error;
    }
  },

  getExpenseStats: async () => {
    try {
      const response = await axiosInstance.get('/expenses/stats');
      return response.data;
    } catch (error) {
      console.error('獲取費用統計失敗:', error);
      throw error;
    }
  },

  // 新的財務管理相關 API
  getFinancialRecords: async (params?: {
    page?: number;
    limit?: number;
    type?: string;
    search?: string;
    caseId?: string;
    clientId?: string;
    lawyerId?: string;
    intermediaryId?: string;
    startDate?: string;
    endDate?: string;
    isCommission?: boolean;
  }) => {
    try {
      const response = await axiosInstance.get('/financial', { params });
      return response.data;
    } catch (error) {
      console.error('獲取財務記錄失敗:', error);
      throw error;
    }
  },

  createFinancialRecord: async (data: {
    type: string;
    amount: number;
    description: string;
    date: string;
    caseId?: string;
    clientId?: string;
    lawyerId?: string;
    intermediaryId?: string;
    // 新增備用金相關欄位
    isFromReserve?: boolean;
    reserveId?: string;
  }) => {
    try {
      const response = await axiosInstance.post('/financial', data);
      return response.data;
    } catch (error) {
      console.error('創建財務記錄失敗:', error);
      throw error;
    }
  },

  updateFinancialRecord: async (id: string, data: any) => {
    try {
      const response = await axiosInstance.put(`/financial/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('更新財務記錄失敗:', error);
      throw error;
    }
  },

  deleteFinancialRecord: async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/financial/${id}`);
      return response.data;
    } catch (error) {
      console.error('刪除財務記錄失敗:', error);
      throw error;
    }
  },

  getFinancialStats: async (params?: {
    startDate?: string;
    endDate?: string;
    caseId?: string;
    clientId?: string;
    lawyerId?: string;
  }) => {
    try {
      const response = await axiosInstance.get('/financial/stats', { params });
      return response.data;
    } catch (error) {
      console.error('獲取財務統計失敗:', error);
      throw error;
    }
  },

  // 導出案件支出記錄 PDF
  exportCaseExpensesPDF: async (caseId: string) => {
    try {
      console.log('開始導出案件支出記錄 PDF，案件 ID：', caseId);

      // 獲取 token
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('未登入，無法導出 PDF');
      }

      // 調用後端 API 生成 PDF
      const response = await axios.get(`${API_URL}/financial/case/${caseId}/expenses/export/pdf`, {
        responseType: 'blob',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // 創建下載連結
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      // 創建下載元素
      const link = document.createElement('a');
      link.href = url;
      link.download = `支出記錄_${new Date().toLocaleDateString('zh-TW').replace(/\//g, '-')}.pdf`;
      
      // 觸發下載
      document.body.appendChild(link);
      link.click();
      
      // 清理
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      console.log('支出記錄 PDF 下載完成');

    } catch (error) {
      console.error('導出支出記錄 PDF 失敗:', error);
      throw error;
    }
  },

  // 中介人管理相關 API
  getIntermediaries: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    isActive?: boolean;
  }) => {
    try {
      const response = await axiosInstance.get('/intermediaries', { params });
      return response.data;
    } catch (error) {
      console.error('獲取中介人列表失敗:', error);
      throw error;
    }
  },

  getActiveIntermediaries: async () => {
    try {
      const response = await axiosInstance.get('/intermediaries/active');
      return response.data;
    } catch (error) {
      console.error('獲取啟用中介人列表失敗:', error);
      throw error;
    }
  },

  createIntermediary: async (data: {
    name: string;
    phone?: string;
    email?: string;
    bankAccount?: string;
    bankName?: string;
    commissionRate: number;
    notes?: string;
  }) => {
    try {
      const response = await axiosInstance.post('/intermediaries', data);
      return response.data;
    } catch (error) {
      console.error('創建中介人失敗:', error);
      throw error;
    }
  },

  updateIntermediary: async (id: string, data: any) => {
    try {
      const response = await axiosInstance.put(`/intermediaries/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('更新中介人失敗:', error);
      throw error;
    }
  },

  deleteIntermediary: async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/intermediaries/${id}`);
      return response.data;
    } catch (error) {
      console.error('刪除中介人失敗:', error);
      throw error;
    }
  },

  getIntermediaryDetails: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/intermediaries/${id}`);
      return response.data;
    } catch (error) {
      console.error('獲取中介人詳情失敗:', error);
      throw error;
    }
  },

  // 備用金管理相關 API
  getReserves: async (params?: {
    page?: number;
    limit?: number;
    caseId?: string;
    clientId?: string;
    status?: string;
    search?: string;
  }) => {
    try {
      const response = await axiosInstance.get('/reserves', { params });
      return response.data;
    } catch (error) {
      console.error('獲取備用金列表失敗:', error);
      throw error;
    }
  },

  getReserve: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/reserves/${id}`);
      return response.data;
    } catch (error) {
      console.error('獲取備用金詳情失敗:', error);
      throw error;
    }
  },

  createReserve: async (data: {
    caseId: string;
    clientId: string;
    initialAmount: number;
    description?: string;
    receivedDate: string;
    notes?: string;
  }) => {
    try {
      const response = await axiosInstance.post('/reserves', data);
      return response.data;
    } catch (error) {
      console.error('創建備用金記錄失敗:', error);
      throw error;
    }
  },

  updateReserve: async (id: string, data: {
    description?: string;
    notes?: string;
    status?: string;
  }) => {
    try {
      const response = await axiosInstance.put(`/reserves/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('更新備用金記錄失敗:', error);
      throw error;
    }
  },

  addToReserve: async (id: string, data: {
    amount: number;
    description?: string;
  }) => {
    try {
      const response = await axiosInstance.post(`/reserves/${id}/add`, data);
      return response.data;
    } catch (error) {
      console.error('追加備用金失敗:', error);
      throw error;
    }
  },

  refundReserve: async (id: string, data: {
    refundAmount?: number;
    description?: string;
  }) => {
    try {
      const response = await axiosInstance.post(`/reserves/${id}/refund`, data);
      return response.data;
    } catch (error) {
      console.error('退還備用金失敗:', error);
      throw error;
    }
  },

  deleteReserve: async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/reserves/${id}`);
      return response.data;
    } catch (error) {
      console.error('刪除備用金記錄失敗:', error);
      throw error;
    }
  },

  getReserveStats: async () => {
    try {
      const response = await axiosInstance.get('/reserves/stats');
      return response.data;
    } catch (error) {
      console.error('獲取備用金統計失敗:', error);
      throw error;
    }
  },

  getCaseActiveReserves: async (caseId: string) => {
    try {
      const response = await axiosInstance.get(`/reserves/case/${caseId}/active`);
      return response.data;
    } catch (error) {
      console.error('獲取案件備用金失敗:', error);
      throw error;
    }
  },

  mergeCaseReserves: async (caseId: string, data?: {
    description?: string;
  }) => {
    try {
      const response = await axiosInstance.post(`/reserves/case/${caseId}/merge`, data || {});
      return response.data;
    } catch (error) {
      console.error('合併案件備用金失敗:', error);
      throw error;
    }
  },

  getReserveTransactions: async (reserveId: string, params?: {
    page?: number;
    limit?: number;
  }) => {
    try {
      const response = await axiosInstance.get(`/reserves/${reserveId}/transactions`, { params });
      return response.data;
    } catch (error) {
      console.error('獲取備用金異動記錄失敗:', error);
      throw error;
    }
  },

  getCaseReserveTransactions: async (caseId: string, params?: {
    page?: number;
    limit?: number;
  }) => {
    try {
      const response = await axiosInstance.get(`/reserves/case/${caseId}/transactions`, { params });
      return response.data;
    } catch (error) {
      console.error('獲取案件備用金異動記錄失敗:', error);
      throw error;
    }
  },

  // 澳門假期管理相關 API
  initMacauHolidays: async () => {
    try {
      const response = await axiosInstance.post('/macau-holidays/init');
      return response.data;
    } catch (error) {
      console.error('初始化澳門假期數據失敗:', error);
      throw error;
    }
  },

  getMacauHolidays: async (params?: {
    year?: number;
    month?: number;
    startDate?: string;
    endDate?: string;
  }) => {
    try {
      const response = await axiosInstance.get('/macau-holidays', { params });
      return response.data;
    } catch (error) {
      console.error('獲取澳門假期列表失敗:', error);
      throw error;
    }
  },

  checkMacauHoliday: async (date: string) => {
    try {
      const response = await axiosInstance.get(`/macau-holidays/check/${date}`);
      return response.data;
    } catch (error) {
      console.error('檢查澳門假期失敗:', error);
      throw error;
    }
  },

  getMacauHolidayStats: async () => {
    try {
      const response = await axiosInstance.get('/macau-holidays/stats');
      return response.data;
    } catch (error) {
      console.error('獲取假期統計失敗:', error);
      throw error;
    }
  },

  // 新增假期
  createMacauHoliday: async (data: {
    name: string;
    nameEn?: string;
    date: string;
    type: 'PUBLIC' | 'TRADITIONAL' | 'SPECIAL';
    description?: string;
    isRecurring?: boolean;
  }) => {
    try {
      const response = await axiosInstance.post('/macau-holidays', data);
      return response.data;
    } catch (error) {
      console.error('創建假期失敗:', error);
      throw error;
    }
  },

  // 更新假期
  updateMacauHoliday: async (id: string, data: {
    name?: string;
    nameEn?: string;
    date?: string;
    type?: 'PUBLIC' | 'TRADITIONAL' | 'SPECIAL';
    description?: string;
    isRecurring?: boolean;
  }) => {
    try {
      const response = await axiosInstance.put(`/macau-holidays/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('更新假期失敗:', error);
      throw error;
    }
  },

  // 刪除假期
  deleteMacauHoliday: async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/macau-holidays/${id}`);
      return response.data;
    } catch (error) {
      console.error('刪除假期失敗:', error);
      throw error;
    }
  },

  // 獲取可用年份列表
  getAvailableYears: async () => {
    try {
      const response = await axiosInstance.get('/macau-holidays/years');
      return response.data;
    } catch (error) {
      console.error('獲取年份列表失敗:', error);
      throw error;
    }
  },

  // 從指定年份複製假期
  copyHolidaysFromYear: async (data: {
    sourceYear: number;
    targetYear: number;
  }) => {
    try {
      const response = await axiosInstance.post('/macau-holidays/copy', data);
      return response.data;
    } catch (error) {
      console.error('複製假期失敗:', error);
      throw error;
    }
  },

  // 清空指定年份假期
  clearYearHolidays: async (year: number) => {
    try {
      const response = await axiosInstance.delete(`/macau-holidays/year/${year}`);
      return response.data;
    } catch (error) {
      console.error('清空年份假期失敗:', error);
      throw error;
    }
  },

  // 司法假期管理相關 API
  initJudicialVacations: async () => {
    try {
      const response = await axiosInstance.post('/judicial-vacations/initialize');
      return response.data;
    } catch (error) {
      console.error('初始化司法假期數據失敗:', error);
      throw error;
    }
  },

  getJudicialVacations: async (params?: {
    year?: number;
    type?: string;
    isActive?: boolean;
  }) => {
    try {
      const response = await axiosInstance.get('/judicial-vacations', { params });
      return response.data;
    } catch (error) {
      console.error('獲取司法假期列表失敗:', error);
      throw error;
    }
  },

  createJudicialVacation: async (data: {
    name: string;
    nameEn?: string;
    startDate: string;
    endDate: string;
    type: 'CHRISTMAS_NEW_YEAR' | 'LUNAR_NEW_YEAR' | 'EASTER' | 'SUMMER' | 'ANNUAL' | 'SPECIAL';
    description?: string;
    year?: number;
    isActive?: boolean;
  }) => {
    try {
      const response = await axiosInstance.post('/judicial-vacations', data);
      return response.data;
    } catch (error) {
      console.error('創建司法假期失敗:', error);
      throw error;
    }
  },

  updateJudicialVacation: async (id: string, data: {
    name?: string;
    nameEn?: string;
    startDate?: string;
    endDate?: string;
    type?: 'CHRISTMAS_NEW_YEAR' | 'LUNAR_NEW_YEAR' | 'EASTER' | 'SUMMER' | 'ANNUAL' | 'SPECIAL';
    description?: string;
    isActive?: boolean;
  }) => {
    try {
      const response = await axiosInstance.put(`/judicial-vacations/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('更新司法假期失敗:', error);
      throw error;
    }
  },

  deleteJudicialVacation: async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/judicial-vacations/${id}`);
      return response.data;
    } catch (error) {
      console.error('刪除司法假期失敗:', error);
      throw error;
    }
  },

  getJudicialVacationStats: async () => {
    try {
      const response = await axiosInstance.get('/judicial-vacations/stats');
      return response.data;
    } catch (error) {
      console.error('獲取司法假期統計失敗:', error);
      throw error;
    }
  },

  checkJudicialVacation: async (date: string) => {
    try {
      const response = await axiosInstance.get(`/judicial-vacations/check/${date}`);
      return response.data;
    } catch (error) {
      console.error('檢查司法假期失敗:', error);
      throw error;
    }
  },

  getAvailableVacationYears: async () => {
    try {
      const response = await axiosInstance.get('/judicial-vacations/years');
      return response.data;
    } catch (error) {
      console.error('獲取司法假期年份列表失敗:', error);
      throw error;
    }
  },

  copyJudicialVacationsFromYear: async (data: {
    sourceYear: number;
    targetYear: number;
  }) => {
    try {
      const response = await axiosInstance.post('/judicial-vacations/copy-from-year', data);
      return response.data;
    } catch (error) {
      console.error('複製司法假期失敗:', error);
      throw error;
    }
  },

  clearYearJudicialVacations: async (year: number) => {
    try {
      const response = await axiosInstance.delete(`/judicial-vacations/year/${year}`);
      return response.data;
    } catch (error) {
      console.error('清空年份司法假期失敗:', error);
      throw error;
    }
  },

  // 任務管理相關 API
  getTasks: async (params?: {
    status?: string;
    priority?: string;
    assignedToId?: string;
    caseId?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }) => {
    try {
      const response = await axiosInstance.get('/tasks', { params });
      return response.data;
    } catch (error) {
      console.error('獲取任務列表失敗:', error);
      throw error;
    }
  },

  getTaskById: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/tasks/${id}`);
      return response.data;
    } catch (error) {
      console.error('獲取任務詳情失敗:', error);
      throw error;
    }
  },

  createTask: async (data: {
    title: string;
    description?: string;
    dueDate: string;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    assignedToId: string;
    caseId?: string;
  }) => {
    try {
      const response = await axiosInstance.post('/tasks', data);
      return response.data;
    } catch (error) {
      console.error('創建任務失敗:', error);
      throw error;
    }
  },

  updateTask: async (id: string, data: {
    title?: string;
    description?: string;
    dueDate?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    assignedToId?: string;
    caseId?: string;
  }) => {
    try {
      const response = await axiosInstance.put(`/tasks/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('更新任務失敗:', error);
      throw error;
    }
  },

  deleteTask: async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/tasks/${id}`);
      return response.data;
    } catch (error) {
      console.error('刪除任務失敗:', error);
      throw error;
    }
  },

  getTaskStats: async (lawyerId: string) => {
    try {
      const response = await axiosInstance.get(`/tasks/lawyer/${lawyerId}/stats`);
      return response.data;
    } catch (error) {
      console.error('獲取任務統計失敗:', error);
      throw error;
    }
  },

  // 時間管理統計 API
  getTimeManagementStats: async () => {
    try {
      const response = await axiosInstance.get('/dashboard/time-management-stats');
      return response.data;
    } catch (error) {
      console.error('獲取時間管理統計失敗:', error);
      // 如果API不存在，返回默認值
      return {
        todaySchedules: 0,
        weekMeetings: 0,
        overdueTasks: 0,
        completionRate: 0
      };
    }
  },

  // 日程管理相關 API
  getSchedules: async (params?: {
    startDate?: string;
    endDate?: string;
    type?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) => {
    try {
      const response = await axiosInstance.get('/schedules', { params });
      return response.data;
    } catch (error) {
      console.error('獲取日程列表失敗:', error);
      throw error;
    }
  },

  // 每月基金管理相關 API
  calculateMonthlyFund: async (data: {
    year: number;
    month: number;
  }) => {
    try {
      const response = await axiosInstance.post('/monthly-funds/calculate', data);
      return response.data;
    } catch (error) {
      console.error('計算每月基金失敗:', error);
      throw error;
    }
  },

  getMonthlyFunds: async (params?: {
    page?: number;
    limit?: number;
    year?: number;
    isCalculated?: boolean;
    isApproved?: boolean;
    rentPaid?: boolean;
  }) => {
    try {
      const response = await axiosInstance.get('/monthly-funds', { params });
      return response.data;
    } catch (error) {
      console.error('獲取每月基金列表失敗:', error);
      throw error;
    }
  },

  getMonthlyFundById: async (id: string) => {
    try {
      const response = await axiosInstance.get(`/monthly-funds/${id}`);
      return response.data;
    } catch (error) {
      console.error('獲取每月基金詳情失敗:', error);
      throw error;
    }
  },

  markRentPaid: async (id: string, data?: {
    rentPaidAmount?: number;
    rentNotes?: string;
  }) => {
    try {
      const response = await axiosInstance.patch(`/monthly-funds/${id}/rent-paid`, data || {});
      return response.data;
    } catch (error) {
      console.error('標記租金已付失敗:', error);
      throw error;
    }
  },

  approveMonthlyFund: async (id: string) => {
    try {
      const response = await axiosInstance.patch(`/monthly-funds/${id}/approve`);
      return response.data;
    } catch (error) {
      console.error('審核每月基金失敗:', error);
      throw error;
    }
  },

  getMonthlyFundStats: async (year?: number) => {
    try {
      const response = await axiosInstance.get('/monthly-funds/stats', { 
        params: year ? { year } : undefined 
      });
      return response.data;
    } catch (error) {
      console.error('獲取每月基金統計失敗:', error);
      throw error;
    }
  },

  // 營運基金支出相關 API
  createOperationalFundExpense: async (data: {
    monthlyFundId: string;
    amount: number;
    description: string;
    category: string;
    expenseDate: string;
    vendor?: string;
    receiptNumber?: string;
    notes?: string;
  }) => {
    try {
      const response = await axiosInstance.post('/operational-fund-expenses', data);
      return response.data;
    } catch (error) {
      console.error('創建營運基金支出失敗:', error);
      throw error;
    }
  },

  getOperationalFundExpenses: async (params?: {
    page?: number;
    limit?: number;
    monthlyFundId?: string;
    category?: string;
    isApproved?: boolean;
    search?: string;
    startDate?: string;
    endDate?: string;
  }) => {
    try {
      const response = await axiosInstance.get('/operational-fund-expenses', { params });
      return response.data;
    } catch (error) {
      console.error('獲取營運基金支出列表失敗:', error);
      throw error;
    }
  },

  getOperationalFundExpenseStats: async (params?: {
    year?: number;
    monthlyFundId?: string;
  }) => {
    try {
      const response = await axiosInstance.get('/operational-fund-expenses/stats', { params });
      return response.data;
    } catch (error) {
      console.error('獲取營運基金支出統計失敗:', error);
      throw error;
    }
  },

  // 審核營運基金支出
  approveOperationalFundExpense: async (id: string, data?: {
    approvalNotes?: string;
  }) => {
    try {
      const response = await axiosInstance.patch(`/operational-fund-expenses/${id}/approve`, data || {});
      return response.data;
    } catch (error) {
      console.error('審核營運基金支出失敗:', error);
      throw error;
    }
  },

  // 刪除營運基金支出
  deleteOperationalFundExpense: async (id: string, password?: string) => {
    try {
      const response = await axiosInstance.delete(`/operational-fund-expenses/${id}`, {
        data: password ? { password } : {}
      });
      return response.data;
    } catch (error) {
      console.error('刪除營運基金支出失敗:', error);
      throw error;
    }
  },

  // 刪除每月基金記錄
  deleteMonthlyFund: async (id: string, password?: string) => {
    try {
      const response = await axiosInstance.delete(`/monthly-funds/${id}`, {
        data: password ? { password } : {}
      });
      return response.data;
    } catch (error) {
      console.error('刪除每月基金記錄失敗:', error);
      throw error;
    }
  },

  // 獲取基金軌跡
  getMonthlyFundTrail: async (year: number, month: number): Promise<any> => {
    const response = await axiosInstance.get(`/monthly-funds/trail/${year}/${month}`);
    return response.data;
  },

  // 分期付款相關 API
  // 創建分期計劃
  createInstallmentPlan: async (financialRecordId: string, data: {
    installments: Array<{
      amount: number;
      dueDate: string;
      note?: string;
    }>;
  }) => {
    try {
      const response = await axiosInstance.post(`/payment-installments/financial-record/${financialRecordId}/create-plan`, data);
      return response.data;
    } catch (error) {
      console.error('創建分期計劃失敗:', error);
      throw error;
    }
  },

  // 獲取收入記錄的分期列表
  getInstallmentsByRecord: async (financialRecordId: string) => {
    try {
      const response = await axiosInstance.get(`/payment-installments/financial-record/${financialRecordId}/installments`);
      return response.data;
    } catch (error) {
      console.error('獲取分期列表失敗:', error);
      throw error;
    }
  },

  // 標記分期已付款
  markInstallmentPaid: async (installmentId: string, data?: {
    paidDate?: string;
    note?: string;
  }) => {
    try {
      const response = await axiosInstance.put(`/payment-installments/${installmentId}/mark-paid`, data || {});
      return response.data;
    } catch (error) {
      console.error('標記分期付款失敗:', error);
      throw error;
    }
  },

  // 更新分期記錄
  updateInstallment: async (installmentId: string, data: {
    amount?: number;
    dueDate?: string;
    note?: string;
  }) => {
    try {
      const response = await axiosInstance.put(`/payment-installments/${installmentId}`, data);
      return response.data;
    } catch (error) {
      console.error('更新分期記錄失敗:', error);
      throw error;
    }
  },

  // 取消分期記錄
  cancelInstallment: async (installmentId: string, note?: string) => {
    try {
      const response = await axiosInstance.delete(`/payment-installments/${installmentId}`, {
        data: note ? { note } : {}
      });
      return response.data;
    } catch (error) {
      console.error('取消分期記錄失敗:', error);
      throw error;
    }
  },

  // 查詢逾期分期
  getOverdueInstallments: async () => {
    try {
      const response = await axiosInstance.get('/payment-installments/overdue');
      return response.data;
    } catch (error) {
      console.error('查詢逾期分期失敗:', error);
      throw error;
    }
  },

  // 查詢未付款分期
  getUnpaidInstallments: async () => {
    try {
      const response = await axiosInstance.get('/payment-installments/unpaid');
      return response.data;
    } catch (error) {
      console.error('查詢未付款分期失敗:', error);
      throw error;
    }
  },

  // 獲取分期統計資訊
  getInstallmentStats: async () => {
    try {
      const response = await axiosInstance.get('/payment-installments/stats');
      return response.data;
    } catch (error) {
      console.error('獲取分期統計失敗:', error);
      throw error;
    }
  },

  // 系統配置管理相關 API
  // 獲取系統配置列表
  getSystemConfigs: async (params?: {
    category?: string;
    isActive?: boolean;
    page?: number;
    pageSize?: number;
    search?: string;
  }) => {
    try {
      const response = await axiosInstance.get('/system-configs', { params });
      return response.data;
    } catch (error) {
      console.error('獲取系統配置列表失敗:', error);
      throw error;
    }
  },

  // 按分類獲取系統配置（用於動態下拉選單）
  getSystemConfigsByCategory: async (category: string, onlyActive = true) => {
    try {
      const response = await axiosInstance.get(`/system-configs/category/${category}`, {
        params: { onlyActive }
      });
      return response.data;
    } catch (error) {
      console.error(`獲取系統配置分類 ${category} 失敗:`, error);
      throw error;
    }
  },

  // 獲取所有配置分類
  getSystemConfigCategories: async () => {
    try {
      const response = await axiosInstance.get('/system-configs/categories');
      return response.data;
    } catch (error) {
      console.error('獲取系統配置分類失敗:', error);
      throw error;
    }
  },

  // 創建系統配置
  createSystemConfig: async (data: {
    category: string;
    key: string;
    label: string;
    labelEn?: string;
    order?: number;
    isActive?: boolean;
    isDefault?: boolean;
    isSystem?: boolean;
    description?: string;
  }) => {
    try {
      const response = await axiosInstance.post('/system-configs', data);
      return response.data;
    } catch (error) {
      console.error('創建系統配置失敗:', error);
      throw error;
    }
  },

  // 批量創建系統配置
  bulkCreateSystemConfigs: async (data: {
    configs: Array<{
      category: string;
      key: string;
      label: string;
      labelEn?: string;
      order?: number;
      isActive?: boolean;
      isDefault?: boolean;
      isSystem?: boolean;
      description?: string;
    }>;
  }) => {
    try {
      const response = await axiosInstance.post('/system-configs/bulk', data);
      return response.data;
    } catch (error) {
      console.error('批量創建系統配置失敗:', error);
      throw error;
    }
  },

  // 更新系統配置
  updateSystemConfig: async (id: string, data: {
    category?: string;
    key?: string;
    label?: string;
    labelEn?: string;
    order?: number;
    isActive?: boolean;
    isDefault?: boolean;
    description?: string;
  }) => {
    try {
      const response = await axiosInstance.put(`/system-configs/${id}`, data);
      return response.data;
    } catch (error) {
      console.error('更新系統配置失敗:', error);
      throw error;
    }
  },

  // 更新配置排序
  updateSystemConfigOrder: async (data: {
    orders: Array<{
      id: string;
      order: number;
    }>;
  }) => {
    try {
      const response = await axiosInstance.patch('/system-configs/order', data);
      return response.data;
    } catch (error) {
      console.error('更新系統配置排序失敗:', error);
      throw error;
    }
  },

  // 切換系統配置狀態
  toggleSystemConfigStatus: async (id: string) => {
    try {
      const response = await axiosInstance.patch(`/system-configs/${id}/toggle-status`);
      return response.data;
    } catch (error) {
      console.error('切換系統配置狀態失敗:', error);
      throw error;
    }
  },

  // 刪除系統配置
  deleteSystemConfig: async (id: string) => {
    try {
      const response = await axiosInstance.delete(`/system-configs/${id}`);
      return response.data;
    } catch (error) {
      console.error('刪除系統配置失敗:', error);
      throw error;
    }
  },

  // 日誌管理 API
  getActivityLogs: async (params: {
    page?: number;
    limit?: number;
    userId?: string;
    action?: LogAction;
    module?: LogModule;
    status?: LogStatus;
    startDate?: string;
    endDate?: string;
    search?: string;
  }): Promise<ActivityLogListResponse> => {
    const queryParams = new URLSearchParams();
    
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.userId) queryParams.append('userId', params.userId);
    if (params.action) queryParams.append('action', params.action);
    if (params.module) queryParams.append('module', params.module);
    if (params.status) queryParams.append('status', params.status);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.search) queryParams.append('search', params.search);

    const response = await axiosInstance.get(`/activity-logs?${queryParams}`);
    return response.data;
  },

  getActivityLogStats: async (params: {
    startDate?: string;
    endDate?: string;
    userId?: string;
  }): Promise<ActivityLogStats> => {
    const queryParams = new URLSearchParams();
    
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);
    if (params.userId) queryParams.append('userId', params.userId);

    const response = await axiosInstance.get(`/activity-logs/stats?${queryParams}`);
    return response.data;
  },

  getActivityLogDetail: async (id: string): Promise<UserActivityLog> => {
    const response = await axiosInstance.get(`/activity-logs/${id}`);
    return response.data;
  },

  cleanupActivityLogs: async (): Promise<{ message: string; deletedCount: number }> => {
    const response = await axiosInstance.delete('/activity-logs/cleanup');
    return response.data;
  },

  exportActivityLogs: async (params: {
    userId?: string;
    action?: LogAction;
    module?: LogModule;
    status?: LogStatus;
    startDate?: string;
    endDate?: string;
  }): Promise<void> => {
    const queryParams = new URLSearchParams();
    
    if (params.userId) queryParams.append('userId', params.userId);
    if (params.action) queryParams.append('action', params.action);
    if (params.module) queryParams.append('module', params.module);
    if (params.status) queryParams.append('status', params.status);
    if (params.startDate) queryParams.append('startDate', params.startDate);
    if (params.endDate) queryParams.append('endDate', params.endDate);

    const response = await axiosInstance.get(`/activity-logs/export/csv?${queryParams}`, {
      responseType: 'blob'
    });

    // 創建下載鏈接
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `activity_logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
};

export default api;