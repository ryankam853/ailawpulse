// 暫時禁用供應商功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middlewares/auth';
import {
  getVendors,
  createVendor,
  getVendor,
  updateVendor,
  deleteVendor,
  getActiveVendors
} from '../controllers/vendorController';

const router = express.Router();

// 獲取供應商列表
router.get('/', authenticateToken, getVendors);

// 獲取活躍供應商列表（用於下拉選單）
router.get('/active', authenticateToken, getActiveVendors);

// 創建供應商
router.post('/', authenticateToken, createVendor);

// 獲取供應商詳情
router.get('/:id', authenticateToken, getVendor);

// 更新供應商
router.put('/:id', authenticateToken, updateVendor);

// 刪除供應商
router.delete('/:id', authenticateToken, deleteVendor);

export default router;
*/

export default {}; 