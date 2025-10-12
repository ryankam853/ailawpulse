// 用戶文件管理 API 服務
import axios, { AxiosResponse } from 'axios';
import { 
  UserDocument, 
  UserDocumentQueryParams, 
  UserDocumentResponse, 
  SingleUserDocumentResponse 
} from '../types/userDocument';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// 創建 axios 實例
const userDocumentApi = axios.create({
  baseURL: `${API_BASE_URL}/user-documents`,
  timeout: 30000, // 30 秒超時
});

// 請求攔截器 - 添加認證 token
userDocumentApi.interceptors.request.use(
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

// 響應攔截器 - 處理錯誤
userDocumentApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token 過期，清除本地存儲並跳轉到登錄頁
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const userDocumentService = {
  /**
   * 上傳用戶文件
   */
  async uploadUserDocument(formData: FormData): Promise<UserDocument> {
    try {
      const response: AxiosResponse<SingleUserDocumentResponse> = await userDocumentApi.post('/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error) {
      console.error('上傳用戶文件失敗:', error);
      throw error;
    }
  },

  /**
   * 獲取用戶文件列表
   */
  async getUserDocuments(params: UserDocumentQueryParams = {}): Promise<UserDocumentResponse['data']> {
    try {
      const response: AxiosResponse<UserDocumentResponse> = await userDocumentApi.get('/', {
        params
      });
      return response.data.data;
    } catch (error) {
      console.error('獲取用戶文件列表失敗:', error);
      throw error;
    }
  },

  /**
   * 獲取用戶文件詳情
   */
  async getUserDocumentById(id: string): Promise<UserDocument> {
    try {
      const response: AxiosResponse<SingleUserDocumentResponse> = await userDocumentApi.get(`/${id}`);
      return response.data.data;
    } catch (error) {
      console.error('獲取用戶文件詳情失敗:', error);
      throw error;
    }
  },

  /**
   * 更新用戶文件信息
   */
  async updateUserDocument(id: string, data: { title?: string; description?: string; type?: string }): Promise<UserDocument> {
    try {
      const response: AxiosResponse<SingleUserDocumentResponse> = await userDocumentApi.put(`/${id}`, data);
      return response.data.data;
    } catch (error) {
      console.error('更新用戶文件失敗:', error);
      throw error;
    }
  },

  /**
   * 刪除用戶文件
   */
  async deleteUserDocument(id: string): Promise<void> {
    try {
      await userDocumentApi.delete(`/${id}`);
    } catch (error) {
      console.error('刪除用戶文件失敗:', error);
      throw error;
    }
  },

  /**
   * 下載用戶文件
   */
  async downloadUserDocument(id: string): Promise<AxiosResponse<Blob>> {
    try {
      const response = await userDocumentApi.get(`/${id}/download`, {
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('下載用戶文件失敗:', error);
      throw error;
    }
  },

  /**
   * 預覽用戶文件
   */
  async previewUserDocument(id: string): Promise<AxiosResponse<Blob>> {
    try {
      const response = await userDocumentApi.get(`/${id}/preview`, {
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('預覽用戶文件失敗:', error);
      throw error;
    }
  }
};
