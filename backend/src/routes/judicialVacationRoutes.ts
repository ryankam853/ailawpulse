import express from 'express';
import {
  initializeJudicialVacations,
  getJudicialVacations,
  createJudicialVacation,
  updateJudicialVacation,
  deleteJudicialVacation,
  getJudicialVacationStats,
  checkJudicialVacation,
  getAvailableVacationYears,
  copyJudicialVacationsFromYear,
  clearYearJudicialVacations
} from '../controllers/judicialVacationController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, judicialVacationValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';

const router = express.Router();

// 初始化司法假期數據
router.post('/initialize', logActivity(LogAction.CREATE, LogModule.HOLIDAY, '初始化司法假期數據'), initializeJudicialVacations);

// 獲取司法假期列表
router.get('/', getJudicialVacations);

// 新增司法假期
router.post('/', 
  validateRequest(judicialVacationValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.HOLIDAY, '新增司法假期'), 
  createJudicialVacation
);

// 更新司法假期
router.put('/:id', 
  validateRequest(judicialVacationValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.HOLIDAY, '更新司法假期'), 
  updateJudicialVacation
);

// 刪除司法假期
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.HOLIDAY, '刪除司法假期'), deleteJudicialVacation);

// 獲取司法假期統計
router.get('/stats', getJudicialVacationStats);

// 檢查指定日期是否在司法假期內
router.get('/check/:date', checkJudicialVacation);

// 獲取可用年份列表
router.get('/years', getAvailableVacationYears);

// 從指定年份複製司法假期
router.post('/copy-from-year', 
  validateRequest(judicialVacationValidationSchemas.copyFromYear),
  logActivity(LogAction.CREATE, LogModule.HOLIDAY, '複製司法假期'), 
  copyJudicialVacationsFromYear
);

// 清空指定年份的司法假期
router.delete('/year/:year', logActivity(LogAction.DELETE, LogModule.HOLIDAY, '清空司法假期'), clearYearJudicialVacations);

export default router; 