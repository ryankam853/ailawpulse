import { Router } from 'express';
import { validateRequest, caseValidationSchemas } from '../middlewares/validation';
import {
  createCase,
  getCases,
  getCaseById,
  updateCase,
  deleteCase,
  checkCaseConflict,
  getCaseByFileNumber
} from '../controllers/caseController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 所有案件相關路由都需要認證
router.use(authenticateToken);

// 案件路由
router.post('/', 
  validateRequest(caseValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.CASE, '新增案件'), 
  createCase
);
router.get('/', getCases);
router.get('/file/:fileNumber', getCaseByFileNumber); // 根據檔案編號搜索案件
router.get('/:id', getCaseById);
router.put('/:id', 
  validateRequest(caseValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.CASE, '更新案件'), 
  updateCase
);
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.CASE, '刪除案件'), deleteCase);
router.post('/check-conflict', checkCaseConflict);

export const caseRoutes = router; 