import { Router } from 'express';
import {
  createMeeting,
  getMeetings,
  getMeetingById,
  updateMeeting,
  deleteMeeting,
  getMeetingTypeStats
} from '../controllers/meetingController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, meetingValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 所有會議記錄相關路由都需要認證
router.use(authenticateToken);

// 會議記錄路由
router.post('/', 
  validateRequest(meetingValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.MEETING, '新增會議'), 
  createMeeting
);
router.get('/', getMeetings);
router.get('/:id', getMeetingById);
router.put('/:id', 
  validateRequest(meetingValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.MEETING, '更新會議'), 
  updateMeeting
);
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.MEETING, '刪除會議'), deleteMeeting);
router.get('/case/:caseId/stats', getMeetingTypeStats);

export const meetingRoutes = router; 