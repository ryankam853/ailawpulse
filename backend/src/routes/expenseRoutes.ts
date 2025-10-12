import { Router } from 'express';
import {
  createExpense,
  getExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseStats
} from '../controllers/expenseController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, expenseValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 所有費用相關路由都需要認證
router.use(authenticateToken);

// 費用路由
router.post('/', 
  validateRequest(expenseValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.FINANCIAL, '新增費用記錄'), 
  createExpense
);
router.get('/stats', getExpenseStats);
router.get('/', getExpenses);
router.get('/:id', getExpenseById);
router.put('/:id', 
  validateRequest(expenseValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.FINANCIAL, '更新費用記錄'), 
  updateExpense
);
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.FINANCIAL, '刪除費用記錄'), deleteExpense);

export const expenseRoutes = router; 