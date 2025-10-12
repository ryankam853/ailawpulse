import { Router } from 'express';
import {
  createOperationalFundExpense,
  getOperationalFundExpenses,
  getOperationalFundExpenseById,
  updateOperationalFundExpense,
  deleteOperationalFundExpense,
  approveOperationalFundExpense,
  getOperationalFundExpenseStats
} from '../controllers/operationalFundExpenseController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, validateParams, validateQuery, operationalFundExpenseValidationSchemas, commonValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 創建營運基金支出
router.post('/', 
  validateRequest(operationalFundExpenseValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.MONTHLY_FUND, '新增營運基金支出'), 
  createOperationalFundExpense
);

// 獲取營運基金支出列表
router.get('/', 
  validateQuery(commonValidationSchemas.listQuery),
  getOperationalFundExpenses
);

// 獲取營運基金支出統計
router.get('/stats', getOperationalFundExpenseStats);

// 獲取單個營運基金支出詳情
router.get('/:id', 
  validateParams(commonValidationSchemas.idParam),
  getOperationalFundExpenseById
);

// 更新營運基金支出
router.put('/:id', 
  validateParams(commonValidationSchemas.idParam),
  validateRequest(operationalFundExpenseValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.MONTHLY_FUND, '更新營運基金支出'), 
  updateOperationalFundExpense
);

// 刪除營運基金支出
router.delete('/:id', 
  validateParams(commonValidationSchemas.idParam),
  logActivity(LogAction.DELETE, LogModule.MONTHLY_FUND, '刪除營運基金支出'), 
  deleteOperationalFundExpense
);

// 審核營運基金支出
router.patch('/:id/approve', 
  validateParams(commonValidationSchemas.idParam),
  validateRequest(operationalFundExpenseValidationSchemas.approve),
  logActivity(LogAction.APPROVE, LogModule.MONTHLY_FUND, '審核營運基金支出'), 
  approveOperationalFundExpense
);

export default router; 