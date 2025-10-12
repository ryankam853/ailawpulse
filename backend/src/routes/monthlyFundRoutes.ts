import { Router } from 'express';
import {
  calculateMonthlyFund,
  getMonthlyFunds,
  getMonthlyFundById,
  markRentPaid,
  approveMonthlyFund,
  getMonthlyFundStats,
  deleteMonthlyFund,
  getMonthlyFundTrail
} from '../controllers/monthlyFundController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, validateParams, validateQuery, monthlyFundValidationSchemas, commonValidationSchemas, validationRules } from '../middlewares/validation';
import { z } from 'zod';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 計算指定月份的基金數據
router.post('/calculate', 
  validateRequest(monthlyFundValidationSchemas.calculate),
  logActivity(LogAction.CREATE, LogModule.MONTHLY_FUND, '計算每月基金'), 
  calculateMonthlyFund
);

// 獲取每月基金列表
router.get('/', 
  validateQuery(commonValidationSchemas.listQuery),
  getMonthlyFunds
);

// 獲取每月基金統計
router.get('/stats', getMonthlyFundStats);

// 獲取基金軌跡（從最早月份到指定月份）
router.get('/trail/:year/:month', 
  validateParams(z.object({ 
    year: z.coerce.number().int().min(2020).max(2100),
    month: z.coerce.number().int().min(1).max(12)
  })),
  getMonthlyFundTrail
);

// 獲取單個月份基金詳情
router.get('/:id', 
  validateParams(commonValidationSchemas.idParam),
  getMonthlyFundById
);

// 標記租金已付
router.patch('/:id/rent-paid', 
  validateParams(commonValidationSchemas.idParam),
  logActivity(LogAction.PAYMENT, LogModule.MONTHLY_FUND, '標記租金已付'), 
  markRentPaid
);

// 審核每月基金
router.patch('/:id/approve', 
  validateParams(commonValidationSchemas.idParam),
  validateRequest(monthlyFundValidationSchemas.approve),
  logActivity(LogAction.APPROVE, LogModule.MONTHLY_FUND, '審核每月基金'), 
  approveMonthlyFund
);

// 刪除每月基金記錄
router.delete('/:id', 
  validateParams(commonValidationSchemas.idParam),
  logActivity(LogAction.DELETE, LogModule.MONTHLY_FUND, '刪除每月基金記錄'), 
  deleteMonthlyFund
);

export default router; 