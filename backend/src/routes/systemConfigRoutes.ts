import express from 'express';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, systemConfigValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';
import {
  getSystemConfigs,
  getSystemConfigsByCategory,
  getSystemConfigCategories,
  createSystemConfig,
  updateSystemConfig,
  deleteSystemConfig,
  bulkCreateSystemConfigs,
  updateSystemConfigOrder,
  toggleSystemConfigStatus
} from '../controllers/systemConfigController';

const router = express.Router();

// 所有路由都需要身份驗證
router.use(authenticateToken);

// 獲取系統配置列表 (支援分頁、搜尋、篩選)
router.get('/', getSystemConfigs);

// 獲取所有配置分類
router.get('/categories', getSystemConfigCategories);

// 按分類獲取系統配置 (用於動態下拉選單)
router.get('/category/:category', getSystemConfigsByCategory);

// 創建單個系統配置
router.post('/', 
  validateRequest(systemConfigValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '新增系統配置'), 
  createSystemConfig
);

// 批量創建系統配置
router.post('/bulk', 
  validateRequest(systemConfigValidationSchemas.bulkCreate),
  logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '批量新增系統配置'), 
  bulkCreateSystemConfigs
);

// 更新配置排序
router.patch('/order', logActivity(LogAction.UPDATE, LogModule.SYSTEM_CONFIG, '更新系統配置排序'), updateSystemConfigOrder);

// 更新系統配置
router.put('/:id', 
  validateRequest(systemConfigValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.SYSTEM_CONFIG, '更新系統配置'), 
  updateSystemConfig
);

// 切換系統配置狀態
router.patch('/:id/toggle-status', logActivity(LogAction.UPDATE, LogModule.SYSTEM_CONFIG, '切換系統配置狀態'), toggleSystemConfigStatus);

// 刪除系統配置
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.SYSTEM_CONFIG, '刪除系統配置'), deleteSystemConfig);

export default router; 