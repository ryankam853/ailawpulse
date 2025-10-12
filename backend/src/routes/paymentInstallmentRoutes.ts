import { Router } from 'express';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, validateParams, validateQuery, paymentInstallmentValidationSchemas, commonValidationSchemas, validationRules } from '../middlewares/validation';
import { z } from 'zod';
import { LogAction, LogModule } from '@prisma/client';
import {
  createInstallmentPlan,
  getInstallmentsByRecord,
  markInstallmentPaid,
  getOverdueInstallments,
  getUnpaidInstallments,
  updateInstallment,
  cancelInstallment,
  getInstallmentStats,
} from '../controllers/paymentInstallmentController';

const router = Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 獲取分期統計資訊
router.get('/stats', getInstallmentStats);

// 查詢逾期分期
router.get('/overdue', 
  validateQuery(commonValidationSchemas.listQuery),
  getOverdueInstallments
);

// 查詢未付款分期
router.get('/unpaid', 
  validateQuery(commonValidationSchemas.listQuery),
  getUnpaidInstallments
);

// 為特定收入記錄創建分期計劃
router.post('/financial-record/:financialRecordId/create-plan', 
  validateParams(z.object({ financialRecordId: validationRules.uuid })),
  validateRequest(paymentInstallmentValidationSchemas.createPlan),
  logActivity(LogAction.CREATE, LogModule.FINANCIAL, '創建分期付款計劃'), 
  createInstallmentPlan
);

// 獲取特定收入記錄的分期列表
router.get('/financial-record/:financialRecordId/installments', 
  validateParams(z.object({ financialRecordId: validationRules.uuid })),
  validateQuery(commonValidationSchemas.listQuery),
  getInstallmentsByRecord
);

// 標記分期已付款
router.put('/:installmentId/mark-paid', 
  validateParams(z.object({ installmentId: validationRules.uuid })),
  validateRequest(paymentInstallmentValidationSchemas.markPaid),
  logActivity(LogAction.PAYMENT, LogModule.FINANCIAL, '標記分期已付款'), 
  markInstallmentPaid
);

// 更新分期記錄
router.put('/:installmentId', 
  validateParams(z.object({ installmentId: validationRules.uuid })),
  validateRequest(paymentInstallmentValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.FINANCIAL, '更新分期記錄'), 
  updateInstallment
);

// 取消分期記錄
router.delete('/:installmentId', 
  validateParams(z.object({ installmentId: validationRules.uuid })),
  logActivity(LogAction.DELETE, LogModule.FINANCIAL, '取消分期記錄'), 
  cancelInstallment
);

export const paymentInstallmentRoutes = router; 