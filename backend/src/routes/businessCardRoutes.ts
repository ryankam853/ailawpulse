// 暫時禁用名片管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getBusinessCards,
  getBusinessCardById,
  createBusinessCard,
  updateBusinessCard,
  deleteBusinessCard,
  searchBusinessCards,
  getBusinessCardStats
} from '../controllers/businessCardController';

const router = express.Router();

// 所有卡片簿相關路由都需要認證
router.use(authenticateToken);

// 獲取卡片列表
router.get('/', getBusinessCards);

// 搜尋卡片
router.get('/search', searchBusinessCards);

// 獲取統計數據
router.get('/stats', getBusinessCardStats);

// 創建新卡片
router.post('/', createBusinessCard);

// 獲取卡片詳情
router.get('/:id', getBusinessCardById);

// 更新卡片
router.put('/:id', updateBusinessCard);

// 刪除卡片
router.delete('/:id', deleteBusinessCard);

export default router;
*/

export default {}; 