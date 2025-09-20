// 暫時禁用固定費用管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getFixedExpenses,
  createFixedExpense,
  getFixedExpense,
  updateFixedExpense,
  deleteFixedExpense,
  getUpcomingFixedExpenses,
  recordPayment
} from '../controllers/fixedExpenseController';

const router = express.Router();

// 獲取固定開銷列表
router.get('/', authenticateToken, getFixedExpenses);

// 獲取即將到期的固定開銷
router.get('/upcoming', authenticateToken, getUpcomingFixedExpenses);

// 創建固定開銷
router.post('/', authenticateToken, createFixedExpense);

// 獲取固定開銷詳情
router.get('/:id', authenticateToken, getFixedExpense);

// 更新固定開銷
router.put('/:id', authenticateToken, updateFixedExpense);

// 刪除固定開銷
router.delete('/:id', authenticateToken, deleteFixedExpense);

// 記錄付款
router.post('/:id/payments', authenticateToken, recordPayment);

export default router;
*/

export default {}; 