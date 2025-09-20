// 暫時禁用聯繫歷史管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getContactHistory,
  createContactHistory,
  updateContactHistory,
  deleteContactHistory
} from '../controllers/contactHistoryController';

const router = express.Router();

// 所有聯絡歷史相關路由都需要認證
router.use(authenticateToken);

// 獲取卡片聯絡歷史
router.get('/:id/contacts', getContactHistory);

// 添加聯絡記錄
router.post('/:id/contacts', createContactHistory);

// 更新聯絡記錄
router.put('/:id/contacts/:contactId', updateContactHistory);

// 刪除聯絡記錄
router.delete('/:id/contacts/:contactId', deleteContactHistory);

export default router;
*/

export default {}; 