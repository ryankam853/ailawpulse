// 暫時禁用請假管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  createLeaveRequest,
  getLeaveRequests,
  getPendingLeaveRequests,
  getLeaveRequestById,
  approveLeaveRequest,
  forceApproveLeaveRequest,
  checkConflicts,
  checkConflictsForApproval,
  cancelLeaveRequest,
  getLeaveStats,
  getLeaveExemptions,
  addLeaveExemption,
  removeLeaveExemption,
  checkLeaveExemption
} from '../controllers/leaveController';

const router = express.Router();

// 請假申請相關路由
router.post('/', authenticateToken, createLeaveRequest);
router.get('/', authenticateToken, getLeaveRequests);
router.get('/pending', authenticateToken, getPendingLeaveRequests);
router.get('/stats', authenticateToken, getLeaveStats);

// 衝突檢測路由
router.post('/check-conflicts', authenticateToken, checkConflicts);
router.get('/check-conflicts/:leaveRequestId', authenticateToken, checkConflictsForApproval);

// 免審批用戶管理路由（必須在 :id 路由之前）
router.get('/exemptions', authenticateToken, getLeaveExemptions);
router.post('/exemptions', authenticateToken, addLeaveExemption);
router.delete('/exemptions/:userId', authenticateToken, removeLeaveExemption);
router.get('/exemptions/:userId', authenticateToken, checkLeaveExemption);

// 請假申請詳情和操作（必須在免審批路由之後）
router.get('/:id', authenticateToken, getLeaveRequestById);
router.put('/:id/approve', authenticateToken, approveLeaveRequest);
router.put('/:id/force-approve', authenticateToken, forceApproveLeaveRequest);
router.put('/:id/cancel', authenticateToken, cancelLeaveRequest);

export default router;
*/

export default {}; 