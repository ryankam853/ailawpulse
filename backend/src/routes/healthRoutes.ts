import { Router } from 'express';
import {
  basicHealth,
  detailedHealth,
  databaseHealth,
  cacheHealth,
  performanceMetrics,
  dependenciesHealth,
  systemResources
} from '../controllers/healthController';
import { authenticateToken } from '../middlewares/auth';
import { performanceMonitoringMiddleware } from '../services/performanceService';

const router = Router();

// 應用性能監控中間件到所有路由
router.use(performanceMonitoringMiddleware);

/**
 * @swagger
 * components:
 *   schemas:
 *     HealthStatus:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum: [healthy, unhealthy, degraded]
 *         timestamp:
 *           type: string
 *           format: date-time
 * 
 * /api/health:
 *   get:
 *     summary: 基本健康檢查
 *     description: 快速檢查系統是否正常運行，通常用於負載均衡器健康檢查
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: 系統健康
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthStatus'
 *       500:
 *         description: 系統不健康
 */
router.get('/', basicHealth);

/**
 * @swagger
 * /api/health/detailed:
 *   get:
 *     summary: 詳細健康檢查
 *     description: 獲取詳細的系統健康狀態，包括各個服務的狀態
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 系統健康狀態
 *       503:
 *         description: 系統不健康
 *       401:
 *         description: 未授權
 */
router.get('/detailed', authenticateToken, detailedHealth);

/**
 * @swagger
 * /api/health/database:
 *   get:
 *     summary: 數據庫健康檢查
 *     description: 檢查數據庫連接狀態和響應時間
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 數據庫連接正常
 *       503:
 *         description: 數據庫連接失敗
 */
router.get('/database', authenticateToken, databaseHealth);

/**
 * @swagger
 * /api/health/cache:
 *   get:
 *     summary: 緩存服務健康檢查
 *     description: 檢查緩存服務的讀寫功能
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 緩存服務正常
 *       503:
 *         description: 緩存服務異常
 */
router.get('/cache', authenticateToken, cacheHealth);

/**
 * @swagger
 * /api/health/performance:
 *   get:
 *     summary: 性能指標
 *     description: 獲取系統性能指標和統計信息
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 性能指標獲取成功
 *       500:
 *         description: 獲取性能指標失敗
 */
router.get('/performance', authenticateToken, performanceMetrics);

/**
 * @swagger
 * /api/health/dependencies:
 *   get:
 *     summary: 依賴服務檢查
 *     description: 檢查所有依賴服務的健康狀態
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 所有依賴服務正常
 *       503:
 *         description: 部分依賴服務異常
 */
router.get('/dependencies', authenticateToken, dependenciesHealth);

/**
 * @swagger
 * /api/health/system:
 *   get:
 *     summary: 系統資源檢查
 *     description: 檢查系統資源使用情況（內存、CPU等）
 *     tags: [Health]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 系統資源正常
 *       503:
 *         description: 系統資源緊張
 */
router.get('/system', authenticateToken, systemResources);

export default router;

