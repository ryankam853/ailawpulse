import { Router } from 'express';
import * as performanceController from '../controllers/performanceController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 獲取律師業績統計
router.get('/lawyers', performanceController.getLawyerPerformance);

// 獲取客戶來源統計
router.get('/client-sources', performanceController.getClientSources);

// 獲取中介人業績統計
router.get('/intermediaries', performanceController.getIntermediaryPerformance);

// 獲取完整業績統計
router.get('/summary', performanceController.getPerformanceSummary);

export default router;