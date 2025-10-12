export { 
  authenticateToken, 
  requireAdmin, 
  AuthenticatedRequest 
} from '../middlewares/auth';

// 保留為相容性入口，轉發至新的 middlewares 目錄。