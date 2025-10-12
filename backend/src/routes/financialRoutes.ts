import { Router } from 'express';
import {
  createFinancialRecord,
  getFinancialRecords,
  getFinancialRecordById,
  updateFinancialRecord,
  deleteFinancialRecord,
  getFinancialStats,
  exportCaseExpensesPDF
} from '../controllers/financialController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, validateParams, validateQuery, financialValidationSchemas, commonValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 所有財務相關路由都需要認證
router.use(authenticateToken);

// 先定義具體路由，再定義通用路由
router.get('/case/:caseId/expenses/export/pdf', exportCaseExpensesPDF);  // 導出案件支出記錄 PDF

// 財務記錄路由
router.get('/stats', getFinancialStats);  // 獲取財務統計
router.post('/', 
  validateRequest(financialValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.FINANCIAL, '新增財務記錄', {
    resourceType: 'FinancialRecord',
    metadata: {
      description: '新增財務記錄（收入/支出）'
    }
  }), 
  createFinancialRecord
);
router.get('/', 
  validateQuery(commonValidationSchemas.financialQuery),
  getFinancialRecords
);
router.get('/:id', 
  validateParams(commonValidationSchemas.idParam),
  getFinancialRecordById
);
router.put('/:id', 
  validateParams(commonValidationSchemas.idParam),
  validateRequest(financialValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.FINANCIAL, '更新財務記錄'), 
  updateFinancialRecord
);
router.delete('/:id', 
  validateParams(commonValidationSchemas.idParam),
  logActivity(LogAction.DELETE, LogModule.FINANCIAL, '刪除財務記錄'), 
  deleteFinancialRecord
);

export const financialRoutes = router; 