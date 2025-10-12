import { Router } from 'express';
import {
  createSchedule,
  getSchedules,
  getScheduleById,
  updateSchedule,
  deleteSchedule,
  getScheduleStats
} from '../controllers/scheduleController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, scheduleValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 所有日程相關路由都需要認證
router.use(authenticateToken);

// 日程路由
router.post('/', 
  validateRequest(scheduleValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.SCHEDULE, '新增日程'), 
  createSchedule
);
router.get('/', getSchedules);
router.get('/stats', getScheduleStats);
router.get('/:id', getScheduleById);
router.put('/:id', 
  validateRequest(scheduleValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.SCHEDULE, '更新日程'), 
  updateSchedule
);
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.SCHEDULE, '刪除日程'), deleteSchedule);

export const scheduleRoutes = router; 