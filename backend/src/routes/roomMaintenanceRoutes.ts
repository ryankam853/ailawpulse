// 暫時禁用會議室維護功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middlewares/auth';
import {
  createRoomMaintenance,
  getRoomMaintenance,
  getRoomMaintenanceById,
  updateRoomMaintenance,
  deleteRoomMaintenance,
  getRoomMaintenanceStats
} from '../controllers/roomMaintenanceController';

const router = express.Router();

// 會議室維護路由
router.post('/', authenticateToken, createRoomMaintenance);
router.get('/', authenticateToken, getRoomMaintenance);
router.get('/stats', authenticateToken, getRoomMaintenanceStats);
router.get('/:id', authenticateToken, getRoomMaintenanceById);
router.put('/:id', authenticateToken, updateRoomMaintenance);
router.delete('/:id', authenticateToken, deleteRoomMaintenance);
*/

export default {}; 