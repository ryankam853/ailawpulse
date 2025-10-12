/**
 * 部門 API 服務
 * 處理所有與部門相關的 API 請求
 */

import api from './api';
import {
  DepartmentModel,
  DepartmentTree,
  DepartmentDetail,
  CreateDepartmentInput,
  UpdateDepartmentInput,
  DepartmentQueryParams,
  AssignUserToDepartmentInput,
  BatchAssignUsersToDepartmentInput,
  SetDepartmentManagerInput,
  MoveDepartmentInput,
  DepartmentStats,
  DepartmentListResponse,
  ApiResponse,
} from '../types/department';

/**
 * 部門服務類
 */
class DepartmentService {
  private readonly baseURL = '/departments';

  /**
   * 創建新部門
   */
  async createDepartment(data: CreateDepartmentInput): Promise<ApiResponse<DepartmentModel>> {
    const response = await api.post(this.baseURL, data);
    return response.data;
  }

  /**
   * 獲取部門詳情
   */
  async getDepartmentById(id: string): Promise<ApiResponse<DepartmentDetail>> {
    const response = await api.get(`${this.baseURL}/${id}`);
    return response.data;
  }

  /**
   * 獲取所有部門（平面列表）
   */
  async getAllDepartments(params?: DepartmentQueryParams): Promise<ApiResponse<DepartmentListResponse>> {
    const response = await api.get(this.baseURL, { params });
    return response.data;
  }

  /**
   * 獲取部門樹狀結構
   */
  async getDepartmentTree(parentId?: string): Promise<ApiResponse<DepartmentTree[]>> {
    const response = await api.get(`${this.baseURL}/tree`, {
      params: { parentId },
    });
    return response.data;
  }

  /**
   * 更新部門
   */
  async updateDepartment(id: string, data: UpdateDepartmentInput): Promise<ApiResponse<DepartmentModel>> {
    const response = await api.put(`${this.baseURL}/${id}`, data);
    return response.data;
  }

  /**
   * 刪除部門
   */
  async deleteDepartment(id: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`${this.baseURL}/${id}`);
    return response.data;
  }

  /**
   * 移動部門
   */
  async moveDepartment(id: string, data: Omit<MoveDepartmentInput, 'departmentId'>): Promise<ApiResponse<DepartmentModel>> {
    const response = await api.post(`${this.baseURL}/${id}/move`, data);
    return response.data;
  }

  /**
   * 獲取部門下的用戶
   */
  async getDepartmentUsers(id: string, includeSubDepartments = false): Promise<ApiResponse<any[]>> {
    const response = await api.get(`${this.baseURL}/${id}/users`, {
      params: { includeSubDepartments },
    });
    return response.data;
  }

  /**
   * 分配用戶到部門
   */
  async assignUserToDepartment(data: AssignUserToDepartmentInput): Promise<ApiResponse<any>> {
    const response = await api.post(`${this.baseURL}/users/assign`, data);
    return response.data;
  }

  /**
   * 批量分配用戶到部門
   */
  async batchAssignUsersToDepartment(data: BatchAssignUsersToDepartmentInput): Promise<ApiResponse<any>> {
    const response = await api.post(`${this.baseURL}/users/batch-assign`, data);
    return response.data;
  }

  /**
   * 從部門移除用戶
   */
  async removeUserFromDepartment(departmentId: string, userId: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`${this.baseURL}/${departmentId}/users/${userId}`);
    return response.data;
  }

  /**
   * 設置部門負責人
   */
  async setDepartmentManager(data: SetDepartmentManagerInput): Promise<ApiResponse<any>> {
    const response = await api.post(`${this.baseURL}/managers`, data);
    return response.data;
  }

  /**
   * 移除部門負責人
   */
  async removeDepartmentManager(managerId: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`${this.baseURL}/managers/${managerId}`);
    return response.data;
  }

  /**
   * 獲取部門統計
   */
  async getDepartmentStats(): Promise<ApiResponse<DepartmentStats>> {
    const response = await api.get(`${this.baseURL}/stats`);
    return response.data;
  }

  /**
   * 獲取部門權限
   */
  async getDepartmentPermissions(id: string): Promise<ApiResponse<any[]>> {
    const response = await api.get(`${this.baseURL}/${id}/permissions`);
    return response.data;
  }
}

export const departmentService = new DepartmentService();
export default departmentService;

