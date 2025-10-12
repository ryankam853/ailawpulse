import express from 'express';
import { authenticateToken } from '../middlewares/auth';
import {
  getActivityLogsController,
  getActivityLogByIdController,
  deleteActivityLogController,
  getLogStats,
  cleanupLogs,
  exportLogs
} from '../controllers/activityLogController';
import { logger } from '../utils/logger';

const router = express.Router();

// 請求日誌中間件
router.use((req, res, next) => {
  logger.info(`ActivityLog Route: ${req.method} ${req.originalUrl}`);
  next();
});

// 所有路由都需要身份驗證
router.use(authenticateToken);

// 獲取日誌列表
router.get('/', getActivityLogsController as any);

// 獲取日誌統計
router.get('/stats', getLogStats as any);

// 獲取日誌詳情
router.get('/:id', getActivityLogByIdController as any);

// 刪除日誌
router.delete('/:id', deleteActivityLogController as any);

// 清理舊日誌
router.delete('/cleanup', cleanupLogs as any);

// 導出日誌
router.get('/export/csv', exportLogs as any);

export default router; 