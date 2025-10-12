import { useState, useCallback, useEffect } from 'react';
import { message } from 'antd';
import api from '../services/api';
import type { UserDto } from '../types/user';
import type { paths, components } from '../types/api';
type ApiUser = components['schemas']['User'];
type GetUsers200 = paths['/api/users']['get']['responses']['200']['content']['application/json'];

export const useUserManagement = () => {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });

  const fetchUsers = useCallback(async (params: any = {}) => {
    try {
      setLoading(true);
      const response = await api.get('/users', { params });
      const payload = response.data as any as GetUsers200 | any;
      if ((payload as any).success && (payload as any).data?.users) {
        setUsers((payload as any).data.users as ApiUser[]);
        const p = (payload as any).data.pagination;
        if (p) setPagination({ page: p.page, limit: p.limit, total: p.total, totalPages: p.totalPages });
      } else if (Array.isArray(payload)) {
        setUsers(payload as ApiUser[]);
        setPagination(prev => ({ ...prev, total: payload.length }));
      } else if ((payload as any).users) {
        setUsers((payload as any).users as ApiUser[]);
        setPagination(prev => ({ ...prev, total: (payload as any).total || (payload as any).users.length }));
      } else {
        message.error('獲取用戶列表失敗');
      }
    } catch (error: any) {
      message.error('獲取用戶列表失敗');
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(async (userData: any): Promise<boolean> => {
    try {
      const response = await api.post('/users/register', userData);
      
      if (response.data?.success) {
        message.success('用戶創建成功');
        // 重新獲取用戶列表
        await fetchUsers({ page: 1 });
        return true;
      } else {
        message.error(response.data?.error?.message || '用戶創建失敗');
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

  const updateUser = useCallback(async (id: string, userData: any): Promise<boolean> => {
    try {
      const response = await api.put(`/users/${id}`, userData);
      
      if (response.data?.success) {
        message.success('用戶更新成功');
        // 重新獲取用戶列表
        await fetchUsers({ page: pagination.page });
        return true;
      } else {
        message.error(response.data?.error?.message || '用戶更新失敗');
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
      
      if (response.data?.success) {
        message.success('用戶刪除成功');
        // 重新獲取用戶列表
        await fetchUsers({ page: pagination.page });
        return true;
      } else {
        message.error(response.data?.error?.message || '用戶刪除失敗');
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

  const getUserById = useCallback(async (id: string): Promise<ApiUser | null> => {
    try {
      const response = await api.get(`/users/${id}`);
      
      if (response.data?.success) {
        return response.data.data as ApiUser;
      } else {
        message.error(response.data?.error?.message || '獲取用戶信息失敗');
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

  const searchUsers = useCallback(async (searchQuery: string): Promise<ApiUser[]> => {
    try {
      const response = await api.get('/users', { 
        params: { search: searchQuery, limit: 20 } 
      });
      
      if (response.data?.success) {
        const result = response.data.data as { users: ApiUser[] } & { pagination?: any };
        return result.users;
      } else {
        message.error(response.data?.error?.message || '搜索用戶失敗');
        return [];
      }
    } catch (error: any) {
      console.error('Error searching users:', error);
      return [];
    }
  }, []);

  const getLawyers = useCallback(async (): Promise<ApiUser[]> => {
    try {
      const response = await api.get('/users/lawyers');
      
      if (response.data?.success) {
        return Array.isArray(response.data.data) ? response.data.data : response.data;
      } else {
        message.error(response.data?.error?.message || '獲取律師列表失敗');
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
