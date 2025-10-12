import { Request, Response } from 'express';
import { userService } from '../services/userService';
import { createActivityLog } from '../services/activityLogService';
import { LogAction, LogModule, LogStatus } from '../types/database';
import { logger } from '../utils/logger';
import { CreateUserInput, UpdateUserInput } from '../types/services';
import { UserDto } from '../interfaces/user';
import { ApiResponse } from '../types/api';
import * as bcrypt from 'bcrypt';

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - username
 *         - email
 *         - password
 *         - role
 *       properties:
 *         id:
 *           type: string
 *           description: 用戶ID
 *         username:
 *           type: string
 *           description: 用戶名
 *         email:
 *           type: string
 *           format: email
 *           description: 電子郵件
 *         password:
 *           type: string
 *           format: password
 *           description: 密碼
 *         role:
 *           type: string
 *           enum: [ADMIN, LAWYER, STAFF]
 *           description: 用戶角色
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: 創建時間
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: 更新時間
 */

/**
 * @swagger
 * /api/users/register:
 *   post:
 *     summary: 註冊新用戶
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - email
 *               - password
 *               - role
 *             properties:
 *               username:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *               role:
 *                 type: string
 *                 enum: [ADMIN, LAWYER, STAFF]
 *     responses:
 *       201:
 *         description: 用戶註冊成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: 無效的輸入數據
 *       409:
 *         description: 用戶名或郵箱已存在
 */

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     summary: 用戶登入
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: 登入成功
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: 無效的憑證
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: 獲取所有用戶
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [ADMIN, LAWYER, STAFF]
 *         description: 按角色過濾
 *     responses:
 *       200:
 *         description: 用戶列表
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         description: 未授權
 */

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: 獲取單個用戶
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 用戶ID
 *     responses:
 *       200:
 *         description: 用戶詳情
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: 未授權
 *       404:
 *         description: 用戶不存在
 */

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: 更新用戶
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 用戶ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *               role:
 *                 type: string
 *                 enum: [ADMIN, LAWYER, STAFF]
 *     responses:
 *       200:
 *         description: 用戶更新成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         description: 無效的輸入數據
 *       401:
 *         description: 未授權
 *       404:
 *         description: 用戶不存在
 */

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: 刪除用戶
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 用戶ID
 *     responses:
 *       204:
 *         description: 用戶刪除成功
 *       401:
 *         description: 未授權
 *       404:
 *         description: 用戶不存在
 */



// 創建新用戶
export const createUser = async (req: Request, res: Response) => {
  try {
    const userData: CreateUserInput = req.body;
    
    // 使用服務層創建用戶
    const user: UserDto = await userService.createUser(userData);

    // 記錄活動
    await createActivityLog({
      userId: req.user?.id, // 不使用 'system'，讓它為 undefined
      action: LogAction.CREATE,
      module: LogModule.USER,
      description: `創建用戶: ${user.username}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: user.id,
      resourceType: 'User'
    });

    const response: ApiResponse<any> = {
      success: true,
      data: user,
      message: '用戶創建成功',
      timestamp: new Date().toISOString()
    };

    res.status(201).json(response);
  } catch (error) {
    logger.error('Error in createUser controller:', error);
    
    // 記錄失敗的活動
    await createActivityLog({
      userId: req.user?.id, // 不使用 'system'，讓它為 undefined
      action: LogAction.CREATE,
      module: LogModule.USER,
      description: `嘗試創建用戶失敗: ${req.body.username || 'unknown'}`,
      status: LogStatus.FAILED,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      metadata: { error: error instanceof Error ? error.message : '未知錯誤' }
    });
    
    const response: ApiResponse = {
      success: false,
      error: {
        code: 'USER_CREATE_ERROR',
        message: error instanceof Error ? error.message : '創建用戶失敗',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };

    res.status(400).json(response);
  }
};



// 根據 ID 獲取用戶
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const user = await userService.getUserById(id);
    
    if (!user) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: '用戶不存在',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      };
      
      return res.status(404).json(response);
    }

    const response: ApiResponse<any> = {
      success: true,
      data: user,
      message: '獲取用戶成功',
      timestamp: new Date().toISOString()
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getUserById controller:', error);
    
    const response: ApiResponse = {
      success: false,
      error: {
        code: 'USER_FETCH_ERROR',
        message: error instanceof Error ? error.message : '獲取用戶失敗',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };

    res.status(500).json(response);
  }
};



// 獲取所有用戶
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    console.log('getAllUsers called with query:', req.query);
    console.log('getAllUsers user:', req.user);
    const { page = 1, limit = 10, search, role, isLawyer } = req.query;
    
    // 處理所有用戶篩選參數
    const result = await userService.getAllUsers({
      page: Math.max(1, Number(page) || 1),
      limit: Math.min(100, Math.max(1, Number(limit) || 10)),
      search: search as string,
      role: role as string,
      isLawyer: isLawyer === 'true' ? true : isLawyer === 'false' ? false : undefined
    });
    
    console.log('getAllUsers result:', result);

    const response: ApiResponse<any> = {
      success: true,
      data: {
        users: result.users,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages
        }
      },
      message: '獲取用戶列表成功',
      timestamp: new Date().toISOString()
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getAllUsers controller:', error);
    
    const response: ApiResponse = {
      success: false,
      error: {
        code: 'USER_FETCH_ERROR',
        message: error instanceof Error ? error.message : '獲取用戶列表失敗',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };

    res.status(500).json(response);
  }
};

// 更新用戶
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userData: UpdateUserInput = req.body;
    
    const updatedUser: UserDto = await userService.updateUser(id, userData);

    // 記錄活動
    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.USER,
      description: `更新用戶: ${updatedUser.username}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: updatedUser.id,
      resourceType: 'User'
    });

    const response: ApiResponse<any> = {
      success: true,
      data: updatedUser,
      message: '用戶更新成功',
      timestamp: new Date().toISOString()
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in updateUser controller:', error);
    
    // 記錄失敗的活動
    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.UPDATE,
      module: LogModule.USER,
      description: `嘗試更新用戶失敗: ${req.params.id}`,
      status: LogStatus.FAILED,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: req.params.id,
      resourceType: 'User',
      metadata: { error: error instanceof Error ? error.message : '未知錯誤' }
    });
    
    const response: ApiResponse = {
      success: false,
      error: {
        code: 'USER_UPDATE_ERROR',
        message: error instanceof Error ? error.message : '更新用戶失敗',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };

    res.status(400).json(response);
  }
};

// 刪除用戶
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { adminPassword } = req.body;

    // 權限檢查
    if (!req.user || req.user.role !== 'ADMIN') {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'AUTHORIZATION_ERROR',
          message: '權限不足，只有管理員可以刪除用戶',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      };
      
      return res.status(403).json(response);
    }

    // 驗證管理員密碼
    if (!adminPassword) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '請提供管理員密碼以確認刪除操作',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      };
      
      return res.status(400).json(response);
    }

    // 獲取當前用戶以驗證密碼
    const currentUser = await userService.getUserById(req.user.id);
    if (!currentUser) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'AUTHORIZATION_ERROR',
          message: '當前用戶不存在',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      };
      
      return res.status(403).json(response);
    }

    // 驗證管理員密碼
    const isPasswordValid = await bcrypt.compare(adminPassword, currentUser.password);
    
    if (!isPasswordValid) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: '管理員密碼錯誤',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      };
      
      return res.status(401).json(response);
    }

    // 檢查要刪除的用戶是否存在
    const userToDelete = await userService.getUserById(id);
    if (!userToDelete) {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: '要刪除的用戶不存在',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      };
      
      return res.status(404).json(response);
    }

    // 檢查是否為最後一個管理員
    if (userToDelete.role === 'ADMIN') {
      const stats = await userService.getUserStats();
      if (stats.admin <= 1) {
        const response: ApiResponse = {
          success: false,
          error: {
            code: 'BUSINESS_RULE_ERROR',
            message: '不能刪除最後一個管理員',
            timestamp: new Date().toISOString()
          },
          timestamp: new Date().toISOString()
        };
        
        return res.status(400).json(response);
      }
    }

    const deletedUser = await userService.deleteUser(id);

    // 記錄活動
    await createActivityLog({
      userId: req.user.id,
      action: LogAction.DELETE,
      module: LogModule.USER,
      description: `刪除用戶: ${deletedUser.username}`,
      status: LogStatus.SUCCESS,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: deletedUser.id,
      resourceType: 'User',
      userSnapshot: {
        id: deletedUser.id,
        username: deletedUser.username,
        name: deletedUser.name,
        email: deletedUser.email,
        role: deletedUser.role
      }
    });

    const response: ApiResponse<any> = {
      success: true,
      data: { message: '用戶刪除成功' },
      message: '用戶刪除成功',
      timestamp: new Date().toISOString()
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in deleteUser controller:', error);
    
    // 記錄失敗的活動
    await createActivityLog({
      userId: req.user?.id,
      action: LogAction.DELETE,
      module: LogModule.USER,
      description: `嘗試刪除用戶失敗: ${req.params.id}`,
      status: LogStatus.FAILED,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      resourceId: req.params.id,
      resourceType: 'User',
      metadata: { error: error instanceof Error ? error.message : '未知錯誤' }
    });
    
    const response: ApiResponse = {
      success: false,
      error: {
        code: 'USER_DELETE_ERROR',
        message: error instanceof Error ? error.message : '刪除用戶失敗',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };

    res.status(400).json(response);
  }
};

// 獲取律師列表
export const logout = async (req: Request, res: Response) => {
  try {
    // 登出不需要特別的後端處理，主要是記錄日誌
    // 前端會清除 token，這裡只是確認登出操作
    res.json({ 
      message: '登出成功',
      success: true 
    });
  } catch (error) {
    console.error('登出錯誤:', error);
    res.status(500).json({ 
      message: '登出失敗', 
      error: 'Internal server error' 
    });
  }
};

export const getLawyers = async (req: Request, res: Response) => {
  try {
    const lawyers = await userService.getLawyers();

    const response: ApiResponse<any> = {
      success: true,
      data: lawyers,
      message: '獲取律師列表成功',
      timestamp: new Date().toISOString()
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getLawyers controller:', error);
    
    const response: ApiResponse = {
      success: false,
      error: {
        code: 'LAWYER_FETCH_ERROR',
        message: error instanceof Error ? error.message : '獲取律師列表失敗',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };

    res.status(500).json(response);
  }
}; 

// 搜索用戶
export const searchUsers = async (req: Request, res: Response) => {
  try {
    const { query } = req.query;
    
    if (!query || typeof query !== 'string') {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '請提供搜索關鍵字',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      };
      
      return res.status(400).json(response);
    }

    const users = await userService.searchUsers(query);

    const response: ApiResponse<any> = {
      success: true,
      data: users,
      message: '搜索用戶成功',
      timestamp: new Date().toISOString()
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in searchUsers controller:', error);
    
    const response: ApiResponse = {
      success: false,
      error: {
        code: 'USER_SEARCH_ERROR',
        message: error instanceof Error ? error.message : '搜索用戶失敗',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };

    res.status(500).json(response);
  }
};

// 獲取用戶統計
export const getUserStats = async (req: Request, res: Response) => {
  try {
    // 權限檢查
    if (!req.user || req.user.role !== 'ADMIN') {
      const response: ApiResponse = {
        success: false,
        error: {
          code: 'AUTHORIZATION_ERROR',
          message: '權限不足，只有管理員可以查看用戶統計',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      };
      
      return res.status(403).json(response);
    }

    const stats = await userService.getUserStats();

    const response: ApiResponse<any> = {
      success: true,
      data: stats,
      message: '獲取用戶統計成功',
      timestamp: new Date().toISOString()
    };

    res.json(response);
  } catch (error) {
    logger.error('Error in getUserStats controller:', error);
    
    const response: ApiResponse = {
      success: false,
      error: {
        code: 'USER_STATS_ERROR',
        message: error instanceof Error ? error.message : '獲取用戶統計失敗',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    };

    res.status(500).json(response);
  }
}; 