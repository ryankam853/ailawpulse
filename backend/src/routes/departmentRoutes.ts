/**
 * 部門路由
 * 定義所有部門相關的 API 端點
 */

import { Router } from 'express';
import {
  createDepartment,
  getDepartmentById,
  getAllDepartments,
  getDepartmentTree,
  updateDepartment,
  deleteDepartment,
  moveDepartment,
  getDepartmentUsers,
  assignUserToDepartment,
  batchAssignUsersToDepartment,
  removeUserFromDepartment,
  setDepartmentManager,
  removeDepartmentManager,
  getDepartmentStats,
  getDepartmentPermissions,
} from '../controllers/departmentController';
import { authenticateToken, requireAdmin } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { LogAction, LogModule } from '../types/database';

const router = Router();

// ==================== 部門基本操作 ====================

/**
 * @route   POST /api/departments
 * @desc    創建新部門
 * @access  Admin only
 */
router.post(
  '/',
  authenticateToken,
  requireAdmin,
  logActivity(LogAction.CREATE, LogModule.DEPARTMENT, '創建部門'),
  createDepartment
);

/**
 * @route   GET /api/departments
 * @desc    獲取所有部門（平面列表，支持分頁和篩選）
 * @access  Authenticated users
 */
router.get(
  '/',
  authenticateToken,
  getAllDepartments
);

/**
 * @route   GET /api/departments/tree
 * @desc    獲取部門樹狀結構
 * @access  Authenticated users
 */
router.get(
  '/tree',
  authenticateToken,
  getDepartmentTree
);

/**
 * @route   GET /api/departments/stats
 * @desc    獲取部門統計信息
 * @access  Admin only
 */
router.get(
  '/stats',
  authenticateToken,
  requireAdmin,
  getDepartmentStats
);

/**
 * @route   GET /api/departments/:id
 * @desc    獲取單個部門詳情
 * @access  Authenticated users
 */
router.get(
  '/:id',
  authenticateToken,
  getDepartmentById
);

/**
 * @route   PUT /api/departments/:id
 * @desc    更新部門信息
 * @access  Admin only
 */
router.put(
  '/:id',
  authenticateToken,
  requireAdmin,
  logActivity(LogAction.UPDATE, LogModule.DEPARTMENT, '更新部門'),
  updateDepartment
);

/**
 * @route   DELETE /api/departments/:id
 * @desc    刪除部門
 * @access  Admin only
 */
router.delete(
  '/:id',
  authenticateToken,
  requireAdmin,
  logActivity(LogAction.DELETE, LogModule.DEPARTMENT, '刪除部門'),
  deleteDepartment
);

/**
 * @route   POST /api/departments/:id/move
 * @desc    移動部門到新的父部門
 * @access  Admin only
 */
router.post(
  '/:id/move',
  authenticateToken,
  requireAdmin,
  logActivity(LogAction.UPDATE, LogModule.DEPARTMENT, '移動部門'),
  moveDepartment
);

// ==================== 部門用戶管理 ====================

/**
 * @route   GET /api/departments/:id/users
 * @desc    獲取部門下的用戶
 * @access  Authenticated users
 */
router.get(
  '/:id/users',
  authenticateToken,
  getDepartmentUsers
);

/**
 * @route   POST /api/departments/users/assign
 * @desc    分配用戶到部門
 * @access  Admin only
 */
router.post(
  '/users/assign',
  authenticateToken,
  requireAdmin,
  logActivity(LogAction.UPDATE, LogModule.DEPARTMENT, '分配用戶到部門'),
  assignUserToDepartment
);

/**
 * @route   POST /api/departments/users/batch-assign
 * @desc    批量分配用戶到部門
 * @access  Admin only
 */
router.post(
  '/users/batch-assign',
  authenticateToken,
  requireAdmin,
  logActivity(LogAction.UPDATE, LogModule.DEPARTMENT, '批量分配用戶到部門'),
  batchAssignUsersToDepartment
);

/**
 * @route   DELETE /api/departments/:departmentId/users/:userId
 * @desc    從部門移除用戶
 * @access  Admin only
 */
router.delete(
  '/:departmentId/users/:userId',
  authenticateToken,
  requireAdmin,
  logActivity(LogAction.UPDATE, LogModule.DEPARTMENT, '從部門移除用戶'),
  removeUserFromDepartment
);

// ==================== 部門負責人管理 ====================

/**
 * @route   POST /api/departments/managers
 * @desc    設置部門負責人
 * @access  Admin only
 */
router.post(
  '/managers',
  authenticateToken,
  requireAdmin,
  logActivity(LogAction.UPDATE, LogModule.DEPARTMENT, '設置部門負責人'),
  setDepartmentManager
);

/**
 * @route   DELETE /api/departments/managers/:managerId
 * @desc    移除部門負責人
 * @access  Admin only
 */
router.delete(
  '/managers/:managerId',
  authenticateToken,
  requireAdmin,
  logActivity(LogAction.UPDATE, LogModule.DEPARTMENT, '移除部門負責人'),
  removeDepartmentManager
);

// ==================== 部門權限管理 ====================

/**
 * @route   GET /api/departments/:id/permissions
 * @desc    獲取部門權限
 * @access  Admin only
 */
router.get(
  '/:id/permissions',
  authenticateToken,
  requireAdmin,
  getDepartmentPermissions
);

export const departmentRoutes = router;

