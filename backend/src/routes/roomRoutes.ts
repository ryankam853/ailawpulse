// 暫時禁用會議室管理功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import express from 'express';
import { authenticateToken } from '../middlewares/auth';
import {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
  getAvailableRooms
} from '../controllers/roomController';

const router = express.Router();

// 會議室管理路由
router.post('/', authenticateToken, createRoom);
router.get('/', authenticateToken, getRooms);
router.get('/available', authenticateToken, getAvailableRooms);
router.get('/:id', authenticateToken, getRoomById);
router.put('/:id', authenticateToken, updateRoom);
router.delete('/:id', authenticateToken, deleteRoom);
*/

export default {}; 