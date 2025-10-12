import { Router } from 'express';
import * as systemPerformanceController from '../controllers/systemPerformanceController';
import { authenticateToken } from '../middlewares/auth';
import { validateRequest } from '../middlewares/validation';
import { z } from 'zod';
import { AlertType, AlertLevel } from '../services/alertService';

const router = Router();

// 所有性能監控路由都需要管理員權限
router.use(authenticateToken);

// 驗證schemas
const slowQueryParamsSchema = z.object({
  threshold: z.string().regex(/^\d+$/).optional().transform((val) => val ? parseInt(val, 10) : 1000)
});

const performanceAnalysisParamsSchema = z.object({
  timeRange: z.enum(['1h', '6h', '24h', '7d', '30d']).optional().default('1h')
});

const clearDataSchema = z.object({
  confirm: z.string().refine((val) => val === 'CLEAR_ALL_PERFORMANCE_DATA', {
    message: '必須提供正確的確認碼：CLEAR_ALL_PERFORMANCE_DATA'
  })
});

/**
 * @swagger
 * /api/system-performance/metrics:
 *   get:
 *     summary: 獲取實時性能指標
 *     tags: [系統性能監控]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 實時性能指標
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     averageResponseTime:
 *                       type: number
 *                     requestCount:
 *                       type: number
 *                     errorCount:
 *                       type: number
 *                     system:
 *                       type: object
 *                       properties:
 *                         uptime:
 *                           type: number
 *                         memory:
 *                           type: object
 *                         cpu:
 *                           type: object
 *       401:
 *         description: 未授權
 *       500:
 *         description: 服務器錯誤
 */
router.get('/metrics', systemPerformanceController.getRealTimeMetrics);

/**
 * @swagger
 * /api/system-performance/slow-queries:
 *   get:
 *     summary: 獲取慢查詢分析報告
 *     tags: [系統性能監控]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: integer
 *           minimum: 100
 *           maximum: 10000
 *           default: 1000
 *         description: 慢查詢閾值(毫秒)
 *     responses:
 *       200:
 *         description: 慢查詢分析報告
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     threshold:
 *                       type: number
 *                     slowQueriesCount:
 *                       type: number
 *                     slowQueries:
 *                       type: array
 *                     optimization:
 *                       type: object
 *                     recommendations:
 *                       type: array
 *       401:
 *         description: 未授權
 *       500:
 *         description: 服務器錯誤
 */
router.get('/slow-queries', 
  systemPerformanceController.getSlowQueryReport
);

/**
 * @swagger
 * /api/system-performance/analysis:
 *   get:
 *     summary: 獲取詳細性能分析報告
 *     tags: [系統性能監控]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [1h, 6h, 24h, 7d, 30d]
 *           default: 1h
 *         description: 時間範圍
 *     responses:
 *       200:
 *         description: 性能分析報告
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     healthScore:
 *                       type: number
 *                       minimum: 0
 *                       maximum: 100
 *                     summary:
 *                       type: object
 *                     endpoints:
 *                       type: object
 *                     database:
 *                       type: object
 *                     recommendations:
 *                       type: array
 *       401:
 *         description: 未授權
 *       500:
 *         description: 服務器錯誤
 */
router.get('/analysis',
  systemPerformanceController.getPerformanceAnalysis
);

/**
 * @swagger
 * /api/system-performance/clear:
 *   post:
 *     summary: 清理性能監控數據
 *     tags: [系統性能監控]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - confirm
 *             properties:
 *               confirm:
 *                 type: string
 *                 example: "CLEAR_ALL_PERFORMANCE_DATA"
 *                 description: 必須為 "CLEAR_ALL_PERFORMANCE_DATA"
 *     responses:
 *       200:
 *         description: 數據已清理
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400:
 *         description: 確認碼錯誤
 *       401:
 *         description: 未授權
 *       500:
 *         description: 服務器錯誤
 */
router.post('/clear',
  systemPerformanceController.clearPerformanceData
);

/**
 * @swagger
 * /api/system-performance/alerts:
 *   get:
 *     summary: 獲取系統警報
 *     tags: [系統性能監控]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, active]
 *           default: all
 *         description: 警報狀態篩選
 *     responses:
 *       200:
 *         description: 系統警報列表
 */
router.get('/alerts', systemPerformanceController.getSystemAlerts);

/**
 * @swagger
 * /api/system-performance/database:
 *   get:
 *     summary: 獲取數據庫監控統計
 *     tags: [系統性能監控]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 數據庫統計信息
 */
router.get('/database', systemPerformanceController.getDatabaseStats);

/**
 * @swagger
 * /api/system-performance/enhanced-slow-queries:
 *   get:
 *     summary: 獲取增強的慢查詢報告
 *     tags: [系統性能監控]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: integer
 *           minimum: 100
 *           default: 1000
 *         description: 慢查詢閾值(毫秒)
 *     responses:
 *       200:
 *         description: 增強慢查詢報告
 */
router.get('/enhanced-slow-queries', systemPerformanceController.getEnhancedSlowQueryReport);

/**
 * @swagger
 * /api/system-performance/health:
 *   get:
 *     summary: 獲取系統健康狀況
 *     tags: [系統性能監控]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: 系統健康狀況
 */
router.get('/health', systemPerformanceController.getSystemHealth);

/**
 * @swagger
 * /api/system-performance/trigger-alert:
 *   post:
 *     summary: 觸發手動警報
 *     tags: [系統性能監控]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - type
 *               - level
 *               - title
 *               - message
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [performance, system, security, database, api]
 *               level:
 *                 type: string
 *                 enum: [info, warning, critical, emergency]
 *               title:
 *                 type: string
 *               message:
 *                 type: string
 *               metadata:
 *                 type: object
 *     responses:
 *       200:
 *         description: 警報觸發成功
 */

// 手動警報觸發的驗證schema
const triggerAlertSchema = z.object({
  type: z.nativeEnum(AlertType),
  level: z.nativeEnum(AlertLevel),
  title: z.string().min(1).max(255),
  message: z.string().min(1).max(1000),
  metadata: z.record(z.string(), z.any()).optional()
});

router.post('/trigger-alert',
  validateRequest(triggerAlertSchema),
  systemPerformanceController.triggerManualAlert
);

export default router;
