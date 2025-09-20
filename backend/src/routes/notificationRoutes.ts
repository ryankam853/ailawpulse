// 暫時禁用通知管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import { logActivity } from '../middleware/activityLogMiddleware';
import { LogAction, LogModule } from '@prisma/client';
import {
  createNotification,
  getNotifications,
  getNotificationById,
  updateNotification,
  deleteNotification,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  sendNotification,
  getNotificationStats
} from '../controllers/notificationController';

const router = express.Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 通知管理路由
router.post('/', logActivity(LogAction.CREATE, LogModule.NOTIFICATION, '創建通知'), createNotification);
router.get('/', getNotifications);
router.get('/stats', getNotificationStats);
router.get('/unread-count', getUnreadCount);
router.post('/send', logActivity(LogAction.CREATE, LogModule.NOTIFICATION, '發送通知'), sendNotification);
router.post('/:id/read', markAsRead);
router.post('/mark-all-read', markAllAsRead);

// 單個通知操作
router.get('/:id', getNotificationById);
router.put('/:id', logActivity(LogAction.UPDATE, LogModule.NOTIFICATION, '更新通知'), updateNotification);
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.NOTIFICATION, '刪除通知'), deleteNotification);

export const notificationRoutes = router;
*/

export default {}; 