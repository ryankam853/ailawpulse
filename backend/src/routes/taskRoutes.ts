import { Router } from 'express';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getLawyerTaskStats
} from '../controllers/taskController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, taskValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 所有任務相關路由都需要認證
router.use(authenticateToken);

// 任務路由
router.post('/', 
  validateRequest(taskValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.TASK, '新增任務'), 
  createTask
);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.put('/:id', 
  validateRequest(taskValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.TASK, '更新任務'), 
  updateTask
);
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.TASK, '刪除任務'), deleteTask);
router.get('/lawyer/:lawyerId/stats', getLawyerTaskStats);

export const taskRoutes = router; 