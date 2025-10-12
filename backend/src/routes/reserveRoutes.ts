import express from 'express';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, validateParams, validateQuery, reserveValidationSchemas, commonValidationSchemas, validationRules } from '../middlewares/validation';
import { z } from 'zod';
import { LogAction, LogModule } from '@prisma/client';
import {
  getReserves,
  getReserve,
  createReserve,
  updateReserve,
  addToReserve,
  refundReserve,
  deleteReserve,
  getReserveStats,
  getCaseActiveReserves,
  mergeCaseReserves,
  getReserveTransactions,
  getCaseReserveTransactions,
  processCaseClosureReserves,
  batchRefundCaseReserves,
  checkCaseReserveRefundStatus
} from '../controllers/reserveController';

const router = express.Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 統計路由 - 放在具體ID路由之前
router.get('/stats', getReserveStats);

// 案件相關備用金路由
router.get('/case/:caseId/active', 
  validateParams(z.object({ caseId: validationRules.uuid })),
  getCaseActiveReserves
);
router.get('/case/:caseId/transactions', 
  validateParams(z.object({ caseId: validationRules.uuid })),
  validateQuery(commonValidationSchemas.listQuery),
  getCaseReserveTransactions
);
router.post('/case/:caseId/merge', 
  validateParams(z.object({ caseId: validationRules.uuid })),
  validateRequest(reserveValidationSchemas.merge),
  logActivity(LogAction.UPDATE, LogModule.RESERVE, '合併案件備用金'), 
  mergeCaseReserves
);

// CRUD 路由
router.get('/', 
  validateQuery(commonValidationSchemas.listQuery),
  getReserves
);
router.get('/:id', 
  validateParams(commonValidationSchemas.idParam),
  getReserve
);
router.post('/', 
  validateRequest(reserveValidationSchemas.create),
  createReserve
);
router.put('/:id', 
  validateParams(commonValidationSchemas.idParam),
  validateRequest(reserveValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.RESERVE, '更新備用金'), 
  updateReserve
);
router.delete('/:id', 
  validateParams(commonValidationSchemas.idParam),
  logActivity(LogAction.DELETE, LogModule.RESERVE, '刪除備用金'), 
  deleteReserve
);

// 特殊操作路由
router.post('/:id/add', 
  validateParams(commonValidationSchemas.idParam),
  validateRequest(reserveValidationSchemas.addToReserve),
  logActivity(LogAction.PAYMENT, LogModule.RESERVE, '存入備用金'), 
  addToReserve
);
router.post('/:id/refund', 
  validateParams(commonValidationSchemas.idParam),
  validateRequest(reserveValidationSchemas.refund),
  logActivity(LogAction.PAYMENT, LogModule.RESERVE, '退還備用金'), 
  refundReserve
);
router.get('/:reserveId/transactions', 
  validateParams(z.object({ reserveId: validationRules.uuid })),
  validateQuery(commonValidationSchemas.listQuery),
  getReserveTransactions
);

// 新增：案件結案備用金處理路由
router.get('/case/:caseId/refund-status', 
  validateParams(z.object({ caseId: validationRules.uuid })),
  checkCaseReserveRefundStatus
);
router.post('/case/:caseId/closure-process', 
  validateParams(z.object({ caseId: validationRules.uuid })),
  logActivity(LogAction.UPDATE, LogModule.RESERVE, '案件結案處理備用金'), 
  processCaseClosureReserves
);
router.post('/case/:caseId/batch-refund', 
  validateParams(z.object({ caseId: validationRules.uuid })),
  logActivity(LogAction.PAYMENT, LogModule.RESERVE, '批量退還案件備用金'), 
  batchRefundCaseReserves
);

export default router; 