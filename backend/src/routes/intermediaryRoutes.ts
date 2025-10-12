import { Router } from 'express';
import {
  getIntermediaries,
  getIntermediaryById,
  createIntermediary,
  updateIntermediary,
  deleteIntermediary,
  getActiveIntermediaries
} from '../controllers/intermediaryController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, intermediaryValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 所有中介人相關路由都需要認證
router.use(authenticateToken);

// 中介人路由
router.get('/active', getActiveIntermediaries);  // 獲取啟用的中介人列表
router.post('/', 
  validateRequest(intermediaryValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.INTERMEDIARY, '新增中介人'), 
  createIntermediary
);
router.get('/', getIntermediaries);
router.get('/:id', getIntermediaryById);
router.put('/:id', 
  validateRequest(intermediaryValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.INTERMEDIARY, '更新中介人資料'), 
  updateIntermediary
);
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.INTERMEDIARY, '刪除中介人'), deleteIntermediary);

export const intermediaryRoutes = router; 