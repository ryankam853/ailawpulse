import { Router } from 'express';
import { logout } from '../controllers/userController';
import { login, getCurrentUser } from '../controllers/authController';
import { authenticateToken } from '../middlewares/auth';
import { logLogin, logLogout } from '../middlewares/activityLogMiddleware';
import { validateRequest, authValidationSchemas } from '../middlewares/validation';

const router = Router();

// 公開路由
router.post('/login', 
  validateRequest(authValidationSchemas.login),
  logLogin, 
  login
);

// 需要認證的路由
router.get('/me', authenticateToken, getCurrentUser);
router.post('/logout', authenticateToken, logLogout, logout);

export const authRoutes = router; 