import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import api from '../services/api';
import { 
  UserModel, 
  CreateUserInput, 
  UpdateUserInput, 
  PaginatedResponse,
  ApiResponse,
  UserQueryParams
} from '../types/user';

export const useUserManagement = () => {
  const [users, setUsers] = useState<UserModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  const fetchUsers = useCallback(async (params: UserQueryParams = {}) => {
    try {
      setLoading(true);
      const response = await api.get('/users', { params });
      
      if (response.data.success) {
        const result = response.data.data as PaginatedResponse<UserModel>;
        setUsers(result.data);
        setPagination(result.pagination);
      } else {
        message.error(response.data.error?.message || '獲取用戶列表失敗');
      }
    } catch (error: any) {
      message.error('獲取用戶列表失敗');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(async (userData: CreateUserInput): Promise<boolean> => {
    try {
      const response = await api.post('/users/register', userData);
      
      if (response.data.success) {
        message.success('用戶創建成功');
        // 重新獲取用戶列表
        await fetchUsers({ page: 1 });
        return true;
      } else {
        message.error(response.data.error?.message || '用戶創建失敗');
        return false;
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || 
                          error.response?.data?.message || 
                          '用戶創建失敗';
      message.error(errorMessage);
      return false;
    }
  }, [fetchUsers]);

  const updateUser = useCallback(async (id: string, userData: UpdateUserInput): Promise<boolean> => {
    try {
      const response = await api.put(`/users/${id}`, userData);
      
      if (response.data.success) {
        message.success('用戶更新成功');
        // 重新獲取用戶列表
        await fetchUsers({ page: pagination.page });
        return true;
      } else {
        message.error(response.data.error?.message || '用戶更新失敗');
        return false;
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || 
                          error.response?.data?.message || 
                          '用戶更新失敗';
      message.error(errorMessage);
      return false;
    }
  }, [fetchUsers, pagination.page]);

  const deleteUser = useCallback(async (id: string, adminPassword: string): Promise<boolean> => {
    try {
      const response = await api.delete(`/users/${id}`, {
        data: { adminPassword }
      });
      
      if (response.data.success) {
        message.success('用戶刪除成功');
        // 重新獲取用戶列表
        await fetchUsers({ page: pagination.page });
        return true;
      } else {
        message.error(response.data.error?.message || '用戶刪除失敗');
        return false;
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || 
                          error.response?.data?.message || 
                          '用戶刪除失敗';
      message.error(errorMessage);
      return false;
    }
  }, [fetchUsers, pagination.page]);

  const getUserById = useCallback(async (id: string): Promise<UserModel | null> => {
    try {
      const response = await api.get(`/users/${id}`);
      
      if (response.data.success) {
        return response.data.data as UserModel;
      } else {
        message.error(response.data.error?.message || '獲取用戶信息失敗');
        return null;
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || 
                          error.response?.data?.message || 
                          '獲取用戶信息失敗';
      message.error(errorMessage);
      return null;
    }
  }, []);

  const searchUsers = useCallback(async (searchQuery: string): Promise<UserModel[]> => {
    try {
      const response = await api.get('/users', { 
        params: { search: searchQuery, limit: 20 } 
      });
      
      if (response.data.success) {
        const result = response.data.data as PaginatedResponse<UserModel>;
        return result.data;
      } else {
        message.error(response.data.error?.message || '搜索用戶失敗');
        return [];
      }
    } catch (error: any) {
      console.error('Error searching users:', error);
      return [];
    }
  }, []);

  const getLawyers = useCallback(async (): Promise<UserModel[]> => {
    try {
      const response = await api.get('/users/lawyers');
      
      if (response.data.success) {
        return Array.isArray(response.data.data) ? response.data.data : response.data;
      } else {
        message.error(response.data.error?.message || '獲取律師列表失敗');
        return [];
      }
    } catch (error: any) {
      console.error('Error fetching lawyers:', error);
      return [];
    }
  }, []);

  // 初始加載
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    pagination,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    getUserById,
    searchUsers,
    getLawyers
  };
};
