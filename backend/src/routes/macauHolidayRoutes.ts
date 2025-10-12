import express from 'express';
import { 
  initializeMacauHolidays,
  getMacauHolidays,
  checkMacauHoliday,
  getMacauHolidayStats,
  createMacauHoliday,
  updateMacauHoliday,
  deleteMacauHoliday,
  copyHolidaysFromYear,
  getAvailableYears,
  clearYearHolidays
} from '../controllers/macauHolidayController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, macauHolidayValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';

const router = express.Router();

// 初始化澳門假期數據
router.post('/init', 
  validateRequest(macauHolidayValidationSchemas.init),
  logActivity(LogAction.CREATE, LogModule.HOLIDAY, '初始化澳門假期數據'), 
  initializeMacauHolidays
);

// 獲取澳門假期列表
router.get('/', getMacauHolidays);

// 獲取假期統計
router.get('/stats', getMacauHolidayStats);

// 獲取可用年份列表
router.get('/years', getAvailableYears);

// 檢查指定日期是否為澳門假期
router.get('/check/:date', checkMacauHoliday);

// 新增假期
router.post('/', 
  validateRequest(macauHolidayValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.HOLIDAY, '新增澳門假期'), 
  createMacauHoliday
);

// 更新假期
router.put('/:id', 
  validateRequest(macauHolidayValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.HOLIDAY, '更新澳門假期'), 
  updateMacauHoliday
);

// 刪除假期
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.HOLIDAY, '刪除澳門假期'), deleteMacauHoliday);

// 從指定年份複製假期到目標年份
router.post('/copy', 
  validateRequest(macauHolidayValidationSchemas.copy),
  logActivity(LogAction.CREATE, LogModule.HOLIDAY, '複製年份假期'), 
  copyHolidaysFromYear
);

// 清空指定年份的假期
router.delete('/year/:year', logActivity(LogAction.DELETE, LogModule.HOLIDAY, '清空年份假期'), clearYearHolidays);

export default router; 