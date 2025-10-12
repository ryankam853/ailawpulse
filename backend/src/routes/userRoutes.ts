import { Router } from 'express';
import { createUser, getAllUsers, updateUser, deleteUser, getLawyers } from '../controllers/userController';
import { login } from '../controllers/authController';
import { authenticateToken, requireAdmin } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { validateRequest, userValidationSchemas } from '../middlewares/validation';
import { LogAction, LogModule } from '../types/database';

const router = Router();

// 公開路由
router.post('/login', logActivity(LogAction.LOGIN, LogModule.AUTH, '用戶登入'), login);
router.post('/register', 
  validateRequest(userValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.USER, '用戶註冊'), 
  createUser
);

// 需要認證的路由
router.get('/', authenticateToken, requireAdmin, getAllUsers); // 管理員專用的用戶列表
router.put('/:id', 
  authenticateToken, 
  requireAdmin, 
  validateRequest(userValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.USER, '更新用戶資料'), 
  updateUser
);
router.delete('/:id', authenticateToken, requireAdmin, logActivity(LogAction.DELETE, LogModule.USER, '刪除用戶'), deleteUser);
router.get('/lawyers', authenticateToken, getLawyers);

export const userRoutes = router; 