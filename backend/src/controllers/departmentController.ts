/**
 * 部門控制器
 * 處理部門相關的 HTTP 請求
 */

import { Request, Response } from 'express';
import { departmentService } from '../services/departmentService';
import { createActivityLog } from '../services/activityLogService';
import { LogAction, LogModule, LogStatus } from '../types/database';
import { logger } from '../utils/logger';
import { ApiResponse } from '../types/api';
import {
  CreateDepartmentInput,
  UpdateDepartmentInput,
  DepartmentQueryParams,
  CreateUserDepartmentInput,
  CreateDepartmentManagerInput,
  BatchAssignUsersToDepartmentInput,
  MoveDepartmentInput,
} from '../types/department';

/**
 * 創建新部門
 */
export const createDepartment = async (req: Request, res: Response) => {
  try {
    const departmentData: CreateDepartmentInput = req.body;
    const createdById = req.user?.id;

    const department = await departmentService.createDepartment(departmentData, createdById);

    // 記錄活動
    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.CREATE,
      module: LogModule.DEPARTMENT,
      description: `創建部門: ${department.name}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: department.id,
      resourceType: 'Department',
    });

    const response: ApiResponse<any> = {
      success: true,
      data: department,
      message: '部門創建成功',
      timestamp: new Date().toISOString(),
    };

    res.status(201).json(response);
  } catch (error) {
    logger.error('Error in createDepartment controller:', error);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.CREATE,
      module: LogModule.DEPARTMENT,
      description: `嘗試創建部門失敗: ${req.body.name || 'unknown'}`,
      status: LogStatus.FAILED,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      metadata: { error: error instanceof Error ? error.message : '未知錯誤' },
    });

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'DEPARTMENT_CREATE_ERROR',
        message: error instanceof Error ? error.message : '創建部門失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(400).json(response);
  }
};

/**
 * 獲取部門詳情
 */
export const getDepartmentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const department = await departmentService.getDepartmentById(id);

    if (!department) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'DEPARTMENT_NOT_FOUND',
          message: '部門不存在',
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
      };

      return res.status(404).json(response);
    }

    const response: ApiResponse<any> = {
      success: true,
      data: department,
      message: '獲取部門詳情成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getDepartmentById controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'DEPARTMENT_FETCH_ERROR',
        message: error instanceof Error ? error.message : '獲取部門詳情失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(500).json(response);
  }
};

/**
 * 獲取所有部門（平面列表）
 */
export const getAllDepartments = async (req: Request, res: Response) => {
  try {
    const { page, limit, search, parentId, isActive, level } = req.query;

    const params: DepartmentQueryParams = {
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      search: search as string,
      parentId: parentId as string,
      isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      level: level ? Number(level) : undefined,
    };

    const result = await departmentService.getAllDepartments(params);

    const response: ApiResponse<any> = {
      success: true,
      data: {
        departments: result.departments,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        },
      },
      message: '獲取部門列表成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getAllDepartments controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'DEPARTMENT_FETCH_ERROR',
        message: error instanceof Error ? error.message : '獲取部門列表失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(500).json(response);
  }
};

/**
 * 獲取部門樹狀結構
 */
export const getDepartmentTree = async (req: Request, res: Response) => {
  try {
    const { parentId } = req.query;

    const tree = await departmentService.getDepartmentTree(parentId as string);

    const response: ApiResponse<any> = {
      success: true,
      data: tree,
      message: '獲取部門樹成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getDepartmentTree controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'DEPARTMENT_TREE_ERROR',
        message: error instanceof Error ? error.message : '獲取部門樹失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(500).json(response);
  }
};

/**
 * 更新部門
 */
export const updateDepartment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const departmentData: UpdateDepartmentInput = req.body;
    const updatedById = req.user?.id;

    const updatedDepartment = await departmentService.updateDepartment(id, departmentData, updatedById);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.DEPARTMENT,
      description: `更新部門: ${updatedDepartment.name}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: updatedDepartment.id,
      resourceType: 'Department',
    });

    const response: ApiResponse<any> = {
      success: true,
      data: updatedDepartment,
      message: '部門更新成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in updateDepartment controller:', error);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.DEPARTMENT,
      description: `嘗試更新部門失敗: ${req.params.id}`,
      status: LogStatus.FAILED,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: req.params.id,
      resourceType: 'Department',
      metadata: { error: error instanceof Error ? error.message : '未知錯誤' },
    });

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'DEPARTMENT_UPDATE_ERROR',
        message: error instanceof Error ? error.message : '更新部門失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(400).json(response);
  }
};

/**
 * 刪除部門
 */
export const deleteDepartment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 權限檢查
    if (!req.user || req.user.role !== 'ADMIN') {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'AUTHORIZATION_ERROR',
          message: '權限不足，只有管理員可以刪除部門',
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
      };

      return res.status(403).json(response);
    }

    const deletedDepartment = await departmentService.deleteDepartment(id);

    await createActivityLog({
      userId: req.user.id,
      action: LogAction.DELETE,
      module: LogModule.DEPARTMENT,
      description: `刪除部門: ${deletedDepartment.name}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: deletedDepartment.id,
      resourceType: 'Department',
    });

    const response: ApiResponse<any> = {
      success: true,
      data: { message: '部門刪除成功' },
      message: '部門刪除成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in deleteDepartment controller:', error);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.DELETE,
      module: LogModule.DEPARTMENT,
      description: `嘗試刪除部門失敗: ${req.params.id}`,
      status: LogStatus.FAILED,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: req.params.id,
      resourceType: 'Department',
      metadata: { error: error instanceof Error ? error.message : '未知錯誤' },
    });

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'DEPARTMENT_DELETE_ERROR',
        message: error instanceof Error ? error.message : '刪除部門失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(400).json(response);
  }
};

/**
 * 移動部門
 */
export const moveDepartment = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { newParentId, newOrder } = req.body;

    const input: MoveDepartmentInput = {
      departmentId: id,
      newParentId,
      newOrder,
    };

    const movedDepartment = await departmentService.moveDepartment(input);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.DEPARTMENT,
      description: `移動部門: ${movedDepartment.name}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: movedDepartment.id,
      resourceType: 'Department',
    });

    const response: ApiResponse<any> = {
      success: true,
      data: movedDepartment,
      message: '部門移動成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in moveDepartment controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'DEPARTMENT_MOVE_ERROR',
        message: error instanceof Error ? error.message : '移動部門失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(400).json(response);
  }
};

/**
 * 獲取部門下的用戶
 */
export const getDepartmentUsers = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { includeSubDepartments } = req.query;

    const users = await departmentService.getDepartmentUsers(
      id,
      includeSubDepartments === 'true'
    );

    const response: ApiResponse<any> = {
      success: true,
      data: users,
      message: '獲取部門用戶成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getDepartmentUsers controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'DEPARTMENT_USERS_ERROR',
        message: error instanceof Error ? error.message : '獲取部門用戶失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(500).json(response);
  }
};

/**
 * 分配用戶到部門
 */
export const assignUserToDepartment = async (req: Request, res: Response) => {
  try {
    const input: CreateUserDepartmentInput = req.body;

    const userDepartment = await departmentService.assignUserToDepartment(input);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.DEPARTMENT,
      description: `分配用戶到部門: 用戶 ${input.userId} -> 部門 ${input.departmentId}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: input.departmentId,
      resourceType: 'Department',
    });

    const response: ApiResponse<any> = {
      success: true,
      data: userDepartment,
      message: '用戶分配到部門成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in assignUserToDepartment controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'USER_ASSIGN_ERROR',
        message: error instanceof Error ? error.message : '分配用戶到部門失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(400).json(response);
  }
};

/**
 * 批量分配用戶到部門
 */
export const batchAssignUsersToDepartment = async (req: Request, res: Response) => {
  try {
    const input: BatchAssignUsersToDepartmentInput = req.body;

    const results = await departmentService.batchAssignUsersToDepartment(input);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.DEPARTMENT,
      description: `批量分配用戶到部門: ${results.success} 成功, ${results.failed} 失敗`,
      status: results.failed === 0 ? LogStatus.SUCCESS : LogStatus.FAILED,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: input.departmentId,
      resourceType: 'Department',
      metadata: { results },
    });

    const response: ApiResponse<any> = {
      success: true,
      data: results,
      message: `批量分配完成: ${results.success} 成功, ${results.failed} 失敗`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in batchAssignUsersToDepartment controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'BATCH_ASSIGN_ERROR',
        message: error instanceof Error ? error.message : '批量分配用戶失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(400).json(response);
  }
};

/**
 * 從部門移除用戶
 */
export const removeUserFromDepartment = async (req: Request, res: Response) => {
  try {
    const { departmentId, userId } = req.params;

    await departmentService.removeUserFromDepartment(userId, departmentId);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.DEPARTMENT,
      description: `從部門移除用戶: 用戶 ${userId} <- 部門 ${departmentId}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: departmentId,
      resourceType: 'Department',
    });

    const response: ApiResponse<any> = {
      success: true,
      data: { message: '用戶從部門移除成功' },
      message: '用戶從部門移除成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in removeUserFromDepartment controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'USER_REMOVE_ERROR',
        message: error instanceof Error ? error.message : '從部門移除用戶失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(400).json(response);
  }
};

/**
 * 設置部門負責人
 */
export const setDepartmentManager = async (req: Request, res: Response) => {
  try {
    const input: CreateDepartmentManagerInput = req.body;

    const manager = await departmentService.setDepartmentManager(input);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.DEPARTMENT,
      description: `設置部門負責人: 用戶 ${input.userId} -> 部門 ${input.departmentId}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: input.departmentId,
      resourceType: 'Department',
    });

    const response: ApiResponse<any> = {
      success: true,
      data: manager,
      message: '設置部門負責人成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in setDepartmentManager controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'MANAGER_SET_ERROR',
        message: error instanceof Error ? error.message : '設置部門負責人失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(400).json(response);
  }
};

/**
 * 移除部門負責人
 */
export const removeDepartmentManager = async (req: Request, res: Response) => {
  try {
    const { managerId } = req.params;

    await departmentService.removeDepartmentManager(managerId);

    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.DEPARTMENT,
      description: `移除部門負責人: ${managerId}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: managerId,
      resourceType: 'DepartmentManager',
    });

    const response: ApiResponse<any> = {
      success: true,
      data: { message: '移除部門負責人成功' },
      message: '移除部門負責人成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in removeDepartmentManager controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'MANAGER_REMOVE_ERROR',
        message: error instanceof Error ? error.message : '移除部門負責人失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(400).json(response);
  }
};

/**
 * 獲取部門統計
 */
export const getDepartmentStats = async (req: Request, res: Response) => {
  try {
    // 權限檢查
    if (!req.user || req.user.role !== 'ADMIN') {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'AUTHORIZATION_ERROR',
          message: '權限不足，只有管理員可以查看部門統計',
          timestamp: new Date().toISOString(),
        },
        timestamp: new Date().toISOString(),
      };

      return res.status(403).json(response);
    }

    const stats = await departmentService.getDepartmentStats();

    const response: ApiResponse<any> = {
      success: true,
      data: stats,
      message: '獲取部門統計成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getDepartmentStats controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'STATS_ERROR',
        message: error instanceof Error ? error.message : '獲取部門統計失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(500).json(response);
  }
};

/**
 * 獲取部門權限
 */
export const getDepartmentPermissions = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const permissions = await departmentService.getDepartmentPermissions(id);

    const response: ApiResponse<any> = {
      success: true,
      data: permissions,
      message: '獲取部門權限成功',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getDepartmentPermissions controller:', error);

    const response: ApiResponse = {
      success: false,
      error: {
        code: 'PERMISSIONS_ERROR',
        message: error instanceof Error ? error.message : '獲取部門權限失敗',
        timestamp: new Date().toISOString(),
      },
      timestamp: new Date().toISOString(),
    };

    res.status(500).json(response);
  }
};

