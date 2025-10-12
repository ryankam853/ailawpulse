// 暫時禁用軟件續費功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middlewares/auth';
import {
  getSoftwareRenewals,
  createSoftwareRenewal,
  getSoftwareRenewal,
  updateSoftwareRenewal,
  deleteSoftwareRenewal,
  getUpcomingRenewals
} from '../controllers/softwareRenewalController';

const router = express.Router();

// 獲取續期記錄列表
router.get('/', authenticateToken, getSoftwareRenewals);

// 獲取即將到期的續期
router.get('/upcoming', authenticateToken, getUpcomingRenewals);

// 創建續期記錄
router.post('/', authenticateToken, createSoftwareRenewal);

// 獲取續期記錄詳情
router.get('/:id', authenticateToken, getSoftwareRenewal);

// 更新續期記錄
router.put('/:id', authenticateToken, updateSoftwareRenewal);

// 刪除續期記錄
router.delete('/:id', authenticateToken, deleteSoftwareRenewal);

export default router;
*/

export default {}; 