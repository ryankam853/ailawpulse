import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, workLogValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';
import {
  createWorkLog,
  getWorkLogsByCaseId,
  getWorkLogById,
  updateWorkLog,
  deleteWorkLog,
  exportWorkLogsPDF,
  exportFlowChartPDF
} from '../controllers/workLogController';
import { logger } from '../utils/logger';

const router = Router();

// 所有路由都需要身份驗證
router.use(authenticateToken);

// 請求日誌中間件
router.use((req, res, next) => {
  logger.info(`WorkLog Route: ${req.method} ${req.originalUrl}`);
  next();
});

// 先定義具體路由，再定義通用路由
router.get('/:caseId/export/pdf', logActivity(LogAction.EXPORT, LogModule.CASE, '導出工作紀錄PDF'), exportWorkLogsPDF);
router.get('/:caseId/export/flowchart', logActivity(LogAction.EXPORT, LogModule.CASE, '導出工作流程圖PDF'), exportFlowChartPDF);
router.get('/:caseId/:id', getWorkLogById);
router.put('/:caseId/:id', 
  validateRequest(workLogValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.CASE, '更新工作紀錄'), 
  updateWorkLog
);
router.delete('/:caseId/:id', logActivity(LogAction.DELETE, LogModule.CASE, '刪除工作紀錄'), deleteWorkLog);
router.get('/:caseId', getWorkLogsByCaseId);
router.post('/:caseId', 
  validateRequest(workLogValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.CASE, '新增工作紀錄'), 
  createWorkLog
);

export const workLogRoutes = router; 