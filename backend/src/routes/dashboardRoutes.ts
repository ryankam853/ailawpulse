import { Router } from 'express';
import { 
  getDashboardStats,
  getRecentActivities,
  getUpcomingDeadlines,
  getCaseDistribution,
  getFinancialSummary,
  getTimeManagementStats,
  getHistoricalRevenue,
  getClientSatisfaction,
  getSystemStatus,
  getClientGrowthStats
} from '../controllers/dashboardController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 應用認證中間件到所有路由
router.use(authenticateToken);

// 儀表板統計數據
router.get('/stats', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢儀表板統計'), getDashboardStats);

// 最近活動
router.get('/recent-activities', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢最近活動'), getRecentActivities);

// 即將到來的截止日期
router.get('/upcoming-deadlines', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢截止日期'), getUpcomingDeadlines);

// 案件分布統計
router.get('/case-distribution', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢案件分布'), getCaseDistribution);

// 財務摘要
router.get('/financial-summary', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢財務摘要'), getFinancialSummary);

// 時間管理統計
router.get('/time-management-stats', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢時間管理統計'), getTimeManagementStats);

// 歷史收入數據
router.get('/historical-revenue', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢歷史收入'), getHistoricalRevenue);

// 客戶滿意度
router.get('/client-satisfaction', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢客戶滿意度'), getClientSatisfaction);

// 系統狀態
router.get('/system-status', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢系統狀態'), getSystemStatus);

// 客戶增長統計
router.get('/client-growth', logActivity(LogAction.CREATE, LogModule.SYSTEM_CONFIG, '查詢客戶增長統計'), getClientGrowthStats);

export const dashboardRoutes = router; 