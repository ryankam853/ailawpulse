// 暫時禁用消息管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getMessages,
  getMessage,
  createMessage,
  updateMessage,
  deleteMessage,
  markAsRead,
  markAsArchived,
  getUnreadCount,
  getMessageStats,
  batchMarkAsRead
} from '../controllers/messageController';

const router = express.Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 獲取消息列表
router.get('/', getMessages);

// 獲取單個消息詳情
router.get('/:id', getMessage);

// 創建新消息
router.post('/', createMessage);

// 更新消息
router.put('/:id', updateMessage);

// 刪除消息
router.delete('/:id', deleteMessage);

// 標記消息為已讀
router.put('/:id/read', markAsRead);

// 標記消息為已歸檔
router.put('/:id/archive', markAsArchived);

// 獲取未讀消息數量
router.get('/unread/count', getUnreadCount);

// 獲取消息統計
router.get('/stats/overview', getMessageStats);

// 批量標記為已讀
router.post('/batch/read', batchMarkAsRead);

export const messageRoutes = router;
*/

export default {}; 