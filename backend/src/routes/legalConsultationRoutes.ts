// 暫時禁用法律諮詢註冊功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getLegalConsultations,
  createLegalConsultation,
  getLegalConsultation,
  updateLegalConsultation,
  deleteLegalConsultation,
  getLegalConsultationStats
} from '../controllers/legalConsultationController';

const router = express.Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 獲取法律諮詢登記列表
router.get('/', getLegalConsultations);

// 創建法律諮詢登記
router.post('/', createLegalConsultation);

// 獲取法律諮詢登記統計
router.get('/stats', getLegalConsultationStats);

// 獲取法律諮詢登記詳情
router.get('/:id', getLegalConsultation);

// 更新法律諮詢登記
router.put('/:id', updateLegalConsultation);

// 刪除法律諮詢登記
router.delete('/:id', deleteLegalConsultation);
*/

export default {}; 