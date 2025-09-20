// 暫時禁用行業管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getIndustries,
  getIndustryById,
  createIndustry,
  updateIndustry,
  deleteIndustry
} from '../controllers/industryController';

const router = express.Router();

// 所有行業相關路由都需要認證
router.use(authenticateToken);

// 獲取行業列表
router.get('/', getIndustries);

// 創建新行業
router.post('/', createIndustry);

// 獲取行業詳情
router.get('/:id', getIndustryById);

// 更新行業
router.put('/:id', updateIndustry);

// 刪除行業
router.delete('/:id', deleteIndustry);

export default router;
*/

export default {}; 