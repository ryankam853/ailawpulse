// 暫時禁用信件註冊功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middlewares/auth';
import {
  getLetterRegistrations,
  createLetterRegistration,
  getLetterRegistration,
  updateLetterRegistration,
  deleteLetterRegistration,
  getLetterRegistrationStats
} from '../controllers/letterRegistrationController';

const router = express.Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 獲取信件登記列表
router.get('/', getLetterRegistrations);

// 創建信件登記
router.post('/', createLetterRegistration);

// 獲取信件登記統計
router.get('/stats', getLetterRegistrationStats);

// 獲取信件登記詳情
router.get('/:id', getLetterRegistration);

// 更新信件登記
router.put('/:id', updateLetterRegistration);

// 刪除信件登記
router.delete('/:id', deleteLetterRegistration);

export default router;
*/

export default {}; 